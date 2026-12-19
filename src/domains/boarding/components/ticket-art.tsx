import { cn } from "@/lib/utils";

const TREE = "M0 -62L14 -42H7L20 -23H11L27 0H-27L-11 -23H-20L-7 -42H-14zM-4 0V9H4V0";
const SNOWFLAKES = [
  "M58 6V14M54.5 8L61.5 12M54.5 12L61.5 8",
  "M16 15V25M11.7 17.5L20.3 22.5M11.7 22.5L20.3 17.5",
  "M222 7V17M217.7 9.5L226.3 14.5M217.7 14.5L226.3 9.5",
  "M276 20V28M272.5 22L279.5 26M272.5 26L279.5 22",
  "M48 41V47M45.4 42.5L50.6 45.5M45.4 45.5L50.6 42.5",
];

/** 탑승권 위쪽 선 그림: 트리 사이를 달리는 버스에 두 사람이 나란히 앉아 있다. */
export function TicketArt({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="눈 오는 날 트리 사이를 달리는 버스에 두 사람이 나란히 앉아 있는 선 그림"
      viewBox="0 0 290 100"
      className={cn("block h-auto w-full", className)}
    >
      <g
        className="fill-none stroke-primary"
        strokeWidth={1.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g transform="translate(32 82) scale(0.72)">
          <path d={TREE} />
        </g>
        <g transform="translate(252 82)">
          <path d={TREE} />
          <path
            d="M0 -76l2.6 5.6 6 .7-4.4 4.2 1.2 6L0 -62.5l-5.4 3 1.2-6-4.4-4.2 6-.7z"
            className="fill-primary"
          />
          <path d="M-9 -30Q0 -24 11 -33M-15 -9Q1 0 17 -13" />
          <g className="fill-primary">
            <circle cx="-3" cy="-17" r="2" />
            <circle cx="7" cy="-19" r="2" />
            <circle cx="-10" cy="-5" r="2" />
            <circle cx="8" cy="-4" r="2" />
            <circle cx="1" cy="-38" r="2" />
          </g>
        </g>
        {/* 버스 */}
        <path d="M68 76V32q0-10 10-10h116q14 0 17 13l5 24v17zM68 62h146" />
        <path
          d="M72 24q2-9 12-9h108q11 0 15 10-9 6-18 0-11 7-22 0-11 7-22 0-11 7-22 0-11 7-22 0-13 6-29-1z"
          className="fill-background"
        />
        <rect x="76" y="33" width="22" height="22" rx="3" />
        <rect x="104" y="33" width="54" height="22" rx="3" />
        <rect x="164" y="33" width="20" height="22" rx="3" />
        <path d="M190 33h13q3 0 4 4l4 18h-21z" />
        {/* 나란히 앉은 두 사람 */}
        <g className="fill-primary">
          <circle cx="120" cy="40" r="5.5" />
          <path d="M110 55c0-7 4-9.5 10-9.5s10 2.5 10 9.5z" />
          <circle cx="143" cy="40" r="5.5" />
          <path d="M133 55c0-7 4-9.5 10-9.5s10 2.5 10 9.5z" />
        </g>
        <g className="fill-background">
          <circle cx="98" cy="77" r="9" />
          <circle cx="186" cy="77" r="9" />
        </g>
        <g className="fill-primary">
          <circle cx="98" cy="77" r="3" />
          <circle cx="186" cy="77" r="3" />
        </g>
        <path d="M4 91Q75 84 145 89T286 88" />
        {SNOWFLAKES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** 좌석 표시용 오너먼트 볼. filled는 내 자리, 아니면 옆자리. */
export function OrnamentBall({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 30 40" className={cn("h-10 w-7.5 shrink-0", className)}>
      <path d="M15 1v5" className="stroke-primary" strokeWidth={1.4} />
      <rect x="11" y="5.5" width="8" height="5" rx="1" className="fill-primary" />
      <circle
        cx="15"
        cy="24"
        r="13"
        className={cn("stroke-primary", filled ? "fill-primary" : "fill-none")}
        strokeWidth={1.4}
      />
      <path
        d="M15 17l1.8 4.2 4.6.4-3.5 3 1.1 4.5-4-2.4-4 2.4 1.1-4.5-3.5-3 4.6-.4z"
        className={filled ? "fill-background" : "fill-primary"}
      />
    </svg>
  );
}
