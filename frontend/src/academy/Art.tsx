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
};
export function Icon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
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
