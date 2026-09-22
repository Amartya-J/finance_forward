function releaseProblems(env) {
  const problems = [];
  if (env.EXPO_PUBLIC_PASSWORD_RECOVERY_ENABLED !== "true")
    problems.push(
      "Configure recovery email delivery and set EXPO_PUBLIC_PASSWORD_RECOVERY_ENABLED=true.",
    );
  const uuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuid.test(env.EXPO_PUBLIC_EAS_PROJECT_ID || ""))
    problems.push("Link an Expo project and set EXPO_PUBLIC_EAS_PROJECT_ID.");
  for (const name of [
    "EXPO_PUBLIC_SUPABASE_URL",
    "EXPO_PUBLIC_PRIVACY_URL",
    "EXPO_PUBLIC_SUPPORT_URL",
  ]) {
    try {
      const url = new URL(env[name]);
      if (
        url.protocol !== "https:" ||
        /^(localhost|127\.|0\.|\[::1\]|.*\.local$)/i.test(url.hostname) ||
        /example\.(com|org|net)$/.test(url.hostname)
      )
        throw new Error();
    } catch {
      problems.push(`${name} must be a public HTTPS URL.`);
    }
  }
  const key = env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!key)
    problems.push(
      "Set EXPO_PUBLIC_SUPABASE_ANON_KEY to the public client key.",
    );
  if (/^(sb_secret_|sbp_)/.test(key))
    problems.push(
      "A private credential must never be used as a public client key.",
    );
  if (key.split(".").length === 3) {
    try {
      if (
        JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString())
          .role !== "anon"
      )
        problems.push("The client JWT must have the anon role.");
    } catch {
      problems.push("The client JWT is malformed.");
    }
  }
  if (env.EXPO_PUBLIC_APP_MODE !== "production")
    problems.push(
      "Set EXPO_PUBLIC_APP_MODE=production to disable sample-data entry points.",
    );
  if (env.EXPO_PUBLIC_GOOGLE_AUTH_ENABLED === "true")
    problems.push(
      "Keep Google login disabled for this iOS release until an App Review-compliant equivalent login option is implemented.",
    );
  return problems;
}
module.exports = { releaseProblems };
