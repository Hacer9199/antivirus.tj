import assert from "node:assert/strict";
import { test } from "node:test";

test("video authentication and logout", async () => {
  const base = process.env.VIDEO_TEST_URL || "http://localhost:31989";
  const password = process.env.VIDEO_TEST_PASSWORD || "test-password";
  const request = (url, options) => fetch(base + url, options);
  const login = (value, origin = base) => request("/api/video-auth", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ password: value }),
  });
  assert.ok([400, 403].includes((await login(password, "https://evil.example")).status));
  assert.equal((await request("/api/video-auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) })).status, 403);
  assert.equal((await login("wrong")).status, 401);
  let response = await login(password);
  assert.equal(response.status, 200);
  const cookie = response.headers.get("set-cookie").split(";")[0];
  let form = new FormData();
  form.append("file", new Blob([new Uint8Array([0, 0, 0, 12, 102, 116, 121, 112, 105, 115, 111, 109])], { type: "video/mp4" }), "test.mp4");
  response = await request("/api/videos", { method: "POST", headers: { Origin: base, Cookie: cookie }, body: form });
  assert.equal(response.status, 201);
  const video = await response.json();
  assert.ok([400, 403].includes((await request("/api/video-auth", { method: "DELETE", headers: { Origin: "https://evil.example" } })).status));
  response = await request("/api/video-auth", { method: "DELETE", headers: { Origin: base, Cookie: cookie } });
  assert.equal(response.status, 204);
  const clearedCookie = response.headers.get("set-cookie").split(";")[0];
  response = await request(video.url, { method: "DELETE", headers: { Origin: base, Cookie: clearedCookie } });
  assert.equal(response.status, 403);
  response = await request(video.url, { method: "DELETE", headers: { Origin: base, Cookie: cookie } });
  assert.equal(response.status, 204);
});