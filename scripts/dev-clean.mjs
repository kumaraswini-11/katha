// Kills orphaned dev-server processes holding Katha's known ports.
// Windows ctrl-C of a turbo run often kills the shell wrapper but leaves
// grandchild Node processes alive as orphans — the next dev run then either
// crashes with EADDRINUSE (visible) or silently fails to bind while you keep
// hitting the stale orphan (invisible, worse). Run before `pnpm dev` when in
// doubt, or wire as a predev step.
import { execSync } from "node:child_process";

const PORTS = [3000, 3100, 8081];
const isWindows = process.platform === "win32";

function pidsOnWindows(port) {
  try {
    return execSync("netstat -ano", { encoding: "utf8" })
      .split("\n")
      .filter((line) => line.includes(`:${port}`) && line.includes("LISTENING"))
      .map((line) => line.trim().split(/\s+/).pop())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function pidsOnUnix(port) {
  try {
    return execSync(`lsof -ti :${port}`, { encoding: "utf8" }).split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

const killed = new Set();
for (const port of PORTS) {
  for (const pid of isWindows ? pidsOnWindows(port) : pidsOnUnix(port)) {
    if (killed.has(pid)) continue;
    try {
      execSync(isWindows ? `taskkill /PID ${pid} /F` : `kill -9 ${pid}`, { stdio: "ignore" });
      killed.add(pid);
      console.log(`killed pid ${pid} (port ${port})`);
    } catch {
      // already gone — fine
    }
  }
}
console.log(
  killed.size === 0 ? "no orphans found — ports already clean" : `cleared ${killed.size} orphan(s)`,
);
