import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useEffect, useMemo, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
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
  const [station, setStation] = useState(0);
  const camera = React.useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const move = Animated.timing(camera, {toValue: station, duration: 420, useNativeDriver: false});
    move.start();
    return () => move.stop();
  }, [camera, station]);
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

      {mode !== "Simulate" && <Pills values={["Simulate", "Invest"]} value={mode} onChange={setMode} />}
      {mode === "Simulate" ? (
        <View style={atlas.sheet}>
          <View style={atlas.bar}>
            <Text style={atlas.label}>FF  /  {t("MARKET ATLAS","ATLAS DEL MERCADO")}</Text>
            <Pressable accessibilityRole="button" onPress={()=>setMode("Invest")}><Text style={atlas.link}>{t("Invest ↗","Invertir ↗")}</Text></Pressable>
          </View>
          <View style={atlas.map}>
            <Animated.Image source={require("../assets/market-block.png")} resizeMode="cover" style={{width:"100%",height:"100%",transform:[{scale:camera.interpolate({inputRange:[0,1,2,3],outputRange:[1,1.32,1.5,1]})},{translateX:camera.interpolate({inputRange:[0,1,2,3],outputRange:[0,18,-20,0]})}]}}/>
            <Text style={atlas.mapTag}>{t("MARKET SQUARE","PLAZA DEL MERCADO")}   /   {String(business.day).padStart(2,"0")}</Text>
            {[["01",48,53],["02",72,36],["03",25,70]].map(([n,x,y],i)=><Pressable key={n} onPress={()=>setStation(i)} accessibilityRole="button" accessibilityLabel={[t("Price station","Estación de precios"),t("Stock station","Estación de inventario"),t("Promotion station","Estación de promoción")][i]} style={[atlas.pin,{left:(x+"%") as `${number}%`,top:(y+"%") as `${number}%`,backgroundColor:station===i?"#a31969":"#463b36"}]}><Text style={atlas.white}>{n}</Text></Pressable>)}
          </View>
          <View style={atlas.bar}><Text style={atlas.label}>{t("TILL","CAJA")}  {cash(business.cash)}</Text><Text style={atlas.label}>{t("OUTLAY","GASTO")}  {cash(business.cups*.72+business.marketing)}</Text></View>
          <View style={atlas.panel}>
            <Text style={atlas.label}>{t("LEMONADE STAND","PUESTO DE LIMONADA")}  /  {t("DAY","DÍA")} {business.day}</Text>
            <Text accessibilityRole="header" style={atlas.head}>{[t("Set the price.","Fija el precio."),t("Stock the counter.","Prepara el puesto."),t("Spread the word.","Corre la voz."),t("Closing ledger.","Libro de cierre.")][station]}</Text>
            <View style={atlas.nav}>{[t("01 Price","01 Precio"),t("02 Stock","02 Inventario"),t("03 Signs","03 Anuncios"),t("Ledger","Balance")].map((label,i)=><Pressable accessibilityRole="button" accessibilityState={{selected:i===station}} key={i} onPress={()=>setStation(i)} style={[atlas.tab,i===station&&{backgroundColor:"#eed578"}]}><Text style={atlas.label}>{label}</Text></Pressable>)}</View>
            {station<3 ? <>
              <Text style={atlas.note}>{[t("Choose what a customer pays for one cup. Higher prices can mean fewer buyers.","Elige cuánto cuesta un vaso. Un precio alto puede reducir la demanda."),t("Each cup costs $0.72 to prepare, even if it goes unsold.","Preparar cada vaso cuesta $0.72, aunque no se venda."),t("Spend part of your budget on signs to bring neighbors to the stand.","Usa parte del presupuesto en anuncios para atraer clientes.")][station]}</Text>
              <View style={atlas.counter}>{[-1,0,1].map(dir=>{const key=(["price","cups","marketing"] as const)[station];const value=business[key];const min=[1,8,0][station],max=[5,60,15][station],step=[.5,4,5][station];const off=dir<0?value<=min:value>=max;return dir===0?<Text key={dir} style={atlas.value}>{station===1?value:cash(value)}</Text>:<Pressable key={dir} accessibilityRole="button" accessibilityLabel={dir<0?t("Decrease","Reducir"):t("Increase","Aumentar")} disabled={off} onPress={()=>setBusiness(old=>({...old,[key]:Math.min(max,Math.max(min,old[key]+dir*step))}))} style={[atlas.adjust,off&&{opacity:.35}]}><Text style={atlas.value}>{dir<0?"−":"+"}</Text></Pressable>})}</View>
            </> : business.lastResult ? <View>{[[t("Weather","Clima"),business.lastResult.weather],[t("Cups sold","Vasos vendidos"),business.lastResult.sold],[t("Sales","Ventas"),cash(business.lastResult.revenue)],[t("Expenses","Gastos"),cash(business.lastResult.cost)],[t("Profit","Ganancia"),cash(business.lastResult.profit)]].map(([label,value])=><View key={label} style={atlas.row}><Text>{label}</Text><Text style={atlas.label}>{value}</Text></View>)}</View> : <Text style={atlas.note}>{t("Open the stand to see your first sales report.","Abre el puesto para ver tu primer informe de ventas.")}</Text>}
            <Pressable accessibilityRole="button" onPress={()=>{if(business.cash<=0){setBusiness({...initialBusiness});setStation(0)}else{runDay();setStation(3)}}} style={atlas.open}><Text style={atlas.white}>{business.cash<=0?t("Restart with $60","Reiniciar con $60"):t("Open the stand","Abrir el puesto")}  →</Text></Pressable>
          </View>
        </View>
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

const atlas=StyleSheet.create({
 sheet:{backgroundColor:"#fffcf5",borderWidth:1,borderColor:"#d4c8b5",overflow:"hidden"},
 bar:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",padding:14,backgroundColor:"#f3ead7",gap:8,flexWrap:"wrap"},
 label:{fontSize:11,fontWeight:"700",letterSpacing:.8,color:"#42362d"},link:{color:"#93165e",fontWeight:"700"},
 map:{height:280,overflow:"hidden",backgroundColor:"#fff0cf"},mapTag:{position:"absolute",top:10,left:10,backgroundColor:"#fffaf1",padding:7,fontSize:10,letterSpacing:1},
 pin:{position:"absolute",padding:8,borderRadius:20,borderColor:"white",borderWidth:2},white:{color:"white",fontWeight:"700"},
 panel:{padding:18,gap:14},head:{fontSize:34,letterSpacing:-1.4,color:"#432b37",fontWeight:"600"},
 nav:{flexDirection:"row",flexWrap:"wrap",gap:4},tab:{paddingVertical:10,paddingHorizontal:8,backgroundColor:"#f4eee2"},
 note:{fontSize:15,lineHeight:21,color:"#594b46"},counter:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
 value:{fontSize:28,color:"#422a34",fontWeight:"600"},adjust:{width:48,height:48,alignItems:"center",justifyContent:"center",backgroundColor:"#f5e2ed"},
 row:{paddingVertical:8,borderBottomWidth:1,borderColor:"#ddcfbe",flexDirection:"row",justifyContent:"space-between"},
 open:{backgroundColor:"#981663",alignItems:"center",padding:15}
});
