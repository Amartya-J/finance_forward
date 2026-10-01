import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import {
  InputError,
  validateUpload,
  validateValues,
} from "@/lib/admin-contract";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const reads: Record<string, string> = {
  content_events: "id,user_id,content_type,content_id,event_date,created_at",
  resources: "*",
  success_stories: "*",
  forum_comments: "*",
  videos: "*",
  brochures: "*",
  courses: "*",
  newsletters: "*",
  workshops: "*",
  profiles: "id,name,role,requested_role,city,created_at",
  forum_posts: "*",
  notifications: "id,title,body,city,recipient_count,created_at",
  course_progress:
    "id,user_id,course_id,completed_lessons,quiz_score,completed_at,created_at",
  registrations: "id,user_id,workshop_id,status,checked_in_at,created_at",
};
async function authorize(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token)
    throw new HttpError(401, "Sign in with an administrator account.");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !secret)
    throw new HttpError(503, "Live workspace is not configured.");
  const userClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const {
    data: { user },
    error,
  } = await userClient.auth.getUser(token);
  if (error || !user)
    throw new HttpError(401, "Your session has expired. Sign in again.");
  const { data: profile, error: roleError } = await userClient
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (roleError || profile?.role !== "admin")
    throw new HttpError(403, "Administrator access is required.");
  return {
    db: createClient(url, secret, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
    userClient,
    user,
  };
}
function failure(error: unknown) {
  if (error instanceof HttpError)
    return json({ error: error.message }, error.status);
  if (error instanceof InputError || error instanceof SyntaxError)
    return json({ error: error.message }, 400);
  const code = (error as { code?: string })?.code;
  if (code === "23503")
    return json(
      { error: "This record is still referenced. Unpublish it instead." },
      409,
    );
  return json(
    { error: "The operation could not be completed. Please try again." },
    500,
  );
}
async function allRows(db: SupabaseClient, table: string, columns: string) {
  const rows: unknown[] = [];
  for (let start = 0; ; start += 1000) {
    const { data, error } = await db
      .from(table)
      .select(columns)
      .order("id")
      .range(start, start + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}
export async function GET(req: Request) {
  try {
    const { db } = await authorize(req);
    const entries = await Promise.all(
      Object.entries(reads).map(async ([name, columns]) => [
        name,
        await allRows(
          db,
          name === "notifications" ? "push_dispatches" : name,
          columns,
        ),
      ]),
    );
    return json({ data: Object.fromEntries(entries) });
  } catch (error) {
    return failure(error);
  }
}
export async function POST(req: Request) {
  try {
    const { db, userClient, user } = await authorize(req);
    const raw = await req.text();
    if (raw.length > 1_000_000)
      throw new HttpError(413, "Request is too large.");
    const input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input))
      throw new InputError("Invalid request.");
    if (input.action === "upload") {
      const { bucket, extension } = validateUpload(input);
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
      // Direct authenticated upload keeps storage RLS effective at upload time,
      // including when an administrator role is revoked after this request.
      return json({
        bucket,
        path,
        url: db.storage.from(bucket).getPublicUrl(path).data.publicUrl,
      });
    }
    const { table, id, action } = input;
    if (typeof table !== "string" || !["save", "delete"].includes(action))
      throw new InputError("Invalid action.");
    if (
      id !== undefined &&
      (typeof id !== "string" ||
        !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))
    )
      throw new InputError("Invalid record ID.");
    const content = [
      "videos",
      "brochures",
      "courses",
      "newsletters",
      "workshops",
      "resources",
      "success_stories",
    ];
    if (action === "delete") {
      if (!id || !content.includes(table))
        throw new InputError("This record cannot be deleted here.");
      const { data, error } = await db
        .from(table)
        .delete()
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new HttpError(404, "Record not found.");
      return json({ message: "Record deleted." });
    }
    const values = validateValues(table, input.values);
    if (table === "notifications") {
      if (
        id ||
        typeof values.title !== "string" ||
        typeof values.body !== "string"
      )
        throw new InputError(
          "Provide a title and message for a new notification.",
        );
      const { data, error } = await userClient.functions.invoke("admin-push", {
        body: {
          title: values.title,
          body: values.body,
          ...(values.city && values.city !== "All cities"
            ? { city: values.city }
            : {}),
        },
      });
      if (error)
        throw new HttpError(
          502,
          "Notification service failed. Check dispatch history before retrying to avoid duplicate messages.",
        );
      return json({
        message: `Created ${data.notificationsCreated} inbox notifications; attempted ${data.pushAttempted} push deliveries.${data.failedBatches ? " Some push batches failed." : ""}${data.auditSaved === false ? " Dispatch history could not be saved." : ""}`,
      });
    }
    if (
      !content.includes(table) &&
      !["profiles", "forum_posts", "forum_comments"].includes(table)
    )
      throw new InputError("Unknown collection.");
    if (["profiles", "forum_posts", "forum_comments"].includes(table) && !id)
      throw new InputError("An existing record is required.");
    if (table === "profiles") {
      const { data: target, error } = await db
        .from("profiles")
        .select("role")
        .eq("id", id)
        .single();
      if (error || !target) throw new HttpError(404, "Member not found.");
      if (target.role === "admin" || values.role === "admin")
        throw new HttpError(
          403,
          "Admin accounts must be managed through secure provisioning.",
        );
    }
    if (!id) {
      const required: Record<string, string[]> = {
        resources: ["name", "category", "city"],
        success_stories: ["title", "body"],
        videos: ["title", "topic", "video_url"],
        brochures: ["title", "topic", "pdf_url"],
        courses: ["title"],
        newsletters: ["title", "body"],
        workshops: ["title", "city", "date", "location"],
      };
      if (required[table].some((k) => !values[k]))
        throw new InputError("Required content fields are missing.");
    }
    if (table === "courses" && id) {
      const { data: existing, error } = await db
        .from("courses")
        .select("published,lessons")
        .eq("id", id)
        .single();
      if (error) throw error;
      validateValues("courses", { ...existing, ...values });
    }
    const query = id
      ? db.from(table).update(values).eq("id", id)
      : db.from(table).insert(values);
    // A concurrent promotion must never be overwritten by this editor.
    const guarded = table === "profiles" ? query.neq("role", "admin") : query;
    const { data, error } = await guarded.select("id").maybeSingle();
    if (error) throw error;
    if (!data)
      throw new HttpError(404, "Record no longer exists or cannot be edited.");
    return json({ message: "Live changes saved." });
  } catch (error) {
    return failure(error);
  }
}
