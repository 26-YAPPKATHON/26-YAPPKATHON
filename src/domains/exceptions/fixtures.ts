/** 시연용 여행 요약. 실제 여행 데이터는 화면(src/app)에서 넘겨준다. */
export type ExceptionTrip = {
  title: string;
  /** YYYY-MM-DD */
  date: string;
  departure: string;
};

export const DEMO_TRIP: ExceptionTrip = {
  title: "임실 산타축제",
  date: "2026-12-25",
  departure: "잠실역",
};
