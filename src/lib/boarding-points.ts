// 탑승 거점 목록. 팀 DB에는 거점 좌표를 넣을 자리가 없어 상수로 둔다 (2026-12-19 결정).
// 여러 도메인(여행 상세, 탑승권, 신청 …)이 같이 쓰므로 공통 폴더에 둔다.
// 좌표는 역 중심 근사값이다. 정확한 집결 위치와 시각은 배차 후 탑승권에서 안내한다.

export type BoardingPoint = {
  id: string;
  /** 화면에 보이는 이름 */
  name: string;
  /** 출구 등 만나는 곳 */
  exit: string;
  /** 출발 권역 (여행의 departureRegion과 같은 값) */
  region: "서울" | "경기" | "인천";
  lat: number;
  lng: number;
};

export const BOARDING_POINTS = [
  {
    id: "sadang",
    name: "사당 거점",
    exit: "사당역 4번 출구",
    region: "서울",
    lat: 37.47653,
    lng: 126.98163,
  },
  {
    id: "jamsil",
    name: "잠실 거점",
    exit: "잠실역 4번 출구",
    region: "서울",
    lat: 37.51326,
    lng: 127.10013,
  },
  {
    id: "hapjeong",
    name: "합정 거점",
    exit: "합정역 2번 출구",
    region: "서울",
    lat: 37.54963,
    lng: 126.9141,
  },
  {
    id: "seoul-station",
    name: "서울역 거점",
    exit: "서울역 15번 출구",
    region: "서울",
    lat: 37.55465,
    lng: 126.9706,
  },
] as const satisfies readonly BoardingPoint[];

export type BoardingPointId = (typeof BOARDING_POINTS)[number]["id"];

/** id 또는 이름("사당 거점", "서울 사당 거점", "사당역 4번 출구")으로 거점을 찾는다. 없으면 null. */
export function findBoardingPoint(key: string | null | undefined): BoardingPoint | null {
  if (!key) return null;
  const k = key.trim();
  return (
    BOARDING_POINTS.find(
      (p) => p.id === k || p.name === k || p.exit === k || k.includes(p.name) || k.includes(p.exit),
    ) ?? null
  );
}

/** 네이버 지도 웹으로 여는 링크 (지도 키가 없거나 앱에서 길찾기 할 때) */
export function naverMapLink(point: BoardingPoint) {
  return `https://map.naver.com/p/search/${encodeURIComponent(point.exit)}?c=${point.lng},${point.lat},16,0,0,0,dh`;
}
