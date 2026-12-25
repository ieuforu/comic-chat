import { Icon, Logo } from "../comic/Icons";

interface PanelHeaderProps {
  buildId: string;
  connected: boolean;
  retrying: boolean;
  onlineCount: number;
  chatting: boolean;
  latestIsImage: boolean;
  toggle: () => void;
}

export function PanelHeader({
  buildId,
  connected,
  retrying,
  onlineCount,
  chatting,
  latestIsImage,
  toggle,
}: PanelHeaderProps) {
  return (
    <header className="ink-top">
      <Logo />
      <div className="ink-sub">即兴漫画聊天室</div>
      <div className="ink-links">
        <span className="ink-live" data-active={connected} title={"版本 " + (buildId || "dev")}>
          {connected ? onlineCount + " 人在线" : retrying ? "重连中" : "连接中"}
        </span>
        <a href="/rules.html" target="_blank" rel="noreferrer" aria-label="房间规则">
          <Icon name="info" />
          <span>房间规则</span>
        </a>
        <button type="button" className="ink-toggle" onClick={toggle}>
          <Icon name={chatting ? "book" : latestIsImage ? "scene" : "chat"} />
          {chatting ? "漫画" : latestIsImage ? "图片" : "聊天"}
        </button>
      </div>
    </header>
  );
}
