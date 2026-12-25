import type { Scene } from "./director";
import { INK, PAPER } from "./inks";

interface Setting {
  scene: Scene;
  dots: string;
  action: boolean;
}

function Spark({ x, y, r = 1 }: { x: number; y: number; r?: number }) {
  return (
    <path
      d="M0-16L4-4L13 0L4 4L0 16L-4 4L-13 0L-4-4Z"
      transform={`translate(${x} ${y}) scale(${r})`}
    />
  );
}

const blocks = [
  [-22, 78, 71],
  [54, 184, 96],
  [147, 210, 51],
  [191, 176, 61],
  [242, 222, 61],
  [306, 180, 56],
  [357, 233, 80],
  [435, 159, 63],
  [493, 101, 77],
];

function Skyline({ rain, dots }: { rain: boolean; dots: string }) {
  const windows = rain ? "#66ecff" : "#ffb66c";
  return (
    <g>
      <rect width="520" height="360" fill={rain ? "#394798" : "#ff9169"} />
      <rect width="520" height="360" fill={dots} opacity=".36" />
      <path d="M0 111Q104 89 203 111T526 87V359H0Z" fill={rain ? "#6777cd" : "#ffca68"} />
      {rain ? (
        <g>
          <path d="M184-15L139 64L161 57L110 148L201 33L173 41L213-8Z" fill="#b0feff" />
          <path d="M405 113L370 169L390 163L344 229L425 146L394 154L438 107Z" fill={PAPER} />
          <path
            fill={INK}
            opacity=".45"
            d="M-6 133Q37 95 67 119Q112 58 183 105Q212 98 239 127H-6M268 130Q336 91 345 120Q408 66 487 91Q499 57 560 89L546 137Z"
          />
        </g>
      ) : (
        <g>
          <circle cx="393" cy="178" r="68" fill="#fff6bd" />
          <circle cx="363" cy="160" r="9" fill="#f9d98a" />
          <circle cx="347" cy="175" r="5" fill="#f9d98a" />
          <path
            fill="#fff5c8"
            d="M-8 78L56 69Q72 50 110 55Q153 17 187 53L256 55L180 63L134 64L86 77ZM283 198L340 188Q351 173 371 181Q410 152 442 182L505 174Q514 148 545 154L580 195Z"
          />
          <g fill={PAPER}>
            <Spark x={291} y={155} r={0.6} />
            <Spark x={71} y={29} r={0.55} />
          </g>
        </g>
      )}
      <path
        d="M0 246V188H56V141H97V241H189V202H222V157H266V192H295V237H358V209H392V216H409V188H447V111H490V215H522V355H0Z"
        fill={rain ? "#3f4c9a" : "#d66770"}
      />
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
        <path
          d="M32 111V23M21 36H48M11 49H37M28 63H51M334 197V148M315 159H343M321 165H337M465 162V124"
          fill="none"
          strokeWidth="2.8"
        />
        {blocks.map(([x, y, w], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d={`M0 8L${w * 0.7} 0L${w} 11V300H0Z`} fill={rain ? "#322c69" : "#744271"} />
            <path d={`M${w * 0.7} 0L${w} 11V280H${w * 0.7}Z`} fill={INK} />
            <path d={`M0 10L${w * 0.71} 2`} stroke={windows} strokeWidth="4" />
            <g fill={windows} stroke="none" transform="translate(6 18) skewY(-8)">
              {Array.from({ length: 4 }, (_, j) => (
                <path
                  key={j}
                  transform={`translate(0 ${j * 23})`}
                  opacity={(i + j) % 3 === 0 ? 0.28 : 1}
                  d="M0 0H7V13H0ZM11 0H18V13H11ZM22 0H29V13H22Z"
                />
              ))}
            </g>
          </g>
        ))}
        <path d="M-6 302L547 262V373H-6Z" fill={rain ? "#386da1" : "#d75858"} />
        <path d="M-6 302L537 262V280L-6 323Z" fill={rain ? "#91e8ff" : "#ffbe80"} />
        <path d="M296 323L404 315L426 319L529 311M367 345L478 337M455 292L494 289" fill="none" />
      </g>
      {rain && (
        <g fill="#cbfaff">
          {Array.from({ length: 44 }, (_, i) => (
            <path
              key={i}
              d="M0 0L-27 58L-23 54Z"
              transform={`translate(${(i * 81) % 590} ${((i * 149) % 421) - 64})`}
              opacity={0.34 + (i % 4) * 0.16}
            />
          ))}
          <path d="M245 335L361 326L335 334L440 329ZM434 317L508 311L477 319ZM316 355L471 344L443 350Z" />
        </g>
      )}
      <path
        d="M-20 4Q204 126 552-28M-20 12Q177 177 553-25"
        fill="none"
        stroke={INK}
        strokeWidth="3"
      />
    </g>
  );
}

function Space({ dots }: { dots: string }) {
  return (
    <g>
      <rect width="520" height="360" fill="#271e59" />
      <path d="M-10 185Q29 75 213 122T585 14L570 254Q220 131-18 330Z" fill="#5c42b8" />
      <path d="M-7 86Q152 138 308 92L203 179Q119 131-27 242Z" fill="#9873f6" />
      <rect width="520" height="360" fill={dots} opacity=".46" />
      <g fill={PAPER}>
        {Array.from({ length: 61 }, (_, i) => (
          <circle key={i} cx={(i * 169) % 520} cy={(i * 293) % 360} r={(i % 3) * 0.8 + 0.9} />
        ))}
        <Spark x={72} y={42} />
        <Spark x={190} y={34} r={0.6} />
        <Spark x={239} y={156} r={0.6} />
        <Spark x={305} y={318} />
        <Spark x={477} y={194} />
      </g>
      <g transform="translate(421 254) rotate(-23)" stroke={INK} strokeWidth="4.5">
        <ellipse rx="152" ry="25" fill="none" stroke="#ffc934" strokeWidth="11" />
        <circle r="99" fill="#37d5dc" />
        <path d="M-82-54Q-27-32 60-77Q87-55 89-38Q2-2-94-23Z" fill="#a6ffdc" stroke="none" />
        <path d="M-80 50Q46 65 89-35Q108 42 53 76Q-22 122-80 50Z" stroke="none" fill="#2878df" />
        <path d="M-152 0C-152 36 152 36 152 0" fill="none" strokeWidth="18" />
        <path d="M-152 0C-152 36 152 36 152 0" fill="none" stroke="#ffc934" strokeWidth="11" />
      </g>
      <path
        d="M-3 91L127 11L4 101ZM203 93L300 0L188 130ZM256 278L335 247L271 277Z"
        fill="#fffbd0"
      />
    </g>
  );
}

function Cafe({ dots }: { dots: string }) {
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <rect width="520" height="360" fill="#ffd48b" stroke="none" />
      <rect width="520" height="360" fill={dots} stroke="none" opacity=".32" />
      <path d="M-4 12H407V260H-4Z" fill="#72ccc3" />
      <path d="M-6 50H402V74H-6Z" fill="#369595" stroke="none" />
      <path
        d="M263 248L359 69H390L293 248ZM304 248L410 51V85L319 248ZM0 164L71 52H102L0 209Z"
        fill="#adf0d0"
        stroke="none"
      />
      <path d="M47 56H62V260H47ZM276 44H291V267H276ZM392 44H408V267H392Z" fill="#bd664b" />
      <path d="M-6 229H411V263H-6ZM432 193H532V208H432Z" fill="#ba6546" />
      <g transform="translate(469 189)">
        <path d="M10-18Q40-24 29-5L13 0" fill="none" strokeWidth="8" />
        <path d="M-19-25H20L12 3H-14Z" fill="#f55949" />
      </g>
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          transform={`translate(${i * 47 - 38} 0)`}
          d="M0-6H47V38Q24 66 0 38Z"
          fill={i % 2 ? "#fc5844" : PAPER}
        />
      ))}
      <path d="M-5 272L536 248V381H-5Z" fill="#fa9652" />
      <path d="M-5 285L536 261M257 350L521 334M205 368L412 357" strokeWidth="2.5" />
      <g transform="translate(403 315)">
        <ellipse rx="75" ry="13" fill={INK} />
        <ellipse cy="-8" rx="74" ry="14" fill={PAPER} />
        <path d="M34-61Q90-75 71-39Q62-24 38-26" fill="none" strokeWidth="18" />
        <path d="M34-61Q90-75 71-39Q62-24 38-26" fill="none" stroke={PAPER} strokeWidth="9" />
        <path d="M-49-65Q-49-21-27-12Q8-5 27-13Q49-25 49-65Z" fill={PAPER} />
        <path d="M-42-57Q-37-16-2-14H-25Q-44-21-46-54Z" fill="#f3b26d" stroke="none" />
        <ellipse cy="-65" rx="49" ry="12" fill="#7e3e31" />
        <ellipse cy="-66" rx="31" ry="6" fill="#efbd7a" stroke="none" />
        <path
          d="M-20-85C-49-111 2-108-19-135M5-88Q-8-104 9-111T11-142"
          fill="none"
          stroke={PAPER}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M-12-31Q-23-42-12-46Q-6-51 0-45Q10-55 15-43Q19-36 2-26Z"
          fill="#ff5547"
          strokeWidth="2.5"
        />
      </g>
    </g>
  );
}

export function Backdrop({ scene, dots, action }: Setting) {
  return (
    <g>
      <g transform={action ? "rotate(-7 260 180) translate(-48 -34) scale(1.19)" : undefined}>
        {scene === "cafe" ? (
          <Cafe dots={dots} />
        ) : scene === "space" ? (
          <Space dots={dots} />
        ) : (
          <Skyline rain={scene === "rain"} dots={dots} />
        )}
      </g>
      {action && (
        <g transform="translate(165 193)">
          {Array.from({ length: 38 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${(i * 360) / 38})`}
              d={`M${95 + (i % 5) * 26} 0L500 -8L500 ${i % 3 === 0 ? 29 : 8}Z`}
              fill={i % 3 ? PAPER : INK}
              opacity={i % 4 === 0 ? 0.55 : 0.91}
            />
          ))}
        </g>
      )}
    </g>
  );
}
