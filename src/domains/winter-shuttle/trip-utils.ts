import type { Festival } from "./constants";
export function tripSummary(f: Festival, outbound = f.date, inbound = f.returnDate || outbound) {
  return inbound !== outbound ? `가는 편 ${outbound} / 오는 편 ${inbound}` : outbound;
}

/** Compare wall-clock schedule values without timezone conversion. */
export function roundTripError(
  outbound: string,
  time: string,
  inbound: string,
  returnTime: string,
) {
  const parse = (day: string, clock: string) => {
    const d = /^(\d{4})\.(\d{2})\.(\d{2})/.exec(day);
    const t = /^(\d{2}):(\d{2})$/.exec(clock);
    if (!d || !t || +t[1] > 23 || +t[2] > 59) return NaN;
    const stamp = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
    const check = new Date(stamp);
    return check.getUTCMonth() === +d[2] - 1 && check.getUTCDate() === +d[3] ? stamp : NaN;
  };
  const start = parse(outbound, time);
  const end = parse(inbound, returnTime);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return "왕복 일정 편성을 확인 중이에요.";
  return end <= start ? "오는 편은 가는 편 이후여야 해요." : "";
}
