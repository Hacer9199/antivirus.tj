import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { authCookie } from "./auth.server";

export const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_VIDEO_SIZE + 64 * 1024;
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(mp4|webm)$/;
const directory = () => path.resolve(process.env.VIDEO_STORAGE_DIR || "data/videos");

export async function authorizeMutation(request: Request) {
  if (!hasSameOrigin(request)) return false;
  try {
    const cookie = await authCookie.parse(request.headers.get("Cookie"));
    return cookie?.authenticated === true;
  } catch {
    return false;
  }
}

export function hasSameOrigin(request: Request) {
  return request.headers.get("Origin") === new URL(request.url).origin;
}

function item(id: string, size: number, createdAt: Date) {
  return { id, url: `/api/videos/${id}`, size, createdAt: createdAt.toISOString(), type: id.endsWith(".mp4") ? "video/mp4" : "video/webm" };
}

export async function listVideos() {
  await fs.mkdir(directory(), { recursive: true });
  const entries = await fs.readdir(directory(), { withFileTypes: true });
  const videos = await Promise.all(entries.filter((entry) => entry.isFile() && idPattern.test(entry.name)).map(async (entry) => {
    try {
      const stat = await fs.stat(path.join(directory(), entry.name));
      return item(entry.name, stat.size, stat.mtime);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }));
  return videos.filter((video) => video !== null).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function uploadVideo(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;")) {
    return Response.json({ error: "Expected multipart/form-data" }, { status: 415 });
  }
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_REQUEST_SIZE)) {
    return Response.json({ error: "Request too large" }, { status: 413 });
  }
  if (!request.body) return Response.json({ error: "Missing body" }, { status: 400 });
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_REQUEST_SIZE) {
      await reader.cancel();
      return Response.json({ error: "Request too large" }, { status: 413 });
    }
    chunks.push(value);
  }
  let form: FormData;
  try {
    form = await new Request(request.url, { method: "POST", headers: { "content-type": request.headers.get("content-type")! }, body: Buffer.concat(chunks) }).formData();
  } catch {
    return Response.json({ error: "Invalid multipart body" }, { status: 400 });
  }
  const files = form.getAll("file");
  const file = files[0];
  if (files.length !== 1 || !file || typeof file === "string" || !file.size) return Response.json({ error: "One non-empty file is required" }, { status: 400 });
  if (file.size > MAX_VIDEO_SIZE) return Response.json({ error: "Video too large" }, { status: 413 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const isMp4 = bytes.length >= 12 && bytes.toString("ascii", 4, 8) === "ftyp";
  const isWebm = bytes.length >= 4 && bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  if ((!isMp4 || file.type !== "video/mp4") && (!isWebm || file.type !== "video/webm")) {
    return Response.json({ error: "Only MP4 and WebM videos are supported" }, { status: 415 });
  }
  const id = `${randomUUID()}.${isMp4 ? "mp4" : "webm"}`;
  await fs.mkdir(directory(), { recursive: true });
  const temporary = path.join(directory(), `.${id}.upload`);
  try {
    await fs.writeFile(temporary, bytes, { flag: "wx" });
    await fs.rename(temporary, path.join(directory(), id));
  } catch (error) {
    await fs.unlink(temporary).catch(() => {});
    throw error;
  }
  const stat = await fs.stat(path.join(directory(), id));
  return Response.json(item(id, stat.size, stat.mtime), { status: 201 });
}

export async function videoResponse(request: Request, id: string | undefined) {
  if (!id || !idPattern.test(id)) return new Response(null, { status: 404 });
  const filename = path.join(directory(), id);
  if (request.method === "DELETE") {
    if (!await authorizeMutation(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
    try { await fs.unlink(filename); } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, { status: 404 });
      throw error;
    }
    return new Response(null, { status: 204 });
  }
  let handle;
  try { handle = await fs.open(filename, "r"); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, { status: 404 });
    throw error;
  }
  try {
    const stat = await handle.stat();
    const headers = new Headers({ "Content-Type": id.endsWith(".mp4") ? "video/mp4" : "video/webm", "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff" });
    let start = 0;
    let end = stat.size - 1;
    const range = request.headers.get("range");
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) {
        await handle.close();
        return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${stat.size}` } });
      }
      if (!match[1]) start = Math.max(0, stat.size - Number(match[2]));
      else start = Number(match[1]);
      if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= stat.size) {
        await handle.close();
        return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${stat.size}` } });
      }
      headers.set("Content-Range", `bytes ${start}-${end}/${stat.size}`);
    }
    headers.set("Content-Length", String(end - start + 1));
    const stream = createReadStream(filename, { fd: handle.fd, start, end, autoClose: false });
    stream.once("close", () => { void handle.close(); });
    stream.once("end", () => { void handle.close(); });
    stream.once("error", () => { void handle.close(); });
    return new Response(Readable.toWeb(stream) as ReadableStream, { status: range ? 206 : 200, headers });
  } catch (error) {
    await handle.close();
    throw error;
  }
}