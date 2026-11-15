import React, { useEffect, useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "./appearance";

type Recipe = "classic" | "sweet" | "tart";
type Upgrade = "cooler" | "sign";
export type DayResult = {
  day: number;
  weather: string;
  event: string;
  visitors: number;
  sold: number;
  made: number;
  revenue: number;
  cost: number;
  profit: number;
  feedback: string;
  recipe: Recipe;
};
export type BusinessState = {
  day: number;
  cash: number;
  price: number;
  cups: number;
  marketing: number;
  recipe: Recipe;
  reputation: number;
  upgrades: Record<Upgrade, boolean>;
  history: DayResult[];
  lastResult?: DayResult;
  reportSeenDay?: number;
};

export const initialBusiness: BusinessState = {
  day: 1,
  cash: 60,
  price: 2.5,
  cups: 24,
  marketing: 5,
  recipe: "classic",
  reputation: 3,
  upgrades: { cooler: false, sign: false },
  history: [],
};

const days = [
  {
    icon: "☀",
    weather: ["Sunny", "Soleado"],
    event: ["Lunch rush", "Hora del almuerzo"],
    detail: [
      "Office workers will cross the square at noon.",
      "Los trabajadores cruzarán la plaza al mediodía.",
    ],
    factor: 1.18,
    bonus: 5,
  },
  {
    icon: "☁",
    weather: ["Cloudy", "Nublado"],
    event: ["Quiet morning", "Mañana tranquila"],
    detail: [
      "Fewer people are out. A good sign could help.",
      "Hay menos gente afuera. Un buen anuncio podría ayudar.",
    ],
    factor: 0.77,
    bonus: -2,
  },
  {
    icon: "☀",
    weather: ["Very hot", "Muy caluroso"],
    event: ["Heat wave", "Ola de calor"],
    detail: [
      "Cold drinks are on everyone's mind.",
      "Todos quieren una bebida fría.",
    ],
    factor: 1.46,
    bonus: 7,
  },
  {
    icon: "✦",
    weather: ["Warm", "Cálido"],
    event: ["Street fair", "Feria callejera"],
    detail: [
      "The square is busy with families today.",
      "La plaza está llena de familias hoy.",
    ],
    factor: 1.1,
    bonus: 9,
  },
  {
    icon: "☂",
    weather: ["Rainy", "Lluvioso"],
    event: ["Passing showers", "Lluvias pasajeras"],
    detail: [
      "People may hurry past your stand.",
      "La gente puede pasar de largo rápidamente.",
    ],
    factor: 0.63,
    bonus: -3,
  },
  {
    icon: "☀",
    weather: ["Sunny", "Soleado"],
    event: ["After-school crowd", "Salida de la escuela"],
    detail: [
      "Students are looking for an afternoon treat.",
      "Los estudiantes buscan algo rico por la tarde.",
    ],
    factor: 1.22,
    bonus: 6,
  },
  {
    icon: "✦",
    weather: ["Very hot", "Muy caluroso"],
    event: ["Finale festival", "Festival final"],
    detail: [
      "Your biggest chance to finish strong.",
      "Tu mejor oportunidad para terminar con fuerza.",
    ],
    factor: 1.4,
    bonus: 12,
  },
];
const recipes = {
  classic: {
    name: ["Classic", "Clásica"],
    note: ["A familiar favorite", "La favorita de siempre"],
    cost: 0.72,
    icon: "✺",
  },
  sweet: {
    name: ["Sweet", "Dulce"],
    note: ["Great with families", "Ideal para familias"],
    cost: 0.88,
    icon: "♥",
  },
  tart: {
    name: ["Tart", "Ácida"],
    note: ["Made for hot days", "Ideal para días calurosos"],
    cost: 0.68,
    icon: "✧",
  },
};

export default function LemonadeGame({
  business,
  setBusiness,
  ready,
  es,
  cash,
}: {
  business: BusinessState;
  setBusiness: React.Dispatch<React.SetStateAction<BusinessState>>;
  ready: boolean;
  es: boolean;
  cash: (amount: number) => string;
}) {
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const [showReport, setShowReport] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [resetPending, setResetPending] = useState(false);
  const running = useRef(false);
  useEffect(() => {
    if (
      ready &&
      business.lastResult &&
      business.reportSeenDay !== business.lastResult.day
    )
      setShowReport(true);
  }, [ready]);
  const forecast = days[(business.day - 1) % days.length];
  const sceneDay =
    showReport && business.lastResult ? business.lastResult.day : business.day;
  const sceneWeather = days[(sceneDay - 1) % days.length];
  const recipe = recipes[business.recipe];
  const supplyCost =
    Math.round(
      business.cups *
        Math.max(0.48, recipe.cost - (business.upgrades.cooler ? 0.12 : 0)) *
        100,
    ) / 100;
  const openingCost = supplyCost + business.marketing;
  const canOpen = ready && openingCost <= business.cash && business.cash > 0;
  const goalProgress = Math.min(100, Math.round((business.cash / 250) * 100));
  const forecastText = `${t(forecast.weather[0], forecast.weather[1])} · ${t(forecast.event[0], forecast.event[1])}`;
  const resultWeather = (result: DayResult) => {
    const conditions = days[(result.day - 1) % days.length];
    return `${t(conditions.weather[0], conditions.weather[1])} · ${t(conditions.event[0], conditions.event[1])}`;
  };
  const resultFeedback = (result: DayResult) =>
    result.sold === result.made
      ? t(
          "Sold out! Customers wanted more than you made.",
          "¡Se agotó todo! Los clientes querían más de lo que preparaste.",
        )
      : result.sold < result.made * 0.55
        ? t(
            "You made more cups than the crowd wanted. Try a smaller batch or a lower price.",
            "Preparaste más vasos de los que quería la gente. Prueba un lote menor o baja el precio.",
          )
        : result.profit < 0
          ? t(
              "The stand was busy, but costs outweighed sales. Rethink your spend.",
              "El puesto tuvo movimiento, pero los costos superaron las ventas. Revisa tus gastos.",
            )
          : t(
              "A solid day. Try a different recipe or price to see what changes.",
              "Un buen día. Prueba otra receta o precio para ver qué cambia.",
            );

  const adjust = (key: "price" | "cups" | "marketing", direction: number) => {
    const step = key === "price" ? 0.5 : key === "cups" ? 4 : 5;
    const min = key === "price" ? 1 : key === "cups" ? 8 : 0;
    const max =
      key === "price"
        ? 5
        : key === "cups"
          ? business.upgrades.cooler
            ? 80
            : 60
          : 20;
    setBusiness((current) => ({
      ...current,
      [key]: Math.min(max, Math.max(min, current[key] + direction * step)),
    }));
  };

  const runDay = () => {
    if (!canOpen || running.current) return;
    running.current = true;
    const weather = days[(business.day - 1) % days.length];
    const recipeBoost =
      business.recipe === "tart" && weather.factor > 1.2
        ? 6
        : business.recipe === "sweet" &&
            (business.day % 7 === 4 || business.day % 7 === 6)
          ? 5
          : business.recipe === "classic"
            ? 2
            : 0;
    const priceEffect = Math.round((3 - business.price) * 5);
    const visitors = Math.max(
      3,
      Math.round(
        20 * weather.factor +
          weather.bonus +
          priceEffect +
          business.marketing * 1.25 +
          (business.upgrades.sign ? 6 : 0) +
          recipeBoost +
          (business.reputation - 3) * 2,
      ),
    );
    const sold = Math.min(visitors, business.cups);
    const revenue = Math.round(sold * business.price * 100) / 100;
    const cost = Math.round(openingCost * 100) / 100;
    const profit = Math.round((revenue - cost) * 100) / 100;
    const feedback =
      sold === business.cups
        ? t(
            "Sold out! Customers wanted more than you made.",
            "¡Se agotó todo! Los clientes querían más de lo que preparaste.",
          )
        : sold < business.cups * 0.55
          ? t(
              "You made more cups than the crowd wanted. Try a smaller batch or a lower price.",
              "Preparaste más vasos de los que quería la gente. Prueba un lote menor o baja el precio.",
            )
          : profit < 0
            ? t(
                "The stand was busy, but costs outweighed sales. Rethink your spend.",
                "El puesto tuvo movimiento, pero los costos superaron las ventas. Revisa tus gastos.",
              )
            : t(
                "A solid day. Try a different recipe or price to see what changes.",
                "Un buen día. Prueba otra receta o precio para ver qué cambia.",
              );
    const result: DayResult = {
      day: business.day,
      weather: t(weather.weather[0], weather.weather[1]),
      event: t(weather.event[0], weather.event[1]),
      visitors,
      sold,
      made: business.cups,
      revenue,
      cost,
      profit,
      feedback,
      recipe: business.recipe,
    };
    setBusiness((current) => ({
      ...current,
      day: current.day + 1,
      cash: Math.max(0, Math.round((current.cash + profit) * 100) / 100),
      reputation: Math.min(
        5,
        Math.max(
          1,
          current.reputation +
            (sold === current.cups ? 1 : sold < current.cups * 0.5 ? -1 : 0),
        ),
      ),
      lastResult: result,
      history: [result, ...current.history].slice(0, 14),
    }));
    setShowReport(true);
    setShowHistory(false);
  };

  const buyUpgrade = (key: Upgrade) => {
    const cost = key === "cooler" ? 30 : 25;
    if (!ready || business.upgrades[key] || business.cash < cost) return;
    setBusiness((current) =>
      current.upgrades[key] || current.cash < cost
        ? current
        : {
            ...current,
            cash: Math.round((current.cash - cost) * 100) / 100,
            upgrades: { ...current.upgrades, [key]: true },
          },
    );
  };

  const numberControl = (
    key: "price" | "cups" | "marketing",
    title: string,
    hint: string,
    value: string,
    accent: string,
  ) => (
    <View style={game.controlCard}>
      <View style={[game.controlStripe, { backgroundColor: accent }]} />
      <View style={game.controlCopy}>
        <Text style={game.controlTitle}>{title}</Text>
        <Text style={game.controlHint}>{hint}</Text>
      </View>
      <View style={game.controlRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("Decrease", "Reducir")} ${title}`}
          onPress={() => adjust(key, -1)}
          style={game.controlButton}
        >
          <Text style={game.controlButtonText}>−</Text>
        </Pressable>
        <Text style={game.controlValue}>{value}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("Increase", "Aumentar")} ${title}`}
          onPress={() => adjust(key, 1)}
          style={game.controlButton}
        >
          <Text style={game.controlButtonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={game.shell}>
      <View style={game.scene}>
        <View style={game.sceneSky} />
        <Image
          source={require("../assets/lemonade-square.png")}
          accessible={false}
          resizeMode="cover"
          style={game.sceneArt}
        />
        <View style={game.sceneTop}>
          <View style={game.dayBadge}>
            <Text style={game.dayBadgeText}>
              {t("DAY", "DÍA")} {String(sceneDay).padStart(2, "0")}
            </Text>
          </View>
          <View style={game.weatherBadge}>
            <Text style={game.weatherGlyph}>{sceneWeather.icon}</Text>
            <Text style={game.weatherText}>
              {t(sceneWeather.weather[0], sceneWeather.weather[1])}
            </Text>
          </View>
        </View>
        <View style={game.sceneBottom}>
          <View style={game.sceneStatus}>
            <Text style={game.statusEyebrow}>
              {t("YOUR STAND", "TU PUESTO")}
            </Text>
            <Text style={game.statusTitle}>
              {t("Lemonade on the square", "Limonada en la plaza")}
            </Text>
          </View>
          <View style={game.cashBadge}>
            <Text style={game.cashEyebrow}>{t("CASH", "EFECTIVO")}</Text>
            <Text style={game.cashValue}>{cash(business.cash)}</Text>
          </View>
        </View>
      </View>

      {showReport && business.lastResult ? (
        <>
          <View style={game.reportHero}>
            <Text style={game.eyebrow}>
              {t("THE DAY IS DONE  /  DAY", "TERMINÓ EL DÍA  /  DÍA")}{" "}
              {business.lastResult.day}
            </Text>
            <Text style={game.reportTitle}>
              {business.lastResult.profit >= 0
                ? t("Nice work, boss.", "Buen trabajo, jefe.")
                : t(
                    "A tough day at the stand.",
                    "Un día difícil en el puesto.",
                  )}
            </Text>
            <Text style={game.reportLead}>
              {resultFeedback(business.lastResult)}
            </Text>
            <View style={game.profitRow}>
              <Text style={game.profitLabel}>
                {t("TODAY'S PROFIT", "GANANCIA DE HOY")}
              </Text>
              <Text style={game.profitValue}>
                {business.lastResult.profit >= 0 ? "+" : ""}
                {cash(business.lastResult.profit)}
              </Text>
            </View>
          </View>
          <View style={game.resultGrid}>
            <View style={game.resultTile}>
              <Text style={game.resultIcon}>◌</Text>
              <Text style={game.resultNumber}>
                {business.lastResult.visitors}
              </Text>
              <Text style={game.resultLabel}>
                {t("people stopped", "personas pasaron")}
              </Text>
            </View>
            <View style={game.resultTile}>
              <Text style={game.resultIcon}>✦</Text>
              <Text style={game.resultNumber}>
                {business.lastResult.sold}/{business.lastResult.made}
              </Text>
              <Text style={game.resultLabel}>
                {t("cups sold", "vasos vendidos")}
              </Text>
            </View>
            <View style={game.resultTile}>
              <Text style={game.resultIcon}>↗</Text>
              <Text style={game.resultNumber}>
                {cash(business.lastResult.revenue)}
              </Text>
              <Text style={game.resultLabel}>{t("sales", "ventas")}</Text>
            </View>
          </View>
          <View style={game.receipt}>
            <View style={game.receiptTop}>
              <Text style={game.receiptTitle}>
                {t("The register", "La caja")}
              </Text>
              <Text style={game.receiptEvent}>
                {resultWeather(business.lastResult)}
              </Text>
            </View>
            <View style={game.receiptLine}>
              <Text style={game.receiptKey}>{t("Sales", "Ventas")}</Text>
              <Text style={game.receiptValue}>
                {cash(business.lastResult.revenue)}
              </Text>
            </View>
            <View style={game.receiptLine}>
              <Text style={game.receiptKey}>
                {t("Ingredients + signs", "Ingredientes y anuncios")}
              </Text>
              <Text style={game.receiptValue}>
                −{cash(business.lastResult.cost)}
              </Text>
            </View>
            <View style={[game.receiptLine, game.receiptTotal]}>
              <Text style={game.receiptKey}>{t("Profit", "Ganancia")}</Text>
              <Text style={game.receiptValue}>
                {cash(business.lastResult.profit)}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setBusiness((current) => ({
                ...current,
                reportSeenDay: current.lastResult?.day,
              }));
              running.current = false;
              setShowReport(false);
            }}
            style={game.primaryAction}
          >
            <Text style={game.primaryActionText}>
              {t(
                `Plan day ${business.day} →`,
                `Planear el día ${business.day} →`,
              )}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={game.forecast}>
            <View style={game.forecastIcon}>
              <Text style={game.forecastGlyph}>{forecast.icon}</Text>
            </View>
            <View style={game.forecastCopy}>
              <Text style={game.eyebrow}>
                {t("TODAY'S STREET REPORT", "REPORTE DE LA PLAZA")}
              </Text>
              <Text style={game.forecastTitle}>{forecastText}</Text>
              <Text style={game.forecastDetail}>
                {t(forecast.detail[0], forecast.detail[1])}
              </Text>
            </View>
          </View>
          <View style={game.challenge}>
            <View style={game.challengeTop}>
              <Text style={game.challengeLabel}>
                {business.day <= 7
                  ? t(
                      `7-DAY CHALLENGE  ·  ${business.day}/7`,
                      `RETO DE 7 DÍAS  ·  ${business.day}/7`,
                    )
                  : t("FREE PLAY", "JUEGO LIBRE")}
              </Text>
              <Text style={game.challengeAmount}>
                {cash(business.cash)} / $250
              </Text>
            </View>
            <View style={game.progressTrack}>
              <View
                style={[
                  game.progressFill,
                  { width: `${goalProgress}%` as `${number}%` },
                ]}
              />
            </View>
            <Text style={game.challengeHint}>
              {business.cash >= 250
                ? t(
                    "Goal reached! Keep running your stand.",
                    "¡Meta alcanzada! Sigue administrando tu puesto.",
                  )
                : t(
                    "Grow your cash to $250. Every choice changes the outcome.",
                    "Aumenta tu efectivo hasta $250. Cada decisión cambia el resultado.",
                  )}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setResetPending(true)}
              style={game.resetLink}
            >
              <Text style={game.resetLinkText}>
                {t("Start a new game ↗", "Empezar un juego nuevo ↗")}
              </Text>
            </Pressable>
          </View>
          {resetPending && (
            <View style={game.resetConfirm}>
              <Text style={game.resetTitle}>
                {t("Start fresh?", "¿Empezar de nuevo?")}
              </Text>
              <Text style={game.resetDetail}>
                {t(
                  "This clears your current cash, upgrades, and past days on this device.",
                  "Esto borra tu efectivo, mejoras y días anteriores en este dispositivo.",
                )}
              </Text>
              <View style={game.resetActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setResetPending(false)}
                  style={game.resetCancel}
                >
                  <Text style={game.resetCancelText}>
                    {t("Keep playing", "Seguir jugando")}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setBusiness({
                      ...initialBusiness,
                      upgrades: { ...initialBusiness.upgrades },
                      history: [],
                    });
                    setShowReport(false);
                    setShowHistory(false);
                    setResetPending(false);
                    running.current = false;
                  }}
                  style={game.resetConfirmButton}
                >
                  <Text style={game.resetConfirmText}>
                    {t("Start new stand", "Abrir un puesto nuevo")}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
          <View style={game.sectionHead}>
            <View>
              <Text style={game.eyebrow}>
                {t("BEHIND THE COUNTER", "DETRÁS DEL MOSTRADOR")}
              </Text>
              <Text style={game.sectionTitle}>
                {t("Build today's batch", "Prepara el lote de hoy")}
              </Text>
            </View>
            <Text style={game.reputation}>
              {"★".repeat(business.reputation)}
              {"☆".repeat(5 - business.reputation)}
            </Text>
          </View>
          <Text style={game.sectionHint}>
            {t(
              "Pick a recipe, set your price, and decide how much to prepare.",
              "Elige una receta, fija el precio y decide cuánto preparar.",
            )}
          </Text>
          <View style={game.recipeRow}>
            {(Object.keys(recipes) as Recipe[]).map((key) => (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: business.recipe === key }}
                onPress={() =>
                  setBusiness((current) => ({ ...current, recipe: key }))
                }
                style={[
                  game.recipeCard,
                  business.recipe === key && game.recipeSelected,
                ]}
              >
                <Text style={game.recipeIcon}>{recipes[key].icon}</Text>
                <Text style={game.recipeName}>
                  {t(recipes[key].name[0], recipes[key].name[1])}
                </Text>
                <Text style={game.recipeNote}>
                  {t(recipes[key].note[0], recipes[key].note[1])}
                </Text>
                <Text style={game.recipeCost}>
                  {cash(
                    Math.max(
                      0.48,
                      recipes[key].cost - (business.upgrades.cooler ? 0.12 : 0),
                    ),
                  )}
                  /{t("cup", "vaso")}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={game.controls}>
            {numberControl(
              "price",
              t("Price per cup", "Precio por vaso"),
              t(
                "Higher price can slow demand",
                "Un precio alto puede reducir la demanda",
              ),
              cash(business.price),
              "#D587A5",
            )}
            {numberControl(
              "cups",
              t("Cups to make", "Vasos para preparar"),
              t(
                "Unsold cups still cost money",
                "Los vasos no vendidos también cuestan",
              ),
              String(business.cups),
              "#EECF76",
            )}
            {numberControl(
              "marketing",
              t("Sign budget", "Anuncios"),
              t(
                "More signs bring more visitors",
                "Más anuncios atraen más visitantes",
              ),
              cash(business.marketing),
              "#A8B788",
            )}
          </View>
          <View style={game.openCard}>
            <View style={game.openLine}>
              <Text style={game.openKey}>
                {t("Cost to open", "Costo de abrir")}
              </Text>
              <Text style={game.openValue}>{cash(openingCost)}</Text>
            </View>
            <View style={game.openLine}>
              <Text style={game.openKey}>
                {t("Cash after setup", "Efectivo después de preparar")}
              </Text>
              <Text style={game.openValue}>
                {cash(business.cash - openingCost)}
              </Text>
            </View>
            {!canOpen && (
              <Text style={game.warning}>
                {t(
                  "Your plan costs more than the cash you have. Make fewer cups or spend less on signs.",
                  "Tu plan cuesta más de lo que tienes. Prepara menos vasos o gasta menos en anuncios.",
                )}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={!canOpen}
              onPress={runDay}
              style={[game.primaryAction, !canOpen && game.disabled]}
            >
              <Text style={game.primaryActionText}>
                {t("Open the stand →", "Abrir el puesto →")}
              </Text>
            </Pressable>
          </View>
          <View style={game.shopHead}>
            <View>
              <Text style={game.eyebrow}>
                {t("MAKE IT YOURS", "MEJORA TU PUESTO")}
              </Text>
              <Text style={game.sectionTitle}>
                {t("Stand upgrades", "Mejoras del puesto")}
              </Text>
            </View>
            <Text style={game.shopHint}>
              {t("Keep between days", "Duran varios días")}
            </Text>
          </View>
          <View style={game.upgradeRow}>
            {(["cooler", "sign"] as Upgrade[]).map((key) => {
              const owned = business.upgrades[key];
              const cost = key === "cooler" ? 30 : 25;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  disabled={owned || business.cash < cost}
                  onPress={() => buyUpgrade(key)}
                  style={[game.upgradeCard, owned && game.upgradeOwned]}
                >
                  <Text style={game.upgradeIcon}>
                    {key === "cooler" ? "❄" : "✺"}
                  </Text>
                  <Text style={game.upgradeTitle}>
                    {key === "cooler"
                      ? t("Cooler", "Nevera")
                      : t("Bright sign", "Anuncio brillante")}
                  </Text>
                  <Text style={game.upgradeDetail}>
                    {key === "cooler"
                      ? t(
                          "Cheaper ingredients and room for 80 cups.",
                          "Ingredientes más baratos y espacio para 80 vasos.",
                        )
                      : t(
                          "Brings six more visitors each day.",
                          "Atrae seis visitantes más cada día.",
                        )}
                  </Text>
                  <Text style={game.upgradePrice}>
                    {owned ? t("OWNED ✓", "ADQUIRIDO ✓") : cash(cost) + " →"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {business.history.length > 0 && (
            <View style={game.history}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: showHistory }}
                onPress={() => setShowHistory(!showHistory)}
                style={game.historyToggle}
              >
                <Text style={game.historyTitle}>
                  {t("Past days", "Días anteriores")} ·{" "}
                  {business.history.length}
                </Text>
                <Text style={game.historyArrow}>{showHistory ? "−" : "+"}</Text>
              </Pressable>
              {showHistory &&
                business.history.slice(0, 7).map((result) => (
                  <View key={result.day} style={game.historyLine}>
                    <Text style={game.historyDay}>
                      {t("Day", "Día")} {result.day} · {resultWeather(result)}
                    </Text>
                    <Text style={game.historyProfit}>
                      {result.profit >= 0 ? "+" : ""}
                      {cash(result.profit)}
                    </Text>
                  </View>
                ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const game = StyleSheet.create({
  shell: { gap: 18 },
  scene: {
    height: 320,
    backgroundColor: "#F8D795",
    borderRadius: 18,
    overflow: "hidden",
    position: "relative",
  },
  sceneSky: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 145,
    backgroundColor: "#E4B9A9",
  },
  sceneArt: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 52,
    width: "100%",
    height: 245,
    transform: [{ scale: 1.16 }],
  },
  sceneTop: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  dayBadge: {
    backgroundColor: "#431F37",
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
  },
  dayBadgeText: {
    color: "#FFF7F4",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  weatherBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFAE8",
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 30,
  },
  weatherGlyph: { color: "#9B673B", fontSize: 21 },
  weatherText: { color: "#442739", fontSize: 12, fontWeight: "900" },
  sceneBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(46,25,39,0.93)",
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  sceneStatus: { flex: 1 },
  statusEyebrow: {
    color: "#E9C879",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  statusTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
    marginTop: 3,
  },
  cashBadge: { alignItems: "flex-end" },
  cashEyebrow: {
    color: "#DFC7D3",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  cashValue: {
    color: "#FFDC85",
    fontSize: 21,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  eyebrow: {
    color: "#A75979",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  forecast: {
    backgroundColor: "#FFF9EB",
    borderWidth: 1,
    borderColor: "#E7D7AC",
    borderRadius: 14,
    padding: 17,
    flexDirection: "row",
    gap: 13,
  },
  forecastIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: "#F4E5B5",
    alignItems: "center",
    justifyContent: "center",
  },
  forecastGlyph: { color: "#93633C", fontSize: 29 },
  forecastCopy: { flex: 1, gap: 4 },
  forecastTitle: { color: "#342438", fontSize: 18, fontWeight: "900" },
  forecastDetail: { color: "#705D5B", fontSize: 13, lineHeight: 19 },
  challenge: {
    backgroundColor: "#3E233A",
    borderRadius: 14,
    padding: 17,
    gap: 10,
  },
  challengeTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 4,
  },
  challengeLabel: {
    color: "#EDCF79",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },
  challengeAmount: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
  progressTrack: {
    height: 9,
    backgroundColor: "#7E6276",
    borderRadius: 8,
    overflow: "hidden",
  },
  progressFill: { height: 9, backgroundColor: "#EECF76", borderRadius: 8 },
  challengeHint: { color: "#E6D7E1", fontSize: 12, lineHeight: 17 },
  resetLink: {
    alignSelf: "flex-start",
    minHeight: 30,
    justifyContent: "center",
  },
  resetLinkText: { color: "#F5D88C", fontSize: 12, fontWeight: "900" },
  resetConfirm: {
    borderRadius: 13,
    padding: 17,
    backgroundColor: "#FFF8EE",
    borderWidth: 1,
    borderColor: "#DCC9BF",
    gap: 9,
  },
  resetTitle: { color: "#382838", fontSize: 18, fontWeight: "900" },
  resetDetail: { color: "#705D68", fontSize: 13, lineHeight: 19 },
  resetActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 5,
  },
  resetCancel: {
    flex: 1,
    minWidth: 110,
    minHeight: 44,
    borderWidth: 1,
    borderColor: "#D8C9C7",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  resetCancelText: { color: "#5C4152", fontSize: 12, fontWeight: "900" },
  resetConfirmButton: {
    flex: 1,
    minWidth: 110,
    minHeight: 44,
    backgroundColor: "#702748",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  resetConfirmText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  sectionHead: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 6,
  },
  sectionTitle: {
    color: "#332536",
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  sectionHint: {
    color: "#75616A",
    fontSize: 13,
    lineHeight: 19,
    marginTop: -12,
  },
  reputation: { color: "#A76078", fontSize: 15, fontWeight: "800" },
  recipeRow: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  recipeCard: {
    flex: 1,
    minWidth: 99,
    backgroundColor: "#FFFCF8",
    borderWidth: 1,
    borderColor: "#DCCEC9",
    borderRadius: 13,
    padding: 12,
    minHeight: 143,
    gap: 4,
  },
  recipeSelected: {
    borderWidth: 2,
    borderColor: "#9C4167",
    backgroundColor: "#FFF1F3",
  },
  recipeIcon: { color: "#9B4167", fontSize: 25, fontWeight: "900" },
  recipeName: { color: "#342336", fontSize: 16, fontWeight: "900" },
  recipeNote: { color: "#7B6570", fontSize: 11, lineHeight: 15 },
  recipeCost: {
    color: "#904A69",
    fontSize: 12,
    fontWeight: "900",
    marginTop: "auto",
  },
  controls: { gap: 9 },
  controlCard: {
    backgroundColor: "#FFFCF8",
    borderWidth: 1,
    borderColor: "#DFD1C9",
    borderRadius: 13,
    padding: 15,
    overflow: "hidden",
    gap: 12,
  },
  controlStripe: { width: 6, position: "absolute", top: 0, bottom: 0, left: 0 },
  controlCopy: { paddingLeft: 5, gap: 2 },
  controlTitle: { color: "#392737", fontSize: 17, fontWeight: "900" },
  controlHint: { color: "#806D76", fontSize: 12 },
  controlRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingLeft: 5,
  },
  controlButton: {
    width: 43,
    height: 43,
    borderRadius: 10,
    backgroundColor: "#F1E6E6",
    alignItems: "center",
    justifyContent: "center",
  },
  controlButtonText: { color: "#6C2F50", fontSize: 26, fontWeight: "700" },
  controlValue: {
    color: "#281D2B",
    fontSize: 27,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  openCard: {
    backgroundColor: "#FCF6EB",
    borderWidth: 1,
    borderColor: "#DECCBB",
    borderRadius: 14,
    padding: 18,
    gap: 11,
  },
  openLine: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  openKey: { color: "#715D64", fontSize: 13 },
  openValue: {
    color: "#2D2230",
    fontSize: 14,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  warning: {
    color: "#A03D4B",
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "700",
  },
  primaryAction: {
    minHeight: 54,
    backgroundColor: "#702748",
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
  },
  primaryActionText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  disabled: { opacity: 0.42 },
  shopHead: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 8,
  },
  shopHint: { color: "#806874", fontSize: 11, fontWeight: "700" },
  upgradeRow: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  upgradeCard: {
    flex: 1,
    minWidth: 145,
    minHeight: 168,
    padding: 15,
    borderRadius: 13,
    backgroundColor: "#EDF2E8",
    borderWidth: 1,
    borderColor: "#C9D5BE",
    gap: 5,
  },
  upgradeOwned: { backgroundColor: "#E1EAD9", borderColor: "#A9BB98" },
  upgradeIcon: { color: "#567052", fontSize: 28 },
  upgradeTitle: { color: "#314439", fontSize: 16, fontWeight: "900" },
  upgradeDetail: { color: "#536A57", fontSize: 12, lineHeight: 17 },
  upgradePrice: {
    color: "#3C6445",
    fontSize: 12,
    fontWeight: "900",
    marginTop: "auto",
  },
  history: {
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#DDCFCA",
    backgroundColor: "#FFFCF8",
    paddingHorizontal: 15,
  },
  historyToggle: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  historyTitle: { color: "#382738", fontSize: 15, fontWeight: "900" },
  historyArrow: { color: "#8D3A62", fontSize: 22, fontWeight: "700" },
  historyLine: {
    borderTopWidth: 1,
    borderColor: "#E8DCD7",
    paddingVertical: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  historyDay: { color: "#76626A", fontSize: 12 },
  historyProfit: { color: "#4F694E", fontSize: 13, fontWeight: "900" },
  reportHero: {
    borderRadius: 16,
    backgroundColor: "#42243B",
    padding: 22,
    gap: 12,
  },
  reportTitle: {
    color: "#FFF7F2",
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "900",
  },
  reportLead: { color: "#F0DCE6", fontSize: 14, lineHeight: 21 },
  profitRow: {
    borderTopWidth: 1,
    borderColor: "#8C687A",
    paddingTop: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  profitLabel: {
    color: "#E9C67B",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },
  profitValue: {
    color: "#FFE184",
    fontSize: 27,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  resultGrid: { flexDirection: "row", gap: 8 },
  resultTile: {
    flex: 1,
    minWidth: 88,
    borderWidth: 1,
    borderColor: "#E0CEC7",
    backgroundColor: "#FFFBF5",
    borderRadius: 12,
    padding: 12,
    gap: 5,
  },
  resultIcon: { color: "#995171", fontSize: 21 },
  resultNumber: { color: "#2E2230", fontSize: 19, fontWeight: "900" },
  resultLabel: { color: "#79656A", fontSize: 10, lineHeight: 14 },
  receipt: {
    backgroundColor: "#FFFBF5",
    borderRadius: 13,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: "#E0CEC7",
  },
  receiptTop: { gap: 3, marginBottom: 2 },
  receiptTitle: { color: "#302435", fontSize: 21, fontWeight: "900" },
  receiptEvent: { color: "#815E6F", fontSize: 12 },
  receiptLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  receiptKey: { color: "#6E5A65", fontSize: 13 },
  receiptValue: { color: "#332535", fontSize: 14, fontWeight: "800" },
  receiptTotal: { borderTopWidth: 1, borderColor: "#E7D7CF", paddingTop: 12 },
});
