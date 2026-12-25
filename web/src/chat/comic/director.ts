import type { EventMessage } from "../types.ts";

export type Mood = "happy" | "angry" | "shocked" | "sad" | "curious" | "calm" | "shy" | "sly";
export type Scene = "city" | "space" | "cafe" | "rain";
export type Shot = "wide" | "close" | "duo" | "action";
export interface ComicFrame {
  id: string;
  name: string;
  text: string;
  mood: Mood;
  shot: Shot;
  scene: Scene;
  actor: number;
  other: number;
  right: boolean;
  sfx: string;
  index: number;
}

export const scenes: Record<Scene, string> = {
  city: "城市",
  space: "宇宙",
  cafe: "咖啡馆",
  rain: "雨夜",
};
export const moods: Record<Mood, string> = {
  happy: "开心",
  angry: "生气",
  shocked: "震惊",
  sad: "低落",
  curious: "好奇",
  calm: "平静",
  shy: "害羞",
  sly: "得意",
};

const symbols = ["⚡", "🗡", "🔥", "❄", "🧪", "💥", "🔮", "🛡", "🌪", "👁"];
const roleNames = [
  "VOLT",
  "NINJA",
  "BLAZE",
  "FROST",
  "TOXIC",
  "MECH",
  "VOID",
  "TITAN",
  "AERO",
  "PSYCHO",
];

// A small multilingual nearest-neighbour classifier. Character n-grams also
// handle short Chinese replies, emoji and words omitted by word tokenizers.
// All prototypes are authored here. Nothing is trained on room history.
const examples: Record<Mood, string[]> = {
  happy: [
    "太开心了",
    "笑死我了",
    "哈哈哈",
    "哈哈",
    "好耶",
    "太棒了",
    "真好",
    "谢谢你",
    "成功了",
    "好可爱",
    "喜欢这个",
    "搞定啦",
    "我们赢了",
    "太好了",
    "好高兴",
    "好好笑",
    "好有趣",
    "好漂亮",
    "真不错",
    "好消息",
    "happy",
    "haha",
    "lol",
    "amazing",
    "great",
    "thanks",
    "awesome",
    "yay",
    "😂",
    "😆",
    "🤣",
    "😊",
    "🥳",
    "😄",
    "嬉しい",
    "やった",
  ],
  angry: [
    "气死我了",
    "生气",
    "不公平",
    "讨厌",
    "烦死了",
    "好烦",
    "闭嘴",
    "可恶",
    "不许动",
    "住手",
    "够了",
    "别吵了",
    "不行",
    "放开",
    "还给我",
    "别惹我",
    "愤怒",
    "混蛋",
    "mad",
    "angry",
    "hate",
    "stop it",
    "shut up",
    "😡",
    "🤬",
    "😤",
    "👿",
    "💢",
  ],
  shocked: [
    "什么情况",
    "怎么可能",
    "不可能",
    "天哪",
    "我的天",
    "居然",
    "救命",
    "快跑",
    "糟了",
    "不会吧",
    "竟然",
    "吓死我了",
    "等等",
    "完蛋了",
    "震惊",
    "怎么回事",
    "快看",
    "真的假的",
    "啊啊啊",
    "哇",
    "哇塞",
    "原来是你",
    "嘭",
    "wow",
    "omg",
    "no way",
    "what the",
    "😱",
    "😨",
    "🤯",
    "😳",
    "😮",
    "えっ",
  ],
  sad: [
    "很难过",
    "好伤心",
    "想哭",
    "哭了",
    "对不起",
    "我累了",
    "没事的",
    "想你了",
    "好孤独",
    "再见",
    "失望",
    "心碎",
    "失败了",
    "遗憾",
    "我输了",
    "不开心",
    "好可惜",
    "难受",
    "唉",
    "哎",
    "好想你",
    "sad",
    "sorry",
    "lonely",
    "miss you",
    "tired",
    "😭",
    "😢",
    "🥲",
    "😞",
    "💔",
    "😔",
    "🥺",
  ],
  curious: [
    "怎么了",
    "为什么",
    "在哪里",
    "哪儿",
    "你是谁",
    "你觉得呢",
    "什么",
    "真的假的",
    "然后呢",
    "可以吗",
    "是不是",
    "怎么办",
    "什么意思",
    "到底",
    "谁在",
    "要不要",
    "有没有",
    "why",
    "where",
    "who",
    "when",
    "how",
    "what",
    "really",
    "🤔",
    "🧐",
    "👀",
    "なぜ",
  ],
  calm: [
    "你好",
    "早上好",
    "晚上好",
    "晚安",
    "早安",
    "嗯嗯",
    "好吧",
    "知道了",
    "收到",
    "没问题",
    "没关系",
    "好的",
    "明天见",
    "hello",
    "hi",
    "ok",
    "good morning",
    "good night",
    "こんにちは",
    "🙂",
    "😌",
  ],
  shy: [
    "我喜欢你",
    "爱你",
    "心动",
    "亲亲",
    "害羞",
    "不好意思",
    "抱抱",
    "表白",
    "脸红",
    "有点紧张",
    "约会",
    "love you",
    "cute",
    "blush",
    "🥰",
    "😘",
    "😍",
    "💕",
    "❤",
    "💖",
    "🙈",
  ],
  sly: [
    "嘿嘿",
    "嘻嘻",
    "你猜",
    "我就知道",
    "果然",
    "秘密",
    "不告诉你",
    "上当了",
    "开个玩笑",
    "其实",
    "计划通",
    "谁说的",
    "早就",
    "骗你的",
    "惊喜",
    "别告诉",
    "偷偷",
    "guess",
    "secret",
    "kidding",
    "😏",
    "😎",
    "😉",
    "😈",
    "🤫",
  ],
};
function features(text: string) {
  const chars = Array.from(
    text
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\p{P}\s\uFE0F]/gu, ""),
  );
  const v = new Map<string, number>();
  for (let n = 1; n <= 3; n++) {
    for (let i = 0; i <= chars.length - n; i++) {
      const token = chars.slice(i, i + n).join("");
      v.set(token, n === 1 ? 0.35 : n === 2 ? 1.5 : 2);
    }
  }
  return v;
}

const samples = (Object.keys(examples) as Mood[]).flatMap((mood) =>
  examples[mood].map((text) => {
    const v = features(text);
    const norm = [...v.values()].reduce((s, w) => s + w * w, 0);
    return {
      mood,
      v,
      norm,
      word: /^[a-z ]+$/i.test(text) ? new RegExp("\\b" + text + "\\b", "i") : null,
    };
  }),
);
function classify(text: string): Mood {
  const line = text.trim();
  if (/[?!！？]{2,}/u.test(line) && /[?？]/u.test(line) && /[!！]/u.test(line)) return "shocked";
  if (/不开心|不高兴|不快乐|\b(?:not happy|unhappy)\b/iu.test(line)) return "sad";
  if (/不生气|不难过|别难过|没生气|没在生气|\bnot (?:mad|angry|sad)\b/iu.test(line)) return "calm";
  const v = features(line);
  let best = 0.34;
  let result: Mood = "calm";
  for (const sample of samples) {
    if (sample.word && !sample.word.test(line)) continue;
    let overlap = 0;
    for (const [token, w] of sample.v) overlap += (v.get(token) || 0) * w;
    // Avoid one common character changing the tone of an entire sentence.
    if (
      sample.v.size === 1 &&
      v.size > 1 &&
      !/\p{Extended_Pictographic}/u.test([...sample.v.keys()][0])
    )
      continue;
    const score = (overlap / sample.norm) * (1 + Math.min(0.3, sample.v.size * 0.03));
    if (score > best) {
      result = sample.mood;
      best = score;
    }
  }
  if (/[?？]/u.test(line) && (result === "calm" || best < 1)) return "curious";
  if (result === "calm" && /[!！]{2,}/u.test(line)) return "shocked";
  return result;
}
function response(line: string, result: Mood, previous?: Mood) {
  if (/^[.。…]+$/u.test(line))
    return previous === "shocked" || previous === "angry" ? "shy" : "sad";
  if (/^(真的|真是|确实|没错|是啊|嗯|yes|same)[。.!！]*$/iu.test(line) && previous) {
    return previous === "curious" ? "sly" : previous;
  }
  return result;
}

function location(text: string): Scene | undefined {
  if (
    /星球|银河|飞船|太空|外星|宇宙|月球|火星|黑洞|星际|\b(?:spaceship|planet|space|galaxy)\b|🚀|🪐/iu.test(
      text,
    )
  )
    return "space";
  if (/咖啡|茶馆|奶茶|餐厅|拿铁|早餐|蛋糕|甜点|café|cafe|coffee|latte|cake|☕|🍰/iu.test(text))
    return "cafe";
  if (
    /下雨|雨伞|大雨|雷声|阵雨|暴风|暴雨|打雷|\b(?:rain(?:ing|y)?|storm|umbrella)\b|🌧|☔/iu.test(
      text,
    )
  )
    return "rain";
  if (
    /地铁|天台|街道|红绿灯|路口|城市|回家|雨停|天晴|地球|\b(?:city|street|train)\b|🏙/iu.test(text)
  )
    return "city";
}
const effects: Partial<Record<Mood, string[]>> = {
  angry: ["BAM!", "GRR!"],
  shocked: ["WHAT?", "BOOM!"],
  happy: ["HA!", "YAY!"],
  shy: ["THUMP"],
  sly: ["HEH!"],
  sad: ["..."],
  curious: ["?"],
};
function hash(s: string) {
  let code = 13;
  for (const ch of s) code = (Math.imul(code, 31) + ch.codePointAt(0)!) >>> 0;
  return code;
}
// Classify only new messages. Weak keys allow deleted or discarded history
// to disappear; reaction shots still re-evaluate their surrounding context.
function analyze(message: EventMessage, text: string) {
  const sender = message.sender?.trim() || "";
  const idx = symbols.findIndex((symbol) => sender.startsWith(symbol));
  const actor = idx < 0 ? hash(message.clientId || sender) % symbols.length : idx;
  const label = idx < 0 ? sender : sender.replace(/^\S+\s+/u, "");
  return {
    actor,
    name: label.replace(/\s+#[a-z0-9_-]{5}$/iu, "").trim() || roleNames[actor],
    scene: location(text),
    mood: classify(text),
    beat: hash(text + message.seq),
    punch: /快跑|出发|冲[啊呀！!]|开火|爆炸|发射|撞|颤抖|轰|动手|跑啊|\brun!|\bgo!|💥/iu.test(text),
  };
}
const annotations = new WeakMap<EventMessage, ReturnType<typeof analyze>>();

export function direct(messages: EventMessage[], theme?: Scene): ComicFrame[] {
  let scene: Scene = "city";
  const frames: ComicFrame[] = [];
  let last: EventMessage | undefined;
  for (const msg of messages) {
    if (msg.type !== "chat" || !msg.content?.trim() || typeof msg.seq !== "number") continue;
    const text = msg.content;
    const notes = annotations.get(msg) ?? analyze(msg, text);
    annotations.set(msg, notes);
    const { actor, name, scene: setting, beat, punch } = notes;
    const prev = frames.at(-1);
    const exchanged = !!last && !!last.clientId && last.clientId !== msg.clientId;
    const establishing = !prev || (setting && scene !== setting);
    scene = setting || scene;
    const mood = response(text.trim(), notes.mood, prev?.mood);
    let shot: Shot = "close";
    if (punch || mood === "angry" || (mood === "shocked" && prev?.shot !== "action"))
      shot = "action";
    else if (establishing) shot = "wide";
    else if (exchanged && prev?.shot !== "duo" && (prev?.mood === "curious" || beat % 3 === 1))
      shot = "duo";
    else if (prev?.shot === "close") shot = exchanged ? "duo" : "wide";
    const other = exchanged && prev ? prev.actor : actor;
    const opts = effects[mood];
    const sfx = punch
      ? "ZAP!"
      : opts && (shot === "action" || shot === "close")
        ? opts[beat % opts.length]
        : "";
    frames.push({
      id: "msg-" + msg.seq,
      text,
      name,
      actor,
      other,
      scene: theme || scene,
      mood,
      shot,
      sfx,
      right: exchanged && prev ? !prev.right : (prev?.right ?? false),
      index: msg.seq,
    });
    last = msg;
  }
  return frames;
}
type Example = [string, number, Mood, Shot, Scene, string];
const scripts: Example[][] = [
  [
    ["你看，月亮怎么熄了？", 0, "curious", "wide", "city", ""],
    ["糟了，谁碰了开关？！", 2, "shocked", "close", "city", "?!"],
    ["我只点了一份拿铁。", 6, "shy", "duo", "cafe", ""],
    ["那你点的是全宇宙大杯！", 0, "happy", "action", "space", "POP!"],
  ],
  [
    ["雨怎么往天上落？", 3, "curious", "wide", "rain", ""],
    ["是时间在倒流！", 1, "shocked", "action", "rain", "ZIP!"],
    ["那我能把刚才的话收回吗？", 3, "shy", "duo", "rain", ""],
    ["不行。我又听了一遍。", 1, "sly", "close", "rain", "HEH!"],
  ],
  [
    ["最后一块蛋糕去哪了？", 4, "curious", "wide", "cafe", ""],
    ["没看见。", 8, "calm", "close", "cafe", ""],
    ["你嘴角的奶油在发光！", 4, "angry", "action", "cafe", "BAM!"],
    ["那是……星尘。", 8, "shy", "duo", "space", ""],
  ],
];
export const examplesPages: ComicFrame[][] = scripts.map((page, n) =>
  page.map(([text, actor, mood, shot, scene, sfx], i) => ({
    id: "demo-" + n + "-" + i,
    index: i + 1,
    text,
    actor,
    other: page[(i + 3) % 4][1],
    name: roleNames[actor],
    mood,
    shot,
    scene,
    right: i % 2 === 1,
    sfx,
  })),
);

const cues: Record<Scene, string[]> = {
  city: [
    "电梯里多出了一层，按钮上写着「昨天」。",
    "刚刚路过的人，怎么和我长得一模一样？",
    "我在天台捡到了一颗还热着的星星。",
  ],
  cafe: [
    "杯底写着一个地址，竟然是我们家。",
    "老板说，今天可以用一个秘密换一杯拿铁。",
    "蛋糕开口了，它说它不想过生日。",
  ],
  rain: [
    "等等，这把伞下面的时间好像停了。",
    "水洼里的人影，比我们先走了一步。",
    "雨停了，可那个人还在一点点消失。",
  ],
  space: [
    "地球刚刚给我打了个未接来电。",
    "等等，飞船上怎么会有第五个人？",
    "黑洞把我们的外卖送回来了！",
  ],
};
function options(last?: ComicFrame): string[] {
  if (!last) return [cues.city[0], cues.rain[1], cues.space[0]];
  const [a, b, c] = cues[last.scene];
  switch (last.mood) {
    case "curious":
      return ["我知道答案，不过你得先答应我一件事。", b, c];
    case "angry":
      return ["先别动手！我有证据。", a, b];
    case "shocked":
      return ["嘘，先装作什么都没发生。", c, a];
    case "shy":
      return ["其实，我也有件事想告诉你。", b, c];
    case "sad":
      return ["我陪你，我们还有一次机会。", c, b];
    case "happy":
      return ["太好了！现在只剩下最后一个问题了。", a, c];
    case "sly":
      return ["你是不是早就知道了？", b, a];
    default:
      return [a, b, c];
  }
}

// Follow a concrete detail from the last few lines when a player needs a
// starting point. These are drafts, never messages attributed to a player.
const threads: [RegExp, string, string][] = [
  [/电梯|昨天/u, "门一开，昨天的我正等着进来。", "别按！上一个按的人还没回来。"],
  [/门一开|回来/u, "他递给我一张票，目的地是明天。", "只有影子出来了，门又关上了。"],
  [/水洼|人影|影子/u, "它好像有话要说。把伞拿开试试？", "糟了，我的影子也跟着它走了！"],
  [/电话|来电|地球/u, "接起来听听，万一是来道歉的呢？", "电话那头，是我小时候的声音。"],
  [/咖啡|拿铁|奶茶|杯底/u, "等等，杯底居然有一片银河！", "老板说，喝完就会忘掉一个秘密。"],
  [/星星|星球|宇宙|银河/u, "那颗最亮的星星，刚刚眨了两下眼。", "快看，飞船上还有两个空位！"],
  [/月球|月亮/u, "难怪今晚的潮水迟到了。", "嘘，别把月亮吵醒了。"],
  [/蛋糕|生日/u, "可是，蜡烛刚刚自己许了个愿。", "先别切，里面好像有东西在敲门。"],
  [/秘密|惊喜/u, "先说好，这个秘密只在今天有效。", "你确定周围没有第三个人吗？"],
  [/明天|时间|倒流/u, "等等，你的手表为什么在倒着走？", "要是明天不来，我们还得上班吗？"],
  [/黑洞|飞船|外星/u, "驾驶舱里居然是一只猫。", "别关舱门，我的外卖还在地球！"],
];
export function prompts(recent: ComicFrame[]): string[] {
  const lines = recent.slice(-4).reverse();
  const suggestions = options(lines[0]);
  for (const f of lines) {
    const thread = threads.find(([match]) => match.test(f.text));
    if (thread) {
      suggestions.unshift(thread[1], thread[2]);
      break;
    }
  }
  return [...new Set([...suggestions, ...cues.city, ...cues.space])]
    .filter((t) => !lines.some((f) => f.text === t))
    .slice(0, 3);
}
