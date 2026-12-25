import { useCallback, useEffect, useRef, useState } from "react";
import { ComicPanel } from "./ComicPanel";
import { Icon } from "./Icons";
import { Reader } from "./Reader";
import { examplesPages, scenes, type ComicFrame, type Scene } from "./director";
import { savePage } from "./export";
import { fits } from "./lettering";

interface BoardProps {
  frames: ComicFrame[];
  chatting: boolean;
  scene?: Scene;
  onScene: (scene?: Scene) => void;
  reading: string | null;
  onRead: (id: string | null) => void;
  hasOlder: boolean;
  loading: boolean;
  onLoad: () => void;
  failed: boolean;
}

const titles = ["谁关掉了月亮？", "倒着下的雨", "最后一块蛋糕"];
const number = (n: number) => String(n).padStart(2, "0");

export function Board({
  frames,
  chatting,
  scene,
  onScene,
  reading,
  onRead,
  hasOlder,
  loading,
  onLoad,
  failed,
}: BoardProps) {
  const [example, setExample] = useState(0);
  const [anchor, setAnchor] = useState<string | null>(null);
  const [autoplay, setAutoplay] = useState(false);
  const [status, setStatus] = useState("");
  const sheet = useRef<HTMLDivElement>(null);
  const demo = frames.length === 0;
  const all = demo ? examplesPages[example].map((f) => (scene ? { ...f, scene } : f)) : frames;
  // Keep a stable page while browsing, even when older messages get prepended.
  const stop = all.findIndex((f) => f.id === anchor) + 1 || all.length;
  const start = Math.max(0, stop - 4);
  const live = stop === all.length;
  const page = all.slice(start, stop);
  const first = page[0];
  const last = page[page.length - 1];
  const selected = all.findIndex((f) => f.id === reading);
  const title = demo
    ? titles[example]
    : page.length === 1
      ? "第 1 格"
      : "第 " + (start + 1) + " – " + stop + " 格";
  const turn = (forward: boolean) => {
    if (demo) setExample(example + (forward ? 1 : -1));
    else if (forward) setAnchor(all[stop + 4] ? all[stop + 3].id : null);
    else if (start) setAnchor(all[Math.max(4, start) - 1].id);
    else if (hasOlder) {
      setAnchor(last.id);
      onLoad();
    }
    if (sheet.current) sheet.current.scrollTop = 0;
  };
  const read = (frame: ComicFrame, play = false) => {
    setAutoplay(play);
    onRead(frame.id);
  };
  useEffect(() => {
    if (!demo && live && sheet.current) sheet.current.scrollTop = sheet.current.scrollHeight;
  }, [last.id, live, demo, chatting]);
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 3400);
    return () => window.clearTimeout(timer);
  }, [status]);

  const selectFrame = useCallback(
    (id: string | null) => {
      if (!id) setAutoplay(false);
      onRead(id);
    },
    [onRead],
  );

  const save = async () => {
    try {
      const short = page.some((f) => !fits(f));
      await savePage(sheet.current!, title);
      setStatus(short ? "已导出画面，长对白按气泡截取" : "已生成本页 PNG");
    } catch {
      setStatus("导出失败，请重试或截屏保存");
    }
  };
  return (
    <section className="ink-board" aria-label="漫画">
      <header className="ink-bar">
        <div className="ink-story">
          <b>{demo ? "示例漫画" : live ? "即兴连载" : "回看"}</b>
          <h2>{title}</h2>
        </div>
        <div className="ink-tools">
          <label>
            <Icon name="scene" />
            {scene ? scenes[scene] : "自动切景"}
            <Icon name="down" size={13} />
            <select
              aria-label="切换场景"
              value={scene || ""}
              onChange={(e) => onScene((e.target.value as Scene) || undefined)}
            >
              <option value="">自动切景</option>
              {Object.entries(scenes).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button onClick={() => read(first, true)} aria-label="播放本页" title="逐格播放">
            <Icon name="play" />
            <span>播放</span>
          </button>
          <button onClick={() => void save()} aria-label="导出本页 PNG" title="保存本页画面">
            <Icon name="download" />
            <span>保存</span>
          </button>
        </div>
      </header>
      <div ref={sheet} className="ink-sheet">
        <div className={"ink-grid amount-" + page.length}>
          {page.map((frame) => (
            <button
              key={frame.id}
              className="ink-frame"
              aria-label={"放大阅读 " + frame.name + " 的对白"}
              onClick={() => read(frame)}
            >
              <ComicPanel frame={frame} />
              {!fits(frame) && (
                <span className="ink-more" data-right={frame.right}>
                  读全文
                </span>
              )}
            </button>
          ))}
          {page.length === 3 && (
            <div className="ink-continue">
              <b>
                TO BE
                <br />
                CONTINUED!
              </b>
              <span>下一句，轮到你了</span>
            </div>
          )}
        </div>
      </div>
      <footer className="ink-pages">
        <button
          onClick={() => turn(false)}
          disabled={demo ? example === 0 : !start && (!hasOlder || loading)}
          aria-label="上一页"
        >
          <Icon name="back" size={17} />
          {!demo && !start && hasOlder ? (failed ? "重试" : loading ? "加载中" : "更早") : "上一页"}
        </button>
        {demo ? (
          <span>
            {number(example + 1)} <i>/</i> {number(examplesPages.length)}
          </span>
        ) : !live ? (
          <button className="ink-catchup" onClick={() => setAnchor(null)}>
            回到最新 (+{all.length - stop})<Icon name="last" size={15} />
          </button>
        ) : (
          <span>共 {frames.length} 格</span>
        )}
        <button
          onClick={() => turn(true)}
          disabled={demo ? example === examplesPages.length - 1 : live}
          aria-label="下一页"
        >
          下一页
          <Icon name="next" size={17} />
        </button>
      </footer>
      {status && (
        <span className="ink-toast" role="status">
          {status}
        </span>
      )}
      {selected >= 0 && (
        <Reader frames={all} index={selected} autoplay={autoplay} onSelect={selectFrame} />
      )}
    </section>
  );
}
