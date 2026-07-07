import type { Config } from "@netlify/edge-functions";

export const config: Config = { path: "/backend/*" };

export default async function backendProxy(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const targetBase = Netlify.env.get("FASTAPI_URL");
  if (!targetBase) return new Response("FASTAPI_URL not configured", { status: 500 });
  const target = new URL(url.pathname.replace(/^\/backend/, "") + url.search, targetBase);
  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("content-length");
  const init: RequestInit & { duplex?: "half" } = {
    method: req.method,
    headers,
    redirect: "follow",
  };
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = req.body;
    init.duplex = "half";
  }
  return fetch(target.toString(), init);
}
