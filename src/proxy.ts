import { NextResponse, type NextRequest } from "next/server";
import { localProxyTarget } from "@/domains/winter-shuttle/local-proxy-policy";
export function proxy(request: NextRequest) {
  try {
    const target = localProxyTarget(
      process.env.NODE_ENV,
      process.env.NOEL_LOCAL_API_ORIGIN,
      request.url,
      request.method,
      request.headers.get("origin"),
    );
    if (!target) return NextResponse.next();
    const headers = new Headers(request.headers);
    headers.set("host", target.host);
    if (headers.has("origin")) headers.set("origin", target.origin);
    return NextResponse.rewrite(target, { request: { headers } });
  } catch {
    return NextResponse.json(
      { error: { code: "FORBIDDEN", message: "동일 출처의 로컬 요청만 허용해요." } },
      { status: 403 },
    );
  }
}
export const config = { matcher: "/api/:path*" };
