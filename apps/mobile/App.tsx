import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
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
function Screen() {
  const st = useStore();
  const { data, profile, language, demo } = st;
  const es = language === "es";
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const cash = (n: number) => money(n, language);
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
  useEffect(() => {
    setForm({});
    setSelected(null);
    setTab("Home");
    setNotice("");
    setConfirmDelete(false);
    setAnswers([]);
  }, [profile?.id]);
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
  const go = (next: string) => {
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
        <ActivityIndicator size="large" color={colors.green} />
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
      <SafeAreaView style={s.page}>
        <StatusBar style="dark" />
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={s.row}>
            <View style={s.row}>
              <Ionicons
                name="trending-up-outline"
                size={22}
                color={colors.green}
              />
              <Text
                style={[s.label, { color: colors.green, fontWeight: "700" }]}
              >
                Finance Forward
              </Text>
            </View>
            <Button
              label={es ? "EN" : "ES"}
              secondary
              onPress={() => run(() => st.setLanguage(es ? "en" : "es"))}
            />
          </View>
          <View style={[s.hero, { paddingVertical: 40 }]}>
            <Ionicons
              name="trending-up-outline"
              size={48}
              color={colors.leaf}
            />
            <Text style={[s.title, { color: "white", fontSize: 42 }]}>
              {t(
                "A brighter future.\nOne step at a time.",
                "Un futuro mejor.\nUn paso a la vez.",
              )}
            </Text>
            <Text style={{ color: colors.leaf, fontSize: 17, lineHeight: 25 }}>
              {t(
                "Tools, knowledge, and a community that grows with you. Always free.",
                "Herramientas, conocimientos y una comunidad que crece contigo. Siempre gratis.",
              )}
            </Text>
          </View>
          {error}
          {process.env.EXPO_PUBLIC_APP_MODE !== "production" && (
            <Card>
              <Heading>{t("Come as you are", "Ven tal como eres")}</Heading>
              <Body>
                {t(
                  "Explore with sample data. Your progress is saved on this device.",
                  "Explora con datos de ejemplo. Tu progreso se guarda en este dispositivo.",
                )}
              </Body>
              <Button
                disabled={busy}
                label={t("Explore the demo →", "Explorar la demo →")}
                onPress={() => run(() => st.startDemo())}
              />
              <Button
                disabled={busy}
                secondary
                label={t("Explore ambassador demo", "Demo de embajadora")}
                onPress={() => run(() => st.startDemo("ambassador"))}
              />
            </Card>
          )}
          <Card>
            <Pills
              values={["login", "signup"]}
              value={authMode}
              onChange={setAuthMode}
            />
            <Heading>
              {authMode === "login"
                ? t("Welcome back", "Bienvenida de nuevo")
                : t("Start your journey", "Comienza tu camino")}
            </Heading>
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
              process.env.EXPO_PUBLIC_PASSWORD_RECOVERY_ENABLED === "true" && (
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
          </Card>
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
  const title: Record<string, string> = {
    Home: t("Your next chapter", "Tu próximo capítulo"),
    Budget: t("Make room for what matters", "Espacio para lo que importa"),
    Learn: t("Knowledge is a superpower", "El conocimiento es poder"),
    Workshops: t("Grow together", "Crezcamos juntas"),
    Community: t("You belong here", "Este es tu lugar"),
    More: t("A little more support", "Un poco más de apoyo"),
    Resources: t("Support, close to home", "Apoyo cerca de casa"),
    Ambassador: t("Lead with confidence", "Lidera con confianza"),
    Settings: t("Make yourself at home", "Tu espacio personal"),
  };
  return (
    <SafeAreaView style={s.page} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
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
              tintColor={colors.green}
            />
          }
        >
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <View style={s.row}>
              <Ionicons
                name="trending-up-outline"
                size={22}
                color={colors.green}
              />
              <Text
                style={[s.label, { color: colors.green, fontWeight: "700" }]}
              >
                Finance Forward
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Open settings", "Abrir ajustes")}
              onPress={() => go("Settings")}
              style={{
                backgroundColor: colors.leaf,
                width: 48,
                height: 48,
                borderRadius: 24,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.green, fontWeight: "700" }}>
                {profile.name?.slice(0, 1) || "F"}
              </Text>
            </Pressable>
          </View>
          <Text style={s.label}>
            {demo
              ? t(
                  "DEMO · SAVED ON THIS DEVICE",
                  "DEMO · GUARDADO EN ESTE DISPOSITIVO",
                )
              : profile.city}
          </Text>
          <Text style={s.title}>{title[tab]}</Text>
          {error}
          {!!notice && (
            <Card>
              <Body>{notice}</Body>
            </Card>
          )}
          {busy && <ActivityIndicator color={colors.green} />}
          {tab === "Home" && (
            <>
              <Body>
                {t(
                  `Good to see you, ${profile.name.split(" ")[0]}. Let's take the next small step.`,
                  `Qué gusto verte, ${profile.name.split(" ")[0]}. Demos el siguiente paso.`,
                )}
              </Body>
              <View style={s.hero}>
                <View style={[s.row, { justifyContent: "space-between" }]}>
                  <Ionicons
                    name="wallet-outline"
                    size={25}
                    color={colors.leaf}
                  />
                  <Text
                    style={{
                      color: colors.leaf,
                      fontSize: 12,
                      fontWeight: "700",
                    }}
                  >
                    {t("YOUR MONTHLY PICTURE", "TU RESUMEN DEL MES")}
                  </Text>
                </View>
                <Text
                  style={{
                    color: colors.leaf,
                    fontSize: 13,
                    fontWeight: "700",
                  }}
                >
                  {t(
                    "THIS MONTH · MONEY LEFT TO PLAN",
                    "ESTE MES · DINERO POR PLANIFICAR",
                  )}
                </Text>
                <Text style={s.stat}>{cash(income - expenses)}</Text>
                <View
                  accessibilityRole="progressbar"
                  accessibilityLabel={t(
                    "Expenses as a share of income",
                    "Gastos como parte de los ingresos",
                  )}
                  accessibilityValue={{
                    min: 0,
                    max: 100,
                    now:
                      income > 0
                        ? Math.min(100, Math.round((expenses / income) * 100))
                        : 0,
                  }}
                  style={{
                    height: 8,
                    borderRadius: 8,
                    backgroundColor: "#517365",
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width:
                        `${income > 0 ? Math.min(100, Math.round((expenses / income) * 100)) : 0}%` as `${number}%`,
                      height: "100%",
                      borderRadius: 8,
                      backgroundColor: colors.leaf,
                    }}
                  />
                </View>
                <View style={[s.row, { justifyContent: "space-between" }]}>
                  <Text style={{ color: "white" }}>
                    {t("Income", "Ingresos")} {cash(income)}
                  </Text>
                  <Text style={{ color: "white" }}>
                    {t("Expenses", "Gastos")} {cash(expenses)}
                  </Text>
                </View>
                <Button
                  secondary
                  label={t("See my budget →", "Ver mi presupuesto →")}
                  onPress={() => go("Budget")}
                />
              </View>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Card>
                    <Text style={s.label}>{t("SAVED SO FAR", "AHORRADO")}</Text>
                    <Heading>
                      {cash(
                        data.savings_goals.reduce(
                          (a, r) => a + Number(r.current_amount),
                          0,
                        ),
                      )}
                    </Heading>
                  </Card>
                </View>
                <View style={{ flex: 1 }}>
                  <Card>
                    <Text style={s.label}>
                      {t("YOUR BADGES", "TUS INSIGNIAS")}
                    </Text>
                    <View style={s.row}>
                      <Ionicons
                        name="ribbon-outline"
                        size={24}
                        color={colors.green}
                      />
                      <Heading>{earned}</Heading>
                    </View>
                  </Card>
                </View>
              </View>
              <View
                style={[
                  s.row,
                  { justifyContent: "space-between", marginTop: 8 },
                ]}
              >
                <View>
                  <Text
                    style={[s.label, { color: colors.green, letterSpacing: 1 }]}
                  >
                    {t("KEEP GOING", "SIGUE ADELANTE")}
                  </Text>
                  <Heading>
                    {t("A good next step", "Un buen siguiente paso")}
                  </Heading>
                </View>
                <Ionicons
                  name="sparkles-outline"
                  size={25}
                  color={colors.green}
                />
              </View>
              <Card>
                <Heading>
                  {t(
                    "Confidence starts with a little know-how.",
                    "La confianza comienza aprendiendo.",
                  )}
                </Heading>
                <Body>
                  {t(
                    "A short lesson today. A stronger tomorrow.",
                    "Una lección hoy. Un mañana más fuerte.",
                  )}
                </Body>
                <Button
                  label={t("Explore free lessons", "Explorar lecciones gratis")}
                  onPress={() => go("Learn")}
                />
              </Card>
              {(() => {
                const next = data.workshops
                  .filter(
                    (w) =>
                      w.city === profile.city && new Date(w.date) > new Date(),
                  )
                  .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))[0];
                return next ? (
                  <Card>
                    <Heading>
                      {t(
                        "Coming up in your community",
                        "Próximamente en tu comunidad",
                      )}
                    </Heading>
                    <Body>{next.title}</Body>
                    <Body>
                      {new Date(next.date).toLocaleDateString(
                        es ? "es-US" : "en-US",
                      )}{" "}
                      · {next.city}
                    </Body>
                    <Button
                      label={t("View free workshops", "Ver talleres gratuitos")}
                      onPress={() => {
                        setCity(profile.city);
                        go("Workshops");
                      }}
                    />
                  </Card>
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
              <Pills
                values={["Budget", "Savings", "Debt", "Bills"]}
                value={section}
                onChange={(v) => {
                  setSection(v);
                  setForm({});
                }}
              />
              {section === "Budget" && (
                <>
                  <Card>
                    <Heading>
                      {t("This month at a glance", "Este mes de un vistazo")}
                    </Heading>
                    <Text style={[s.title, { color: colors.green }]}>
                      {cash(income - expenses)}
                    </Text>
                    <Body>
                      {t(
                        "Available after planned expenses",
                        "Disponible después de gastos previstos",
                      )}
                    </Body>
                    {budget
                      .filter((r) => r.type === "expense")
                      .map((r) => (
                        <View key={r.id} style={{ gap: 6 }}>
                          <View
                            style={[s.row, { justifyContent: "space-between" }]}
                          >
                            <Body>{r.category}</Body>
                            <Body>{cash(r.amount)}</Body>
                          </View>
                          <Progress value={income ? r.amount / income : 0} />
                        </View>
                      ))}
                  </Card>
                  {budget.map((r) => (
                    <Card key={r.id}>
                      <Heading>
                        {r.category} · {cash(r.amount)}
                      </Heading>
                      <Body>
                        {r.type === "income"
                          ? t("Income", "Ingreso")
                          : t("Expense", "Gasto")}
                      </Body>
                      <Button
                        secondary
                        label={t("Remove entry", "Eliminar entrada")}
                        onPress={() => remove("budgets", r.id)}
                      />
                    </Card>
                  ))}
                  <Card>
                    <Heading>
                      {t("Add to your plan", "Agrega a tu plan")}
                    </Heading>
                    {input("name", t("Category", "Categoría"))}
                    {input(
                      "amount",
                      t("Monthly amount", "Importe mensual"),
                      true,
                    )}
                    <Pills
                      values={["expense", "income"]}
                      value={f("type") || "expense"}
                      onChange={(v) => setForm((o) => ({ ...o, type: v }))}
                    />
                    <Button
                      disabled={busy}
                      label={t("Add entry", "Agregar entrada")}
                      onPress={() =>
                        run(async () => {
                          if (!f("name").trim())
                            throw new Error(
                              t("Enter a category.", "Ingresa una categoría."),
                            );
                          await save("budgets", {
                            category: f("name").trim(),
                            amount: amount(f("amount")),
                            type: f("type") || "expense",
                            month: month(),
                          });
                        })
                      }
                    />
                  </Card>
                </>
              )}
              {section === "Savings" && (
                <>
                  {data.savings_goals.map((r) => (
                    <Card key={r.id}>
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
                                  backgroundColor: "#88AA7C",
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
                  {data.bill_reminders.map((r) => (
                    <Card key={r.id}>
                      <Heading>
                        {r.name} · {cash(r.amount)}
                      </Heading>
                      <Body>{r.due_date}</Body>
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
                    label={t("← All learning", "← Todo el aprendizaje")}
                    onPress={() => {
                      setSelected(null);
                      setStep(0);
                      setAnswers([]);
                      setQuizFeedback("");
                    }}
                  />
                  <Card>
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
                    ) : (
                      <Body>
                        {text(selected, "body") ||
                          text(selected, "description")}
                      </Body>
                    )}
                  </Card>
                </>
              ) : (
                <>
                  <Pills
                    values={["Courses", "Videos", "Brochures", "Newsletter"]}
                    value={
                      ["Courses", "Videos", "Brochures", "Newsletter"].includes(
                        section,
                      )
                        ? section
                        : "Courses"
                    }
                    onChange={setSection}
                  />
                  {(() => {
                    const table: Table =
                      section === "Videos"
                        ? "videos"
                        : section === "Brochures"
                          ? "brochures"
                          : section === "Newsletter"
                            ? "newsletters"
                            : "courses";
                    const rows = data[table].filter(
                      (r) => !r.is_ambassador_training,
                    );
                    return (
                      <>
                        {input(
                          "search",
                          t("Search learning", "Buscar aprendizaje"),
                        )}
                        {rows
                          .filter((r) =>
                            `${r.title} ${r.topic || ""}`
                              .toLowerCase()
                              .includes(f("search").toLowerCase()),
                          )
                          .map((r) => (
                            <Card key={r.id}>
                              <Heading>{text(r, "title")}</Heading>
                              <Body>{text(r, "description")}</Body>
                              {data.course_progress.some(
                                (p) => p.course_id === r.id && p.completed_at,
                              ) && <Body>{t("Completed", "Completado")}</Body>}
                              <Button
                                label={t("Explore →", "Explorar →")}
                                onPress={() => {
                                  if (r.video_url || r.pdf_url)
                                    run(async () => {
                                      await openUrl(r.video_url || r.pdf_url);
                                      if (!demo) {
                                        const result = await supabase!.rpc(
                                          "record_content_event",
                                          {
                                            content_type: r.video_url
                                              ? "video"
                                              : "brochure",
                                            content_id: r.id,
                                          },
                                        );
                                        if (result.error) throw result.error;
                                      }
                                    });
                                  else {
                                    run(() => openCourse(r));
                                  }
                                }}
                              />
                            </Card>
                          ))}
                        {!rows.length && (
                          <Card>
                            <Body>
                              {t(
                                "New resources will appear here when published.",
                                "Los nuevos recursos aparecerán aquí cuando se publiquen.",
                              )}
                            </Body>
                          </Card>
                        )}
                      </>
                    );
                  })()}
                </>
              )}
            </>
          )}
          {tab === "Workshops" && (
            <>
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
              {data.workshops
                .filter(
                  (w) =>
                    new Date(w.date) > new Date() &&
                    (!cities.includes(city) || w.city === city) &&
                    (filter !== t("My workshops", "Mis talleres") ||
                      data.registrations.some((r) => r.workshop_id === w.id)),
                )
                .map((w) => {
                  const registration = data.registrations.find(
                    (r) => r.workshop_id === w.id,
                  );
                  return (
                    <Card key={w.id}>
                      <Text style={s.label}>
                        {w.city} · {t("ALWAYS FREE", "SIEMPRE GRATIS")}
                      </Text>
                      <Heading>{w.title}</Heading>
                      <Body>
                        {new Date(w.date).toLocaleString(
                          es ? "es-US" : "en-US",
                          { dateStyle: "medium", timeStyle: "short" },
                        )}
                      </Body>
                      <Body>{w.description}</Body>
                      <View style={s.row}>
                        <Ionicons
                          name="location-outline"
                          size={20}
                          color={colors.green}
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
              {!data.workshops.length && (
                <Body>
                  {t(
                    "New workshops are on the way.",
                    "Pronto habrá nuevos talleres.",
                  )}
                </Body>
              )}
            </>
          )}
          {tab === "Community" && (
            <>
              <Pills
                values={["general", "budgeting", "debt", "saving", "stories"]}
                value={filter || "general"}
                onChange={setFilter}
              />
              {filter === "stories" ? (
                data.success_stories.map((r) => (
                  <Card key={r.id}>
                    <Heading>{r.title}</Heading>
                    <Body>{r.body}</Body>
                  </Card>
                ))
              ) : (
                <>
                  <Card>
                    <Heading>
                      {t("Your voice matters", "Tu voz importa")}
                    </Heading>
                    <Body>
                      {t(
                        "Be kind. No harassment, threats, scams, or private information about others. New posts and replies are reviewed before publication. Report harmful content or block its author.",
                        "Sé amable. No publiques acoso, amenazas, estafas ni información privada de otras personas. Las publicaciones y respuestas nuevas se revisan antes de publicarse. Reporta contenido dañino o bloquea a su autor.",
                      )}
                    </Body>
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
                            category: filter || "general",
                          });
                        })
                      }
                    />
                  </Card>
                  {data.forum_posts
                    .filter(
                      (p) =>
                        (!p.hidden || p.user_id === profile.id) &&
                        !data.community_blocks.some(
                          (b) => b.blocked_user_id === p.user_id,
                        ) &&
                        (!filter || p.category === filter),
                    )
                    .map((p) => (
                      <Card key={p.id}>
                        <Text style={s.label}>{p.category}</Text>
                        <Heading>{p.title}</Heading>
                        <Body>{p.body}</Body>
                        {p.hidden && (
                          <Body>
                            {t(
                              "Not public · awaiting moderation",
                              "No es pública · pendiente de moderación",
                            )}
                          </Body>
                        )}
                        <View style={s.row}>
                          <Button
                            secondary
                            disabled={busy}
                            label={`♡ ${data.forum_likes.filter((l) => l.post_id === p.id).length}`}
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
                          />
                          {p.user_id === profile.id && (
                            <Button
                              secondary
                              label={t("Delete", "Eliminar")}
                              onPress={() => remove("forum_posts", p.id)}
                            />
                          )}
                        </View>
                        {data.forum_comments
                          .filter(
                            (c) =>
                              c.post_id === p.id &&
                              (!c.hidden || c.user_id === profile.id) &&
                              !data.community_blocks.some(
                                (b) => b.blocked_user_id === c.user_id,
                              ),
                          )
                          .map((c) => (
                            <View
                              key={c.id}
                              style={{
                                borderLeftWidth: 1,
                                borderLeftColor: colors.leaf,
                                paddingLeft: 12,
                              }}
                            >
                              <Body>{c.body}</Body>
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
                                          const r = await supabase!.rpc(
                                            "report_forum",
                                            {
                                              target_id: c.id,
                                              is_comment: true,
                                            },
                                          );
                                          if (r.error) throw r.error;
                                        }
                                        setNotice(
                                          t(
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
                                        await st.save("community_blocks", {
                                          blocked_user_id: c.user_id,
                                        });
                                      })
                                    }
                                  />
                                </>
                              )}
                            </View>
                          ))}
                        {input(
                          "reply" + p.id,
                          t("Add a kind reply", "Agrega una respuesta amable"),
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
                        {p.user_id !== profile.id && (
                          <Button
                            secondary
                            disabled={busy}
                            label={t("Block author", "Bloquear autor")}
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
                            label={t("Report post", "Reportar publicación")}
                            onPress={() =>
                              run(async () => {
                                if (!demo) {
                                  const r = await supabase!.rpc(
                                    "report_forum",
                                    { target_id: p.id, is_comment: false },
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
                      </Card>
                    ))}
                </>
              )}
            </>
          )}
          {tab === "More" && (
            <>
              {[
                [
                  "Resources",
                  t("Find local support", "Encuentra apoyo local"),
                  "location-outline",
                ],
                [
                  "Settings",
                  t("Your profile & preferences", "Tu perfil y preferencias"),
                  "settings-outline",
                ],
                ...(profile.role === "ambassador" || profile.role === "admin"
                  ? [
                      [
                        "Ambassador",
                        t("Ambassador portal", "Portal de embajadoras"),
                        "ribbon-outline",
                      ],
                    ]
                  : []),
              ].map(([key, label, icon]) => (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  onPress={() => go(key)}
                >
                  <Card>
                    <View style={s.row}>
                      <Ionicons
                        name={icon as any}
                        size={28}
                        color={colors.green}
                      />
                      <Heading>{label}</Heading>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={colors.green}
                      />
                    </View>
                  </Card>
                </Pressable>
              ))}
              <Card>
                <Heading>
                  {t(
                    "Everyone deserves a way forward.",
                    "Todas merecemos avanzar.",
                  )}
                </Heading>
                <Body>
                  {t(
                    "Finance Forward brings free financial education, practical tools, and local community together.",
                    "Finance Forward reúne educación financiera gratuita, herramientas prácticas y comunidad local.",
                  )}
                </Body>
              </Card>
            </>
          )}
          {tab === "Resources" && (
            <>
              <Button
                secondary
                label={t("← More", "← Más")}
                onPress={() => go("More")}
              />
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
                        <Text style={s.label}>
                          {r.category} · {r.city}
                        </Text>
                        <Heading>{r.name}</Heading>
                        <Body>{r.description}</Body>
                        <Body>{r.address}</Body>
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
                  label={t("← More", "← Más")}
                  onPress={() => go("More")}
                />
                <Card>
                  <Heading>
                    {t("Your leadership journey", "Tu camino de liderazgo")}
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
              <Button
                secondary
                label={t("← More", "← Más")}
                onPress={() => go("More")}
              />
              <Card>
                <Heading>{t("Your profile", "Tu perfil")}</Heading>
                <Field
                  label={t("Name", "Nombre")}
                  value={form.name ?? profile.name}
                  onChange={(v) => setForm((o) => ({ ...o, name: v }))}
                />
                <Pills
                  values={cities}
                  value={form.city ?? profile.city ?? "Austin"}
                  onChange={(v) => setForm((o) => ({ ...o, city: v }))}
                />
                {input(
                  "goals",
                  t("Goals (comma separated)", "Metas (separadas por comas)"),
                )}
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
                <Body>
                  {t("Role", "Rol")}: {profile.role}
                </Body>
              </Card>
              <Card>
                <Heading>{t("Language", "Idioma")}</Heading>
                <Pills
                  values={["English", "Español"]}
                  value={es ? "Español" : "English"}
                  onChange={(v) =>
                    run(() => st.setLanguage(v === "Español" ? "es" : "en"))
                  }
                />
              </Card>
              <Card>
                <Heading>{t("Notifications", "Notificaciones")}</Heading>
                <Body>
                  {t(
                    "Get bill reminders and community updates. Your device controls notification permissions.",
                    "Recibe recordatorios y novedades. Tu dispositivo controla los permisos.",
                  )}
                </Body>
                <Button
                  secondary
                  disabled={busy}
                  label={
                    profile.notification_preferences?.push
                      ? t("Turn notifications off", "Desactivar notificaciones")
                      : t("Enable notifications", "Activar notificaciones")
                  }
                  onPress={() =>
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
              </Card>
              <Card>
                <Heading>
                  {t("Privacy & account", "Privacidad y cuenta")}
                </Heading>
                <Button
                  secondary
                  label={t("Privacy policy", "Política de privacidad")}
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
                <Button
                  secondary
                  label={t("Contact support", "Contactar soporte")}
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
                    <Heading>
                      {t("Blocked accounts", "Cuentas bloqueadas")}
                    </Heading>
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
                <Button
                  secondary
                  disabled={busy}
                  label={t("Sign out", "Cerrar sesión")}
                  onPress={() => run(st.logout)}
                />
                <Button
                  secondary
                  label={t("Delete account", "Eliminar cuenta")}
                  onPress={() => setConfirmDelete(true)}
                />
                {confirmDelete && (
                  <>
                    <Body>
                      {t(
                        "Permanently delete your account and its data? This cannot be undone.",
                        "¿Eliminar tu cuenta y sus datos permanentemente? No se puede deshacer.",
                      )}
                    </Body>
                    <Button
                      disabled={busy}
                      label={t(
                        "Yes, permanently delete",
                        "Sí, eliminar permanentemente",
                      )}
                      onPress={() => run(st.deleteAccount)}
                    />
                    <Button
                      secondary
                      label={t("Keep my account", "Conservar mi cuenta")}
                      onPress={() => setConfirmDelete(false)}
                    />
                  </>
                )}
              </Card>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={s.nav}>
        {[
          ["Home", "home-outline", t("Home", "Inicio")],
          ["Budget", "wallet-outline", t("Money", "Dinero")],
          ["Learn", "book-outline", t("Learn", "Aprende")],
          ["Workshops", "calendar-outline", t("Events", "Talleres")],
          ["Community", "people-outline", t("Together", "Comunidad")],
          ["More", "grid-outline", t("More", "Más")],
        ].map(([key, icon, label]) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
            accessibilityLabel={label}
            onPress={() => go(key)}
            style={{
              flex: 1,
              alignItems: "center",
              gap: 4,
              paddingVertical: 4,
              minHeight: 48,
            }}
          >
            <Ionicons
              name={icon as any}
              size={22}
              color={tab === key ? colors.green : colors.muted}
            />
            <Text
              style={{
                fontSize: 11,
                color: tab === key ? colors.green : colors.muted,
                fontWeight: tab === key ? "700" : "400",
              }}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Provider>
        <Screen />
      </Provider>
    </SafeAreaProvider>
  );
}
