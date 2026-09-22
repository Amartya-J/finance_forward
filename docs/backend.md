# Finance Forward backend

Finance Forward is completely free. There is no payment provider, checkout, donation ledger, payment status, or payment secret configuration. All workshops use free registration.

The hosted backend is now provisioned. See [live backend status](live-backend.md) for the project, completed integration checks, local configuration, and remaining email/OAuth setup.

## Local setup and deployment

Install the Supabase CLI and Docker to run the full local stack, then run from the repository root:

```sh
supabase start
supabase db reset
supabase functions serve --env-file supabase/.env.local
node supabase/tests/rls.mjs
```

The standalone SQL harness requires the root development dependency `@electric-sql/pglite`. It creates in-memory Postgres with minimal Supabase auth/storage stubs, applies all five real migrations and seed, and exercises real Postgres grants, RLS, and RPCs. It omits only `create extension pgcrypto` because PGlite already provides `gen_random_uuid`. It does not substitute for testing GoTrue, PostgREST, real object storage, Edge runtime, email, OAuth, or Expo delivery.

For hosted deployment:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase secrets set ALLOWED_ORIGINS=https://YOUR_ADMIN_HOST
supabase functions deploy delete-account
supabase functions deploy admin-push
```

Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to hosted functions. For local functions provide those in the ignored local environment file. `EXPO_ACCESS_TOKEN` is optional unless enhanced Expo push security is enabled. Public apps use the project URL and publishable/anon key. Never expose the service-role key in mobile or browser bundles. All deployed functions retain gateway JWT verification and independently verify the bearer token through `auth.getUser()`; admin-push then queries the live profile role. If using asymmetric JWT signing, verify gateway compatibility in your project before launch; handler authentication is mandatory regardless of gateway settings.

Set the Auth site URL, allowed web/mobile redirects, email confirmation, SMTP, password policy and Google OAuth provider in the Supabase dashboard. The local callback is `financeforward://auth/callback`; coordinate production deep links with the mobile configuration. CORS origins are a comma-separated exact allowlist, defaulting to `http://localhost:3000`; native clients with no Origin are supported.

Seed contains six demonstration workshops, two courses, badge definitions, a newsletter, and unpublished resource/media placeholders. Do not present demo venues or unverified resource details as real services. `db reset` seeds locally; production seed import is a deliberate separate step. Upload real media and replace placeholders before publishing content.

## Identity and permissions

`profiles.id` references `auth.users.id`. Signup always creates role `mom`, even if user metadata requests `admin`. Either `requested_role: 'ambassador'` or legacy `role: 'ambassador'` metadata records a request only. The user may edit `requested_role` but never the actual role. Profile column grants and a role-change trigger provide independent protection. Roles must always be read from live `profiles`, not user-editable metadata.

Bootstrap the first admin using trusted SQL in the dashboard after creating that person's Auth account:

```sql
update public.profiles set role='admin' where id='VERIFIED_AUTH_USER_UUID';
```

Subsequent admins can call `set_user_role({target_user, new_role})` with an authenticated admin session. Alternatively the admin server may use service-role writes after independently verifying the requesting user and live admin role on every request. Service-role credentials bypass RLS; middleware alone is insufficient protection for a server action.

Private budgets, debts, savings goals, bill reminders, and course progress belong to their user. Admin RLS policies permit administration where grants allow it; server-only administrative operations use the gated service client. Public readers see only published learning content, workshops, resources and stories, plus badge definitions. All tables have RLS. Users can submit unpublished stories but cannot publish their own submissions. Lesson progress is self-reported; quiz scores and completion timestamps are written only by the secure completion RPC or trusted service role. The RPC awards course badges and certifies ambassador training only for current ambassadors/admins. It never promotes a role. These are learning acknowledgments, not independently verified qualifications; published course JSON includes quiz answer keys. Migration 3 clears earlier self-reported scores/completion timestamps so existing progress must be regraded. Existing trusted certifications and badge awards remain.

Forum members write their own posts/comments and likes. Hidden content is restricted; moderation uses the staff RPC. Staff attendee access intentionally exposes only name, user ID, registration ID and check-in timestamp through an RPC, not full private profiles. Ambassadors currently have staff permissions across all workshops and forum categories; workshop-specific assignments are not implemented.

## Client contracts

All tables use UUID `id` and `created_at`; names and constraints are in `supabase/migrations/202609160001_schema.sql`. Monetary values in personal budgeting tools are decimal dollars, not cents. A budget `month` is the first calendar day of that month.

- `workshops`: `title`, `city`, `date` (timestamptz), `location`, `address`, `latitude`, `longitude`, `description`, `published`. No fee or currency.
- `registrations`: `user_id`, `workshop_id`, `status: 'confirmed'`, `checked_in_at`, `checked_in_by`. Unique `(user_id, workshop_id)`.
- `courses`: `title`, `description`, `topic`, `lessons` JSON array such as `[{"id":"income","title":"Income","body":"..."}]`, `quiz` such as `[{"question":"...","options":["A","B"],"answerIndex":0}]`, `is_ambassador_training`, `published`.
- `course_progress`: `user_id`, `course_id`, `completed_lessons` integer array, `quiz_score` 0–100, `completed_at`. Unique user/course. Lesson indices are zero-based and must be unique, non-null and in range. Authenticated inserts may include only `user_id` (defaults to caller), `course_id`, and `completed_lessons`; updates may include only `completed_lessons`. Direct deletion, score/timestamp writes, ownership transfers, and course reassignment are denied, including for authenticated admins. Completed lesson arrays cannot change. The course must be published.
- `ambassador_certifications`: `user_id`, `module_id` referencing a course, `completed_at`. Unique user/module.
- `notifications`: `user_id`, `title`, `body`, `read`, `type`. Clients can update only their own `read` column.
- `profiles`: `name`, `role`, `requested_role`, `city`, `kids_count`, `goals` text array, `avatar_url`, `push_token`, `notification_preferences` default `{"push":true}`, `language: 'en' | 'es'`.

RPC calls (with authenticated Supabase client):

```ts
await supabase.rpc("register_free_workshop", { workshop_id });
await supabase.rpc("workshop_attendees", { target_workshop: workshop_id });
await supabase.rpc("check_in_registration", { registration_id });
await supabase.rpc("moderate_forum", {
  target_id,
  is_comment: false,
  hide: true,
});
await supabase.rpc("set_user_role", { target_user, new_role: "ambassador" });
await supabase
  .from("course_progress")
  .insert({ course_id, completed_lessons: [0, 1] });
// For an existing row, update completed_lessons only, filtered by its id.
await supabase.rpc("complete_course", {
  target_course: course_id,
  answers: [0],
});
await supabase.from("registrations").delete().eq("id", registration_id);
await supabase.rpc("record_content_event", {
  content_type: "video",
  content_id,
});
await supabase.rpc("record_content_event", {
  content_type: "brochure",
  content_id,
});
await supabase.rpc("report_forum", { target_id, is_comment: false });
```

RSVP returns the registration row, requires a published future workshop, and is duplicate-safe using a unique constraint. Direct client registration inserts/updates are denied. Attendee RPC returns `registration_id`, `user_id`, `name`, `checked_in_at`; check-in and moderation require ambassador/admin. Users may DELETE only their own registration, including checked-in registrations; cancellation removes the row and re-registration follows the usual future/published rules. Staff cannot cancel another user’s registration through authenticated client DELETE. There are no seat caps, waiting lists, or automatic workshop reminder jobs.

### Completion and automatic badges

`complete_course(target_course uuid, answers integer[])` returns the caller's `course_progress` row. Save lesson progress first. Courses need at least one lesson, and stored progress must contain every zero-based lesson index. Both `lessons` and `quiz` must be JSON arrays. Every quiz item requires an `options` array of at least two choices and a numeric integer `answerIndex` within that array. Only canonical `answerIndex` is accepted. Submit exactly one valid zero-based option index per question; nulls, out-of-range indices, malformed content, missing progress, and unpublished courses raise errors.

A first unsuccessful attempt saves `quiz_score` as the integer percentage rounded down, with `completed_at` null. All answers must be correct to complete; an empty quiz completes with `answers: []` and score 100 once all lessons are saved. Valid retries preserve an already-earned score and completion timestamp. The function returns a row on incorrect answers, so clients must check `completed_at`, not just absence of an RPC error. Invalid requests do not modify progress.

Successful completion awards `Course completer`, and budgeting-topic completion also awards `Budget beginner`. Creating any valid budget entry awards `Budget beginner`. Inserting or updating a savings goal whose `current_amount >= target_amount` awards `Savings starter`. Awards are unique per user/badge and persist if the underlying budget/goal is later reduced or deleted. Migration 3 backfills budget and reached-savings badges for existing data. These milestones reflect users' own financial entries, not verified balances.

A completed course with `is_ambassador_training` creates a unique `ambassador_certifications` row only if the caller is currently an ambassador or admin. Ordinary members can complete the course and earn its badge without certification. A newly approved staff member can call completion again to earn the certification. Demotion does not delete historical certifications.

### Content analytics and forum reports

`record_content_event(content_type text, content_id uuid)` accepts only singular `video` or `brochure`, requires authentication and published existing content, and returns `true` for a new event or `false` for a duplicate. The server assigns the user, timestamp, and UTC `event_date`; uniqueness is per user/type/content/day. `content_events` exposes `id`, `user_id`, `content_type`, `content_id`, `event_date`, and `created_at` through admin-only SELECT. Members and ambassadors see no rows; all authenticated direct writes are denied. Account deletion cascades to these events. Historical events survive content deletion (the polymorphic content ID has no foreign key).

Clients record video opens and brochure link opens. These counts represent unique daily engagement, not verified playback completion or successful file downloads. The RPC does not fetch or deliver media.

`report_forum(target_id uuid, is_comment boolean)` returns void and sets only `flagged=true` on a visible target. Reporting a comment also requires its parent post to be visible. Missing or hidden targets, null target-kind flags, and unauthenticated requests fail. Repeated reports are idempotent; reports do not hide content or notify users. Staff read flagged posts/comments using their existing table access and resolve them with `moderate_forum`. There is no separate report ledger, reporter identity exposed to moderators, or automatic notification job.

## Verification

`node supabase/tests/rls.mjs` passes against all five migrations and seed in PGlite. Coverage includes role escalation, owner isolation, free RSVP and own cancellation, narrow progress grants, invalid/missing lessons, malformed quiz keys/options, partial and correct grading, retry idempotency, staff-only certifications, milestone awards, unpublished analytics rejection, per-user/day deduplication, admin-only analytics reads, report visibility, anonymous RPC denial, and account-deletion cascades. A live Supabase stack and Edge functions have not been run by this harness; the release checks below remain required.

## Edge functions

`delete-account`: POST `{ "confirm": "DELETE" }` with the user's bearer token. Deletes avatars under that user's UUID prefix first, then deletes the Auth user. Cascades remove their profile, personal tools, registrations, community submissions, progress, awards and notifications. Check-in attribution and admin push audit author references become null. No caller-supplied user ID is accepted. Storage deletion and Auth deletion cannot be atomic: a storage failure aborts account deletion for retry, and an Auth failure may leave the account with already-deleted avatars. Export requirements, backup retention and external Expo token handling must be covered by the published privacy policy. Only registered avatar objects are automatically purged; public staff-uploaded content is retained.

`admin-push`: POST `{ "title": "...", "body": "...", "city": "Austin" }` with an admin user's bearer token; omit city for all users. Creates inbox notifications for all matches, then sends pushes only for users with `notification_preferences.push === true` and a valid-looking Expo token. Returns `notificationsCreated`, `pushAttempted`, `failedBatches`, `auditSaved`. Requests exceeding 1,000 matching profiles are rejected before sending; sends use batches of 100 tokens. Ticket responses are saved in `push_dispatches` for admin inspection.

Push delivery is best effort. `failedBatches: 0` means successful HTTP responses, not receipt on a device; individual Expo ticket errors remain in audit results. Receipt polling, dead-token cleanup, durable queues, rate limiting and idempotent campaign retries are not implemented. Retrying a request may create duplicate notifications and pushes. Add a queued campaign worker before large or high-reliability broadcasts. A single profile token means the most recently registered device receives pushes.

## Storage and operational limits

Public buckets `videos` (100 MiB MP4/WebM), `brochures` (20 MiB PDF), and `avatars` (5 MiB JPEG/PNG/WebP) have public read access. Admins upload learning media; each user may write avatars only as `<auth-uuid>/<filename>`, with no nested directories. Public bucket URLs are public even when a related content row is unpublished: do not upload sensitive drafts. Use private buckets and signed URLs if private media becomes necessary.

Production release still requires a live Supabase migration run, Auth/OAuth testing, native signup/login/deletion tests, actual Storage MIME/size checks, and Expo device delivery/receipt verification. Set quotas, abuse controls, monitoring, backup retention, and a recovery process. SQL tests do not test concurrency across separate database connections; the database uniqueness constraints enforce duplicate registration safety.

Implementation references: [Supabase function authentication](https://supabase.com/docs/guides/functions/auth), [verified getUser calls](https://supabase.com/docs/reference/javascript/auth-getuser), and [function configuration](https://supabase.com/docs/guides/functions/function-configuration).

## iOS community safeguards

Migration 5 adds private `community_blocks` rows. Restrictive read policies hide blocked authors in posts and replies. Members can insert and delete only their own block records. New and edited member content is hidden and flagged for staff review before publication; the existing moderation RPC or gated admin dashboard approves it. Staff-authored content bypasses this queue. The participant UI includes reply reports, author blocking, and Settings unblock controls. Operators must staff the moderation queue and publish a support contact before release.

Password recovery uses the code in `supabase/templates/recovery.html` and `verifyOtp(type: recovery)` followed by `updateUser`. The live template could not be applied until custom SMTP is configured. Keep `EXPO_PUBLIC_PASSWORD_RECOVERY_ENABLED=false` until actual email delivery and the code flow are verified; production builds require it enabled.
