import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateValues,
  validateUpload,
} from "../apps/admin/lib/admin-contract.ts";
test("CMS rejects unknown fields and unsafe media links", () => {
  assert.throws(() => validateValues("profiles", { push_token: "secret" }));
  assert.throws(() =>
    validateValues("videos", { video_url: "javascript:alert(1)" }),
  );
  assert.throws(() =>
    validateValues("videos", { video_url: "http://insecure.example/video" }),
  );
  assert.throws(() => validateValues("workshops", { fee: 20 }));
});
test("quiz answers are in bounds and lesson identities unique", () => {
  assert.throws(() =>
    validateValues("courses", {
      quiz: [{ question: "q", options: ["a", "b"], answerIndex: 2 }],
    }),
  );
  assert.throws(() =>
    validateValues("courses", {
      lessons: [
        { id: "a", title: "a", body: "a" },
        { id: "a", title: "b", body: "b" },
      ],
    }),
  );
  assert.throws(() =>
    validateValues("courses", { published: true, lessons: [] }),
  );
  assert.doesNotThrow(() =>
    validateValues("courses", {
      published: true,
      lessons: [{ id: "a", title: "Lesson", body: "Text" }],
      quiz: [],
    }),
  );
});
test("uploads enforce media type and size at the server boundary", () => {
  assert.throws(() =>
    validateUpload({ bucket: "videos", type: "text/html", size: 100 }),
  );
  assert.throws(() =>
    validateUpload({ bucket: "brochures", type: "video/mp4", size: 100 }),
  );
  assert.throws(() =>
    validateUpload({
      bucket: "brochures",
      type: "application/pdf",
      size: 21 * 1024 * 1024,
    }),
  );
  assert.deepEqual(
    validateUpload({ bucket: "brochures", type: "application/pdf", size: 100 }),
    { bucket: "brochures", extension: "pdf" },
  );
});
