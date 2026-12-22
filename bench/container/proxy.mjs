// The only thing a review container can reach. It forwards Claude's messages endpoint, adds the
// plan's token on the way, and refuses everything else. The code under review belongs to strangers,
// so the token stays here: a container that held it could send it to someone else's API account.

import { createServer, request as requestHttp } from "node:http";
import { request as requestHttps } from "node:https";

const {
  CLAUDE_CODE_OAUTH_TOKEN: token,
  PORT = "3128",
  UPSTREAM = "https://api.anthropic.com",
} = process.env;
const FORWARDED = /^\/v1\/messages(?:\/count_tokens)?(?:\?|$)/;

const upstream = new URL(UPSTREAM);
const send = upstream.protocol === "http:" ? requestHttp : requestHttps;

const server = createServer((request, response) => {
  if (request.method !== "POST" || !FORWARDED.test(request.url)) {
    console.log(`refused ${request.method} ${request.url}`);
    response.writeHead(403).end();
    return;
  }
  const headers = {
    ...request.headers,
    host: upstream.host,
    authorization: `Bearer ${token}`,
  };
  delete headers["x-api-key"];
  const forwarded = send(
    new URL(request.url, upstream),
    { method: "POST", headers },
    (answer) => {
      response.writeHead(answer.statusCode, answer.headers);
      answer.pipe(response);
      answer.on("error", () => response.destroy());
    },
  );
  forwarded.on("error", (error) => {
    console.log(`failed: ${error.message}`);
    if (response.headersSent) response.destroy();
    else response.writeHead(502).end();
  });
  response.on("close", () => forwarded.destroy());
  request.pipe(forwarded);
});

server.listen(Number(PORT), () =>
  console.log(`listening on port ${server.address().port}`),
);
