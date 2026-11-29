import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "./appearance";
import { Button, Field } from "./ui";
import type { Language } from "./domain";
import Ionicons from "./AppIcons";
import LemonadeGame, {
  initialBusiness,
  type BusinessState,
} from "./LemonadeGame";

type Fill = {
  asset: string;
  side: "buy" | "sell";
  qty: number;
  price: number;
  day: number;
};
type InvestingState = {
  fills?: Fill[];
  cash: number;
  holdings: Record<string, number>;
  day: number;
};

const STORAGE_KEY = "finance-forward-practice-v1";

const assets = [
  [
    "bright",
    "BRPT",
    "Bright Path Co.",
    "Common stock",
    "Acción ordinaria",
    42.5,
  ],
  [
    "market",
    "TMKT",
    "Total Market Fund",
    "Stock fund",
    "Fondo de acciones",
    86.25,
  ],
  ["steady", "SBD", "Steady Bond Fund", "Bond fund", "Fondo de bonos", 25],
  [
    "luma",
    "LUMA",
    "Luma Software",
    "Growth stock · Software",
    "Acción de crecimiento · Software",
    34,
  ],
  [
    "iron",
    "IRON",
    "Iron Valley Works",
    "Value stock · Manufacturing",
    "Acción de valor · Manufactura",
    27.5,
  ],
  [
    "grid",
    "GRID",
    "Goldline Utilities",
    "Income stock · Utilities",
    "Acción de ingresos · Servicios públicos",
    51,
  ],
  [
    "pantry",
    "PTRY",
    "Pantry Lane Markets",
    "Common stock · Groceries",
    "Acción ordinaria · Alimentos",
    18.75,
  ],
  [
    "roam",
    "ROAM",
    "Roam Travel Group",
    "Cyclical stock · Travel",
    "Acción cíclica · Viajes",
    31.25,
  ],
  [
    "harbor",
    "HRBP",
    "Harbor Preferred",
    "Preferred stock · Infrastructure",
    "Acción preferente · Infraestructura",
    24.8,
  ],
].map(([id, ticker, name, type, typeEs, price]) => ({
  id: String(id),
  ticker: String(ticker),
  name: String(name),
  type: String(type),
  typeEs: String(typeEs),
  price: Number(price),
}));
const tickers = assets.map((a) => a.ticker);
const initialInvesting: InvestingState = { cash: 500, holdings: {}, day: 0 };

export default function PracticeScreen({
  language,
  initialMode = "Simulate",
  onOpenGuide,
}: {
  language: Language;
  initialMode?: "Simulate" | "Invest";
  onOpenGuide: () => void;
}) {
  const es = language === "es";
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const currency = useMemo(
    () =>
      new Intl.NumberFormat(es ? "es-US" : "en-US", {
        style: "currency",
        currency: "USD",
      }),
    [es],
  );
  const cash = (n: number) => currency.format(n);
  const [mode, setMode] = useState<"Simulate" | "Invest">(initialMode);
  useEffect(() => setMode(initialMode), [initialMode]);
  const [business, setBusiness] = useState<BusinessState>(initialBusiness);
  const [investing, setInvesting] = useState<InvestingState>(initialInvesting);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved.business)
          setBusiness({
            ...initialBusiness,
            ...saved.business,
            upgrades: {
              ...initialBusiness.upgrades,
              ...saved.business.upgrades,
            },
            history: Array.isArray(saved.business.history)
              ? saved.business.history
              : [],
            lastResult:
              saved.business.lastResult?.visitors !== undefined
                ? saved.business.lastResult
                : undefined,
          });
        if (saved.investing)
          setInvesting({ ...initialInvesting, ...saved.investing });
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready)
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ business, investing }),
      ).catch(() => undefined);
  }, [business, investing, ready]);

  const [symbol, setSymbol] = useState(0),
    [range, setRange] = useState(5),
    [side, setSide] = useState<"buy" | "sell">("buy"),
    [qty, setQty] = useState("1"),
    [review, setReview] = useState(false),
    [chartW, setChartW] = useState(300);
  const selected = assets[symbol];
  const [instructions, setInstructions] = useState(false);
  const quote = (a: (typeof assets)[number], d: number) => {
    const phase = assets.indexOf(a) + 1;
    return Math.max(
      0.01,
      Math.round(
        a.price *
          (1 +
            0.09 * Math.sin(d * 0.37 * phase) +
            0.035 * Math.sin(d * 0.87) +
            0.02 * Math.sin(d * 0.19 * phase)) *
          100,
      ) / 100,
    );
  };
  const practicePrice = (a: (typeof assets)[number]) => quote(a, investing.day);
  const price = practicePrice(selected),
    shares = investing.holdings[selected.id] || 0,
    units = Number(qty),
    cost = Math.round(units * price * 100) / 100;
  const valid =
    /^[1-9]\d*$/.test(qty) &&
    Number.isSafeInteger(units) &&
    (side === "buy" ? cost <= investing.cash : units <= shares);
  const points = Array.from({ length: range }, (_, i) =>
      quote(selected, investing.day - range + 1 + i),
    ),
    low = Math.min(...points),
    high = Math.max(...points);
  const diff = price - points[0];
  const portfolioValue = useMemo(
    () =>
      assets.reduce(
        (total, asset) =>
          total + (investing.holdings[asset.id] || 0) * practicePrice(asset),
        0,
      ),
    [investing.holdings, investing.day],
  );

  const fill = () => {
    if (!ready || !valid || !review) return;
    setInvesting((c) => {
      const held = c.holdings[selected.id] || 0;
      if (
        c.day !== investing.day ||
        (side === "buy" ? c.cash < cost : held < units)
      )
        return c;
      return {
        ...c,
        cash:
          Math.round((c.cash + (side === "buy" ? -cost : cost)) * 100) / 100,
        holdings: {
          ...c.holdings,
          [selected.id]: held + (side === "buy" ? units : -units),
        },
        fills: [
          { asset: selected.id, side, qty: units, price, day: c.day },
          ...(c.fills || []),
        ],
      };
    });
    setReview(false);
    setQty("1");
  };
  return (
    <View style={lab.shell}>
      <View style={lab.hubHeader}><View style={lab.hubIcon}><Ionicons name="barbell" size={38} color="#C6358D" /></View><View style={{flex:1, gap:6}}><Text accessibilityRole="header" style={lab.hubTitle}>{t("Practice hub", "Centro de práctica")}</Text><Text style={lab.body}>{t("Try it. Learn from it. Grow your confidence.", "Prueba, aprende y gana confianza.")}</Text></View></View>
      <View style={lab.tabRow}>
        {(["Simulate", "Invest"] as const).map((id, i) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: mode === id }}
            onPress={() => setMode(id)}
            style={[lab.tab, mode === id && lab.chosen]}
          >
            <Text style={[lab.tabText, mode === id && lab.chosenText]}>
              {i
                ? t("Investing lab", "Laboratorio de inversión")
                : t("Business lab", "Laboratorio de negocios")}
            </Text>
          </Pressable>
        ))}
      </View>
      {mode === "Simulate" ? (
        <LemonadeGame
          business={business}
          setBusiness={setBusiness}
          ready={ready}
          es={es}
          cash={cash}
        />
      ) : (
        <View style={broker.screen}>
          <View style={broker.portfolioHero}>
            <View style={broker.row}>
              <Text style={broker.flag}>
                {t("PAPER TRADING", "SIMULADOR BURSÁTIL")}
              </Text>
              <Text style={broker.heroMuted}>
                {t("Market day", "Día de mercado")} {investing.day + 1}
              </Text>
            </View>
            <Text accessibilityRole="header" style={broker.heroLight}>
              {t("Portfolio value", "Valor del portafolio")}
            </Text>
            <Text style={broker.hero}>
              {cash(investing.cash + portfolioValue)}
            </Text>
            <View style={broker.row}>
              <Text style={broker.heroMuted}>
                {t("Buying power", "Efectivo disponible")}{" "}
                {cash(investing.cash)}
              </Text>
              <Text style={broker.heroLight}>
                {t("Return", "Resultado")}{" "}
                {cash(investing.cash + portfolioValue - 500)}
              </Text>
            </View>
            <Text style={broker.heroMuted}>
              {t(
                "Simulated prices · $500 starting cash · No real orders",
                "Precios simulados · $500 iniciales · Sin órdenes reales",
              )}
            </Text>
          </View>
          <View style={broker.ticket}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: instructions }}
              accessibilityLabel={t(
                "How to paper trade",
                "Cómo operar en el simulador",
              )}
              onPress={() => setInstructions(!instructions)}
            >
              <Text style={lab.section}>
                {t("How to paper trade", "Cómo operar en el simulador")}{" "}
                {instructions ? "−" : "+"}
              </Text>
            </Pressable>
            {instructions && (
              <>
                <Text style={lab.body}>
                  {t(
                    "1. Pick a ticker. Switch between 5D, 10D and 30D to compare simulated prices.",
                    "1. Elige un símbolo. Alterna entre 5D, 10D y 30D para comparar precios simulados.",
                  )}
                </Text>
                <Text style={lab.body}>
                  {t(
                    "2. Choose Buy and enter whole shares. Review the total against your buying power, then select Confirm paper order.",
                    "2. Elige Comprar e indica acciones enteras. Compara el total con tu efectivo y confirma la orden simulada.",
                  )}
                </Text>
                <Text style={lab.body}>
                  {t(
                    "3. Advance a market day and check Positions. To sell, select the same ticker, choose Sell and confirm. Recent orders records each fill.",
                    "3. Avanza un día y revisa Posiciones. Para vender, elige el mismo símbolo, pulsa Vender y confirma. Cada operación aparece en Órdenes recientes.",
                  )}
                </Text>
                <Button
                  secondary
                  label={t(
                    "Read the stock field guide",
                    "Leer la guía de acciones",
                  )}
                  onPress={onOpenGuide}
                />
              </>
            )}
          </View>
          <View style={broker.rule} />
          <Text accessibilityRole="header" style={broker.section}>
            {t("Explore the market", "Explora el mercado")}
          </Text>
          <Text style={broker.subline}>
            {t(
              "Pick an asset, explore its simulated price, then place a practice order.",
              "Elige un activo, explora su precio simulado y crea una orden de práctica.",
            )}
          </Text>
          <View style={broker.row}>
            {assets.map((a, i) => (
              <Pressable
                key={a.id}
                accessibilityRole="button"
                accessibilityLabel={tickers[i]}
                accessibilityState={{ selected: i === symbol }}
                onPress={() => {
                  setSymbol(i);
                  setReview(false);
                }}
                style={[broker.chip, i === symbol && broker.active]}
              >
                <Text style={[broker.light, i === symbol && broker.ink]}>
                  {tickers[i]}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={broker.marketCard}>
            <Text style={broker.marketMeta}>
              {selected.name} · {tickers[symbol]} ·{" "}
              {es ? selected.typeEs : selected.type}
            </Text>
            <View style={broker.marketHeadline}>
              <Text style={broker.quote}>{cash(price)}</Text>
              <Text style={broker.marketDelta}>
                {diff >= 0 ? "+" : ""}
                {((diff / points[0]) * 100).toFixed(2)}%
              </Text>
            </View>
            <Text style={broker.marketMeta}>
              {range} {t("simulated market days", "días de mercado simulados")}
            </Text>
            <View
              accessible
              accessibilityLabel={
                t("Simulated price chart", "Gráfico de precios simulados") +
                ": " +
                cash(low) +
                " – " +
                cash(high)
              }
              onLayout={(e) => setChartW(e.nativeEvent.layout.width)}
              style={{ height: 116, overflow: "hidden" }}
            >
              {points.slice(1).map((v, i) => {
                const dx = chartW / (range - 1),
                  y = (n: number) => 104 - (90 * (n - low)) / (high - low || 1),
                  y1 = y(points[i]),
                  y2 = y(v),
                  len = Math.hypot(dx, y2 - y1);
                return (
                  <View
                    key={i}
                    style={{
                      position: "absolute",
                      left: (i + 0.5) * dx - len / 2,
                      top: (y1 + y2) / 2 - 1,
                      height: 2,
                      width: len,
                      backgroundColor: "#873757",
                      transform: [{ rotate: Math.atan2(y2 - y1, dx) + "rad" }],
                    }}
                  />
                );
              })}
            </View>
            <View style={broker.row}>
              {[5, 10, 30].map((n) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: n === range }}
                  key={n}
                  onPress={() => setRange(n)}
                  style={[broker.chip, n === range && broker.active]}
                >
                  <Text style={[broker.light, n === range && broker.ink]}>
                    {n}D
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={!ready}
            style={broker.chip}
            onPress={() => {
              setReview(false);
              setInvesting((c) => ({ ...c, day: c.day + 1 }));
            }}
          >
            <Text style={broker.light}>
              {t("Advance market day →", "Avanzar un día →")}
            </Text>
          </Pressable>
          <View style={broker.ticket}>
            <Text style={broker.ticketKicker}>
              {t("TRADE TICKET  /  PRACTICE ONLY", "ORDEN  /  SOLO PRÁCTICA")}
            </Text>
            <Text accessibilityRole="header" style={lab.section}>
              {t("Market order", "Orden de mercado")} · {tickers[symbol]}
            </Text>
            <View style={broker.row}>
              {(["buy", "sell"] as const).map((action) => (
                <Button
                  key={action}
                  secondary={side !== action}
                  label={
                    action === "buy" ? t("Buy", "Comprar") : t("Sell", "Vender")
                  }
                  onPress={() => {
                    setSide(action);
                    setReview(false);
                  }}
                />
              ))}
            </View>
            <Field
              label={t("Shares", "Acciones")}
              value={qty}
              numeric
              onChange={(v) => {
                setQty(v);
                setReview(false);
              }}
            />
            <View style={broker.orderTotal}>
              <View>
                <Text style={broker.orderLabel}>
                  {t("ORDER ESTIMATE", "TOTAL ESTIMADO")}
                </Text>
                <Text style={broker.orderHint}>
                  {t("Shares held", "Acciones en cartera")}: {shares}
                </Text>
              </View>
              <Text style={broker.orderValue}>
                {Number.isSafeInteger(units) && units > 0 ? cash(cost) : "—"}
              </Text>
            </View>
            {!valid && (
              <Text style={lab.body}>
                {t(
                  "Enter a whole number within your cash or shares available.",
                  "Ingresa una cantidad entera dentro del saldo o acciones disponibles.",
                )}
              </Text>
            )}
            {review && (
              <Text style={lab.body}>
                {(side === "buy" ? t("Buy", "Comprar") : t("Sell", "Vender")) +
                  " " +
                  units +
                  " " +
                  tickers[symbol] +
                  " × " +
                  cash(price) +
                  " = " +
                  cash(cost)}
              </Text>
            )}
            <Button
              disabled={!ready || !valid}
              label={
                review
                  ? t("Confirm paper order", "Confirmar orden simulada")
                  : t("Review order", "Revisar orden")
              }
              onPress={() => (review ? fill() : setReview(true))}
            />
          </View>
          <Text accessibilityRole="header" style={broker.section}>
            {t("Positions", "Posiciones")}
          </Text>
          {assets.filter((a) => investing.holdings[a.id] > 0).length === 0 && (
            <Text style={broker.muted}>
              {t("No positions yet.", "Aún no tienes posiciones.")}
            </Text>
          )}
          {assets.map((a, i) =>
            investing.holdings[a.id] > 0 ? (
              <View key={a.id} style={broker.row}>
                <Text style={broker.light}>
                  {tickers[i]} · {investing.holdings[a.id]}{" "}
                  {t("shares", "acciones")}
                </Text>
                <Text style={broker.light}>
                  {cash(investing.holdings[a.id] * practicePrice(a))}
                </Text>
              </View>
            ) : null,
          )}
          <Text accessibilityRole="header" style={broker.section}>
            {t("Recent orders", "Órdenes recientes")}
          </Text>
          {!investing.fills?.length && (
            <Text style={broker.muted}>
              {t(
                "Filled paper orders appear here.",
                "Aquí aparecerán tus órdenes simuladas.",
              )}
            </Text>
          )}
          {(investing.fills || []).slice(0, 10).map((f, i) => (
            <Text key={i} style={broker.light}>
              {t("Day", "Día")} {f.day + 1} ·{" "}
              {f.side === "buy" ? t("Bought", "Compra") : t("Sold", "Venta")}{" "}
              {f.qty} {tickers[assets.findIndex((a) => a.id === f.asset)]} @{" "}
              {cash(f.price)}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}
const lab = StyleSheet.create({
  shell: { gap: 22 },
  hubHeader: { flexDirection: "row", alignItems: "center", gap: 18, paddingVertical: 15 },
  hubIcon: { width: 78, height: 78, borderRadius: 22, backgroundColor: "#FCE9F5", borderWidth: 2, borderBottomWidth: 5, borderColor: "#ECC3DE", alignItems: "center", justifyContent: "center" },
  hubTitle: { color: "#342434", fontSize: 30, lineHeight: 37, fontWeight: "800" },
  tabRow: {
    flexDirection: "row",
    gap: 7,
    padding: 5,
    borderRadius: 14,
    backgroundColor: "#FCF0F8",
  },
  tab: {
    flex: 1,
    minHeight: 45,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
    borderRadius: 13,
  },
  chosen: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: "#E9BAD8",
  },
  tabText: { fontSize: 13, fontWeight: "800", color: "#5C4A54" },
  chosenText: { color: "#612546" },
  body: { fontSize: 15, lineHeight: 22, color: "#695A63" },
  section: { fontSize: 22, fontWeight: "800", color: "#342434" },
});

const broker = StyleSheet.create({
  screen: {
    gap: 17,
  },
  portfolioHero: {
    padding: 23,
    gap: 12,
    backgroundColor: "#241B28",
    borderRadius: 17,
  },
  flag: {
    color: "#F1CE7A",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.6,
  },
  muted: { color: "#695A63", fontSize: 13, lineHeight: 19 },
  light: { color: "#392737", fontWeight: "700", fontSize: 14 },
  heroMuted: { color: "#D9C8D5", fontSize: 13, lineHeight: 19 },
  heroLight: { color: "#FFF8F0", fontSize: 14, fontWeight: "700" },
  hero: { color: "#fff", fontSize: 45, fontWeight: "800", letterSpacing: -2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  rule: { height: 1, backgroundColor: "#D9C9C8", marginVertical: 4 },
  section: { color: "#342434", fontSize: 23, fontWeight: "800" },
  subline: { color: "#77636C", fontSize: 14, lineHeight: 20, marginTop: -8 },
  marketCard: {
    backgroundColor: "#FFFCF7",
    borderWidth: 1,
    borderColor: "#DCCFC9",
    borderRadius: 15,
    padding: 18,
    gap: 10,
  },
  marketMeta: { color: "#745D68", fontSize: 13, fontWeight: "600" },
  marketHeadline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  marketDelta: {
    color: "#6E7450",
    fontSize: 15,
    fontWeight: "800",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: "#E6EBD9",
  },
  quote: {
    color: "#2E2130",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1,
  },
  chip: {
    minHeight: 42,
    justifyContent: "center",
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#D6C9CC",
    backgroundColor: "#FFFDF9",
    alignItems: "center",
  },
  active: { backgroundColor: "#5B2342", borderColor: "#5B2342" },
  ink: { color: "#ffffff" },
  ticket: {
    backgroundColor: "#FFFCF7",
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#DCCFC9",
    gap: 14,
  },
  ticketKicker: {
    color: "#925F75",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  orderTotal: {
    backgroundColor: "#F3EBE6",
    borderRadius: 10,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  orderLabel: {
    color: "#835A6B",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  orderHint: { color: "#6D5964", fontSize: 12, marginTop: 3 },
  orderValue: {
    color: "#332235",
    fontSize: 23,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
});
