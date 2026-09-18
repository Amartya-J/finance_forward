export type Row = { id: string; [key: string]: unknown };
export type Store = Record<string, Row[]>;
export const cities = [
  "Austin",
  "Leander",
  "Dallas",
  "Fort Worth",
  "Houston",
  "San Antonio",
];
export const sections = [
  "Overview",
  "Content library",
  "Workshops",
  "People",
  "Moderation",
  "Notifications",
] as const;
export type Section = (typeof sections)[number];
export const collections: Record<Section, string> = {
  Overview: "",
  "Content library": "videos",
  Workshops: "workshops",
  People: "profiles",
  Moderation: "forum_posts",
  Notifications: "notifications",
};
export const seed: Store = {
  content_events: [],
  resources: [],
  success_stories: [],
  forum_comments: [],
  videos: [
    {
      id: "v1",
      title: "Your first budget, made simple",
      topic: "Budgeting",
      video_url: "https://example.com/demo-video",
      description: "A practical guide to making room for what matters.",
    },
    {
      id: "v2",
      title: "Small savings. Big possibilities.",
      topic: "Saving",
      video_url: "https://example.com/demo-video",
      description: "Build a savings habit, one step at a time.",
    },
  ],
  brochures: [
    {
      id: "b1",
      title: "The everyday money guide",
      topic: "Budgeting",
      city: "Austin",
      pdf_url: "https://example.com/demo-guide.pdf",
    },
  ],
  courses: [
    {
      id: "c1",
      title: "Financial foundations",
      description:
        "Start with the essentials: spending, saving, and setting goals.",
    },
  ],
  newsletters: [
    {
      id: "n1",
      title: "A fresh start for fall",
      body: "This season, take one small step toward your next financial goal.",
      published_at: "2026-09-12T12:00:00Z",
    },
  ],
  workshops: [
    {
      id: "w1",
      title: "Build a budget that works for you",
      city: "Austin",
      date: "2026-09-24T18:00:00",
      location: "East Austin Community Center",
      description: "A welcoming, hands-on session to build your first budget.",
    },
    {
      id: "w2",
      title: "The path to your first home",
      city: "Dallas",
      date: "2026-09-26T10:00:00",
      location: "Oak Cliff Community Library",
      description: "Understand the steps toward homeownership.",
    },
    {
      id: "w3",
      title: "Small steps to smarter saving",
      city: "Houston",
      date: "2026-09-28T17:30:00",
      location: "Third Ward Resource Center",
      description: "Turn your goals into an achievable savings plan.",
    },
  ],
  profiles: [
    { id: "p1", name: "Maya Johnson", role: "mom", city: "Austin" },
    { id: "p2", name: "Elena Rodriguez", role: "ambassador", city: "Houston" },
    { id: "p3", name: "Sarah Williams", role: "mom", city: "Dallas" },
    { id: "p4", name: "Jamie Parker", role: "admin", city: "Austin" },
    { id: "p5", name: "Aisha Thompson", role: "ambassador", city: "Leander" },
  ],
  forum_posts: [
    {
      id: "f1",
      title: "A little win this week",
      body: "I finally started my emergency fund. Every small step counts!",
      flagged: false,
    },
    {
      id: "f2",
      title: "Investment opportunity — guaranteed returns",
      body: "Flagged by the community for potentially misleading financial claims.",
      flagged: true,
    },
  ],
  notifications: [
    {
      id: "nt1",
      title: "Your next chapter starts here",
      body: "Our fall workshops are open. Find a session in your city.",
      type: "announcement",
      created_at: "2026-09-14T12:00:00Z",
      city: "All cities",
    },
  ],
  course_progress: [
    {
      id: "cp1",
      user_id: "p1",
      course_id: "c1",
      completed_at: "2026-09-10T12:00:00Z",
    },
    { id: "cp2", user_id: "p2", course_id: "c1", completed_at: null },
  ],
  registrations: [
    { id: "r1", workshop_id: "w1", user_id: "p1" },
    { id: "r2", workshop_id: "w1", user_id: "p2" },
    { id: "r3", workshop_id: "w2", user_id: "p3" },
  ],
};
export const money = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v);
export const dateLabel = (v: unknown) => {
  const d = new Date(String(v));
  return Number.isNaN(d.getTime())
    ? "Not scheduled"
    : d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};
