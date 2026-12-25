import type { ComicFrame } from "./director.ts";

const letters = typeof Intl.Segmenter === "undefined" ? null : new Intl.Segmenter(undefined);
const words =
  typeof Intl.Segmenter === "undefined"
    ? null
    : new Intl.Segmenter(undefined, { granularity: "word" });

function glyphs(text: string) {
  return letters ? Array.from(letters.segment(text), (part) => part.segment) : Array.from(text);
}

// Units are ems. Explicit SVG text lengths keep the standalone illustration
// stable when the browser and the export canvas choose different fallback fonts.
function em(glyph: string) {
  if (/^\s$/u.test(glyph)) return 0.3;
  if (/[iljI.,:;!'|`]/u.test(glyph) && glyph.length === 1) return 0.32;
  if (/^[frt(){}[\]"-]$/u.test(glyph)) return 0.42;
  if (/^[mwMW@#%&]$/u.test(glyph)) return 0.91;
  if (/^[A-Z]$/u.test(glyph)) return 0.72;
  if (/^[\u0020-\u00ff]$/u.test(glyph)) return 0.61;
  return 1.02;
}

const measure = (text: string) => glyphs(text).reduce((total, c) => total + em(c), 0);
export const widthOf = (text: string, font: number) => Math.round(measure(text) * font);

// XML 1.0 rejects control characters in both the SVG label and its text nodes.
export function printable(text: string) {
  return text.replace(/[\p{Cc}\uFFFE\uFFFF]/gu, (c) => (/[\t\r\n]/u.test(c) ? c : "�"));
}

export function ellipsis(text: string, font: number, width: number) {
  let visible = "";
  let size = em("…");
  for (const glyph of glyphs(text)) {
    size += em(glyph);
    if (size * font > width) break;
    visible += glyph;
  }
  return visible.trimEnd() + "…";
}

function tokenize(paragraph: string) {
  const pieces = words
    ? Array.from(words.segment(paragraph), (part) => part.segment)
    : glyphs(paragraph);
  const groups: string[] = [];
  for (const part of pieces) {
    // Keep sentence punctuation with the preceding word.
    if (groups.length && /^[!?。？！,，、.」”’）:：]/u.test(part))
      groups[groups.length - 1] += part;
    else groups.push(part);
  }
  return groups.map((text) => ({ text, size: measure(text) }));
}

function wrap(tokens: ReturnType<typeof tokenize>, width: number) {
  const lines: string[] = [];
  let line = "",
    used = 0;
  function add(word: string, size: number) {
    if (line && used + size > width) {
      lines.push(line.trim());
      line = "";
      used = 0;
    }
    if (!line && !word.trim()) return;
    line += word;
    used += size;
  }
  for (const { text, size } of tokens) {
    // A long URL still needs to fit. Only split on grapheme boundaries.
    if (size > width) for (const glyph of glyphs(text)) add(glyph, em(glyph));
    else add(text, size);
  }
  lines.push(line.trim());
  return lines;
}

// Narrow the measure to balance short replies without adding more rows.
function balance(tokens: ReturnType<typeof tokenize>, width: number) {
  const lines = wrap(tokens, width);
  if (lines.length < 2 || lines.length > 4) return lines;
  let best = lines;
  let longest = width;
  const unbroken = Math.max(...tokens.map((t) => t.size));
  for (let limit = width - 0.45; limit >= Math.max(width * 0.5, unbroken); limit -= 0.45) {
    const test = wrap(tokens, limit);
    if (test.length > lines.length) break;
    const max = Math.max(...test.map(measure));
    if (max < longest) {
      longest = max;
      best = test;
    }
  }
  return best;
}

export function letter(frame: ComicFrame) {
  const x = frame.shot === "close" || frame.shot === "action" ? 242 : 216;
  const width = 498 - x;
  const available = width - 42;
  const maxHeight = frame.shot === "duo" ? 106 : 122;
  const paragraphs = printable(frame.text).trim().split(/\r?\n/u, 5).map(tokenize);
  for (const font of [34, 29, 25, 22, 20]) {
    const step = Math.round(font * 1.26);
    const count = Math.min(4, Math.floor(maxHeight / step));
    const truncated = paragraphs.flatMap((tokens) => wrap(tokens, available / font)).length > count;
    if (truncated && font > 20) continue;
    const lines = paragraphs.flatMap((tokens) => balance(tokens, available / font));
    if (truncated) {
      lines.length = count;
      lines[count - 1] = ellipsis(lines[count - 1], font, available);
    }
    const h = Math.max(86, 42 + lines.length * step);
    const w = Math.max(
      166,
      Math.min(width, Math.max(...lines.map((line) => widthOf(line, font))) + 72),
    );
    return { cx: x + width / 2, cy: 20 + h / 2, font, step, lines, w, h, truncated };
  }
  throw new Error("Missing final lettering size");
}

export const fits = (frame: ComicFrame) => !letter(frame).truncated;
