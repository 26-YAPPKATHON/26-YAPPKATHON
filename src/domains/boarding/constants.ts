// 자동 좌석 배정 결과(S08c)와 탑승권(09) 화면이 같이 쓰는 타입과 값.
// 서버와 화면이 함께 쓰므로 server-only를 붙이지 않는다.
import type { BoardingPointId } from "@/lib/boarding-points";

/** 썰매에 다는 장식. 이미지는 public/sleigh의 원본을 쓴다 (sleigh 도메인과 같은 파일, 도메인 간 import 금지라 목록만 따로 둔다). */
export const ORNAMENTS = {
  "gold-ball": { name: "골드 볼", src: "/sleigh/gold-ball.png" },
  "silver-ball": { name: "실버 볼", src: "/sleigh/silver-ball.png" },
  "blue-present": { name: "선물 상자", src: "/sleigh/blue-present.png" },
  pinecone: { name: "솔방울", src: "/sleigh/pinecone.png" },
  gingerbread: { name: "진저브레드", src: "/sleigh/gingerbread.png" },
  "green-bow": { name: "초록 리본", src: "/sleigh/green-bow.png" },
} as const;
export type OrnamentId = keyof typeof ORNAMENTS;
export const SLEIGH_BASE_SRC = "/sleigh/red-sleigh.png";

/** 썰매 위 장식 하나. x, y, size는 썰매 그림 상자 기준 백분율(0~100). */
export type PlacedOrnament = { id: OrnamentId; x: number; y: number; size: number };

/** 파티 안에서만 쓰는 익명 별칭과 장식. 상대의 연락처나 온보딩 원본은 담지 않는다 (OPS-03). */
export type Sleigh = { alias: string; ornaments: PlacedOrnament[] };

/**
 * 탑승권 상태. issued일 때만 좌석, 탑승권, QR을 보여 준다.
 * 목표 달성·배차 대기 중에는 '출발 확정' 문구와 유효 QR을 보여 주지 않는다 (TKT-01).
 */
export type BoardingStatus = "recruiting" | "dispatch_pending" | "seating" | "issued" | "cancelled";

/** 좌석 번호. 줄 번호 2자리 + 열(A, B | 통로 | C, D). 예: "01A". */
export type SeatId = `${string}${"A" | "B" | "C" | "D"}`;

/** 정해지지 않은 값은 null이다. 화면에서는 지어내지 말고 '미정' 배지(Badge variant="pending")로 보여 준다. */
export type BoardingPass = {
  tripId: string;
  status: BoardingStatus;
  festival: { title: string; place: string | null };
  /** "2026-12-25" */
  date: string;
  /** "07:00" */
  departureTime: string | null;
  /** 차량 번호. 없으면 탑승권에 호차(coach)를 보여 준다. */
  vehicleNumber: string | null;
  /** 탑승 거점. 이름과 출구는 findBoardingPoint로 얻는다. */
  boardingPointId: BoardingPointId | null;
  coach: string;
  mySeat: SeatId;
  mateSeat: SeatId;
  /** 좌석도에 그릴 줄 수 (2+2 배열) */
  seatRows: number;
  me: Sleigh;
  mate: Sleigh;
  /** 두 썰매에 공통으로 달린 장식 */
  sharedOrnaments: OrnamentId[];
  /** QR에 담는 참조값. 개인정보를 넣지 않는다. 검표는 범위 밖 (TKT-02). */
  ticketReference: string;
  /** 운영 담당 문의. 연락처가 없으면(href null) 문의 링크를 보여 주지 않는다. */
  contact: { label: string; href: string | null };
};
