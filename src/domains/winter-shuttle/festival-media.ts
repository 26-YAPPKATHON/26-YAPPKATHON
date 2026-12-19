/** Licensed photographs. Place archives are explicitly distinguished from festival scenes. */
export type FestivalMedia = {
  image: string;
  caption: string;
  source: string;
  author: string;
  license: string;
  licenseUrl: string;
};
export function festivalMedia(title: string): FestivalMedia | undefined {
  if (title.includes("담양"))
    return {
      image: "/festival-media/damyang-place.webp",
      caption: "개최장소 자료사진: 담양 메타세쿼이아길 (2011). 축제 현장 사진이 아니에요.",
      source: "https://commons.wikimedia.org/wiki/File:담양_메타세콰이아_길의_겨울.JPG",
      author: "Dalgial",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    };
  if (title.includes("대관령"))
    return {
      image: "/festival-media/daegwallyeong-2017.webp",
      caption: "대관령눈꽃축제 2017년 현장 자료사진",
      source:
        "https://commons.wikimedia.org/wiki/File:Daegwallyeong_Snow_Festival_02_(32636659541).jpg",
      author: "Republic of Korea / Jeon Han",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    };
}
