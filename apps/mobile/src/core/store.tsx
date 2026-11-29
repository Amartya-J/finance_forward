import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import {
  Data,
  Language,
  Profile,
  Row,
  Table,
  seed,
  tables,
  uid,
} from "./domain";
import { cancelReminder, disableNotifications, supabase } from "./services";
import { forumExamples } from "../features/community/forumExamples";
const LANGUAGE_KEY = "finance-forward-language";
const KEY = "finance-forward-demo-v1";
const empty = () =>
  Object.fromEntries(tables.map((t) => [t, []])) as unknown as Data;
function restoreData(saved?: Data): Data {
  const defaults = seed();
  const data = { ...defaults, ...saved };
  for (const table of tables) {
    if (!Array.isArray(data[table])) data[table] = defaults[table];
  }
  for (const course of defaults.courses)
    if (!data.courses.some((c) => c.id === course.id))
      data.courses = [...data.courses, course];
  if (!data.videos.length) data.videos = defaults.videos;
  if (!data.brochures.length) data.brochures = defaults.brochures;
  data.workshops = data.workshops.map(({ fee, ...workshop }) => workshop);
  const examples = forumExamples();
  for (const [table, rows] of [
    ["forum_posts", examples.posts],
    ["forum_comments", examples.replies],
    ["forum_likes", examples.likes],
  ] as const) {
    const ids = new Set(data[table].map((r) => r.id));
    data[table] = [...data[table], ...rows.filter((r) => !ids.has(r.id))];
  }
  return data;
}
interface Store {
  data: Data;
  profile: Profile | null;
  demo: boolean;
  ready: boolean;
  language: Language;
  error: string;
  setError: (s: string) => void;
  setLanguage: (l: Language) => Promise<void>;
  startDemo: (role?: "mom" | "ambassador") => Promise<void>;
  refresh: () => Promise<void>;
  save: (t: Table, row: Partial<Row>) => Promise<Row>;
  remove: (t: Table, id: string) => Promise<void>;
  updateProfile: (p: Partial<Profile>) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}
const Context = createContext<Store>(null!);
export function Provider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(empty),
    [profile, setProfile] = useState<Profile | null>(null),
    [demo, setDemo] = useState(false),
    [ready, setReady] = useState(false),
    [language, setLanguageState] = useState<Language>(
      getLocales()[0]?.languageCode === "es" ? "es" : "en",
    ),
    [error, setError] = useState("");
  const demoRef = useRef(false);
  const loadVersion = useRef(0);
  async function loadLive() {
    if (!supabase || demoRef.current) return;
    const version = ++loadVersion.current;
    const { data: auth, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!auth.user) {
      setProfile(null);
      return;
    }
    const p = await supabase
      .from("profiles")
      .select("*")
      .eq("id", auth.user.id)
      .single();
    if (p.error) throw p.error;
    const personal = [
      "budgets",
      "savings_goals",
      "debts",
      "bill_reminders",
      "course_progress",
      "registrations",
      "ambassador_certifications",
      "user_badges",
      "notifications",
      "community_blocks",
    ];
    const results = await Promise.all(
      tables.map(async (t) => {
        const rows: Row[] = [];
        for (let offset = 0; ; offset += 250) {
          let query = supabase!
            .from(t)
            .select("*")
            .order("id")
            .range(offset, offset + 249);
          if (personal.includes(t)) query = query.eq("user_id", auth.user.id);
          const r = await query;
          if (r.error) throw new Error(`${t}: ${r.error.message}`);
          rows.push(...(r.data || []));
          if (!r.data || r.data.length < 250) break;
        }
        return [t, rows] as const;
      }),
    );
    if (version !== loadVersion.current || demoRef.current) return;
    setProfile(p.data as Profile);
    setLanguageState(p.data.language === "es" ? "es" : "en");
    setData(Object.fromEntries(results) as Data);
  }
  useEffect(() => {
    (async () => {
      try {
        const preferred = await AsyncStorage.getItem(LANGUAGE_KEY);
        if (preferred === "en" || preferred === "es")
          setLanguageState(preferred);
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const s = JSON.parse(raw);
          if (s.version === 1) {
            setData(restoreData(s.data));
            if (s.active && process.env.EXPO_PUBLIC_APP_MODE !== "production")
              setLanguageState(s.language || "en");
            if (s.active && process.env.EXPO_PUBLIC_APP_MODE !== "production") {
              demoRef.current = true;
              setDemo(true);
              setProfile(s.profile);
            }
          }
        }
        if (!demoRef.current && supabase) {
          const session = await supabase.auth.getSession();
          if (session.data.session) await loadLive();
        }
      } catch (e) {
        setError(String(e));
      } finally {
        setReady(true);
      }
    })();
    const listener = supabase?.auth.onAuthStateChange((_event, session) => {
      if (!demoRef.current) {
        if (session)
          setTimeout(() => loadLive().catch((e) => setError(e.message)), 0);
        else {
          loadVersion.current++;
          setProfile(null);
          setData(empty());
        }
      }
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (ready && demo && profile)
      AsyncStorage.setItem(
        KEY,
        JSON.stringify({ version: 1, active: true, data, profile, language }),
      ).catch((e) => setError(e.message));
  }, [data, profile, language, demo, ready]);
  async function startDemo(role: "mom" | "ambassador" = "mom") {
    if (process.env.EXPO_PUBLIC_APP_MODE === "production")
      throw new Error("Demo mode is unavailable in the store build.");
    loadVersion.current++;
    const raw = await AsyncStorage.getItem(KEY);
    let saved = null;
    try {
      saved = raw ? JSON.parse(raw) : null;
    } catch {
      /* Recover a damaged local demo. */
    }
    demoRef.current = true;
    setDemo(true);
    setData(restoreData(saved?.data));
    setProfile({
      ...saved?.profile,
      id: "demo-user",
      name: saved?.profile?.name || "Maya",
      city: saved?.profile?.city || "Austin",
      kids_count: saved?.profile?.kids_count ?? 1,
      goals: saved?.profile?.goals ?? [],
      language: saved?.profile?.language || language,
      role,
    });
    setError("");
  }
  async function save(t: Table, row: Partial<Row>): Promise<Row> {
    if (!profile) throw new Error("Please sign in.");
    if (demo) {
      const id = row.id || uid();
      const saved = {
        ...row,
        id,
        user_id: profile.id,
        created_at: new Date().toISOString(),
      };
      setData((d) => ({
        ...d,
        [t]: row.id
          ? d[t].map((r) => (r.id === id ? { ...r, ...row } : r))
          : [...d[t], saved],
      }));
      return saved;
    }
    if (!supabase) throw new Error("Service unavailable.");
    const { id, ...body } = row;
    const query = id
      ? supabase.from(t).update(body).eq("id", id)
      : supabase.from(t).insert({ ...body, user_id: profile.id });
    const r = await query.select().single();
    if (r.error) throw r.error;
    await loadLive();
    return r.data as Row;
  }
  async function remove(t: Table, id: string) {
    if (t === "bill_reminders") await cancelReminder(id);
    if (demo) {
      setData((d) => ({ ...d, [t]: d[t].filter((r) => r.id !== id) }));
      return;
    }
    const r = await supabase!.from(t).delete().eq("id", id);
    if (r.error) throw r.error;
    await loadLive();
  }
  async function updateProfile(p: Partial<Profile>) {
    const { role, id, ...safe } = p;
    if (demo) {
      setProfile((old) => (old ? { ...old, ...safe } : null));
      return;
    }
    const r = await supabase!
      .from("profiles")
      .update(safe)
      .eq("id", profile!.id);
    if (r.error) throw r.error;
    await loadLive();
  }
  async function setLanguage(next: Language) {
    if (profile) await updateProfile({ language: next });
    setLanguageState(next);
    await AsyncStorage.setItem(LANGUAGE_KEY, next);
  }
  async function logout() {
    loadVersion.current++;
    await disableNotifications();
    if (demo) {
      await AsyncStorage.setItem(
        KEY,
        JSON.stringify({ version: 1, active: false, data, profile, language }),
      );
    } else {
      const r = await supabase!.auth.signOut();
      if (r.error) throw r.error;
    }
    demoRef.current = false;
    setDemo(false);
    setProfile(null);
    setData(empty());
  }
  async function clearQuizDrafts() {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) =>
      k.startsWith(`quiz:${profile?.id}:`),
    );
    if (keys.length) await AsyncStorage.multiRemove(keys);
  }
  async function deleteAccount() {
    loadVersion.current++;
    if (demo) {
      await AsyncStorage.removeItem(KEY);
      await disableNotifications();
      await clearQuizDrafts();
      demoRef.current = false;
      setDemo(false);
      setProfile(null);
      setData(empty());
    } else {
      const r = await supabase!.functions.invoke("delete-account", {
        body: { confirm: "DELETE" },
      });
      if (r.error) throw r.error;
      await disableNotifications();
      await clearQuizDrafts();
      await supabase!.auth.signOut();
      setProfile(null);
      setData(empty());
    }
  }
  return (
    <Context.Provider
      value={{
        data,
        profile,
        demo,
        ready,
        language,
        error,
        setError,
        setLanguage,
        startDemo,
        refresh: loadLive,
        save,
        remove,
        updateProfile,
        logout,
        deleteAccount,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useStore = () => useContext(Context);
