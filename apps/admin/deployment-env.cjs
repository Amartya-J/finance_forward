// Build-time validation. Report variable names only, never their values.
function deploymentProblems(env) {
  const problems = [];
  const required = env.VERCEL_ENV === "production";
  const names = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
  ];
  const configured = names.some((name) => env[name]);
  if (required || configured) {
    for (const name of names) {
      if (!env[name]?.trim())
        problems.push(`${name} is required for a live deployment.`);
    }
  }
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  if (url) {
    try {
      const parsed = new URL(url);
      if (
        parsed.protocol !== "https:" ||
        parsed.username ||
        parsed.password ||
        parsed.hostname === "localhost"
      )
        throw new Error();
    } catch {
      problems.push(
        "NEXT_PUBLIC_SUPABASE_URL must be a public HTTPS endpoint.",
      );
    }
  }
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith("NEXT_PUBLIC_") || !value) continue;
    let role;
    try {
      role = JSON.parse(
        Buffer.from(value.split(".")[1], "base64url").toString(),
      ).role;
    } catch {}
    if (
      value.startsWith("sb_secret_") ||
      role === "service_role" ||
      (env.SUPABASE_SERVICE_ROLE_KEY && value === env.SUPABASE_SERVICE_ROLE_KEY)
    ) {
      problems.push(`${name} must not contain a private Supabase credential.`);
    }
  }
  return problems;
}
module.exports = { deploymentProblems };
