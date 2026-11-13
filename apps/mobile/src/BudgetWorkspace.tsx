import { useAppearance } from "./appearance";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "./appearance";
import {
  Body,
  Button,
  Card,
  Field,
  Heading,
  Pills,
  Progress,
  colors,
} from "./ui";
import { amount, month, type Row } from "./domain";

export function BudgetOverview({
  income,
  expenses,
  es,
  demo,
  cash,
}: {
  income: number;
  expenses: number;
  es: boolean;
  demo: boolean;
  cash: (n: number) => string;
}) {
  const t = (en: string, sp: string) => (es ? sp : en);
  const net = income - expenses;
  return (
    <View style={st.summary}>
      <Text style={st.folio}>FINANCE FORWARD / 01</Text>
      <Text style={st.kicker}>
        {new Date()
          .toLocaleDateString(es ? "es-US" : "en-US", {
            month: "long",
            year: "numeric",
          })
          .toLocaleUpperCase()}{" "}
        ·{" "}
        {demo
          ? t("SAMPLE HOUSEHOLD", "HOGAR DE EJEMPLO")
          : t("MONTHLY PLAN", "PLAN MENSUAL")}
      </Text>
      <Text accessibilityRole="header" style={st.headline}>
        {t("Monthly budget", "Presupuesto mensual")}
        <Text style={{ fontStyle: "italic", color: "#a12773" }}>.</Text>
      </Text>
      <Text accessibilityRole="header" style={st.white}>
        {net < 0
          ? t("Over budget", "Déficit previsto")
          : t("Left to allocate", "Disponible para asignar")}
      </Text>
      <Text style={st.balance}>{cash(Math.abs(net))}</Text>
      <View style={st.stats}>
        {[
          [t("Planned income", "Ingresos previstos"), cash(income)],
          [t("Planned expenses", "Gastos previstos"), cash(expenses)],
        ].map(([k, v]) => (
          <View key={k} style={{ flex: 1 }}>
            <Text style={st.kicker}>{k}</Text>
            <Text style={st.white}>{v}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
export default function BudgetWorkspace({
  owner,
  rows: allRows,
  es,
  demo,
  busy,
  cash,
  save,
  remove,
}: {
  owner: string;
  rows: Row[];

  es: boolean;
  demo: boolean;
  busy: boolean;
  cash: (n: number) => string;
  save: (r: Partial<Row>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}) {
  const t = (en: string, sp: string) => (es ? sp : en);
  const { reduce } = useAppearance();
  const [draft, setDraft] = useState<{
    id?: string;
    category: string;
    amount: string;
    type: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [deleting, setDeleting] = useState(false);
  const wide = useWindowDimensions().width >= 850;
  const [period, setPeriod] = useState(month);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [spending, setSpending] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState(false);
  const [spendKey, setSpendKey] = useState("");
  const [spendInput, setSpendInput] = useState("");
  const [spendError, setSpendError] = useState("");
  const storageKey = "finance-forward:category-spend:v1:" + owner;
  React.useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (alive) {
          setSpending(raw ? JSON.parse(raw) : {});
          setLoaded(true);
        }
      })
      .catch(() => {
        if (alive)
          setSpendError(
            t(
              "Unable to load spending on this device.",
              "No se pudieron cargar los gastos.",
            ),
          );
      });
    return () => {
      alive = false;
    };
  }, [storageKey]);
  const [largest, setLargest] = useState(false);
  const changeMonth = (key: string) => {
    setPeriod(key);
    setSpendKey("");
    setCategory("");
    setQuery("");
  };
  const dateAt = (key: string, offset = 0) =>
    new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1 + offset, 1);
  const keyAt = (offset: number) => {
    const d = dateAt(period, offset);
    return (
      d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-01"
    );
  };
  const totals = (list: Row[], type: string) =>
    list.reduce((n, r) => n + (r.type === type ? Number(r.amount) : 0), 0);
  const matches = (r: Row, key: string) =>
    String(r.month).slice(0, 7) === key.slice(0, 7);
  const rows = allRows.filter((r) => matches(r, period));
  const income = totals(rows, "income"),
    expenses = totals(rows, "expense");
  const history = Array.from({ length: 6 }, (_, i) => {
    const key = keyAt(i - 5),
      list = allRows.filter((r) => matches(r, key));
    return {
      key,
      count: list.length,
      income: totals(list, "income"),
      expense: totals(list, "expense"),
    };
  });
  const peak = Math.max(1, ...history.flatMap((h) => [h.income, h.expense]));
  const ledgerRef = React.useRef<View>(null);
  const drill = (k: string) => {
    setCategory(k);
    setFilter("expense");
    setQuery("");
    if (Platform.OS === "web")
      (ledgerRef.current as unknown as HTMLElement)?.scrollIntoView?.({
        block: "center",
      });
  };
  const net = income - expenses;
  const edit = (r?: Row) => {
    setError("");
    setDeleting(false);
    setDraft(
      r
        ? {
            id: r.id,
            category: r.category,
            amount: String(r.amount),
            type: r.type,
          }
        : { category: "", amount: "", type: "expense" },
    );
  };
  const byCategory = new Map<string, number>();
  for (const r of rows)
    if (r.type === "expense")
      byCategory.set(
        r.category,
        (byCategory.get(r.category) || 0) + Number(r.amount),
      );
  const groups = [...byCategory].sort((a, b) => b[1] - a[1]);
  const sk = (category: string) => JSON.stringify([period, category]);
  const spent = (k: string) =>
    spending[sk(k)] ??
    (demo
      ? rows
          .filter((r) => r.category === k && r.type === "expense")
          .reduce(
            (a, r) =>
              a +
              (({ b2: 1020, b3: 365, b4: 196 } as Record<string, number>)[
                r.id
              ] ?? 0),
            0,
          )
      : 0);
  const totalSpent = groups.reduce((a, [k]) => a + spent(k), 0);
  const commitSpend = async () => {
    if (!loaded || saving) return;
    setSaving(true);
    try {
      const n = amount(spendInput, true);
      const next = { ...spending, [sk(spendKey)]: Math.round(n * 100) / 100 };
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      setSpending(next);
      setSpendKey("");
      setSpendError("");
    } catch (e) {
      setSpendError(String(e instanceof Error ? e.message : e));
    } finally {
      setSaving(false);
    }
  };
  const display = (name: string) => {
    const pair = name.split(" / ");
    return pair.length === 2 ? pair[es ? 1 : 0] : name;
  };
  const filtered = rows
    .filter(
      (r) =>
        (filter === "all" || filter === r.type) &&
        (!category || r.category === category) &&
        display(r.category).toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      largest
        ? Number(b.amount) - Number(a.amount)
        : display(a.category).localeCompare(display(b.category)),
    );
  return (
    <View style={{ gap: 18 }}>
      <View style={[desk.line, { flexWrap: "wrap" }]}>
        <View>
          <Text style={st.chapter}>
            {t("BUDGET WORKSPACE", "PANEL DE PRESUPUESTO")}
          </Text>
          <Text
            accessibilityRole="header"
            style={{ fontSize: 28, fontWeight: "700", color: "#302832" }}
          >
            {dateAt(period).toLocaleDateString(es ? "es-US" : "en-US", {
              month: "long",
              year: "numeric",
            })}
          </Text>
        </View>
        <View style={desk.line}>
          {[
            [-1, "‹", t("Previous month", "Mes anterior")],
            [0, t("This month", "Este mes"), t("This month", "Este mes")],
            [1, "›", t("Next month", "Mes siguiente")],
          ].map(([step, label, alt]) => (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityLabel={String(alt)}
              onPress={() =>
                changeMonth(step === 0 ? month() : keyAt(Number(step)))
              }
              style={work.control}
            >
              <Text>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View
        style={{
          flexDirection: "row",
          gap: 2,
          backgroundColor: "#faf5eb",
          borderRadius: 12,
          padding: 4,
        }}
      >
        {[-2, -1, 0, 1, 2].map((offset) => {
          const d = dateAt(period, offset);
          return (
            <Pressable
              key={keyAt(offset)}
              accessibilityRole="button"
              accessibilityLabel={d.toLocaleDateString(es ? "es-US" : "en-US", {
                month: "long",
                year: "numeric",
              })}
              accessibilityState={{ selected: offset === 0 }}
              onPress={() => changeMonth(keyAt(offset))}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                minHeight: 40,
                borderRadius: 9,
                backgroundColor: offset === 0 ? "#662044" : "transparent",
              }}
            >
              <Text
                style={{
                  fontWeight: "600",
                  color: offset === 0 ? "white" : "#5e4352",
                }}
              >
                {d.toLocaleDateString(es ? "es-US" : "en-US", {
                  month: "short",
                })}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {[
          [
            net < 0
              ? t("Over budget", "Déficit previsto")
              : t("Left to allocate", "Disponible para asignar"),
            cash(Math.abs(net)),
          ],
          [t("Planned income", "Ingresos previstos"), cash(income)],
          [t("Planned expenses", "Gastos previstos"), cash(expenses)],
        ].map(([label, value], i) => (
          <View
            key={i}
            style={[
              work.metric,
              !i && {
                backgroundColor: "#382634",
                flexBasis: wide ? 160 : "100%",
              },
            ]}
          >
            <Text
              accessibilityRole="header"
              style={{ color: i ? "#5b545d" : "#e7dbe5", fontSize: 13 }}
            >
              {label}
            </Text>
            <Text style={[work.metricValue, !i && { color: "#fff" }]}>
              {value}
            </Text>
          </View>
        ))}
      </View>
      <View
        style={[
          desk.panel,
          {
            padding: wide ? 24 : 16,
            borderTopWidth: 4,
            borderTopColor: "#662044",
          },
        ]}
      >
        <View style={[desk.line, { flexWrap: "wrap" }]}>
          <View>
            <Text style={mint.eyebrow}>
              {t("MONTHLY SPENDING", "GASTOS DEL MES")}
            </Text>
            <Text accessibilityRole="header" style={desk.title}>
              {t("Category budgets", "Presupuestos por categoría")}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => edit()}
            style={desk.add}
          >
            <Text style={desk.addText}>
              {t("＋ Create budget", "＋ Crear presupuesto")}
            </Text>
          </Pressable>
        </View>
        <View style={mint.overview}>
          <Text style={st.name}>
            {t("Spent this month", "Gastado este mes")}
          </Text>
          <Text style={st.number}>
            {loaded ? cash(totalSpent) : "…"} / {cash(expenses)}
          </Text>
        </View>
        {groups.map(([k, limit]) => {
          const used = spent(k),
            left = limit - used;
          const ratio = limit ? used / limit : used > 0 ? 1 : 0;
          const color =
            left < 0 ? "#a72159" : ratio >= 0.8 ? "#bc8927" : "#662044";
          return (
            <View key={k} style={mint.item}>
              <View style={[desk.line, { flexWrap: "wrap" }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    t("Filter by ", "Filtrar por ") + display(k)
                  }
                  onPress={() => drill(k)}
                >
                  <Text style={mint.category}>{display(k)} ›</Text>
                </Pressable>
                <Text
                  style={[
                    mint.status,
                    {
                      color: left < 0 ? "#942150" : "#482337",
                      backgroundColor:
                        left < 0
                          ? "#fce6ee"
                          : ratio >= 0.8
                            ? "#f8edcc"
                            : "#f2eaf0",
                    },
                  ]}
                >
                  {loaded
                    ? (left < 0
                        ? t("Over by ", "Exceso de ")
                        : t("Left: ", "Disponible: ")) + cash(Math.abs(left))
                    : "…"}
                </Text>
              </View>
              <View
                accessibilityRole="progressbar"
                accessibilityLabel={display(k)}
                accessibilityValue={{
                  min: 0,
                  max: 100,
                  now: Math.round(Math.min(1, ratio) * 100),
                  text: cash(used) + " / " + cash(limit),
                }}
                style={mint.track}
              >
                <View
                  style={{
                    height: "100%",
                    width: (100 * Math.min(1, ratio) + "%") as `${number}%`,
                    backgroundColor: color,
                    borderRadius: 6,
                  }}
                />
              </View>
              <View style={[desk.line, { flexWrap: "wrap" }]}>
                <Text style={st.meta}>
                  {loaded ? cash(used) : "…"} {t("spent of", "gastados de")}{" "}
                  {cash(limit)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    t("Edit budget: ", "Editar presupuesto: ") + display(k)
                  }
                  style={mint.link}
                  onPress={() => {
                    const items = rows.filter(
                      (r) => r.category === k && r.type === "expense",
                    );
                    if (items.length === 1) edit(items[0]);
                    else drill(k);
                  }}
                >
                  <Text style={mint.linkText}>
                    {t("Edit budget", "Editar presupuesto")}
                  </Text>
                </Pressable>
                <Pressable
                  disabled={!loaded || saving}
                  accessibilityRole="button"
                  accessibilityLabel={
                    t("Update spending: ", "Actualizar gastos: ") + display(k)
                  }
                  onPress={() => {
                    setSpendKey(k);
                    setSpendInput(String(used));
                    setSpendError("");
                  }}
                  style={mint.link}
                >
                  <Text style={mint.linkText}>
                    {t("Update spending", "Actualizar gastos")}
                  </Text>
                </Pressable>
              </View>
              {spendKey === k && (
                <View style={mint.overEditor}>
                  <Field
                    numeric
                    label={t(
                      "Total spent this month",
                      "Total gastado este mes",
                    )}
                    value={spendInput}
                    onChange={setSpendInput}
                  />
                  <Button
                    disabled={saving}
                    label={t("Save spending", "Guardar gastos")}
                    onPress={commitSpend}
                  />
                  <Button
                    secondary
                    disabled={saving}
                    label={t("Cancel", "Cancelar")}
                    onPress={() => {
                      setSpendKey("");
                      setSpendError("");
                    }}
                  />
                </View>
              )}
            </View>
          );
        })}
        {!groups.length && (
          <Body>
            {t(
              "Create a category budget to start tracking spending this month.",
              "Crea un presupuesto por categoría para registrar gastos este mes.",
            )}
          </Body>
        )}
        {!!spendError && <Text accessibilityRole="alert">{spendError}</Text>}
        <Text style={st.meta}>
          {demo
            ? t(
                "Sample household. Spending updates stay on this device.",
                "Hogar de ejemplo. Los gastos se guardan en este dispositivo.",
              )
            : t(
                "Manually tracked spending is saved on this device.",
                "Los gastos registrados manualmente se guardan en este dispositivo.",
              )}
        </Text>
      </View>
      <View style={{ flexDirection: wide ? "row" : "column", gap: 12 }}>
        <View style={[desk.panel, { flex: wide ? 1 : undefined, minWidth: 0 }]}>
          <Text accessibilityRole="header" style={desk.title}>
            {t("Cash flow", "Flujo de efectivo")}
          </Text>
          <Text style={st.meta}>
            {t(
              "Monthly plan · past six months",
              "Plan mensual · últimos seis meses",
            )}
          </Text>
          <View
            style={{ flexDirection: "row", alignItems: "flex-end", gap: 4 }}
          >
            {history.map((h) => {
              const label = dateAt(h.key).toLocaleDateString(
                es ? "es-US" : "en-US",
                { month: "short" },
              );
              return (
                <Pressable
                  key={h.key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    label +
                    " · " +
                    t("Income", "Ingresos") +
                    " " +
                    cash(h.income) +
                    " · " +
                    t("Expenses", "Gastos") +
                    " " +
                    cash(h.expense)
                  }
                  onPress={() => changeMonth(h.key)}
                  style={{ flex: 1, alignItems: "center", gap: 6 }}
                >
                  <View
                    style={{
                      height: 82,
                      flexDirection: "row",
                      gap: 3,
                      alignItems: "flex-end",
                      justifyContent: "center",
                      borderBottomWidth: 1,
                      borderColor: "#d6d1d4",
                      width: "100%",
                    }}
                  >
                    {h.count ? (
                      [h.income, h.expense].map((v, i) => (
                        <View
                          key={i}
                          style={{
                            width: 9,
                            height: (82 * v) / peak,
                            backgroundColor: i ? "#af7999" : "#d7af4c",
                            borderTopLeftRadius: 2,
                            borderTopRightRadius: 2,
                          }}
                        />
                      ))
                    ) : (
                      <Text style={st.meta}>—</Text>
                    )}
                  </View>
                  <Text style={{ fontSize: 12, color: "#605660" }}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={st.meta}>
            <Text style={{ color: "#977019" }}>■</Text>{" "}
            {t("Income", "Ingresos")}{" "}
            <Text style={{ color: "#a2678d" }}>■</Text>{" "}
            {t("Expenses", "Gastos")} — {t("No entries", "Sin partidas")}
          </Text>
        </View>
      </View>
      <View ref={ledgerRef} style={desk.panel}>
        <View style={desk.line}>
          <Text accessibilityRole="header" style={desk.title}>
            {t("Budget ledger", "Registro del presupuesto")}
          </Text>
          <Pressable
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={t("Add entry", "Agregar partida")}
            onPress={() => edit()}
            style={desk.add}
          >
            <Text style={desk.addText}>
              ＋ {t("Add entry", "Agregar partida")}
            </Text>
          </Pressable>
        </View>
        {draft && (
          <Modal
            transparent
            animationType={reduce ? "none" : "fade"}
            visible
            onRequestClose={() => {
              if (!saving) setDraft(null);
            }}
          >
            <KeyboardAvoidingView
              style={desk.scrim}
              behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
              <View accessibilityViewIsModal style={desk.sheet}>
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ gap: 14, padding: 22 }}
                >
                  <Heading>
                    {draft.id
                      ? t("Edit entry", "Editar partida")
                      : t("New entry", "Nueva partida")}
                  </Heading>
                  <Field
                    label={t("Category", "Categoría")}
                    value={draft.category}
                    onChange={(category) => setDraft({ ...draft, category })}
                  />
                  <Field
                    numeric
                    label={t("Monthly amount", "Importe mensual")}
                    value={draft.amount}
                    onChange={(amount) => setDraft({ ...draft, amount })}
                  />
                  <Pills
                    values={["expense", "income"]}
                    value={draft.type}
                    onChange={(type) => setDraft({ ...draft, type })}
                  />
                  {!!error && <Text accessibilityRole="alert">{error}</Text>}
                  <Button
                    disabled={busy || saving}
                    label={t("Save entry", "Guardar partida")}
                    onPress={async () => {
                      if (saving) return;
                      setSaving(true);
                      try {
                        if (!draft.category.trim())
                          throw new Error(
                            t("Enter a category.", "Ingresa una categoría."),
                          );
                        await save({
                          ...draft,
                          category: draft.category.trim(),
                          amount: amount(draft.amount),
                          month: period,
                        });
                        setDraft(null);
                      } catch (e) {
                        setError(e instanceof Error ? e.message : String(e));
                      } finally {
                        setSaving(false);
                      }
                    }}
                  />
                  <Button
                    secondary
                    disabled={busy || saving}
                    label={t("Cancel", "Cancelar")}
                    onPress={() => setDraft(null)}
                  />
                  {draft.id && (
                    <Button
                      secondary
                      disabled={busy || saving}
                      label={
                        deleting
                          ? t("Confirm removal", "Confirmar eliminación")
                          : t("Remove entry", "Eliminar partida")
                      }
                      onPress={async () => {
                        if (!deleting) {
                          setDeleting(true);
                          return;
                        }
                        if (saving) return;
                        setSaving(true);
                        try {
                          await remove(draft.id!);
                          setDraft(null);
                        } catch (e) {
                          setError(String(e));
                        } finally {
                          setSaving(false);
                        }
                      }}
                    />
                  )}
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </Modal>
        )}
        <>
          <TextInput
            accessibilityLabel={t("Search ledger", "Buscar partidas")}
            placeholder={t("Search by category…", "Buscar por categoría…")}
            placeholderTextColor="#716872"
            style={work.search}
            value={query}
            onChangeText={setQuery}
          />
          {category && (
            <Button
              secondary
              label={
                t("Clear category: ", "Quitar categoría: ") + display(category)
              }
              onPress={() => setCategory("")}
            />
          )}

          <Pills
            values={[
              t("All entries", "Todas las partidas"),
              t("Income", "Ingresos"),
              t("Expenses", "Gastos"),
            ]}
            value={
              {
                all: t("All entries", "Todas las partidas"),
                income: t("Income", "Ingresos"),
                expense: t("Expenses", "Gastos"),
              }[filter]
            }
            onChange={(v) => {
              setCategory("");
              setFilter(
                v === t("Income", "Ingresos")
                  ? "income"
                  : v === t("Expenses", "Gastos")
                    ? "expense"
                    : "all",
              );
            }}
          />
          <View style={desk.line}>
            <Text style={st.chapter}>
              {t("CATEGORY", "CATEGORÍA")} · {filtered.length}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setLargest(!largest)}
              style={work.control}
            >
              <Text style={st.meta}>
                {largest
                  ? t("Largest first", "Mayor importe")
                  : t("Sort: A–Z", "Orden: A–Z")}{" "}
                ↕
              </Text>
            </Pressable>
          </View>
          {filtered.map((r) => (
            <Pressable
              key={r.id}
              accessibilityRole="button"
              accessibilityLabel={t("Edit ", "Editar ") + display(r.category)}
              onPress={() => edit(r)}
              style={st.entry}
            >
              <View
                style={[
                  desk.icon,
                  {
                    backgroundColor:
                      r.type === "income" ? "#f8edcc" : "#f2eaf0",
                  },
                ]}
              >
                <Text
                  style={{
                    color: r.type === "income" ? "#74581e" : "#693b59",
                    fontSize: 18,
                  }}
                >
                  {r.type === "income" ? "↓" : "↑"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.name}>{display(r.category)}</Text>
                <Text style={st.meta}>
                  {r.type === "income"
                    ? t("Income", "Ingreso")
                    : t("Expense", "Gasto")}
                </Text>
              </View>
              <Text style={st.number}>
                {r.type === "income" ? "+" : "−"}
                {cash(r.amount)}
              </Text>
              <Text style={st.meta}>›</Text>
            </Pressable>
          ))}
          {!filtered.length && (
            <Body>
              {t("No entries in this view.", "No hay partidas en esta vista.")}
            </Body>
          )}
        </>
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  folio: {
    alignSelf: "flex-start",
    backgroundColor: "#eed578",
    color: "#42152f",
    fontSize: 11,
    paddingVertical: 5,
    paddingHorizontal: 9,
    fontWeight: "700",
    letterSpacing: 1.7,
    marginBottom: 8,
  },
  headline: {
    color: "#42152f",
    fontFamily: "Georgia",
    fontSize: 46,
    lineHeight: 51,
    letterSpacing: -2,
    marginVertical: 9,
  },
  chapter: {
    color: "#624656",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  summary: {
    backgroundColor: "#fffaf3",
    padding: 24,
    borderTopWidth: 3,
    borderBottomWidth: 1,
    borderColor: "#42152f",
    gap: 6,
  },
  kicker: { color: "#624656", fontSize: 12, fontWeight: "600" },
  white: { color: "#42152f", fontSize: 20, fontWeight: "600" },
  balance: {
    color: "#42152f",
    fontFamily: "Georgia",
    fontSize: 48,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  stats: {
    flexDirection: "row",
    gap: 18,
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderColor: "#ead2df",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "600",
    flexShrink: 1,
    flexGrow: 1,
  },
  entry: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  number: {
    color: colors.ink,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  meta: { color: colors.muted, fontSize: 13 },
  editor: {
    gap: 10,
    backgroundColor: colors.canvas,
    padding: 14,
    borderRadius: 8,
  },
});

const accents = ["#61394e", "#9580ab", "#d6ae67", "#589286", "#7394ba"];
const desk = StyleSheet.create({
  summary: {
    backgroundColor: "#382634",
    borderRadius: 18,
    padding: 22,
    gap: 5,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  date: { fontSize: 14, fontWeight: "600", color: "#fff" },
  badge: {
    color: "#f1dfea",
    fontSize: 12,
    backgroundColor: "#513947",
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  label: { color: "#e3d5dd", fontSize: 13 },
  big: {
    color: "#fff",
    fontSize: 46,
    fontWeight: "600",
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
  },
  value: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  metrics: {
    borderTopWidth: 1,
    borderColor: "#685260",
    marginTop: 10,
    paddingTop: 14,
    flexDirection: "row",
    gap: 14,
  },
  panel: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e0dce0",
    padding: 16,
    gap: 16,
  },
  title: { fontSize: 21, fontWeight: "600", color: "#31252e" },
  add: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    backgroundColor: "#4e3044",
    paddingHorizontal: 13,
    borderRadius: 9,
  },
  addText: { color: "#fff", fontWeight: "600" },
  tabs: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#dfdce0" },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderColor: "transparent",
  },
  selected: { borderColor: "#61394e" },
  tabText: { color: "#625961", fontSize: 14 },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  bar: {
    flexDirection: "row",
    height: 16,
    gap: 2,
    borderRadius: 5,
    overflow: "hidden",
  },
  dot: { width: 10, height: 10, borderRadius: 3 },
  scrim: {
    flex: 1,
    backgroundColor: "rgba(26,17,24,.48)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  sheet: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "92%",
    borderRadius: 16,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
});

const work = StyleSheet.create({
  control: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
    minHeight: 38,
    borderRadius: 8,
    borderColor: "#e1dade",
    borderWidth: 1,
    backgroundColor: "#fff",
  },
  metric: {
    padding: 17,
    borderRadius: 13,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e3dce0",
    flexGrow: 1,
    flexBasis: 120,
    gap: 7,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#312932",
    fontVariant: ["tabular-nums"],
  },
  search: {
    minHeight: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d8d1d6",
    paddingHorizontal: 12,
    color: "#342b34",
  },
});

const mint = StyleSheet.create({
  eyebrow: {
    color: "#78435f",
    letterSpacing: 1.5,
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 4,
  },
  overview: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    padding: 13,
    backgroundColor: "#faf4e5",
    borderRadius: 8,
  },
  item: { borderTopWidth: 1, borderColor: "#e7dfe4", paddingTop: 14, gap: 8 },
  category: { color: "#442237", fontSize: 18, fontWeight: "600" },
  status: {
    fontSize: 12,
    fontWeight: "600",
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 12,
  },
  track: {
    height: 10,
    backgroundColor: "#eee7eb",
    borderRadius: 6,
    overflow: "hidden",
  },
  link: { minHeight: 36, justifyContent: "center" },
  linkText: { fontWeight: "600", fontSize: 13, color: "#662044" },
  overEditor: {
    backgroundColor: "#faf7f2",
    padding: 14,
    gap: 10,
    borderRadius: 10,
  },
});
