"use client";
import { useSyncExternalStore } from "react";
import { FESTIVALS, STOPS, type Festival } from "./constants";
import { closePlan, rangeError } from "./policy";
export type Route = {
  id: string;
  festival: string;
  date: string;
  returnDate?: string;
  stop: string;
  min: number;
  max: number;
  count: number;
  closed: boolean;
  confirmed: number;
  phase: number;
  total: number;
  intro?: string;
};
export type Entry = { route: string; order: number; owner: boolean; preferredStop?: string };
export type BookingState = { routes: Route[]; entries: Entry[]; events: Festival[] };
export const STORE_KEY = "snowbound-bookings-v2";
export const routeId = (festival: string, date: string, stop: string) =>
  `${festival}|${date}|${stop}`;
export function seeds(): BookingState {
  return {
    routes: FESTIVALS.map((f) => ({
      id: routeId(f.id, f.date, STOPS[0]),
      festival: f.id,
      date: f.date,
      returnDate: f.returnDate || f.date,
      stop: STOPS[0],
      min: 10,
      max: 12,
      count: 11,
      closed: false,
      confirmed: 0,
      phase: 0,
      total: f.fare * 12,
    })),
    entries: [],
    events: [],
  };
}
const subscribe = (fn: () => void) => {
  window.addEventListener("storage", fn);
  window.addEventListener("snow-update", fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener("snow-update", fn);
  };
};
const snapshot = () => {
  try {
    return (
      localStorage.getItem(STORE_KEY) ||
      `legacy:${JSON.stringify({ bookings: JSON.parse(localStorage.getItem("snowbound-demo-v1") || "[]"), counts: JSON.parse(localStorage.getItem("snowbound-route-counts-v1") || "{}") })}`
    );
  } catch {
    return "";
  }
};
export function decode(raw: string): BookingState {
  try {
    if (raw && !raw.startsWith("legacy:")) {
      const s = JSON.parse(raw) as BookingState;
      if (Array.isArray(s.routes) && Array.isArray(s.entries)) {
        return {
          events: s.events || [],
          routes: s.routes.filter(
            (r) =>
              [...FESTIVALS, ...(s.events || [])].some((f) => f.id === r.festival) &&
              !rangeError(r.min, r.max) &&
              Number.isInteger(r.count) &&
              r.count >= 0 &&
              r.count <= r.max,
          ),
          entries: s.entries.filter((e) => Number.isInteger(e.order) && e.order > 0),
        };
      }
    }
    const state = seeds();
    const legacyData = JSON.parse(raw.startsWith("legacy:") ? raw.slice(7) : "[]");
    const legacy = Array.isArray(legacyData) ? legacyData : legacyData.bookings;
    const oldCounts = legacyData.counts || {};
    for (const b of legacy) {
      const f = FESTIVALS.find((f) => f.id === b.festival);
      if (!f) continue;
      const stop = b.stop === "수원역 3번 출구" ? STOPS[2] : b.stop;
      if (!(STOPS as readonly string[]).includes(stop)) continue;
      const oldDate = b.date?.split(" ")[0]?.replaceAll(".", "-");
      const date =
        oldDate && f.startDate && f.endDate && oldDate >= f.startDate && oldDate <= f.endDate
          ? b.date
          : f.date;
      const id = routeId(f.id, date, stop);
      let route = state.routes.find((r) => r.id === id);
      const count = Math.min(28, oldCounts[id] ?? (b.phase > 0 ? 8 : 1));
      if (!route) {
        route = {
          id,
          festival: f.id,
          date,
          stop,
          min: 2,
          max: Math.max(16, count),
          count,
          closed: b.phase > 0,
          confirmed: b.phase > 0 ? count - (count % 2) : 0,
          phase: b.phase || 0,
          total: f.fare * 12,
        };
        state.routes.push(route);
      } else {
        Object.assign(route, {
          count,
          min: Math.min(10, count % 2 ? count - 1 : count) || 2,
          closed: b.phase > 0,
          confirmed: b.phase > 0 ? count - (count % 2) : 0,
          phase: b.phase || 0,
        });
      }
      state.entries.push({ route: id, order: b.created ? 1 : count, owner: !!b.created });
    }
    return state;
  } catch {
    return seeds();
  }
}
export function useBookings() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  const state = decode(raw);
  const transact = (fn: (state: BookingState) => BookingState) => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(fn(decode(snapshot()))));
      window.dispatchEvent(new Event("snow-update"));
      return true;
    } catch {
      return false;
    }
  };
  const reset = () => {
    try {
      for (const k of [
        STORE_KEY,
        "snowbound-demo-v1",
        "snowbound-route-counts-v1",
        "snowbound-route-policies-v1",
      ])
        localStorage.removeItem(k);
      window.dispatchEvent(new Event("snow-update"));
    } catch {}
  };
  return { state, transact, reset };
}
export function closeRoute(route: Route) {
  const plan = closePlan(route.count, route.min, route.max);
  if (!plan.allowed) return route;
  return { ...route, closed: true, confirmed: plan.confirmed, phase: 1 };
}
