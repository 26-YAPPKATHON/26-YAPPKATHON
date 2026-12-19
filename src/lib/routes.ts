// 주소 기반 흐름의 경로. 링크는 문자열을 직접 쓰지 말고 여기서 만든다.
// 흐름: 랜딩 → 여행 찾기 → 여행 상세 → 썰매 꾸미기(05) → 1인 신청·보증금(07) → 모집·배차 현황(08) → 좌석 배정 → 탑승권
export const routes = {
  landing: "/landing",
  trips: "/trips",
  trip: (id: string) => `/trips/${id}`,
  sleigh: (id: string) => `/trips/${id}/sleigh`,
  apply: (id: string) => `/trips/${id}/apply`,
  status: (id: string) => `/trips/${id}/status`,
  seat: (id: string) => `/trips/${id}/seat`,
  ticket: (id: string) => `/trips/${id}/ticket`,
  /** 내 여행 (신청한 여행 목록) */
  me: "/me",
  notice: (reason: string) => `/notices/${reason}`,
} as const;
