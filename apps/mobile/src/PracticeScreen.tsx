import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useEffect, useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import {
  Body,
  Button,
  Card,
  Heading,
  Pills,
  Progress,
  colors,
  styles as s,
} from "./ui";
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

const practiceStyles = StyleSheet.create({
  intro: {
    backgroundColor: colors.primary,
    borderRadius: 28,
    padding: 25,
    gap: 16,
    overflow: "hidden",
  },
  eyebrow: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  introTitle: {
    color: colors.white,
    fontSize: 31,
    lineHeight: 37,
    fontWeight: "800",
    letterSpacing: -1,
  },
  introBody: { color: "#E2F1D4", fontSize: 15, lineHeight: 22 },
  stats: { flexDirection: "row", gap: 10 },
  stat: {
    flex: 1,
    borderRadius: 17,
    backgroundColor: colors.canvas,
    padding: 14,
    gap: 4,
  },
  statLabel: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  statValue: {
    color: colors.primary,
    fontSize: 21,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  control: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 8,
  },
  controlCopy: { flex: 1, gap: 3 },
  controlTitle: { color: colors.ink, fontSize: 15, fontWeight: "700" },
  controlHint: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  stepValue: {
    minWidth: 52,
    color: colors.primary,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  result: {
    backgroundColor: colors.secondary,
    borderRadius: 20,
    padding: 18,
    gap: 9,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  resultText: { color: colors.primary, fontSize: 14, fontWeight: "700" },
  assetTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  assetIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  assetCopy: { flex: 1, gap: 3 },
  price: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  change: { fontSize: 13, fontWeight: "700" },
  disclosure: {
    flexDirection: "row",
    gap: 10,
    borderRadius: 18,
    padding: 16,
    backgroundColor: "#FFF5E8",
  },
  disclosureText: { flex: 1, color: colors.ink, fontSize: 13, lineHeight: 19 },
});

function Stepper({
  label,
  hint,
  value,
  display,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  hint: string;
  value: number;
  display: string;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <View style={practiceStyles.control}>
      <View style={practiceStyles.controlCopy}>
        <Text style={practiceStyles.controlTitle}>{label}</Text>
        <Text style={practiceStyles.controlHint}>{hint}</Text>
      </View>
      <View style={practiceStyles.stepper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          disabled={value <= min}
          onPress={() => onChange(Math.max(min, value - step))}
          style={({ pressed }) => [
            practiceStyles.stepButton,
            value <= min && { opacity: 0.4 },
            pressed && { backgroundColor: colors.secondary },
          ]}
        >
          <Ionicons name="remove" size={20} color={colors.primary} />
        </Pressable>
        <Text style={practiceStyles.stepValue}>{display}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          disabled={value >= max}
          onPress={() => onChange(Math.min(max, value + step))}
          style={({ pressed }) => [
            practiceStyles.stepButton,
            value >= max && { opacity: 0.4 },
            pressed && { backgroundColor: colors.secondary },
          ]}
        >
          <Ionicons name="add" size={20} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

export default function PracticeScreen({ language }: { language: Language }) {
  const es = language === "es";
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const cash = (value: number) =>
    new Intl.NumberFormat(es ? "es-US" : "en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);
  const [mode, setMode] = useState("Simulate");
  const [inspectStand, setInspectStand] = useState(false);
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
    <>
      {mode !== "Simulate" && <View style={practiceStyles.intro}>
        <Text style={practiceStyles.eyebrow}>
          {t("LEARN BY DOING", "APRENDE CON LA PRÁCTICA")}
        </Text>
        <Text accessibilityRole="header" style={practiceStyles.introTitle}>
          {t(
            "Try the decision before you risk the dollar.",
            "Prueba la decisión antes de arriesgar tu dinero.",
          )}
        </Text>
        <Text style={practiceStyles.introBody}>
          {t(
            "Build business confidence and explore investing with practice money. Your progress stays on this device.",
            "Desarrolla confianza empresarial y explora inversiones con dinero de práctica. Tu progreso queda en este dispositivo.",
          )}
        </Text>
      </View>}

      <Pills values={["Simulate", "Invest"]} value={mode} onChange={setMode} />

      {mode === "Simulate" ? (
        <>
          <View style={{backgroundColor:"#42152f",borderRadius:22,overflow:"hidden"}}>
            <View style={{padding:20,gap:5}}>
              <Text style={{color:"#eed578",fontWeight:"700",letterSpacing:2,fontSize:11}}>{t("MARKET DISTRICT", "DISTRITO DEL MERCADO")}  /  {t("DAY", "DÍA")} {business.day}</Text>
              <Text accessibilityRole="header" style={{color:"#fff",fontSize:34,fontWeight:"700"}}>{t("Your lemonade stand", "Tu puesto de limonada")}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityState={{expanded:inspectStand}} accessibilityLabel={t("Inspect the stand","Inspeccionar el puesto")} onPress={()=>setInspectStand(v=>!v)} style={{overflow:"hidden"}}>
            <Image source={require("../assets/market-block.png")} accessibilityLabel={t("A miniature neighborhood with a striped lemonade stand in the square","Un barrio en miniatura con un puesto de limonada en la plaza")} resizeMode="cover" style={{width:"100%",aspectRatio:1080/525, transform:[{scale:inspectStand?1.65:1}]}}/>
              <Text style={{position:"absolute",bottom:12,left:12,color:"white",backgroundColor:"#85195f",borderRadius:14,paddingHorizontal:12,paddingVertical:6,fontWeight:"700"}}>{inspectStand ? t("− District view","− Ver barrio") : t("+ Inspect stand","+ Ver puesto")}</Text>
            </Pressable>
            {inspectStand && <Text style={{color:"#fff0cf",paddingHorizontal:16,paddingTop:14}}>{t("On the counter","En el mostrador")}: {business.cups} × {cash(business.price)} · {t("Potential sales","Ventas posibles")}: {cash(business.cups*business.price)}</Text>}
            <View style={{padding:16,flexDirection:"row",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
              <Text style={{color:"#fff"}}>{t("Till balance","En caja")} · {cash(business.cash)}</Text>
              <Text style={{color:"#eed578"}}>{t("Planned spend","Gasto previsto")} · {cash(business.cups*.72+business.marketing)}</Text>
            </View>
          </View>
          <Card>
            <Text style={practiceStyles.eyebrow}>
              {t(
                `LEMONADE STAND · DAY ${business.day}`,
                `PUESTO DE LIMONADA · DÍA ${business.day}`,
              )}
            </Text>
            <Heading>{t("Make today’s plan", "Crea el plan de hoy")}</Heading>
            <Body>
              {t(
                "Balance price, inventory, and promotion. Unsold cups still cost money.",
                "Equilibra precio, inventario y promoción. Los vasos no vendidos también cuestan.",
              )}
            </Body>
            <View style={practiceStyles.stats}>
              <View style={practiceStyles.stat}>
                <Text style={practiceStyles.statLabel}>
                  {t("BUSINESS CASH", "EFECTIVO")}
                </Text>
                <Text style={practiceStyles.statValue}>
                  {cash(business.cash)}
                </Text>
              </View>
              <View style={practiceStyles.stat}>
                <Text style={practiceStyles.statLabel}>
                  {t("COST PER CUP", "COSTO POR VASO")}
                </Text>
                <Text style={practiceStyles.statValue}>{cash(0.72)}</Text>
              </View>
            </View>
          </Card>

          <Card>
            <Stepper
              label={t("Price per cup", "Precio por vaso")}
              hint={t(
                "Higher prices can reduce demand",
                "Un precio alto puede reducir la demanda",
              )}
              value={business.price}
              display={cash(business.price)}
              min={1}
              max={5}
              step={0.5}
              onChange={(price) => setBusiness((old) => ({ ...old, price }))}
            />
            <View style={{ height: 1, backgroundColor: colors.line }} />
            <Stepper
              label={t("Cups to prepare", "Vasos para preparar")}
              hint={t("Each cup costs $0.72", "Cada vaso cuesta $0.72")}
              value={business.cups}
              display={String(business.cups)}
              min={8}
              max={60}
              step={4}
              onChange={(cups) => setBusiness((old) => ({ ...old, cups }))}
            />
            <View style={{ height: 1, backgroundColor: colors.line }} />
            <Stepper
              label={t("Promotion budget", "Presupuesto de promoción")}
              hint={t(
                "A sign can bring more neighbors",
                "Un letrero puede atraer más personas",
              )}
              value={business.marketing}
              display={cash(business.marketing)}
              min={0}
              max={15}
              step={5}
              onChange={(marketing) =>
                setBusiness((old) => ({ ...old, marketing }))
              }
            />
            <Button
              label={business.cash <= 0 ? t("Restart with $60", "Reiniciar con $60") : t("Open the stand →", "Abrir el puesto →")}
              onPress={business.cash <= 0 ? () => setBusiness({...initialBusiness}) : runDay}
            />
          </Card>

          {business.lastResult && (
            <View style={practiceStyles.result}>
              <Heading>{t("Today’s results", "Resultados de hoy")}</Heading>
              <View style={practiceStyles.resultRow}>
                <Text style={practiceStyles.resultText}>
                  {t("Weather", "Clima")}
                </Text>
                <Text style={practiceStyles.resultText}>
                  {business.lastResult.weather}
                </Text>
              </View>
              <View style={practiceStyles.resultRow}>
                <Text style={practiceStyles.resultText}>
                  {t("Cups sold", "Vasos vendidos")}
                </Text>
                <Text style={practiceStyles.resultText}>
                  {business.lastResult.sold} / {business.cups}
                </Text>
              </View>
              <View style={practiceStyles.resultRow}>
                <Text style={practiceStyles.resultText}>
                  {t("Revenue", "Ingresos")}
                </Text>
                <Text style={practiceStyles.resultText}>
                  {cash(business.lastResult.revenue)}
                </Text>
              </View>
              <View style={practiceStyles.resultRow}>
                <Text style={practiceStyles.resultText}>
                  {t("Costs", "Costos")}
                </Text>
                <Text style={practiceStyles.resultText}>
                  −{cash(business.lastResult.cost)}
                </Text>
              </View>
              <View style={[practiceStyles.resultRow, { paddingTop: 5 }]}>
                <Text style={practiceStyles.resultText}>
                  {t("Profit", "Ganancia")}
                </Text>
                <Text style={[practiceStyles.resultText, { fontSize: 18 }]}>
                  {cash(business.lastResult.profit)}
                </Text>
              </View>
            </View>
          )}
        </>
      ) : (
        <>
          <Card>
            <Text style={practiceStyles.eyebrow}>
              {t("PRACTICE PORTFOLIO", "PORTAFOLIO DE PRÁCTICA")}
            </Text>
            <Heading>
              {t("Your investing sandbox", "Tu espacio para practicar")}
            </Heading>
            <View style={practiceStyles.stats}>
              <View style={practiceStyles.stat}>
                <Text style={practiceStyles.statLabel}>
                  {t("TOTAL VALUE", "VALOR TOTAL")}
                </Text>
                <Text style={practiceStyles.statValue}>
                  {cash(investing.cash + portfolioValue)}
                </Text>
              </View>
              <View style={practiceStyles.stat}>
                <Text style={practiceStyles.statLabel}>
                  {t("CASH TO INVEST", "EFECTIVO")}
                </Text>
                <Text style={practiceStyles.statValue}>
                  {cash(investing.cash)}
                </Text>
              </View>
            </View>
            <Progress
              value={
                portfolioValue / Math.max(1, investing.cash + portfolioValue)
              }
            />
            <Body>
              {t(
                `${Math.round((portfolioValue / Math.max(1, investing.cash + portfolioValue)) * 100)}% invested · ${100 - Math.round((portfolioValue / Math.max(1, investing.cash + portfolioValue)) * 100)}% cash`,
                `${Math.round((portfolioValue / Math.max(1, investing.cash + portfolioValue)) * 100)}% invertido · ${100 - Math.round((portfolioValue / Math.max(1, investing.cash + portfolioValue)) * 100)}% efectivo`,
              )}
            </Body>
            <View style={practiceStyles.resultRow}>
              <Text style={practiceStyles.resultText}>
                {t("Portfolio performance", "Rendimiento del portafolio")}
              </Text>
              <Text style={practiceStyles.resultText}>
                {cash(investing.cash + portfolioValue - 500)}
              </Text>
            </View>
            <Button
              secondary
              label={t(
                `Advance market day ${investing.day + 1} →`,
                `Avanzar al día de mercado ${investing.day + 1} →`,
              )}
              onPress={() =>
                setInvesting((current) => ({
                  ...current,
                  day: current.day + 1,
                }))
              }
            />
          </Card>

          <View style={practiceStyles.disclosure}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={colors.primary}
            />
            <Text style={practiceStyles.disclosureText}>
              {t(
                "Practice only. These are fictional investments and prices. No real trades or financial advice are provided.",
                "Solo para práctica. Estas inversiones y precios son ficticios. No se realizan operaciones reales ni se ofrece asesoría financiera.",
              )}
            </Text>
          </View>

          {assets.map((asset) => {
            const shares = investing.holdings[asset.id] || 0;
            const price = practicePrice(asset);
            return (
              <Card key={asset.id}>
                <View style={practiceStyles.assetTop}>
                  <View style={practiceStyles.assetIcon}>
                    <Ionicons
                      name={asset.icon}
                      size={23}
                      color={colors.primary}
                    />
                  </View>
                  <View style={practiceStyles.assetCopy}>
                    <Heading>{es ? asset.nameEs : asset.name}</Heading>
                    <Text style={s.label}>
                      {es ? asset.typeEs : asset.type}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 2 }}>
                    <Text style={practiceStyles.price}>{cash(price)}</Text>
                    <Text
                      style={[
                        practiceStyles.change,
                        { color: asset.change >= 0 ? "#477D50" : "#9A4935" },
                      ]}
                    >
                      {asset.change >= 0 ? "+" : ""}
                      {asset.change.toFixed(1)}%
                    </Text>
                  </View>
                </View>
                <View style={practiceStyles.resultRow}>
                  <Body>{t("You own", "Tienes")}</Body>
                  <Text style={practiceStyles.resultText}>
                    {shares}{" "}
                    {t(
                      shares === 1 ? "share" : "shares",
                      shares === 1 ? "participación" : "participaciones",
                    )}{" "}
                    · {cash(shares * price)}
                  </Text>
                </View>
                <View style={s.row}>
                  <View style={{ flex: 1 }}>
                    <Button
                      label={t("Buy one", "Comprar una")}
                      disabled={investing.cash < price}
                      onPress={() => trade(asset.id, "buy")}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button
                      secondary
                      label={t("Sell one", "Vender una")}
                      disabled={shares < 1}
                      onPress={() => trade(asset.id, "sell")}
                    />
                  </View>
                </View>
              </Card>
            );
          })}
        </>
      )}
    </>
  );
}
