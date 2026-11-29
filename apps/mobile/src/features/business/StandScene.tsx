import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAppearance } from "../../core/appearance";
import type { BusinessState, Customer } from "./engine";
import { weatherAt } from "./engine";

const shirts = [
  "#B45F89",
  "#427E82",
  "#D58B40",
  "#7069A0",
  "#5F8B55",
  "#C26B58",
];
function Person({ color, small = false }: { color: number; small?: boolean }) {
  return (
    <View
      style={{
        width: 30,
        height: 68,
        transform: [{ scale: small ? 0.72 : 1 }],
      }}
    >
      <View
        style={[
          art.head,
          { backgroundColor: ["#C58B68", "#E5B88D", "#8D5944"][color % 3] },
        ]}
      />
      <View
        style={[
          art.hair,
          { backgroundColor: color % 2 ? "#543F39" : "#2F303C" },
        ]}
      />
      <View
        style={[art.shirt, { backgroundColor: shirts[color % shirts.length] }]}
      />
      <View
        style={[
          art.arm,
          { left: 1, backgroundColor: shirts[color % shirts.length] },
        ]}
      />
      <View
        style={[
          art.arm,
          { right: 1, backgroundColor: shirts[color % shirts.length] },
        ]}
      />
      <View style={[art.leg, { left: 6 }]} />
      <View style={[art.leg, { right: 6 }]} />
    </View>
  );
}
function Walker({
  index,
  width,
  moving,
  reduce,
}: {
  index: number;
  width: number;
  moving: boolean;
  reduce: boolean;
}) {
  const progress = useRef(new Animated.Value(index / 4)).current;
  useEffect(() => {
    if (!moving || reduce) return;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 8500 + index * 1400,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [moving, reduce, index, progress]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        bottom: 24 + (index % 2) * 14,
        left: -35,
        opacity: 0.8,
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, width + 70],
            }),
          },
        ],
      }}
    >
      <Person color={index + 1} small />
    </Animated.View>
  );
}
function WaitingCustomer({
  customer,
  index,
  left,
  top,
  scale,
}: {
  customer: Customer;
  index: number;
  left: number;
  top: number;
  scale: number;
}) {
  return (
    <View
      style={{
        position: "absolute",
        left: left + index * 36 * scale,
        top,
        transform: [{ scale }],
      }}
    >
      <View style={art.patienceTrack}>
        <View
          style={{
            width: `${(customer.patience / customer.maxPatience) * 100}%`,
            height: 4,
            backgroundColor: customer.patience <= 4 ? "#D26560" : "#559173",
          }}
        />
      </View>
      <Person color={customer.color} />
    </View>
  );
}

export default function StandScene({
  business,
  es,
  onServe,
}: {
  business: BusinessState;
  es: boolean;
  onServe: () => void;
}) {
  const { reduce } = useAppearance();
  const [width, setWidth] = useState(700);
  const weather = weatherAt(business);
  const s = business.shift;
  const running = !!s && !s.paused;
  const scale = width < 500 ? 0.77 : 1;
  const standLeft = width * 0.36 - 105;
  const top = width < 500 ? 112 : 130;
  const t = (a: string, b: string) => (es ? b : a);
  return (
    <View
      testID="lemonade-scene"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[
        art.scene,
        {
          height: width < 500 ? 315 : 360,
          backgroundColor: weather.rain
            ? "#BDC9D3"
            : weather.hot
              ? "#F5DAB9"
              : "#D8E8DF",
        },
      ]}
    >
      <View style={[art.sun, { opacity: weather.rain ? 0.2 : 1 }]} />
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={[
            art.cloud,
            {
              left: `${i * 38 - 5}%`,
              top: 34 + (i % 2) * 23,
              opacity: weather.rain ? 0.9 : 0.65,
            },
          ]}
        />
      ))}
      <View style={art.neighborhood}>
        {["#C8B3C0", "#DFBCA1", "#B8C6B3", "#D2C5A4", "#BBBBC9"].map(
          (color, i) => (
            <View
              key={color}
              style={[
                art.building,
                { backgroundColor: color, height: 90 + (i % 3) * 17 },
              ]}
            >
              <View style={art.roofLine} />
              <View style={art.windowRow}>
                <View style={art.window} />
                <View style={art.window} />
              </View>
              <View style={art.windowRow}>
                <View style={art.window} />
                <View style={art.window} />
              </View>
              <View style={art.door} />
            </View>
          ),
        )}
      </View>
      <View style={art.grass} />
      <View style={art.street} />
      <View style={art.pavementLine} />
      {[0, 1].map((i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: i ? width - 60 : 22,
            top: top + 3,
          }}
        >
          <View style={art.treeTrunk} />
          <View
            style={[art.tree, { backgroundColor: i ? "#759775" : "#85A47C" }]}
          />
          <View style={art.treeHighlight} />
        </View>
      ))}
      {weather.rain &&
        Array.from({ length: 22 }, (_, i) => (
          <View
            key={i}
            style={{
              position: "absolute",
              width: 1.5,
              height: 15,
              backgroundColor: "rgba(72,105,136,.4)",
              left: `${(i * 17) % 100}%`,
              top: 55 + (i % 6) * 33,
              transform: [{ rotate: "18deg" }],
            }}
          />
        ))}
      {Array.from(
        { length: weather.rain ? 1 : weather.hot ? 4 : 3 },
        (_, i) => (
          <Walker
            key={i}
            index={i}
            width={width}
            moving={running}
            reduce={reduce}
          />
        ),
      )}
      <View
        style={{
          position: "absolute",
          left: standLeft,
          top,
          width: 210,
          height: 184,
          transform: [{ scale }],
        }}
      >
        <View style={art.standShadow} />
        <View style={[art.post, { left: 14 }]} />
        <View style={[art.post, { right: 14 }]} />
        <View style={{ position: "absolute", left: 89, top: 54 }}>
          <Person color={1} />
        </View>
        <View style={art.canopyTop}>
          <Text style={art.canopyText}>{t("LITTLE LEMON", "LIMONCITO")}</Text>
        </View>
        <View style={art.awning}>
          {Array.from({ length: 10 }, (_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height: 24,
                borderBottomLeftRadius: 8,
                borderBottomRightRadius: 8,
                backgroundColor: i % 2 ? "#FFFAE8" : "#E7B956",
              }}
            />
          ))}
        </View>
        <View style={art.counter} />
        <View style={art.standFront}>
          <View style={art.lemon}>
            <View style={art.lemonLeaf} />
          </View>
          <Text style={art.standLabel}>
            {t("freshly squeezed", "recién exprimida")}
          </Text>
        </View>
        <View style={art.pitcher}>
          <View style={[art.lemonade, { height: 5 + (s?.pitcher ?? 6) * 4 }]} />
        </View>
        <View style={art.pitcherHandle} />
        <View style={art.cup} />
        <View style={art.straw} />
        <View style={art.priceTag}>
          <Text style={art.priceText}>${business.price.toFixed(2)}</Text>
        </View>
        {business.upgrades.cooler && (
          <View style={art.cooler}>
            <View style={art.coolerLid} />
            <Text style={art.coolerText}>ICE</Text>
          </View>
        )}
        {business.upgrades.sign && (
          <View style={art.sign}>
            <Text style={art.signText}>
              {t("ICE COLD\nLEMONADE", "LIMONADA\nFRÍA")}
            </Text>
          </View>
        )}
      </View>
      {s?.queue.map((customer, i) => (
        <WaitingCustomer
          key={customer.id}
          customer={customer}
          index={i}
          left={width * 0.51}
          top={top + 103}
          scale={scale}
        />
      ))}
      <View style={art.locationPill}>
        <View
          style={[art.openDot, { backgroundColor: s ? "#6C9876" : "#D8AF59" }]}
        />
        <Text style={art.locationText}>
          {s
            ? s.paused
              ? t("PAUSED", "EN PAUSA")
              : t("OPEN FOR BUSINESS", "ABIERTO")
            : t(
                "MAPLE STREET · YOUR FIRST BUSINESS",
                "CALLE MAPLE · TU PRIMER NEGOCIO",
              )}
        </Text>
      </View>
      {s && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            "Serve a customer at the stand",
            "Atender a un cliente en el puesto",
          )}
          disabled={!running || !s.queue.length || !s.pitcher || !!s.mixing}
          onPress={onServe}
          style={{
            position: "absolute",
            left: standLeft,
            top,
            width: 210,
            height: 184,
          }}
        />
      )}
      {s && (
        <View pointerEvents="none" style={art.bubble}>
          <Text style={art.bubbleText}>
            {s.paused
              ? t("Taking a little break.", "Una pequeña pausa.")
              : s.mixing
                ? t("Mixing a fresh pitcher…", "Preparando una jarra…")
                : !s.pitcher
                  ? t("Time for a refill!", "¡Hora de rellenar!")
                  : s.queue.length
                    ? t(
                        "Tap the stand to serve!",
                        "¡Toca el puesto para atender!",
                      )
                    : t(
                        "Here comes the neighborhood.",
                        "Ya vienen los vecinos.",
                      )}
          </Text>
        </View>
      )}
    </View>
  );
}

const art = StyleSheet.create({
  scene: {
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: "#D4D9C8",
  },
  sun: {
    position: "absolute",
    width: 55,
    height: 55,
    borderRadius: 40,
    right: "17%",
    top: 25,
    backgroundColor: "#F5BF62",
    borderWidth: 8,
    borderColor: "#F8D89A",
  },
  cloud: {
    position: "absolute",
    width: 115,
    height: 22,
    backgroundColor: "#FCF8EC",
    borderRadius: 40,
  },
  neighborhood: {
    position: "absolute",
    top: 70,
    left: -10,
    right: -10,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 7,
    opacity: 0.82,
  },
  building: {
    flex: 1,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    overflow: "hidden",
  },
  roofLine: {
    height: 7,
    backgroundColor: "rgba(66,56,54,.15)",
    marginBottom: 7,
  },
  windowRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 9,
  },
  window: {
    width: 15,
    height: 20,
    backgroundColor: "#71848A",
    borderWidth: 3,
    borderColor: "#F7E9D7",
  },
  door: {
    alignSelf: "center",
    width: 23,
    height: 40,
    backgroundColor: "#7C7168",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  grass: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 190,
    height: 70,
    backgroundColor: "#B5C79C",
  },
  street: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 226,
    bottom: 0,
    backgroundColor: "#E7DCC7",
    borderTopWidth: 5,
    borderColor: "#D1C4AC",
  },
  pavementLine: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 62,
    height: 1,
    backgroundColor: "#D3C8B4",
  },
  treeTrunk: {
    position: "absolute",
    left: 22,
    top: 40,
    width: 8,
    height: 73,
    backgroundColor: "#9D8066",
  },
  tree: { width: 57, height: 83, borderRadius: 40 },
  treeHighlight: {
    position: "absolute",
    top: 10,
    left: 7,
    width: 26,
    height: 37,
    backgroundColor: "rgba(230,239,191,.2)",
    borderRadius: 30,
  },
  standShadow: {
    position: "absolute",
    left: -10,
    bottom: -5,
    width: 240,
    height: 18,
    borderRadius: 100,
    backgroundColor: "rgba(91,72,42,.14)",
  },
  post: {
    position: "absolute",
    top: 30,
    width: 8,
    height: 148,
    backgroundColor: "#A57B52",
  },
  canopyTop: {
    height: 38,
    backgroundColor: "#F2CA6C",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 2,
    borderColor: "#C99A42",
  },
  canopyText: {
    color: "#614B31",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 2,
  },
  awning: {
    flexDirection: "row",
    position: "absolute",
    top: 38,
    width: "100%",
  },
  counter: {
    position: "absolute",
    top: 112,
    left: -6,
    right: -6,
    height: 10,
    backgroundColor: "#976847",
    borderRadius: 4,
  },
  standFront: {
    position: "absolute",
    left: 3,
    right: 3,
    top: 122,
    height: 58,
    backgroundColor: "#E6BD80",
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: 3,
    borderColor: "#C99B67",
    justifyContent: "center",
    alignItems: "center",
  },
  lemon: {
    width: 27,
    height: 18,
    backgroundColor: "#FBE27B",
    borderRadius: 12,
    transform: [{ rotate: "-22deg" }],
    borderWidth: 1,
    borderColor: "#D5A84B",
  },
  lemonLeaf: {
    position: "absolute",
    right: -8,
    top: -4,
    width: 14,
    height: 7,
    borderRadius: 7,
    backgroundColor: "#76936A",
    transform: [{ rotate: "-25deg" }],
  },
  standLabel: {
    color: "#775537",
    fontSize: 10,
    fontWeight: "700",
    marginTop: 4,
    letterSpacing: 1,
  },
  pitcher: {
    position: "absolute",
    top: 76,
    left: 31,
    width: 28,
    height: 36,
    backgroundColor: "rgba(255,255,255,.6)",
    borderWidth: 2,
    borderColor: "#FFFEF2",
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    overflow: "hidden",
  },
  lemonade: {
    position: "absolute",
    left: 1,
    right: 1,
    bottom: 1,
    backgroundColor: "#F4D36A",
    borderRadius: 2,
  },
  pitcherHandle: {
    position: "absolute",
    top: 82,
    left: 57,
    width: 11,
    height: 20,
    borderWidth: 3,
    borderColor: "#FFFEF2",
    borderRadius: 5,
  },
  cup: {
    position: "absolute",
    top: 96,
    left: 79,
    width: 11,
    height: 16,
    backgroundColor: "#FFF9DB",
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  straw: {
    position: "absolute",
    top: 87,
    left: 86,
    height: 15,
    width: 2,
    backgroundColor: "#BB6C82",
    transform: [{ rotate: "12deg" }],
  },
  priceTag: {
    position: "absolute",
    right: 20,
    top: 86,
    padding: 5,
    backgroundColor: "#FBF1CD",
    borderRadius: 3,
    transform: [{ rotate: "-5deg" }],
  },
  priceText: { fontSize: 12, color: "#685239", fontWeight: "900" },
  cooler: {
    position: "absolute",
    bottom: 0,
    left: -43,
    width: 44,
    height: 32,
    backgroundColor: "#7AABB4",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  coolerLid: {
    position: "absolute",
    top: -4,
    left: -2,
    width: 48,
    height: 8,
    borderRadius: 3,
    backgroundColor: "#E5EFEA",
  },
  coolerText: { fontSize: 9, fontWeight: "900", color: "#F8FCF3" },
  sign: {
    position: "absolute",
    bottom: 0,
    right: -43,
    width: 43,
    height: 51,
    backgroundColor: "#57746B",
    borderWidth: 4,
    borderColor: "#C79D64",
    transform: [{ rotate: "7deg" }],
    justifyContent: "center",
  },
  signText: {
    fontSize: 7,
    fontWeight: "900",
    color: "#FFF1BB",
    textAlign: "center",
  },
  head: {
    width: 18,
    height: 19,
    borderRadius: 9,
    position: "absolute",
    left: 6,
    top: 0,
  },
  hair: {
    width: 19,
    height: 7,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    position: "absolute",
    left: 5,
    top: 0,
  },
  shirt: {
    position: "absolute",
    left: 4,
    top: 18,
    width: 22,
    height: 27,
    borderTopLeftRadius: 9,
    borderTopRightRadius: 9,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  arm: { position: "absolute", top: 24, width: 5, height: 23, borderRadius: 5 },
  leg: {
    position: "absolute",
    top: 44,
    width: 7,
    height: 22,
    backgroundColor: "#565B69",
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  patienceTrack: {
    position: "absolute",
    top: -9,
    width: 30,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: "#FEF9E7",
  },
  locationPill: {
    position: "absolute",
    top: 16,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#FCF9EC",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 11,
  },
  openDot: { width: 6, height: 6, borderRadius: 4 },
  locationText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#5D6252",
    letterSpacing: 1,
  },
  bubble: {
    position: "absolute",
    bottom: 13,
    alignSelf: "center",
    backgroundColor: "#FCF9EC",
    borderRadius: 15,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  bubbleText: { fontSize: 11, fontWeight: "700", color: "#60654F" },
});
