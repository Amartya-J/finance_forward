import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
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
  const wide = useWindowDimensions().width >= 850;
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
      <BudgetOverview {...{ income, expenses, es, demo, cash }} />
      <View
        style={{
          flexDirection: wide ? "row" : "column",
          gap: 16,
          alignItems: "stretch",
        }}
      >
        <View style={{ flex: wide ? 1 : undefined, minWidth: 0 }}>
          <Card>
            <Text style={st.chapter}>02 / {t("SPENDING", "GASTOS")}</Text>
            <Heading>
              {t("Expense breakdown", "Distribución de gastos")}
            </Heading>
            <Body>
              {t(
                "Share of this month’s planned expenses",
                "Proporción de los gastos previstos del mes",
              )}
            </Body>
            {groups.map(([k, v]) => (
              <View key={k} style={{ gap: 5 }}>
                <View style={st.row}>
                  <Text style={st.name}>{display(k)}</Text>
                  <Text>
                    {cash(v)} ·{" "}
                    {expenses ? Math.round((v / expenses) * 100) : 0}%
                  </Text>
                </View>
                <Progress value={expenses ? v / expenses : 0} />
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
          </Card>
        </View>
        <View style={{ flex: wide ? 1.5 : undefined, minWidth: 0 }}>
          <Card>
            <Text style={st.chapter}>03 / {t("LEDGER", "REGISTRO")}</Text>
            <Heading>{t("Budget entries", "Partidas del presupuesto")}</Heading>
            <Button
              label={t("Add entry", "Agregar partida")}
              onPress={() => edit()}
            />
            {draft && (
              <View style={st.editor}>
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
              </View>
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
          </Card>
        </View>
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
