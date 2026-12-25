const shapes = {
  play: <path d="M7 4 20 12 7 20Z" fill="currentColor" />,
  pause: <path d="M7 5v14m10-14v14" strokeWidth="5" />,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />,
  back: <path d="m14 5-7 7 7 7" />,
  next: <path d="m10 5 7 7-7 7" />,
  close: <path d="M5 5l14 14M5 19 19 5" />,
  chat: (
    <path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-8l-6 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM7 9h10M7 13h6" />
  ),
  book: <path d="M12 5v15M3 4l9 1 9-1v15l-9 1-9-1zM6 8l3 .4M6 12l3 .4M15 8.4l3-.4" />,
  pencil: <path d="m4 15 12-12 5 5-12 12-6 1zM13 6l5 5M4 15l5 5" />,
  frame: <path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M9 12h6" />,
  idea: (
    <path d="m10 3 2.3 6.6L19 12l-6.7 2.4L10 21l-2.3-6.6L1 12l6.7-2.4ZM19 2v6m-3-3h6m-2 12v4m-2-2h4" />
  ),
  last: <path d="m4 6 6 6-6 6m8-12 6 6-6 6" />,
  scene: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="1" />
      <path d="m3 17 6-6 5 5 3-3 4 4" />
      <circle cx="15.5" cy="8.5" r="1" />
    </>
  ),
  arrow: <path d="M3 12h18m-7-7 7 7-7 7" />,
  switch: <path d="M3 7h17l-4-4M21 17H4l4 4" />,
  down: <path d="m5 9 7 7 7-7" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7v.5" />
    </>
  ),
};
export function Icon({ name, size = 18 }: { name: keyof typeof shapes; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      width={size}
      height={size}
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[name]}
    </svg>
  );
}
export function Logo() {
  return (
    <div className="ink-logo">
      <svg viewBox="0 0 80 76" aria-hidden="true">
        <path
          fill="#ffcf1d"
          d="M7 19 25 23 26 4 40 17 55 2 54 22 77 16 63 35 76 49 54 49 53 70 38 55 19 73 21 51 1 54 15 36Z"
          strokeWidth="3.7"
          strokeLinejoin="round"
          stroke="currentColor"
        />
        <path
          fill="#ff503f"
          d="M38 18h14L39 34h10L23 61l10-21H23Z"
          strokeWidth="3"
          strokeLinejoin="round"
          stroke="currentColor"
        />
      </svg>
      <h1>
        COMIC <em>CHAT</em>
      </h1>
    </div>
  );
}

export function Pen() {
  return (
    <svg
      viewBox="0 0 150 95"
      width="138"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        fill="#ffda30"
        d="m27 42-15-15 28 4L38 9l20 17 9-14 3 20 33-9-10 25 30 8-35 7 1 14-26-9-16 11-1-16-28 7 10-17-21-6Z"
      />
      <g transform="translate(67 58) rotate(-37)">
        <path d="M-14 0 3-10h57c7 0 8 20 0 20H3Z" fill="#ff574d" />
        <path d="M-14 0 3-10l4 6-3 5 4 3-5 6Z" fill="#fffde9" />
        <path d="M-13 0 -5-4v8Z" fill="currentColor" />
        <path d="M49-10h7v20h-7z" fill="#fffde9" />
        <path d="M12 3h32M10-5h34" fill="none" strokeWidth="2" />
      </g>
      <path
        d="M51 68c-17 7-12 16 6 13s30-12 45-8c7 2 9 8 3 11M122 26h13m-11 8 8 6M4 61l-2 5m9-52-5-6m13 5-1-8"
        fill="none"
      />
      <path d="m119 57 4 7 8 2-7 4-3 7-3-8-8-1 7-4Z" fill="currentColor" strokeWidth="1" />
    </svg>
  );
}
