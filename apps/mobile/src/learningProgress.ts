export type LearningActivity = Record<string, { day: string; xp: number }>;

type Course = { id: string; lessons?: unknown[] };
type Progress = { id?: string; course_id?: string; completed_lessons?: number[]; completed_at?: string | null };

export function learningJourney(courses: Course[], progress: Progress[]) {
  let currentFound = false;
  return courses.map(course => {
    const saved = progress.find(item => item.course_id === course.id);
    const count = course.lessons?.length || 0;
    const done = new Set((saved?.completed_lessons || []).filter(index => Number.isInteger(index) && index >= 0 && index < count));
    const complete = !!saved?.completed_at;
    const next = complete ? count : Array.from({ length: count }, (_, index) => index).find(index => !done.has(index)) ?? count;
    const current = !complete && !currentFound;
    if (current) currentFound = true;
    return { courseId: course.id, count, completed: complete ? count : done.size, next, complete, current };
  });
}

export function learningWeek(activity: LearningActivity, now = new Date()) {
  const active = new Set(Object.values(activity).map(event => event.day));
  const monday = new Date(now);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + index);
    const day = localLearningDay(date);
    return { day, complete: active.has(day), today: day === localLearningDay(now) };
  });
}

export function localLearningDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function readLearningActivity(raw: string | null): LearningActivity {
  try {
    const parsed = JSON.parse(raw || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, { day: string; xp: number }] => {
      const value = entry[1] as { day?: unknown; xp?: unknown } | null;
      return !!value && typeof value.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.day) && typeof value.xp === "number" && Number.isFinite(value.xp) && value.xp > 0;
    }));
  } catch { return {}; }
}

export function learningMetrics(activity: LearningActivity, now = new Date()) {
  const days = new Set(Object.values(activity).map(event => event.day));
  const cursor = new Date(now);
  if (!days.has(localLearningDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(localLearningDay(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  const values = Object.values(activity);
  return {
    streak,
    todayXP: values.filter(event => event.day === localLearningDay(now)).reduce((sum, event) => sum + event.xp, 0),
    totalXP: values.reduce((sum, event) => sum + event.xp, 0),
  };
}
