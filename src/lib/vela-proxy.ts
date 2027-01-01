const DEFAULT_VELA_ORIGIN = "https://vela-by-avasaralab.apps.grok.bot";

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "content-encoding",
  "content-length",
]);

export function velaOrigin(): string {
  return (process.env.VELA_ORIGIN?.trim() || DEFAULT_VELA_ORIGIN).replace(/\/$/, "");
}

export function rewriteVelaLocation(location: string, origin: string): string {
  if (location.startsWith("/") && !location.startsWith("//")) {
    return location.startsWith("/vela") ? location : `/vela${location === "/" ? "" : location}`;
  }
  try {
    const url = new URL(location);
    const upstream = new URL(origin);
    if (url.origin !== upstream.origin) return location;
    const path = url.pathname.startsWith("/vela") ? url.pathname : `/vela${url.pathname === "/" ? "" : url.pathname}`;
    return `${path}${url.search}${url.hash}`;
  } catch {
    return location;
  }
}

export async function proxyVela(request: Request, path: string[]): Promise<Response> {
  const incoming = new URL(request.url);
  const suffix = path.length ? `/${path.map((part) => encodeURIComponent(part)).join("/")}` : "";
  const origin = velaOrigin();
  const target = `${origin}/vela${suffix}${incoming.search}`;
  const headers = new Headers(request.headers);
  for (const name of ["host", "content-length"]) headers.delete(name);
  headers.set("x-forwarded-host", incoming.host);
  headers.set("x-vela-public-host", incoming.hostname);
  headers.set("x-forwarded-proto", incoming.protocol.replace(":", ""));
  const method = request.method.toUpperCase();
  const upstream = await fetch(target, {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : request.body,
    redirect: "manual",
    // @ts-expect-error Node fetch requires duplex when a body stream is sent.
    duplex: method === "GET" || method === "HEAD" ? undefined : "half",
  });
  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (HOP_BY_HOP.has(key) || key === "set-cookie" || key.startsWith("x-middleware-")) return;
    responseHeaders.set(key, value);
  });
  for (const cookie of upstream.headers.getSetCookie?.() ?? []) {
    responseHeaders.append("set-cookie", cookie);
  }
  const location = upstream.headers.get("location");
  if (location) responseHeaders.set("location", rewriteVelaLocation(location, origin));
  const type = upstream.headers.get("content-type") || "";
  if (method !== "HEAD" && type.includes("text/html")) {
    const html = (await upstream.text())
      .replaceAll('"/favicon.ico"', '"/vela/icon.png"')
      .replaceAll('"/icon.png', '"/vela/icon.png');
    return new Response(html, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  }
  return new Response(method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
