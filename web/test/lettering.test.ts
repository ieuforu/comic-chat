import assert from "node:assert/strict";
import test from "node:test";

import type { ComicFrame, Shot } from "../src/chat/comic/director.ts";
import { ellipsis, fits, letter, printable, widthOf } from "../src/chat/comic/lettering.ts";

const frame = (text: string, shot: Shot = "wide"): ComicFrame => ({
  id: "dialogue",
  name: "VOLT",
  text,
  mood: "curious",
  shot,
  scene: "city",
  actor: 0,
  other: 2,
  right: false,
  sfx: "",
  index: 1,
});

const shots: Shot[] = ["wide", "close", "duo", "action"];

test("all four camera layouts keep mixed dialogue inside the balloon and the panel", () => {
  const text = "你好，VOLT！Are we there yet? 🛸";
  for (const shot of shots) {
    const panel = frame(text, shot);
    const layout = letter(panel);
    const { cx, cy, font, h, lines, step, w } = layout;
    assert.ok(fits(panel));
    assert.ok(lines.length > 1 && lines.length <= 4);
    assert.equal(lines.join("").replace(/\s/gu, ""), text.replace(/\s/gu, ""));
    assert.ok(cx - w / 2 >= 0 && cx + w / 2 <= 520);
    assert.ok(cy - h / 2 >= 0 && cy + h / 2 <= 360);
    assert.ok(lines.length * step <= h);
    for (const line of lines) assert.ok(widthOf(line, font) <= w - 37);
    assert.deepEqual(letter({ ...panel, right: true }), layout);
  }
});

test("explicit breaks, a blank line and multi-codepoint emoji survive the four-line limit", () => {
  const panel = frame("👩🏽‍🚀\r\n\r\n🇨🇳\n👨‍👩‍👧‍👦", "duo");
  assert.deepEqual(letter(panel).lines, ["👩🏽‍🚀", "", "🇨🇳", "👨‍👩‍👧‍👦"]);
  assert.ok(fits(panel));

  const longer = { ...panel, text: panel.text + "\n再来一格" };
  assert.deepEqual(letter(longer).lines, ["👩🏽‍🚀", "", "🇨🇳", "👨‍👩‍👧‍👦…"]);
  assert.ok(!fits(longer));
});

test("an overlong message gets a bounded preview and retains the original for the reader", () => {
  for (const shot of shots) {
    for (const text of ["夜".repeat(500), "W".repeat(500), "👩🏽‍🚀".repeat(80)]) {
      const panel = frame(text, shot);
      const { lines, truncated, w, font } = letter(panel);
      assert.ok(truncated && !fits(panel));
      assert.ok(lines.length <= 4);
      assert.ok(lines.at(-1)?.endsWith("…"));
      for (const line of lines) {
        assert.ok(widthOf(line, font) <= w - 37);
        if (text.startsWith("👩🏽‍🚀")) assert.match(line, /^(?:👩🏽‍🚀)+…?$/u);
      }
      assert.ok(text.startsWith(lines.join("").slice(0, -1)));
      assert.equal(panel.text, text);
    }
  }
});

test("XML-invalid characters are replaced without double escaping literal dialogue", () => {
  const special = "<&>'\"\t🚀";
  assert.equal(printable(special + "\r\n\u0000\u000B\u001F\uFFFE\uFFFF"), special + "\r\n�����");
  const panel = frame("<&>\u0000\n🍰\uFFFF");
  assert.deepEqual(letter(panel).lines, ["<&>�", "🍰�"]);
});

test("nameplate lettering fits its 218-unit text area without slicing a grapheme", () => {
  for (const glyph of ["李", "W", "👨‍👩‍👧‍👦", "🇨🇳", "e\u0301"]) {
    const name = glyph.repeat(30);
    assert.ok(widthOf(name, 21) > 230);
    const label = ellipsis(name, 21, 218);
    assert.ok(widthOf(label, 21) <= 218);
    assert.ok(label.endsWith("…"));
    const visible = label.slice(0, -1);
    assert.ok(visible.length > 0);
    assert.equal(visible, glyph.repeat(visible.length / glyph.length));
  }
});
