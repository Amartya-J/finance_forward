import { createClient } from "npm:@supabase/supabase-js@2.57.4";
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export function env(key: string): string { const value = Deno.env.get(key); if (!value) throw new Error(`Missing ${key}`); return value; }
export const db = () => createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
export async function authenticate(req: Request) {
 const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
 if (!token) throw new HttpError(401, "Authentication required");
 const client = db(); const { data, error } = await client.auth.getUser(token);
 if (error || !data.user) throw new HttpError(401, "Invalid session");
 return { client, user: data.user };
}
export function uuid(value: unknown): value is string { return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
export function serve(handler: (req: Request) => Promise<unknown>) {
 Deno.serve(async (req) => {
 const origin = req.headers.get("origin");
 const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "http://localhost:3000").split(",");
 const headers: Record<string,string> = { "Content-Type":"application/json", "Vary":"Origin", "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods":"POST, OPTIONS" };
 if (origin && allowed.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
 if (origin && !allowed.includes(origin)) return new Response(JSON.stringify({error:"Origin denied"}), {status:403,headers});
 if(req.method === "OPTIONS") return new Response(null,{status:204,headers});
 try {
 if(req.method !== "POST") throw new HttpError(405,"POST required");
 const result = await handler(req); return new Response(JSON.stringify(result),{headers});
 } catch(error) {
 const status = error instanceof HttpError ? error.status : 500;
 if(status===500) console.error("Request failed", error instanceof Error ? error.name : "UnknownError");
 return new Response(JSON.stringify({error:status===500?"Service temporarily unavailable":(error as Error).message}),{status,headers});
 }
 });
}
export async function body(req: Request) { const text = await req.text(); if(text.length > 16384) throw new HttpError(413,"Request too large"); try {const result=JSON.parse(text); if(!result || Array.isArray(result) || typeof result!=="object") throw new Error(); return result;}catch {throw new HttpError(400,"Invalid JSON object");} }
