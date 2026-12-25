import { useId } from "react";
import type { ComicFrame, Shot } from "./director";
import { cast, INK, PAPER } from "./inks";
import { Backdrop } from "./Backdrop";
import { Hero } from "./Hero";
import { ellipsis, letter, printable, widthOf } from "./lettering";

interface Props {
  frame: ComicFrame;
}

const TYPE = 'Arial, "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const DISPLAY = 'Impact, "Arial Black", "Noto Sans CJK SC", sans-serif';

// Frame coordinates are always authored left-to-right. Reflect the illustration
// and balloon together, then undo the reflection locally for each text layer.
const cameras: Record<Shot, { hero: string; tail: [number, number] }> = {
  wide: { hero: "translate(130 198) scale(.97)", tail: [211, 218] },
  close: { hero: "translate(96 173) scale(1.67)", tail: [235, 221] },
  duo: { hero: "translate(120 200) scale(.97)", tail: [201, 224] },
  action: { hero: "translate(133 190) rotate(-5) scale(1.14)", tail: [233, 211] },
};

function Balloon({ frame }: Props) {
  const { cx, cy, font, step, lines, w, h } = letter(frame);
  const [tx, ty] = cameras[frame.shot].tail;
  const x = w / 2;
  const y = h / 2;
  const loud = frame.mood === "angry" || frame.mood === "shocked";
  const shape = loud
    ? `M${-x} ${4 - y}l${x * 0.33} 4L${-x * 0.48} ${-y - 7}l${x * 0.46} 9L${x * 0.23} ${-y - 6}L${x * 0.56} ${5 - y}L${x} ${-y}L${x - 5} ${-0.45 * y}L${x + 8} ${-0.14 * y}L${x - 4} ${y * 0.29}L${x} ${y}L${x * 0.56} ${y - 6}L${x * 0.43} ${y + 5}L${x * 0.07} ${y - 2}Q${-x * 0.2} ${y + 17} ${tx - cx} ${ty - cy}L${-x * 0.45} ${y - 3}L${-x * 0.74} ${y + 5}L${-x * 0.75} ${y - 7}L${-x} ${y - 2}L${5 - x} ${y * 0.32}L${-x - 9} 0L${5 - x} ${-y * 0.46}Z`
    : `M${-x} 1Q${-x - 4} ${-y + 3} ${-x * 0.42} ${-y + 1}C${x * 0.6} ${-y - 5} ${x + 4} ${-y} ${x} 0Q${x} ${y + 4} 0 ${y - 1}Q${-x * 0.18} ${y + 14} ${tx - cx} ${ty - cy}Q${-x * 0.48} ${y + 8} ${-x * 0.38} ${y - 4}Q${-x} ${y - 4} ${-x} 1Z`;
  return (
    <g transform={`translate(${cx} ${cy})`} strokeLinejoin="round">
      <path d={shape} fill={INK} stroke={INK} strokeWidth="5" transform="translate(4 5)" />
      <path d={shape} fill={PAPER} stroke={INK} strokeWidth="4.6" />
      <g
        fontFamily={TYPE}
        fontSize={font}
        fill={INK}
        fontWeight="900"
        textAnchor="middle"
        transform={frame.right ? "scale(-1 1)" : undefined}
      >
        {lines.map((line, i) => (
          <text
            key={i}
            y={Math.round(font * 0.34 + (i - (lines.length - 1) / 2) * step)}
            textLength={line ? Math.min(w - 37, widthOf(line, font)) : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {line}
          </text>
        ))}
      </g>
    </g>
  );
}

function Nameplate({ frame }: Props) {
  const font = 21;
  const name = printable(frame.name);
  const label = widthOf(name, font) > 230 ? ellipsis(name, font, 218) : name;
  const width = Math.min(218, widthOf(label, font));
  const end = width + 48;
  const shape = `M0 0H${end}L${end - 6} 37H-5Z`;
  return (
    <g transform="translate(22 304) rotate(-2)">
      <path
        d={shape}
        transform="translate(4 5)"
        fill={cast[frame.actor].coat}
        stroke={INK}
        strokeWidth="3"
      />
      <path d={shape} fill={INK} stroke={INK} strokeWidth="3" />
      <path d="M6 5H12L8 31H2ZM16 5H20L16 31H12Z" fill={cast[frame.actor].coat} />
      <text
        transform={`translate(${29 + width / 2} 26) scale(${frame.right ? -1 : 1} 1)`}
        textAnchor="middle"
        fontFamily={TYPE}
        fontSize={font}
        textLength={width}
        lengthAdjust="spacingAndGlyphs"
        fontWeight="900"
        fill={PAPER}
      >
        {label}
      </text>
    </g>
  );
}

function Sfx({ frame }: Props) {
  if (!frame.sfx) return null;
  const word = frame.sfx;
  const excited = frame.shot === "action" || frame.mood === "shocked" || frame.mood === "angry";
  const quiet = frame.mood === "sad";
  const width = Math.min(163, Math.max(47, widthOf(word, 51)));
  const x = frame.shot === "duo" ? 292 : 408;
  const y = frame.shot === "duo" ? 301 : 250;
  const scale = frame.shot === "duo" ? 0.67 : 1;
  const color = quiet ? "#89ebff" : excited ? "#ffe229" : PAPER;
  return (
    <g transform={`translate(${x} ${y}) scale(${frame.right ? -scale : scale} ${scale})`}>
      {excited && (
        <path
          transform={word.length <= 2 ? "scale(.71 .87)" : undefined}
          d="M-100 32L-73 11L-104-20L-61-20L-74-62L-22-40L-4-74L13-47L54-72L53-44L97-61L78-21L105-8L71 5L93 28L54 25L61 56L28 34L1 73L-11 47L-48 72L-47 38L-82 56L-65 31Z"
          fill="#ff4e38"
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      <g
        transform="rotate(-13) skewX(-9)"
        strokeLinejoin="round"
        fontFamily={DISPLAY}
        fontWeight="1000"
        fontSize={word.length <= 2 ? 68 : 52}
        textAnchor="middle"
      >
        <text
          y="24"
          textLength={width}
          lengthAdjust="spacingAndGlyphs"
          stroke={INK}
          strokeWidth="12"
          fill={INK}
        >
          {word}
        </text>
        <text
          y="18"
          textLength={width}
          lengthAdjust="spacingAndGlyphs"
          stroke={INK}
          strokeWidth="9"
          fill={color}
          paintOrder="stroke"
        >
          {word}
        </text>
      </g>
    </g>
  );
}

export function ComicPanel({ frame }: Props) {
  const key = "screen" + useId().replace(/[^a-z0-9_-]/gi, "");
  const dots = `url(#${key})`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={printable(`${frame.name}：${frame.text}`)}
      viewBox="0 0 520 360"
      width="520"
      height="360"
    >
      <defs>
        <pattern
          id={key}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(22)"
        >
          <circle cx="3" cy="3" r="1.35" fill={INK} />
        </pattern>
      </defs>
      <g transform={frame.right ? "translate(520 0) scale(-1 1)" : undefined}>
        <Backdrop scene={frame.scene} dots={dots} action={frame.shot === "action"} />
        {frame.shot === "duo" && (
          <g transform="translate(425 247) scale(-.86 .86)">
            <Hero
              actor={frame.other}
              mood={frame.mood === "angry" ? "shocked" : frame.mood === "sad" ? "sad" : "curious"}
              dots={dots}
              listening
            />
          </g>
        )}
        <g transform={cameras[frame.shot].hero}>
          <Hero
            actor={frame.actor}
            mood={frame.mood}
            dots={dots}
            action={frame.shot === "action"}
          />
        </g>
        <Sfx frame={frame} />
        <Balloon frame={frame} />
        <Nameplate frame={frame} />
      </g>
    </svg>
  );
}
