import React, { useEffect, useState } from "react";
import { AppState } from "react-native";
import { Pressable, StyleSheet, Text, View } from "../../core/appearance";
import StandScene from "./StandScene";
import { recipes } from "./catalog";
import {
  DAY_LENGTH,
  forecastFor,
  initialBusiness,
  mixPitcher,
  openingCost,
  serveCustomer,
  startShift,
  tickShift,
  unitCost,
  weatherAt,
} from "./engine";
import type { BusinessState, Recipe, Upgrade } from "./engine";

export default function LemonadeGame({
  business: b,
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
  const [wide, setWide] = useState(false);
  const [reset, setReset] = useState(false);
  const [history, setHistory] = useState(false);
  const s = b.shift;
  const result = b.lastResult;
  const report = !s && !!result && b.reportSeenDay !== result.day;
  const weather = weatherAt(b);
  const forecast = forecastFor(b.day);
  const cost = openingCost(b);
  const canOpen = ready && cost <= b.cash;
  const pause = () =>
    setBusiness((c) =>
      c.shift ? { ...c, shift: { ...c.shift, paused: true } } : c,
    );

  useEffect(() => {
    if (!s || s.paused) return;
    const timer = setInterval(() => setBusiness(tickShift), 1000);
    return () => clearInterval(timer);
  }, [!!s, s?.paused, setBusiness]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") pause();
    });
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    if (typeof document !== "undefined")
      document.addEventListener("visibilitychange", onVisibility);
    return () => {
      sub.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", onVisibility);
      pause();
    };
  }, [setBusiness]);

  const act = (fn: (state: BusinessState) => BusinessState) => setBusiness(fn);
  const adjust = (key: "price" | "cups" | "marketing", direction: number) =>
    setBusiness((c) =>
      c.shift
        ? c
        : {
            ...c,
            [key]: Math.max(
              key === "price" ? 1 : key === "cups" ? 8 : 0,
              Math.min(
                key === "price"
                  ? 5
                  : key === "cups"
                    ? c.upgrades.cooler
                      ? 80
                      : 60
                    : 20,
                c[key] +
                  direction * (key === "price" ? 0.5 : key === "cups" ? 4 : 5),
              ),
            ),
          },
    );
  const buy = (upgrade: Upgrade) => {
    const price = upgrade === "cooler" ? 30 : 25;
    setBusiness((c) =>
      c.shift || c.upgrades[upgrade] || c.cash < price
        ? c
        : {
            ...c,
            cash: Math.round((c.cash - price) * 100) / 100,
            upgrades: { ...c.upgrades, [upgrade]: true },
          },
    );
  };
  const action = (
    label: string,
    onPress: () => void,
    disabled = false,
    secondary = false,
  ) => (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.action,
        secondary && styles.secondary,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.actionText, secondary && styles.secondaryText]}>
        {label}
      </Text>
    </Pressable>
  );
  const stat = (label: string, value: string, accent = false) => (
    <View style={styles.stat}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.statValue, accent && styles.profit]}>{value}</Text>
    </View>
  );
  const control = (
    key: "price" | "cups" | "marketing",
    label: string,
    hint: string,
  ) => (
    <View style={styles.control}>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.controlTitle}>{label}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      <View style={styles.stepper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("Decrease", "Reducir")} ${label}`}
          onPress={() => adjust(key, -1)}
          style={styles.step}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>
          {key === "cups" ? b.cups : cash(b[key])}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("Increase", "Aumentar")} ${label}`}
          onPress={() => adjust(key, 1)}
          style={styles.step}
        >
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
  const messages = {
    welcome: t(
      "The doors are open. Keep an eye on the queue!",
      "Ya abrimos. ¡Vigila la fila!",
    ),
    sale: t(
      "One happy customer. Keep the lemonade flowing.",
      "Un cliente feliz. Sigue sirviendo limonada.",
    ),
    mix: t(
      "Fresh batch coming up. Your customers are waiting.",
      "Preparando más limonada. Tus clientes esperan.",
    ),
    ready: t(
      "Pitcher full. You're ready to serve!",
      "Jarra llena. ¡Listo para atender!",
    ),
    empty: t(
      "Empty pitcher! Mix another batch to keep selling.",
      "¡Jarra vacía! Prepara más para seguir vendiendo.",
    ),
    left: t(
      "Someone left. Fast service keeps customers happy.",
      "Alguien se fue. Atiende rápido para mantenerlos felices.",
    ),
    price: t(
      "A passerby thought the price was too high.",
      "Una persona pensó que el precio era muy alto.",
    ),
    soldout: t("Sold out! What a day.", "¡Se agotó todo! Qué buen día."),
    weather: t(
      "The afternoon is here. Watch the sky and the crowd.",
      "Ya llegó la tarde. Observa el cielo y la gente.",
    ),
  };
  return (
    <View
      style={styles.shell}
      onLayout={(e) => setWide(e.nativeEvent.layout.width >= 840)}
    >
      <View style={styles.header}>
        <View style={{ flex: 1, minWidth: 190, gap: 6 }}>
          <Text style={styles.eyebrow}>
            {t(
              "BUSINESS LAB / A LITTLE STREET, A BIG IDEA",
              "LABORATORIO DE NEGOCIOS / UNA GRAN IDEA",
            )}
          </Text>
          <Text accessibilityRole="header" style={styles.title}>
            {t("The Little Lemon", "El Limoncito")}
            <Text style={styles.titleDot}>.</Text>
          </Text>
          <Text style={styles.subtitle}>
            {t(
              "Your corner. Your customers. Your call.",
              "Tu esquina. Tus clientes. Tus decisiones.",
            )}
          </Text>
        </View>
        <View style={styles.wallet}>
          <Text style={styles.label}>{t("YOUR CASH", "TU EFECTIVO")}</Text>
          <Text testID="business-cash" style={styles.walletValue}>
            {cash(b.cash)}
          </Text>
          <Text style={styles.hint}>
            {t("Started with $60 · Goal $250", "Inicio: $60 · Meta: $250")}
          </Text>
        </View>
      </View>
      <View style={styles.dayStrip}>
        <Text style={styles.dayText}>
          {t("DAY", "DÍA")}{" "}
          {String(report ? result!.day : b.day).padStart(2, "0")}{" "}
          <Text style={styles.muted}>
            {b.day <= 7
              ? t("/ 7-DAY CHALLENGE", "/ RETO DE 7 DÍAS")
              : t("/ FREE PLAY", "/ JUEGO LIBRE")}
          </Text>
        </Text>
        <Text style={styles.dayText}>
          {s
            ? `${Math.floor((DAY_LENGTH - s.elapsed) / 60)}:${String((DAY_LENGTH - s.elapsed) % 60).padStart(2, "0")}`
            : t("60 seconds per day", "60 segundos por día")}
        </Text>
      </View>
      <View
        style={[
          styles.playLayout,
          wide && { flexDirection: "row", alignItems: "flex-start" },
        ]}
      >
        <View style={{ flex: wide ? 1.65 : undefined, minWidth: 0, gap: 14 }}>
          <StandScene
            business={report ? { ...b, day: result!.day } : b}
            es={es}
            onServe={() => act(serveCustomer)}
          />
          <View style={styles.sceneCaption}>
            <Text style={styles.captionTitle}>
              {s
                ? t("A neighborhood in motion", "Un barrio en movimiento")
                : t(
                    "A small stand. A fresh start.",
                    "Un pequeño puesto. Un nuevo comienzo.",
                  )}
            </Text>
            <Text style={styles.hint}>
              {t(
                "An interactive money game · No real money",
                "Un juego interactivo · Sin dinero real",
              )}
            </Text>
          </View>
          <View style={styles.stats}>
            {stat(
              t("CUPS SOLD", "VASOS VENDIDOS"),
              `${s?.sold ?? (report ? result!.sold : 0)}/${report ? result!.made : b.cups}`,
            )}
            {stat(t("IN LINE", "EN FILA"), String(s?.queue.length ?? 0))}
            {stat(
              t("SALES", "VENTAS"),
              cash(s?.revenue ?? (report ? result!.revenue : 0)),
              true,
            )}
          </View>
          {!!s && (
            <View style={styles.liveNote}>
              <View style={styles.liveDot} />
              <Text testID="shift-message" style={styles.liveText}>
                {messages[s.message]}
              </Text>
            </View>
          )}
          {!s && !report && (
            <View style={styles.howTo}>
              <Text style={styles.captionTitle}>
                {t("How to play", "Cómo jugar")}
              </Text>
              <Text style={styles.body}>
                {t(
                  "1. Check the forecast and plan your batch.\n2. Tap the stand or Serve to sell to the first customer.\n3. Refill after six cups. Don't let the queue lose patience!",
                  "1. Mira el pronóstico y prepara tu lote.\n2. Toca el puesto o Atender para vender al primer cliente.\n3. Rellena cada seis vasos. ¡No hagas esperar a la fila!",
                )}
              </Text>
            </View>
          )}
        </View>
        <View style={[styles.panel, wide && { flex: 1, minWidth: 300 }]}>
          {s ? (
            <>
              <View style={styles.panelTop}>
                <Text style={styles.eyebrow}>
                  {s.paused
                    ? t("TAKE YOUR TIME", "SIN PRISA")
                    : t("YOU'RE THE BOSS", "TÚ MANDAS")}
                </Text>
                <Text style={styles.roundChip}>
                  {s.paused ? t("PAUSED", "PAUSA") : t("LIVE", "EN VIVO")}
                </Text>
              </View>
              <Text accessibilityRole="header" style={styles.panelTitle}>
                {s.paused
                  ? t("Ready when you are.", "Cuando tú quieras.")
                  : t("Keep it flowing.", "Que siga fluyendo.")}
              </Text>
              <Text style={styles.body}>
                {t(weather.label[0], weather.label[1])} ·{" "}
                {Math.round((weather.temperature * 9) / 5 + 32)}°F /{" "}
                {weather.temperature}°C
              </Text>
              <View style={styles.timerTrack}>
                <View
                  style={[
                    styles.timerFill,
                    {
                      width: `${((DAY_LENGTH - s.elapsed) / DAY_LENGTH) * 100}%`,
                    },
                  ]}
                />
              </View>
              <View style={styles.pitcherHead}>
                <Text style={styles.controlTitle}>
                  {t("In your pitcher", "En tu jarra")}
                </Text>
                <Text style={styles.controlTitle}>
                  {s.mixing ? `${s.mixing}s` : `${s.pitcher} / 6`}
                </Text>
              </View>
              <View style={styles.cupRow}>
                {Array.from({ length: 6 }, (_, i) => (
                  <View
                    key={i}
                    style={[styles.cupSlot, i < s.pitcher && styles.cupFilled]}
                  />
                ))}
              </View>
              <Text style={styles.hint}>
                {b.cups - s.sold}{" "}
                {t(
                  "cups of ingredients left",
                  "vasos de ingredientes restantes",
                )}
              </Text>
              <View style={styles.queuePanel}>
                <Text style={styles.controlTitle}>
                  {t("The queue", "La fila")} · {s.queue.length}/5
                </Text>
                {s.queue.length ? (
                  s.queue.map((c, i) => (
                    <View key={c.id} style={styles.customerRow}>
                      <Text style={styles.customerName}>
                        {t("Customer", "Cliente")} {i + 1}
                      </Text>
                      <View style={styles.patienceTrack}>
                        <View
                          style={[
                            styles.patienceFill,
                            {
                              width: `${(c.patience / c.maxPatience) * 100}%`,
                              backgroundColor:
                                c.patience < 5 ? "#C96B63" : "#719578",
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.patienceSeconds}>{c.patience}s</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.hint}>
                    {t(
                      "Waiting for the next neighbor…",
                      "Esperando al próximo vecino…",
                    )}
                  </Text>
                )}
              </View>
              {s.paused ? (
                action(t("Resume day →", "Continuar el día →"), () =>
                  setBusiness((c) =>
                    c.shift
                      ? { ...c, shift: { ...c.shift, paused: false } }
                      : c,
                  ),
                )
              ) : (
                <>
                  {action(
                    t(
                      `Serve lemonade · ${cash(b.price)}`,
                      `Servir limonada · ${cash(b.price)}`,
                    ),
                    () => act(serveCustomer),
                    !s.queue.length || s.pitcher <= 0 || !!s.mixing,
                  )}
                  {action(
                    s.mixing
                      ? t(`Mixing… ${s.mixing}s`, `Preparando… ${s.mixing}s`)
                      : t("Mix a fresh pitcher", "Preparar una jarra"),
                    () => act(mixPitcher),
                    s.pitcher > 0 || !!s.mixing || s.sold >= b.cups,
                    true,
                  )}
                  <Pressable
                    accessibilityRole="button"
                    onPress={pause}
                    style={styles.textButton}
                  >
                    <Text style={styles.textButtonLabel}>
                      {t("Pause day", "Pausar el día")}
                    </Text>
                  </Pressable>
                </>
              )}
              <Text style={styles.hint}>
                {t(
                  "Supplies paid. Every sale goes into your cash.",
                  "Ingredientes pagados. Cada venta aumenta tu efectivo.",
                )}
              </Text>
            </>
          ) : report && result ? (
            <>
              <Text style={styles.eyebrow}>
                {t("CLOSED FOR THE DAY", "CERRADO POR HOY")}
              </Text>
              <Text accessibilityRole="header" style={styles.panelTitle}>
                {result.sold === result.made
                  ? t("Sold out. Squeezed it!", "¡Se agotó todo!")
                  : result.profit >= 0
                    ? t("That's a wrap, boss.", "Buen trabajo, jefe.")
                    : t("A lesson in every lemon.", "Cada limón enseña.")}
              </Text>
              <Text style={styles.label}>
                {t("TODAY'S PROFIT", "GANANCIA DE HOY")}
              </Text>
              <Text
                testID="day-profit"
                style={[
                  styles.reportProfit,
                  result.profit < 0 && { color: "#B25A58" },
                ]}
              >
                {result.profit >= 0 ? "+" : ""}
                {cash(result.profit)}
              </Text>
              <View style={styles.receipt}>
                {[
                  [
                    t("Cups sold", "Vasos vendidos"),
                    `${result.sold} / ${result.made}`,
                  ],
                  [
                    t("People passing", "Personas que pasaron"),
                    String(result.passers ?? result.visitors),
                  ],
                  [
                    t("Missed customers", "Clientes perdidos"),
                    String(result.lost ?? 0),
                  ],
                  [t("Sales", "Ventas"), cash(result.revenue)],
                  [
                    t("Ingredients + marketing", "Ingredientes + anuncios"),
                    `−${cash(result.cost)}`,
                  ],
                  [
                    t("Unsold cups", "Vasos sin vender"),
                    String(result.made - result.sold),
                  ],
                ].map(([label, value]) => (
                  <View key={label} style={styles.receiptRow}>
                    <Text style={styles.body}>{label}</Text>
                    <Text style={styles.controlTitle}>{value}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.body}>
                {result.sold === result.made
                  ? t(
                      "You met demand! Try a larger batch tomorrow.",
                      "¡Satisficiste la demanda! Prueba un lote más grande mañana.",
                    )
                  : (result.lost ?? 0) > 4
                    ? t(
                        "Some customers walked away. Try a lower price or faster service tomorrow.",
                        "Algunos clientes se fueron. Prueba un precio menor o atiende más rápido mañana.",
                      )
                    : result.profit < 0
                      ? t(
                          "Supplies cost more than sales. Try a smaller batch and less marketing.",
                          "Gastaste más de lo que vendiste. Prueba un lote menor y menos anuncios.",
                        )
                      : t(
                          "Watch tomorrow's forecast before buying your next batch.",
                          "Mira el pronóstico de mañana antes de comprar más ingredientes.",
                        )}
              </Text>
              {result.day >= 7 && (
                <View style={styles.goalNote}>
                  <Text style={styles.controlTitle}>
                    {b.cash >= 250
                      ? t("$250 goal reached!", "¡Meta de $250 alcanzada!")
                      : t(
                          "Your first week is in the books.",
                          "Completaste tu primera semana.",
                        )}
                  </Text>
                  <Text style={styles.hint}>
                    {t(
                      "Keep growing in free play, or start a new stand.",
                      "Sigue creciendo en juego libre o empieza de nuevo.",
                    )}
                  </Text>
                </View>
              )}
              {action(
                t(`Plan day ${b.day} →`, `Planear el día ${b.day} →`),
                () =>
                  setBusiness((c) => ({
                    ...c,
                    reportSeenDay: c.lastResult?.day,
                  })),
              )}
            </>
          ) : (
            <>
              <View style={styles.panelTop}>
                <Text style={styles.eyebrow}>
                  {t("BEFORE YOU OPEN", "ANTES DE ABRIR")}
                </Text>
                <Text style={styles.roundChip}>{t("PLAN", "PLANEA")}</Text>
              </View>
              <Text accessibilityRole="header" style={styles.panelTitle}>
                {t("Make today yours.", "Haz tuyo este día.")}
              </Text>
              <View style={styles.forecast}>
                <Text style={styles.forecastIcon}>{forecast.icon}</Text>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.controlTitle}>
                    {t(forecast.weather[0], forecast.weather[1])} ·{" "}
                    {Math.round((weather.temperature * 9) / 5 + 32)}°F
                  </Text>
                  <Text style={styles.hint}>
                    {t(forecast.event[0], forecast.event[1])}.{" "}
                    {t(forecast.detail[0], forecast.detail[1])}
                  </Text>
                </View>
              </View>
              <Text style={styles.label}>{t("YOUR RECIPE", "TU RECETA")}</Text>
              <View style={styles.recipes}>
                {(Object.keys(recipes) as Recipe[]).map((key) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: b.recipe === key }}
                    key={key}
                    onPress={() =>
                      setBusiness((c) => (c.shift ? c : { ...c, recipe: key }))
                    }
                    style={[
                      styles.recipe,
                      b.recipe === key && styles.recipeSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.recipeText,
                        b.recipe === key && styles.recipeTextSelected,
                      ]}
                    >
                      {t(recipes[key].name[0], recipes[key].name[1])}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.hint}>
                {t(recipes[b.recipe].note[0], recipes[b.recipe].note[1])} ·{" "}
                {cash(unitCost(b))}/{t("cup", "vaso")}
              </Text>
              {control(
                "price",
                t("Price per cup", "Precio por vaso"),
                t(
                  "High prices lose some customers",
                  "Un precio alto pierde clientes",
                ),
              )}
              {control(
                "cups",
                t("Cups to make", "Vasos para preparar"),
                t("Leftovers don't carry over", "Las sobras no se guardan"),
              )}
              {control(
                "marketing",
                t("Sign budget", "Anuncios"),
                t(
                  "Bring more people to your corner",
                  "Atrae más gente a tu esquina",
                ),
              )}
              <View style={styles.costRow}>
                <Text style={styles.body}>
                  {t("Cost to open", "Costo de abrir")}
                </Text>
                <Text style={styles.costValue}>{cash(cost)}</Text>
              </View>
              {!canOpen && ready && (
                <Text accessibilityRole="alert" style={styles.warning}>
                  {b.cash < unitCost(b) * 8
                    ? t(
                        "Not enough for a minimum batch. Start a new stand below to try again.",
                        "No alcanza para un lote mínimo. Empieza un nuevo puesto abajo.",
                      )
                    : t(
                        "Over budget. Make fewer cups or spend less on signs.",
                        "Superas el presupuesto. Prepara menos vasos o gasta menos en anuncios.",
                      )}
                </Text>
              )}
              {action(
                t("Open the stand →", "Abrir el puesto →"),
                () => act(startShift),
                !canOpen,
              )}
              <Text style={styles.hint}>
                {t(
                  "A day lasts 60 seconds. You can pause any time.",
                  "Un día dura 60 segundos. Puedes pausar cuando quieras.",
                )}
              </Text>
            </>
          )}
        </View>
      </View>
      {!s && (
        <>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.eyebrow}>
                {t(
                  "A LITTLE INVESTMENT GOES A LONG WAY",
                  "UNA PEQUEÑA INVERSIÓN RINDE MUCHO",
                )}
              </Text>
              <Text accessibilityRole="header" style={styles.sectionTitle}>
                {t("Make it your own", "Hazlo tuyo")}
              </Text>
            </View>
            <Text style={styles.hint}>
              {t(
                "Upgrades stay with your stand",
                "Las mejoras se quedan contigo",
              )}
            </Text>
          </View>
          <View style={[styles.upgrades, !wide && { flexDirection: "column" }]}>
            {(["cooler", "sign"] as Upgrade[]).map((key) => (
              <View key={key} style={styles.upgrade}>
                <View style={styles.upgradeMonogram}>
                  <Text style={styles.upgradeGlyph}>
                    {key === "cooler" ? "ICE" : "Aa"}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 5 }}>
                  <Text style={styles.controlTitle}>
                    {key === "cooler"
                      ? t("The cool upgrade", "La mejora más fresca")
                      : t("A sign of good things", "Un anuncio prometedor")}
                  </Text>
                  <Text style={styles.hint}>
                    {key === "cooler"
                      ? t(
                          "2s refills, more patient customers, cheaper supplies & 80-cup capacity.",
                          "Rellena en 2s, clientes más pacientes, ingredientes baratos y 80 vasos.",
                        )
                      : t(
                          "More people notice your stand. See your new sign on the street.",
                          "Más gente ve tu puesto. Tu nuevo anuncio aparece en la calle.",
                        )}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    key === "cooler"
                      ? t("Buy cooler", "Comprar nevera")
                      : t("Buy bright sign", "Comprar anuncio")
                  }
                  disabled={
                    b.upgrades[key] || b.cash < (key === "cooler" ? 30 : 25)
                  }
                  onPress={() => buy(key)}
                  style={[
                    styles.upgradeBuy,
                    (b.upgrades[key] ||
                      b.cash < (key === "cooler" ? 30 : 25)) &&
                      styles.disabled,
                  ]}
                >
                  <Text style={styles.upgradeBuyText}>
                    {b.upgrades[key]
                      ? t("Owned", "Tuyo")
                      : key === "cooler"
                        ? "$30 +"
                        : "$25 +"}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
          <View style={styles.progressCard}>
            <View style={styles.receiptRow}>
              <Text style={styles.controlTitle}>
                {t("From a little seed to $250", "De una semilla a $250")}
              </Text>
              <Text style={styles.controlTitle}>
                {Math.min(100, Math.round((b.cash / 250) * 100))}%
              </Text>
            </View>
            <View style={styles.goalTrack}>
              <View
                style={[
                  styles.goalFill,
                  { width: `${Math.min(100, (b.cash / 250) * 100)}%` },
                ]}
              />
            </View>
            <Text style={styles.hint}>
              {t("Reputation", "Reputación")}: {b.reputation}/5 ·{" "}
              {t(
                "Cash grows through profit. Upgrades spend cash too.",
                "Las ganancias aumentan tu efectivo. Las mejoras también cuestan.",
              )}
            </Text>
          </View>
          {!!b.history.length && (
            <View style={styles.history}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: history }}
                onPress={() => setHistory(!history)}
                style={styles.receiptRow}
              >
                <Text style={styles.controlTitle}>
                  {t("Your trading days", "Tus días de ventas")} ·{" "}
                  {b.history.length}
                </Text>
                <Text style={styles.controlTitle}>{history ? "−" : "+"}</Text>
              </Pressable>
              {history &&
                b.history.map((r) => (
                  <View key={r.day} style={styles.historyRow}>
                    <Text style={styles.body}>
                      {t("Day", "Día")} {r.day} · {r.sold}/{r.made}{" "}
                      {t("cups", "vasos")}
                    </Text>
                    <Text style={styles.controlTitle}>
                      {r.profit >= 0 ? "+" : ""}
                      {cash(r.profit)}
                    </Text>
                  </View>
                ))}
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() => setReset(!reset)}
            style={styles.textButton}
          >
            <Text style={styles.textButtonLabel}>
              {t("Start a new game", "Empezar un juego nuevo")}
            </Text>
          </Pressable>
          {reset && (
            <View style={styles.panel}>
              <Text style={styles.controlTitle}>
                {t("Start fresh with $60?", "¿Empezar de nuevo con $60?")}
              </Text>
              <Text style={styles.body}>
                {t(
                  "Your current stand, upgrades, and history will be reset.",
                  "Se borrarán tu puesto, mejoras e historial.",
                )}
              </Text>
              {action(t("Start new stand", "Abrir un puesto nuevo"), () => {
                setBusiness({
                  ...initialBusiness,
                  upgrades: { ...initialBusiness.upgrades },
                  history: [],
                });
                setReset(false);
                setHistory(false);
              })}
              {action(
                t("Keep playing", "Seguir jugando"),
                () => setReset(false),
                false,
                true,
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { gap: 20, paddingBottom: 18 },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 20,
    paddingTop: 10,
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 1.7,
    fontWeight: "800",
    color: "#8B7D74",
    lineHeight: 15,
  },
  title: {
    fontSize: 38,
    fontWeight: "800",
    color: "#493D40",
    letterSpacing: -1.7,
  },
  titleDot: { color: "#C8A44D" },
  subtitle: { color: "#86796F", fontSize: 14 },
  wallet: {
    gap: 4,
    paddingLeft: 20,
    borderLeftWidth: 2,
    borderColor: "#DCCB99",
  },
  label: {
    color: "#8B7D74",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  walletValue: {
    color: "#53684E",
    fontSize: 30,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    letterSpacing: -1,
  },
  hint: { fontSize: 11, lineHeight: 17, color: "#8B7D74", flexShrink: 1 },
  dayStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E7E0D6",
  },
  dayText: {
    color: "#746459",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  muted: { color: "#A29385", fontWeight: "500" },
  playLayout: { gap: 22 },
  panel: {
    padding: 22,
    gap: 15,
    backgroundColor: "#FFFCF5",
    borderWidth: 1,
    borderColor: "#E8E0CF",
    borderRadius: 18,
  },
  panelTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  roundChip: {
    color: "#6C785B",
    backgroundColor: "#EAF0DD",
    fontSize: 9,
    fontWeight: "800",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    letterSpacing: 1,
  },
  panelTitle: {
    color: "#493D40",
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
    lineHeight: 30,
  },
  forecast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F5EFDB",
    padding: 12,
    borderRadius: 10,
  },
  forecastIcon: { fontSize: 26, color: "#AE8A42" },
  controlTitle: { color: "#655547", fontSize: 12, fontWeight: "700" },
  recipes: {
    flexDirection: "row",
    backgroundColor: "#F1EDE4",
    borderRadius: 10,
    padding: 3,
    gap: 3,
  },
  recipe: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  recipeSelected: { backgroundColor: "#E0C572" },
  recipeText: { fontSize: 11, color: "#8B7D74", fontWeight: "700" },
  recipeTextSelected: { color: "#564527" },
  control: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    paddingVertical: 4,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2D9CA",
    borderRadius: 8,
    overflow: "hidden",
  },
  step: {
    width: 36,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6F1E7",
  },
  stepText: { fontSize: 20, color: "#7A6B54" },
  stepValue: {
    minWidth: 48,
    textAlign: "center",
    color: "#594D42",
    fontSize: 12,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  costRow: {
    borderTopWidth: 1,
    borderColor: "#E7DFD0",
    paddingTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  costValue: {
    fontSize: 21,
    fontWeight: "800",
    color: "#64573C",
    fontVariant: ["tabular-nums"],
  },
  body: { fontSize: 12, lineHeight: 20, color: "#807363", flexShrink: 1 },
  action: {
    minHeight: 48,
    paddingVertical: 13,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#626F50",
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },
  secondary: {
    backgroundColor: "#EEE6CB",
    borderWidth: 1,
    borderColor: "#DBCEA7",
  },
  secondaryText: { color: "#736139" },
  disabled: { opacity: 0.48 },
  warning: { color: "#B2574C", fontSize: 12, lineHeight: 18 },
  sceneCaption: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 5,
  },
  captionTitle: { color: "#6E6356", fontSize: 12, fontWeight: "700" },
  stats: {
    flexDirection: "row",
    padding: 17,
    borderWidth: 1,
    borderColor: "#E6DFD1",
    borderRadius: 12,
    backgroundColor: "#FAF7ED",
  },
  stat: { flex: 1, gap: 8 },
  statValue: {
    color: "#655646",
    fontSize: 23,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  profit: { color: "#66815B" },
  howTo: { gap: 9, padding: 18, backgroundColor: "#F7F3E8", borderRadius: 12 },
  liveNote: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#EEF1E5",
  },
  liveDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: "#78936A" },
  liveText: { flex: 1, color: "#627157", fontSize: 12, lineHeight: 19 },
  timerTrack: {
    height: 5,
    borderRadius: 4,
    backgroundColor: "#E9E3D4",
    overflow: "hidden",
  },
  timerFill: { height: 5, backgroundColor: "#C8AE61" },
  pitcherHead: { flexDirection: "row", justifyContent: "space-between" },
  cupRow: { flexDirection: "row", gap: 7 },
  cupSlot: {
    flex: 1,
    height: 32,
    borderWidth: 1,
    borderColor: "#D7D0BA",
    backgroundColor: "#F7F3E7",
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 7,
  },
  cupFilled: { backgroundColor: "#EED578", borderColor: "#D6BD63" },
  queuePanel: {
    minHeight: 94,
    gap: 12,
    backgroundColor: "#F5F0E5",
    padding: 13,
    borderRadius: 10,
  },
  customerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  customerName: { width: 70, fontSize: 10, color: "#7A6A56" },
  patienceTrack: {
    flex: 1,
    height: 4,
    backgroundColor: "#DDD9C9",
    borderRadius: 4,
    overflow: "hidden",
  },
  patienceFill: { height: 4 },
  patienceSeconds: {
    width: 22,
    fontSize: 10,
    color: "#807363",
    fontVariant: ["tabular-nums"],
  },
  textButton: { minHeight: 44, justifyContent: "center", alignItems: "center" },
  textButtonLabel: {
    color: "#8F7E67",
    fontSize: 12,
    textDecorationLine: "underline",
  },
  reportProfit: {
    color: "#65805B",
    fontSize: 44,
    fontWeight: "800",
    letterSpacing: -2,
  },
  receipt: {
    gap: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E5DBC9",
    paddingVertical: 15,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  goalNote: {
    padding: 12,
    gap: 7,
    borderRadius: 10,
    backgroundColor: "#F4EAC7",
  },
  sectionHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 10,
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 23,
    color: "#61523F",
    fontWeight: "800",
    marginTop: 6,
    letterSpacing: -0.5,
  },
  upgrades: { flexDirection: "row", gap: 14 },
  upgrade: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E4DDCF",
    borderRadius: 13,
    backgroundColor: "#FCF9F1",
  },
  upgradeMonogram: {
    width: 40,
    height: 46,
    backgroundColor: "#E3EBD9",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  upgradeGlyph: { fontSize: 13, fontWeight: "900", color: "#758267" },
  upgradeBuy: {
    paddingHorizontal: 13,
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#EEE4C6",
  },
  upgradeBuyText: { color: "#78653F", fontSize: 11, fontWeight: "800" },
  progressCard: {
    padding: 18,
    gap: 12,
    backgroundColor: "#F5F2E8",
    borderRadius: 12,
  },
  goalTrack: {
    height: 7,
    backgroundColor: "#E3DCC4",
    borderRadius: 4,
    overflow: "hidden",
  },
  goalFill: { height: 7, backgroundColor: "#929D71", borderRadius: 4 },
  history: {
    padding: 18,
    gap: 13,
    borderWidth: 1,
    borderColor: "#E4DDCF",
    borderRadius: 12,
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: "#E4DDCF",
  },
});
