const square = 1254;
const wide = 1536;
// 원본 좌표계에서 투명 여백만 제외하고 비율은 유지한다.
function png(id: string, width: number, viewBox: string) {
  return { id, src: `/sleigh/${id}.png`, width, height: width === wide ? 1024 : square, viewBox };
}
export const base = png("red-sleigh", wide, "100 25 1310 950");
export const assets = [
  { ...png("gold-ball", wide, "445 35 634 910"), name: "금색 공" },
  { ...png("silver-ball", wide, "434 36 651 913"), name: "은색 공" },
  { ...png("blue-present", square, "138 93 978 1048"), name: "파란 선물" },
  { ...png("pinecone", square, "265 45 713 1167"), name: "솔방울" },
  {
    ...png("gingerbread", square, "172 27 909 1200"),
    name: "진저브레드 쿠키",
  },
  { ...png("green-bow", wide, "259 130 986 797"), name: "초록 리본" },
];
export function asset(id: string) {
  return assets.find((a) => a.id === id);
}
