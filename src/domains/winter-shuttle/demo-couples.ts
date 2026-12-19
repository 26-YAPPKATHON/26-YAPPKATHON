import { demoRoster } from "./demo-roster";
import { pickCouples } from "../../lib/couples";
import { validConfig } from "../../lib/sleigh-config";

export function demoCouples(gender: unknown, age: unknown, config: unknown, trip = "demo") {
  if (
    (gender !== "male" && gender !== "female") ||
    typeof age !== "number" ||
    !Number.isInteger(age) ||
    age < 20 ||
    age > 39 ||
    !validConfig(config)
  )
    return null;
  const riders = demoRoster(trip, gender);
  riders.push({ id: "me", gender, age, ornaments: config.map(({ id }) => id) });
  return pickCouples(riders).couples;
}
