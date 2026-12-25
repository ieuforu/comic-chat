import type { ComicFrame } from "./director";
import { cast, INK, PAPER } from "./inks";
import { BackHair, Emblem, Headgear } from "./Costumes";

type Mood = ComicFrame["mood"];
type HeroProps = Pick<ComicFrame, "actor" | "mood"> & {
  dots: string;
  action?: boolean;
  listening?: boolean;
};

// Each eyebrow is drawn from the outside in, with the far eye mirrored.
const brows: Record<Mood, string> = {
  happy: "M-17-12Q-5-23 11-15",
  shocked: "M-16-18Q-12-28 10-22",
  sad: "M-18-7Q0-9 10-19",
  angry: "M-20-17L12-4",
  shy: "M-15-11Q2-9 9-17",
  curious: "M-19-11Q-11-23 11-19",
  calm: "M-18-12Q-6-17 11-13",
  sly: "M-19-6L10-10",
};

const tilts = { happy: -9, shocked: -12, sad: 9, angry: 8, shy: 7, curious: -10, calm: 1, sly: 6 };

function Eye({ mood, far }: { mood: Mood; far: boolean }) {
  const round = mood === "shocked" || mood === "curious";
  const low = mood === "sad" || mood === "shy";
  const slit = mood === "sly" || mood === "angry";
  const closed = mood === "happy" || (mood === "sly" && far);
  const brow =
    far && mood === "curious" ? brows.angry : far && mood === "sly" ? brows.curious : brows[mood];
  const focus = mood === "shy" ? -5 : mood === "sad" ? 0 : 5;
  const eye = slit
    ? "M-17-5Q-4 1 12 0Q17 16-5 11Q-12 9-17-5Z"
    : round
      ? "M-16 1C-16-16 13-20 15-1C18 21-17 20-16 1Z"
      : "M-17-1Q-6-13 10-5Q16-2 14 8Q-8 20-17-1Z";
  return (
    <g transform={far ? "translate(43 1) scale(-.79 1)" : "translate(-6 3)"}>
      <path d={brow} fill="none" strokeWidth={mood === "angry" ? 6 : 4.4} />
      {closed ? (
        <path d="M-19 5Q0-13 12 5" strokeWidth="5.5" fill="none" />
      ) : (
        <g>
          <path d={eye} fill={PAPER} strokeWidth="3.2" />
          <path d={round ? "M-21-8L-12-8L-14-3Z" : "M-23-5L-10-6L-14 1Z"} stroke="none" />
          <g transform={`translate(${far ? -focus : focus} ${low ? 6 : slit ? 5 : 2})`}>
            <ellipse rx={mood === "shocked" ? 4.1 : 6.4} ry={slit ? 5.5 : 7.6} stroke="none" />
            {mood !== "shocked" && <circle cx="-2" cy="-2.5" r="2.4" fill={PAPER} stroke="none" />}
          </g>
        </g>
      )}
      {low && (
        <path d="M-19 14L-22 19M-13 15L-16 20M-7 17L-9 20" stroke="#99334a" strokeWidth="1.7" />
      )}
      {mood === "sad" && !far && (
        <path d="M-13 11Q-23 20-18 25Q-11 30-10 21Z" fill="#7ce8ff" strokeWidth="2" />
      )}
    </g>
  );
}

function Mouth({ mood, listening }: { mood: Mood; listening?: boolean }) {
  if (listening && mood !== "sad" && mood !== "shocked")
    return <path d="M4 37Q15 43 27 37" fill="none" strokeWidth="3" />;
  switch (mood) {
    case "happy":
      return (
        <g>
          <path d="M-8 27Q15 36 42 26Q34 59 13 54Q-2 51-8 27Z" strokeWidth="3" />
          <path d="M-5 30Q15 37 39 29L35 36Q17 43 0 37Z" fill={PAPER} stroke="none" />
          <path d="M5 46Q19 41 27 48Q16 57 5 46Z" fill="#ff6380" stroke="none" />
        </g>
      );
    case "angry":
      return (
        <g>
          <path d="M-4 43L2 30Q12 25 34 32L42 44L21 48Z" fill={PAPER} strokeWidth="3.2" />
          <path d="M1 39L26 37L36 40M9 38L8 43M28 32L28 37" strokeWidth="2.1" fill="none" />
        </g>
      );
    case "shocked":
      return (
        <g>
          <path d="M4 48Q3 29 20 29Q36 29 35 51Q32 58 21 53Q9 57 4 48Z" strokeWidth="3" />
          <path d="M9 48Q17 39 29 48L31 52Q21 49 12 51Z" stroke="none" fill="#ff6c89" />
        </g>
      );
    case "curious":
      return <ellipse cx="19" cy="39" rx="7" ry="8" strokeWidth="2" />;
    case "sad":
      return <path d="M-1 43Q15 32 33 43" strokeWidth="3.5" fill="none" />;
    case "shy":
      return <path d="M5 39Q11 44 17 40Q22 44 27 39" strokeWidth="3" fill="none" />;
    case "sly":
      return <path d="M-7 30Q17 40 36 34Q14 54-7 30Z" strokeWidth="3" fill={PAPER} />;
    case "calm":
      return <path d="M3 35Q19 39 34 34Q18 52 3 35Z" fill="#ca404e" strokeWidth="3.1" />;
  }
}

function Face({ actor, mood, dots, listening }: HeroProps) {
  const { coat, shade, skin, blush } = cast[actor];
  const tint = mood === "shy" || mood === "happy";
  return (
    <g transform={`rotate(${tilts[mood]} 0 48)`}>
      <BackHair actor={actor} />
      <path
        fill={skin}
        d="M-49-34Q-36-60 17-52Q54-50 59-18Q62-1 59 10L64 24Q59 48 25 65Q13 70-8 61L-36 44L-49 27Q-72 27-71 5Q-69-12-52-7Z"
      />
      <path
        fill={blush}
        stroke="none"
        d="M-53-5L-40-24L-23-40L45-43L55-28L37-21L16-23L-11-18L-4-27Q-45-12-30 19Q-27 48 17 64Q2 64-38 39L-49 25Q-68 22-68 6L-64-3Z"
      />
      <path fill={dots} stroke="none" opacity=".55" d="M-29 17Q-26 43 14 62Q-8 60-37 38L-45 22Z" />
      <path d="M-5 54L-16 48M-26 34L-26 36M-21 30L-20 31M-14 32L-14 33" strokeWidth="2.2" />
      {tint && (
        <g fill="#f0455f" opacity={mood === "shy" ? 0.53 : 0.34} stroke="none">
          <ellipse cx="-14" cy="24" rx="14" ry="6" />
          <ellipse cx="51" cy="22" rx="9" ry="5" />
        </g>
      )}
      <Headgear actor={actor} />
      <Eye mood={mood} far={false} />
      <Eye mood={mood} far />
      <path d="M21 10L30 19L20 23L16 21Z" fill={blush} stroke="none" />
      <path d="M23 12L29 19L23 21" strokeWidth="2.6" fill="none" />
      <path d="M17 11L20 14" strokeWidth="2.8" stroke={PAPER} />
      <Mouth mood={mood} listening={listening} />
      <g transform="translate(-58 12) rotate(-10)">
        <circle r="21" fill={shade} />
        <circle cx="-3" cy="-1" r="17" fill={coat} strokeWidth="3" />
        <g transform="translate(-3 -1)" fill={INK} stroke="none">
          <Emblem actor={actor} />
        </g>
        <path d="M-13 16L-10 24L1 27L4 20" fill={PAPER} strokeWidth="3" />
      </g>
      {mood === "shocked" && (
        <path d="M-35-13Q-47 0-40 6Q-24 13-35-13Z" fill="#a0edff" strokeWidth="2.5" />
      )}
      {mood === "angry" && (
        <path
          d="M-37-19Q-29-20-28-29M-23-27Q-21-19-14-19M-29-9Q-31-14-35-14"
          fill="none"
          stroke="#fc303b"
          strokeWidth="4"
        />
      )}
    </g>
  );
}

// The cuff and sleeve share a wrist pivot. Fingers are hand-drawn for each gesture.
function Gesture({ actor, mood, action }: HeroProps) {
  const { coat, shade } = cast[actor];
  const chin = mood === "curious" || mood === "sad" || mood === "shy";
  const x = mood === "shy" ? 19 : chin ? 44 : mood === "calm" ? 113 : 111;
  const y = mood === "shy" ? 104 : chin ? 100 : mood === "calm" ? 113 : 106;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${chin ? -10 : action ? 18 : 9}) scale(${action && !chin ? 1.27 : 1})`}
    >
      <path d="M-27 14Q-44 34-66 78L-51 131L23 64L23 27Z" fill={coat} />
      <path d="M-11 23L-24 65L-7 59L-31 91L19 63L18 23Z" fill={shade} stroke="none" />
      <g fill="#38314a" strokeWidth="3.8">
        {mood === "calm" ? (
          <g>
            <rect
              x="-11"
              y="-68"
              width="48"
              height="85"
              rx="9"
              fill={shade}
              transform="rotate(12)"
            />
            <rect x="-6" y="-68" width="47" height="85" rx="8" fill={coat} transform="rotate(12)" />
            <rect x="0" y="-60" width="13" height="20" rx="6" fill={INK} transform="rotate(12)" />
            <circle cx="18" cy="-52" r="4" fill="#a9edff" stroke="none" />
            <path d="M-19 26Q-31 17-29-9L-17-28Q-8-35-5-25L-8-13L15-21Q28-26 28-17L16-9Q28-12 26-3L13 5Q26 4 20 14L10 23Z" />
          </g>
        ) : mood === "happy" ? (
          <g>
            <path d="M-21 26Q-30 14-27-4Q-26-14-13-14L-27-58Q-28-71-15-67L2-24L17-67Q28-76 31-60L20-16Q34-20 33-5Q31 15 13 27Z" />
            <path fill="none" d="M-24-7Q-16-17 3-10Q15-5 2 3L-10 5M29-13L18-10L14 5L21 10L28 5" />
          </g>
        ) : mood === "shocked" ? (
          <g>
            <path d="M-21 26L-43-12Q-43-23-33-19L-20-5L-27-47Q-25-59-15-53L-6-19L-6-58Q-1-67 7-58L9-19L16-50Q25-57 28-47L22-11L34-32Q44-35 44-24Q40-5 19 24Z" />
            <path fill="none" d="M-14-1Q-1 0 4 13" />
          </g>
        ) : mood === "sly" ? (
          <g>
            <path d="M-17 24Q-29 14-32-27Q-30-42-20-35L-8-18L36-54Q48-57 50-45L20-13Q31-7 24 1Q28 12 14 24Z" />
            <path fill="none" d="M21-13L4-10Q-1-8 4 1L21-2M19 2L6 6L12 12" />
          </g>
        ) : mood === "shy" ? (
          <g>
            <path d="M-17 26L-23 11L-30-11Q-29-22-21-17L-15-10L-18-33Q-17-42-8-40L-3-33L0-48Q3-58 10-51L12-39Q19-49 24-34L23-18L29-24Q39-24 35-13L29 7L16 24Z" />
            <path
              d="M-14-16L-11-3M-3-33L-2-8M12-39L10-11M22-18L19-5"
              fill="none"
              strokeWidth="2.7"
            />
          </g>
        ) : mood === "sad" ? (
          <g>
            <path d="M-26-2L-15-40L-1-37L20-46L38-21L26 7Z" fill={PAPER} />
            <path d="M-21 24L-28 1L-21-16Q-19-22-8-15L-2-9L6-27Q12-30 18-23Q25-21 25-13L28 1L17 24Z" />
            <path d="M-2-9L5-1M15-23L6-10M23-14L17-6" strokeWidth="3" />
          </g>
        ) : chin ? (
          <g>
            <path d="M-21 24Q-26 11-34-4L-31-15Q-26-19-20-9L-12-2L-19-20L-10-32L14-37Q23-35 20-26L4-21L21-22Q30-19 25-12Q32-8 24 3L11 24Z" />
            <path fill="none" d="M-11-4L-2-15L20-16M-5 3L5-7L23-7" />
          </g>
        ) : (
          <g>
            <path d="M-21 22L-37-4L-32-26Q-30-31-21-27Q-18-38-7-33Q1-40 10-32Q22-37 27-25L32-10Q36 6 17 23Z" />
            <path
              fill="none"
              d="M-22-24L-20-9M-7-31L-4-14M10-29L11-13M29-5L12-11L-7-8Q-10 0 1 4L11 4L5 13"
            />
          </g>
        )}
        <path d="M-27 15L19 14L24 34L-32 37Z" fill={PAPER} />
        <path d="M-24 27L20 24" stroke={shade} strokeWidth="5" />
        <path d="M-16 9L-11 13M-21 4L-16 6" stroke="#8981ad" strokeWidth="2" />
      </g>
    </g>
  );
}

export function Hero(props: HeroProps) {
  const { actor, dots, listening, action, mood } = props;
  const { coat, shade, blush } = cast[actor];
  return (
    <g fill={INK} stroke={INK} strokeWidth="4.6" strokeLinejoin="round" strokeLinecap="round">
      <g transform={`skewX(${action ? -16 : mood === "sad" ? 6 : -3})`}>
        <path d="M-37 72Q-94 53-115 38L-115 65Q-137 75-175 55Q-153 109-47 108Z" fill={coat} />
        <path d="M-151 79L-105 92L-77 91M-113 55L-75 81" fill="none" strokeWidth="2.5" />
        <path d="M-132 226L-108 123Q-103 101-66 92L-41 80L9 68L51 83L86 109L122 208Z" fill={coat} />
        <path
          d="M-130 215L-98 121L-62 105L-35 143L55 93L86 114L64 124L83 195Z"
          fill={shade}
          stroke="none"
        />
        <path d="M-69 206L-67 129L-45 152L34 111L57 121L75 210Z" fill={INK} />
        <path d="M-27 132L22 115L40 220L-56 198Z" fill={dots} stroke="none" />
        <path d="M-32 31L-48 71L1 98L25 76L21 46Z" fill={blush} />
        <path d="M-38 67L-26 42L24 60L17 82Z" />
        <path d="M-66 58L-29 72L16 84L40 65L53 77L40 106L10 126L-61 102Z" fill={coat} />
        <path d="M-56 80L14 100L43 78L8 114L-52 94Z" fill={shade} stroke="none" />
        <path d="M-51 76L-16 88M29 92L37 84" stroke={PAPER} strokeWidth="3" />
        <path d="M-121 206L-114 143Q-111 110-85 106L-61 116L-55 145L-74 210Z" fill={coat} />
        <path d="M-110 138L-84 123L-64 132L-67 149L-99 163Z" fill={dots} stroke="none" />
        <path
          d="M-101 119L-83 112L-68 119M-106 127L-94 121"
          stroke={PAPER}
          strokeWidth="4"
          fill="none"
        />
        <g transform="translate(-29 142) rotate(-8)">
          <circle r="20" fill={PAPER} />
          <circle r="15" fill={coat} strokeWidth="2.5" />
          <g stroke="none" fill={INK}>
            <Emblem actor={actor} />
          </g>
        </g>
      </g>
      <Face {...props} />
      {!listening && mood === "shy" && (
        <g fill="#ff365d" strokeWidth="3.5">
          <path d="M-86-61C-99-80-121-51-86-35C-55-58-75-78-86-61Z" />
          <path d="M-61-90C-73-104-81-84-58-76C-43-88-52-103-61-90Z" />
          <path d="M-99-58L-98-53" stroke={PAPER} strokeWidth="3" />
        </g>
      )}
      {!listening && (mood === "shocked" || mood === "angry") && (
        <path
          d="M-68-73L-96-111L-80-113ZM-82-63L-116-84L-119-70ZM-85-54L-119-56L-114-44Z"
          fill="#ffe141"
          strokeWidth="3.5"
        />
      )}
      {!listening && mood === "curious" && (
        <g fill="#ffe783" strokeWidth="3.3">
          <path d="M-95-58L-91-46L-81-43L-91-40L-95-26L-99-40L-109-43L-99-46Z" />
          <path d="M-90-11L-88-6L-79-3L-88 0L-90 7L-93 0L-99-3L-93-6Z" />
        </g>
      )}
      {!listening && <Gesture {...props} />}
    </g>
  );
}
