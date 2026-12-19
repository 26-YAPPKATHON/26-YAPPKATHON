import { validConfig, type Config } from "./sleigh-config";

const key = (trip: string, owner?: string) =>
  JSON.stringify(["noel:draft:v2", trip, owner ?? null]);
export function readDraft(trip: string, owner?: string): { config: Config; complete: boolean } {
  try {
    const data = JSON.parse(sessionStorage.getItem(key(trip, owner)) || "null");
    if (data?.trip === trip && data.owner === owner && validConfig(data.config))
      return { config: data.config, complete: data.complete === true };
  } catch {
    /* Ignore damaged drafts. */
  }
  return { config: [] as Config, complete: false };
}
export function saveDraft(trip: string, config: Config, complete = false, owner?: string) {
  if (config.length)
    sessionStorage.setItem(key(trip, owner), JSON.stringify({ config, complete, trip, owner }));
  else sessionStorage.removeItem(key(trip, owner));
}
