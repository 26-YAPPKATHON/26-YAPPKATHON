/** Replaceable prototype service settings; existing routes keep their stored values. */
export const SERVICE_GROUP_DEFAULT = { min: 10, max: 16 } as const;
export const SERVICE_ROUTE_OVERRIDES: Record<string, { min: number; max: number }> = {};
export const APPLICATION_DEPOSIT = 10000;
export function serviceGroupPolicy(festival: string, stop: string) {
  return SERVICE_ROUTE_OVERRIDES[`${festival}|${stop}`] || SERVICE_GROUP_DEFAULT;
}
