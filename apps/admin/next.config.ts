import type { NextConfig } from "next";
import path from "node:path";
const { deploymentProblems } = require(
  path.resolve(__dirname, "deployment-env.cjs"),
);
const problems = deploymentProblems(process.env);
if (problems.length) throw new Error(problems.join("\n"));

const config: NextConfig = {
  poweredByHeader: false,
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  outputFileTracingRoot: path.resolve(__dirname, "../.."),
};
export default config;
