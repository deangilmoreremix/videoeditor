import type { Config } from "@netlify/edge-functions";

export const config: Config = { path: "/renderer/*" };

export default async function rendererProxy(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const targetBase = Netlify.env.get("RENDERER_URL");
  if (!targetBase) return new Response("RENDERER_URL not configured", { status: 500 });
  const target = new URL(url.pathname.replace(/^\/renderer/, "") + url.search, targetBase);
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
  // Return the fetch Response directly so Server-Sent Events stream through
  // without buffering (e.g. EventSource('/renderer/render/:jobId/events')).
  return fetch(target.toString(), init);
}
