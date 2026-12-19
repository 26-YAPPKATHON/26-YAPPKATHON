export function rangeError(min: number, max: number) {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || min > max || max > 28)
    return "최소와 최대는 1~28명이며 최소가 최대보다 클 수 없어요.";
  if (Math.ceil(min / 2) * 2 > max) return "설정 범위 안에 확정 가능한 짝수 인원이 없어요.";
  return "";
}
export function closePlan(count: number, min: number, max: number) {
  const error = rangeError(min, max);
  const confirmed = count - (count % 2);
  return {
    confirmed,
    excluded: count % 2,
    allowed: !error && count <= max && confirmed >= min,
    error: error || (confirmed < min ? "마지막 홀수 신청자를 제외하면 최소 인원에 미달해요." : ""),
  };
}
export function shareFor(total: number, confirmed: number, order: number) {
  if (confirmed < 1 || order < 1 || order > confirmed) return 0;
  return Math.floor(total / confirmed) + (order <= total % confirmed ? 1 : 0);
}

export function priceEstimate(total: number, min: number, max: number) {
  if (rangeError(min, max) || total <= 0) return null;
  const counts = Array.from({ length: max - min + 1 }, (_, i) => min + i).filter(
    (n) => n % 2 === 0,
  );
  const prices = counts.map((n) => total / n);
  return {
    average: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
    low: Math.round(Math.min(...prices)),
    high: Math.round(Math.max(...prices)),
    count: prices.length,
  };
}
