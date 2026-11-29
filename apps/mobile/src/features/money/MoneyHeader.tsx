import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "../../core/appearance";

type Section = "Budget" | "Savings" | "Debt" | "Bills";

export default function MoneyHeader({
  section,
  onSection,
  es,
  cash,
  income,
  expenses,
  saved,
  savingsTarget,
  debt,
  bills,
  goalCount,
  debtCount,
  billCount,
}: {
  section: string;
  onSection: (next: Section) => void;
  es: boolean;
  cash: (value: number) => string;
  income: number;
  expenses: number;
  saved: number;
  savingsTarget: number;
  debt: number;
  bills: number;
  goalCount: number;
  debtCount: number;
  billCount: number;
}) {
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const wide = useWindowDimensions().width >= 850;
  const available = income - expenses;
  const monthlyShare =
    income > 0
      ? Math.min(100, Math.max(0, Math.round((expenses / income) * 100)))
      : 0;
  const goalShare =
    savingsTarget > 0
      ? Math.min(100, Math.round((saved / savingsTarget) * 100))
      : 0;
  const items: {
    key: Section;
    index: string;
    glyph: string;
    label: string;
    value: string;
    caption: string;
    tint: string;
  }[] = [
    {
      key: "Budget",
      index: "01",
      glyph: "◫",
      label: t("Budget", "Presupuesto"),
      value: cash(Math.abs(available)),
      caption:
        available < 0
          ? t("over plan", "sobre el plan")
          : t("to allocate", "por asignar"),
      tint: "#F5D9E4",
    },
    {
      key: "Savings",
      index: "02",
      glyph: "◇",
      label: t("Savings", "Ahorros"),
      value: cash(saved),
      caption: t(
        goalCount === 1 ? "1 goal" : `${goalCount} goals`,
        goalCount === 1 ? "1 meta" : `${goalCount} metas`,
      ),
      tint: "#DBEAD9",
    },
    {
      key: "Debt",
      index: "03",
      glyph: "↘",
      label: t("Debt", "Deudas"),
      value: cash(debt),
      caption: t(
        debtCount === 1 ? "1 balance" : `${debtCount} balances`,
        debtCount === 1 ? "1 saldo" : `${debtCount} saldos`,
      ),
      tint: "#E6E0F2",
    },
    {
      key: "Bills",
      index: "04",
      glyph: "◷",
      label: t("Bills", "Facturas"),
      value: cash(bills),
      caption: t(
        billCount === 1 ? "1 reminder" : `${billCount} reminders`,
        billCount === 1 ? "1 recordatorio" : `${billCount} recordatorios`,
      ),
      tint: "#F7E6BA",
    },
  ];
  const focus = items.find((item) => item.key === section) || items[0];
  const heroTitles: Record<Section, string> = {
    Budget: t("Make the month make sense.", "Dale claridad a tu mes."),
    Savings: t("Every little bit adds up.", "Cada aporte suma."),
    Debt: t("See a path forward.", "Mira el camino a seguir."),
    Bills: t("Stay ahead of what’s due.", "Anticípate a tus pagos."),
  };
  const heroCaptions: Record<Section, string> = {
    Budget:
      available < 0
        ? t(
            "Your plan is above income. Adjust a category below.",
            "Tu plan supera tus ingresos. Ajusta una categoría abajo.",
          )
        : t(
            "Still available after the expenses you planned this month.",
            "Aún disponible después de los gastos previstos este mes.",
          ),
    Savings: t(
      `${goalCount} active ${goalCount === 1 ? "goal" : "goals"} · ${goalShare}% of your combined targets`,
      `${goalCount} ${goalCount === 1 ? "meta activa" : "metas activas"} · ${goalShare}% del total de tus metas`,
    ),
    Debt: t(
      `${debtCount} ${debtCount === 1 ? "balance" : "balances"} in your payoff plan`,
      `${debtCount} ${debtCount === 1 ? "saldo" : "saldos"} en tu plan de pago`,
    ),
    Bills: t(
      `${billCount} ${billCount === 1 ? "reminder" : "reminders"} on your list`,
      `${billCount} ${billCount === 1 ? "recordatorio" : "recordatorios"} en tu lista`,
    ),
  };
  return (
    <View style={st.shell}>
      <View style={st.hero}>
        <View style={st.heroTop}>
          <Text style={st.kicker}>
            {t("YOUR MONEY / AT A GLANCE", "TU DINERO / DE UN VISTAZO")}
          </Text>
          <Text style={st.heroMonth}>
            {new Date()
              .toLocaleDateString(es ? "es-US" : "en-US", {
                month: "short",
                year: "numeric",
              })
              .toUpperCase()}
          </Text>
        </View>
        <Text
          accessibilityRole="header"
          style={[st.heroTitle, wide && st.heroTitleWide]}
        >
          {heroTitles[focus.key]}
        </Text>
        <View style={st.heroValueRow}>
          <View style={{ flex: 1 }}>
            <Text style={st.heroValueLabel}>
              {focus.label.toUpperCase()} · {focus.caption.toUpperCase()}
            </Text>
            <Text style={[st.heroValue, wide && st.heroValueWide]}>
              {focus.value}
            </Text>
          </View>
          <View style={st.heroMark}>
            <Text style={st.heroMarkText}>{focus.glyph}</Text>
          </View>
        </View>
        <Text style={st.heroCaption}>{heroCaptions[focus.key]}</Text>
        {section === "Budget" && (
          <View
            style={st.budgetTrack}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={t("Income allocated", "Ingresos asignados")}
            accessibilityValue={{ min: 0, max: 100, now: monthlyShare }}
          >
            <View
              style={[
                st.budgetTrackFill,
                { width: `${monthlyShare}%` as `${number}%` },
              ]}
            />
          </View>
        )}
        {section === "Savings" && (
          <View
            style={st.budgetTrack}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={t(
              "Savings goal progress",
              "Progreso de ahorro",
            )}
            accessibilityValue={{ min: 0, max: 100, now: goalShare }}
          >
            <View
              style={[
                st.budgetTrackFill,
                {
                  width: `${goalShare}%` as `${number}%`,
                  backgroundColor: "#B8D6AD",
                },
              ]}
            />
          </View>
        )}
        {section === "Budget" && (
          <View style={st.heroFoot}>
            <Text style={st.heroFootText}>
              {t("INCOME", "INGRESOS")} {cash(income)}
            </Text>
            <Text style={st.heroFootText}>
              {t("PLANNED", "PREVISTO")} {cash(expenses)}
            </Text>
          </View>
        )}
      </View>
      <View style={st.navHead}>
        <Text style={st.navHeading}>
          {t("Explore your money", "Explora tu dinero")}
        </Text>
        <Text style={st.navHint}>
          {t("Choose a workspace", "Elige una sección")}
        </Text>
      </View>
      <View style={st.nav}>
        {items.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: section === item.key }}
            onPress={() => onSection(item.key)}
            style={[
              st.navCard,
              wide && st.navCardWide,
              section === item.key && st.navCardActive,
            ]}
          >
            <View style={st.navCardTop}>
              <View style={[st.navIcon, { backgroundColor: item.tint }]}>
                <Text style={st.navGlyph}>{item.glyph}</Text>
              </View>
              <Text style={st.navIndex}>{item.index} / 04</Text>
            </View>
            <Text style={st.navLabel}>{item.label}</Text>
            <Text style={st.navValue}>{item.value}</Text>
            <Text style={st.navCaption}>{item.caption} →</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  shell: { gap: 18 },
  hero: {
    backgroundColor: "#281A2A",
    borderRadius: 19,
    padding: 23,
    gap: 13,
    overflow: "hidden",
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  kicker: {
    color: "#E4C27A",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  heroMonth: {
    color: "#D7C6D3",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  heroTitle: {
    color: "#FFF8F1",
    fontFamily: "Georgia",
    fontSize: 33,
    lineHeight: 37,
    maxWidth: 420,
  },
  heroTitleWide: { fontSize: 49, lineHeight: 53, maxWidth: 660 },
  heroValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 3,
  },
  heroValueLabel: {
    color: "#D9BDD0",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.1,
  },
  heroValue: {
    color: "#FFF9F3",
    fontSize: 41,
    lineHeight: 48,
    fontWeight: "900",
    letterSpacing: -1.8,
    fontVariant: ["tabular-nums"],
  },
  heroValueWide: { fontSize: 59, lineHeight: 65 },
  heroMark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#796071",
    backgroundColor: "#54334C",
    alignItems: "center",
    justifyContent: "center",
  },
  heroMarkText: { color: "#F4D58C", fontSize: 32, fontWeight: "600" },
  heroCaption: { color: "#E6D8E1", fontSize: 13, lineHeight: 19 },
  budgetTrack: {
    height: 8,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: "#70566A",
  },
  budgetTrackFill: { height: 8, borderRadius: 5, backgroundColor: "#F1CF7B" },
  heroFoot: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 5,
  },
  heroFootText: {
    color: "#D8C6D4",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  navHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 8,
  },
  navHeading: { color: "#342535", fontSize: 20, fontWeight: "900" },
  navHint: { color: "#816E76", fontSize: 11, fontWeight: "700" },
  nav: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  navCard: {
    flexGrow: 1,
    flexBasis: "47%",
    minWidth: 128,
    minHeight: 139,
    padding: 14,
    borderRadius: 13,
    backgroundColor: "#FFFCF8",
    borderWidth: 1,
    borderColor: "#DCCFC9",
    gap: 3,
  },
  navCardWide: { flexBasis: "23%" },
  navCardActive: {
    backgroundColor: "#FFF0F5",
    borderWidth: 2,
    borderColor: "#A84A76",
  },
  navCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 4,
    marginBottom: 6,
  },
  navIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  navGlyph: { color: "#4F2542", fontSize: 22, fontWeight: "700" },
  navIndex: {
    color: "#9B697F",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  navLabel: { color: "#553246", fontSize: 12, fontWeight: "900" },
  navValue: {
    color: "#2D202E",
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
  },
  navCaption: {
    color: "#86556C",
    fontSize: 11,
    fontWeight: "700",
    marginTop: "auto",
  },
});
