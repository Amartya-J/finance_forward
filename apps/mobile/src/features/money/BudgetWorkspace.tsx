import { useAppearance } from "../../core/appearance";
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
} from "../../core/appearance";
import {
  Body,
  Button,
  Card,
  Field,
  Heading,
  Pills,
  Progress,
  colors,
} from "../../components/ui";
import { amount, month, type Row } from "../../core/domain";

export function BudgetOverview({
  income,
  expenses,
  es,
  demo,
  cash,
  onOpenBudget,
}: {
  income: number;
  expenses: number;
  es: boolean;
  demo: boolean;
  cash: (n: number) => string;
  onOpenBudget: () => void;
}) {
  const t = (en: string, sp: string) => (es ? sp : en);
  const net = income - expenses;
  const planned =
    income > 0
      ? Math.min(100, Math.max(0, Math.round((expenses / income) * 100)))
      : 0;
  const viewWidth = useWindowDimensions().width;
  const compact = viewWidth < 560;
  const wide = viewWidth >= 850;
  return (
    <View style={st.fieldNote}>
      <View
        pointerEvents="none"
        style={[
          st.noteCircle,
          wide && { width: 350, height: 350, borderRadius: 175 },
        ]}
      />
      <View style={st.noteHeader}>
        <Text style={st.noteKicker}>
          {t("THE MONTHLY FIELD NOTE", "LA NOTA DEL MES")}
        </Text>
        <Text style={st.noteEdition}>
          {new Date()
            .toLocaleDateString(es ? "es-US" : "en-US", {
              month: "short",
              year: "numeric",
            })
            .toUpperCase()}
        </Text>
      </View>
      <View
        style={[
          st.noteMain,
          compact && { minHeight: 130 },
          wide && { minHeight: 220 },
        ]}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            accessibilityRole="header"
            style={[
              st.noteTitle,
              compact && { fontSize: 34, lineHeight: 37 },
              wide && { fontSize: 56, lineHeight: 58 },
            ]}
          >
            {compact
              ? t("Money in\nmotion.", "Dinero en\nmovimiento.")
              : t("Your money,\nin motion.", "Tu dinero,\nen movimiento.")}
          </Text>
          <Text style={st.noteCaption}>
            {demo
              ? t(
                  "A sample month you can shape as you explore.",
                  "Un mes de ejemplo para explorar y ajustar.",
                )
              : t(
                  "A clearer view of your monthly plan.",
                  "Una vista más clara de tu plan mensual.",
                )}
          </Text>
        </View>
        <View
          style={[
            st.donut,
            compact && { width: 112, height: 112, borderRadius: 56 },
            wide && { width: 218, height: 218, borderRadius: 109 },
            Platform.OS === "web" &&
              ({
                backgroundImage: `conic-gradient(#C6358D ${planned}%, #E8C9AE ${planned}% 100%)`,
              } as any),
          ]}
        >
          <View
            style={[
              st.donutCenter,
              compact && { width: 82, height: 82, borderRadius: 41 },
              wide && { width: 160, height: 160, borderRadius: 80 },
            ]}
          >
            <Text
              style={[
                st.donutValue,
                compact && { fontSize: 23, lineHeight: 27 },
                wide && { fontSize: 43, lineHeight: 47 },
              ]}
            >
              {planned}%
            </Text>
            <Text style={st.donutLabel}>{t("planned", "previsto")}</Text>
          </View>
        </View>
      </View>
      <View style={st.noteBalance}>
        <Text style={st.noteBalanceLabel}>
          {net < 0
            ? t("OVER BUDGET", "DÉFICIT PREVISTO")
            : t("LEFT TO ALLOCATE", "DISPONIBLE PARA ASIGNAR")}
        </Text>
        <Text style={st.noteAmount}>{cash(Math.abs(net))}</Text>
        <View style={st.noteBar}>
          <View style={[st.noteBarFill, { width: `${planned}%` }]} />
        </View>
        <View style={st.noteLegend}>
          <Text style={st.noteLegendText}>
            {t("INCOME", "INGRESOS")} {cash(income)}
          </Text>
          <Text style={st.noteLegendText}>
            {t("PLANNED", "PREVISTO")} {cash(expenses)}
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(
          "Open monthly budget",
          "Abrir presupuesto mensual",
        )}
        onPress={onOpenBudget}
        style={st.noteAction}
      >
        <Text style={st.noteActionText}>
          {t("OPEN YOUR MONTHLY PLAN", "ABRE TU PLAN MENSUAL")}
        </Text>
        <Text style={st.noteActionArrow}>↗</Text>
      </Pressable>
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
    <View style={money.shell}>
      <View style={money.monthHeader}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={money.eyebrow}>
            {t("YOUR MONTHLY PLAN", "TU PLAN MENSUAL")}
          </Text>
          <Text accessibilityRole="header" style={money.monthTitle}>
            {dateAt(period).toLocaleDateString(es ? "es-US" : "en-US", {
              month: "long",
              year: "numeric",
            })}
          </Text>
          <Text style={money.monthHint}>
            {t(
              "Choose a month to review or adjust its plan.",
              "Elige un mes para revisar o ajustar su plan.",
            )}
          </Text>
          {period.slice(0, 7) !== month().slice(0, 7) && (
            <Pressable
              accessibilityRole="button"
              onPress={() => changeMonth(month())}
              style={money.todayLink}
            >
              <Text style={money.todayText}>
                {t("Jump to this month →", "Ir a este mes →")}
              </Text>
            </Pressable>
          )}
        </View>
        <View style={money.monthArrows}>
          {[-1, 1].map((step) => (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityLabel={
                step < 0
                  ? t("Previous month", "Mes anterior")
                  : t("Next month", "Mes siguiente")
              }
              onPress={() => changeMonth(keyAt(step))}
              style={money.monthArrow}
            >
              <Text style={money.monthArrowText}>{step < 0 ? "‹" : "›"}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={money.monthRail}>
        {[-2, -1, 0, 1, 2].map((offset) => {
          const date = dateAt(period, offset);
          const key = keyAt(offset);
          const hasEntries = allRows.some((row) => matches(row, key));
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={date.toLocaleDateString(
                es ? "es-US" : "en-US",
                { month: "long", year: "numeric" },
              )}
              accessibilityState={{ selected: offset === 0 }}
              onPress={() => changeMonth(key)}
              style={[money.monthChip, offset === 0 && money.monthChipActive]}
            >
              <Text
                style={[
                  money.monthChipText,
                  offset === 0 && money.monthChipTextActive,
                ]}
              >
                {date.toLocaleDateString(es ? "es-US" : "en-US", {
                  month: "short",
                })}
              </Text>
              <View
                style={[
                  money.monthDot,
                  { opacity: hasEntries ? 1 : 0.25 },
                  offset === 0 && money.monthDotActive,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={money.spendingHero}>
        <View style={money.heroTop}>
          <Text style={money.heroKicker}>
            {t("ACTUAL SPENDING", "GASTOS REALES")}
          </Text>
          <Text style={money.heroBadge}>
            {expenses > 0 ? Math.round((totalSpent / expenses) * 100) : 0}%{" "}
            {t("USED", "USADO")}
          </Text>
        </View>
        <Text style={money.heroSpent}>
          {loaded ? cash(totalSpent) : "…"}{" "}
          <Text style={money.heroOf}>/ {cash(expenses)}</Text>
        </Text>
        <Text style={money.heroHint}>
          {totalSpent > expenses
            ? t(
                `${cash(totalSpent - expenses)} above your planned expenses`,
                `${cash(totalSpent - expenses)} por encima de tus gastos previstos`,
              )
            : t(
                `${cash(expenses - totalSpent)} remains in your planned categories`,
                `${cash(expenses - totalSpent)} queda en tus categorías previstas`,
              )}
        </Text>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={t("Monthly spending", "Gastos del mes")}
          accessibilityValue={{
            min: 0,
            max: 100,
            now:
              expenses > 0
                ? Math.min(100, Math.round((totalSpent / expenses) * 100))
                : 0,
          }}
          style={money.heroTrack}
        >
          <View
            style={[
              money.heroTrackFill,
              {
                width:
                  `${expenses > 0 ? Math.min(100, (totalSpent / expenses) * 100) : 0}%` as `${number}%`,
                backgroundColor: totalSpent > expenses ? "#AD405D" : "#CB8DAD",
              },
            ]}
          />
        </View>
        <View style={money.heroFoot}>
          <View>
            <Text style={money.heroFootLabel}>
              {t("PLANNED INCOME", "INGRESOS PREVISTOS")}
            </Text>
            <Text style={money.heroFootValue}>{cash(income)}</Text>
          </View>
          <View>
            <Text style={money.heroFootLabel}>
              {t("PLAN AFTER EXPENSES", "PLAN TRAS GASTOS")}
            </Text>
            <Text style={money.heroFootValue}>
              {net < 0 ? "−" : ""}
              {cash(Math.abs(net))}
            </Text>
          </View>
        </View>
      </View>
      <View style={money.categorySection}>
        <View style={[desk.line, { flexWrap: "wrap" }]}>
          <View>
            <Text style={mint.eyebrow}>
              {t("SPENDING BREAKDOWN", "DESGLOSE DE GASTOS")}
            </Text>
            <Text accessibilityRole="header" style={desk.title}>
              {t("Your categories", "Tus categorías")}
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
        <View style={money.categoryIntro}>
          <Text style={money.categoryIntroText}>
            {t(
              "Follow the categories that make up this month’s plan.",
              "Sigue las categorías que componen el plan de este mes.",
            )}
          </Text>
          <Text style={money.categoryCount}>
            {groups.length} {t("CATEGORIES", "CATEGORÍAS")}
          </Text>
        </View>
        <View style={money.categoryGrid}>
          {groups.map(([k, limit]) => {
            const used = spent(k),
              left = limit - used;
            const ratio = limit ? used / limit : used > 0 ? 1 : 0;
            const color =
              left < 0 ? "#a72159" : ratio >= 0.8 ? "#bc8927" : "#662044";
            return (
              <View key={k} style={[mint.item, wide && { flexBasis: "48%" }]}>
                <View style={[desk.line, { flexWrap: "wrap" }]}>
                  <Pressable
                    style={money.categoryIdentity}
                    accessibilityRole="button"
                    accessibilityLabel={
                      t("Filter by ", "Filtrar por ") + display(k)
                    }
                    onPress={() => drill(k)}
                  >
                    <View style={money.categoryIcon}>
                      <Text style={money.categoryGlyph}>
                        {display(k).slice(0, 1).toUpperCase()}
                      </Text>
                    </View>
                    <View>
                      <Text style={mint.category}>{display(k)}</Text>
                      <Text style={money.categoryLimit}>
                        {t("Monthly cap", "Límite mensual")} {cash(limit)}
                      </Text>
                    </View>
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
                <Text style={money.categorySpend}>
                  {loaded ? cash(used) : "…"}{" "}
                  <Text style={money.categorySpendLabel}>
                    {t("spent", "gastados")}
                  </Text>
                </Text>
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
                <View style={money.categoryActions}>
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
        </View>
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
      <View style={money.flowCard}>
        <Text style={money.eyebrow}>
          {t("CASH FLOW / THIS PLAN", "FLUJO DE EFECTIVO / ESTE PLAN")}
        </Text>
        <Text accessibilityRole="header" style={money.flowTitle}>
          {t("The month in three lines", "El mes en tres cifras")}
        </Text>
        <Text style={money.flowHint}>
          {t(
            "Compare what comes in, what you planned, and what has actually gone out.",
            "Compara lo que entra, lo previsto y lo que realmente has gastado.",
          )}
        </Text>
        {[
          [t("Income", "Ingresos"), income, "#D8B45F"],
          [t("Planned expenses", "Gastos previstos"), expenses, "#BF80A2"],
          [t("Spent so far", "Gastado hasta ahora"), totalSpent, "#8DAF8B"],
        ].map(([label, value, tint]) => (
          <View key={String(label)} style={money.flowRow}>
            <View style={money.flowLine}>
              <Text style={money.flowLabel}>{label}</Text>
              <Text style={money.flowAmount}>
                {loaded || label !== t("Spent so far", "Gastado hasta ahora")
                  ? cash(Number(value))
                  : "…"}
              </Text>
            </View>
            <View style={money.flowTrack}>
              <View
                style={[
                  money.flowFill,
                  {
                    width:
                      `${Math.min(100, income > 0 ? (Number(value) / income) * 100 : 0)}%` as `${number}%`,
                    backgroundColor: String(tint),
                  },
                ]}
              />
            </View>
          </View>
        ))}
        <View style={money.flowBottom}>
          <Text style={money.flowBottomLabel}>
            {net < 0
              ? t("Plan exceeds income", "El plan supera los ingresos")
              : t(
                  "Left after planned expenses",
                  "Disponible tras los gastos previstos",
                )}
          </Text>
          <Text style={money.flowBottomValue}>
            {net < 0 ? "−" : ""}
            {cash(Math.abs(net))}
          </Text>
        </View>
        {history.filter((h) => h.count > 0).length > 1 && (
          <View style={money.historyMini}>
            <Text style={money.eyebrow}>
              {t("SIX-MONTH COMPARISON", "COMPARACIÓN DE SEIS MESES")}
            </Text>
            <View style={money.historyBars}>
              {history.map((h) => (
                <Pressable
                  key={h.key}
                  accessibilityRole="button"
                  accessibilityLabel={`${dateAt(h.key).toLocaleDateString(es ? "es-US" : "en-US", { month: "long" })} · ${t("Income", "Ingresos")} ${cash(h.income)} · ${t("Expenses", "Gastos")} ${cash(h.expense)}`}
                  onPress={() => changeMonth(h.key)}
                  style={money.historyGroup}
                >
                  <View style={money.historyPair}>
                    <View
                      style={[
                        money.historyBar,
                        {
                          height: Math.max(3, (68 * h.income) / peak),
                          backgroundColor: "#D8B45F",
                        },
                      ]}
                    />
                    <View
                      style={[
                        money.historyBar,
                        {
                          height: Math.max(3, (68 * h.expense) / peak),
                          backgroundColor: "#BF80A2",
                        },
                      ]}
                    />
                  </View>
                  <Text style={money.historyLabel}>
                    {dateAt(h.key).toLocaleDateString(es ? "es-US" : "en-US", {
                      month: "short",
                    })}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </View>
      <View ref={ledgerRef} style={desk.panel}>
        <Text style={money.eyebrow}>{t("THE DETAILS", "LOS DETALLES")}</Text>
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
        <Text style={money.ledgerHint}>
          {t(
            "The income and expense entries behind this month’s plan.",
            "Las partidas de ingresos y gastos detrás del plan de este mes.",
          )}
        </Text>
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
const money = StyleSheet.create({
  shell: { gap: 18 },
  monthHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
  },
  eyebrow: {
    color: "#9A5A76",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  monthTitle: {
    color: "#302333",
    fontSize: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginTop: 4,
  },
  monthHint: { color: "#7D6871", fontSize: 12, lineHeight: 17, marginTop: 3 },
  todayLink: {
    alignSelf: "flex-start",
    minHeight: 30,
    justifyContent: "center",
  },
  todayText: { color: "#8A315D", fontSize: 12, fontWeight: "900" },
  monthArrows: { flexDirection: "row", gap: 5 },
  monthArrow: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DCCFCB",
    backgroundColor: "#FFFCF8",
    alignItems: "center",
    justifyContent: "center",
  },
  monthArrowText: {
    color: "#5B2A48",
    fontSize: 27,
    fontWeight: "700",
    lineHeight: 31,
  },
  monthRail: {
    flexDirection: "row",
    gap: 5,
    padding: 5,
    borderRadius: 13,
    backgroundColor: "#EDE4DF",
  },
  monthChip: {
    flex: 1,
    minHeight: 54,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  monthChipActive: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8C8CA",
  },
  monthChipText: { color: "#6F5966", fontSize: 13, fontWeight: "700" },
  monthChipTextActive: { color: "#562842", fontWeight: "900" },
  monthDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#A44170",
  },
  monthDotActive: { backgroundColor: "#A44170" },
  spendingHero: {
    backgroundColor: "#F4E2E9",
    borderWidth: 1,
    borderColor: "#DDBACD",
    borderRadius: 16,
    padding: 21,
    gap: 12,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  heroKicker: {
    color: "#7C3057",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  heroBadge: {
    color: "#6E2F51",
    backgroundColor: "#FFF8F6",
    borderRadius: 7,
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontSize: 10,
    fontWeight: "900",
  },
  heroSpent: {
    color: "#321F31",
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: -1.6,
    fontVariant: ["tabular-nums"],
  },
  heroOf: { color: "#806777", fontSize: 19, fontWeight: "700" },
  heroHint: { color: "#705767", fontSize: 13, lineHeight: 19 },
  heroTrack: {
    height: 10,
    backgroundColor: "#E2C9D5",
    borderRadius: 6,
    overflow: "hidden",
  },
  heroTrackFill: { height: 10, borderRadius: 6 },
  heroFoot: {
    borderTopWidth: 1,
    borderColor: "#D7BCCC",
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
  },
  heroFootLabel: {
    color: "#8B5D73",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  heroFootValue: {
    color: "#3E2A3B",
    fontSize: 17,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
    marginTop: 3,
  },
  categorySection: { gap: 13, paddingTop: 10 },
  categoryIntro: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
  },
  categoryIntroText: { color: "#78636E", fontSize: 13, lineHeight: 18 },
  categoryCount: {
    color: "#9A5373",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  categoryIdentity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    minWidth: 135,
  },
  categoryIcon: {
    width: 37,
    height: 37,
    borderRadius: 10,
    backgroundColor: "#EFDCE5",
    alignItems: "center",
    justifyContent: "center",
  },
  categoryGlyph: { color: "#753A58", fontSize: 17, fontWeight: "900" },
  categoryLimit: { color: "#806C73", fontSize: 11, marginTop: 2 },
  categorySpend: {
    color: "#322332",
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -0.7,
    fontVariant: ["tabular-nums"],
  },
  categorySpendLabel: { color: "#806C74", fontSize: 12, fontWeight: "600" },
  categoryActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 9,
    borderTopWidth: 1,
    borderColor: "#E8DCD7",
    paddingTop: 9,
  },
  flowCard: {
    backgroundColor: "#FFFCF7",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#DECEC5",
    padding: 20,
    gap: 13,
  },
  flowTitle: {
    color: "#342536",
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  flowHint: { color: "#806C75", fontSize: 13, lineHeight: 18, marginTop: -6 },
  flowRow: { gap: 5 },
  flowLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  flowLabel: { color: "#695660", fontSize: 13, fontWeight: "700" },
  flowAmount: {
    color: "#352637",
    fontSize: 14,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  flowTrack: {
    height: 8,
    borderRadius: 5,
    backgroundColor: "#EEE5E1",
    overflow: "hidden",
  },
  flowFill: { height: 8, borderRadius: 5 },
  flowBottom: {
    borderTopWidth: 1,
    borderColor: "#E5D9D3",
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  flowBottomLabel: { color: "#67545F", fontSize: 12, fontWeight: "800" },
  flowBottomValue: {
    color: "#602C4A",
    fontSize: 20,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  historyMini: {
    gap: 10,
    borderTopWidth: 1,
    borderColor: "#E5D9D3",
    paddingTop: 13,
  },
  historyBars: { flexDirection: "row", gap: 8, alignItems: "flex-end" },
  historyGroup: { flex: 1, alignItems: "center", gap: 5 },
  historyPair: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 3,
    height: 70,
  },
  historyBar: { width: 9, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  historyLabel: { color: "#7B6970", fontSize: 10 },
  ledgerHint: { color: "#7F6C74", fontSize: 13, lineHeight: 18, marginTop: -9 },
});
const st = StyleSheet.create({
  fieldNote: {
    backgroundColor: "#F6DEBC",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#4B263B",
    overflow: "hidden",
    padding: 24,
    gap: 20,
  },
  noteCircle: {
    position: "absolute",
    right: -65,
    top: -80,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "#F0CFA7",
    borderWidth: 1,
    borderColor: "#D3AE87",
  },
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  noteKicker: {
    color: "#5A233D",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  noteEdition: {
    color: "#644656",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  noteMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 160,
  },
  noteTitle: {
    color: "#321C2C",
    fontFamily: "Georgia",
    fontSize: 42,
    lineHeight: 44,
    letterSpacing: -1.7,
  },
  noteCaption: {
    color: "#6C4D5A",
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 245,
    marginTop: 10,
  },
  donut: {
    width: 138,
    height: 138,
    borderRadius: 69,
    backgroundColor: "#C6358D",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#9B526D",
  },
  donutCenter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F6DEBC",
    alignItems: "center",
    justifyContent: "center",
  },
  donutValue: {
    color: "#321C2C",
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "900",
    letterSpacing: -1,
  },
  donutLabel: {
    color: "#6C4D5A",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  noteBalance: {
    backgroundColor: "#FFF9EE",
    borderRadius: 13,
    padding: 18,
    gap: 8,
    borderWidth: 1,
    borderColor: "#E2C9B4",
  },
  noteBalanceLabel: {
    color: "#8D2C62",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  noteAmount: {
    color: "#321C2C",
    fontFamily: "Georgia",
    fontSize: 48,
    lineHeight: 53,
    fontWeight: "700",
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
  },
  noteBar: {
    height: 9,
    borderRadius: 5,
    backgroundColor: "#E8D9CC",
    overflow: "hidden",
    marginTop: 3,
  },
  noteBarFill: { height: 9, borderRadius: 5, backgroundColor: "#C6358D" },
  noteLegend: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  noteLegendText: { color: "#604B55", fontSize: 11, fontWeight: "800" },
  noteAction: {
    backgroundColor: "#321C2C",
    borderRadius: 10,
    minHeight: 54,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  noteActionText: {
    color: "#FFF7EC",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.1,
  },
  noteActionArrow: { color: "#EED578", fontSize: 25, fontWeight: "700" },
  folio: {
    alignSelf: "flex-start",
    backgroundColor: "#EED578",
    color: "#341725",
    fontSize: 11,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginBottom: 16,
    zIndex: 1,
  },
  headline: {
    color: "#FFF8EC",
    fontFamily: "Georgia",
    fontSize: 46,
    lineHeight: 49,
    letterSpacing: -2.4,
    marginVertical: 12,
    zIndex: 1,
  },
  chapter: {
    color: "#624656",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  summary: {
    backgroundColor: "#321C2C",
    padding: 28,
    borderRadius: 22,
    minHeight: 420,
    gap: 8,
    overflow: "hidden",
  },
  orbOuter: {
    position: "absolute",
    right: -75,
    top: 5,
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1,
    borderColor: "#92627B",
    opacity: 0.7,
  },
  orbInner: {
    position: "absolute",
    right: -22,
    top: 52,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#512A43",
    opacity: 0.85,
  },
  kicker: {
    color: "#D7BAC9",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
    zIndex: 1,
  },
  statLabel: {
    color: "#C8AABD",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  white: { color: "#FFF5E7", fontSize: 20, fontWeight: "700" },
  balanceLabel: {
    color: "#EED578",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.7,
    marginTop: 16,
    zIndex: 1,
  },
  balance: {
    color: "#FFF8EC",
    fontFamily: "Georgia",
    fontSize: 54,
    fontWeight: "700",
    zIndex: 1,
    fontVariant: ["tabular-nums"],
  },
  stats: {
    flexDirection: "row",
    gap: 18,
    padding: 17,
    marginTop: 18,
    backgroundColor: "#56344A",
    borderRadius: 12,
    borderTopWidth: 1,
    borderColor: "#755168",
    zIndex: 1,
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
    backgroundColor: "#FFFCF8",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#DFD1CA",
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 23,
    fontWeight: "900",
    color: "#31252e",
    letterSpacing: -0.4,
  },
  add: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    backgroundColor: "#702748",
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
  item: {
    flexGrow: 1,
    flexBasis: "100%",
    backgroundColor: "#FFFCF8",
    borderWidth: 1,
    borderColor: "#DFD1CA",
    borderRadius: 13,
    padding: 15,
    gap: 12,
  },
  category: { color: "#442237", fontSize: 16, fontWeight: "900" },
  status: {
    fontSize: 12,
    fontWeight: "600",
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 7,
  },
  track: {
    height: 9,
    backgroundColor: "#EEE3E6",
    borderRadius: 6,
    overflow: "hidden",
  },
  link: { minHeight: 39, justifyContent: "center" },
  linkText: { fontWeight: "800", fontSize: 12, color: "#7C2E57" },
  overEditor: {
    backgroundColor: "#faf7f2",
    padding: 14,
    gap: 10,
    borderRadius: 10,
  },
});
