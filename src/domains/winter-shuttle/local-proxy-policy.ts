/** Local frontend transport only. Validate incoming origin before translating upstream headers. */
export function localProxyTarget(
  mode: string | undefined,
  target: string | undefined,
  requestUrl: string,
  method: string,
  origin: string | null,
) {
  if (mode !== "development" || !target) return null;
  const incoming = new URL(requestUrl),
    upstream = new URL(target);
  if (
    !["localhost", "127.0.0.1"].includes(incoming.hostname) ||
    !["localhost", "127.0.0.1"].includes(upstream.hostname) ||
    upstream.protocol !== "http:"
  )
    return null;
  if (!["GET", "HEAD"].includes(method) && origin !== incoming.origin)
    throw new Error("CROSS_ORIGIN");
  return new URL(incoming.pathname + incoming.search, upstream.origin);
}
