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
import { Button, colors } from "./ui";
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

type InvestingState = {
  cash: number;
  holdings: Record<string, number>;
  day: number;
};

const STORAGE_KEY = "finance-forward-practice-v1";

const assets = [
  {
    id: "bright",
    name: "Bright Path Co.",
    nameEs: "Bright Path Co.",
    type: "Practice stock",
    typeEs: "Acción de práctica",
    price: 42.5,
    change: 3.2,
    icon: "trending-up-outline" as const,
  },
  {
    id: "market",
    name: "Total Market Fund",
    nameEs: "Fondo de mercado total",
    type: "Practice mutual fund",
    typeEs: "Fondo mutuo de práctica",
    price: 86.25,
    change: 1.1,
    icon: "pie-chart-outline" as const,
  },
  {
    id: "steady",
    name: "Steady Bond Fund",
    nameEs: "Fondo de bonos estable",
    type: "Practice mutual fund",
    typeEs: "Fondo mutuo de práctica",
    price: 25,
    change: -0.4,
    icon: "shield-checkmark-outline" as const,
  },
];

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
}: {
  language: Language;
  initialMode?: "Simulate" | "Invest";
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

  const practicePrice = (asset: (typeof assets)[number]) => {
    const cycle = [0, 0.012, -0.007, 0.021, -0.004];
    const marketMove = cycle[(investing.day || 0) % cycle.length];
    const assetMove = (asset.change / 100) * (investing.day || 0);
    return Number((asset.price * (1 + marketMove + assetMove)).toFixed(2));
  };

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

  const trade = (assetId: string, direction: "buy" | "sell") => {
    const asset = assets.find((item) => item.id === assetId)!;
    const price = practicePrice(asset);
    setInvesting((current) => {
      const owned = current.holdings[assetId] || 0;
      if (direction === "buy" && current.cash < price) return current;
      if (direction === "sell" && owned < 1) return current;
      return {
        ...current,
        cash: direction === "buy" ? current.cash - price : current.cash + price,
        holdings: {
          ...current.holdings,
          [assetId]: direction === "buy" ? owned + 1 : owned - 1,
        },
      };
    });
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
        <>
          <View style={lab.heading}>
            <Text style={lab.kicker}>
              {t("INVESTING LAB", "LABORATORIO DE INVERSIÓN")}
            </Text>
            <Text accessibilityRole="header" style={lab.title}>
              {t(
                "Build a practice portfolio",
                "Arma un portafolio de práctica",
              )}
            </Text>
            <Text style={lab.body}>
              {t(
                "Start with $500 in practice money. Buy a share, advance the market by one day, and compare the value of your holdings. All prices and investments here are fictional.",
                "Empiezas con $500 de práctica. Compra una participación, avanza el mercado un día y compara el valor de tus activos. Los precios y las inversiones son ficticios.",
              )}
            </Text>
          </View>
          <View style={lab.stats}>
            {[
              [
                t("Portfolio total", "Valor total"),
                cash(investing.cash + portfolioValue),
              ],
              [
                t("Available cash", "Efectivo disponible"),
                cash(investing.cash),
              ],
              [
                t("Gain / loss", "Ganancia / pérdida"),
                cash(investing.cash + portfolioValue - 500),
              ],
            ].map(([name, value]) => (
              <View style={lab.stat} key={name}>
                <Text style={lab.meta}>{name}</Text>
                <Text style={lab.value}>{value}</Text>
              </View>
            ))}
          </View>
          <View style={lab.panel}>
            <Text style={lab.kicker}>
              {t("MARKET DAY", "DÍA DE MERCADO")} {investing.day + 1}
            </Text>
            <Text accessibilityRole="header" style={lab.section}>
              {t("Investments and holdings", "Inversiones y posiciones")}
            </Text>
            {assets.map((asset) => {
              const shares = investing.holdings[asset.id] || 0;
              const price = practicePrice(asset);
              return (
                <View key={asset.id} style={lab.asset}>
                  <View style={lab.assetHead}>
                    <View style={{ flex: 1 }}>
                      <Text style={lab.assetTitle}>
                        {es ? asset.nameEs : asset.name}
                      </Text>
                      <Text style={lab.meta}>
                        {es ? asset.typeEs : asset.type}
                      </Text>
                    </View>
                    <Text style={lab.price}>{cash(price)}</Text>
                  </View>
                  <Text style={lab.body}>
                    {t("Shares held", "Participaciones")}: {shares} ·{" "}
                    {t("Value", "Valor")}: {cash(shares * price)}
                  </Text>
                  <View style={lab.inline}>
                    {(["buy", "sell"] as const).map((action) => {
                      const disabled =
                        action === "buy" ? investing.cash < price : shares < 1;
                      const label =
                        action === "buy"
                          ? t("Buy one", "Comprar una")
                          : t("Sell one", "Vender una");
                      return (
                        <Pressable
                          key={action}
                          accessibilityRole="button"
                          accessibilityLabel={
                            label + " · " + (es ? asset.nameEs : asset.name)
                          }
                          disabled={disabled}
                          onPress={() => trade(asset.id, action)}
                          style={[lab.minor, disabled && { opacity: 0.45 }]}
                        >
                          <Text style={lab.tabText}>{label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
            <Button
              label={t(
                "Advance one market day →",
                "Avanzar un día de mercado →",
              )}
              onPress={() =>
                setInvesting((current) => ({
                  ...current,
                  day: current.day + 1,
                }))
              }
            />
          </View>
        </>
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
