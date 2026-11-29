import React, { useState } from "react";
import { Pressable, Text, TextInput, View, StyleSheet } from "../core/appearance";
import Ionicons from "./AppIcons";
import { useStore } from "../core/store";
export const colors = {
  primary: "#662044",
  secondary: "#F7ECCD",
  canvas: "#FFFFFF",
  ink: "#252127",
  muted: "#625B61",
  line: "#E8E0E6",
  white: "#FFFFFF",
  accent: "#EED578",
  focus: "#963068",
};
export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 136,
    gap: 28,
    width: "100%",
    maxWidth: 1160,
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  card: {
    padding: 25,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E8E0E6",
    gap: 16,
    shadowColor: "#662044",
    shadowOpacity: 0.035,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  title: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: "800",
    color: colors.primary,
    letterSpacing: -0.8,
  },
  h2: {
    fontSize: 22,
    lineHeight: 29,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -0.5,
  },
  body: { fontSize: 16, lineHeight: 24, color: colors.muted },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    letterSpacing: 0.2,
  },
  input: {
    backgroundColor: "#FFFEFD",
    borderWidth: 1,
    borderColor: "#C9B9C3",
    borderRadius: 12,
    padding: 14,
    color: colors.ink,
    fontSize: 16,
    minHeight: 48,
  },
  button: {
    backgroundColor: "#C6358D",
    borderRadius: 15,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: "#98256B",
    flexDirection: "row",
    gap: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "800",
    letterSpacing: 0.4,
    flexShrink: 1,
    textAlign: "center",
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#DCCBD5",
    backgroundColor: "#FFFEFD",
  },
  hero: {
    backgroundColor: colors.primary,
    padding: 28,
    borderRadius: 18,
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
        secondary && { backgroundColor: "#FFFFFF", borderColor: "#E8E0E6" },
        hovered &&
          !disabled && { backgroundColor: secondary ? "#FFF5FB" : "#B42C7E" },
        pressed && { transform: [{ translateY: 3 }], borderBottomWidth: 2, marginTop: 3 },
        disabled && { backgroundColor: "#EAE6E8", borderColor: "#D6CCD2" },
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
        height: 16,
        borderRadius: 10,
        backgroundColor: colors.line,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          height: 16,
          width: `${percent}%`,
          backgroundColor: "#C6358D",
          borderRadius: 10,
        }}
      />
    </View>
  );
}
