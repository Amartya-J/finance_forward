import React, { useState } from "react";
import { Pressable, Text, TextInput, View, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useStore } from "./store";
export const colors = {
  primary: "#173F35",
  secondary: "#DDF0B8",
  canvas: "#F3F5EE",
  ink: "#203B34",
  muted: "#526257",
  line: "#D7E0D4",
  white: "#FFFFFF",
  accent: "#F3C797",
  focus: "#3D735B",
};
export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: {
    padding: 24,
    paddingBottom: 48,
    gap: 20,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  card: {
    padding: 24,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 14,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -1.2,
  },
  h2: { fontSize: 21, lineHeight: 28, fontWeight: "700", color: colors.ink },
  body: { fontSize: 16, lineHeight: 24, color: colors.muted },
  label: { fontSize: 13, fontWeight: "600", color: colors.muted },
  input: {
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: "#84998A",
    borderRadius: 12,
    padding: 14,
    color: colors.ink,
    fontSize: 16,
    minHeight: 48,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderWidth: 2,
    borderColor: "transparent",
    flexDirection: "row",
    gap: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "center",
  },
  pill: {
    paddingHorizontal: 15,
    paddingVertical: 11,
    minHeight: 48,
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "white",
  },
  nav: {
    flexDirection: "row",
    backgroundColor: colors.primary,
    paddingTop: 11,
    paddingBottom: 13,
    paddingHorizontal: 8,
  },
  hero: {
    backgroundColor: colors.primary,
    padding: 24,
    borderRadius: 24,
    gap: 18,
  },
  stat: {
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: -1,
    color: colors.white,
    fontVariant: ["tabular-nums"],
  },
});
export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}
export function Heading({ children }: { children: React.ReactNode }) {
  return (
    <Text accessibilityRole="header" style={styles.h2}>
      {children}
    </Text>
  );
}
export function Body({ children }: { children: React.ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}
export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  const [focused, setFocused] = useState(false),
    [hovered, setHovered] = useState(false);
  const icon = label.includes("←")
    ? "arrow-back"
    : label.includes("→")
      ? "arrow-forward"
      : label.includes("♡")
        ? "heart-outline"
        : label.includes("✓")
          ? "checkmark"
          : undefined;
  const text = label.replace(/[←→♡✓]/g, "").trim() || "Done";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.button,
        secondary && { backgroundColor: colors.secondary },
        hovered &&
          !disabled && { backgroundColor: secondary ? "#CAE5A6" : "#245744" },
        pressed && { opacity: 0.8 },
        disabled && { backgroundColor: "#E3E9E0" },
        focused && {
          borderColor: secondary ? colors.primary : colors.secondary,
        },
      ]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={18}
          color={disabled ? colors.muted : secondary ? colors.primary : "white"}
        />
      )}
      <Text
        style={[
          styles.buttonText,
          secondary && { color: colors.primary },
          disabled && { color: colors.muted },
        ]}
      >
        {text}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  value,
  onChange,
  numeric = false,
  secure = false,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  numeric?: boolean;
  secure?: boolean;
  multiline?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 7 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        secureTextEntry={secure}
        multiline={multiline}
        keyboardType={numeric ? "decimal-pad" : "default"}
        autoCapitalize="none"
        selectionColor={colors.focus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          multiline && { minHeight: 100, textAlignVertical: "top" },
          focused && {
            borderColor: colors.primary,
            borderWidth: 2,
            padding: 13,
          },
        ]}
      />
    </View>
  );
}
function Pill({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const [focused, setFocused] = useState(false),
    [hovered, setHovered] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[
        styles.pill,
        hovered && { backgroundColor: colors.canvas },
        selected && {
          backgroundColor: colors.secondary,
          borderColor: colors.primary,
        },
        focused && { borderColor: colors.focus },
      ]}
    >
      <Text
        style={{ color: colors.primary, fontWeight: selected ? "700" : "500" }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
const spanishLabels: Record<string, string> = {
  Budget: "Presupuesto",
  Savings: "Ahorros",
  Debt: "Deudas",
  Bills: "Facturas",
  Courses: "Cursos",
  Videos: "Videos",
  Brochures: "Guías",
  Newsletter: "Boletín",
  login: "Iniciar sesión",
  signup: "Crear cuenta",
  mom: "Participante",
  ambassador: "Embajadora",
  income: "Ingreso",
  expense: "Gasto",
  general: "General",
  budgeting: "Presupuesto",
  debt: "Deudas",
  saving: "Ahorro",
  stories: "Historias",
  snowball: "Bola de nieve",
  avalanche: "Avalancha",
  Simulate: "Emprende",
  Invest: "Invierte",
};
const englishLabels: Record<string, string> = {
  login: "Sign in",
  signup: "Create account",
  mom: "Participant",
  ambassador: "Ambassador",
  income: "Income",
  expense: "Expense",
  general: "General",
  budgeting: "Budgeting",
  debt: "Debt",
  saving: "Saving",
  stories: "Stories",
  snowball: "Snowball",
  avalanche: "Avalanche",
  Simulate: "Build a business",
  Invest: "Practice investing",
};
export function Pills({
  values,
  value,
  onChange,
}: {
  values: string[];
  value: string;
  onChange: (s: string) => void;
}) {
  const { language } = useStore();
  const labels = language === "es" ? spanishLabels : englishLabels;
  return (
    <View style={styles.row}>
      {values.map((v) => (
        <Pill
          key={v}
          label={labels[v] || v}
          selected={value === v}
          onPress={() => onChange(v)}
        />
      ))}
    </View>
  );
}
export function Progress({ value }: { value: number }) {
  const percent = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value * 100))
    : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
      style={{
        height: 9,
        borderRadius: 8,
        backgroundColor: colors.line,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          height: 9,
          width: `${percent}%`,
          backgroundColor: "#477D50",
          borderRadius: 8,
        }}
      />
    </View>
  );
}
