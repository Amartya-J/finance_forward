import { sampleNames } from "./src/forumExamples";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
  KeyboardAvoidingView,
} from "./src/appearance";
import MorePreferences from "./src/MorePreferences";
import {
  AppearanceProvider,
  SafeAreaView,
  useAppearance,
} from "./src/appearance";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Ionicons from "./src/AppIcons";
import { Provider, useStore } from "./src/store";
import { amount, cities, money, month, payoff, Row, Table } from "./src/domain";
import {
  disableNotifications,
  enableNotifications,
  googleLogin,
  googleLoginEnabled,
  openUrl,
  remind,
  supabase,
} from "./src/services";
import ResourceMap from "./src/ResourceMap";
import { stockBook } from "./src/stockGuide";
import chapterBooks from "./src/chapterBooks.json";
import { libraryFiction } from "./src/libraryFiction";
import BudgetWorkspace, { BudgetOverview } from "./src/BudgetWorkspace";
import LearningLibrary from "./src/LearningLibrary";
import PracticeScreen from "./src/PracticeScreen";
import BottomNav from "./src/BottomNav";
import {
  Body,
  Button,
  Card,
  colors,
  Field,
  Heading,
  Pills,
  Progress,
  styles as s,
} from "./src/ui";

const welcome = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 44,
    gap: 28,
  },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 12 },
  brandMark: {
    width: 46,
    height: 46,
    backgroundColor: colors.primary,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  brandMarkText: {
    color: colors.secondary,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -3,
  },
  brandName: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  brandCaption: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginTop: 2,
  },
  language: {
    minWidth: 72,
    minHeight: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#FFFFFF",
  },
  languageText: { color: colors.primary, fontSize: 13, fontWeight: "800" },
  columns: { flexDirection: "row", gap: 38, alignItems: "flex-start" },
  stack: { flexDirection: "column", gap: 28 },
  intro: { flex: 1, width: "100%", gap: 20 },
  introWide: { paddingTop: 18 },
  headline: {
    color: colors.primary,
    fontSize: 60,
    lineHeight: 66,
    fontWeight: "800",
    letterSpacing: -2.6,
  },
  headlineSmall: { fontSize: 43, lineHeight: 49, letterSpacing: -1.9 },
  introBody: {
    color: colors.muted,
    fontSize: 17,
    lineHeight: 26,
    maxWidth: 530,
  },
  demoArea: { gap: 10, paddingTop: 6 },
  demoTitle: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  demoCopy: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 4,
  },
  textLink: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  textLinkText: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  authCard: {
    width: "100%",
    padding: 26,
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.line,
    gap: 16,
  },
  authWide: { flex: 1, width: undefined, padding: 32 },
  authTitle: {
    color: colors.primary,
    fontSize: 31,
    fontWeight: "800",
    letterSpacing: -1.2,
  },
  authDescription: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: -10,
  },
});

const sectionChrome = StyleSheet.create({
  intro: {
    backgroundColor: "#FFF9EF",
    borderLeftWidth: 8,
    borderLeftColor: "#C6358D",
    borderBottomWidth: 1,
    borderBottomColor: "#CAB7B3",
    paddingVertical: 30,
    paddingHorizontal: 25,
    gap: 12,
  },
  kicker: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  description: {
    color: "#594D54",
    fontSize: 17,
    lineHeight: 26,
    maxWidth: 620,
  },
  summary: {
    backgroundColor: "#662044",
    borderRadius: 20,
    padding: 25,
    gap: 9,
    overflow: "hidden",
  },
  summaryKicker: {
    color: "#F2D6E4",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  summaryValue: {
    color: "#FFF7EC",
    fontSize: 38,
    lineHeight: 44,
    fontWeight: "800",
    letterSpacing: -1.5,
  },
  summaryDetail: { color: "#F2D6E4", fontSize: 14, lineHeight: 21 },
  itemEyebrow: {
    color: "#8C2A61",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  eventDate: { width: 76, minHeight: 86, padding: 10, borderRadius: 9, backgroundColor: "#EED578", alignItems: "center", justifyContent: "center", gap: 2 },
  eventMonth: { color: "#4A2437", fontSize: 11, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase" },
  eventDay: { color: "#321C2C", fontSize: 35, lineHeight: 39, fontWeight: "800", letterSpacing: -1 },
  detailStrip: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: 8, backgroundColor: "#F3EBE3" },
});

const settingsStyles = StyleSheet.create({
  hero: {
    backgroundColor: colors.secondary,
    borderRadius: 6,
    padding: 24,
    gap: 18,
  },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 16 },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: colors.white, fontSize: 25, fontWeight: "800" },
  heroName: { color: colors.primary, fontSize: 28, fontWeight: "800" },
  heroMeta: { color: colors.muted, fontSize: 14, marginTop: 3 },
  status: {
    alignSelf: "flex-start",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.white,
  },
  statusText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  section: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 22,
    gap: 18,
    borderWidth: 1,
    borderColor: colors.line,
  },
  sectionTitle: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  sectionIntro: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  fieldHint: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: -11,
  },
  groupLabel: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  divider: { height: 1, backgroundColor: colors.line },
  listRow: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 8,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  rowContent: { flex: 1, gap: 3 },
  rowTitle: { color: colors.ink, fontSize: 15, fontWeight: "700" },
  rowDetail: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  dataCallout: {
    gap: 6,
  },
  dataTitle: { color: colors.primary, fontSize: 15, fontWeight: "700" },
  dataBody: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  danger: {
    borderRadius: 14,
    backgroundColor: "#FFF0EB",
    padding: 16,
    gap: 12,
  },
  dangerText: { color: "#8E3928", fontSize: 14, lineHeight: 21 },
  dangerButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#8E3928",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  dangerButtonText: { color: colors.white, fontSize: 15, fontWeight: "700" },
});

const moreStyles = StyleSheet.create({
  heading: { gap: 7, paddingVertical: 4 },
  eyebrow: { color: "#9D2D6C", fontSize: 11, fontWeight: "900", letterSpacing: 1.5 },
  title: { color: "#321C2C", fontFamily: "Georgia", fontSize: 52, lineHeight: 56, letterSpacing: -1.6 },
  intro: { color: "#66545E", fontSize: 15, lineHeight: 22, maxWidth: 570 },
  profileCard: { backgroundColor: "#4A2139", borderRadius: 16, padding: 23, gap: 19 },
  profileAvatar: { width: 62, height: 62, borderRadius: 18, backgroundColor: "#EED578", alignItems: "center", justifyContent: "center" },
  profileInitial: { color: "#4A2139", fontFamily: "Georgia", fontSize: 34, fontWeight: "700" },
  profileName: { color: "#FFF9ED", fontSize: 23, fontWeight: "800", letterSpacing: -0.5 },
  profileMeta: { color: "#EACDDD", fontSize: 13, lineHeight: 18 },
  profileArrow: { color: "#EED578", fontSize: 28, fontWeight: "700" },
  profileRule: { height: 1, backgroundColor: "#81546C" },
  profileStatus: { color: "#EED578", fontSize: 10, fontWeight: "900", letterSpacing: 0.7, flexShrink: 1 },
  profileAction: { color: "#FFF9ED", fontSize: 10, fontWeight: "900", letterSpacing: 1.1 },
});

const homeStyles = StyleSheet.create({
  sectionKicker: { color: "#9B2F6B", fontSize: 11, fontWeight: "900", letterSpacing: 1.5 },
  sectionHeading: { color: "#321C2C", fontFamily: "Georgia", fontSize: 37, lineHeight: 41, letterSpacing: -1.2 },
  sectionBody: { color: "#67565F", fontSize: 15, lineHeight: 22 },
  hero: {
    backgroundColor: colors.white,
    borderRadius: 6,
    padding: 24,
    gap: 18,
    borderWidth: 1,
    borderColor: colors.line,
  },
  heroLabel: { color: colors.muted, fontSize: 13, fontWeight: "700" },
  heroAmount: {
    color: colors.primary,
    fontSize: 43,
    lineHeight: 49,
    fontWeight: "800",
    letterSpacing: -1.7,
    fontVariant: ["tabular-nums"],
  },
  moneyBreakdown: { flexDirection: "row", gap: 12 },
  moneyCell: {
    flex: 1,
    backgroundColor: colors.canvas,
    borderRadius: 4,
    padding: 14,
    gap: 4,
  },
  moneyCaption: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  moneyValue: { color: colors.ink, fontSize: 17, fontWeight: "800" },
  journey: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  journeyStep: {
    flex: 1,
    minWidth: 240,
    borderRadius: 12,
    padding: 17,
    gap: 14,
    borderWidth: 1,
    borderColor: "#BDAEAA",
    backgroundColor: "#EED578",
  },
  journeyToggle: { flexDirection: "row", alignItems: "center", gap: 13, minHeight: 72 },
  journeyLabel: {
    color: "#321C2C",
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  journeyCaption: {
    color: "#57454D",
    fontSize: 12,
    lineHeight: 17,
  },
  journeyNumber: { color: "#624254", fontSize: 10, fontWeight: "900", letterSpacing: 1.4 },
  journeyIcon: { width: 51, height: 51, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.55)", alignItems: "center", justifyContent: "center" },
  journeyPlus: { color: "#4C3040", fontSize: 25, fontWeight: "400" },
  journeyDetail: { color: "#4E3944", fontSize: 14, lineHeight: 20, maxWidth: 390 },
  journeyAction: { minHeight: 43, alignSelf: "flex-start", minWidth: 145, paddingHorizontal: 15, borderRadius: 7, backgroundColor: "#321C2C", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 25 },
  journeyActionText: { color: "#FFF9EE", fontSize: 11, fontWeight: "900", letterSpacing: 1 },
  snapshotRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  snapshot: { flex: 1, minWidth: 155, minHeight: 165, borderRadius: 12, borderWidth: 1, borderColor: "#C7B8B9", padding: 19, justifyContent: "space-between", gap: 8 },
  snapshotLabel: { color: "#5A2842", fontSize: 10, fontWeight: "900", letterSpacing: 1.2 },
  snapshotValue: { color: "#321C2C", fontFamily: "Georgia", fontSize: 30, lineHeight: 34, fontWeight: "700", letterSpacing: -1.2 },
  snapshotCaption: { color: "#655560", fontSize: 12, lineHeight: 17, fontWeight: "600" },
  postcard: { backgroundColor: "#51223E", borderRadius: 12, minHeight: 230, padding: 24, flexDirection: "row", flexWrap: "wrap", gap: 20, overflow: "hidden" },
  postcardKicker: { color: "#EED578", fontSize: 11, fontWeight: "900", letterSpacing: 1.4 },
  postcardTitle: { color: "#FFF8EB", fontFamily: "Georgia", fontSize: 37, lineHeight: 39, letterSpacing: -1.4 },
  postcardEvent: { color: "#FFE7F1", fontSize: 15, fontWeight: "700", lineHeight: 21 },
  postcardMeta: { color: "#EBC5D8", fontSize: 12, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  postcardStamp: { width: 102, height: 102, borderRadius: 51, borderWidth: 2, borderStyle: "dashed", borderColor: "#EED578", alignItems: "center", justifyContent: "center", gap: 3, transform: [{ rotate: "12deg" }] },
  postcardStampText: { color: "#EED578", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
});

function SettingsRow({
  icon,
  title,
  detail,
  onPress,
  destructive = false,
  disabled = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  detail?: string;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        settingsStyles.listRow,
        pressed && { opacity: 0.65 },
        focused && { backgroundColor: colors.secondary, borderRadius: 12 },
        disabled && { opacity: 0.5 },
      ]}
    >
      <View
        style={[
          settingsStyles.rowIcon,
          destructive && { backgroundColor: "#FFF0EB" },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={destructive ? "#8E3928" : colors.primary}
        />
      </View>
      <View style={settingsStyles.rowContent}>
        <Text
          style={[settingsStyles.rowTitle, destructive && { color: "#8E3928" }]}
        >
          {title}
        </Text>
        {detail && <Text style={settingsStyles.rowDetail}>{detail}</Text>}
      </View>
      {!disabled && (
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      )}
    </Pressable>
  );
}

function Screen() {
  const appearance = useAppearance();
  const { width } = useWindowDimensions();
  const [composing, setComposing] = useState(false),
    [thread, setThread] = useState(""),
    [menu, setMenu] = useState(""),
    [sort, setSort] = useState("new"),
    [rules, setRules] = useState(false);
  const wideWelcome = width >= 900;
  const st = useStore();
  const { data, profile, language, demo } = st;
  const es = language === "es";
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const cash = (n: number) => money(n, language);
  const [entryTopic] = useState(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return "";
    const value =
      new URLSearchParams(window.location.search).get("topic") || "";
    return ["learn", "budget", "business", "invest"].includes(value)
      ? value
      : "";
  });
  const [practiceMode, setPracticeMode] = useState<"Invest" | "Simulate">(
    "Simulate",
  );
  const [homeFocus, setHomeFocus] = useState(0);
  const [tab, setTab] = useState("Home"),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [section, setSection] = useState("Budget"),
    [form, setForm] = useState<Record<string, string>>({}),
    [authMode, setAuthMode] = useState("login"),
    [city, setCity] = useState("Austin"),
    [selected, setSelected] = useState<Row | null>(null),
    [step, setStep] = useState(0),
    [answers, setAnswers] = useState<number[]>([]),
    [quizFeedback, setQuizFeedback] = useState(""),
    [filter, setFilter] = useState(""),
    [map, setMap] = useState(false),
    [strategy, setStrategy] = useState<"snowball" | "avalanche">("snowball"),
    [confirmDelete, setConfirmDelete] = useState(false),
    [recovering, setRecovering] = useState(false),
    [recoveryEmail, setRecoveryEmail] = useState(""),
    [recoveryCode, setRecoveryCode] = useState(""),
    [recoveryPassword, setRecoveryPassword] = useState(""),
    [recoveryVerified, setRecoveryVerified] = useState(false);
  const contentRef = React.useRef<ScrollView>(null);
  const resetContentScroll = () => {
    contentRef.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === "web") {
      const scroller = Array.from(document.querySelectorAll("div")).find(
        (element) => element.clientHeight > window.innerHeight * 0.6 &&
          element.scrollHeight > element.clientHeight &&
          getComputedStyle(element).overflowY === "auto",
      );
      if (scroller) scroller.scrollTop = 0;
    }
  };
  useEffect(() => {
    resetContentScroll();
  }, [tab]);
  useEffect(() => {
    setForm({});
    setSelected(null);
    const initial = profile ? entryTopic : "";
    setTab(
      initial === "learn"
        ? "Learn"
        : initial === "budget"
          ? "Budget"
          : initial === "business" || initial === "invest"
            ? "Practice"
            : "Home",
    );
    setPracticeMode(initial === "invest" ? "Invest" : "Simulate");
    setSection("Budget");
    setNotice("");
    setConfirmDelete(false);
    setAnswers([]);
  }, [profile?.id, entryTopic]);
  const f = (key: string) => form[key] || "";
  const input = (
    key: string,
    label: string,
    numeric = false,
    multiline = false,
  ) => (
    <Field
      key={key}
      label={label}
      value={f(key)}
      onChange={(v) => setForm((o) => ({ ...o, [key]: v }))}
      numeric={numeric}
      multiline={multiline}
    />
  );
  useEffect(() => {
    if (profile && (!profile.name?.trim() || !profile.city)) {
      setTab("Settings");
      setForm({});
    }
  }, [profile?.id, profile?.name, profile?.city]);
  const go = (next: string, mode: "Simulate" | "Invest" = "Simulate") => {
    if (next === "Practice") setPracticeMode(mode);
    resetContentScroll();
    setTab(next);
    setSelected(null);
    setFilter("");
    setForm({});
    setNotice("");
  };
  async function run(fn: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    st.setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      st.setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }
  const save = async (table: Table, row: Partial<Row>) => {
    await st.save(table, row);
    setForm({});
    setNotice(
      t(
        "Saved. A little progress goes a long way.",
        "Guardado. Cada pequeño paso cuenta.",
      ),
    );
  };
  const text = (r: Row, key: string) =>
    es ? r[`${key}_es`] || r[key] : r[key];
  const remove = (table: Table, id: string) => run(() => st.remove(table, id));
  const openCourse = async (course: Row) => {
    const progress = data.course_progress.find(
      (p) => p.course_id === course.id,
    );
    const lessons = course.lessons || [];
    const next = lessons.findIndex(
      (_: unknown, i: number) => !progress?.completed_lessons?.includes(i),
    );
    setSelected(course);
    setStep(next < 0 ? lessons.length : next);
    const draft = await AsyncStorage.getItem(
      `quiz:${profile?.id}:${course.id}`,
    );
    setAnswers(draft ? JSON.parse(draft) : []);
    setQuizFeedback(
      progress?.completed_at
        ? t(
            "Course completed. Review anytime.",
            "Curso completado. Repásalo cuando quieras.",
          )
        : "",
    );
  };
  if (!st.ready)
    return (
      <View style={[s.page, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  const error = st.error ? (
    <Card>
      <Text accessibilityRole="alert" style={{ color: "#A03C29" }}>
        {st.error}
      </Text>
      <Button
        label={t("Dismiss", "Cerrar")}
        secondary
        onPress={() => st.setError("")}
      />
    </Card>
  ) : null;
  if (recovering)
    return (
      <SafeAreaView style={s.page}>
        <ScrollView
          key={tab}
          ref={contentRef}
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
        >
          <Heading>
            {t("Reset your password", "Restablece tu contraseña")}
          </Heading>
          <Body>
            {t(
              "Request a code, then enter the code from your email and a new password. Never share the code with anyone.",
              "Solicita un código y luego ingresa el código del correo y una contraseña nueva. No compartas el código con nadie.",
            )}
          </Body>
          {error}
          <Field
            label={t("Recovery email", "Correo de recuperación")}
            value={recoveryEmail}
            onChange={setRecoveryEmail}
          />
          <Button
            disabled={busy || recoveryVerified}
            label={t("Send recovery code", "Enviar código de recuperación")}
            onPress={() =>
              run(async () => {
                if (!recoveryEmail.includes("@"))
                  throw new Error(
                    t(
                      "Enter your account email.",
                      "Ingresa el correo de tu cuenta.",
                    ),
                  );
                const r = await supabase!.auth.resetPasswordForEmail(
                  recoveryEmail.trim(),
                );
                if (r.error) throw r.error;
                setNotice(
                  t(
                    "If this account exists, a recovery code has been sent. Check your inbox and spam folder.",
                    "Si la cuenta existe, se envió un código. Revisa tu correo y la carpeta de spam.",
                  ),
                );
              })
            }
          />
          <Field
            label={t("Recovery code", "Código de recuperación")}
            value={recoveryCode}
            onChange={setRecoveryCode}
            numeric
          />
          <Field
            label={t(
              "New password (10+ characters)",
              "Contraseña nueva (10+ caracteres)",
            )}
            value={recoveryPassword}
            onChange={setRecoveryPassword}
            secure
          />
          <Button
            disabled={busy}
            label={t("Save new password", "Guardar contraseña nueva")}
            onPress={() =>
              run(async () => {
                if (recoveryPassword.length < 10)
                  throw new Error(
                    t(
                      "Use at least 10 characters.",
                      "Usa al menos 10 caracteres.",
                    ),
                  );
                if (!recoveryVerified) {
                  const verified = await supabase!.auth.verifyOtp({
                    email: recoveryEmail.trim(),
                    token: recoveryCode.trim(),
                    type: "recovery",
                  });
                  if (verified.error) throw verified.error;
                  setRecoveryVerified(true);
                }
                const updated = await supabase!.auth.updateUser({
                  password: recoveryPassword,
                });
                if (updated.error) throw updated.error;
                await supabase!.auth.signOut();
                setRecovering(false);
                setRecoveryCode("");
                setRecoveryPassword("");
                setRecoveryVerified(false);
                setNotice(
                  t(
                    "Password updated. Sign in with your new password.",
                    "Contraseña actualizada. Inicia sesión con tu contraseña nueva.",
                  ),
                );
              })
            }
          />
          {notice && <Body>{notice}</Body>}
          <Button
            secondary
            disabled={busy}
            label={t("Back to sign in", "Volver a iniciar sesión")}
            onPress={() =>
              run(async () => {
                if (recoveryVerified) await supabase!.auth.signOut();
                setRecovering(false);
                setRecoveryVerified(false);
                setRecoveryCode("");
                setRecoveryPassword("");
              })
            }
          />
        </ScrollView>
      </SafeAreaView>
    );
  if (!profile)
    return (
      <SafeAreaView style={welcome.page}>
        <StatusBar style={appearance.dark ? "light" : "dark"} />
        <ScrollView
          contentContainerStyle={welcome.content}
          keyboardShouldPersistTaps="handled"
        >
          {Platform.OS === "web" && (
            <Pressable
              accessibilityRole="link"
              onPress={() => window.location.assign("/")}
              style={{ alignSelf: "flex-start", paddingVertical: 7, paddingHorizontal: 12, backgroundColor: "#E9DDD5", borderRadius: 18 }}
            >
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 11,
                  fontWeight: "800",
                  letterSpacing: 0.8,
                }}
              >
                {t("← BACK TO WEBSITE", "← VOLVER AL SITIO")}
              </Text>
            </Pressable>
          )}
          <View style={welcome.topbar}>
            <View style={welcome.brand}>
              <View style={welcome.brandMark}>
                <Text style={welcome.brandMarkText}>f.</Text>
              </View>
              <View>
                <Text style={welcome.brandName}>Finance Forward</Text>
                <Text style={welcome.brandCaption}>
                  {t("FINANCIAL EDUCATION", "EDUCACIÓN FINANCIERA")}
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={es ? "English" : "Español"}
              style={welcome.language}
              onPress={() => run(() => st.setLanguage(es ? "en" : "es"))}
            >
              <Ionicons name="globe-outline" size={18} color={colors.primary} />
              <Text style={welcome.languageText}>{es ? "EN" : "ES"}</Text>
            </Pressable>
          </View>
          <View style={[welcome.columns, !wideWelcome && welcome.stack]}>
            <View style={[welcome.intro, wideWelcome && welcome.introWide]}>
              <Text
                accessibilityRole="header"
                style={[
                  welcome.headline,
                  !wideWelcome && welcome.headlineSmall,
                ]}
              >
                {entryTopic === "learn"
                  ? t("Learning library", "Biblioteca")
                  : entryTopic === "budget"
                    ? t("Monthly budget", "Presupuesto mensual")
                    : entryTopic === "business"
                      ? t(
                          "Run a lemonade stand",
                          "Administra un puesto de limonada",
                        )
                      : entryTopic === "invest"
                        ? t("Practice investing", "Practica inversiones")
                        : t(
                            "Financial learning lab",
                            "Laboratorio de finanzas",
                          )}
              </Text>
              <Text style={welcome.introBody}>
                {entryTopic === "learn"
                  ? t(
                      "Read a lesson, find a worksheet, or browse the reading room.",
                      "Lee una lección, busca una hoja de trabajo o visita la sala de lectura.",
                    )
                  : entryTopic === "budget"
                    ? t(
                        "Work through a household budget with sample income and expenses.",
                        "Practica con un presupuesto familiar de ingresos y gastos de ejemplo.",
                      )
                    : entryTopic === "business"
                      ? t(
                          "Price your lemonade, buy supplies, and check your sales at closing time.",
                          "Fija el precio, compra suministros y revisa las ventas al cerrar.",
                        )
                      : entryTopic === "invest"
                        ? t(
                            "Buy and sell with a $500 practice balance.",
                            "Compra y vende con un saldo de práctica de $500.",
                          )
                        : t(
                            "Read about household budgets, compare spending choices, or try running a small business.",
                            "Estudia presupuestos familiares, compara gastos o prueba cómo administrar un pequeño negocio.",
                          )}
              </Text>
              {!supabase && error}
              {process.env.EXPO_PUBLIC_APP_MODE !== "production" && (
                <View style={welcome.demoArea}>
                  <Text style={welcome.demoTitle}>
                    {t(
                      "Practice without an account",
                      "Practica sin una cuenta",
                    )}
                  </Text>
                  <Text style={welcome.demoCopy}>
                    {t(
                      "Try sample data. Anything you do stays on this device.",
                      "Prueba con datos de ejemplo. Todo se queda en este dispositivo.",
                    )}
                  </Text>
                  <Button
                    disabled={busy}
                    label={
                      entryTopic
                        ? t("Start this activity", "Comenzar esta actividad")
                        : t("Explore the demo →", "Explorar la demo →")
                    }
                    onPress={() => run(() => st.startDemo())}
                  />
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => run(() => st.startDemo("ambassador"))}
                    style={welcome.textLink}
                  >
                    <Text style={welcome.textLinkText}>
                      {t(
                        "Explore ambassador demo",
                        "Explorar demo de embajadora",
                      )}
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color={colors.primary}
                    />
                  </Pressable>
                </View>
              )}
            </View>
            {!supabase && (
              <View style={[welcome.authCard, wideWelcome && welcome.authWide]}>
                <Text style={s.label}>
                  {t("INSIDE THE LAB", "DENTRO DEL LABORATORIO")}
                </Text>
                <Heading>
                  {t("One household, one month", "Un hogar, un mes")}
                </Heading>
                <Body>
                  {t(
                    "The budget worksheet opens with a sample household. What remains after expenses?",
                    "La hoja de presupuesto comienza con un hogar de ejemplo. ¿Cuánto queda después de los gastos?",
                  )}
                </Body>
                {[
                  [t("Income", "Ingresos"), 3400],
                  [t("Expenses", "Gastos"), 1850],
                  [t("Left to plan", "Queda por asignar"), 1550],
                ].map(([label, value]) => (
                  <View
                    key={label}
                    style={{
                      borderTopWidth: 1,
                      borderColor: colors.line,
                      paddingTop: 12,
                      flexDirection: "row",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <Text style={s.body}>{label}</Text>
                    <Text
                      style={{
                        fontWeight: "700",
                        fontSize: 18,
                        color: colors.ink,
                      }}
                    >
                      {cash(Number(value))}
                    </Text>
                  </View>
                ))}
                {process.env.EXPO_PUBLIC_APP_MODE === "production" && (
                  <Body>
                    {t(
                      "Account access is unavailable right now.",
                      "El acceso a cuentas no está disponible en este momento.",
                    )}
                  </Body>
                )}
              </View>
            )}
            {supabase && (
              <View style={[welcome.authCard, wideWelcome && welcome.authWide]}>
                <Text style={welcome.authTitle}>
                  {authMode === "login"
                    ? t("Sign in", "Iniciar sesión")
                    : t("Create an account", "Crear una cuenta")}
                </Text>
                <Text style={welcome.authDescription}>
                  {authMode === "login"
                    ? t(
                        "Pick up where you left off.",
                        "Continúa donde te quedaste.",
                      )
                    : t(
                        "Create an account to save your progress.",
                        "Crea una cuenta para guardar tu progreso.",
                      )}
                </Text>
                {error}
                <Pills
                  values={["login", "signup"]}
                  value={authMode}
                  onChange={setAuthMode}
                />
                {authMode === "signup" &&
                  input("name", t("Your name", "Tu nombre"))}
                {input("email", t("Email", "Correo electrónico"))}
                <Field
                  label={t(
                    "Password (10+ characters)",
                    "Contraseña (10+ caracteres)",
                  )}
                  value={f("password")}
                  onChange={(v) => setForm((o) => ({ ...o, password: v }))}
                  secure
                />
                {authMode === "signup" && (
                  <>
                    <Pills values={cities} value={city} onChange={setCity} />
                    <Pills
                      values={["mom", "ambassador"]}
                      value={f("role") || "mom"}
                      onChange={(v) => setForm((o) => ({ ...o, role: v }))}
                    />
                    <Body>
                      {t(
                        "Ambassador access requires team approval.",
                        "El acceso de embajadora requiere aprobación del equipo.",
                      )}
                    </Body>
                  </>
                )}
                <Button
                  disabled={busy || !supabase}
                  label={t(
                    authMode === "login" ? "Sign in" : "Create account",
                    authMode === "login" ? "Iniciar sesión" : "Crear cuenta",
                  )}
                  onPress={() =>
                    run(async () => {
                      if (
                        !f("email").includes("@") ||
                        (authMode === "signup"
                          ? f("password").length < 10
                          : !f("password"))
                      )
                        throw new Error(
                          t(
                            "Enter an email and password. New passwords need at least 10 characters.",
                            "Ingresa un correo y una contraseña. Las contraseñas nuevas necesitan al menos 10 caracteres.",
                          ),
                        );
                      const result =
                        authMode === "login"
                          ? await supabase!.auth.signInWithPassword({
                              email: f("email").trim(),
                              password: f("password"),
                            })
                          : await supabase!.auth.signUp({
                              email: f("email").trim(),
                              password: f("password"),
                              options: {
                                data: {
                                  name: f("name"),
                                  city,
                                  requested_role: f("role") || "mom",
                                },
                              },
                            });
                      if (result.error) throw result.error;
                      if (authMode === "signup")
                        setNotice(
                          t(
                            "Check your email to confirm your account.",
                            "Revisa tu correo para confirmar tu cuenta.",
                          ),
                        );
                    })
                  }
                />
                {supabase &&
                  process.env.EXPO_PUBLIC_PASSWORD_RECOVERY_ENABLED ===
                    "true" && (
                    <Button
                      secondary
                      disabled={busy}
                      label={t("Forgot password?", "¿Olvidaste tu contraseña?")}
                      onPress={() => {
                        setRecoveryEmail(f("email"));
                        setRecovering(true);
                        setNotice("");
                        st.setError("");
                      }}
                    />
                  )}
                {googleLoginEnabled && (
                  <Button
                    disabled={busy || !supabase}
                    secondary
                    label={t("Continue with Google", "Continuar con Google")}
                    onPress={() => run(googleLogin)}
                  />
                )}
                {!supabase && (
                  <Body>
                    {t(
                      "Live sign-in will be available when Supabase is configured.",
                      "El inicio de sesión estará disponible al configurar Supabase.",
                    )}
                  </Body>
                )}
                {notice && <Body>{notice}</Body>}
                {process.env.EXPO_PUBLIC_PRIVACY_URL && (
                  <Button
                    secondary
                    label={t("Privacy policy", "Política de privacidad")}
                    onPress={() =>
                      run(() => openUrl(process.env.EXPO_PUBLIC_PRIVACY_URL!))
                    }
                  />
                )}
                {process.env.EXPO_PUBLIC_SUPPORT_URL && (
                  <Button
                    secondary
                    label={t("Contact support", "Contactar soporte")}
                    onPress={() =>
                      run(() => openUrl(process.env.EXPO_PUBLIC_SUPPORT_URL!))
                    }
                  />
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  const budget = data.budgets.filter(
    (r) => String(r.month).slice(0, 7) === month().slice(0, 7),
  );
  const income = budget
      .filter((r) => r.type === "income")
      .reduce((a, r) => a + Number(r.amount), 0),
    expenses = budget
      .filter((r) => r.type === "expense")
      .reduce((a, r) => a + Number(r.amount), 0);
  const earned =
    data.user_badges.length +
    (demo && data.course_progress.some((r) => r.completed_at) ? 1 : 0) +
    (demo && data.savings_goals.some((r) => r.current_amount >= r.target_amount)
      ? 1
      : 0);
  const saved = data.savings_goals.reduce((sum, goal) => sum + Number(goal.current_amount || 0), 0);
  const upcomingWorkshops =
    tab === "Workshops"
      ? data.workshops
          .filter(
            (w) =>
              new Date(w.date) > new Date() &&
              (!cities.includes(city) || w.city === city) &&
              (filter !== t("My workshops", "Mis talleres") ||
                data.registrations.some((r) => r.workshop_id === w.id)),
          )
          .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
      : [];
  const title: Record<string, string> = {
    Home: t("Learning desk", "Mesa de aprendizaje"),
    Budget: t("Money", "Dinero"),
    Learn: t("Learning library", "Biblioteca"),
    Practice: t("Practice lab", "Laboratorio de práctica"),
    Workshops: t("Workshop calendar", "Calendario de talleres"),
    Community: t("Community discussions", "Conversaciones de la comunidad"),
    More: t("Settings", "Ajustes"),
    Resources: t("Local resources", "Recursos locales"),
    Ambassador: t("Ambassador workspace", "Área de embajadoras"),
    Settings: t("Account details", "Datos de la cuenta"),
  };
  const introduction: Record<string, string> = {
    Budget: t(
      "Plan a month, then adjust it when life changes.",
      "Planea el mes y ajústalo cuando la vida cambie.",
    ),
    Workshops: t(
      "Find a free conversation near you.",
      "Encuentra un taller gratuito cerca de ti.",
    ),
    Resources: t(
      "Look for useful support in your city.",
      "Busca apoyo útil en tu ciudad.",
    ),
    Ambassador: t(
      "Learn, prepare, and help guests feel welcome.",
      "Aprende, prepárate y ayuda a recibir a las participantes.",
    ),
  };
  const navSelected = (key: string) =>
    tab === key ||
    (key === "More" && ["Settings", "Resources", "Ambassador"].includes(tab));
  return (
    <SafeAreaView style={s.page} edges={["top", "bottom"]}>
      <StatusBar style={appearance.dark ? "light" : "dark"} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={busy}
              onRefresh={() => run(st.refresh)}
              tintColor={colors.primary}
            />
          }
        >
          {Platform.OS === "web" && (
            <Pressable
              accessibilityRole="link"
              onPress={() => window.location.assign("/")}
              style={{ alignSelf: "flex-start", paddingVertical: 7, paddingHorizontal: 12, backgroundColor: "#E9DDD5", borderRadius: 18 }}
            >
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 11,
                  fontWeight: "800",
                  letterSpacing: 0.8,
                }}
              >
                {t("← BACK TO WEBSITE", "← VOLVER AL SITIO")}
              </Text>
            </Pressable>
          )}
          <View style={[s.row, { justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#CDBFBA", paddingBottom: 20 }]}>
            <View style={[s.row, { gap: 12 }]}>
              <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: "#EED578", fontSize: 24, fontWeight: "900", letterSpacing: -3 }}>F↗</Text>
              </View>
              <View>
                <Text style={{ color: colors.primary, fontSize: 14, fontWeight: "900", letterSpacing: 0.6 }}>FINANCE FORWARD</Text>
                <Text style={{ color: colors.muted, fontSize: 10, fontWeight: "700", letterSpacing: 1.2 }}>{t("YOUR FIELD GUIDE", "TU GUÍA PRÁCTICA")}</Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Open settings", "Abrir ajustes")}
              onPress={() => go("Settings")}
              style={{
                backgroundColor: "#F0D5D5",
                width: 48,
                height: 48,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                {profile.name?.slice(0, 1) || "F"}
              </Text>
            </Pressable>
          </View>
          {tab !== "Settings" && tab !== "Home" && tab !== "More" && (
            <Text style={s.label}>
              {demo
                ? t(
                    "DEMO · SAVED ON THIS DEVICE",
                    "DEMO · GUARDADO EN ESTE DISPOSITIVO",
                  )
                : profile.city}
            </Text>
          )}
          {introduction[tab] && (
            <View style={sectionChrome.intro}>
              <Text style={sectionChrome.kicker}>
                {t("FINANCE FORWARD / EXPLORE", "FINANCE FORWARD / EXPLORA")}
              </Text>
              <Text accessibilityRole="header" style={s.title}>
                {title[tab]}
              </Text>
              <Text style={sectionChrome.description}>{introduction[tab]}</Text>
            </View>
          )}
          {error}
          {!!notice && (
            <Card>
              <Body>{notice}</Body>
            </Card>
          )}
          {busy && <ActivityIndicator color={colors.primary} />}
          {tab === "Home" && (
            <>
              <BudgetOverview
                {...{ income, expenses, es, demo, cash }}
                onOpenBudget={() => {
                  setSection("Budget");
                  go("Budget");
                }}
              />
              <View style={{ gap: 16 }}>
                <View style={{ gap: 4 }}>
                  <Text style={homeStyles.sectionKicker}>{t("02 / YOUR NEXT MOVE", "02 / TU SIGUIENTE PASO")}</Text>
                  <Text accessibilityRole="header" style={homeStyles.sectionHeading}>{t("Pick a direction.", "Elige un camino.")}</Text>
                  <Text style={homeStyles.sectionBody}>{t("Tap a path to see what you can do next.", "Toca una opción para ver tu siguiente paso.")}</Text>
                </View>
                <View style={homeStyles.journey}>
                  {[
                    ["Learn", "book-outline", t("Learn", "Aprende"), t("Understand the basics", "Comprende lo esencial"), t("Explore guides, stories, and short lessons at your own pace.", "Explora guías, historias y lecciones a tu ritmo."), "#EED578"],
                    ["Practice", "storefront-outline", t("Earn", "Emprende"), t("Try a small business", "Prueba un pequeño negocio"), t("Run a lemonade stand and see how each choice changes the day.", "Administra un puesto de limonada y descubre el efecto de tus decisiones."), "#EFD4DB"],
                    ["Practice", "analytics-outline", t("Invest", "Invierte"), t("Explore a paper portfolio", "Explora una cartera simulada"), t("Test investing choices with simulated money and no real trades.", "Prueba decisiones de inversión con dinero simulado."), "#D8E7DD"],
                  ].map(([destination, icon, label, caption, detail, tint], index) => {
                    const active = homeFocus === index;
                    return <View key={label} style={[homeStyles.journeyStep, { backgroundColor: tint, minHeight: active ? 225 : 110, flex: width >= 850 ? (active ? 1.45 : 1) : undefined, width: width < 850 ? "100%" : undefined }]}>
                      <Pressable accessibilityRole="button" accessibilityLabel={t(`Explore ${label}`, `Explorar ${label}`)} accessibilityState={{ expanded: active }} onPress={() => setHomeFocus(index)} style={homeStyles.journeyToggle}>
                        <View style={homeStyles.journeyIcon}><Ionicons name={icon as any} size={23} color={colors.primary} /></View>
                        <View style={{ flex: 1, gap: 3 }}><Text style={homeStyles.journeyNumber}>0{index + 1} / 03</Text><Text style={homeStyles.journeyLabel}>{label}</Text><Text style={homeStyles.journeyCaption}>{caption}</Text></View>
                        <Text style={homeStyles.journeyPlus}>{active ? "−" : "+"}</Text>
                      </Pressable>
                      {active && <><Text style={homeStyles.journeyDetail}>{detail}</Text><Pressable accessibilityRole="button" accessibilityLabel={t(`Open ${label}`, `Abrir ${label}`)} onPress={() => go(destination, index === 2 ? "Invest" : "Simulate")} style={homeStyles.journeyAction}><Text style={homeStyles.journeyActionText}>{t("LET’S GO", "EMPEZAR")}</Text><Text style={homeStyles.journeyActionText}>↗</Text></Pressable></>}
                    </View>;
                  })}
                </View>
              </View>
              <View style={homeStyles.snapshotRow}>
                <Pressable accessibilityRole="button" accessibilityLabel={t("Open savings goals", "Abrir metas de ahorro")} onPress={() => { setSection("Savings"); go("Budget"); }} style={[homeStyles.snapshot, { backgroundColor: "#DCE9DE" }]}>
                  <View style={[s.row, { justifyContent: "space-between" }]}><Text style={homeStyles.snapshotLabel}>{t("SAVINGS IN MOTION", "AHORROS EN MARCHA")}</Text><Ionicons name="arrow-forward-outline" size={19} color={colors.primary} /></View>
                  <Text style={homeStyles.snapshotValue}>{cash(saved)}</Text>
                  <Text style={homeStyles.snapshotCaption}>{data.savings_goals.length} {data.savings_goals.length === 1 ? t("goal in progress", "meta en progreso") : t("goals in progress", "metas en progreso")}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={t("Open learning library", "Abrir biblioteca")} onPress={() => go("Learn")} style={[homeStyles.snapshot, { backgroundColor: "#EADDE4" }]}>
                  <View style={[s.row, { justifyContent: "space-between" }]}><Text style={homeStyles.snapshotLabel}>{t("MILESTONES EARNED", "LOGROS OBTENIDOS")}</Text><Ionicons name="ribbon-outline" size={20} color={colors.primary} /></View>
                  <Text style={homeStyles.snapshotValue}>{earned}</Text>
                  <Text style={homeStyles.snapshotCaption}>{t("Keep learning to grow your collection", "Sigue aprendiendo para sumar logros")}</Text>
                </Pressable>
              </View>
              {(() => {
                const next = data.workshops
                  .filter(
                    (w) =>
                      w.city === profile.city && new Date(w.date) > new Date(),
                  )
                  .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))[0];
                return next ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={t("View free workshops", "Ver talleres gratuitos")} onPress={() => { setCity(profile.city); go("Workshops"); }} style={homeStyles.postcard}>
                    <View style={{ flex: 1, gap: 9 }}>
                      <Text style={homeStyles.postcardKicker}>{t("03 / AROUND THE CORNER", "03 / CERCA DE TI")}</Text>
                      <Text accessibilityRole="header" style={homeStyles.postcardTitle}>{t("Meet up.\nMove forward.", "Encuéntrate.\nSigue adelante.")}</Text>
                      <Text style={homeStyles.postcardEvent}>{next.title}</Text>
                      <Text style={homeStyles.postcardMeta}>{new Date(next.date).toLocaleDateString(es ? "es-US" : "en-US", { month: "short", day: "numeric" })}  ·  {next.city}</Text>
                    </View>
                    <View style={homeStyles.postcardStamp}><Ionicons name="calendar-outline" size={32} color="#EED578" /><Text style={homeStyles.postcardStampText}>FREE{es ? " / GRATIS" : ""}</Text></View>
                  </Pressable>
                ) : null;
              })()}
              <Heading>{t("Your updates", "Tus novedades")}</Heading>
              {data.notifications.map((n) => (
                <Card key={n.id}>
                  <Heading>{n.title}</Heading>
                  <Body>{n.body}</Body>
                  {!n.read && (
                    <Button
                      secondary
                      label={t("Mark read", "Marcar como leído")}
                      onPress={() =>
                        run(() =>
                          st.save("notifications", { id: n.id, read: true }),
                        )
                      }
                    />
                  )}
                </Card>
              ))}
              {!data.notifications.length && (
                <Body>{t("You’re all caught up.", "Estás al día.")}</Body>
              )}
            </>
          )}
          {tab === "Budget" && (
            <>
              <View
                style={{
                  flexDirection: "row",
                  backgroundColor: "#FFF9EF",
                  borderBottomWidth: 1,
                  borderColor: "#D3C6C1",
                }}
              >
                {[
                  ["Budget", t("Budget", "Presupuesto")],
                  ["Savings", t("Savings", "Ahorros")],
                  ["Debt", t("Debt", "Deudas")],
                  ["Bills", t("Bills", "Facturas")],
                ].map(([key, label]) => (
                  <Pressable
                    key={key}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: section === key }}
                    onPress={() => {
                      contentRef.current?.scrollTo({ y: 0, animated: false });
                      setSection(key);
                      setForm({});
                    }}
                    style={{
                      flex: 1,
                      minHeight: 52,
                      justifyContent: "center",
                      alignItems: "center",
                      borderBottomWidth: section === key ? 4 : 4,
                      borderBottomColor: section === key ? "#C6358D" : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        color: section === key ? "#482337" : "#625961",
                        fontWeight: section === key ? "800" : "600",
                        fontSize: 13,
                      }}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {section === "Budget" && (
                <BudgetWorkspace
                  key={(demo ? "demo:" : "member:") + profile.id}
                  owner={(demo ? "demo:" : "member:") + profile.id}
                  rows={data.budgets}
                  es={es}
                  demo={demo}
                  busy={busy}
                  cash={cash}
                  save={async (row) => {
                    await st.save("budgets", row);
                  }}
                  remove={async (id) => {
                    await st.remove("budgets", id);
                  }}
                />
              )}
              {section === "Savings" && (
                <>
                  <View style={sectionChrome.summary}>
                    <Text style={sectionChrome.summaryKicker}>
                      {t("YOUR SAVINGS / IN MOTION", "TUS AHORROS / EN MARCHA")}
                    </Text>
                    <Text style={sectionChrome.summaryValue}>
                      {cash(data.savings_goals.reduce((sum, goal) => sum + Number(goal.current_amount || 0), 0))}
                    </Text>
                    <Text style={sectionChrome.summaryDetail}>
                      {data.savings_goals.length} {data.savings_goals.length === 1
                        ? t("active goal · Every contribution counts.", "meta activa · Cada aportación cuenta.")
                        : t("active goals · Every contribution counts.", "metas activas · Cada aportación cuenta.")}
                    </Text>
                  </View>
                  {data.savings_goals.map((r) => (
                    <Card key={r.id}>
                      <Text style={sectionChrome.itemEyebrow}>{t("Savings goal", "Meta de ahorro")}</Text>
                      <Heading>{r.name}</Heading>
                      <Text style={s.title}>
                        {cash(r.current_amount)}{" "}
                        <Text style={s.body}>/ {cash(r.target_amount)}</Text>
                      </Text>
                      <Progress value={r.current_amount / r.target_amount} />
                      {input(
                        "add" + r.id,
                        t("Add savings", "Agregar ahorros"),
                        true,
                      )}
                      <Button
                        disabled={busy}
                        label={t(
                          "Celebrate a contribution",
                          "Registrar una aportación",
                        )}
                        onPress={() =>
                          run(() =>
                            save("savings_goals", {
                              id: r.id,
                              current_amount:
                                Number(r.current_amount) +
                                amount(f("add" + r.id)),
                            }),
                          )
                        }
                      />
                      <Button
                        secondary
                        label={t("Remove goal", "Eliminar meta")}
                        onPress={() => remove("savings_goals", r.id)}
                      />
                    </Card>
                  ))}
                  <Card>
                    <Heading>
                      {t("Dream it. Plan it.", "Sueña. Planifica.")}
                    </Heading>
                    {input("name", t("Goal name", "Nombre de la meta"))}
                    {input(
                      "target",
                      t("Target amount", "Meta de ahorro"),
                      true,
                    )}
                    <Button
                      disabled={busy}
                      label={t("Create goal", "Crear meta")}
                      onPress={() =>
                        run(async () => {
                          if (!f("name").trim())
                            throw new Error(
                              t("Name your goal.", "Dale un nombre a tu meta."),
                            );
                          await save("savings_goals", {
                            name: f("name"),
                            target_amount: amount(f("target")),
                            current_amount: 0,
                          });
                        })
                      }
                    />
                  </Card>
                </>
              )}
              {section === "Debt" && (
                <>
                  <View style={sectionChrome.summary}>
                    <Text style={sectionChrome.summaryKicker}>
                      {t("YOUR PAYOFF PLAN", "TU PLAN DE PAGO")}
                    </Text>
                    <Text style={sectionChrome.summaryValue}>
                      {cash(data.debts.reduce((sum, debt) => sum + Number(debt.balance || 0), 0))}
                    </Text>
                    <Text style={sectionChrome.summaryDetail}>
                      {data.debts.length} {data.debts.length === 1
                        ? t("debt in your plan · Choose the order that works for you.", "deuda en tu plan · Elige el orden que mejor te sirva.")
                        : t("debts in your plan · Choose the order that works for you.", "deudas en tu plan · Elige el orden que mejor te sirva.")}
                    </Text>
                  </View>
                  <Card>
                    <Heading>
                      {t("A path toward debt freedom", "Un camino sin deudas")}
                    </Heading>
                    <Pills
                      values={["snowball", "avalanche"]}
                      value={strategy}
                      onChange={(v) => setStrategy(v as typeof strategy)}
                    />
                    <Body>
                      {strategy === "snowball"
                        ? t(
                            "Smallest balance first. All minimum payments stay in the plan.",
                            "Primero el saldo más pequeño. Se mantienen todos los pagos mínimos.",
                          )
                        : t(
                            "Highest interest first. Paid-off payments roll into the next debt.",
                            "Primero el interés más alto. Los pagos liberados se aplican a la siguiente deuda.",
                          )}
                    </Body>
                    {input(
                      "extra",
                      t("Extra each month", "Extra cada mes"),
                      true,
                    )}
                    {(() => {
                      const p = payoff(
                        data.debts,
                        Math.max(0, Number(f("extra")) || 0),
                        strategy,
                      );
                      return (
                        <>
                          <Heading>
                            {!data.debts.length
                              ? t("Add a debt below", "Agrega una deuda abajo")
                              : p.paid
                                ? t(
                                    `${p.months} months · ${cash(p.interest)} interest`,
                                    `${p.months} meses · ${cash(p.interest)} de interés`,
                                  )
                                : t(
                                    "Not paid off within 50 years. Increase the payment.",
                                    "No se liquida en 50 años. Aumenta el pago.",
                                  )}
                          </Heading>
                          <View
                            style={[
                              s.row,
                              { height: 65, alignItems: "flex-end" },
                            ]}
                          >
                            {p.points.slice(0, 24).map((v, i) => (
                              <View
                                key={i}
                                style={{
                                  flex: 1,
                                  height: Math.max(
                                    3,
                                    (60 * v) / (p.points[0] || 1),
                                  ),
                                  backgroundColor: "#7AAE75",
                                  borderRadius: 3,
                                }}
                              />
                            ))}
                          </View>
                          <Body>
                            {t(
                              "Estimate assumes constant rates and no new charges.",
                              "Estimación con tasas constantes y sin nuevos cargos.",
                            )}
                          </Body>
                        </>
                      );
                    })()}
                  </Card>
                  {data.debts.map((r) => (
                    <Card key={r.id}>
                      <Text style={sectionChrome.itemEyebrow}>{t("In your plan", "En tu plan")}</Text>
                      <Heading>
                        {r.name} · {cash(r.balance)}
                      </Heading>
                      <Body>
                        {r.interest_rate}% APR · {cash(r.min_payment)} /{" "}
                        {t("month", "mes")}
                      </Body>
                      <Button
                        secondary
                        label={t("Remove debt", "Eliminar deuda")}
                        onPress={() => remove("debts", r.id)}
                      />
                    </Card>
                  ))}
                  <Card>
                    {input("name", t("Debt name", "Nombre de deuda"))}
                    {input("balance", t("Balance", "Saldo"), true)}
                    {input(
                      "rate",
                      t("Annual interest %", "Interés anual %"),
                      true,
                    )}
                    {input(
                      "minimum",
                      t("Minimum payment", "Pago mínimo"),
                      true,
                    )}
                    <Button
                      disabled={busy}
                      label={t("Add debt", "Agregar deuda")}
                      onPress={() =>
                        run(async () => {
                          if (!f("name").trim())
                            throw new Error(
                              t("Enter a name.", "Ingresa un nombre."),
                            );
                          await save("debts", {
                            name: f("name"),
                            balance: amount(f("balance")),
                            interest_rate: amount(f("rate"), true),
                            min_payment: amount(f("minimum")),
                          });
                        })
                      }
                    />
                  </Card>
                </>
              )}
              {section === "Bills" && (
                <>
                  <View style={sectionChrome.summary}>
                    <Text style={sectionChrome.summaryKicker}>
                      {t("BILLS / AHEAD OF TIME", "FACTURAS / CON TIEMPO")}
                    </Text>
                    <Text style={sectionChrome.summaryValue}>
                      {cash(data.bill_reminders.reduce((sum, bill) => sum + Number(bill.amount || 0), 0))}
                    </Text>
                    <Text style={sectionChrome.summaryDetail}>
                      {data.bill_reminders.length} {data.bill_reminders.length === 1
                        ? t("reminder on your list", "recordatorio en tu lista")
                        : t("reminders on your list", "recordatorios en tu lista")}
                    </Text>
                  </View>
                  {data.bill_reminders.map((r) => (
                    <Card key={r.id}>
                      <Text style={sectionChrome.itemEyebrow}>{t("Due", "Vence")} {r.due_date}</Text>
                      <Heading>
                        {r.name} · {cash(r.amount)}
                      </Heading>
                      <Button
                        secondary
                        label={t(
                          "Paid · remove reminder",
                          "Pagado · eliminar recordatorio",
                        )}
                        onPress={() => remove("bill_reminders", r.id)}
                      />
                    </Card>
                  ))}
                  <Card>
                    {input("name", t("Bill name", "Nombre de factura"))}
                    {input("amount", t("Amount", "Importe"), true)}
                    {input(
                      "date",
                      t("Due date (YYYY-MM-DD)", "Vencimiento (AAAA-MM-DD)"),
                    )}
                    <Button
                      disabled={busy}
                      label={t("Add reminder", "Agregar recordatorio")}
                      onPress={() =>
                        run(async () => {
                          if (
                            !f("name").trim() ||
                            !/^\d{4}-\d{2}-\d{2}$/.test(f("date")) ||
                            Number.isNaN(Date.parse(f("date")))
                          )
                            throw new Error(
                              t(
                                "Enter a name and valid date.",
                                "Ingresa un nombre y fecha válida.",
                              ),
                            );
                          const name = f("name"),
                            date = f("date");
                          const bill = await st.save("bill_reminders", {
                            name,
                            amount: amount(f("amount")),
                            due_date: date,
                          });
                          if (profile.notification_preferences?.push)
                            await remind(bill.id, name, date);
                          setForm({});
                          setNotice(
                            t("Reminder saved.", "Recordatorio guardado."),
                          );
                        })
                      }
                    />
                    <Body>
                      {t(
                        "Enable notifications in Settings for device reminders.",
                        "Activa notificaciones en Ajustes para recibir recordatorios.",
                      )}
                    </Body>
                  </Card>
                </>
              )}
            </>
          )}
          {tab === "Learn" && (
            <>
              {selected ? (
                <>
                  <Button
                    secondary
                    label={t("← Learning library", "← Biblioteca")}
                    onPress={() => {
                      setSelected(null);
                      setStep(0);
                      setAnswers([]);
                      setQuizFeedback("");
                    }}
                  />
                  <Card>
                    <Text style={s.label}>
                      {selected.lessons
                        ? t("Course reader", "Lectura del curso")
                        : selected.guide
                          ? t("Investing field guide", "Guía de inversión")
                          : selected.sections
                            ? "The Family Money Trail · " +
                              t("Book ", "Libro ") +
                              selected.number
                            : String(selected.id).startsWith("ff-fiction-")
                              ? t("Original short story", "Cuento original")
                              : t("Reading", "Lectura")}
                    </Text>
                    <Heading>{text(selected, "title")}</Heading>
                    {selected.lessons ? (
                      (() => {
                        const lessons = selected.lessons as Row[],
                          quiz = selected.quiz || [],
                          lesson = lessons[step];
                        return lesson ? (
                          <>
                            <Text style={s.label}>
                              {step + 1} / {lessons.length}
                            </Text>
                            <Progress value={(step + 1) / lessons.length} />
                            <Heading>{text(lesson, "title")}</Heading>
                            <Body>{text(lesson, "body")}</Body>
                            <Button
                              disabled={busy}
                              label={t(
                                "Complete lesson →",
                                "Completar lección →",
                              )}
                              onPress={() =>
                                run(async () => {
                                  const old = data.course_progress.find(
                                    (r) => r.course_id === selected.id,
                                  );
                                  if (!old?.completed_at)
                                    await st.save("course_progress", {
                                      ...(old
                                        ? { id: old.id }
                                        : { course_id: selected.id }),
                                      completed_lessons: Array.from(
                                        new Set([
                                          ...(old?.completed_lessons || []),
                                          step,
                                        ]),
                                      ),
                                    });
                                  setStep(step + 1);
                                })
                              }
                            />
                          </>
                        ) : (
                          <>
                            <Heading>
                              {t(
                                "Put your knowledge into practice",
                                "Pon en práctica lo aprendido",
                              )}
                            </Heading>
                            {quiz.map((q: Row, i: number) => (
                              <View key={i} style={{ gap: 10 }}>
                                <Body>{text(q, "question")}</Body>
                                {(es
                                  ? q.options_es || q.options
                                  : q.options
                                ).map((o: string, j: number) => (
                                  <Button
                                    key={j}
                                    secondary={answers[i] !== j}
                                    label={o}
                                    onPress={() => {
                                      const next = [...answers];
                                      next[i] = j;
                                      setAnswers(next);
                                      AsyncStorage.setItem(
                                        `quiz:${profile.id}:${selected.id}`,
                                        JSON.stringify(next),
                                      ).catch((e) => st.setError(e.message));
                                    }}
                                  />
                                ))}
                              </View>
                            ))}
                            <Button
                              disabled={
                                busy ||
                                quiz.some(
                                  (_: unknown, i: number) =>
                                    !Number.isInteger(answers[i]),
                                )
                              }
                              label={
                                quiz.length
                                  ? t("Check answers", "Comprobar respuestas")
                                  : t("Complete course", "Completar curso")
                              }
                              onPress={() =>
                                run(async () => {
                                  if (demo) {
                                    if (
                                      quiz.some(
                                        (q: Row, i: number) =>
                                          answers[i] !==
                                          (q.answerIndex ?? q.correct),
                                      )
                                    ) {
                                      setQuizFeedback(
                                        t(
                                          "Not quite. Review your answers and try again.",
                                          "Casi. Revisa tus respuestas e inténtalo de nuevo.",
                                        ),
                                      );
                                      return;
                                    }
                                    const old = data.course_progress.find(
                                      (r) => r.course_id === selected.id,
                                    );
                                    await st.save("course_progress", {
                                      ...(old ? { id: old.id } : {}),
                                      course_id: selected.id,
                                      completed_lessons: lessons.map(
                                        (_, i) => i,
                                      ),
                                      quiz_score: 100,
                                      completed_at: new Date().toISOString(),
                                    });
                                    if (
                                      selected.is_ambassador_training &&
                                      profile.role !== "mom" &&
                                      !data.ambassador_certifications.some(
                                        (c) => c.module_id === selected.id,
                                      )
                                    )
                                      await st.save(
                                        "ambassador_certifications",
                                        {
                                          module_id: selected.id,
                                          completed_at:
                                            new Date().toISOString(),
                                        },
                                      );
                                  } else {
                                    const result = await supabase!.rpc(
                                      "complete_course",
                                      {
                                        target_course: selected.id,
                                        answers: quiz.map(
                                          (_: unknown, i: number) => answers[i],
                                        ),
                                      },
                                    );
                                    if (result.error) throw result.error;
                                    await st.refresh();
                                    if (!result.data?.completed_at) {
                                      setQuizFeedback(
                                        t(
                                          "Not quite. Review your answers and try again.",
                                          "Casi. Revisa tus respuestas e inténtalo de nuevo.",
                                        ),
                                      );
                                      return;
                                    }
                                  }
                                  setQuizFeedback(
                                    t(
                                      "You did it! Course complete.",
                                      "¡Lo lograste! Curso completado.",
                                    ),
                                  );
                                })
                              }
                            />
                            <Body>{quizFeedback}</Body>
                            {lessons.length > 0 && (
                              <Button
                                secondary
                                label={t("Review lessons", "Repasar lecciones")}
                                onPress={() => setStep(0)}
                              />
                            )}
                          </>
                        );
                      })()
                    ) : selected.sections ? (
                      <View style={{ gap: 15 }}>
                        <Body>
                          {selected.guide && es
                            ? "Edición en español"
                            : es
                              ? "Edición en inglés"
                              : "English edition"}{" "}
                          · {selected.sections[step].label}
                        </Body>
                        <View style={s.row}>
                          {selected.sections.map((sec: Row, i: number) => (
                            <Button
                              key={sec.label}
                              secondary={step !== i}
                              label={sec.label}
                              onPress={() => setStep(i)}
                            />
                          ))}
                        </View>
                        <Heading>{selected.sections[step].title}</Heading>
                        {selected.sections[step].blocks.map(
                          (block: Row, i: number) =>
                            block.kind === "subhead" ? (
                              <Heading key={i}>{block.text}</Heading>
                            ) : (
                              <Body key={i}>
                                {block.text
                                  .split(/(\*\*[^*]+\*\*)/g)
                                  .map((part: string, j: number) =>
                                    part.startsWith("**") ? (
                                      <Text
                                        key={j}
                                        style={{ fontWeight: "700" }}
                                      >
                                        {part.slice(2, -2)}
                                      </Text>
                                    ) : (
                                      part
                                    ),
                                  )}
                              </Body>
                            ),
                        )}
                        {selected.guide ? (
                          <>
                            <Button
                              secondary
                              label={t(
                                "Source: Investor.gov · Stocks",
                                "Fuente: Investor.gov · Acciones",
                              )}
                              onPress={() =>
                                run(() =>
                                  openUrl(
                                    "https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks",
                                  ),
                                )
                              }
                            />
                            <Button
                              label={t(
                                "Open investing lab",
                                "Abrir el laboratorio de inversión",
                              )}
                              onPress={() => go("Practice", "Invest")}
                            />
                          </>
                        ) : (
                          <Button
                            secondary
                            label={t(
                              "Open illustrated book & activities",
                              "Abrir libro ilustrado y actividades",
                            )}
                            onPress={() =>
                              run(() =>
                                openUrl(
                                  (Platform.OS === "web"
                                    ? window.location.origin
                                    : "https://financeforwarddeca.org") +
                                    "/books/chapter-" +
                                    selected.number +
                                    ".pdf#page=" +
                                    selected.activityPage,
                                ),
                              )
                            }
                          />
                        )}
                      </View>
                    ) : (
                      <Body>
                        {text(selected, "body") ||
                          text(selected, "description")}
                      </Body>
                    )}
                  </Card>
                </>
              ) : (
                <LearningLibrary
                  es={es}
                  shelves={[
                    { name: "The Family Money Trail", rows: chapterBooks },
                    {
                      name: t("Investing field guides", "Guías de inversión"),
                      rows: [stockBook(es)],
                    },
                    {
                      name: t("Courses", "Cursos"),
                      rows: data.courses.filter(
                        (r) => !r.is_ambassador_training,
                      ),
                    },
                    {
                      name: t("Original fiction", "Ficción original"),
                      rows: libraryFiction,
                    },
                    {
                      name: t("Screening room", "Sala de video"),
                      rows: data.videos,
                    },
                    { name: t("Field guides", "Guías"), rows: data.brochures },
                    {
                      name: t("Periodicals", "Revistas"),
                      rows: data.newsletters,
                    },
                  ]}
                  title={(r) => text(r, "title")}
                  complete={(r) =>
                    data.course_progress.some(
                      (p) => p.course_id === r.id && p.completed_at,
                    )
                  }
                  open={(r) =>
                    run(async () => {
                      if (
                        r.guide ||
                        chapterBooks.some((book) => book.id === r.id)
                      ) {
                        setSelected(r);
                        setStep(0);
                        return;
                      }
                      if (libraryFiction.some((book) => book.id === r.id)) {
                        setSelected(r);
                        return;
                      }
                      if (r.video_url || r.pdf_url) {
                        await openUrl(r.video_url || r.pdf_url);
                        if (!demo) {
                          const result = await supabase!.rpc(
                            "record_content_event",
                            {
                              content_type: r.video_url ? "video" : "brochure",
                              content_id: r.id,
                            },
                          );
                          if (result.error) throw result.error;
                        }
                      } else await openCourse(r);
                    })
                  }
                />
              )}
            </>
          )}
          {tab === "Practice" && (
            <PracticeScreen
              language={language}
              initialMode={practiceMode}
              onOpenGuide={() => {
                go("Learn");
                setSelected(stockBook(es));
                setStep(0);
              }}
            />
          )}
          {tab === "Workshops" && (
            <>
              <Button
                secondary
                label={t("← Settings", "← Ajustes")}
                onPress={() => go("More")}
              />
              <View style={sectionChrome.summary}>
                <Text style={sectionChrome.summaryKicker}>
                  {t("LEARN TOGETHER / NEAR YOU", "APRENDER JUNTAS / CERCA DE TI")}
                </Text>
                <Text style={sectionChrome.summaryValue}>
                  {upcomingWorkshops.length}
                </Text>
                <Text style={sectionChrome.summaryDetail}>
                  {t("free workshops matching your selection", "talleres gratuitos según tus filtros")}
                </Text>
              </View>
              <Pills
                values={[
                  t("All workshops", "Todos los talleres"),
                  t("My workshops", "Mis talleres"),
                ]}
                value={filter || t("All workshops", "Todos los talleres")}
                onChange={setFilter}
              />
              <Pills
                values={[t("All cities", "Todas las ciudades"), ...cities]}
                value={city}
                onChange={setCity}
              />
              {upcomingWorkshops.map((w) => {
                const registration = data.registrations.find(
                  (r) => r.workshop_id === w.id,
                );
                return (
                  <Card key={w.id}>
                    <View style={[s.row, { alignItems: "flex-start", gap: 16 }]}>
                      <View style={sectionChrome.eventDate}>
                        <Text style={sectionChrome.eventMonth}>
                          {new Date(w.date).toLocaleDateString(es ? "es-US" : "en-US", { month: "short" })}
                        </Text>
                        <Text style={sectionChrome.eventDay}>{new Date(w.date).getDate()}</Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 180, gap: 5 }}>
                        <Text style={sectionChrome.itemEyebrow}>{registration ? t("YOUR SPOT IS SAVED", "TU LUGAR ESTÁ RESERVADO") : t("FREE COMMUNITY WORKSHOP", "TALLER COMUNITARIO GRATIS")}</Text>
                        <Heading>{w.title}</Heading>
                        <Body>{w.city} · {new Date(w.date).toLocaleTimeString(es ? "es-US" : "en-US", { hour: "numeric", minute: "2-digit" })}</Body>
                      </View>
                    </View>
                    <Body>{w.description}</Body>
                    <View style={sectionChrome.detailStrip}>
                      <Ionicons
                        name="location-outline"
                        size={20}
                        color={colors.primary}
                      />
                      <Text style={[s.body, { flex: 1 }]}>{w.location}</Text>
                    </View>
                    <Button
                      secondary
                      label={t("Directions", "Cómo llegar")}
                      onPress={() =>
                        run(() =>
                          openUrl(
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w.address || w.location + " " + w.city)}`,
                          ),
                        )
                      }
                    />
                    {registration ? (
                      <>
                        <Heading>
                          {t("You’re registered", "Inscripción confirmada")}
                        </Heading>
                        <Body>
                          {t(
                            "We look forward to seeing you.",
                            "Esperamos verte pronto.",
                          )}
                        </Body>
                        <Button
                          secondary
                          label={t("Cancel RSVP", "Cancelar inscripción")}
                          onPress={() =>
                            remove("registrations", registration.id)
                          }
                        />
                      </>
                    ) : (
                      <Button
                        disabled={busy}
                        label={t(
                          "Save my free spot →",
                          "Reservar mi lugar gratis →",
                        )}
                        onPress={() =>
                          run(async () => {
                            if (demo)
                              await st.save("registrations", {
                                workshop_id: w.id,
                                status: "confirmed",
                              });
                            else {
                              const r = await supabase!.rpc(
                                "register_free_workshop",
                                { workshop_id: w.id },
                              );
                              if (r.error) throw r.error;
                              await st.refresh();
                            }
                            setNotice(
                              t("You’re on the list!", "¡Estás en la lista!"),
                            );
                          })
                        }
                      />
                    )}
                  </Card>
                );
              })}
              {!upcomingWorkshops.length && (
                <Body>
                  {t(
                    "No upcoming workshops match these filters. Try another city or choose All workshops.",
                    "No hay talleres próximos con estos filtros. Elige otra ciudad o Todos los talleres.",
                  )}
                </Body>
              )}
            </>
          )}
          {tab === "Community" &&
            (() => {
              const topics = ["general", "budgeting", "debt", "saving"];
              const names: Record<string, string> = {
                all: t("All topics", "Todos los temas"),
                general: t("General", "General"),
                budgeting: t("Budgeting", "Presupuesto"),
                debt: t("Debt", "Deudas"),
                saving: t("Saving", "Ahorro"),
                stories: t("Stories", "Historias"),
              };
              const active = filter || "all";
              const blocked = new Set(
                data.community_blocks.map((b) => b.blocked_user_id),
              );
              const visible = (r: Row) =>
                (!r.hidden || r.user_id === profile.id) &&
                !blocked.has(r.user_id);
              const author = (r: Row) =>
                r.user_id === profile.id
                  ? t("You", "Tú")
                  : demo && r.sample
                    ? sampleNames[Number(String(r.user_id).split("-").pop())] ||
                      t("Sample participant", "Participante de ejemplo")
                    : t("Community member", "Miembro de la comunidad");
              const comments = (id: string) =>
                data.forum_comments.filter(
                  (c) => c.post_id === id && visible(c),
                );
              const votes = (id: string) =>
                data.forum_likes.filter((l) => l.post_id === id).length;
              const posts = data.forum_posts
                .filter(
                  (p) =>
                    visible(p) && (active === "all" || active === p.category),
                )
                .sort(
                  (a, b) =>
                    (sort === "top" ? votes(b.id) - votes(a.id) : 0) ||
                    (Date.parse(b.created_at) || 0) -
                      (Date.parse(a.created_at) || 0),
                );
              const pill = (
                label: string,
                press: () => void,
                selected = false,
                acc = label,
                disabled = false,
              ) => (
                <Pressable
                  key={acc}
                  accessibilityRole="button"
                  accessibilityLabel={acc}
                  accessibilityState={{ selected, disabled }}
                  disabled={disabled}
                  onPress={press}
                  style={{
                    paddingHorizontal: 13,
                    minHeight: 40,
                    justifyContent: "center",
                    borderRadius: 20,
                    backgroundColor: selected ? colors.primary : colors.canvas,
                    borderWidth: 1,
                    borderColor: colors.line,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: selected ? colors.white : colors.ink,
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
              return (
                <>
                  <View style={board.header}>
                    <View style={board.banner}>
                      <Text style={board.bannerType}>
                        FINANCE FORWARD / COMMUNITY
                      </Text>
                    </View>
                    <View style={board.identity}>
                      <View style={board.avatar}>
                        <Text style={board.initials}>ff</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text accessibilityRole="header" style={board.heading}>
                          f/FinanceForward
                        </Text>
                        <Text style={s.label}>
                          {t(
                            "Community discussions",
                            "Conversaciones de la comunidad",
                          )}
                        </Text>
                      </View>
                    </View>
                    <Body>
                      {demo
                        ? t(
                            "Sample conversations are fictional, including their starter replies and votes. Your activity stays on this device.",
                            "Las conversaciones de muestra, sus respuestas y sus votos iniciales son ficticios. Tu actividad se guarda en este dispositivo.",
                          )
                        : t(
                            "Ask a question, share a small win, or join a discussion.",
                            "Haz una pregunta, comparte un logro o participa en una conversación.",
                          )}
                    </Body>
                  </View>
                  <View style={s.row}>
                    {["all", ...topics, "stories"].map((k) =>
                      pill(
                        names[k],
                        () => {
                          setFilter(k);
                          setThread("");
                          setMenu("");
                          setComposing(false);
                        },
                        active === k,
                      ),
                    )}
                  </View>
                  {active === "stories" ? (
                    data.success_stories.map((r) => (
                      <Card key={r.id}>
                        <Heading>{r.title}</Heading>
                        <Body>{r.body}</Body>
                      </Card>
                    ))
                  ) : (
                    <>
                      <View
                        style={[s.row, { justifyContent: "space-between" }]}
                      >
                        <View style={s.row}>
                          {pill(
                            t("New", "Nuevas"),
                            () => setSort("new"),
                            sort === "new",
                          )}
                          {pill(
                            t("Top", "Más votadas"),
                            () => setSort("top"),
                            sort === "top",
                          )}
                        </View>
                        {pill(
                          composing
                            ? t("Close composer", "Cerrar editor")
                            : t("＋ Create post", "＋ Crear publicación"),
                          () => {
                            setComposing(!composing);
                            if (!composing)
                              setForm((o) => ({
                                ...o,
                                postTopic: topics.includes(active)
                                  ? active
                                  : "general",
                              }));
                          },
                          true,
                        )}
                      </View>
                      {pill(
                        t("Community rules", "Normas de la comunidad"),
                        () => setRules(!rules),
                      )}
                      {rules && (
                        <Body>
                          {t(
                            "Be kind. Don’t share private information or post harassment, threats or scams. Use Post options to report or block.",
                            "Sé amable. No compartas información privada, acoso, amenazas ni estafas. Usa las opciones de publicación para reportar o bloquear.",
                          )}
                        </Body>
                      )}
                      {composing && (
                        <Card>
                          <Heading>
                            {t("Start a discussion", "Inicia una conversación")}
                          </Heading>
                          <Body>
                            {t(
                              "Be kind. No harassment, threats, scams, or private information about others. New posts and replies are reviewed before publication. Report harmful content or block its author.",
                              "Sé amable. No publiques acoso, amenazas, estafas ni información privada de otras personas. Las publicaciones y respuestas nuevas se revisan antes de publicarse. Reporta contenido dañino o bloquea a su autor.",
                            )}
                          </Body>
                          <Pills
                            values={["general", "budgeting", "debt", "saving"]}
                            value={f("postTopic") || "general"}
                            onChange={(v) =>
                              setForm((o) => ({ ...o, postTopic: v }))
                            }
                          />
                          {input(
                            "title",
                            t(
                              "A question or a small win",
                              "Una pregunta o un pequeño logro",
                            ),
                          )}
                          {input(
                            "body",
                            t(
                              "Share with the community",
                              "Comparte con la comunidad",
                            ),
                            false,
                            true,
                          )}
                          <Button
                            disabled={busy}
                            label={t("Share post", "Publicar")}
                            onPress={() =>
                              run(async () => {
                                if (!f("title").trim() || !f("body").trim())
                                  throw new Error(
                                    t(
                                      "Add a title and message.",
                                      "Agrega título y mensaje.",
                                    ),
                                  );
                                await save("forum_posts", {
                                  title: f("title").trim(),
                                  body: f("body").trim(),
                                  category: f("postTopic") || "general",
                                });
                                setFilter(f("postTopic") || "general");
                                setSort("new");
                                setComposing(false);
                              })
                            }
                          />
                        </Card>
                      )}
                      <View style={board.feed}>
                        {posts.map((p) => {
                          const mine = data.forum_likes.some(
                            (l) =>
                              l.post_id === p.id && l.user_id === profile.id,
                          );
                          return (
                            <View key={p.id} style={board.post}>
                              <View style={board.rail}>
                                {" "}
                                <Pressable
                                  accessibilityRole="button"
                                  accessibilityLabel={
                                    mine
                                      ? t("Remove upvote", "Quitar voto")
                                      : t("Upvote", "Votar")
                                  }
                                  accessibilityState={{ selected: mine }}
                                  disabled={busy}
                                  style={{
                                    minHeight: 56,
                                    paddingHorizontal: 3,
                                    width: 46,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: 20,
                                    backgroundColor: mine
                                      ? colors.secondary
                                      : colors.canvas,
                                  }}
                                  onPress={() =>
                                    run(async () => {
                                      const like = data.forum_likes.find(
                                        (l) =>
                                          l.post_id === p.id &&
                                          l.user_id === profile.id,
                                      );
                                      if (like)
                                        await st.remove("forum_likes", like.id);
                                      else
                                        await st.save("forum_likes", {
                                          post_id: p.id,
                                        });
                                    })
                                  }
                                >
                                  <Text
                                    style={{
                                      textAlign: "center",
                                      color: colors.primary,
                                      fontWeight: "700",
                                    }}
                                  >
                                    ↑{"\n"}
                                    {votes(p.id)}
                                  </Text>
                                </Pressable>
                              </View>
                              <View style={board.postBody}>
                                <View
                                  style={[
                                    s.row,
                                    { justifyContent: "space-between" },
                                  ]}
                                >
                                  <Text style={s.label}>
                                    f/{names[p.category] || p.category} ·{" "}
                                    {author(p)}
                                    {demo && (p.sample || p.id === "p1")
                                      ? t(" · Sample", " · Ejemplo")
                                      : ""}
                                  </Text>
                                  {pill(
                                    "•••",
                                    () => setMenu(menu === p.id ? "" : p.id),
                                    false,
                                    t("Post options: ", "Opciones: ") + p.title,
                                  )}
                                </View>
                                <Pressable
                                  accessibilityRole="button"
                                  accessibilityLabel={p.title}
                                  onPress={() =>
                                    setThread(thread === p.id ? "" : p.id)
                                  }
                                >
                                  <Heading>
                                    {es ? p.title_es || p.title : p.title}
                                  </Heading>
                                </Pressable>
                                <Body>{es ? p.body_es || p.body : p.body}</Body>
                                {p.hidden && (
                                  <Body>
                                    {t(
                                      "Awaiting moderation",
                                      "Pendiente de moderación",
                                    )}
                                  </Body>
                                )}
                                <View style={s.row}>
                                  {pill(
                                    t("Replies", "Respuestas") +
                                      " · " +
                                      comments(p.id).length,
                                    () =>
                                      setThread(thread === p.id ? "" : p.id),
                                    thread === p.id,
                                  )}
                                </View>
                                {menu === p.id && (
                                  <View style={{ gap: 6 }}>
                                    {p.user_id === profile.id && (
                                      <Button
                                        secondary
                                        label={t("Delete", "Eliminar")}
                                        onPress={() =>
                                          remove("forum_posts", p.id)
                                        }
                                      />
                                    )}{" "}
                                    {p.user_id !== profile.id && (
                                      <Button
                                        secondary
                                        disabled={busy}
                                        label={t(
                                          "Block author",
                                          "Bloquear autor",
                                        )}
                                        onPress={() =>
                                          run(async () => {
                                            await st.save("community_blocks", {
                                              blocked_user_id: p.user_id,
                                            });
                                          })
                                        }
                                      />
                                    )}
                                    {p.user_id !== profile.id && (
                                      <Button
                                        secondary
                                        disabled={busy}
                                        label={t(
                                          "Report post",
                                          "Reportar publicación",
                                        )}
                                        onPress={() =>
                                          run(async () => {
                                            if (!demo) {
                                              const r = await supabase!.rpc(
                                                "report_forum",
                                                {
                                                  target_id: p.id,
                                                  is_comment: false,
                                                },
                                              );
                                              if (r.error) throw r.error;
                                            }
                                            setNotice(
                                              demo
                                                ? t(
                                                    "Demo report noted. No report was sent.",
                                                    "Reporte demo registrado. No se envió ningún reporte.",
                                                  )
                                                : t(
                                                    "Report sent for review.",
                                                    "Reporte enviado para revisión.",
                                                  ),
                                            );
                                          })
                                        }
                                      />
                                    )}{" "}
                                    {(profile.role === "ambassador" ||
                                      profile.role === "admin") && (
                                      <Button
                                        secondary
                                        label={t(
                                          "Hide post (moderator)",
                                          "Ocultar publicación (moderación)",
                                        )}
                                        onPress={() =>
                                          run(async () => {
                                            if (demo)
                                              await st.save("forum_posts", {
                                                id: p.id,
                                                hidden: true,
                                              });
                                            else {
                                              const r = await supabase!.rpc(
                                                "moderate_forum",
                                                {
                                                  target_id: p.id,
                                                  is_comment: false,
                                                  hide: true,
                                                },
                                              );
                                              if (r.error) throw r.error;
                                              await st.refresh();
                                            }
                                          })
                                        }
                                      />
                                    )}
                                  </View>
                                )}
                                {thread === p.id && (
                                  <View
                                    style={{
                                      gap: 10,
                                      borderTopWidth: 1,
                                      borderColor: colors.line,
                                      paddingTop: 14,
                                    }}
                                  >
                                    {comments(p.id).map((c) => (
                                      <View
                                        key={c.id}
                                        style={{
                                          borderLeftWidth: 1,
                                          borderLeftColor: colors.primary,
                                          paddingLeft: 12,
                                        }}
                                      >
                                        <Text style={s.label}>
                                          {author(c)}
                                          {c.sample
                                            ? t(" · Sample", " · Ejemplo")
                                            : ""}
                                        </Text>
                                        <Body>
                                          {es ? c.body_es || c.body : c.body}
                                        </Body>
                                        {c.hidden && (
                                          <Body>
                                            {t(
                                              "Not public · awaiting moderation",
                                              "No es pública · pendiente de moderación",
                                            )}
                                          </Body>
                                        )}
                                        {c.user_id !== profile.id && (
                                          <>
                                            <Button
                                              secondary
                                              disabled={busy}
                                              label={t(
                                                "Report reply",
                                                "Reportar respuesta",
                                              )}
                                              onPress={() =>
                                                run(async () => {
                                                  if (!demo) {
                                                    const r =
                                                      await supabase!.rpc(
                                                        "report_forum",
                                                        {
                                                          target_id: c.id,
                                                          is_comment: true,
                                                        },
                                                      );
                                                    if (r.error) throw r.error;
                                                  }
                                                  setNotice(
                                                    demo
                                                      ? t(
                                                          "Demo report noted. No report was sent.",
                                                          "Reporte de ejemplo; no se envió.",
                                                        )
                                                      : t(
                                                          "Reply reported for review.",
                                                          "Respuesta reportada para revisión.",
                                                        ),
                                                  );
                                                })
                                              }
                                            />
                                            <Button
                                              secondary
                                              disabled={busy}
                                              label={t(
                                                "Block reply author",
                                                "Bloquear autor de respuesta",
                                              )}
                                              onPress={() =>
                                                run(async () => {
                                                  await st.save(
                                                    "community_blocks",
                                                    {
                                                      blocked_user_id:
                                                        c.user_id,
                                                    },
                                                  );
                                                })
                                              }
                                            />
                                          </>
                                        )}
                                      </View>
                                    ))}
                                    {input(
                                      "reply" + p.id,
                                      t(
                                        "Add a kind reply",
                                        "Agrega una respuesta amable",
                                      ),
                                    )}
                                    <Button
                                      secondary
                                      disabled={busy || p.hidden}
                                      label={t("Reply", "Responder")}
                                      onPress={() =>
                                        run(async () => {
                                          if (!f("reply" + p.id).trim())
                                            throw new Error(
                                              t(
                                                "Write a reply first.",
                                                "Escribe una respuesta.",
                                              ),
                                            );
                                          await save("forum_comments", {
                                            post_id: p.id,
                                            body: f("reply" + p.id).trim(),
                                          });
                                        })
                                      }
                                    />
                                  </View>
                                )}
                              </View>
                            </View>
                          );
                        })}
                      </View>
                      {!posts.length && (
                        <Body>
                          {t(
                            "No discussions in this topic yet. Start the first one.",
                            "Todavía no hay conversaciones en este tema. Inicia la primera.",
                          )}
                        </Body>
                      )}
                    </>
                  )}
                </>
              );
            })()}
          {tab === "More" && (
            <>
              <View style={moreStyles.heading}>
                <Text style={moreStyles.eyebrow}>{t("YOUR SPACE / YOUR WAY", "TU ESPACIO / A TU MANERA")}</Text>
                <Text accessibilityRole="header" style={moreStyles.title}>{t("Settings.", "Ajustes.")}</Text>
                <Text style={moreStyles.intro}>{t("Make the app feel right for you, and keep the things you need close.", "Adapta la aplicación a ti y ten a mano lo que necesitas.")}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={t("Manage profile and account", "Administrar perfil y cuenta")} onPress={() => go("Settings")} style={moreStyles.profileCard}>
                <View style={[s.row, { gap: 15, alignItems: "center" }]}>
                  <View style={moreStyles.profileAvatar}><Text style={moreStyles.profileInitial}>{profile.name?.trim().slice(0, 1).toUpperCase() || "F"}</Text></View>
                  <View style={{ flex: 1, minWidth: 160, gap: 4 }}>
                    <Text style={moreStyles.profileName}>{profile.name || t("Your profile", "Tu perfil")}</Text>
                    <Text style={moreStyles.profileMeta}>{profile.city || t("Choose a city", "Elige una ciudad")} · {profile.role === "mom" ? t("Participant", "Participante") : profile.role === "ambassador" ? t("Ambassador", "Embajadora") : t("Administrator", "Administradora")}</Text>
                  </View>
                  <Text style={moreStyles.profileArrow}>↗</Text>
                </View>
                <View style={moreStyles.profileRule} />
                <View style={[s.row, { justifyContent: "space-between" }]}>
                  <Text style={moreStyles.profileStatus}>{demo ? t("● DEMO · SAVED ON THIS DEVICE", "● DEMO · GUARDADO EN ESTE DISPOSITIVO") : t("● LIVE ACCOUNT · SYNCED ONLINE", "● CUENTA REAL · SINCRONIZADA")}</Text>
                  <Text style={moreStyles.profileAction}>{t("EDIT PROFILE", "EDITAR PERFIL")}</Text>
                </View>
              </Pressable>
              <View style={{ flexDirection: width >= 850 ? "row" : "column", alignItems: "flex-start", gap: 20 }}>
                <View style={{ flex: width >= 850 ? 1.25 : undefined, width: width < 850 ? "100%" : undefined }}>
                  <MorePreferences
                    es={es}
                    language={(v) => run(() => st.setLanguage(v === "Español" ? "es" : "en"))}
                  />
                </View>
                <View style={{ flex: width >= 850 ? 0.85 : undefined, width: width < 850 ? "100%" : undefined, gap: 20 }}>
              <View style={settingsStyles.section}>
                <Text
                  accessibilityRole="header"
                  style={settingsStyles.sectionTitle}
                >
                  {t("Account & privacy", "Cuenta y privacidad")}
                </Text>
                <SettingsRow
                  icon="people-outline"
                  title={t("Profile, notifications & data", "Perfil, notificaciones y datos")}
                  detail={t("Edit details, review privacy, or get help", "Edita tus datos, revisa la privacidad o pide ayuda")}
                  onPress={() => go("Settings")}
                />
              </View>
              <View style={settingsStyles.section}>
                <Text accessibilityRole="header" style={settingsStyles.sectionTitle}>{t("Explore nearby", "Explora cerca de ti")}</Text>
                <Text style={settingsStyles.sectionIntro}>{t("The rest of Finance Forward is still one tap away.", "El resto de Finance Forward sigue a un toque de distancia.")}</Text>
                <SettingsRow
                  icon="calendar-outline"
                  title={t("Free workshops", "Talleres gratuitos")}
                  detail={t(
                    "Practice with neighbors in your city",
                    "Practica con personas de tu ciudad",
                  )}
                  onPress={() => go("Workshops")}
                />
                <View style={settingsStyles.divider} />
                <SettingsRow
                  icon="location-outline"
                  title={t("Local resources", "Recursos locales")}
                  detail={t(
                    "Find support near your city",
                    "Encuentra apoyo cerca de tu ciudad",
                  )}
                  onPress={() => go("Resources")}
                />
                {(profile.role === "ambassador" ||
                  profile.role === "admin") && (
                  <>
                    <View style={settingsStyles.divider} />
                    <SettingsRow
                      icon="ribbon-outline"
                      title={t("Ambassador portal", "Portal de embajadoras")}
                      detail={t(
                        "Training and workshop check-in",
                        "Formación y registro de asistencia",
                      )}
                      onPress={() => go("Ambassador")}
                    />
                  </>
                )}
              </View>
                </View>
              </View>
            </>
          )}
          {tab === "Resources" && (
            <>
              <Button
                secondary
                label={t("← Settings", "← Ajustes")}
                onPress={() => go("More")}
              />
              <View style={sectionChrome.summary}>
                <Text style={sectionChrome.summaryKicker}>
                  {t("LOCAL SUPPORT / FIND YOUR NEXT STEP", "APOYO LOCAL / TU SIGUIENTE PASO")}
                </Text>
                <Text style={sectionChrome.summaryValue}>{data.resources.length}</Text>
                <Text style={sectionChrome.summaryDetail}>
                  {t("services in the directory · Search by name or category below.", "servicios en el directorio · Busca por nombre o categoría.")}
                </Text>
              </View>
              {input(
                "search",
                t("Search name or category", "Buscar nombre o categoría"),
              )}
              <Pills
                values={[t("All cities", "Todas las ciudades"), ...cities]}
                value={city}
                onChange={setCity}
              />
              <Button
                secondary
                label={
                  map ? t("List view", "Ver lista") : t("Map view", "Ver mapa")
                }
                onPress={() => setMap(!map)}
              />
              {(() => {
                const rows = data.resources.filter(
                  (r) =>
                    (!cities.includes(city) || r.city === city) &&
                    `${r.name} ${r.category}`
                      .toLowerCase()
                      .includes(f("search").toLowerCase()),
                );
                return (
                  <>
                    {map && (
                      <ResourceMap
                        key={city}
                        rows={rows.map((r) => ({
                          ...r,
                          lat: r.latitude ?? r.lat,
                          lng: r.longitude ?? r.lng,
                        }))}
                      />
                    )}{" "}
                    {!rows.length && (
                      <Body>
                        {t(
                          "No matches. Try another city or search.",
                          "Sin resultados. Prueba otra ciudad o búsqueda.",
                        )}
                      </Body>
                    )}
                    {rows.map((r) => (
                      <Card key={r.id}>
                        <View style={[s.row, { justifyContent: "space-between" }]}>
                          <Text style={sectionChrome.itemEyebrow}>{r.category}</Text>
                          <Text style={[sectionChrome.itemEyebrow, { color: "#6E5A63" }]}>{r.city}</Text>
                        </View>
                        <Heading>{r.name}</Heading>
                        <Body>{r.description}</Body>
                        <View style={sectionChrome.detailStrip}>
                          <Ionicons name="location-outline" size={19} color={colors.primary} />
                          <Text style={[s.body, { flex: 1, fontSize: 14 }]}>{r.address}</Text>
                        </View>
                        {r.phone && (
                          <Button
                            secondary
                            label={`${t("Call", "Llamar")} ${r.phone}`}
                            onPress={() =>
                              run(() =>
                                openUrl(
                                  `tel:${String(r.phone).replace(/[^+\d]/g, "")}`,
                                ),
                              )
                            }
                          />
                        )}
                        <Button
                          secondary
                          label={t("Directions", "Cómo llegar")}
                          onPress={() =>
                            run(() =>
                              openUrl(
                                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.address + " " + r.city)}`,
                              ),
                            )
                          }
                        />
                      </Card>
                    ))}
                  </>
                );
              })()}
            </>
          )}
          {tab === "Ambassador" &&
            (profile.role === "ambassador" || profile.role === "admin") && (
              <>
                <Button
                  secondary
                  label={t("← Settings", "← Ajustes")}
                  onPress={() => go("More")}
                />
                <Card>
                  <Heading>
                    {t(
                      "Training and certifications",
                      "Formación y certificaciones",
                    )}
                  </Heading>
                  <Body>
                    {t(
                      "Complete each training course to earn its completion certificate.",
                      "Completa cada curso de formación para obtener su certificado.",
                    )}
                  </Body>
                  <Heading>
                    {data.ambassador_certifications.length}{" "}
                    {t("certifications", "certificaciones")}
                  </Heading>
                  <Progress
                    value={
                      data.ambassador_certifications.length /
                      Math.max(
                        1,
                        data.courses.filter((c) => c.is_ambassador_training)
                          .length,
                      )
                    }
                  />
                </Card>
                {data.courses
                  .filter((c) => c.is_ambassador_training)
                  .map((c) => (
                    <Card key={c.id}>
                      <Heading>{text(c, "title")}</Heading>
                      <Button
                        label={t("Start training", "Comenzar formación")}
                        onPress={() => {
                          setTab("Learn");
                          run(() => openCourse(c));
                        }}
                      />
                    </Card>
                  ))}
                <Heading>
                  {t("Workshop check-in", "Registro de asistencia")}
                </Heading>
                {data.workshops.map((w) => (
                  <Card key={w.id}>
                    <Heading>{w.title}</Heading>
                    <Body>{w.city}</Body>
                    <Button
                      secondary
                      label={t("Load attendees", "Cargar asistentes")}
                      onPress={() =>
                        run(async () => {
                          if (demo)
                            setSelected({
                              ...w,
                              attendees: [
                                {
                                  registration_id: "demo-attendee",
                                  name: "Maya Johnson",
                                  checked_in_at: null,
                                },
                              ],
                            });
                          else {
                            const r = await supabase!.rpc(
                              "workshop_attendees",
                              { target_workshop: w.id },
                            );
                            if (r.error) throw r.error;
                            setSelected({ ...w, attendees: r.data });
                          }
                        })
                      }
                    />
                    {selected?.id === w.id && (
                      <>
                        {input(
                          "attendee",
                          t("Find attendee", "Buscar asistente"),
                        )}
                        {selected.attendees
                          .filter((a: Row) =>
                            a.name
                              .toLowerCase()
                              .includes(f("attendee").toLowerCase()),
                          )
                          .map((a: Row) => (
                            <View key={a.registration_id} style={s.row}>
                              <Body>{a.name}</Body>
                              <Button
                                disabled={busy || !!a.checked_in_at}
                                label={
                                  a.checked_in_at
                                    ? "✓"
                                    : t("Check in", "Registrar")
                                }
                                onPress={() =>
                                  run(async () => {
                                    if (!demo) {
                                      const r = await supabase!.rpc(
                                        "check_in_registration",
                                        { registration_id: a.registration_id },
                                      );
                                      if (r.error) throw r.error;
                                    }
                                    setSelected({
                                      ...selected,
                                      attendees: selected.attendees.map(
                                        (r: Row) =>
                                          r.registration_id ===
                                          a.registration_id
                                            ? {
                                                ...r,
                                                checked_in_at:
                                                  new Date().toISOString(),
                                              }
                                            : r,
                                      ),
                                    });
                                  })
                                }
                              />
                            </View>
                          ))}
                      </>
                    )}
                  </Card>
                ))}
              </>
            )}
          {tab === "Settings" && (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("Back to Settings", "Volver a Ajustes")}
                onPress={() => go("More")}
                style={{
                  alignSelf: "flex-start",
                  minHeight: 44,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Ionicons name="arrow-back" size={19} color={colors.primary} />
                <Text
                  style={{
                    color: colors.primary,
                    fontSize: 14,
                    fontWeight: "700",
                  }}
                >
                  {t("Back to Settings", "Volver a Ajustes")}
                </Text>
              </Pressable>
              <View style={settingsStyles.hero}>
                <View style={settingsStyles.heroTop}>
                  <View style={settingsStyles.avatar}>
                    <Text style={settingsStyles.avatarText}>
                      {profile.name?.trim().slice(0, 1).toUpperCase() || "F"}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={settingsStyles.heroName}>{profile.name}</Text>
                    <Text style={settingsStyles.heroMeta}>
                      {profile.city || t("Choose a city", "Elige una ciudad")} ·{" "}
                      {profile.role === "mom"
                        ? t("Participant", "Participante")
                        : profile.role === "ambassador"
                          ? t("Ambassador", "Embajadora")
                          : t("Administrator", "Administradora")}
                    </Text>
                  </View>
                </View>
                <View style={settingsStyles.status}>
                  <Text style={settingsStyles.statusText}>
                    {demo
                      ? t(
                          "Demo · saved on this device",
                          "Demo · guardado en este dispositivo",
                        )
                      : t(
                          "Live account · synced online",
                          "Cuenta real · sincronizada en línea",
                        )}
                  </Text>
                </View>
              </View>
              <View style={settingsStyles.section}>
                <Text
                  accessibilityRole="header"
                  style={settingsStyles.sectionTitle}
                >
                  {t("Personal details", "Datos personales")}
                </Text>
                <Text style={settingsStyles.sectionIntro}>
                  {t(
                    "Keep these details current so nearby workshops and resources fit you.",
                    "Mantén tus datos actualizados para encontrar talleres y recursos cercanos.",
                  )}
                </Text>
                <Field
                  label={t("Name", "Nombre")}
                  value={form.name ?? profile.name}
                  onChange={(v) => setForm((o) => ({ ...o, name: v }))}
                />
                <Text style={settingsStyles.groupLabel}>
                  {t("Your city", "Tu ciudad")}
                </Text>
                <Pills
                  values={cities}
                  value={form.city ?? profile.city ?? "Austin"}
                  onChange={(v) => setForm((o) => ({ ...o, city: v }))}
                />
                <Field
                  label={t(
                    "What are you working toward?",
                    "¿Cuáles son tus metas?",
                  )}
                  value={form.goals ?? (profile.goals || []).join(", ")}
                  onChange={(v) => setForm((o) => ({ ...o, goals: v }))}
                />
                <Text style={settingsStyles.fieldHint}>
                  {t(
                    "Separate goals with commas. You can change these any time.",
                    "Separa las metas con comas. Puedes cambiarlas cuando quieras.",
                  )}
                </Text>
                <Button
                  disabled={busy}
                  label={t("Save profile", "Guardar perfil")}
                  onPress={() =>
                    run(async () => {
                      if (!(form.name ?? profile.name).trim())
                        throw new Error(
                          t("Enter your name.", "Ingresa tu nombre."),
                        );
                      await st.updateProfile({
                        name: form.name ?? profile.name,
                        city: form.city ?? profile.city ?? "Austin",
                        ...(form.goals !== undefined
                          ? {
                              goals: form.goals
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : {}),
                      });
                      setNotice(t("Profile saved.", "Perfil guardado."));
                    })
                  }
                />
              </View>
              <View style={settingsStyles.section}>
                <Text
                  accessibilityRole="header"
                  style={settingsStyles.sectionTitle}
                >
                  {t("Preferences", "Preferencias")}
                </Text>
                <View style={[s.row, { justifyContent: "space-between" }]}>
                  <Text style={settingsStyles.groupLabel}>
                    {t("Dark mode", "Modo oscuro")}
                  </Text>
                  <Switch
                    accessibilityLabel={t("Dark mode", "Modo oscuro")}
                    disabled={!appearance.ready}
                    value={appearance.dark}
                    onValueChange={(v) =>
                      appearance.change({ theme: v ? "night" : "plum" })
                    }
                  />
                </View>
                <Text style={settingsStyles.groupLabel}>
                  {t("App language", "Idioma de la aplicación")}
                </Text>
                <Pills
                  values={["English", "Español"]}
                  value={es ? "Español" : "English"}
                  onChange={(v) =>
                    run(() => st.setLanguage(v === "Español" ? "es" : "en"))
                  }
                />
                <View style={settingsStyles.divider} />
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={settingsStyles.groupLabel}>
                      {t("Notifications", "Notificaciones")}
                    </Text>
                    <Text style={settingsStyles.sectionIntro}>
                      {t(
                        "Bill reminders and community updates",
                        "Recordatorios y novedades de la comunidad",
                      )}
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel={t("Notifications", "Notificaciones")}
                    accessibilityState={{ disabled: busy }}
                    disabled={busy}
                    value={!!profile.notification_preferences?.push}
                    trackColor={{ false: "#CDD9CB", true: "#70A675" }}
                    thumbColor={colors.white}
                    onValueChange={() =>
                      run(async () => {
                        const enabled = !profile.notification_preferences?.push;
                        if (enabled && Platform.OS !== "web")
                          await enableNotifications(
                            demo ? undefined : profile.id,
                          );
                        else if (!enabled) await disableNotifications();
                        await st.updateProfile({
                          notification_preferences: {
                            ...profile.notification_preferences,
                            push: enabled,
                          },
                          ...(!enabled ? { push_token: null } : {}),
                        });
                        setNotice(
                          enabled
                            ? t(
                                Platform.OS === "web"
                                  ? "Preference saved. Enable delivery on your iOS or Android device."
                                  : "Notifications enabled.",
                                Platform.OS === "web"
                                  ? "Preferencia guardada. Activa la entrega en tu dispositivo iOS o Android."
                                  : "Notificaciones activadas.",
                              )
                            : t(
                                "Notifications disabled.",
                                "Notificaciones desactivadas.",
                              ),
                        );
                      })
                    }
                  />
                </View>
                <Text style={settingsStyles.fieldHint}>
                  {Platform.OS === "web"
                    ? t(
                        "Push delivery works on an iOS or Android device.",
                        "Las notificaciones se reciben en iOS o Android.",
                      )
                    : t(
                        "Your device may also ask for permission.",
                        "Tu dispositivo también puede pedir permiso.",
                      )}
                </Text>
              </View>
              <View style={settingsStyles.section}>
                <Text
                  accessibilityRole="header"
                  style={settingsStyles.sectionTitle}
                >
                  {t("Your data", "Tus datos")}
                </Text>
                <View style={settingsStyles.dataCallout}>
                  <Text style={settingsStyles.dataTitle}>
                    {demo
                      ? t("This is a private demo", "Esta es una demo privada")
                      : t(
                          "Your account is connected",
                          "Tu cuenta está conectada",
                        )}
                  </Text>
                  <Text style={settingsStyles.dataBody}>
                    {demo
                      ? t(
                          "Sample changes stay on this device. They do not appear in the live community.",
                          "Los cambios de ejemplo se quedan en este dispositivo. No aparecen en la comunidad real.",
                        )
                      : t(
                          "Your profile and progress are stored in your Finance Forward account.",
                          "Tu perfil y tu progreso se guardan en tu cuenta de Finance Forward.",
                        )}
                  </Text>
                </View>
                {!demo && (
                  <Button
                    secondary
                    disabled={busy}
                    label={t("Refresh my data", "Actualizar mis datos")}
                    onPress={() =>
                      run(async () => {
                        await st.refresh();
                        setNotice(t("Data refreshed.", "Datos actualizados."));
                      })
                    }
                  />
                )}
              </View>
              <View style={settingsStyles.section}>
                <Text
                  accessibilityRole="header"
                  style={settingsStyles.sectionTitle}
                >
                  {t("Help & privacy", "Ayuda y privacidad")}
                </Text>
                <SettingsRow
                  icon="shield-checkmark-outline"
                  title={t("Privacy policy", "Política de privacidad")}
                  disabled={!process.env.EXPO_PUBLIC_PRIVACY_URL}
                  detail={
                    process.env.EXPO_PUBLIC_PRIVACY_URL
                      ? t(
                          "How your information is handled",
                          "Cómo se utiliza tu información",
                        )
                      : t(
                          "Not available in this preview",
                          "No disponible en esta vista previa",
                        )
                  }
                  onPress={() =>
                    run(async () => {
                      const url = process.env.EXPO_PUBLIC_PRIVACY_URL;
                      if (!url)
                        throw new Error(
                          t(
                            "A privacy policy URL must be configured before launch. Demo data stays on your device.",
                            "Configura la URL de privacidad antes del lanzamiento. Los datos demo permanecen en tu dispositivo.",
                          ),
                        );
                      await openUrl(url);
                    })
                  }
                />
                <View style={settingsStyles.divider} />
                <SettingsRow
                  icon="help-circle-outline"
                  title={t("Contact support", "Contactar soporte")}
                  disabled={!process.env.EXPO_PUBLIC_SUPPORT_URL}
                  detail={
                    process.env.EXPO_PUBLIC_SUPPORT_URL
                      ? t(
                          "Questions or trouble using the app",
                          "Preguntas o problemas con la aplicación",
                        )
                      : t(
                          "Not available in this preview",
                          "No disponible en esta vista previa",
                        )
                  }
                  onPress={() =>
                    run(async () => {
                      const url = process.env.EXPO_PUBLIC_SUPPORT_URL;
                      if (!url)
                        throw new Error(
                          t(
                            "Support is not configured in this development build.",
                            "El soporte no está configurado en esta versión de desarrollo.",
                          ),
                        );
                      await openUrl(url);
                    })
                  }
                />
                {data.community_blocks.length > 0 && (
                  <>
                    <View style={settingsStyles.divider} />
                    <Text
                      accessibilityRole="header"
                      style={settingsStyles.groupLabel}
                    >
                      {t("Blocked accounts", "Cuentas bloqueadas")}
                    </Text>
                    <Text style={settingsStyles.sectionIntro}>
                      {t(
                        "Blocked people cannot appear in your community feed.",
                        "Las personas bloqueadas no aparecen en tu comunidad.",
                      )}
                    </Text>
                    {data.community_blocks.map((b, i) => (
                      <Button
                        key={b.id}
                        secondary
                        disabled={busy}
                        label={t(
                          `Unblock account ${i + 1}`,
                          `Desbloquear cuenta ${i + 1}`,
                        )}
                        onPress={() =>
                          run(() => st.remove("community_blocks", b.id))
                        }
                      />
                    ))}
                  </>
                )}
              </View>
              <View style={settingsStyles.section}>
                <Text
                  accessibilityRole="header"
                  style={settingsStyles.sectionTitle}
                >
                  {t("Account", "Cuenta")}
                </Text>
                <SettingsRow
                  icon="log-out-outline"
                  title={t("Sign out", "Cerrar sesión")}
                  disabled={busy}
                  detail={t(
                    "Your saved information will be here when you return",
                    "Tu información guardada estará aquí cuando regreses",
                  )}
                  onPress={() => run(st.logout)}
                />
                <View style={settingsStyles.divider} />
                <SettingsRow
                  icon="trash-outline"
                  destructive
                  title={t("Delete account", "Eliminar cuenta")}
                  disabled={busy}
                  detail={t(
                    "Permanently remove your account and its data",
                    "Eliminar permanentemente tu cuenta y sus datos",
                  )}
                  onPress={() => setConfirmDelete(true)}
                />
                {confirmDelete && (
                  <View style={settingsStyles.danger}>
                    <Text style={settingsStyles.dangerText}>
                      {t(
                        "Permanently delete your account and its data? This cannot be undone.",
                        "¿Eliminar tu cuenta y sus datos permanentemente? No se puede deshacer.",
                      )}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      disabled={busy}
                      style={settingsStyles.dangerButton}
                      onPress={() => run(st.deleteAccount)}
                    >
                      <Text style={settingsStyles.dangerButtonText}>
                        {t(
                          "Yes, permanently delete",
                          "Sí, eliminar permanentemente",
                        )}
                      </Text>
                    </Pressable>
                    <Button
                      secondary
                      label={t("Keep my account", "Conservar mi cuenta")}
                      onPress={() => setConfirmDelete(false)}
                    />
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      <BottomNav
        items={[
          { key: "Home", icon: "home-outline", label: t("Home", "Inicio") },
          {
            key: "Budget",
            icon: "wallet-outline",
            label: t("Money", "Dinero"),
          },
          { key: "Learn", icon: "book-outline", label: t("Learn", "Aprende") },
          {
            key: "Practice",
            icon: "flask-outline",
            label: t("Practice", "Practica"),
          },
          {
            key: "Community",
            icon: "people-outline",
            label: t("Forum", "Foro"),
          },
          { key: "More", icon: "settings-outline", label: t("Settings", "Ajustes") },
        ]}
        selected={navSelected("More") ? "More" : tab}
        onSelect={go}
      />
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <AppearanceProvider>
        <Provider>
          <Screen />
        </Provider>
      </AppearanceProvider>
    </SafeAreaProvider>
  );
}

const board = StyleSheet.create({
  header: {
    gap: 10,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  banner: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.primary,
    borderRadius: 9,
    borderBottomWidth: 4,
    borderBottomColor: colors.accent,
  },
  bannerType: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 11,
    letterSpacing: 1.7,
  },
  identity: { flexDirection: "row", gap: 12, alignItems: "center" },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondary,
  },
  initials: { fontSize: 27, fontWeight: "800", color: colors.primary },
  heading: { fontSize: 24, fontWeight: "800", color: colors.ink },
  feed: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  post: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  rail: {
    width: 50,
    alignItems: "center",
    backgroundColor: colors.canvas,
    paddingTop: 12,
  },
  postBody: { flex: 1, minWidth: 0, padding: 14, gap: 10 },
});
