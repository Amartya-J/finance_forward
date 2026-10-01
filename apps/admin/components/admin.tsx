"use client";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  useId,
} from "react";
import SvgIcon from "./icon";
import CourseEditor from "./course-editor";
import ContentAnalytics from "./content-analytics";
import { validateValues, validateUpload } from "@/lib/admin-contract";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  cities,
  collections,
  dateLabel,
  sections,
  seed,
  type Row,
  type Section,
  type Store,
} from "@/lib/data";
const KEY = "finance-forward-admin-demo-v1";
const symbols = ["overview", "book", "calendar", "people", "shield", "send"];
const descriptions: Record<Section, string> = {
  Overview:
    "Small steps. Stronger communities. See the difference you’re making.",
  "Content library":
    "Practical knowledge. Lasting confidence. Manage your learning resources.",
  Workshops: "Bring people together, one meaningful conversation at a time.",
  People: "Meet the community moving forward with you.",
  Moderation: "Keep our community a welcoming place to learn and grow.",
  Notifications: "The right encouragement, at the right moment.",
};
const fields: Record<string, string[]> = {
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
  videos: ["title", "topic", "description", "video_url", "published"],
  brochures: ["title", "topic", "description", "city", "pdf_url", "published"],
  courses: [
    "title",
    "topic",
    "description",
    "is_ambassador_training",
    "published",
  ],
  newsletters: ["title", "body", "published_at", "published"],
  workshops: ["title", "city", "date", "location", "description", "published"],
  profiles: ["name", "role", "city"],
  notifications: ["title", "body", "city"],
};
let auth: SupabaseClient | undefined;
function client() {
  if (!auth) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
      key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key)
      throw new Error(
        "Live mode needs Supabase configuration. Demo mode is ready to explore.",
      );
    auth = createClient(url, key);
  }
  return auth;
}
function Icon({ index }: { index: number }) {
  return (
    <span aria-hidden="true" className="nav-icon">
      <SvgIcon name={symbols[index]} />
    </span>
  );
}
function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          className="icon-btn"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <SvgIcon name="close" size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function Admin() {
  const [data, setData] = useState<Store>(seed),
    [ready, setReady] = useState(false),
    [live, setLive] = useState(false),
    [section, setSection] = useState<Section>("Overview"),
    [query, setQuery] = useState(""),
    [city, setCity] = useState("All cities"),
    [tab, setTab] = useState("videos"),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [menu, setMenu] = useState(false),
    [login, setLogin] = useState(false),
    [period, setPeriod] = useState("6 months");
  const [editor, setEditor] = useState<{ table: string; row?: Row } | null>(
      null,
    ),
    [confirm, setConfirm] = useState<{ table: string; row: Row } | null>(null),
    [attendees, setAttendees] = useState<Row | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Object.keys(seed)
            .filter(
              (k) =>
                ![
                  "content_events",
                  "resources",
                  "success_stories",
                  "forum_comments",
                ].includes(k),
            )
            .every((k) => Array.isArray(parsed[k]))
        )
          setData({ ...seed, ...parsed });
      }
    } catch {
      setError(
        "Saved demo data could not be loaded. Using the starter dataset.",
      );
    }
    setReady(true);
    const hash = decodeURIComponent(location.hash.slice(1));
    if (sections.includes(hash as Section)) setSection(hash as Section);
  }, []);
  useEffect(() => {
    if (ready && !live)
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {
        setError(
          "Browser storage is unavailable. Changes will last for this session only.",
        );
      }
  }, [data, ready, live]);
  function navigate(s: Section) {
    setSection(s);
    setQuery("");
    setCity("All cities");
    setMenu(false);
    history.replaceState(null, "", `#${encodeURIComponent(s)}`);
  }
  async function api(method = "GET", body?: unknown) {
    const {
      data: { session },
    } = await client().auth.getSession();
    if (!session) {
      exitLive();
      throw new Error("Sign in with an administrator account to continue.");
    }
    const res = await fetch("/api/admin", {
      method,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await res.json();
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) exitLive();
      throw new Error(result.error || "Unable to complete this operation.");
    }
    return result;
  }
  function exitLive() {
    setLive(false);
    setData(seed);
    setEditor(null);
    setConfirm(null);
    setAttendees(null);
    setLogin(true);
  }
  useEffect(() => {
    if (!live) return;
    let active = true;
    const refresh = () => {
      void api()
        .then((result) => {
          if (active) setData(result.data);
        })
        .catch((e) => {
          if (active) setError((e as Error).message);
        });
    };
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(refresh, 60000);
    const {
      data: { subscription },
    } = client().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && active) {
        exitLive();
        setError("Your live session ended. Sign in again.");
      }
    });
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
      subscription.unsubscribe();
    };
  }, [live]);
  async function upload(file: File, form: HTMLFormElement, table: string) {
    setBusy(true);
    setError("");
    try {
      validateUpload({ bucket: table, type: file.type, size: file.size });
      if (!live)
        throw new Error(
          "File uploads require a live workspace. You can use an HTTPS URL in demo mode.",
        );
      const target = await api("POST", {
        action: "upload",
        bucket: table,
        type: file.type,
        size: file.size,
      });
      const { error } = await client()
        .storage.from(target.bucket)
        .upload(target.path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      const field = form.elements.namedItem(
        table === "videos" ? "video_url" : "pdf_url",
      ) as HTMLInputElement;
      field.value = target.url;
      setNotice("File uploaded. Save this content record to publish its link.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function act(
    table: string,
    row: Row | undefined,
    values: Record<string, unknown>,
    remove = false,
  ) {
    setBusy(true);
    setError("");
    try {
      if (live) {
        const result = await api("POST", {
          table,
          id: row?.id,
          values,
          action: remove ? "delete" : "save",
        });
        const next = await api();
        setData(next.data);
        setNotice(result.message || "Live changes saved.");
      } else {
        const id = row?.id || crypto.randomUUID();
        setData((prev) => ({
          ...prev,
          [table]: remove
            ? prev[table].filter((r) => r.id !== id)
            : row
              ? prev[table].map((r) =>
                  r.id === id ? ({ ...r, ...values } as Row) : r,
                )
              : [
                  {
                    id,
                    ...values,
                    created_at: new Date().toISOString(),
                  } as Row,
                  ...(prev[table] || []),
                ],
        }));
        setNotice(
          table === "notifications"
            ? "Demo notification saved. No messages were sent."
            : "Demo changes saved in this browser.",
        );
      }
      setEditor(null);
      setConfirm(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const { error } = await client().auth.signInWithPassword({
        email: String(f.get("email")),
        password: String(f.get("password")),
      });
      if (error) throw error;
      const result = await api();
      setLive(true);
      setData(result.data);
      setLogin(false);
      setNotice(
        "Connected to live data. Every operation is checked for admin access.",
      );
    } catch (e) {
      await auth?.auth.signOut();
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function demo() {
    setLive(false);
    setEditor(null);
    setConfirm(null);
    setAttendees(null);
    await auth?.auth.signOut();
    setLogin(false);
    try {
      setData(JSON.parse(localStorage.getItem(KEY) || "null") || seed);
    } catch {
      setData(seed);
    }
    setNotice("Back in demo mode. All changes stay in this browser.");
  }
  const table =
    section === "Content library"
      ? tab
      : section === "Moderation"
        ? tab === "forum_comments"
          ? "forum_comments"
          : "forum_posts"
        : collections[section];
  const rows = (data[table] || []).filter(
    (r) =>
      (city === "All cities" || r.city === city) &&
      Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const completed = (data.course_progress || []).filter(
    (r) => r.completed_at,
  ).length;
  const registrations = data.registrations || [];
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editor || busy) return;
    try {
      const form = new FormData(e.currentTarget);
      const values: Record<string, unknown> = {};
      for (const name of fields[editor.table]) {
        if (["published", "is_ambassador_training"].includes(name)) {
          values[name] = form.get(name) === "on";
          continue;
        }
        let v: unknown = String(form.get(name) || "").trim();
        if ((name === "date" || name === "published_at") && v)
          v = new Date(String(v)).toISOString();
        if (name === "published_at" && !v) v = null;
        values[name] = v;
      }
      if (editor.table === "courses") {
        values.lessons = JSON.parse(String(form.get("lessons")));
        values.quiz = JSON.parse(String(form.get("quiz")));
      }
      validateValues(editor.table, values);
      void act(editor.table, editor.row, values);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="app-shell">
      <aside className={menu ? "sidebar open" : "sidebar"}>
        <a
          href="#Overview"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            navigate("Overview");
          }}
        >
          <span className="brand-mark">
            f
            <span>
              <SvgIcon name="external" size={16} />
            </span>
          </span>
          <span>
            finance<span className="brand-second">forward.</span>
          </span>
        </a>
        <div className="workspace">
          <span className="workspace-icon">FF</span>
          <div>
            Community workspace<small>Administrator</small>
          </div>
          <span>
            <SvgIcon name="down" size={16} />
          </span>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {sections.map((s, i) => (
            <button
              key={s}
              aria-current={section === s ? "page" : undefined}
              className={section === s ? "nav-item active" : "nav-item"}
              onClick={() => navigate(s)}
            >
              <Icon index={i} />
              {s}
              {s === "Moderation" && (
                <span className="count">
                  {
                    (data.forum_posts || []).filter(
                      (p) => p.flagged && !p.hidden,
                    ).length
                  }
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="mission">
            <span>GROWING TOGETHER</span>
            <p>
              A brighter financial
              <br />
              future starts with us.
            </p>
            <div className="leaf">
              <SvgIcon name="leaf" size={65} />
            </div>
          </div>
          <a className="privacy-link" href="/privacy">
            <SvgIcon name="shield" size={16} /> Privacy & trust{" "}
            <span>
              <SvgIcon name="external" size={16} />
            </span>
          </a>
          <div className="account">
            <span className="avatar">{live ? "AD" : "DM"}</span>
            <div>
              {live ? "Administrator" : "Demo workspace"}
              <small>
                {live ? "Authenticated session" : "Explore with sample data"}
              </small>
            </div>
          </div>
        </div>
      </aside>
      {menu && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu icon-btn"
            onClick={() => setMenu(!menu)}
            aria-label="Open navigation"
          >
            <SvgIcon name="menu" />
          </button>
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{section}</strong>
          </div>
          <div className="top-actions">
            <span className={live ? "mode live" : "mode"}>
              <i />
              {live ? "Live workspace" : "Demo mode"}
            </span>
            <button
              className="icon-btn notification-bell"
              onClick={() => navigate("Notifications")}
              aria-label="Open notifications"
            >
              <SvgIcon name="bell" />
            </button>
            <span className="avatar small">{live ? "AD" : "DM"}</span>
          </div>
        </header>
        <main>
          <div className="demo-banner">
            <span>
              <strong>
                {live ? "Connected securely" : "You’re exploring the demo."}
              </strong>{" "}
              {live
                ? "Changes affect your Supabase project."
                : "Sample data • Changes are saved only in this browser."}
            </span>
            <button onClick={() => (live ? void demo() : setLogin(true))}>
              {live ? "Return to demo" : "Connect live workspace"}{" "}
              <span>
                <SvgIcon name="external" size={16} />
              </span>
            </button>
          </div>
          {error && (
            <div className="alert error" role="alert">
              {error}
              <button aria-label="Dismiss error" onClick={() => setError("")}>
                <SvgIcon name="close" size={18} />
              </button>
            </div>
          )}
          {notice && (
            <div className="alert" role="status">
              {notice}
              <button
                aria-label="Dismiss notification"
                onClick={() => setNotice("")}
              >
                <SvgIcon name="close" size={18} />
              </button>
            </div>
          )}
          <div
            className={
              section === "Overview"
                ? "page-heading overview-heading"
                : "page-heading"
            }
          >
            <div>
              <span className="page-eyebrow">
                {section === "Overview"
                  ? "COMMUNITY AT A GLANCE"
                  : "FINANCE FORWARD / WORKSPACE"}
              </span>
              <h1>
                {section === "Overview"
                  ? "Making progress, together."
                  : section}
              </h1>
              <p>{descriptions[section]}</p>
            </div>
            {section === "Overview" ? (
              <button
                className="primary"
                onClick={() => setEditor({ table: "workshops" })}
              >
                + Create workshop
              </button>
            ) : ["Workshops", "Content library", "Notifications"].includes(
                section,
              ) ? (
              <button className="primary" onClick={() => setEditor({ table })}>
                +{" "}
                {section === "Notifications"
                  ? "Compose notification"
                  : section === "Workshops"
                    ? "Create workshop"
                    : "Add content"}
              </button>
            ) : null}
          </div>
          {section === "Overview" ? (
            <>
              <div className="overview-intro" aria-label="Workspace focus">
                <span className="overview-intro-icon">
                  <SvgIcon name="leaf" size={22} />
                </span>
                <div>
                  <strong>Every small step adds up.</strong>
                  <span>
                    Track learning, participation, and the people your work
                    reaches.
                  </span>
                </div>
                <button onClick={() => navigate("People")}>
                  View people <SvgIcon name="arrow" size={16} />
                </button>
              </div>
              <div className="stats">
                {[
                  [
                    "Community members",
                    String(data.profiles?.length || 0),
                    "People building confidence",
                    "people",
                  ],
                  [
                    "Workshop registrations",
                    String(registrations.length),
                    "Opportunities to grow",
                    "calendar",
                  ],
                  [
                    "Courses completed",
                    String(completed),
                    "Confidence through learning",
                    "leaf",
                  ],
                  [
                    "Learning resources",
                    String(
                      ["videos", "brochures", "courses", "newsletters"].reduce(
                        (s, k) => s + (data[k]?.length || 0),
                        0,
                      ),
                    ),
                    "Knowledge that opens doors",
                    "book",
                  ],
                ].map(([label, value, caption, icon]) => (
                  <article className="stat" key={label}>
                    <div>
                      {label}
                      <span>
                        <SvgIcon name={icon} />
                      </span>
                    </div>
                    <strong>{value}</strong>
                    <small>
                      <span className="green-dot" />
                      {caption}
                    </small>
                  </article>
                ))}
              </div>
              <div className="dashboard-grid">
                <section className="card chart-card">
                  <div className="card-heading">
                    <div>
                      <h2>Workshop participation</h2>
                      <p>
                        {live
                          ? "Registrations by month"
                          : "Illustrative trend • demo data"}
                      </p>
                    </div>
                    <select
                      aria-label="Chart period"
                      value={period}
                      onChange={(e) => setPeriod(e.target.value)}
                    >
                      <option>6 months</option>
                      <option>3 months</option>
                    </select>
                  </div>
                  <div className="chart-summary">
                    <strong>{registrations.length}</strong>
                    <span>total registrations</span>
                  </div>
                  <ParticipationChart
                    registrations={registrations}
                    live={live}
                    period={period}
                  />
                </section>
                <section className="card city-card">
                  <div className="card-heading">
                    <div>
                      <h2>Rooted in community</h2>
                      <p>Members across our cities</p>
                    </div>
                    <span>
                      <SvgIcon name="external" size={16} />
                    </span>
                  </div>
                  <div
                    className="donut"
                    style={{
                      background: `conic-gradient(#284e3f 0 ${Math.round(((data.profiles || []).filter((r) => r.role === "mom").length / Math.max(1, (data.profiles || []).length)) * 100)}%, #b7c7a5 0 100%)`,
                    }}
                  >
                    <div>
                      <strong>{data.profiles?.length || 0}</strong>
                      <small>members</small>
                    </div>
                  </div>
                  <div className="city-bars">
                    {cities
                      .filter((c) =>
                        (data.profiles || []).some((p) => p.city === c),
                      )
                      .map((c) => (
                        <div key={c}>
                          <span>
                            <i />
                            {c}
                          </span>
                          <strong>
                            {data.profiles.filter((p) => p.city === c).length}
                          </strong>
                        </div>
                      ))}
                  </div>
                  <button
                    className="text-button"
                    onClick={() => navigate("People")}
                  >
                    Meet the community{" "}
                    <span>
                      <SvgIcon name="arrow" size={16} />
                    </span>
                  </button>
                </section>
              </div>
              <ContentAnalytics data={data} live={live} />
              <section className="card">
                <div className="card-heading">
                  <div>
                    <h2>On the calendar</h2>
                    <p>Make room for the next meaningful moment.</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => navigate("Workshops")}
                  >
                    All workshops <SvgIcon name="arrow" size={16} />
                  </button>
                </div>
                <div className="workshop-grid">
                  {(data.workshops || []).slice(0, 3).map((w, i) => (
                    <article className="workshop-preview" key={w.id}>
                      <div className={`workshop-art art-${i}`}>
                        <span>
                          <SvgIcon
                            name={["leaf", "home", "chart"][i]}
                            size={70}
                          />
                        </span>
                        <small>{String(w.city)}</small>
                      </div>
                      <div className="preview-body">
                        <small>{dateLabel(w.date)} · Free RSVP</small>
                        <h3>{String(w.title)}</h3>
                        <p>{String(w.location)}</p>
                        <button
                          className="text-button"
                          onClick={() => setAttendees(w)}
                        >
                          {
                            registrations.filter((r) => r.workshop_id === w.id)
                              .length
                          }{" "}
                          registered{" "}
                          <span>
                            <SvgIcon name="external" size={16} />
                          </span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                {!data.workshops?.length && <Empty />}
              </section>
              <footer>
                Progress looks different for everyone. We’re here for every
                step.<span>Finance Forward © 2026</span>
              </footer>
            </>
          ) : (
            <>
              {section === "Content library" && (
                <ContentAnalytics data={data} live={live} />
              )}
              <section className="card management">
                {section === "Content library" && (
                  <div className="tabs">
                    {[
                      "videos",
                      "brochures",
                      "courses",
                      "newsletters",
                      "resources",
                      "success_stories",
                    ].map((t) => (
                      <button
                        key={t}
                        className={tab === t ? "selected" : ""}
                        onClick={() => {
                          setTab(t);
                          setQuery("");
                        }}
                      >
                        {t.replaceAll("_", " ")}
                      </button>
                    ))}
                  </div>
                )}
                {section === "Moderation" && (
                  <div className="tabs">
                    {["forum_posts", "forum_comments"].map((kind) => (
                      <button
                        key={kind}
                        className={table === kind ? "selected" : ""}
                        onClick={() => setTab(kind)}
                      >
                        {kind === "forum_posts" ? "Posts" : "Replies"}
                      </button>
                    ))}
                  </div>
                )}
                <div className="toolbar">
                  <label className="search">
                    <span>
                      <SvgIcon name="search" />
                    </span>
                    <input
                      aria-label={`Search ${section}`}
                      placeholder={`Search ${section.toLowerCase()}…`}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  {["Workshops", "People"].includes(section) && (
                    <select
                      aria-label="Filter city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    >
                      {["All cities", ...cities].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  )}
                  <span className="results">{rows.length} records</span>
                </div>
                {section === "Notifications" && (
                  <div className="info-strip">
                    {live
                      ? "Messages are sent to the selected audience through the configured push service."
                      : "Demo notifications are saved locally. No push messages are sent."}
                  </div>
                )}
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>
                          {section === "People" ? "Community member" : "Title"}
                        </th>
                        <th>
                          {section === "People"
                            ? "Role"
                            : section === "Workshops"
                              ? "City & date"
                              : "Details"}
                        </th>
                        <th>
                          {section === "People"
                            ? "City"
                            : section === "Moderation"
                              ? "Status"
                              : "Status / audience"}
                        </th>
                        <th>
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <div className="row-title">
                              {section === "People" && (
                                <span className="avatar">
                                  {String(r.name || "?")
                                    .split(" ")
                                    .map((s) => s[0])
                                    .slice(0, 2)
                                    .join("")}
                                </span>
                              )}
                              <div>
                                <strong>
                                  {String(
                                    r.title ||
                                      r.name ||
                                      (table === "forum_comments"
                                        ? "Community reply"
                                        : "Untitled"),
                                  )}
                                </strong>
                                <small>
                                  {String(r.description || r.body || "").slice(
                                    0,
                                    100,
                                  )}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>
                            {section === "People" ? (
                              <span className="badge">
                                {r.role === "mom" ? "Member" : String(r.role)}
                              </span>
                            ) : section === "Workshops" ? (
                              <>
                                {String(r.city)}
                                <small>{dateLabel(r.date)}</small>
                              </>
                            ) : (
                              String(r.topic || r.type || "Community")
                            )}
                          </td>
                          <td>
                            {section === "People" ? (
                              String(r.city || "—")
                            ) : section === "Moderation" ? (
                              <span
                                className={`badge ${r.flagged ? "amber" : ""}`}
                              >
                                {r.hidden
                                  ? "Hidden"
                                  : r.flagged
                                    ? "Needs review"
                                    : "Visible"}
                              </span>
                            ) : section === "Notifications" ? (
                              String(r.city || "Individual recipient")
                            ) : (
                              <span className="badge">
                                {r.published ? "Published" : "Draft"}
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="row-actions">
                              {section === "Workshops" && (
                                <button
                                  onClick={() => setAttendees(r)}
                                  aria-label={`View registrations for ${r.title}`}
                                >
                                  Attendees
                                </button>
                              )}
                              {fields[table] &&
                                section !== "Notifications" &&
                                !(
                                  table === "profiles" && r.role === "admin"
                                ) && (
                                  <button
                                    onClick={() => setEditor({ table, row: r })}
                                  >
                                    Edit
                                  </button>
                                )}
                              {section === "Moderation" && (
                                <>
                                  <button
                                    disabled={busy}
                                    onClick={() =>
                                      void act(table, r, {
                                        flagged: !r.flagged,
                                      })
                                    }
                                  >
                                    {r.flagged ? "Clear flag" : "Flag"}
                                  </button>
                                  <button
                                    disabled={busy}
                                    onClick={() =>
                                      void act(table, r, { hidden: !r.hidden })
                                    }
                                  >
                                    {r.hidden ? "Restore" : "Hide"}
                                  </button>
                                </>
                              )}
                              {["Workshops", "Content library"].includes(
                                section,
                              ) && (
                                <button
                                  className="danger"
                                  aria-label={`Delete ${r.title || r.name}`}
                                  onClick={() => setConfirm({ table, row: r })}
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!rows.length && <Empty />}
              </section>
              {section === "People" && (
                <p className="footnote">
                  Members use the “mom” role in the database. Admin accounts
                  must be provisioned securely; this screen supports member and
                  ambassador roles.
                </p>
              )}
            </>
          )}
        </main>
      </div>
      {login && (
        <Modal
          title="Connect your live workspace"
          onClose={() => setLogin(false)}
        >
          <p className="modal-copy">
            Sign in with a Supabase account whose profile has the admin role.
            Your demo workspace stays separate.
          </p>
          <form onSubmit={signIn}>
            <label>
              Email
              <input
                required
                type="email"
                name="email"
                autoComplete="username"
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                name="password"
                autoComplete="current-password"
              />
            </label>
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              <button type="button" onClick={() => setLogin(false)}>
                Keep exploring
              </button>
              <button className="primary" disabled={busy}>
                {busy ? "Verifying…" : "Sign in securely"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {editor && (
        <Modal
          title={`${editor.row ? "Edit" : editor.table === "notifications" ? "Compose" : "Create"} ${editor.table === "profiles" ? "member" : editor.table.replace(/s$/, "")}`}
          onClose={() => !busy && setEditor(null)}
        >
          <form onSubmit={save}>
            <fieldset className="editor-fields" disabled={busy}>
              <div className="form-grid">
                {fields[editor.table].map((name) => (
                  <label
                    key={name}
                    className={
                      ["description", "body", "title"].includes(name)
                        ? "wide"
                        : ""
                    }
                  >
                    {name.replaceAll("_", " ")}
                    {["published", "is_ambassador_training"].includes(name) ? (
                      <input
                        type="checkbox"
                        name={name}
                        aria-label={name.replaceAll("_", " ")}
                        defaultChecked={Boolean(editor.row?.[name])}
                      />
                    ) : name === "city" || name === "role" ? (
                      <select
                        name={name}
                        aria-label={name.replaceAll("_", " ")}
                        defaultValue={String(
                          editor.row?.[name] ||
                            (name === "role"
                              ? "mom"
                              : editor.table === "notifications"
                                ? "All cities"
                                : cities[0]),
                        )}
                      >
                        {(name === "role"
                          ? [
                              "mom",
                              "ambassador",
                              ...(editor.row?.role === "admin"
                                ? ["admin"]
                                : []),
                            ]
                          : editor.table === "notifications"
                            ? ["All cities", ...cities]
                            : cities
                        ).map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    ) : ["description", "body"].includes(name) ? (
                      <textarea
                        name={name}
                        aria-label={name.replaceAll("_", " ")}
                        required={name === "body"}
                        maxLength={name === "body" ? 20000 : 5000}
                        rows={4}
                        defaultValue={String(editor.row?.[name] || "")}
                      />
                    ) : (
                      <input
                        name={name}
                        aria-label={name.replaceAll("_", " ")}
                        required={
                          ![
                            "published_at",
                            "description",
                            "phone",
                            "address",
                          ].includes(name)
                        }
                        type={
                          ["date", "published_at"].includes(name)
                            ? "datetime-local"
                            : name.endsWith("_url")
                              ? "url"
                              : "text"
                        }
                        maxLength={500}
                        defaultValue={
                          ["date", "published_at"].includes(name) &&
                          editor.row?.[name]
                            ? localDate(String(editor.row[name]))
                            : String(editor.row?.[name] ?? "")
                        }
                      />
                    )}
                  </label>
                ))}
              </div>
              {editor.table === "courses" && <CourseEditor row={editor.row} />}
              {["videos", "brochures"].includes(editor.table) && (
                <label>
                  Upload{" "}
                  {editor.table === "videos"
                    ? "video (MP4/WebM, up to 100 MB)"
                    : "brochure (PDF, up to 20 MB)"}
                  <input
                    type="file"
                    disabled={busy || !live}
                    accept={
                      editor.table === "videos"
                        ? "video/mp4,video/webm"
                        : "application/pdf"
                    }
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0],
                        form = e.currentTarget.form;
                      if (file && form) void upload(file, form, editor.table);
                      e.currentTarget.value = "";
                    }}
                  />
                  <small>
                    {live
                      ? "The uploaded URL fills the link above. Save changes to attach it."
                      : "Connect a live workspace to upload files."}
                  </small>
                </label>
              )}
              {editor.table === "notifications" && (
                <p className="footnote">
                  {live
                    ? "Submitting sends to real recipients in this audience."
                    : "Demo only: no real notifications will be sent."}
                </p>
              )}
            </fieldset>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              <button
                type="button"
                onClick={() => setEditor(null)}
                disabled={busy}
              >
                Cancel
              </button>
              <button className="primary" disabled={busy}>
                {busy
                  ? "Saving…"
                  : editor.table === "notifications"
                    ? live
                      ? "Send notification"
                      : "Save demo notification"
                    : "Save changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {confirm && (
        <Modal
          title="Delete this record?"
          onClose={() => !busy && setConfirm(null)}
        >
          <p className="modal-copy">
            “{String(confirm.row.title || confirm.row.name)}” will be deleted
            {live ? " from the live workspace" : " from this demo"}. Workshops
            with registrations cannot be deleted.
          </p>
          {error && <p className="form-error">{error}</p>}
          <div className="dialog-actions">
            <button onClick={() => setConfirm(null)} disabled={busy}>
              Cancel
            </button>
            <button
              className="danger-button"
              disabled={busy}
              onClick={() => {
                if (
                  confirm.table === "workshops" &&
                  registrations.some((r) => r.workshop_id === confirm.row.id)
                ) {
                  setError(
                    "This workshop has registrations. Unpublish it instead.",
                  );
                  return;
                }
                void act(confirm.table, confirm.row, {}, true);
              }}
            >
              {busy ? "Deleting…" : "Delete record"}
            </button>
          </div>
        </Modal>
      )}
      {attendees && (
        <Modal
          title="Workshop registrations"
          onClose={() => setAttendees(null)}
        >
          <p className="modal-copy">
            {String(attendees.title)} · {dateLabel(attendees.date)}
          </p>
          {registrations
            .filter((r) => r.workshop_id === attendees.id)
            .map((r) => (
              <div className="attendee" key={r.id}>
                <span>
                  {String(
                    data.profiles.find((p) => p.id === r.user_id)?.name ||
                      "Member",
                  )}
                </span>
                <span className="badge">{String(r.status || "Confirmed")}</span>
              </div>
            ))}
          {!registrations.some((r) => r.workshop_id === attendees.id) && (
            <Empty />
          )}
        </Modal>
      )}
    </div>
  );
}
function Empty() {
  return (
    <div className="empty">
      <span>
        <SvgIcon name="leaf" size={40} />
      </span>
      <h3>A little room to grow.</h3>
      <p>No matching records yet. Try another search or add something new.</p>
    </div>
  );
}
function localDate(value: string) {
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function ParticipationChart({
  registrations,
  live,
  period,
}: {
  registrations: Row[];
  live: boolean;
  period: string;
}) {
  const n = period === "3 months" ? 3 : 6;
  const now = new Date();
  const months = Array.from(
    { length: n },
    (_, i) => new Date(now.getFullYear(), now.getMonth() - n + 1 + i, 1),
  );
  const values = months.map((m, i) =>
    live
      ? registrations.filter((d) => {
          const date = new Date(String(d.created_at));
          return (
            date.getMonth() === m.getMonth() &&
            date.getFullYear() === m.getFullYear()
          );
        }).length
      : [12, 18, 15, 25, 32, 41].slice(6 - n)[i],
  );
  const max = Math.max(1, ...values) * 1.2;
  const points = values
    .map((v, i) => `${50 + i * (550 / (n - 1))},${180 - (v / max) * 150}`)
    .join(" ");
  return (
    <div className="chart">
      <svg
        viewBox="0 0 650 230"
        role="img"
        aria-label={`${live ? "Recorded" : "Illustrative demo"} monthly registrations: ${months.map((m, i) => m.toLocaleString("en", { month: "short" }) + " " + values[i]).join(", ")}`}
      >
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8fad8b" stopOpacity=".35" />
            <stop offset="100%" stopColor="#8fad8b" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <line
              x1="50"
              x2="600"
              y1={30 + i * 50}
              y2={30 + i * 50}
              stroke="#e7e9df"
              strokeDasharray="4 5"
            />
            <text x="0" y={34 + i * 50} fontSize="13" fill="#59664e">
              {Math.round((max * (3 - i)) / 3)}
            </text>
          </g>
        ))}
        <polygon points={`50,180 ${points} 600,180`} fill="url(#fill)" />
        <polyline
          points={points}
          fill="none"
          stroke="#426d52"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {values.map((v, i) => (
          <g key={i}>
            <circle
              cx={50 + (i * 550) / (n - 1)}
              cy={180 - (v / max) * 150}
              r="4"
              fill="#426d52"
            >
              <title>{v}</title>
            </circle>
            <text
              x={50 + (i * 550) / (n - 1)}
              y="213"
              textAnchor="middle"
              fontSize="13"
              fill="#59664e"
            >
              {months[i].toLocaleString("en", { month: "short" })}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
