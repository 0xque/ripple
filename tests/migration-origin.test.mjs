import test from "node:test";
import assert from "node:assert/strict";
import { validWriteOrigin } from "../workers/session.mjs";

const LEGACY = "https://ripple.querencia.art";
const NEW = "https://ripple.0xque.com";
const API = "https://ripple-api.querencia.art/api/projects";

function request(origin, options = {}) {
  const { site = "same-origin", contentType = "application/json", method = "POST" } = options;
  const headers = { "Sec-Fetch-Site": site, "Content-Type": contentType };
  if (origin) headers.Origin = origin;
  return new Request(API, { method, headers });
}

test("legacy browser writes stay enabled and the new origin must be explicitly configured", () => {
  assert.equal(validWriteOrigin(request(LEGACY), LEGACY), true);
  assert.equal(validWriteOrigin(request(LEGACY), LEGACY, NEW), true);
  assert.equal(validWriteOrigin(request(NEW), LEGACY), false);
  assert.equal(validWriteOrigin(request(NEW), LEGACY, NEW), true);
});

test("secondary origin does not admit unapproved hosts or weaken existing request rules", () => {
  assert.equal(validWriteOrigin(request("https://example.test"), LEGACY, "https://example.test"), false);
  assert.equal(validWriteOrigin(request(NEW), LEGACY, NEW + "/"), false);
  assert.equal(validWriteOrigin(request(NEW, {site:"cross-site"}), LEGACY, NEW), false);
  assert.equal(validWriteOrigin(request(NEW, {contentType:"text/plain"}), LEGACY, NEW), false);
  assert.equal(validWriteOrigin(request(null), LEGACY, NEW), false);
  assert.equal(validWriteOrigin(request(null,{method:"GET"}), LEGACY, NEW), true);
});
