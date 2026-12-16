import { createHash, timingSafeEqual } from "node:crypto";
import { authCookie } from "../services/auth.server";
import { hasSameOrigin } from "../services/videos.server";

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST" && request.method !== "DELETE") {
    return new Response(null, { status: 405, headers: { Allow: "POST, DELETE" } });
  }
  if (!hasSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  if (request.method === "DELETE") {
    return new Response(null, { status: 204, headers: { "Set-Cookie": await authCookie.serialize("", { maxAge: 0 }), "Cache-Control": "no-store" } });
  }

  const configured = process.env.VIDEO_ADMIN_PASSWORD;
  if (!configured) return Response.json({ error: "Video authentication not configured" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  if (!/^application\/json(?:\s*;|\s*$)/i.test(request.headers.get("Content-Type") || "")) {
    return Response.json({ error: "Expected application/json" }, { status: 415 });
  }
  if (!request.body) return Response.json({ error: "Invalid request" }, { status: 400 });
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) {
      await reader.cancel();
      return Response.json({ error: "Request too large" }, { status: 413 });
    }
    chunks.push(value);
  }
  let password: unknown;
  try { password = JSON.parse(Buffer.concat(chunks).toString("utf8"))?.password; } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  if (typeof password !== "string") return Response.json({ error: "Invalid request" }, { status: 400 });
  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(hash(password), hash(configured))) return Response.json({ error: "Invalid password" }, { status: 401 });
  return Response.json({ success: true }, { headers: { "Set-Cookie": await authCookie.serialize({ authenticated: true }), "Cache-Control": "no-store" } });
}