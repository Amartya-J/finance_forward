import React, { useEffect, useRef, useState } from "react";
import { Animated, Platform, StyleSheet } from "react-native";
import { Pressable, Text, View } from "./appearance";
import { useAppearance } from "./appearance";
import Ionicons from "./AppIcons";
import { colors } from "./ui";

type Item = { key: string; icon: string; label: string };

const styles = StyleSheet.create({
  surround: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 10,
    paddingTop: 9,
    paddingBottom: 10,
  },
  track: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    flexDirection: "row",
    borderRadius: 23,
    padding: 4,
    backgroundColor: "rgba(74, 42, 62, 0.54)",
    borderWidth: 1,
    borderColor: "rgba(255, 236, 247, 0.45)",
    shadowColor: "#361828",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 9,
  },
  glow: {
    position: "absolute",
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 19,
    backgroundColor: "#C6358D",
    borderWidth: 1,
    borderColor: "#F6A2D4",
    shadowColor: "#F05AB5",
    shadowOpacity: 0.9,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  sheen: {
    position: "absolute",
    top: 4,
    left: 9,
    right: 9,
    height: 1,
    backgroundColor: "#FFE2F3",
    opacity: 0.75,
  },
  item: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    borderRadius: 19,
    zIndex: 1,
  },
  label: {
    color: "#FFF4F8",
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  selectedLabel: { color: colors.white, fontWeight: "800" },
});

export default function BottomNav({
  items,
  selected,
  onSelect,
}: {
  items: Item[];
  selected: string;
  onSelect: (key: string) => void;
}) {
  const { reduce } = useAppearance();
  const [width, setWidth] = useState(0);
  const position = useRef(new Animated.Value(0)).current;
  const index = Math.max(
    0,
    items.findIndex((item) => item.key === selected),
  );
  const cell = width > 0 ? (width - 8) / items.length : 0;

  useEffect(() => {
    if (!cell) return;
    const destination = index * cell;
    if (reduce) {
      position.setValue(destination);
      return;
    }
    Animated.spring(position, {
      toValue: destination,
      damping: 18,
      stiffness: 190,
      mass: 0.8,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [cell, index, position, reduce]);

  return (
    <View pointerEvents="box-none" style={styles.surround}>
      <View
        accessibilityRole="tablist"
        style={[
          styles.track,
          Platform.OS === "web" &&
            ({
              backdropFilter: "blur(18px) saturate(1.3)",
              WebkitBackdropFilter: "blur(18px) saturate(1.3)",
            } as any),
        ]}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {cell > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glow,
              { width: cell, transform: [{ translateX: position }] },
            ]}
          >
            <View style={styles.sheen} />
          </Animated.View>
        )}
        {items.map((item) => {
          const active = item.key === selected;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
              onPress={() => onSelect(item.key)}
              style={styles.item}
            >
              <Ionicons
                name={item.icon as any}
                size={20}
                color={active ? colors.white : "#FFF4F8"}
              />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.label, active && styles.selectedLabel]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
