import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  forwardRef,
} from "react";
import {
  Text as NativeText,
  TextInput as NativeInput,
  View as NativeView,
  Pressable as NativePressable,
  StyleSheet,
  AccessibilityInfo,
  useColorScheme,
  Platform,
} from "react-native";
import type {
  TextProps,
  TextInputProps,
  ViewProps,
  PressableProps,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView as Safe } from "react-native-safe-area-context";
export {
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  useWindowDimensions,
  KeyboardAvoidingView,
  Image,
  Modal,
} from "react-native";
type Pref = {
  theme: "plum" | "ocean" | "forest" | "night" | "system";
  size: "standard" | "large" | "largest";
  spacing: boolean;
  contrast: boolean;
  motion: boolean;
};
export const defaults: Pref = {
  theme: "night",
  size: "standard",
  spacing: false,
  contrast: false,
  motion: false,
};
const key = "finance-forward-appearance-v1";
const C = createContext({
  prefs: defaults,
  change: (_p: Partial<Pref>) => {},
  ready: false,
  dark: false,
  reduce: false,
});
export const useAppearance = () => useContext(C);
export function AppearanceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prefs, set] = useState<Pref>(defaults),
    [ready, setReady] = useState(false),
    [osMotion, setOSMotion] = useState(false);
  const os = useColorScheme();
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (raw && active) {
          const p = JSON.parse(raw);
          set({
            theme: ["plum", "forest", "ocean", "night", "system"].includes(
              p.theme,
            )
              ? p.theme
              : defaults.theme,
            size: ["standard", "large", "largest"].includes(p.size)
              ? p.size
              : "standard",
            spacing: p.spacing === true,
            contrast: p.contrast === true,
            motion: p.motion === true,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReady(true);
      });
    AccessibilityInfo.isReduceMotionEnabled()
      .then((x) => {
        if (active) setOSMotion(x);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setOSMotion,
    );
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(key, JSON.stringify(prefs)).catch(() => {});
  }, [prefs, ready]);
  return (
    <C.Provider
      value={{
        prefs,
        ready,
        change: (p) => set((old) => ({ ...old, ...p })),
        dark:
          prefs.theme === "night" ||
          (prefs.theme === "system" && os === "dark"),
        reduce: prefs.motion || osMotion,
      }}
    >
      <Surface.Provider value={prefs.theme === "night" || (prefs.theme === "system" && os === "dark") ? "#19141e" : "#ffffff"}>
        {children}
      </Surface.Provider>
    </C.Provider>
  );
}
type Config = ReturnType<typeof useAppearance>;
const Surface = createContext("#ffffff");
function rgbOf(value: unknown): number[] | null {
  if (typeof value !== "string") return null;
  const hex = value.toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(hex))
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const rgba = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(hex);
  return rgba ? rgba.slice(1, 4).map(Number) : null;
}
function surfaceOf(raw: any, c: Config, parent: string): string {
  const background = StyleSheet.flatten(raw)?.backgroundColor;
  if (!background) return parent;
  const mapped = String(color(background, c));
  const foreground = rgbOf(mapped);
  if (!foreground) return parent;
  const alpha = /^rgba\([^)]*,\s*([.\d]+)\)$/.exec(mapped);
  if (!alpha) return mapped;
  const behind = rgbOf(parent) || [255, 255, 255];
  const amount = Math.max(0, Math.min(1, Number(alpha[1])));
  return "#" + foreground.map((channel, i) =>
    Math.round(channel * amount + behind[i] * (1 - amount)).toString(16).padStart(2, "0")
  ).join("");
}
function color(value: unknown, c: Config): unknown {
  if (typeof value !== "string") return value;
  let hex = value.toLowerCase();
  if (hex === "white") hex = "#ffffff";
  if (hex === "black") hex = "#000000";
  if (/^#[0-9a-f]{3}$/.test(hex))
    hex =
      "#" +
      hex
        .slice(1)
        .split("")
        .map((v) => v + v)
        .join("");
  const rgba = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([.\d]+)\)$/.exec(hex);
  if (c.dark && rgba) {
    const mapped = String(
      color(
        "#" +
          rgba
            .slice(1, 4)
            .map((n) => Number(n).toString(16).padStart(2, "0"))
            .join(""),
        c,
      ),
    );
    return (
      "rgba(" +
      [1, 3, 5].map((i) => parseInt(mapped.slice(i, i + 2), 16)).join(",") +
      "," +
      rgba[4] +
      ")"
    );
  }
  if (!/^#[0-9a-f]{6}$/.test(hex)) return value;
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [r, g, b] = rgb;
  if (!c.dark && (c.prefs.theme === "forest" || c.prefs.theme === "ocean")) {
    if (r > g * 1.12 && b > g * 1.04 && r >= b)
      return r + g + b > 530
        ? c.prefs.theme === "forest"
          ? "#dceee4"
          : "#e3edf8"
        : c.prefs.theme === "forest"
          ? "#164f40"
          : "#174e78";
    if (hex === "#f7eccd" || hex === "#eed578")
      return c.prefs.theme === "forest" ? "#bfe5c8" : "#c4e5fa";
  }
  if (!c.dark) return value;
  const night: Record<string, string> = {
    "#ffffff": "#19141e", "#252127": "#f4eef6", "#eee8ee": "#403543", "#e8e0e6": "#403543", "#e8dee5": "#403543", "#e5dce3": "#403543",
    "#fce9f5": "#382132", "#fbe8f4": "#382132", "#f4d2e8": "#59304a", "#ecc3de": "#75405f", "#c6358d": "#c6358d", "#98256b": "#98256b", "#c9a34d": "#c9a34d", "#eed578": "#eed578",
    "#887b84": "#c2b3bf", "#948491": "#ad9da9", "#776a74": "#e3d6e0", "#93868f": "#b4a6b1", "#8d7e88": "#b4a6b1", "#eae5e9": "#39303d", "#d4cbd2": "#2b2330",
  };
  if (night[hex]) return night[hex];
  // Mirror lightness while retaining hue, so light ink on dark panels remains paired.
  const shift = 255 - Math.max(...rgb) - Math.min(...rgb);
  return (
    "#" +
    rgb
      .map((n) =>
        Math.max(0, Math.min(255, Math.round((n + shift) * 0.88 + 12)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function style(raw: any, c: Config, text = false, parentSurface = "#ffffff"): any {
  const base = StyleSheet.flatten(raw) || {},
    out: any = {};
  if (text) {
    const k = { standard: 1, large: 1.18, largest: 1.36 }[c.prefs.size],
      sz = base.fontSize ?? 14;
    if (k !== 1) out.fontSize = Math.round(sz * k);
    if (k !== 1 || c.prefs.spacing)
      out.lineHeight = Math.ceil(
        Math.max(
          base.lineHeight ?? sz * 1.25,
          sz * (c.prefs.spacing ? 1.65 : 1.18),
        ) * k,
      );
    if (c.prefs.spacing)
      out.letterSpacing = Math.max(base.letterSpacing ?? 0, 0.4);
    if (!base.color && c.dark) out.color = "#ededed";
    if (!base.fontFamily && Platform.OS === "web") out.fontFamily = 'ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif';
  }
  for (const prop of Object.keys(base))
    if (prop === "color" || prop.endsWith("Color")) {
      let next = color(base[prop], c);
      if (text && c.dark && prop === "color") {
        const foreground = rgbOf(base[prop]);
        const background = rgbOf(surfaceOf(raw, c, parentSurface));
        if (foreground && background && Math.min(...foreground) > 210 && background[0] * 0.299 + background[1] * 0.587 + background[2] * 0.114 < 155) next = "#f4eef6";
      }
      if (next !== base[prop]) out[prop] = next;
    }
  if (text && c.prefs.contrast) {
    const background = rgbOf(surfaceOf(raw, c, parentSurface)) || rgbOf(parentSurface);
    if (background) {
      const brightness = background[0] * 0.299 + background[1] * 0.587 + background[2] * 0.114;
      out.color = brightness < 145 ? "#ffffff" : "#171018";
    }
  }
  return [raw, out];
}
export const Text = forwardRef<NativeText, TextProps>((p, ref) => {
  const c = useAppearance();
  const surface = useContext(Surface);
  return <NativeText {...p} ref={ref} style={style(p.style, c, true, surface)} />;
});
export const TextInput = forwardRef<NativeInput, TextInputProps>((p, ref) => {
  const c = useAppearance();
  const surface = useContext(Surface);
  return (
    <NativeInput
      {...p}
      ref={ref}
      placeholderTextColor={color(p.placeholderTextColor, c) as any}
      style={style(p.style, c, true, surface)}
    />
  );
});
export type View = NativeView;
export const View = forwardRef<NativeView, ViewProps>((p, ref) => {
  const c = useAppearance();
  const surface = useContext(Surface);
  return <Surface.Provider value={surfaceOf(p.style, c, surface)}><NativeView {...p} ref={ref} style={style(p.style, c)} /></Surface.Provider>;
});
export const Pressable = forwardRef<NativeView, PressableProps>(
  ({ style: s, ...p }, ref) => {
    const c = useAppearance();
    const surface = useContext(Surface);
    return (
      <Surface.Provider value={surfaceOf(typeof s === "function" ? s({ pressed: false }) : s, c, surface)}><NativePressable
        {...p}
        ref={ref}
        style={typeof s === "function" ? (x) => style(s(x), c) : style(s, c)}
      /></Surface.Provider>
    );
  },
);
export const SafeAreaView = (p: React.ComponentProps<typeof Safe>) => {
  const c = useAppearance();
  return <Safe {...p} style={style(p.style, c)} />;
};
export const useTint = () => {
  const c = useAppearance();
  return (v: string) => color(v, c) as string;
};
