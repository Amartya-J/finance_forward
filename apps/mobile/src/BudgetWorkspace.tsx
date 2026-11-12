import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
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
  rows,
  income,
  expenses,
  es,
  demo,
  busy,
  cash,
  save,
  remove,
}: {
  rows: Row[];
  income: number;
  expenses: number;
  es: boolean;
  demo: boolean;
  busy: boolean;
  cash: (n: number) => string;
  save: (r: Partial<Row>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}) {
  const t = (en: string, sp: string) => (es ? sp : en);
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
  const [view, setView] = useState<"entries" | "breakdown">("entries");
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
  const display = (name: string) => {
    const pair = name.split(" / ");
    return pair.length === 2 ? pair[es ? 1 : 0] : name;
  };
  const filtered = rows.filter((r) => filter === "all" || filter === r.type);
  return (
    <View style={{ gap: 18 }}>
      <View style={desk.summary}>
        <View style={desk.line}>
          <Text style={desk.date}>
            {new Date().toLocaleDateString(es ? "es-US" : "en-US", {
              month: "long",
              year: "numeric",
            })}
          </Text>
          {demo && (
            <Text style={desk.badge}>
              {t("Demo budget", "Presupuesto demo")}
            </Text>
          )}
        </View>
        <Text accessibilityRole="header" style={desk.label}>
          {net < 0
            ? t("Over budget", "Déficit previsto")
            : t("Left to allocate", "Disponible para asignar")}
        </Text>
        <Text style={desk.big}>{cash(Math.abs(net))}</Text>
        <View style={desk.metrics}>
          {[
            [t("Income", "Ingresos"), cash(income)],
            [t("Planned expenses", "Gastos previstos"), cash(expenses)],
          ].map(([label, value]) => (
            <View key={label} style={{ flex: 1 }}>
              <Text style={desk.label}>{label}</Text>
              <Text style={desk.value}>{value}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={desk.panel}>
        <View style={desk.line}>
          <Text accessibilityRole="header" style={desk.title}>
            {t("Monthly plan", "Plan mensual")}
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
        <View style={desk.tabs}>
          {(["entries", "breakdown"] as const).map((key) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: view === key }}
              onPress={() => setView(key)}
              style={[desk.tab, view === key && desk.selected]}
            >
              <Text
                style={[
                  desk.tabText,
                  view === key && { color: "#482337", fontWeight: "700" },
                ]}
              >
                {key === "entries"
                  ? t("Entries", "Partidas")
                  : t("Breakdown", "Distribución")}
              </Text>
            </Pressable>
          ))}
        </View>
        {draft && (
          <Modal
            transparent
            animationType="fade"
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
                          month: month(),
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
        {view === "entries" ? (
          <>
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
              onChange={(v) =>
                setFilter(
                  v === t("Income", "Ingresos")
                    ? "income"
                    : v === t("Expenses", "Gastos")
                      ? "expense"
                      : "all",
                )
              }
            />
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
                        r.type === "income" ? "#e7f2e9" : "#f2eaf0",
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: r.type === "income" ? "#285e42" : "#693b59",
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
                {t(
                  "No entries in this view.",
                  "No hay partidas en esta vista.",
                )}
              </Body>
            )}
          </>
        ) : (
          <View style={{ gap: 16 }}>
            <Text style={st.meta}>
              {t("Share of planned expenses", "Proporción de gastos previstos")}
            </Text>
            {expenses > 0 && (
              <View style={desk.bar}>
                {groups
                  .filter(([, v]) => v > 0)
                  .map(([k, v], i) => (
                    <View
                      key={k}
                      style={{
                        flex: v,
                        backgroundColor: accents[i % accents.length],
                      }}
                    />
                  ))}
              </View>
            )}
            {groups.map(([k, v], i) => (
              <View style={desk.line} key={k}>
                <View
                  style={[
                    desk.dot,
                    { backgroundColor: accents[i % accents.length] },
                  ]}
                />
                <Text style={st.name}>{display(k)}</Text>
                <Text style={st.meta}>
                  {expenses ? Math.round((v / expenses) * 100) : 0}%
                </Text>
                <Text style={st.number}>{cash(v)}</Text>
              </View>
            ))}
            {!groups.length && (
              <Body>
                {t(
                  "Add an expense to see its share here.",
                  "Agrega un gasto para ver su proporción.",
                )}
              </Body>
            )}
          </View>
        )}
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
