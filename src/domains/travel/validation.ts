import { interests } from "./constants";
export class ApiError extends Error {
  constructor(
    public code: string,
    public fields?: Record<string, string>,
  ) {
    super(code);
  }
}
export type Profile = {
  gender: string;
  mbti: string;
  interests: string[];
  avoid: string[];
  intro: string;
};
export function profileInput(value: unknown): Profile {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new ApiError("INVALID_INPUT");
  const p = value as Profile;
  const fields: Record<string, string> = {};
  if (!["female", "male", "none"].includes(p.gender)) fields.gender = "성별을 선택해 주세요";
  if (typeof p.mbti !== "string" || !/^(E|I|[EI][NS][FT][JP])$/.test(p.mbti))
    fields.mbti =
      p.mbti === "" || p.mbti == null ? "성향을 선택해 주세요" : "올바른 MBTI를 선택해 주세요";
  if (
    !Array.isArray(p.interests) ||
    p.interests.length < 1 ||
    p.interests.length > 3 ||
    new Set(p.interests).size !== p.interests.length ||
    p.interests.some((x) => !interests.includes(x))
  )
    fields.interests = "관심사는 1~3개 골라 주세요";
  if (
    !Array.isArray(p.avoid) ||
    p.avoid.length < 1 ||
    p.avoid.length > 2 ||
    new Set(p.avoid).size !== p.avoid.length ||
    p.avoid.some((x) => !["any", "age_gap_5", "e", "i"].includes(x)) ||
    (p.avoid.includes("any") && p.avoid.length > 1)
  )
    fields.avoid = "피하고 싶은 조건을 확인해 주세요";
  if (
    typeof p.intro !== "string" ||
    [...p.intro].length < 5 ||
    [...p.intro].length > 40 ||
    /[\r\n@]|https?:|www\.|\d[\d\s()-]{6,}|카톡|카카오|인스타|instagram|sns|오픈채팅|telegram/i.test(
      p.intro,
    )
  )
    fields.intro = "소개는 5~40자로 연락처와 SNS 없이 적어 주세요";
  if (Object.keys(fields).length) throw new ApiError("INVALID_INPUT", fields);
  return { gender: p.gender, mbti: p.mbti, interests: p.interests, avoid: p.avoid, intro: p.intro };
}
