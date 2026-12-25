import assert from "node:assert/strict";
import test from "node:test";
import { direct, examplesPages, prompts, type Mood } from "../src/chat/comic/director.ts";
import type { EventMessage } from "../src/chat/types.ts";

function line(content: string, seq = 1, speaker = 0): EventMessage {
  return {
    type: "chat",
    content,
    seq,
    clientId: ["one", "two"][speaker],
    sender: ["⚡ 打字的猫 #a1234", "❄️ FROST #b2345"][speaker],
  };
}
test("the script only uses confirmed dialogue, never media or control messages", () => {
  const frames = direct([
    { type: "typing", content: "la" },
    { type: "image", content: "media-id", seq: 1 },
    line("  ", 2),
    line("听到了吗？", 3),
    { type: "chat", content: "unconfirmed" },
    { type: "delete", seq: 5 },
  ]);
  assert.equal(frames.length, 1);
  assert.equal(frames[0].id, "msg-3");
  assert.equal(frames[0].name, "打字的猫");
  assert.equal(frames[0].text, "听到了吗？");
  assert.equal(JSON.stringify(frames).includes("a1234"), false);
});
test("emotions recognize questions, negation, emoji and short replies", () => {
  const cases: [string, Mood][] = [
    ["我好开心呀，哈哈哈！", "happy"],
    ["不开心了", "sad"],
    ["可恶！", "angry"],
    ["今晚去哪？", "curious"],
    ["🤯", "shocked"],
    ["你居然回来了？！", "shocked"],
    ["嘿嘿", "sly"],
    ["我喜欢你", "shy"],
    ["你好", "calm"],
    ["I took the train.", "calm"],
    ["I am not happy", "sad"],
    ["太棒了！", "happy"],
  ];
  for (const [text, mood] of cases) assert.equal(direct([line(text)])[0].mood, mood, text);
  assert.equal(direct([line("可恶！"), line("……", 2, 1)])[1].mood, "shy");
  assert.equal(direct([line("😂"), line("是啊", 2, 1)])[1].mood, "happy");
});
test("a question and response share a shot, keep their roles and use scene continuity", () => {
  const messages = [
    line("咖啡怎么在发光？"),
    line("嘿嘿", 2, 1),
    line("快跑！", 3),
    line("现在去月球吧", 4, 1),
  ];
  const frames = direct(messages);
  assert.deepEqual(
    frames.map((f) => f.actor),
    [0, 3, 0, 3],
  );
  assert.deepEqual(
    frames.map((f) => f.scene),
    ["cafe", "cafe", "cafe", "space"],
  );
  assert.deepEqual(
    frames.map((f) => f.shot),
    ["wide", "duo", "action", "wide"],
  );
  assert.equal(frames[1].other, frames[0].actor);
  assert.notEqual(frames[1].right, frames[0].right);
  assert.equal(frames[2].sfx, "ZAP!");
  assert.ok(direct(messages, "rain").every((f) => f.scene === "rain"));
  assert.deepEqual(direct(messages), frames);
  assert.equal(direct(messages.slice(1))[0].id, frames[1].id);
  assert.equal(direct(messages.slice(1))[0].scene, "city");
});
test("thread suggestions pick up a recent detail without repeating a sent line", () => {
  const seed = prompts([]);
  assert.equal(seed.length, 3);
  const messages = [line(seed[0]), line("然后呢？", 2, 1)];
  const choices = prompts(direct(messages));
  assert.match(choices[0], /昨天/);
  assert.equal(new Set(choices).size, 3);
  assert.ok(!prompts(direct([...messages, line(choices[0], 3)])).includes(choices[0]));
});
test("example frames have a separate namespace and cannot be posted into the room", () => {
  assert.ok(examplesPages.every((page) => page.length === 4));
  assert.equal(new Set(examplesPages.flat().map((f) => f.id)).size, examplesPages.flat().length);
  assert.ok(examplesPages.flat().every((f) => f.id.startsWith("demo-")));
  assert.deepEqual(direct([]), []);
});
