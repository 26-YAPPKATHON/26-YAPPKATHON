/** HTTP adapter only. No payment success, user identity or fare is sent by the client. */
export type ApiProfile = {
  gender: "female" | "male" | "none";
  mbti: string;
  interests: string[];
  avoid: string[];
  intro: string;
};
export type ApiLeg = {
  origin: string;
  destination: string;
  departAt: string | null;
  arriveAt: string | null;
};
export type ApiFestival = {
  id: string;
  title: string;
  category: string;
  imageUrl: string | null;
  date: string | null;
  departureRegion: string;
  fare: number | null;
  ageMin: number;
  ageMax: number;
  counts?: { limit: number; male: number; female: number } | null;
  joined: number;
  target: number | null;
  capacity: number | null;
  status: "unavailable" | "recruiting" | "closed" | "confirmed" | "cancelled";
  applied: boolean;
  outbound?: ApiLeg | null;
  return?: ApiLeg | null;
  tripType?: string;
  destination?: string;
  place?: string;
  deadlineAt?: string | null;
  deposit?: number;
  balance?: number;
  description?: string;
  source?: string;
  stops?: { id: string; name: string }[];
};
export type ApiApplication = {
  applicationId: string;
  status: "recruiting" | "waiting_dispatch" | "balance_due" | "ticketed" | "cancelled";
  festival: Pick<ApiFestival, "id" | "title" | "date" | "joined" | "capacity"> &
    Partial<ApiFestival>;
  stop: { id: string; name: string };
  payment: {
    deposit: "paid";
    balance: "not_yet" | "paid";
    balanceAmount?: number;
    balanceDueAt?: string;
  };
  cancelReason:
    | "not_enough_people"
    | "dispatch_failed"
    | "balance_expired"
    | "odd_number"
    | "user_cancelled"
    | null;
  refund: "requested" | "completed" | null;
  refundReview?: "pending" | null;
  hasTicket: boolean;
};
export type ApiTicket = {
  festival: { title: string; date: string };
  meetingPoint: string;
  departAt: string;
  bus: string;
  seat: { number: string; position: string };
  mateSeat: string;
  contact: string;
  tripType: string;
  qr: string;
  outbound: ApiLeg;
  return: ApiLeg;
};
export class PackageApiError extends Error {
  code: string;
  fields: Record<string, string>;
  status: number;
  constructor(code: string, message: string, fields: Record<string, string> = {}, status = 400) {
    super(message);
    this.code = code;
    this.fields = fields;
    this.status = status;
  }
}
export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  fetcher: typeof fetch = fetch,
): Promise<T> {
  const response = await fetcher(`/api${path}`, {
    ...init,
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...init.headers },
  });
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new PackageApiError(
      "SERVER_ERROR",
      "서비스 응답을 확인할 수 없어요.",
      {},
      response.status,
    );
  }
  if (!response.ok) {
    const e = (
      data as { error?: { code?: string; message?: string; fields?: Record<string, string> } }
    ).error;
    throw new PackageApiError(
      e?.code || "SERVER_ERROR",
      e?.message || "잠시 후 다시 시도해 주세요.",
      e?.fields || {},
      response.status,
    );
  }
  return data as T;
}
const id = (value: string) => encodeURIComponent(value);
export const packageApi = {
  list: (q = "", departureRegion = "서울") => {
    const query = new URLSearchParams({ departureRegion });
    if (q.trim()) query.set("q", q.trim());
    return apiRequest<{ festivals: ApiFestival[] }>(`/festivals?${query}`);
  },
  detail: (festival: string) => apiRequest<ApiFestival>(`/festivals/${id(festival)}`),
  profile: () => apiRequest<{ profile: ApiProfile | null }>("/me/profile"),
  saveProfile: (profile: ApiProfile) =>
    apiRequest<{ profile: ApiProfile }>("/me/profile", {
      method: "PUT",
      body: JSON.stringify(profile),
    }),
  loginTest: (birthYear: number) =>
    apiRequest<unknown>("/demo/session", { method: "POST", body: JSON.stringify({ birthYear }) }),
  apply: (festival: string, stopId: string, key: string, gender: string) =>
    apiRequest<{
      applicationId: string;
      status: string;
      payment: ApiApplication["payment"];
      festival: ApiFestival;
    }>(`/festivals/${id(festival)}/applications`, {
      method: "POST",
      headers: { "Idempotency-Key": key },
      body: JSON.stringify({ stopId, gender }),
    }),
  applications: () => apiRequest<{ applications: ApiApplication[] }>("/me/applications"),
  cancel: (application: string) =>
    apiRequest<Partial<ApiApplication>>(`/me/applications/${id(application)}`, {
      method: "DELETE",
    }),
  balance: (application: string) =>
    apiRequest<Partial<ApiApplication>>(`/me/applications/${id(application)}/balance`, {
      method: "POST",
    }),
  ticket: (application: string) =>
    apiRequest<ApiTicket>(`/me/applications/${id(application)}/ticket`),
};
export const apiErrorDestination = (code: string) =>
  ({
    UNAUTHORIZED: "login",
    ONBOARDING_REQUIRED: "onboarding",
    AGE_NOT_ALLOWED: "age",
    FORBIDDEN: "journey",
    NOT_FOUND: "explore",
    FESTIVAL_FULL: "explore",
    ALREADY_APPLIED: "journey",
    INVALID_STATE: "journey",
  })[code as "UNAUTHORIZED"] || "inline";
export function canApplyLive(f: ApiFestival) {
  const start = Date.parse(f.outbound?.departAt || ""),
    end = Date.parse(f.return?.departAt || "");
  return (
    f.status === "recruiting" &&
    f.fare !== null &&
    f.fare >= 10000 &&
    f.target !== null &&
    f.capacity !== null &&
    f.target > 0 &&
    f.target % 2 === 0 &&
    f.target <= f.capacity &&
    f.capacity <= 28 &&
    f.capacity % 2 === 0 &&
    f.joined < f.target &&
    !!f.counts &&
    f.counts.limit * 2 === f.target &&
    f.counts.male + f.counts.female === f.joined &&
    Number.isFinite(start) &&
    end > start &&
    !!f.stops?.length
  );
}
