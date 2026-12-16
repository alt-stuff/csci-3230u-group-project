import { spawn } from "node:child_process";

const apps = [
  { name: "backend ", dir: "paper-critic-backend", color: "\x1b[35m" },
  { name: "frontend", dir: "paper-critic", color: "\x1b[36m" },
];
const reset = "\x1b[0m";

const children = apps.map(({ name, dir, color }) => {
  const child = spawn("npm run dev", {
    cwd: new URL(`./${dir}/`, import.meta.url),
    shell: true, // so "npm" resolves on Windows too
    env: { ...process.env, FORCE_COLOR: "1" },
  });

  const prefix = `${color}[${name}]${reset} `;
  for (const stream of [child.stdout, child.stderr]) {
    let buffer = "";
    stream.on("data", (chunk) => {
      buffer += chunk;
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) process.stdout.write(prefix + line + "\n");
    });
  }

  child.on("exit", (code) => {
    console.log(`${prefix}exited with code ${code}`);
    shutdown(code ?? 0);
  });
  return child;
});

let stopping = false;
function shutdown(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (child.exitCode === null) child.kill();
  setTimeout(() => process.exit(code), 500);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
