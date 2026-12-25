import type { ClipboardEvent, FormEvent } from "react";
import { MAX_CHAT_RUNES } from "../constants";
import { Icon } from "../comic/Icons";
import type { Profile } from "../types";

interface ComposerProps {
  input: string;
  connected: boolean;
  uploading: boolean;
  rateNotice: string;
  updateNotice: string;
  typingUsers: string[];
  user: Profile | null;
  onInputChange: (value: string) => void;
  onPaste: (e: ClipboardEvent<HTMLInputElement>) => void;
  onSubmit: (e: FormEvent) => void;
  ideas: string[];
  inspiring: boolean;
  onIdeas: () => void;
}

export function Composer({
  input,
  connected,
  uploading,
  rateNotice,
  updateNotice,
  typingUsers,
  user,
  onInputChange,
  onPaste,
  onSubmit,
  ideas,
  inspiring,
  onIdeas,
}: ComposerProps) {
  const typingText = typingUsers.length
    ? typingUsers.slice(0, 2).join("、") + " 正在构思对白…"
    : "";
  const count = Array.from(input).length;
  const notice = uploading ? "正在上传图片…" : rateNotice || updateNotice || typingText;
  return (
    <div className="ink-composer">
      {inspiring && !input && (
        <div className="ink-options" id="suggestions">
          {ideas.map((text) => (
            <button
              key={text}
              onClick={() => {
                onInputChange(text);
                document.getElementById("dialogue")?.focus();
              }}
            >
              {text}
              <Icon name="arrow" size={15} />
            </button>
          ))}
        </div>
      )}
      <div className="ink-meta">
        <span role="status">
          {notice || (user ? user.emoji + " " + user.name + " · 公开房间" : "等待加入…")}
        </span>
        {!input && (
          <button type="button" aria-expanded={inspiring} onClick={onIdeas}>
            <Icon name={inspiring ? "close" : "idea"} size={16} />
            {inspiring ? "收起" : "来点灵感"}
          </button>
        )}
        {input.length > 0 && (
          <small data-excess={count > MAX_CHAT_RUNES}>
            {count} / {MAX_CHAT_RUNES}
          </small>
        )}
      </div>
      <form onSubmit={onSubmit}>
        <input
          id="dialogue"
          aria-label="对白"
          autoComplete="off"
          value={input}
          maxLength={MAX_CHAT_RUNES * 2}
          placeholder="输入一句对白…"
          enterKeyHint="send"
          onChange={(event) => onInputChange(event.target.value)}
          onPaste={onPaste}
        />
        <button type="submit" aria-label="发送对白" disabled={!connected || !input.trim()}>
          POW!
        </button>
      </form>
    </div>
  );
}
