import { validConfig, type Config } from "./sleigh-config";

const key = (trip: string) => "noel:draft:" + trip;
export function readDraft(trip: string): { config: Config; complete: boolean } {
  try {
    const data = JSON.parse(sessionStorage.getItem(key(trip)) || "null");
    if (validConfig(data?.config)) return { config: data.config, complete: data.complete === true };
  } catch {
    /* Ignore damaged drafts. */
  }
  return { config: [] as Config, complete: false };
}
export function saveDraft(trip: string, config: Config, complete = false) {
  if (config.length) sessionStorage.setItem(key(trip), JSON.stringify({ config, complete }));
  else sessionStorage.removeItem(key(trip));
}
