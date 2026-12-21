// Runs the API, trading engine and price poller together in one process group.
// Used when the whole backend is hosted as a single service (e.g. one Render web service).
// If any service exits, the others are stopped and this script exits non-zero so the host restarts it.
const { spawn } = require("child_process");
const path = require("path");

const root = path.resolve(__dirname, "..");
const services = [
  { name: "api", dir: "apps/api-service" },
  { name: "engine", dir: "apps/engine-service" },
  { name: "poller", dir: "apps/price-poller-service" },
];

const children = [];
let shuttingDown = false;

function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill("SIGTERM");
  }
  setTimeout(() => process.exit(code), 3000).unref();
}

for (const svc of services) {
  const child = spawn(process.execPath, ["dist/index.js"], {
    cwd: path.join(root, svc.dir),
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  });

  const prefix = (stream, out) => {
    let buffer = "";
    stream.on("data", (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) out.write(`[${svc.name}] ${line}\n`);
    });
  };
  prefix(child.stdout, process.stdout);
  prefix(child.stderr, process.stderr);

  child.on("exit", (code, signal) => {
    console.error(`[${svc.name}] exited (code ${code}, signal ${signal})`);
    shutdown(code || 1);
  });
  children.push(child);
}

process.on("SIGTERM", () => shutdown(0));
process.on("SIGINT", () => shutdown(0));
