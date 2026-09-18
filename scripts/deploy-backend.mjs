import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { spawnSync } from "node:child_process";

let local = {};
try {
  local = parseEnv(readFileSync("supabase/.env.provisioning.local", "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const env = { ...local, ...process.env };
for (const key of [
  "SUPABASE_ACCESS_TOKEN",
  "SUPABASE_DB_PASSWORD",
  "SUPABASE_PROJECT_ID",
]) {
  if (!env[key])
    throw new Error(
      `Missing ${key}. Use an ignored local environment file or your deployment runner's secrets.`,
    );
}
const project = env.SUPABASE_PROJECT_ID;
if (!/^[a-z]{20}$/.test(project))
  throw new Error("Invalid Supabase project ID");
for (const args of [
  ["link", "--project-ref", project],
  ["db", "push"],
  [
    "functions",
    "deploy",
    "delete-account",
    "--use-api",
    "--project-ref",
    project,
  ],
  ["functions", "deploy", "admin-push", "--use-api", "--project-ref", project],
]) {
  const result = spawnSync("npx", ["--yes", "supabase@2.117.0", ...args], {
    env: { ...process.env, ...env },
    stdio: "inherit",
    shell: false,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
