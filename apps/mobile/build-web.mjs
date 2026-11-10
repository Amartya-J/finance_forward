import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";

const cwd = import.meta.dirname;
const result = spawnSync("npx", ["expo", "export", "--platform", "web", "--output-dir", "dist"], {
  cwd,
  stdio: "inherit",
  env: { ...process.env, EXPO_NO_DOTENV: "1" },
});
if (result.status !== 0) process.exit(result.status || 1);

mkdirSync(join(cwd, "dist", "demo"), { recursive: true });
renameSync(join(cwd, "dist", "index.html"), join(cwd, "dist", "demo", "index.html"));
cpSync(join(cwd, "landing"), join(cwd, "dist"), { recursive: true });
