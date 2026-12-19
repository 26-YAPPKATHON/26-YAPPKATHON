import { createCn } from "cn/config";

// globals.css에 직접 정의한 토큰은 기본 설정이 몰라서 잘못 합쳐진다.
// 예: text-title을 글자 색으로 보고 text-primary를 지우거나, shadow-cta·px-page 같은 값은 겹쳐도 남긴다.
// 테마에 이름을 알려 주어 글자 크기·그림자·자간·간격·너비 그룹에 제대로 들어가게 한다.
export const cn = createCn({
  extend: {
    theme: {
      text: ["display", "title", "heading", "body", "label", "caption", "micro"],
      shadow: ["card", "cta", "bar"],
      tracking: ["body", "title"],
      spacing: [
        "safe-top",
        "safe-bottom",
        "control-medium",
        "cta",
        "app-bar",
        "tab",
        "control",
        "section",
        "page",
      ],
      container: ["app"],
    },
  },
});
