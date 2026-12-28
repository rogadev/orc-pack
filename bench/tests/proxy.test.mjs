import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const PROXY = fileURLToPath(new URL("../container/proxy.mjs", import.meta.url));

const received = [];
let upstream;
let proxy;
let address;

before(async () => {
  upstream = createServer((request, response) => {
    received.push({ url: request.url, headers: request.headers });
    response
      .writeHead(429, { "anthropic-ratelimit-unified-status": "rejected" })
      .end("limit");
  }).listen(0, "127.0.0.1");
  await once(upstream, "listening");
  proxy = spawn(process.execPath, [PROXY], {
    env: {
      ...process.env,
      CLAUDE_CODE_OAUTH_TOKEN: "real-token",
      PORT: "0",
      UPSTREAM: `http://127.0.0.1:${upstream.address().port}`,
    },
  });
  const [line] = await once(proxy.stdout, "data");
  address = `http://127.0.0.1:${/port (\d+)/.exec(line)[1]}`;
});

after(() => {
  proxy.kill();
  upstream.close();
});

test("adds the plan's token, and drops any credential the container sent", async () => {
  const response = await fetch(`${address}/v1/messages?beta=true`, {
    method: "POST",
    headers: {
      authorization: "Bearer theirs",
      "x-api-key": "sk-theirs",
      "anthropic-beta": "a",
    },
    body: "{}",
  });
  assert.equal(response.status, 429);
  assert.equal(
    response.headers.get("anthropic-ratelimit-unified-status"),
    "rejected",
  );
  const { url, headers } = received.at(-1);
  assert.equal(url, "/v1/messages?beta=true");
  assert.equal(headers.authorization, "Bearer real-token");
  assert.equal(headers["x-api-key"], undefined);
  assert.equal(headers["anthropic-beta"], "a");
});

test("forwards nothing but messages", async () => {
  const count = received.length;
  for (const [method, path] of [
    ["POST", "/v1/files"],
    ["GET", "/v1/messages"],
    ["POST", "/v1/messages/batches"],
    ["POST", "/v1/messages/../files"],
    ["POST", "//example.com/v1/messages"],
  ]) {
    const response = await fetch(address + path, { method });
    assert.equal(response.status, 403, `${method} ${path}`);
  }
  assert.equal(received.length, count);
});
