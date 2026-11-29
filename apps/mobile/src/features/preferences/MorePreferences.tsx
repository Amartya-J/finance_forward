import React from "react";
import { Pressable, StyleSheet, Switch, Text, View, defaults, useAppearance } from "../../core/appearance";
import { Button, Pills } from "../../components/ui";

export default function MorePreferences({ es, language }: { es: boolean; language: (s: string) => void }) {
  const { prefs, change, ready } = useAppearance();
  const t = (en: string, sp: string) => es ? sp : en;
  const themes = [
    { key: "plum" as const, label: t("Plum", "Ciruela"), color: "#662044" },
    { key: "ocean" as const, label: t("Ocean", "Océano"), color: "#27788C" },
    { key: "forest" as const, label: t("Forest", "Bosque"), color: "#527447" },
    { key: "night" as const, label: t("Dark", "Oscuro"), color: "#28212B" },
    { key: "system" as const, label: t("System", "Sistema"), color: "#B8A9B0" },
  ];
  const sizes = { standard: t("Standard", "Estándar"), large: t("Large", "Grande"), largest: t("Extra large", "Muy grande") };
  const options = [
    { key: "spacing" as const, symbol: "Aa", label: t("Roomier text spacing", "Mayor espaciado de texto"), detail: t("Give paragraphs a little more breathing room.", "Da un poco más de espacio a los párrafos.") },
    { key: "contrast" as const, symbol: "◐", label: t("Stronger contrast", "Mayor contraste"), detail: t("Make text and controls stand out more.", "Destaca más el texto y los controles.") },
    { key: "motion" as const, symbol: "↝", label: t("Reduce motion", "Reducir movimiento"), detail: t("Keep transitions calm and simple.", "Mantén las transiciones suaves y simples.") },
  ];

  return <View style={st.panel}>
    <View style={st.header}>
      <View style={st.headerIcon}><Text style={st.headerGlyph}>✳</Text></View>
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={st.title}>{t("Appearance & reading", "Apariencia y lectura")}</Text>
        <Text style={st.subtitle}>{t("Changes apply as soon as you choose them.", "Los cambios se aplican al elegirlos.")}</Text>
      </View>
    </View>
    <View style={st.rule} />
    <View style={st.group}>
      <Text style={st.groupLabel}>{t("LANGUAGE", "IDIOMA")}</Text>
      <Text style={st.groupHint}>{t("Read the app in the language you prefer.", "Lee la aplicación en el idioma que prefieras.")}</Text>
      <Pills values={["English", "Español"]} value={es ? "Español" : "English"} onChange={language} />
    </View>
    {ready && <>
      <View style={st.rule} />
      <View style={st.group}>
        <Text style={st.groupLabel}>{t("COLOR THEME", "TEMA DE COLOR")}</Text>
        <Text style={st.groupHint}>{t("Choose the palette that feels best.", "Elige la paleta que más te guste.")}</Text>
        <View style={st.themeGrid}>
          {themes.map(theme => <Pressable key={theme.key} accessibilityRole="button" accessibilityLabel={theme.label} accessibilityState={{ selected: prefs.theme === theme.key }} onPress={() => change({ theme: theme.key })} style={[st.theme, prefs.theme === theme.key && st.themeSelected]}>
            <View style={[st.swatch, { backgroundColor: theme.color }]} />
            <Text style={st.themeLabel}>{theme.label}</Text>
            {prefs.theme === theme.key && <Text style={st.check}>✓</Text>}
          </Pressable>)}
        </View>
      </View>
      <View style={st.rule} />
      <View style={st.group}>
        <Text style={st.groupLabel}>{t("TEXT SIZE", "TAMAÑO DEL TEXTO")}</Text>
        <Pills values={Object.values(sizes)} value={sizes[prefs.size]} onChange={value => change({ size: (Object.keys(sizes) as (keyof typeof sizes)[]).find(key => sizes[key] === value) })} />
      </View>
      <View style={st.rule} />
      <View style={st.group}>
        <Text style={st.groupLabel}>{t("READING COMFORT", "COMODIDAD DE LECTURA")}</Text>
        {options.map((option, index) => <View key={option.key}>
          {index > 0 && <View style={st.softRule} />}
          <View style={st.toggleRow}>
            <View style={st.toggleIcon}><Text style={st.toggleGlyph}>{option.symbol}</Text></View>
            <View style={{ flex: 1, gap: 3 }}><Text style={st.toggleLabel}>{option.label}</Text><Text style={st.toggleDetail}>{option.detail}</Text></View>
            <Switch accessibilityLabel={option.label} value={prefs[option.key]} onValueChange={value => change({ [option.key]: value })} />
          </View>
        </View>)}
      </View>
      <View style={st.rule} />
      <Button secondary label={t("Reset appearance", "Restablecer apariencia")} onPress={() => change(defaults)} />
    </>}
  </View>;
}

const st = StyleSheet.create({
  panel: { backgroundColor: "#FFFCF7", borderRadius: 13, padding: 22, borderWidth: 1, borderColor: "#D7CAC5", gap: 20 },
  header: { flexDirection: "row", alignItems: "center", gap: 14 },
  headerIcon: { width: 48, height: 48, borderRadius: 13, backgroundColor: "#EED578", alignItems: "center", justifyContent: "center" },
  headerGlyph: { color: "#5B2342", fontSize: 27, fontWeight: "700" },
  title: { color: "#321C2C", fontSize: 22, fontWeight: "800", letterSpacing: -0.6 },
  subtitle: { color: "#6C5A63", fontSize: 12, lineHeight: 18, marginTop: 3 },
  rule: { height: 1, backgroundColor: "#E2D7D2" },
  softRule: { height: 1, backgroundColor: "#EEE6E1" },
  group: { gap: 9 },
  groupLabel: { color: "#8D2B62", fontSize: 11, fontWeight: "900", letterSpacing: 1.2 },
  groupHint: { color: "#6C5A63", fontSize: 13, lineHeight: 19 },
  themeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  theme: { minWidth: 95, flexGrow: 1, flexBasis: 95, minHeight: 70, borderWidth: 1, borderColor: "#DDD0CA", borderRadius: 9, padding: 10, flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "#FFFFFF" },
  themeSelected: { borderWidth: 2, borderColor: "#8D2B62", backgroundColor: "#FFF4F9" },
  swatch: { width: 19, height: 19, borderRadius: 10, borderWidth: 1, borderColor: "#FFFFFF" },
  themeLabel: { color: "#432C39", fontSize: 12, fontWeight: "700", flex: 1 },
  check: { color: "#8D2B62", fontSize: 15, fontWeight: "900" },
  toggleRow: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 11 },
  toggleIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: "#F0E8E6", alignItems: "center", justifyContent: "center" },
  toggleGlyph: { color: "#662044", fontSize: 17, fontWeight: "800" },
  toggleLabel: { color: "#332830", fontSize: 14, fontWeight: "800" },
  toggleDetail: { color: "#6D5D65", fontSize: 11, lineHeight: 16 },
});
