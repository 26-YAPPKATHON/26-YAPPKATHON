import { cn } from "@/lib/utils";

// 17×17 칸, 한 칸 6px. 세 귀퉁이는 QR처럼 보이게 하는 위치 표시다.
const CELLS = 17;
const CELL = 6;
const SIZE = CELLS * CELL;
const FINDERS = [
  [0, 0],
  [SIZE - 30, 0],
  [0, SIZE - 30],
] as const;

/** 문자열에서 늘 같은 난수열을 만든다 (FNV-1a 해시 + xorshift). */
function seededRandom(seed: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let state = h >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x100000000;
  };
}

function inFinder(row: number, col: number) {
  const near = (n: number) => n < 6;
  const far = (n: number) => n > CELLS - 7;
  return (near(row) && near(col)) || (near(row) && far(col)) || (far(row) && near(col));
}

/**
 * 탑승 확인용 QR 자리. 시연용 장식 무늬라 스캔되지 않는다 (검표는 범위 밖, TKT-02).
 * ticketReference로만 무늬를 정하고 개인정보는 담지 않는다.
 */
export function TicketQr({ reference, className }: { reference: string; className?: string }) {
  const random = seededRandom(reference);
  let modules = "";
  for (let row = 0; row < CELLS; row++) {
    for (let col = 0; col < CELLS; col++) {
      if (!inFinder(row, col) && random() < 0.4) {
        modules += `M${col * CELL} ${row * CELL}h${CELL}v${CELL}h-${CELL}z`;
      }
    }
  }

  return (
    <div className={cn("relative grid size-35 place-items-center", className)}>
      <svg
        role="img"
        aria-label="탑승 확인용 QR (시연용)"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="size-29.5 fill-primary"
      >
        <path d={modules} />
        {FINDERS.map(([x, y]) => (
          <path
            key={`${x}-${y}`}
            fillRule="evenodd"
            d={`M${x} ${y}h30v30h-30zM${x + 6} ${y + 6}v18h18v-18zM${x + 11} ${y + 11}h8v8h-8z`}
          />
        ))}
      </svg>
      <svg aria-hidden="true" viewBox="0 0 148 148" className="absolute inset-0 size-full">
        <path
          d="M2 24V10q0-8 8-8h14M124 2h14q8 0 8 8v14M146 124v14q0 8-8 8h-14M24 146H10q-8 0-8-8v-14"
          className="fill-none stroke-primary"
          strokeWidth={2.5}
        />
      </svg>
    </div>
  );
}
