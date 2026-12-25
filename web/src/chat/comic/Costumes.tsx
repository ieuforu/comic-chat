import { cast, INK, PAPER } from "./inks";

interface CostumeProps {
  actor: number;
}

// Drawn at the temple and again on the jacket, so the cast remains identifiable
// in a tight crop or when two characters have a similar silhouette.
export function Emblem({ actor }: CostumeProps) {
  switch (actor) {
    case 0:
      return <path d="M-3-11H7L1-2H8L-6 12L-2 2H-9Z" />;
    case 1:
      return <path d="M0-11L3-3L11 0L3 3L0 11L-3 3L-11 0L-3-3Z" />;
    case 2:
      return <path d="M-7-4Q-6 0-4 0Q1-4-2-12Q11-2 7 6Q0 14-7 7Q-10 4-7-4Z" />;
    case 3:
      return (
        <path d="M-2-10H2V-3L8-7L10-3L4 0L10 3L8 7L2 3V10H-2V3L-8 7L-10 3L-4 0L-10-3L-8-7L-2-3Z" />
      );
    case 4:
      return <path d="M-4-10H4V-7H3V-3L10 8Q10 10 8 10H-8Q-11 10-10 8L-3-3V-7H-4Z" />;
    case 5:
      return <path d="M-9-5L0-11L9-5V5L0 11L-9 5ZM-4 2L0 5L4 2V-2L0-5L-4-2Z" fillRule="evenodd" />;
    case 6:
      return <path d="M4-10A10 10 0 1 0 9 5A9 9 0 0 1 4-10Z" />;
    case 7:
      return <path d="M-9-8L0-11L9-8L8 3L0 11L-8 3ZM0-6V5L4 1V-5Z" fillRule="evenodd" />;
    case 8:
      return <path d="M-11-8H12L8-3H-8ZM-6 0H6L3 4H-4ZM-2 7H2L0 11Z" />;
    default:
      return (
        <path d="M-11 0Q0-14 11 0Q0 14-11 0ZM-4 0A4 4 0 1 0 4 0A4 4 0 1 0-4 0" fillRule="evenodd" />
      );
  }
}

export function BackHair({ actor }: CostumeProps) {
  const { hair, glint, coat, shade } = cast[actor];
  return (
    <g fill={hair}>
      {actor === 1 && (
        <g>
          <path d="M-62-50Q-96-120-134-78Q-104-86-102-61Q-105-68-129-57Q-108-44-117-28Q-126-7-99 14L-89-15Q-54-16-62-50Z" />
          <path
            d="M-106-76Q-88-75-83-56Q-94-66-106-76M-100-39L-111-19L-99-24Z"
            fill={glint}
            stroke="none"
          />
          <path
            d="M-65-33Q-125-12-155-28L-148-6L-168 1Q-127 11-58-18M-57-27Q-111-2-128 56L-101 36L-88 47Q-88 12-56-10"
            fill={coat}
          />
        </g>
      )}
      {actor === 2 && (
        <path d="M-70-14Q-101-38-82-78Q-78-62-59-58Q-70-95-28-109Q-33-84-7-80L54-40Q64 51 29 77L12 56L-45 74Q-94 67-106 14Q-87 26-83 15L-101-20Z" />
      )}
      {(actor === 3 || actor === 9) && (
        <g>
          <path d="M-71-11Q-74 42-97 50L-74 57L-88 73Q7 91 77 53Q63 37 65-13Q35-88-29-63Z" />
          <path
            d="M-66-6L-73 45L-62 39L-67 61L-41 52L-36 70L55 45L57 4Z"
            fill={glint}
            stroke="none"
          />
        </g>
      )}
      {actor === 6 &&
        [
          [-63, -52, 39],
          [36, -66, 34],
        ].map(([x, y, r]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(-30)`}>
            <circle r={r} />
            <path d="M-28-6Q-14-29 9-24Q-9-28-16 2L-21-5L-25 6Z" fill={glint} stroke="none" />
            <ellipse rx={r + 11} ry={9} fill="none" stroke={INK} strokeWidth={9} />
            <ellipse rx={r + 11} ry={9} fill="none" stroke="#ffca36" strokeWidth={4} />
          </g>
        ))}
      {actor === 8 && <path d="M-60-46Q-119-60-136 0Q-100-26-98 2Q-96 40-131 43Q-80 61-66 9Z" />}
      <path d="M-42 48L-59 61L-58 42L-74 48L-69 20Q-103-72-16-77Q59-88 60-8L43 30L15 48Z" />
      {actor === 5 && <path d="M-54-10L-96-75L-86-78L-32-32Z" fill={shade} />}
    </g>
  );
}

function VisorLens({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} -51) rotate(${r})`}>
      <rect x="-21" y="-16" width="42" height="33" rx="12" fill="#fdf1c6" strokeWidth="3.5" />
      <rect x="-16" y="-12" width="32" height="24" rx="9" fill="#143842" strokeWidth="2.5" />
      <path fill="#65ffe5" d="M-12 2L-4-9H2L-11 8ZM-4 9L10-8L13-5L2 9Z" stroke="none" />
    </g>
  );
}

export function Headgear({ actor }: CostumeProps) {
  const { coat, shade, hair, glint } = cast[actor];
  switch (actor) {
    case 0:
      return (
        <g fill={hair}>
          <path d="M-55 10L-80-3L-69-11L-99-33L-68-36L-104-79L-40-66L-59-102Q-2-71 42-94L39-76L82-87Q74-49 48-39Q28-29 15-27L22-43L-14-24L-16-41Q-49-31-41 7L-54-7Z" />
          <path
            d="M-78-66L-25-52L-37-71Q-7-60 22-73L6-59L53-70L25-48L30-58L-13-41L-9-53L-51-41Z"
            fill={glint}
            stroke="none"
          />
          <path
            d="M-81-42L-57-44L-64-56L-14-44L-44-35L-38-24L-80-15L-60-32Z"
            fill={coat}
            strokeWidth="3"
          />
          <path d="M44-40L55-57L73-57L59-43L70-45L48-20L53-36Z" fill={coat} strokeWidth="3" />
        </g>
      );
    case 1:
      return (
        <g>
          <path
            d="M-67-32Q-61-93-3-86L-10-98L21-82L35-87Q66-73 70-35L44-42L50-28L-22-35L-36 3L-43-12L-48 9L-59-4Z"
            fill={hair}
          />
          <path d="M-53-55Q-30-80 4-77L-17-70L19-72L-10-63Z" fill={glint} stroke="none" />
          <path d="M-68-44Q0-70 68-48L65-24Q5-42-64-17Z" fill={coat} />
          <path d="M-62-19Q-25-42 57-34" fill="none" strokeWidth="2" />
          <g transform="translate(13 -43)" stroke="none">
            <Emblem actor={actor} />
          </g>
        </g>
      );
    case 2:
      return (
        <g fill={hair}>
          <path d="M-57 8Q-103-23-70-59Q-57-36-44-50Q-58-82-12-95L-18-74Q-11-61 15-63Q56-70 45-102Q99-69 71-42Q60-23 33-33Q5-42-7-25L-6-37Q-46-44-39 5L-51-12Z" />
          <path
            d="M-68-39Q-33-36-37-68Q-23-50 8-53Q61-54 60-77Q79-47 50-42Q20-51-14-35L-10-47Q-53-43-59-15Z"
            fill={glint}
            stroke="none"
          />
          <path
            d="M-35-65L-29-78L-30-65M57-42Q73-51 68-62"
            fill="none"
            stroke={PAPER}
            strokeWidth="3"
          />
          <path d="M-61-18Q-38-46-22-37Q-42-24-45-13Z" fill={coat} strokeWidth="3" />
        </g>
      );
    case 3:
      return (
        <g>
          <path
            d="M-60 9Q-111-59-43-84Q4-102 49-76Q77-62 73-7L55-24L42-40L34-25L12-28L16-46L-7-21L-24-27L-36 14L-49-13L-51 12Z"
            fill={hair}
          />
          <path
            d="M-66-38L-48-58L-47-42L-17-62L-19-48L12-59L9-48L40-58L55-42L59-54L63-39L45-27L41-43L33-29L17-30L21-54L-9-28L-25-32L-36 3L-48-19L-57-8Z"
            fill={glint}
            stroke="none"
          />
          <path d="M-64-36L-49-31M-60-26L-47-24" stroke={INK} strokeWidth="8" />
          <path d="M-64-36L-49-31M-60-26L-47-24" stroke="#f9d83b" strokeWidth="3" />
        </g>
      );
    case 4:
      return (
        <g>
          <path
            d="M-56 8L-74-15L-61-32L-83-71L-55-60Q-54-91-32-96L-24-71L2-107L7-78L47-90L39-77L68-82L54-53L64-34L60-24L36-40L25-23L-1-37L-34-24L-43 6Z"
            fill={hair}
          />
          <path
            d="M-52-59L-45-78L-28-61L-6-88L-9-68L29-79L22-65L49-72L37-52Z"
            fill={glint}
            stroke="none"
          />
          <path d="M-68-13L-74-37L8-59L61-52L61-34L7-36Z" />
          <VisorLens x={-10} r={-11} />
          <VisorLens x={37} r={7} />
        </g>
      );
    case 5:
      return (
        <g>
          <path
            d="M-72 5L-74-39Q-64-89-5-89L32-83Q68-72 68-32L53-21Q-4-38-40-15L-49 2Z"
            fill={coat}
          />
          <path d="M-66-23Q-60-63-31-70L-1-52Q-27-25-40-20L-50-1Z" fill={shade} stroke="none" />
          <path d="M-19-89L13-96L39-82L36-51L12-42L-1-49Z" fill={INK} />
          <path d="M-5-84L17-84L25-64L4-61Z" fill="#61f4e2" strokeWidth="3" />
          <path d="M-58-27Q8-59 73-41L68-25Q9-44-51-10Z" fill="#ffe8c4" />
          <path d="M-38-62L-26-58M-42-55L-32-52" strokeWidth="3" />
        </g>
      );
    case 6:
      return (
        <g>
          <path
            d="M-58 6Q-94-43-42-68Q-13-84 13-71Q64-70 69-28L60-8Q28-37 19-54Q11-30-23-18L-18-32L-42 6L-43-9Z"
            fill={hair}
          />
          <path
            d="M-58-29Q-41-58-15-61L-21-50L10-63L-18-38L-20-45L-41-26L-43-33Z M32-59Q52-54 57-29L49-43L48-35Z"
            fill={glint}
            stroke="none"
          />
          <path
            d="M-47-50L-42-41L-31-39L-41-33L-43-22L-50-32L-61-33L-51-40Z"
            fill="#ffde55"
            strokeWidth="2.8"
          />
          <path d="M15-29L20-23L16-16L11-22Z" fill={coat} strokeWidth="2" />
        </g>
      );
    case 7:
      return (
        <g>
          <path
            d="M-60 8L-73-31L-72-62L-49-70L-55-86L-17-77Q0-95 25-81L59-73L65-43L22-47L-23-40L-44-18L-42 8Z"
            fill={hair}
          />
          <path
            d="M-51-62L-33-64L-27-70L13-66L30-71L51-61L27-59L19-52L-37-48Z"
            fill={glint}
            stroke="none"
          />
          <path d="M-63-23L-66-46L-20-55L14-45L66-52L65-28L38-33L15-22L-11-32Z" fill={coat} />
          <path d="M-7-57L13-64L33-58L31-35L14-21L-4-31Z" fill="#ffeb9a" />
          <g transform="translate(13 -44) scale(1.25)" stroke="none">
            <Emblem actor={actor} />
          </g>
        </g>
      );
    case 8:
      return (
        <g>
          <path
            d="M-62 6L-71-28L-98-54L-64-50L-85-80L-41-70Q-14-56 18-84Q51-101 74-71L54-69Q79-52 51-25L47-45L21-30L23-42L-32-32L-45 7L-51-9Z"
            fill={hair}
          />
          <path
            d="M-68-64L-29-51Q23-54 25-71L48-75L36-65L53-65Q53-45 28-44L31-54Q-32-35-49-41Z"
            fill={glint}
            stroke="none"
          />
          <path d="M-65 10L-111-42L-76-31L-85-50L-46-28L-43-6Z" fill={PAPER} />
          <path d="M-79-20L-49-11L-65 4Z" fill={coat} strokeWidth="2.5" />
        </g>
      );
    default:
      return (
        <g>
          <path
            d="M-61 7L-68-54L4-64L65-51L64-11L41-32L21-22L25-34L-17-17L-12-29L-37-17L-42 8Z"
            fill={hair}
          />
          <path d="M-67-35Q-94-77-48-89L-52-102L-8-93Q52-100 65-42Z" fill={coat} />
          <path d="M-53-66Q-47-86-27-86L-40-70L-28-75L-41-59Z" fill={shade} stroke="none" />
          <path d="M-71-48Q-16-73 60-59L68-37Q-10-46-67-18Z" fill={coat} />
          <g transform="translate(9 -53) rotate(-6) scale(1.5)">
            <ellipse rx="16" ry="11" fill={PAPER} strokeWidth="2.2" />
            <g stroke="none">
              <Emblem actor={actor} />
            </g>
          </g>
        </g>
      );
  }
}
