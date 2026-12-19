"use server";

import { redirect } from "next/navigation";
import { getMyApplication, removeMyApplication } from "@/lib/my-application";
import { routes } from "@/lib/routes";

/** 신청 취소. 내 쿠키에 있는 신청만 지운다. */
export async function cancelApplication(formData: FormData) {
  const tripId = formData.get("tripId");
  if (typeof tripId !== "string" || !(await getMyApplication(tripId))) redirect(routes.me);

  await removeMyApplication(tripId);
  redirect(routes.notice("apply-cancelled"));
}
