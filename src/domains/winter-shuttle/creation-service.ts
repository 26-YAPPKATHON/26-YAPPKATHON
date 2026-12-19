/** Preserved creation workflow, intentionally disconnected from the participant UI. */
import { FESTIVALS } from "./constants";
import { routeId, closeRoute, type Route, type useBookings } from "./booking-store";
import { rangeError } from "./policy";
import type { CreateDraft } from "./components/create-recruitment";
export function makeRecruitmentSubmit(
  transact: ReturnType<typeof useBookings>["transact"],
  navigate: (next: string) => void,
) {
  const registerNew = (draft: CreateDraft) => {
    let error = "";
    const success = transact((s) => {
      if (rangeError(draft.min, draft.max)) {
        error = rangeError(draft.min, draft.max);
        return s;
      }
      const existingEvent = [...FESTIVALS, ...s.events].find(
        (f) =>
          f.id === draft.event.id ||
          (f.custom &&
            f.title === draft.event.title &&
            f.location === draft.event.location &&
            f.source === draft.event.source),
      );
      const event = existingEvent || draft.event;
      const key = routeId(event.id, draft.date, draft.stop);
      const existing = s.routes.find((r) => r.id === key);
      if (s.entries.some((e) => e.route === key)) return s;
      if (existing?.closed) {
        error = "신청이 마감된 모집이에요.";
        return s;
      }
      let next: Route = existing
        ? { ...existing, count: existing.count + 1 }
        : {
            id: key,
            festival: event.id,
            date: draft.date,
            stop: draft.stop,
            min: draft.min,
            max: draft.max,
            count: 1,
            closed: false,
            confirmed: 0,
            phase: 0,
            total: event.fare * 12,
            intro: draft.intro,
          };
      if (next.count > next.max) {
        error = "모집 인원이 가득 찼어요.";
        return s;
      }
      if (next.count === next.max) next = closeRoute(next);
      return {
        events: existingEvent ? s.events : [...s.events, event],
        routes: [...s.routes.filter((r) => r.id !== key), next],
        entries: [...s.entries, { route: key, order: next.count, owner: !existing }],
      };
    });
    if (!success) return "브라우저 저장 공간을 확인해 주세요.";
    if (!error) navigate("journey");
    return error;
  };

  return registerNew;
}
