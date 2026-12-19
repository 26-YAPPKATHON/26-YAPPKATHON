import { DEMO_SEED_ORNAMENTS, pickCouples, type Rider } from "../../lib/couples";
import { validConfig } from "../../lib/sleigh-config";

export function demoCouples(gender: unknown, age: unknown, config: unknown) {
  if (
    (gender !== "male" && gender !== "female") ||
    typeof age !== "number" ||
    !Number.isInteger(age) ||
    age < 20 ||
    age > 39 ||
    !validConfig(config)
  )
    return null;
  const riders: Rider[] = [];
  for (const sex of ["female", "male"] as const) {
    DEMO_SEED_ORNAMENTS[sex].slice(0, sex === gender ? 4 : 5).forEach((ornaments, i) => {
      riders.push({ id: sex + i, gender: sex, age: 28, ornaments });
    });
  }
  riders.push({ id: "me", gender, age, ornaments: config.map(({ id }) => id) });
  return pickCouples(riders).couples;
}
