// Run Vite (:5173) and the Worker API (:8787) together for local Google login + sync.
import { spawn } from "node:child_process";

const children = [];

function run(name, args) {
  const child = spawn("npm", ["run", name, ...args], {
    stdio: "inherit",
    shell: true,
    env: process.env,
  });
  children.push(child);
  child.on("exit", (code, signal) => {
    if (signal) return;
    for (const other of children) {
      if (other !== child && !other.killed) other.kill("SIGTERM");
    }
    process.exit(code ?? 1);
  });
}

function shutDown() {
  for (const child of children) {
    if (!child.killed) child.kill("SIGTERM");
  }
}

process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);

console.log("Local app: http://127.0.0.1:5173/  (API: http://127.0.0.1:8787/)");
run("dev:api", []);
run("dev", []);
