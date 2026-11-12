import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, colors, Field } from "./ui";
import type { Language } from "./domain";

type BusinessState = {
  day: number;
  cash: number;
  price: number;
  cups: number;
  marketing: number;
  lastResult?: {
    weather: string;
    sold: number;
    revenue: number;
    cost: number;
    profit: number;
  };
};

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
const initialBusiness: BusinessState = {
  day: 1,
  cash: 60,
  price: 2.5,
  cups: 24,
  marketing: 5,
};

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
  const [station, setStation] = useState(0);
  const [business, setBusiness] = useState<BusinessState>(initialBusiness);
  const [investing, setInvesting] = useState<InvestingState>(initialInvesting);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved.business) setBusiness(saved.business);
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
  const [instructions, setInstructions] = useState(true);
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

  const runDay = () => {
    const weatherCycle = [
      { name: t("Sunny", "Soleado"), factor: 1.25 },
      { name: t("Warm", "Cálido"), factor: 1 },
      { name: t("Cloudy", "Nublado"), factor: 0.72 },
      { name: t("Very hot", "Muy caluroso"), factor: 1.45 },
    ];
    const weather = weatherCycle[(business.day - 1) % weatherCycle.length];
    const interest = Math.max(5, 34 - business.price * 6);
    const demand = Math.round(
      interest * weather.factor + business.marketing * 1.4,
    );
    const sold = Math.min(business.cups, demand);
    const supplies = business.cups * 0.72;
    const revenue = sold * business.price;
    const profit = revenue - supplies - business.marketing;
    setBusiness((current) => ({
      ...current,
      day: current.day + 1,
      cash: Math.max(0, current.cash + profit),
      lastResult: {
        weather: weather.name,
        sold,
        revenue,
        cost: supplies + current.marketing,
        profit,
      },
    }));
  };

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
        <>
          <View style={lab.heading}>
            <Text style={lab.kicker}>
              {t("BUSINESS LAB", "LABORATORIO DE NEGOCIOS")}
            </Text>
            <Text accessibilityRole="header" style={lab.title}>
              {t("Run a lemonade stand", "Administra un puesto de limonada")}
            </Text>
            <Text style={lab.body}>
              {t(
                "Choose your price, stock and sign budget. Run one day, then use the ledger to decide what to change tomorrow.",
                "Elige el precio, el inventario y el presupuesto para anuncios. Abre el puesto un día y revisa las cuentas antes de planear el siguiente.",
              )}
            </Text>
          </View>
          <View style={lab.map}>
            <Image
              source={require("../assets/market-block.png")}
              accessible={false}
              resizeMode="cover"
              style={{
                width: "100%",
                height: "100%",
                transform: [
                  { scale: [1, 1.12, 1.16, 1][station] },
                  { translateX: [0, -8, 10, 0][station] },
                ],
              }}
            />
            <Text style={lab.mapTag}>
              {t("Market square", "Plaza del mercado")} / {t("Day", "Día")}{" "}
              {business.day}
            </Text>
            {[
              ["01", 48, 53],
              ["02", 72, 36],
              ["03", 25, 70],
            ].map(([n, x, y], i) => (
              <Pressable
                key={n}
                onPress={() => setStation(i)}
                accessibilityRole="button"
                accessibilityLabel={
                  [
                    t("Price station", "Estación de precios"),
                    t("Stock station", "Estación de inventario"),
                    t("Promotion station", "Estación de promoción"),
                  ][i]
                }
                style={[
                  lab.pin,
                  {
                    left: (x + "%") as `${number}%`,
                    top: (y + "%") as `${number}%`,
                    backgroundColor: station === i ? colors.primary : "#493e34",
                  },
                ]}
              >
                <Text style={lab.white}>{n}</Text>
              </Pressable>
            ))}
          </View>
          <View style={lab.stats}>
            {[
              [t("Cash in till", "Efectivo en caja"), cash(business.cash)],
              [
                t("Planned costs", "Gastos previstos"),
                cash(business.cups * 0.72 + business.marketing),
              ],
            ].map(([name, value]) => (
              <View style={lab.stat} key={name}>
                <Text style={lab.meta}>{name}</Text>
                <Text style={lab.value}>{value}</Text>
              </View>
            ))}
          </View>
          <View style={lab.panel}>
            <View style={lab.inline}>
              {[
                t("01 Price", "01 Precio"),
                t("02 Stock", "02 Inventario"),
                t("03 Signs", "03 Anuncios"),
                t("Ledger", "Balance"),
              ].map((label, i) => (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityState={{ selected: i === station }}
                  onPress={() => setStation(i)}
                  style={[lab.minor, station === i && lab.mark]}
                >
                  <Text style={lab.tabText}>{label}</Text>
                </Pressable>
              ))}
            </View>
            {station < 3 ? (
              <>
                <Text accessibilityRole="header" style={lab.section}>
                  {
                    [
                      t("Price per cup", "Precio por vaso"),
                      t("Cups to prepare", "Vasos para preparar"),
                      t("Promotion budget", "Presupuesto de promoción"),
                    ][station]
                  }
                </Text>
                <Text style={lab.body}>
                  {
                    [
                      t(
                        "A higher price earns more per sale but can mean fewer customers.",
                        "Un precio más alto genera más por venta, pero puede atraer menos clientes.",
                      ),
                      t(
                        "Every cup costs $0.72 to prepare, even if it goes unsold.",
                        "Preparar cada vaso cuesta $0.72, aunque no se venda.",
                      ),
                      t(
                        "Signs cost money to put up, but can bring more customers to your stand.",
                        "Los anuncios cuestan dinero, pero pueden atraer más clientes al puesto.",
                      ),
                    ][station]
                  }
                </Text>
                <View style={lab.counter}>
                  {[-1, 0, 1].map((dir) => {
                    const key = (["price", "cups", "marketing"] as const)[
                      station
                    ];
                    const value = business[key];
                    const min = [1, 8, 0][station],
                      max = [5, 60, 15][station],
                      step = [0.5, 4, 5][station],
                      off = dir < 0 ? value <= min : value >= max;
                    return dir === 0 ? (
                      <Text key={dir} style={lab.value}>
                        {station === 1 ? value : cash(value)}
                      </Text>
                    ) : (
                      <Pressable
                        key={dir}
                        accessibilityRole="button"
                        accessibilityLabel={
                          dir < 0
                            ? t("Decrease", "Reducir")
                            : t("Increase", "Aumentar")
                        }
                        disabled={off}
                        onPress={() =>
                          setBusiness((old) => ({
                            ...old,
                            [key]: Math.min(
                              max,
                              Math.max(min, old[key] + dir * step),
                            ),
                          }))
                        }
                        style={[lab.adjust, off && { opacity: 0.4 }]}
                      >
                        <Text style={lab.tabText}>{dir < 0 ? "−" : "+"}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : (
              <>
                <Text accessibilityRole="header" style={lab.section}>
                  {business.lastResult
                    ? t(
                        `Sales ledger · Day ${business.day - 1}`,
                        `Libro de ventas · Día ${business.day - 1}`,
                      )
                    : t("Sales ledger", "Libro de ventas")}
                </Text>
                {business.lastResult ? (
                  [
                    [t("Weather", "Clima"), business.lastResult.weather],
                    [
                      t("Cups sold", "Vasos vendidos"),
                      business.lastResult.sold,
                    ],
                    [t("Sales", "Ventas"), cash(business.lastResult.revenue)],
                    [t("Costs", "Costos"), cash(business.lastResult.cost)],
                    [t("Profit", "Ganancia"), cash(business.lastResult.profit)],
                  ].map(([label, value]) => (
                    <View key={label} style={lab.line}>
                      <Text style={lab.body}>{label}</Text>
                      <Text style={lab.meta}>{value}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={lab.body}>
                    {t(
                      "Open the stand to see your first report.",
                      "Abre el puesto para ver tu primer informe.",
                    )}
                  </Text>
                )}
              </>
            )}
            <Button
              label={
                business.cash <= 0
                  ? t("Restart with $60", "Reiniciar con $60")
                  : t(
                      `Open the stand · Day ${business.day}`,
                      `Abrir el puesto · Día ${business.day}`,
                    )
              }
              onPress={() => {
                if (business.cash <= 0) {
                  setBusiness({ ...initialBusiness });
                  setStation(0);
                } else {
                  runDay();
                  setStation(3);
                }
              }}
            />
          </View>
        </>
      ) : (
        <View style={broker.screen}>
          <View style={broker.row}>
            <Text style={broker.flag}>
              {t("PAPER TRADING", "SIMULADOR BURSÁTIL")}
            </Text>
            <Text style={broker.muted}>
              {t("Market day", "Día de mercado")} {investing.day + 1}
            </Text>
          </View>
          <Text accessibilityRole="header" style={broker.light}>
            {t("Portfolio value", "Valor del portafolio")}
          </Text>
          <Text style={broker.hero}>
            {cash(investing.cash + portfolioValue)}
          </Text>
          <View style={broker.row}>
            <Text style={broker.muted}>
              {t("Buying power", "Efectivo disponible")} {cash(investing.cash)}
            </Text>
            <Text style={broker.light}>
              {t("Return", "Resultado")}{" "}
              {cash(investing.cash + portfolioValue - 500)}
            </Text>
          </View>
          <Text style={broker.muted}>
            {t(
              "Simulated prices · $500 starting cash · No real orders",
              "Precios simulados · $500 iniciales · Sin órdenes reales",
            )}
          </Text>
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
            {t("Watchlist", "Lista de seguimiento")}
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
          <Text style={broker.muted}>
            {selected.name} · {tickers[symbol]} ·{" "}
            {es ? selected.typeEs : selected.type}
          </Text>
          <Text style={broker.quote}>{cash(price)}</Text>
          <Text style={broker.light}>
            {diff >= 0 ? "+" : ""}
            {cash(diff)} ({((diff / points[0]) * 100).toFixed(2)}%) · {range}{" "}
            {t("simulated days", "días simulados")}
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
                    backgroundColor: "#eecd68",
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
            <Text style={lab.body}>
              {t("Shares held", "Acciones en cartera")}: {shares} ·{" "}
              {t("Order total", "Total de la orden")}:{" "}
              {Number.isSafeInteger(units) && units > 0 ? cash(cost) : "—"}
            </Text>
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
  shell: { gap: 16 },
  tabRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  tab: {
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderBottomWidth: 3,
    borderColor: "transparent",
  },
  chosen: { borderColor: colors.primary, backgroundColor: colors.primary },
  tabText: { fontSize: 14, fontWeight: "700", color: colors.primary },
  chosenText: { color: "#fff" },
  heading: { gap: 7 },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
    color: colors.primary,
  },
  title: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontSize: 32,
    lineHeight: 38,
    color: colors.ink,
  },
  body: { fontSize: 15, lineHeight: 22, color: colors.muted },
  meta: { fontSize: 13, fontWeight: "600", color: colors.ink },
  section: { fontSize: 22, fontWeight: "700", color: colors.ink },
  map: {
    height: 210,
    overflow: "hidden",
    backgroundColor: "#fff0cf",
    borderWidth: 1,
    borderColor: colors.line,
  },
  mapTag: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#fffaf1",
    color: "#432a32",
    padding: 7,
    fontSize: 12,
  },
  pin: {
    position: "absolute",
    minHeight: 44,
    minWidth: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 22,
    borderColor: "white",
    borderWidth: 2,
  },
  white: { color: "#fff", fontWeight: "700" },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  stat: { flex: 1, minWidth: 108, padding: 12, gap: 6 },
  value: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  panel: {
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  inline: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  minor: {
    minHeight: 44,
    paddingHorizontal: 11,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 3,
  },
  mark: { backgroundColor: "#f8eed1", borderColor: "#9b8253" },
  counter: {
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 20,
    alignItems: "center",
  },
  adjust: {
    minWidth: 44,
    height: 44,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 3,
  },
  line: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    borderBottomWidth: 1,
    borderColor: colors.line,
    paddingVertical: 5,
  },
  asset: {
    gap: 8,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  assetHead: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  assetTitle: { fontSize: 17, fontWeight: "700", color: colors.ink },
  price: {
    fontVariant: ["tabular-nums"],
    fontSize: 17,
    fontWeight: "700",
    color: colors.ink,
  },
});

const broker = StyleSheet.create({
  screen: {
    padding: 20,
    gap: 13,
    backgroundColor: "#211922",
    borderRadius: 16,
  },
  flag: {
    color: "#eecd68",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.6,
  },
  muted: { color: "#c8bbc7", fontSize: 13 },
  light: { color: "#fff7fb", fontWeight: "600", fontSize: 15 },
  hero: { color: "#fff", fontSize: 46, fontWeight: "600", letterSpacing: -2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  rule: { height: 1, backgroundColor: "#503c4b", marginVertical: 4 },
  section: { color: "#fff", fontSize: 21, fontWeight: "600" },
  quote: { color: "#fff", fontSize: 30, fontWeight: "600" },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#766273",
    alignItems: "center",
  },
  active: { backgroundColor: "#eecd68", borderColor: "#eecd68" },
  ink: { color: "#33222f" },
  ticket: {
    backgroundColor: "#fffaf3",
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
});
