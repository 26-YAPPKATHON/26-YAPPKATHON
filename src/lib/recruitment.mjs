export function isGender(value) {
  return value === "male" || value === "female";
}

// The demo splits the recruitment target equally, independently of vehicle size.
export function recruitment(target, capacity, joined, genders) {
  if (
    !Number.isInteger(target) ||
    target < 2 ||
    target % 2 ||
    !Number.isInteger(capacity) ||
    capacity < target ||
    capacity > 28 ||
    capacity % 2 ||
    joined !== genders.length ||
    !genders.every(isGender)
  )
    return null;
  const limit = target / 2;
  const male = genders.filter((value) => value === "male").length;
  const female = joined - male;
  return male > limit || female > limit ? null : { limit, male, female };
}

export function vacancies(counts) {
  if (!counts) return [];
  return ["male", "female"].flatMap((gender) => Array(counts.limit - counts[gender]).fill(gender));
}
