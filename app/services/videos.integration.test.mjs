import assert from "node:assert/strict";
import { test } from "node:test";
import { createCookie } from "react-router";

test("video HTTP API", async () => {
  const base = process.env.VIDEO_TEST_URL || "http://localhost:31987";
  const cookie = (await createCookie("admin-auth", { secrets: ["s3cr3t-k3y"] }).serialize({ authenticated: true })).split(";")[0];
  const headers = { Origin: base, Cookie: cookie };
  const request = (url, options) => fetch(base + url, options);
  let response = await request("/api/videos");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
  let form = new FormData();
  form.append("file", new Blob([new Uint8Array([0, 0, 0, 12, 102, 116, 121, 112, 105, 115, 111, 109])], { type: "video/mp4" }), "test.mp4");
  response = await request("/api/videos", { method: "POST", body: form });
  assert.equal(response.status, 403);
  response = await request("/api/videos", { method: "POST", headers, body: form });
  assert.equal(response.status, 201);
  const video = await response.json();
  try {
    response = await request("/api/videos");
    assert.equal((await response.json()).length, 1);
    response = await request(video.url, { headers: { Range: "bytes=4-7" } });
    assert.equal(response.status, 206);
    assert.equal(await response.text(), "ftyp");
    response = await request(video.url, { headers: { Range: "bytes=999-" } });
    assert.equal(response.status, 416);
    response = await request(video.url, { method: "DELETE" });
    assert.equal(response.status, 403);
  } finally {
    response = await request(video.url, { method: "DELETE", headers });
    assert.equal(response.status, 204);
  }
  response = await request(video.url);
  assert.equal(response.status, 404);
  form = new FormData();
  form.append("file", new Blob(["bad"], { type: "video/mp4" }), "bad.mp4");
  response = await request("/api/videos", { method: "POST", headers, body: form });
  assert.equal(response.status, 415);
});