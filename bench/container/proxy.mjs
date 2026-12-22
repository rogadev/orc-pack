// The only way out of a review container. Tunnels HTTPS to the hosts in ALLOWED_HOSTS and refuses
// everything else, so the code under review can't fetch the benchmark's answers or send anything
// anywhere but Claude's API.

import { createServer } from "node:http";
import { connect } from "node:net";

const PORT = 3128;
const allowed = new Set(
  (process.env.ALLOWED_HOSTS ?? "").split(",").filter(Boolean),
);

const server = createServer((_request, response) =>
  response.writeHead(403).end(),
);

server.on("connect", (request, client, head) => {
  client.on("error", () => client.destroy());
  const [host, port] = request.url.split(":");
  if (!allowed.has(host) || port !== "443") {
    console.log(`refused ${request.url}`);
    client.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    return;
  }
  const upstream = connect(443, host, () => {
    client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
    upstream.write(head);
    upstream.pipe(client).pipe(upstream);
  });
  upstream.on("error", () => client.destroy());
  client.on("close", () => upstream.destroy());
});

server.listen(PORT, () => console.log(`allowing ${[...allowed].join(", ")}`));
