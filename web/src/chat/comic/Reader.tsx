import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { ComicPanel } from "./ComicPanel";
import { Icon } from "./Icons";
import { moods, scenes, type ComicFrame } from "./director";
import { fits } from "./lettering";

const shots = { wide: "全景", close: "特写", action: "动作", duo: "双人" };

interface ReaderProps {
  frames: ComicFrame[];
  index: number;
  autoplay: boolean;
  onSelect: (id: string | null) => void;
}

export function Reader({ frames, index, autoplay, onSelect }: ReaderProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(autoplay);
  const frame = frames[index];
  const prev = frames[index - 1];
  const next = frames[index + 1];
  const nextId = next?.id;
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => {
        if (nextId) onSelect(nextId);
        else setPlaying(false);
      },
      Math.min(9500, 2400 + Array.from(frame.text).length * 105),
    );
    return () => window.clearTimeout(timer);
  }, [frame.text, frame.id, nextId, playing, onSelect]);

  const go = (target: ComicFrame | undefined) => {
    if (!target) return;
    setPlaying(false);
    onSelect(target.id);
  };
  return createPortal(
    <dialog
      ref={dialog}
      className="ink-reader"
      aria-label="逐格阅读"
      onCancel={() => onSelect(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onSelect(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(prev);
        if (event.key === "ArrowRight") go(next);
      }}
    >
      <article>
        <header>
          <strong>{frame.name}</strong>
          <span>
            {scenes[frame.scene]} · {moods[frame.mood]} · {shots[frame.shot]}
          </span>
          <button onClick={() => onSelect(null)} aria-label="关闭阅读">
            <Icon name="close" size={22} />
          </button>
        </header>
        <ComicPanel frame={frame} />
        {!fits(frame) && (
          <p key={frame.id} tabIndex={0}>
            {frame.text}
          </p>
        )}
        <footer>
          <span>
            {index + 1} / {frames.length}
          </span>
          <button aria-label="上一格" disabled={!prev} onClick={() => go(prev)}>
            <Icon name="back" />
          </button>
          <button
            className="ink-run"
            onClick={() => {
              if (!playing && !next) onSelect(frames[0].id);
              setPlaying(!playing);
            }}
          >
            <Icon name={playing ? "pause" : "play"} />
            {playing ? "暂停" : next ? "播放" : "重播"}
          </button>
          <button aria-label="下一格" disabled={!next} onClick={() => go(next)}>
            <Icon name="next" />
          </button>
        </footer>
      </article>
    </dialog>,
    document.body,
  );
}
