import type { Lab } from "./model";
const paths: Record<string, string> = {
  home: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  labs: "M9 3h6 M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3 M8 15h8",
  report: "M3 20h18 M6 16v-5 M12 16V5 M18 16V9",
  research: "M3 4q5-1 9 2 4-3 9-2v14q-5-1-9 2-4-3-9-2z M12 6v14",
  RES: "M3 13v-2a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-4 M3 11h4v7H3z M17 11h4v7h-4z",
  REL: "m3 7 9-5 9 5v10l-9 5-9-5z m0 0 9 5 9-5 M12 12v10 M7 5l9 5",
  SEC: "m12 2 8 3v6q0 7-8 11-8-4-8-11V5z m-4 10 3 3 5-6",
  TIM: "M2 6h12v11H2z M14 10h4l4 4v3h-8 M5 19a2 2 0 1 0 0-4 2 2 0 1 0 0 4 M18 19a2 2 0 1 0 0-4 2 2 0 1 0 0 4",
  TA: "M3 4h18v16H3z m1 13 5-5 4 4 3-3 5 5 M15 9h1",
  arrow: "M4 12h16 m-6-6 6 6-6 6",
  challenge: "m13 2-9 12h7l-1 8 10-13h-7z",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21q0-6 8-6t8 6",
  trophy:
    "M8 4h8v5a4 4 0 0 1-8 0z M8 6H4q0 5 4 5 M16 6h4q0 5-4 5 M12 13v4 M8 21h8 M9 17h6v4H9z",
  check: "m5 12 5 5 9-10",
  stages: "M4 6h4v4H4z M10 8h4 M16 6h4v4h-4z M6 10v4 M4 14h4v4H4z",
  platform: "M3 5h18v11H3z M8 20h8 M12 16v4 M7 12l3-3 2 2 4-4",
  seller: "M4 9h16l-1 11H5z M8 9V7a4 4 0 0 1 8 0v2",
  care: "M4 5h16v10H9l-5 4z M8 9h8 M8 12h5",
  logistics:
    "M2 7h11v9H2z M13 10h4l4 3v3h-8 M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  content: "M4 4h16v16H4z M4 15l4-4 4 4 3-3 5 5 M15 8h1",
};
export function Icon({ name, size = 21 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function LabMark({ code }: { code: Lab }) {
  return (
    <span className={"mark " + code}>
      <Icon name={code} />
    </span>
  );
}
export function Globe() {
  return (
    <svg aria-hidden="true" className="globe" viewBox="0 0 380 230" fill="none">
      <defs>
        <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#718da7" />
        </pattern>
        <clipPath id="orb">
          <circle cx="207" cy="115" r="96" />
        </clipPath>
      </defs>
      <rect width="380" height="230" fill="url(#grid)" opacity=".48" />
      <g transform="rotate(-17 207 115)" stroke="#68969c">
        <circle cx="207" cy="115" r="96" fill="#234956" />
        {[24, 52, 78].map((r) => (
          <ellipse key={r} cx="207" cy="115" rx={r} ry="96" />
        ))}
        <g clipPath="url(#orb)">
          {[-55, -28, 0, 28, 55].map((y) => (
            <ellipse key={y} cx="207" cy={115 + y} rx="107" ry="19" />
          ))}
        </g>
      </g>
      <g stroke="#f4c483" strokeWidth="2">
        <path
          d="M93 152Q170 0 281 70 M151 181Q219 57 281 70"
          strokeDasharray="4 4"
        />
        {[
          [93, 152],
          [281, 70],
          [151, 181],
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r="8" opacity=".5" />
            <circle cx={x} cy={y} r="3" fill="#ffd192" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Cây hài lòng: dưới 70 héo, từ 70 xanh, từ 90 ra hoa (theo 9.6). */
export function Tree({ value }: { value: number }) {
  const wilted = value < 70,
    flowering = value >= 90;
  return (
    <svg
      className="tree-svg"
      viewBox="0 0 240 200"
      role="img"
      aria-label={
        wilted
          ? "Cây đang héo vì mức hài lòng dưới 70"
          : flowering
            ? "Cây xanh tốt và ra hoa"
            : "Cây xanh tốt"
      }
    >
      <ellipse cx="120" cy="186" rx="78" ry="9" fill="#e3ebe7" />
      <path d="M92 186h56l-6-28H98z" fill="#b9805a" />
      <path d="M95 160h50" stroke="#9c6744" strokeWidth="5" />
      <path
        d={
          wilted
            ? "M120 158q-3-38 9-62M124 112q-20-8-32 4M127 100q16-10 30 0"
            : "M120 158q-2-44 2-78M121 118q-22-10-36-24M122 104q20-12 34-28"
        }
        fill="none"
        stroke="#7a573a"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {wilted ? (
        <g fill="#c29455">
          <ellipse
            cx="88"
            cy="118"
            rx="15"
            ry="7"
            transform="rotate(50 88 118)"
          />
          <ellipse
            cx="158"
            cy="104"
            rx="14"
            ry="7"
            transform="rotate(-55 158 104)"
          />
          <ellipse
            cx="132"
            cy="88"
            rx="12"
            ry="6"
            transform="rotate(-75 132 88)"
          />
          <ellipse cx="62" cy="176" rx="7" ry="3" />
          <ellipse cx="180" cy="178" rx="6" ry="3" />
        </g>
      ) : (
        <g>
          <g fill="#3b9a66">
            {[
              [84, 82, 27],
              [114, 58, 34],
              [152, 64, 30],
              [96, 108, 24],
              [140, 98, 30],
              [170, 88, 22],
            ].map(([x, y, r]) => (
              <circle key={x + "-" + y} cx={x} cy={y} r={r} />
            ))}
          </g>
          <g fill="#74c48f">
            <circle cx="104" cy="44" r="8" />
            <circle cx="150" cy="50" r="7" />
            <circle cx="88" cy="92" r="6" />
          </g>
          {flowering && (
            <g fill="#f3cf62" stroke="#d29f34">
              {[
                [96, 66],
                [132, 44],
                [160, 80],
                [118, 96],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="5" />
              ))}
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

export function Mood({ delta }: { delta: number }) {
  const kind = delta > 0 ? "happy" : delta === 0 ? "neutral" : "sad";
  const label = {
    happy: "Khách hàng hài lòng",
    neutral: "Khách hàng đang cân nhắc",
    sad: "Khách hàng không hài lòng",
  }[kind];
  return (
    <span className={"mood mood-" + kind}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" />
        <circle cx="17" cy="20" r="2.4" className="eye" />
        <circle cx="31" cy="20" r="2.4" className="eye" />
        <path
          d={
            kind === "happy"
              ? "M15 28q9 11 18 0"
              : kind === "neutral"
                ? "M16 31h16"
                : "M15 34q9-10 18 0"
          }
        />
      </svg>
      {label}
    </span>
  );
}
