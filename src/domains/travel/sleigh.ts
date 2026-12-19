import { MAX_COUPLES_PER_SLEIGH, pickCouples, type Rider } from "@/lib/couples";
import { validConfig } from "@/lib/sleigh-config";
import type { Application, Prisma } from "@/generated/prisma/client";
import { ApiError } from "./validation";

export async function ownSleigh(
  tx: Prisma.TransactionClient,
  application: Application,
  input?: unknown,
) {
  const applicationId = application.id;
  if (
    !application.depositPaid ||
    application.refund ||
    application.cancelReason ||
    !["recruiting", "waiting_dispatch", "balance_due", "ticketed"].includes(application.status)
  )
    throw new ApiError("INVALID_STATE");
  const stored = await tx.sleighSubmission.findUnique({ where: { applicationId } });
  if (!stored && application.status === "ticketed") throw new ApiError("INVALID_STATE");
  if (input === undefined) return { decorations: stored?.decorations ?? null };
  if (!validConfig(input)) throw new ApiError("INVALID_INPUT");
  if (stored) {
    const previous = stored.decorations;
    if (
      !validConfig(previous) ||
      previous.length !== input.length ||
      previous.some(({ id, x, y }, i) => id !== input[i].id || x !== input[i].x || y !== input[i].y)
    )
      throw new ApiError("INVALID_STATE");
  } else {
    await tx.sleighSubmission.create({ data: { applicationId, decorations: input } });
  }
  return { ok: true };
}

type Applicant = {
  id: string;
  account: { birthYear: number; profile: Prisma.JsonValue };
  sleigh: { decorations: Prisma.JsonValue } | null;
};
// 발권 대상 전체에 대해 장식과 성별 구성이 유효한 경우에만 팀 배정 규칙을 적용한다.
export function submittedPairs<T extends Applicant>(rows: T[]) {
  if (!rows.length || rows.length > MAX_COUPLES_PER_SLEIGH * 2) return null;
  const riders: Rider[] = [];
  for (const r of rows) {
    const profile = r.account.profile;
    const gender =
      profile && typeof profile === "object" && !Array.isArray(profile) ? profile.gender : null;
    const config = r.sleigh?.decorations;
    if ((gender !== "female" && gender !== "male") || !validConfig(config)) return null;
    riders.push({
      id: r.id,
      gender,
      age: new Date().getUTCFullYear() - r.account.birthYear,
      ornaments: config.map((s) => s.id),
    });
  }
  const result = pickCouples(riders);
  if (result.unmatchedIds.length) return null;
  return result.couples;
}
