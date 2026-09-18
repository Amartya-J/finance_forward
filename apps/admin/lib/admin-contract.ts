/** Matches supabase courses JSON and the mobile learning contract. */
export type Lesson = {
  id: string;
  title: string;
  body: string;
  [key: string]: unknown;
};
export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  [key: string]: unknown;
};
export const editableFields: Record<string, readonly string[]> = {
  resources: [
    "name",
    "category",
    "city",
    "address",
    "phone",
    "description",
    "published",
  ],
  success_stories: ["title", "body", "published"],
  forum_comments: ["flagged", "hidden"],
  videos: ["title", "topic", "description", "video_url", "published"],
  brochures: ["title", "topic", "description", "city", "pdf_url", "published"],
  courses: [
    "title",
    "topic",
    "description",
    "lessons",
    "quiz",
    "is_ambassador_training",
    "published",
  ],
  newsletters: ["title", "body", "published_at", "published"],
  workshops: ["title", "city", "date", "location", "description", "published"],
  profiles: ["name", "role", "city"],
  forum_posts: ["flagged", "hidden"],
  notifications: ["title", "body", "city"],
};
export class InputError extends Error {}
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const nonempty = (v: unknown, max: number) =>
  typeof v === "string" && !!v.trim() && v.length <= max;
export function validateValues(
  table: string,
  input: unknown,
): Record<string, unknown> {
  if (!object(input) || !editableFields[table] || !Object.keys(input).length)
    throw new InputError("Invalid collection or empty changes.");
  for (const [key, value] of Object.entries(input)) {
    if (!editableFields[table].includes(key))
      throw new InputError(`Field ${key} cannot be changed.`);
    if (
      ["published", "flagged", "hidden", "is_ambassador_training"].includes(key)
    ) {
      if (typeof value !== "boolean")
        throw new InputError(`${key} must be true or false.`);
    } else if (key === "lessons") {
      if (
        !Array.isArray(value) ||
        value.length > 100 ||
        value.some(
          (l) =>
            !object(l) ||
            !nonempty(l.id, 100) ||
            !nonempty(l.title, 200) ||
            !nonempty(l.body, 20000),
        ) ||
        new Set(value.map((l) => l.id)).size !== value.length
      )
        throw new InputError(
          "Lessons need unique IDs, titles, and body text (maximum 100).",
        );
    } else if (key === "quiz") {
      if (
        !Array.isArray(value) ||
        value.length > 100 ||
        value.some(
          (q) =>
            !object(q) ||
            !nonempty(q.question, 1000) ||
            !Array.isArray(q.options) ||
            q.options.length < 2 ||
            q.options.length > 10 ||
            q.options.some((o: unknown) => !nonempty(o, 1000)) ||
            !Number.isInteger(q.answerIndex) ||
            Number(q.answerIndex) < 0 ||
            Number(q.answerIndex) >= q.options.length,
        )
      )
        throw new InputError(
          "Each quiz question needs 2–10 options and a valid correct answer.",
        );
    } else if (key === "role") {
      if (!["mom", "ambassador", "admin"].includes(String(value)))
        throw new InputError("Invalid role.");
    } else if (key === "published_at" && value === null) continue;
    else if (
      typeof value !== "string" ||
      value.length >
        (key === "body"
          ? table === "notifications"
            ? 2000
            : 20000
          : key === "description"
            ? 5000
            : 500)
    )
      throw new InputError(`Invalid ${key}.`);
    else if (
      ["title", "name", "topic", "body", "location", "city"].includes(key) &&
      !value.trim()
    )
      throw new InputError(`${key} is required.`);
    else if (table === "notifications" && key === "title" && value.length > 120)
      throw new InputError(
        "Notification title must be at most 120 characters.",
      );
    else if (key.endsWith("_url")) {
      try {
        if (new URL(value).protocol !== "https:") throw new Error();
      } catch {
        throw new InputError("Content URLs must use HTTPS.");
      }
    } else if (
      ["date", "published_at"].includes(key) &&
      !Number.isFinite(Date.parse(value))
    )
      throw new InputError("Invalid date.");
  }
  if (
    table === "courses" &&
    input.published === true &&
    Array.isArray(input.lessons) &&
    input.lessons.length === 0
  )
    throw new InputError("Add at least one lesson before publishing a course.");
  return input;
}
export function validateUpload(input: unknown) {
  if (!object(input)) throw new InputError("Invalid upload.");
  const { bucket, type, size } = input;
  const extension =
    type === "application/pdf"
      ? "pdf"
      : type === "video/mp4"
        ? "mp4"
        : type === "video/webm"
          ? "webm"
          : null;
  if (
    !extension ||
    (bucket !== "brochures" && bucket !== "videos") ||
    (bucket === "brochures") !== (extension === "pdf") ||
    typeof size !== "number" ||
    !Number.isInteger(size) ||
    size <= 0 ||
    size > (bucket === "videos" ? 104857600 : 20971520)
  )
    throw new InputError(
      "Choose a PDF up to 20 MB or MP4/WebM video up to 100 MB.",
    );
  return { bucket, extension };
}
