import "server-only";
import { cookies } from "next/headers";
import { BOARDING_POINTS, type BoardingPointId } from "@/lib/boarding-points";
import { validConfig, type Config } from "@/lib/sleigh-config";

// 내 신청. 팀 DB에 신청 테이블(noel_applications)이 아직 없어 브라우저 쿠키에 둔다 (2026-12-19 결정).
// 화면은 이 파일의 함수로만 읽고 쓴다. 신청 테이블이 생기면 이 파일 안만 DB 조회로 바꾼다.
// 쿠키는 httpOnly라 클라이언트 코드에서 읽을 수 없다. 서버 컴포넌트·서버 액션에서만 쓴다.

export type MyApplication = {
  tripId: string;
  /** 고른 탑승 거점 */
  stopId: BoardingPointId;
  /** 05에서 꾸민 썰매 (src/lib/sleigh-config의 Config, 장식 1~3개) */
  sleigh: Config;
  /** 보증금 결제(시연) 시각, ISO */
  appliedAt: string;
  depositKrw: number;
};

const COOKIE = "noel-applications";
const MAX_AGE = 60 * 60 * 24 * 60;

function parse(raw: string | undefined): MyApplication[] {
  try {
    const list: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.filter(
      (a): a is MyApplication =>
        !!a &&
        typeof a.tripId === "string" &&
        BOARDING_POINTS.some((p) => p.id === a.stopId) &&
        validConfig(a.sleigh) &&
        typeof a.appliedAt === "string" &&
        typeof a.depositKrw === "number",
    );
  } catch {
    return [];
  }
}

/** 내가 신청한 여행 전부 (최근 순) */
export async function getMyApplications(): Promise<MyApplication[]> {
  const list = parse((await cookies()).get(COOKIE)?.value);
  return list.sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
}

/** 이 여행에 대한 내 신청. 없으면 null */
export async function getMyApplication(tripId: string): Promise<MyApplication | null> {
  return (await getMyApplications()).find((a) => a.tripId === tripId) ?? null;
}

/** 저장 (같은 여행이면 덮어쓴다). 서버 액션 안에서만 부른다. 입력 검사는 부르는 쪽에서 먼저 한다. */
export async function saveMyApplication(app: MyApplication) {
  const store = await cookies();
  const rest = parse(store.get(COOKIE)?.value).filter((a) => a.tripId !== app.tripId);
  store.set(COOKIE, JSON.stringify([app, ...rest]), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** 취소 (OPS: 취소한 신청은 집계하지 않는다). 서버 액션 안에서만 부른다. */
export async function removeMyApplication(tripId: string) {
  const store = await cookies();
  const rest = parse(store.get(COOKIE)?.value).filter((a) => a.tripId !== tripId);
  store.set(COOKIE, JSON.stringify(rest), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}
