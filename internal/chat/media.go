package chat

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"log"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

type uploadBucket struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

// MediaOption configures optional limits on a MediaStore.
type MediaOption func(*MediaStore)

// WithMaxUploadBytes overrides the per-file byte limit.
func WithMaxUploadBytes(bytes int64) MediaOption {
	return func(s *MediaStore) {
		if bytes > 0 {
			s.maxBytes = bytes
		}
	}
}

// WithMaxTotalBytes overrides the total on-disk media directory byte quota.
func WithMaxTotalBytes(bytes int64) MediaOption {
	return func(s *MediaStore) {
		if bytes >= 0 {
			s.maxTotalBytes = bytes
		}
	}
}

// WithUploadRateLimit overrides the per-session upload rate limit.
func WithUploadRateLimit(perSec float64, burst int) MediaOption {
	return func(s *MediaStore) {
		s.uploadPerSec = perSec
		s.uploadBurst = burst
	}
}

// MediaStore keeps uploaded images on disk and their metadata in SQLite.
//
// Images never travel over the WebSocket: pushing megabytes through the broadcast
// fan-out would defeat the whole design. The client uploads over HTTP, gets an id
// back, and then sends a tiny `image` message that references it.
type MediaStore struct {
	db  *sql.DB
	dir string
	// maxBytes bounds a single upload; maxTotalBytes bounds the whole media
	// directory; ttl bounds how long files are kept.
	maxBytes      int64
	maxTotalBytes int64
	ttl           time.Duration

	mu sync.Mutex

	uploadMu     sync.Mutex
	uploadPerSec float64
	uploadBurst  int
	uploaders    map[string]*uploadBucket

	stop   chan struct{}
	done   chan struct{}
	closed sync.Once
}

// allowedMimes is an allowlist rather than a blocklist: image/svg+xml can carry
// script and would be an XSS vector, so it is simply not accepted.
var allowedMimes = map[string]string{
	"image/png":  ".png",
	"image/jpeg": ".jpg",
	"image/gif":  ".gif",
	"image/webp": ".webp",
}

const (
	defaultMaxMediaBytes      = 5 << 20   // 5 MB per image
	defaultMaxTotalMediaBytes = 256 << 20 // 256 MB total directory cap
	defaultMediaTTL           = 7 * 24 * time.Hour

	defaultUploadRatePerSec = 0.2 // 1 upload per 5s sustained
	defaultUploadBurst      = 3
	maxUploadBuckets        = 4096
	uploadBucketIdleTTL     = 30 * time.Minute
)

// MediaError carries an HTTP status so handlers can translate it directly.
type MediaError struct {
	Status  int
	Message string
}

func (e *MediaError) Error() string { return e.Message }

// NewMediaStore prepares the media table and directory. A missing directory is
// created; a failure is returned so the caller can decide whether to run without
// images.
func NewMediaStore(db *sql.DB, dir string, opts ...MediaOption) (*MediaStore, error) {
	maxBytes := int64(defaultMaxMediaBytes)
	if raw := os.Getenv("MEDIA_MAX_MB"); raw != "" {
		if mb, err := strconv.Atoi(raw); err == nil && mb > 0 {
			maxBytes = int64(mb) << 20
		} else {
			log.Printf("警告: MEDIA_MAX_MB=%q 无效，使用 %d MB", raw, defaultMaxMediaBytes>>20)
		}
	}

	maxTotalBytes := int64(defaultMaxTotalMediaBytes)
	if raw := os.Getenv("MEDIA_MAX_TOTAL_MB"); raw != "" {
		if mb, err := strconv.Atoi(raw); err == nil && mb > 0 {
			maxTotalBytes = int64(mb) << 20
		} else {
			log.Printf("警告: MEDIA_MAX_TOTAL_MB=%q 无效，使用 %d MB", raw, defaultMaxTotalMediaBytes>>20)
		}
	}

	ttl := defaultMediaTTL
	if raw := os.Getenv("MEDIA_TTL_HOURS"); raw != "" {
		if hours, err := strconv.Atoi(raw); err == nil && hours > 0 {
			ttl = time.Duration(hours) * time.Hour
		} else {
			log.Printf("警告: MEDIA_TTL_HOURS=%q 无效，使用 %d 天", raw, int(defaultMediaTTL.Hours()/24))
		}
	}

	if err := os.MkdirAll(dir, 0o750); err != nil {
		return nil, fmt.Errorf("创建媒体目录: %w", err)
	}

	if _, err := db.Exec(`
		PRAGMA busy_timeout = 5000;
		CREATE TABLE IF NOT EXISTS media (
			id         TEXT PRIMARY KEY,
			session_id TEXT    NOT NULL,
			mime       TEXT    NOT NULL,
			size       INTEGER NOT NULL,
			created_at INTEGER NOT NULL
		);
		CREATE INDEX IF NOT EXISTS media_created_at ON media(created_at);
	`); err != nil {
		return nil, fmt.Errorf("创建 media 表: %w", err)
	}

	store := &MediaStore{
		db:            db,
		dir:           dir,
		maxBytes:      maxBytes,
		maxTotalBytes: maxTotalBytes,
		ttl:           ttl,
		uploadPerSec:  defaultUploadRatePerSec,
		uploadBurst:   defaultUploadBurst,
		uploaders:     make(map[string]*uploadBucket),
		stop:          make(chan struct{}),
		done:          make(chan struct{}),
	}

	for _, opt := range opts {
		if opt != nil {
			opt(store)
		}
	}

	if removed, err := store.Prune(); err != nil {
		log.Printf("警告: 清理过期图片失败: %v", err)
	} else if removed > 0 {
		log.Printf("已清理 %d 张过期或超额图片（保留 %d 天）", removed, int(store.ttl.Hours()/24))
	}

	go store.pruneLoop()

	return store, nil
}

// Close stops the background cleanup goroutine. Safe to call multiple times;
// the underlying *sql.DB is owned and closed by HistoryStore.
func (s *MediaStore) Close() error {
	s.closed.Do(func() { close(s.stop) })
	<-s.done

	return nil
}

// MaxBytes is the per-upload limit, for the handler's request cap.
func (s *MediaStore) MaxBytes() int64 { return s.maxBytes }

// MaxTotalBytes is the directory-wide quota across all stored media files.
func (s *MediaStore) MaxTotalBytes() int64 { return s.maxTotalBytes }

// MaxMB and TTLDays are for the startup log line.
func (s *MediaStore) MaxMB() int64 { return s.maxBytes >> 20 }

func (s *MediaStore) TTLDays() int { return int(s.ttl.Hours() / 24) }

// AllowUpload enforces the per-session upload token bucket.
func (s *MediaStore) AllowUpload(sessionID string) bool {
	if s.uploadPerSec <= 0 || s.uploadBurst <= 0 {
		return true
	}

	now := time.Now()

	s.uploadMu.Lock()
	defer s.uploadMu.Unlock()

	bucket, ok := s.uploaders[sessionID]
	if !ok {
		if len(s.uploaders) >= maxUploadBuckets {
			s.evictUploadBucketLocked(now)
		}

		bucket = &uploadBucket{
			limiter: rate.NewLimiter(rate.Limit(s.uploadPerSec), s.uploadBurst),
		}
		s.uploaders[sessionID] = bucket
	}

	bucket.lastSeen = now

	return bucket.limiter.Allow()
}

func (s *MediaStore) evictUploadBucketLocked(now time.Time) {
	var (
		oldestKey  string
		oldestTime time.Time
	)

	for k, b := range s.uploaders {
		if now.Sub(b.lastSeen) > uploadBucketIdleTTL {
			delete(s.uploaders, k)
			continue
		}

		if oldestKey == "" || b.lastSeen.Before(oldestTime) {
			oldestKey = k
			oldestTime = b.lastSeen
		}
	}

	if len(s.uploaders) >= maxUploadBuckets && oldestKey != "" {
		delete(s.uploaders, oldestKey)
	}
}

func (s *MediaStore) sweepUploadBuckets() {
	now := time.Now()

	s.uploadMu.Lock()
	for k, b := range s.uploaders {
		if now.Sub(b.lastSeen) > uploadBucketIdleTTL {
			delete(s.uploaders, k)
		}
	}
	s.uploadMu.Unlock()
}

func (s *MediaStore) maxBytesMessage() string {
	if mb := s.maxBytes >> 20; mb > 0 {
		return fmt.Sprintf("图片不能超过 %d MB", mb)
	}

	return fmt.Sprintf("图片不能超过 %d B", s.maxBytes)
}

// Save validates and stores one uploaded image by streaming directly to a temp
// file on disk. It sniffs the first 512 bytes instead of trusting the multipart
// content type and prunes oldest stored images when the total byte quota is full.
func (s *MediaStore) Save(sessionID string, r io.Reader) (string, string, int64, error) {
	var head [512]byte

	n, headErr := io.ReadFull(r, head[:])
	if headErr != nil && !errors.Is(headErr, io.EOF) && !errors.Is(headErr, io.ErrUnexpectedEOF) {
		var maxErr *http.MaxBytesError
		if errors.As(headErr, &maxErr) {
			return "", "", 0, &MediaError{Status: http.StatusRequestEntityTooLarge, Message: s.maxBytesMessage()}
		}

		return "", "", 0, &MediaError{Status: http.StatusBadRequest, Message: "读取上传内容失败"}
	}

	if n == 0 {
		return "", "", 0, &MediaError{Status: http.StatusBadRequest, Message: "空文件"}
	}

	if int64(n) > s.maxBytes {
		return "", "", 0, &MediaError{Status: http.StatusRequestEntityTooLarge, Message: s.maxBytesMessage()}
	}

	// Sniff the bytes instead of trusting the multipart content type: a script
	// renamed to .png still sniffs as text.
	detected := http.DetectContentType(head[:n])

	ext, ok := allowedMimes[detected]
	if !ok {
		return "", "", 0, &MediaError{
			Status:  http.StatusUnsupportedMediaType,
			Message: fmt.Sprintf("只支持 PNG / JPEG / GIF / WebP（识别到 %s）", detected),
		}
	}

	id, err := randomID()
	if err != nil {
		return "", "", 0, err
	}

	path := filepath.Join(s.dir, id+ext)
	tmp := path + ".tmp"

	tmpFile, err := os.OpenFile(tmp, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o640)
	if err != nil {
		return "", "", 0, fmt.Errorf("创建临时图片失败: %w", err)
	}

	cleanupTmp := func() {
		_ = tmpFile.Close()
		_ = os.Remove(tmp)
	}

	if _, err := tmpFile.Write(head[:n]); err != nil {
		cleanupTmp()
		return "", "", 0, fmt.Errorf("写入图片失败: %w", err)
	}

	// Read at most one byte past maxBytes so oversized uploads fail fast without
	// buffering the whole file in memory.
	remainingCap := s.maxBytes - int64(n) + 1
	more, copyErr := io.Copy(tmpFile, io.LimitReader(r, remainingCap))
	if copyErr != nil {
		cleanupTmp()

		var maxErr *http.MaxBytesError
		if errors.As(copyErr, &maxErr) {
			return "", "", 0, &MediaError{Status: http.StatusRequestEntityTooLarge, Message: s.maxBytesMessage()}
		}

		return "", "", 0, &MediaError{Status: http.StatusBadRequest, Message: "读取上传内容失败"}
	}

	if err := tmpFile.Close(); err != nil {
		_ = os.Remove(tmp)
		return "", "", 0, fmt.Errorf("关闭临时图片失败: %w", err)
	}

	size := int64(n) + more
	if size > s.maxBytes {
		_ = os.Remove(tmp)
		return "", "", 0, &MediaError{Status: http.StatusRequestEntityTooLarge, Message: s.maxBytesMessage()}
	}

	if s.maxTotalBytes > 0 && size > s.maxTotalBytes {
		_ = os.Remove(tmp)
		return "", "", 0, &MediaError{Status: http.StatusRequestEntityTooLarge, Message: "图片超过存储配额"}
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	if _, err := s.pruneToQuotaLocked(size); err != nil {
		_ = os.Remove(tmp)
		return "", "", 0, fmt.Errorf("清理超额图片失败: %w", err)
	}

	if err := os.Rename(tmp, path); err != nil {
		_ = os.Remove(tmp)
		return "", "", 0, fmt.Errorf("落盘图片失败: %w", err)
	}

	if _, err := s.db.Exec(
		`INSERT INTO media (id, session_id, mime, size, created_at) VALUES (?, ?, ?, ?, ?)`,
		id, sessionID, detected, size, time.Now().UnixMilli(),
	); err != nil {
		_ = os.Remove(path)
		return "", "", 0, fmt.Errorf("记录图片失败: %w", err)
	}

	return id, detected, size, nil
}

// Open returns the file and mime type for an id, or a 404 MediaError.
func (s *MediaStore) Open(id string) (io.ReadCloser, string, error) {
	var (
		mime      string
		createdAt int64
	)

	err := s.db.QueryRow(`SELECT mime, created_at FROM media WHERE id = ?`, id).Scan(&mime, &createdAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, "", &MediaError{Status: http.StatusNotFound, Message: "图片不存在或已过期"}
	}

	if err != nil {
		return nil, "", err
	}

	if s.expired(createdAt) {
		return nil, "", &MediaError{Status: http.StatusNotFound, Message: "图片已过期"}
	}

	ext := allowedMimes[mime]

	file, err := os.Open(filepath.Join(s.dir, id+ext))
	if err != nil {
		// Row exists but the file is gone: treat as expired rather than a 500.
		return nil, "", &MediaError{Status: http.StatusNotFound, Message: "图片不存在或已过期"}
	}

	return file, mime, nil
}

// Owns reports whether the session uploaded a non-expired image. Used to reject
// an image message that references somebody else's or an already-expired upload.
func (s *MediaStore) Owns(id, sessionID string) bool {
	if !validMediaID(id) || sessionID == "" {
		return false
	}

	var (
		owner     string
		createdAt int64
	)

	if err := s.db.QueryRow(`SELECT session_id, created_at FROM media WHERE id = ?`, id).Scan(&owner, &createdAt); err != nil {
		return false
	}

	return owner == sessionID && !s.expired(createdAt)
}

// Delete removes one uploaded image and its row. Admin moderation uses it before
// deleting an image message, so the direct /media URL disappears immediately
// instead of waiting for the TTL.
func (s *MediaStore) Delete(id string) error {
	if !validMediaID(id) {
		return nil
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	var mime string
	err := s.db.QueryRow(`SELECT mime FROM media WHERE id = ?`, id).Scan(&mime)
	if errors.Is(err, sql.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}

	os.Remove(filepath.Join(s.dir, id+allowedMimes[mime])) //nolint:errcheck // best effort

	_, err = s.db.Exec(`DELETE FROM media WHERE id = ?`, id)

	return err
}

// Prune deletes files and rows past the TTL or exceeding the directory byte cap.
// Chat text is kept; only the binaries age out, keeping a small disk bounded.
func (s *MediaStore) Prune() (int, error) {
	s.sweepUploadBuckets()

	s.mu.Lock()
	defer s.mu.Unlock()

	cutoff := time.Now().Add(-s.ttl).UnixMilli()

	rows, err := s.db.Query(`SELECT id, mime FROM media WHERE created_at < ?`, cutoff)
	if err != nil {
		return 0, err
	}

	type victim struct{ id, mime string }

	var victims []victim

	for rows.Next() {
		var v victim
		if err := rows.Scan(&v.id, &v.mime); err != nil {
			rows.Close()

			return 0, err
		}

		victims = append(victims, v)
	}

	rows.Close()

	if err := rows.Err(); err != nil {
		return 0, err
	}

	for _, v := range victims {
		os.Remove(filepath.Join(s.dir, v.id+allowedMimes[v.mime])) //nolint:errcheck // best effort
	}

	if len(victims) > 0 {
		if _, err := s.db.Exec(`DELETE FROM media WHERE created_at < ?`, cutoff); err != nil {
			return 0, err
		}
	}

	quotaRemoved, err := s.pruneToQuotaLocked(0)
	if err != nil {
		return len(victims), err
	}

	return len(victims) + quotaRemoved, nil
}

// pruneToQuotaLocked deletes the oldest stored images until current stored bytes
// plus incoming fit within s.maxTotalBytes. Caller must hold s.mu.
func (s *MediaStore) pruneToQuotaLocked(incoming int64) (int, error) {
	if s.maxTotalBytes <= 0 {
		return 0, nil
	}

	var total int64
	if err := s.db.QueryRow(`SELECT COALESCE(SUM(size), 0) FROM media`).Scan(&total); err != nil {
		return 0, err
	}

	if total+incoming <= s.maxTotalBytes {
		return 0, nil
	}

	excess := (total + incoming) - s.maxTotalBytes

	rows, err := s.db.Query(`SELECT id, mime, size FROM media ORDER BY created_at ASC, rowid ASC`)
	if err != nil {
		return 0, err
	}

	type quotaVictim struct {
		id   string
		mime string
		size int64
	}

	var (
		victims []quotaVictim
		freed   int64
	)

	for rows.Next() && freed < excess {
		var v quotaVictim
		if err := rows.Scan(&v.id, &v.mime, &v.size); err != nil {
			rows.Close()
			return 0, err
		}

		victims = append(victims, v)
		freed += v.size
	}

	rows.Close()

	if err := rows.Err(); err != nil {
		return 0, err
	}

	if len(victims) == 0 {
		return 0, nil
	}

	for _, v := range victims {
		os.Remove(filepath.Join(s.dir, v.id+allowedMimes[v.mime])) //nolint:errcheck // best effort
	}

	tx, err := s.db.Begin()
	if err != nil {
		return 0, err
	}

	stmt, err := tx.Prepare(`DELETE FROM media WHERE id = ?`)
	if err != nil {
		tx.Rollback() //nolint:errcheck
		return 0, err
	}
	defer stmt.Close()

	for _, v := range victims {
		if _, err := stmt.Exec(v.id); err != nil {
			tx.Rollback() //nolint:errcheck
			return 0, err
		}
	}

	if err := tx.Commit(); err != nil {
		return 0, err
	}

	return len(victims), nil
}

func (s *MediaStore) expired(createdAtMillis int64) bool {
	return time.Since(time.UnixMilli(createdAtMillis)) > s.ttl
}

func (s *MediaStore) pruneLoop() {
	defer close(s.done)

	ticker := time.NewTicker(time.Hour)
	defer ticker.Stop()

	for {
		select {
		case <-s.stop:
			return
		case <-ticker.C:
			if removed, err := s.Prune(); err != nil {
				log.Printf("警告: 清理过期图片失败: %v", err)
			} else if removed > 0 {
				log.Printf("已清理 %d 张过期图片", removed)
			}
		}
	}
}

func randomID() (string, error) {
	buf := make([]byte, 16)

	if _, err := rand.Read(buf); err != nil {
		return "", err
	}

	return hex.EncodeToString(buf), nil
}

// validMediaID guards the id before it is used in a filesystem path.
func validMediaID(id string) bool {
	if len(id) != 32 {
		return false
	}

	_, err := hex.DecodeString(id)

	return err == nil
}

// mediaRoutes mounts upload and download. Both require a session, because an
// anonymous uploader would be an open file host on a public server.
func mediaRoutes(mux *http.ServeMux, media *MediaStore, sessions *SessionStore) {
	if media == nil {
		return
	}

	mux.HandleFunc("POST /api/upload", func(w http.ResponseWriter, r *http.Request) {
		profile, ok := sessions.readProfile(r)
		if !ok {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "session required"})

			return
		}

		if !media.AllowUpload(profile.SessionID) {
			w.Header().Set("Retry-After", "5")
			writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "上传太频繁，请稍后再试"})

			return
		}

		// Cap the whole request: multipart framing adds only a small header around the file.
		r.Body = http.MaxBytesReader(w, r.Body, media.MaxBytes()+(64<<10))

		mr, err := r.MultipartReader()
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "缺少 file 字段"})

			return
		}

		var filePart *multipart.Part
		for {
			part, partErr := mr.NextPart()
			if errors.Is(partErr, io.EOF) {
				break
			}
			if partErr != nil {
				var maxErr *http.MaxBytesError
				if errors.As(partErr, &maxErr) {
					writeJSON(w, http.StatusRequestEntityTooLarge, map[string]string{"error": media.maxBytesMessage()})
					return
				}

				writeJSON(w, http.StatusBadRequest, map[string]string{"error": "读取上传内容失败"})
				return
			}

			if part.FormName() == "file" {
				filePart = part
				break
			}
			_ = part.Close()
		}

		if filePart == nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "缺少 file 字段"})

			return
		}
		defer filePart.Close()

		id, mime, size, err := media.Save(profile.SessionID, filePart)
		if err != nil {
			var mediaErr *MediaError
			if errors.As(err, &mediaErr) {
				writeJSON(w, mediaErr.Status, map[string]string{"error": mediaErr.Message})

				return
			}

			log.Printf("上传失败: %v", err)
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "上传失败"})

			return
		}

		writeJSON(w, http.StatusCreated, map[string]any{
			"id":   id,
			"url":  "/media/" + id,
			"mime": mime,
			"size": size,
		})
	})

	mux.HandleFunc("GET /media/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")

		if !validMediaID(id) {
			http.NotFound(w, r)

			return
		}

		file, mime, err := media.Open(id)
		if err != nil {
			var mediaErr *MediaError
			if errors.As(err, &mediaErr) {
				http.Error(w, mediaErr.Message, mediaErr.Status)

				return
			}

			http.Error(w, "读取失败", http.StatusInternalServerError)

			return
		}
		defer file.Close()

		// Never let the browser re-interpret the body: an uploaded file must not be
		// able to become HTML or script in this origin.
		w.Header().Set("Content-Type", mime)
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Content-Security-Policy", "default-src 'none'; sandbox")
		w.Header().Set("Cache-Control", "private, max-age=86400")

		if _, err := io.Copy(w, file); err != nil {
			log.Printf("传输图片失败: %v", err)
		}
	})
}
