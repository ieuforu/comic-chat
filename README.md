**English** | [简体中文](README.zh-CN.md)

# comic chat

> A **personal learning / systems experiment**, not a production IM or social product: no SLA, no growth goals, and it may be shut down at any time. Built to test WebSocket fan-out, reconnect replay, rate limiting, and single-binary deployment end to end.

A Go + React real-time chatroom experiment with WebSocket messaging, deduplicated online presence, typing indicators, and image uploads. The built frontend is embedded via `go:embed`, so the entire service ships as **a single static binary**.

![comic chat interface](docs/screenshot.png)

<sub>Live demo: <https://comic.selena.ink> · <a href="https://comic.selena.ink/rules.html">Rules</a> · Engineering experiment, not an IM product</sub>

## Play a scene

Two people can improvise a comic by joining the same public room. Try sending “咖啡怎么在发光？” and have a friend answer “我偷偷加了一颗星星。” The comic follows the latest four lines. Tap a panel to read the full message, use the arrow keys to turn panels or let the player advance automatically. On phones, switch between the strip and chat from the header.

- A small in-browser text classifier uses authored multilingual samples, speaker changes and the previous beat to pick expressions and camera angles. Scene cues persist until the next change. The scene picker overrides the setting only in your browser.
- While the room has no text, three sample strips appear. The inspiration button suggests editable lines from a local collection. Only pressing send posts your draft. Dialogue still goes to the public chat server under the existing [room rules](web/public/rules.html). No model keys, remote inference or additional history store are required.
- Save exports the visible panels as a PNG in your browser. Long captions are abbreviated on the drawing. Image uploads stay in chat. The export omits chat timestamps and session suffixes, but includes the displayed character names and dialogue.

Original panel art is rendered in SVG. The masthead uses [Bangers](web/public/fonts/OFL.txt), bundled under the SIL Open Font License.

## Project Layout

```text
main.go                 Composition root: embedded SPA, env config, signals, http.Server lifecycle
debug.go                pprof + /debug/stats (enabled only when DEBUG_ADDR is set)
internal/chat/          Chat domain logic (compiler-enforced internal boundary)
  hub.go                  Connection registry, broadcast fan-out, history snapshot, heartbeat, batched writes
  routes.go               HTTP route wiring (/ws, /healthz, SPA fallback)
  session.go              Identity: HMAC-signed cookie issuance/validation, immutable derived nicknames
  state.go                Persistence: signing secret (0600, atomic create)
  history.go              Message persistence: pure-Go SQLite + batched transaction writer
  roles.go                Character pool (single source of truth on the server)
cmd/loadtest/           Standalone WebSocket load generator
web/                    React 19 + StyleX, builds into web/dist
  public/rules.html       Public room rules and privacy notice
  src/App.tsx             Page shell: input, send, upload, layout composition
  src/chat/comic/         Local scene direction, SVG illustrations, reader and PNG export
  src/chat/components/    PanelHeader, MessageStream, MessageRow, Composer, etc.
  src/chat/hooks/         useChatSocket, useChatScroll, useHistoryPagination, useAutoReload, useComicFx
  src/chat/               types, constants, messages, theme, styles
Makefile                make check / build / run / loadtest
deploy.sh               Build and deploy script (target host read from env)
docs/screenshot.png     Interface screenshot for README
Dockerfile              Multi-stage build: frontend -> static Go binary -> distroless nonroot
.github/workflows/      CI: make check + make build
```

`internal/` is enforced by the Go compiler: `internal/chat` can only be imported within `github.com/ieuforu/comic`, keeping `main.go` strictly focused on wiring rather than domain logic.

## Run Locally

```bash
make check      # gofmt + vet + race tests
make run        # build frontend + binary and listen on :8080
```

For frontend development with Vite proxying `/ws` and `/api` to the local Go server (`localhost:8080`):

```bash
go run .            # terminal 1
cd web && pnpm dev  # terminal 2, :5173
```

## Build & Deploy

```bash
DEPLOY_HOST=root@your-server ./deploy.sh
```

The deploy script builds the frontend, cross-compiles a static Linux binary (`CGO_ENABLED=0`), uploads it, and restarts the systemd unit. Host address, target directory, and unit name are passed via environment variables so no host details live in the repo.

### Automatic Frontend Reload After Deploy

On startup, the binary hashes the embedded `web/dist` assets into a `buildId`, injects `<meta name="app-build">` into `index.html`, and sends the same ID in every WebSocket `snapshot`. On reconnect, open tabs compare the two IDs: if they differ and the composer is empty with no active upload, the page refreshes after ~1 second; if a draft exists, it waits until sent or cleared (drafts are stored in `sessionStorage` and restored after reload).

`index.html` is served with `Cache-Control: no-store`, while Vite-hashed `/assets/*` files are served as `immutable`, preventing stale shells or mismatched chunk loads.

## Identity

Identity is determined entirely by the server; clients are assigned rather than self-asserted:

1. First visit to `GET /api/session` issues an `HttpOnly` + `SameSite=Lax` `sid` cookie signed as `sessionId.HMAC-SHA256` (180-day TTL).
2. WebSocket handshakes require this cookie and reject unauthenticated requests with `401`.
3. Incoming `sender` and `clientId` fields are always overwritten by the server from the verified session.
4. **`online` counts unique sessions; `connections` counts open sockets** — three tabs in one browser equal 1 person and 3 connections.
5. Default nicknames are derived deterministically from `sessionId` and cannot be edited by clients, though operators can assign overrides (below).

### Operator-Assigned Nicknames

Write `STATE_DIR/names.json` directly on the server. Changes hot-reload automatically (mtime checked every 2 seconds, no restart or rebuild needed):

```json
{
  "names": {
    "b9f48": "Alice",
    "a1b2c3d4e5f60718293a4b5c6d7e8f90": "Bob"
  }
}
```

- Keys accept either the **5-character session prefix** (`#b9f48` shown in the UI) or the **full 32-character session ID**.
- Values set the display name while keeping session-derived emoji and colors stable.
- Removing an entry falls back to the derived default name.
- Renames broadcast a `profile` event so active tabs update immediately without refreshing.
- Historical message senders are re-derived on read (`snapshot` and `/api/history`), avoiding bulk SQL `UPDATE`s while keeping the original written `sender` column as a fallback.
- Malformed JSON (e.g., partial saves) preserves the previous valid mapping.

### Session Persistence

| Scenario | Identity preserved? |
| --- | --- |
| Refreshing the same tab | Yes |
| Multiple tabs in the same browser | Yes (shared cookie; `online` deduplicates by person) |
| Closing and reopening browser (within 180 days) | Yes |
| **Server restart / redeploy** | **Yes** (signing secret persisted in `STATE_DIR`) |
| Clearing cookies / private window / switching devices | New identity (inherent without user accounts) |

`STATE_DIR` resolves in order: `STATE_DIR` env var → `./.state` → `.state` next to the executable (important under systemd where the working directory is often `/`).

## WebSocket Protocol

Single JSON event contract on `/ws`:

| `type` | Direction | Description |
| --- | --- | --- |
| `chat` | C→S→C | Text message; server assigns monotonic `seq` and keeps the latest 50 in memory |
| `snapshot` | S→C | Sent on connect with history, `online`, `connections`, latest `seq`, and `buildId`; with `?since=`, replays only missed messages (`truncated: true` if evicted) |
| `presence` | S→C | Online user / connection count updates |
| `typing` | C→S→C | Ephemeral typing indicator (not persisted) |
| `profile` | S→C | Operator nickname override carrying `clientId` and new display name |
| `delete` | S→C | Admin message deletion carrying `seq`; clients remove it immediately |

## Configuration

| Env var | Default | Description |
| --- | --- | --- |
| `ADDR` | `:8080` | Listen address |
| `ALLOWED_ORIGINS` | empty (same-origin only) | Comma-separated additional allowed origins |
| `SESSION_SECRET` | empty (auto-generated & saved) | Cookie HMAC key; persisted across restarts automatically, or set explicitly for multi-instance setups |
| `ADMIN_TOKEN` | empty (admin route disabled) | Enables `POST /api/admin/delete` via `X-Admin-Token` header |
| `STATE_DIR` | `./.state` | Writable directory for `session-secret`, `names.json`, and `history.db` |

## Hardening

- **`go test -race` coverage**: broadcast fan-out, history truncation, presence deduplication, concurrent connection churn, graceful shutdown, and Origin validation.
- **Graceful shutdown**: `SIGTERM` sends WebSocket close frames (`1001`) to all clients before `srv.Shutdown` exits. Because hijacked WebSocket connections are not tracked by `http.Server.Shutdown`, the Hub closes them explicitly (avoiding concurrent writes between `Run` and `writePump`, caught directly by `-race`).
- **Origin allowlist**: same-origin by default, extensible via `ALLOWED_ORIGINS`; non-browser clients without an `Origin` header remain allowed.
- **`ReadHeaderTimeout` / `IdleTimeout`** to guard against slowloris connections, plus `/healthz` for systemd or load-balancer probes.

## Reconnect & Replay

1. Every `chat` event gets a monotonic server `seq`, also included in `snapshot`.
2. Clients track the highest seen `seq` and reconnect with `?since=<seq>`.
3. The server replays only messages after `seq`, setting `truncated: true` if older messages were evicted from the 50-item ring.
4. Clients deduplicate by `seq` across replay and live traffic.
5. Reconnects use **exponential backoff with jitter** (0.5s base, 30s cap, ±50% jitter) so server restarts do not trigger a thundering herd against the listen backlog (`somaxconn`).

## History Pagination & Scrolling

The in-memory `snapshot` holds the latest 50 messages while SQLite retains the latest 2,000. Earlier history loads over HTTP:

```text
GET /api/history?before=<seq>&limit=50      # requires session cookie
-> { "messages": [...ascending...], "hasMore": true }
```

- Scrolling near the top automatically loads the previous page while preserving scroll position via scroll-height delta; a manual "Load earlier messages" button and retry control sit at the top.
- Message rows use native CSS `content-visibility: auto` to skip offscreen rendering while keeping DOM nodes searchable and accessible.
- New incoming messages auto-scroll only when already within 80px of the bottom; otherwise a "N new messages ↓" pill appears. Sending a message always scrolls to the bottom.

## Admin Deletion

When `ADMIN_TOKEN` is set:

```bash
curl -X POST https://your-host/api/admin/delete \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"seq": 123}'
```

Removes the message from memory, SQLite, and any attached image, then broadcasts a `delete` event to online tabs. Returns `404` when `ADMIN_TOKEN` is unset. Sequence numbers are never reused.

## Docker

```bash
docker build -t comic-chat .
docker run --rm -p 8080:8080 -v comic-data:/data comic-chat
```

Runs on distroless nonroot; `STATE_DIR=/data` is the only required persistent volume.

## Image Messages

Paste with `Ctrl+V` to upload. Images travel over **HTTP rather than WebSocket** (WS frames are capped at 512 bytes to keep broadcast fan-out predictable):

```text
Ctrl+V -> POST /api/upload (with session cookie) -> sniff bytes, check type & size
       -> store on disk + DB -> return id -> client sends type=image WS event (id only)
```

| Rule | Value |
| --- | --- |
| Allowed types | PNG / JPEG / GIF / WebP (**SVG rejected** to prevent embedded scripts) |
| Max size | 5 MB (`MEDIA_MAX_MB`) |
| Retention | 7 days (`MEDIA_TTL_HOURS`), cleaned hourly in background; text history stays |
| Ownership | `image` messages can only reference images uploaded by the same session |
| Viewing | Click to zoom fullscreen (`Esc` or click to close); expired media shows a placeholder |

The server ignores multipart `Content-Type` headers, sniffs the first 512 bytes with `http.DetectContentType`, and serves media with fixed `Content-Type`, `X-Content-Type-Options: nosniff`, and CSP headers.

## Persistence

- **Pure-Go SQLite** (`modernc.org/sqlite`) keeps `CGO_ENABLED=0` static single-binary builds intact.
- Table `messages(seq PRIMARY KEY, session_id, sender, content, time, created_at)` resumes global `seq` across restarts.
- **Batched async transactions**: writes buffer in a queue and flush every 32 messages or 50ms in a dedicated goroutine so disk I/O stays off the broadcast path.
- When the write queue fills up, writes drop and increment a counter instead of blocking live broadcast.
- Startup loads the latest `maxHistory` entries into memory and trims the table to 2,000 rows; if SQLite fails to open, the server degrades to in-memory mode with a warning log.

## Rate Limiting

One token bucket per connection (`golang.org/x/time/rate`) applied to `chat` events only (`typing` is already client-debounced):

| Env var | Default | Description |
| --- | --- | --- |
| `RATE_MODE` | `log` | `log` (observe only), `enforce` (drop excess and notify sender), or `off` |
| `RATE_PER_SECOND` | `5` | Refill rate (~300 msgs/min) |
| `RATE_BURST` | `10` | Burst capacity for rapid multi-line sends |

Under `enforce`, throttled clients receive a `notice` event shown briefly in the composer without dropping the socket.

## Known Gaps

- No user accounts: clearing cookies or switching devices creates a new identity.
- Single-process architecture: multi-instance deployments would need a cross-node pub/sub layer (Redis / NATS).
- Rate limiting is per connection rather than per session identity (opening 10 tabs multiplies the per-socket allowance).

## License

MIT — see [LICENSE](LICENSE).
