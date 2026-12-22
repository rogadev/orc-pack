import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const BENCH = fileURLToPath(new URL("..", import.meta.url));
const IMAGE = "orc-bench";
const INNER = "orc-bench-inner";
const OUTER = "orc-bench-outer";
const PROXY = "orc-bench-proxy";
const SUBNET = "10.231.77.0/24";
const PROXY_IP = "10.231.77.2";

// Claude Code's own API host. A session signed in with CLAUDE_CODE_OAUTH_TOKEN needs no other.
const ALLOWED_HOSTS = ["api.anthropic.com"];

const LOCKED_DOWN = [
  "--cap-drop",
  "all",
  "--security-opt",
  "no-new-privileges",
  "--pids-limit",
  "2048",
];

function podman(args, { quiet = false, okToFail = false } = {}) {
  const { status, stdout, stderr, error } = spawnSync("podman", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", quiet || okToFail ? "pipe" : "inherit"],
  });
  if (error) throw error;
  if (status !== 0 && !okToFail)
    throw new Error(
      `podman ${args[0]} failed${stderr ? `: ${stderr.trim()}` : ""}`,
    );
  return { ok: status === 0, stdout };
}

const running = new Set();

/** Builds the image, and starts the proxy between the closed network and the internet. */
export function startContainers() {
  podman(["build", "--quiet", "--tag", IMAGE, BENCH]);
  stopContainers();
  // The inner network has no DNS and no route out: the proxy's address is all it can reach.
  podman(
    [
      "network",
      "create",
      "--internal",
      "--disable-dns",
      "--subnet",
      SUBNET,
      INNER,
    ],
    { quiet: true },
  );
  podman(["network", "create", OUTER], { quiet: true });
  podman([
    ...["run", "--detach", "--rm", "--name", PROXY, ...LOCKED_DOWN],
    ...["--network", OUTER, "--network", `${INNER}:ip=${PROXY_IP}`],
    ...["--env", `ALLOWED_HOSTS=${ALLOWED_HOSTS.join(",")}`],
    ...[IMAGE, "node", "/bench/container/proxy.mjs"],
  ]);
}

export function stopContainers() {
  for (const name of [...running, PROXY])
    podman(["rm", "--force", "--time", "0", name], { okToFail: true });
  for (const network of [INNER, OUTER])
    podman(["network", "rm", "--force", network], { okToFail: true });
}

/** Fetches a pull request's commits into a volume, once. The volume holds source code only. */
export function fetchRepo(entry, key) {
  const volume = `orc-bench-${key}`;
  if (podman(["volume", "exists", volume], { okToFail: true }).ok)
    return volume;
  podman(["volume", "create", "--label", "orc-bench=repo", volume], {
    quiet: true,
  });
  try {
    podman([
      ...["run", "--rm", "--user", "root", "--volume", `${volume}:/src`],
      ...[IMAGE, "sh", "/bench/container/fetch.sh"],
      ...[entry.nwo, String(entry.pr_number), entry.base, entry.head],
    ]);
  } catch (error) {
    podman(["volume", "rm", "--force", volume], { okToFail: true });
    throw error;
  }
  return volume;
}

/** Runs one review and resolves with the container's exit code. */
export function runReview({
  name,
  volume,
  pack,
  pr,
  out,
  entry,
  token,
  timeoutMinutes,
  env = {},
}) {
  const proxy = `http://${PROXY_IP}:3128`;
  const settings = {
    BENCH_BASE: entry.base,
    BENCH_HEAD: entry.head,
    HTTPS_PROXY: proxy,
    HTTP_PROXY: proxy,
    ...env,
  };
  const args = [
    ...[
      "run",
      "--rm",
      "--name",
      name,
      "--network",
      INNER,
      ...LOCKED_DOWN,
      "--memory",
      "8g",
    ],
    ...["--timeout", String(timeoutMinutes * 60)],
    ...["--volume", `${volume}:/src:ro`, "--volume", `${pack}:/pack:ro`],
    ...["--volume", `${pr}:/pr:ro`, "--volume", `${out}:/out`],
    ...Object.entries(settings).flatMap(([key, value]) => [
      "--env",
      `${key}=${value}`,
    ]),
    // By name only, so the token is never on a command line.
    ...["--env", "CLAUDE_CODE_OAUTH_TOKEN", IMAGE],
  ];
  running.add(name);
  return new Promise((resolve, reject) => {
    const child = spawn("podman", args, {
      env: { ...process.env, CLAUDE_CODE_OAUTH_TOKEN: token },
      stdio: ["ignore", "inherit", "inherit"],
    });
    child.on("error", reject);
    child.on("close", (code) => {
      running.delete(name);
      resolve(code);
    });
  });
}
