import React from "react";
import { View, Text, Switch, defaults, useAppearance } from "./appearance";
import { Body, Card, Heading, Pills, Button, colors } from "./ui";
export default function MorePreferences({
  es,
  language,
}: {
  es: boolean;
  language: (s: string) => void;
}) {
  const { prefs, change, ready } = useAppearance(),
    t = (a: string, b: string) => (es ? b : a);
  function group(
    label: string,
    values: string[],
    value: string,
    select: (v: string) => void,
  ) {
    return (
      <View style={{ gap: 6 }}>
        <Text style={{ color: colors.ink, fontWeight: "700" }}>{label}</Text>
        <Pills values={values} value={value} onChange={select} />
      </View>
    );
  }
  const schemes = {
    plum: t("Plum", "Ciruela"),
    ocean: t("Ocean", "Océano"),
    forest: t("Forest", "Bosque"),
    night: t("Dark", "Oscuro"),
    system: t("System", "Sistema"),
  };
  const sizes = {
    standard: t("Standard", "Estándar"),
    large: t("Large", "Grande"),
    largest: t("Extra large", "Muy grande"),
  };
  return (
    <Card>
      <Heading>
        {t("Personalize your app", "Personaliza tu aplicación")}
      </Heading>
      <Body>
        {t(
          "Choose how the app looks and reads on this device.",
          "Elige cómo se ve y se lee la aplicación en este dispositivo.",
        )}
      </Body>
      {group(
        t("App language", "Idioma de la aplicación"),
        ["English", "Español"],
        es ? "Español" : "English",
        language,
      )}
      {ready && (
        <>
          {group(
            t("Color scheme", "Colores"),
            Object.values(schemes),
            schemes[prefs.theme],
            (v) =>
              change({
                theme: (Object.keys(schemes) as (keyof typeof schemes)[]).find(
                  (k) => schemes[k] === v,
                ),
              }),
          )}
          {group(
            t("Text size", "Tamaño de texto"),
            Object.values(sizes),
            sizes[prefs.size],
            (v) =>
              change({
                size: (Object.keys(sizes) as (keyof typeof sizes)[]).find(
                  (k) => sizes[k] === v,
                ),
              }),
          )}
          {(
            [
              [
                "spacing",
                t("Roomier text spacing", "Mayor espaciado de texto"),
              ],
              [
                "contrast",
                t("Stronger text contrast", "Mayor contraste del texto"),
              ],
              ["motion", t("Reduce motion", "Reducir movimiento")],
            ] as const
          ).map(([key, label]) => (
            <View
              key={key}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                justifyContent: "space-between",
                minHeight: 44,
              }}
            >
              <Text style={{ flex: 1, color: colors.ink }}>{label}</Text>
              <Switch
                accessibilityLabel={label}
                value={prefs[key]}
                onValueChange={(v) => change({ [key]: v })}
              />
            </View>
          ))}
          <Button
            secondary
            label={t("Reset appearance", "Restablecer apariencia")}
            onPress={() => change(defaults)}
          />
        </>
      )}
    </Card>
  );
}
