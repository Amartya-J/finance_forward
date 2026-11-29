import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image, Pressable, ScrollView, StyleSheet, Text, useTint, useWindowDimensions, View } from "../core/appearance";
import Ionicons from "./AppIcons";

type Item = { key: string; icon: string; label: string };
export default function TopNav({ items, selected, onSelect, secondaryItems = [], es = false }: {
  items: Item[]; selected: string; onSelect: (key: string) => void; secondaryItems?: Item[]; es?: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = width < 780;
  const [expanded, setExpanded] = useState(false);
  const tint = useTint();
  const current = [...items, ...secondaryItems].find(item => item.key === selected);
  const extraSelected = secondaryItems.some(item => item.key === selected);
  useEffect(() => { setExpanded(false); }, [selected, compact]);
  useEffect(() => {
    if (Platform.OS !== "web" || !expanded) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [expanded]);
  const navigate = (key: string) => { setExpanded(false); onSelect(key); };
  const entry = (item: Item, dropdown = false) => {
    const active = item.key === selected || (!dropdown && item.key === "Home" && ["Learn", "Dashboard"].includes(selected));
    const profile = item.key === "More" && !dropdown;
    return <Pressable
      key={item.key}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={item.label}
      onPress={() => navigate(item.key)}
      style={({ pressed }) => [st.item, dropdown && st.dropdownItem, active && st.active, profile && st.profile, pressed && st.pressed]}
    >
      {dropdown && <Ionicons name={item.icon as any} size={17} color={tint(active ? "#B9257C" : "#776A74")} />}
      <Text numberOfLines={1} style={[st.label, active && st.activeLabel, profile && st.profileLabel]}>{item.label}</Text>
    </Pressable>;
  };
  return <View pointerEvents="box-none" style={st.overlay}>
    {expanded && <Pressable accessibilityRole="button" accessibilityLabel={es ? "Cerrar menú" : "Dismiss navigation"} style={StyleSheet.absoluteFillObject} onPress={() => setExpanded(false)} />}
    <View pointerEvents="box-none" style={[st.position, { top: insets.top + 12, width: Math.min(width - 24, 720) }]}>
      <View style={st.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel={es ? "Inicio de Finance Forward" : "Finance Forward home"} onPress={() => navigate("Home")} style={st.brand}>
          <Image accessibilityLabel="Finance Forward" source={require("../../assets/finance-forward-logo.png")} resizeMode="contain" style={st.logo} />
        </Pressable>
        <View style={st.separator} />
        {compact ? <Text numberOfLines={1} style={st.current}>{current?.label || (es ? "Finance Forward" : "Finance Forward")}</Text> : <View accessibilityRole="tablist" style={st.links}>{items.map(item => entry(item))}</View>}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={compact ? (expanded ? es ? "Cerrar navegación" : "Close navigation" : es ? "Abrir navegación" : "Open navigation") : es ? "Más herramientas" : "More tools"}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(value => !value)}
          style={({ pressed }) => [st.menuToggle, extraSelected && st.active, pressed && st.pressed]}
        >
          {!compact && <Text style={[st.label, extraSelected && st.activeLabel]}>{es ? "Más" : "More"}</Text>}
          <Ionicons name={compact ? expanded ? "close" : "menu-outline" : expanded ? "chevron-up" : "chevron-down"} size={compact ? 22 : 13} color={tint("#776A74")} />
        </Pressable>
      </View>
      {expanded && <View style={[st.dropdown, { width: compact ? "100%" : 236, maxHeight: Math.max(120, height - insets.top - insets.bottom - 100) }]}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={st.dropdownContent}>
          {compact && <View accessibilityRole="tablist" style={st.dropdownGroup}>{items.map(item => entry(item, true))}</View>}
          {compact && <View style={st.dropdownRule} />}
          <View accessibilityRole="tablist" style={st.dropdownGroup}>{secondaryItems.map(item => entry(item, true))}</View>
        </ScrollView>
      </View>}
    </View>
  </View>;
}
const font = Platform.OS === "web" ? '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' : undefined;
const st = StyleSheet.create({
  overlay: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 40, elevation: 12 },
  position: { position: "absolute", alignSelf: "center", gap: 8 },
  bar: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 5, padding: 5, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E8E0E6", borderRadius: 13, shadowColor: "#252127", shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
  brand: { width: 43, minHeight: 42, alignItems: "center", justifyContent: "center" },
  logo: { width: 22, height: 29, borderRadius: 4 },
  separator: { width: 1, height: 20, backgroundColor: "#E8E0E6", marginRight: 3 },
  links: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-evenly", gap: 3 },
  item: { minHeight: 40, justifyContent: "center", alignItems: "center", paddingHorizontal: 13, borderRadius: 8 },
  label: { fontFamily: font, color: "#625B61", fontSize: 13, lineHeight: 20, fontWeight: "500" },
  active: { backgroundColor: "#FCE9F5" }, activeLabel: { color: "#B9257C", fontWeight: "600" },
  profile: { backgroundColor: "#252127", marginLeft: 2 }, profileLabel: { color: "#FFFFFF", fontWeight: "500" },
  pressed: { opacity: 0.72 },
  menuToggle: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 42, minWidth: 42, paddingHorizontal: 10, borderRadius: 8 },
  current: { flex: 1, fontFamily: font, color: "#625B61", fontSize: 14, fontWeight: "500", paddingLeft: 10 },
  dropdown: { alignSelf: "flex-end", backgroundColor: "#FFFFFF", borderRadius: 12, borderWidth: 1, borderColor: "#E8E0E6", shadowColor: "#252127", shadowOpacity: 0.1, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 10, overflow: "hidden" },
  dropdownContent: { padding: 7, gap: 5 }, dropdownGroup: { gap: 3 }, dropdownItem: { flexDirection: "row", justifyContent: "flex-start", gap: 12, minHeight: 44, paddingHorizontal: 13 }, dropdownRule: { height: 1, backgroundColor: "#E8E0E6", marginVertical: 4 },
});
