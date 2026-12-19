export const base = "/sleigh/base.svg";
export const assets = [
  { id: "star", name: "별", activity: "야경 사진" },
  { id: "bell", name: "종", activity: "캐럴 공연" },
  { id: "gift", name: "선물", activity: "마켓 구경" },
  { id: "snow", name: "눈꽃", activity: "겨울 산책" },
  { id: "mug", name: "머그", activity: "따뜻한 차" },
  { id: "ribbon", name: "리본", activity: "소품 만들기" },
].map((a) => ({ ...a, src: `/sleigh/${a.id}.svg` }));
export function asset(id: string) {
  return assets.find((a) => a.id === id)!;
}
