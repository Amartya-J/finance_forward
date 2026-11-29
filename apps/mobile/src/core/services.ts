import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { createClient } from "@supabase/supabase-js";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { AppState, Platform } from "react-native";
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const googleLoginEnabled =
  process.env.EXPO_PUBLIC_GOOGLE_AUTH_ENABLED === "true";
// Chunk sessions to stay below native keychain value limits, including OAuth tokens.
const secureStorage = {
  async getItem(key: string) {
    const count = Number(await SecureStore.getItemAsync(key + ".count"));
    if (!count) return null;
    const chunks = await Promise.all(
      Array.from({ length: count }, (_, i) =>
        SecureStore.getItemAsync(key + "." + i),
      ),
    );
    return chunks.some((c) => c === null) ? null : chunks.join("");
  },
  async setItem(key: string, value: string) {
    await secureStorage.removeItem(key);
    const chunks = value.match(/[\s\S]{1,500}/g) || [];
    for (let i = 0; i < chunks.length; i++)
      await SecureStore.setItemAsync(key + "." + i, chunks[i]);
    await SecureStore.setItemAsync(key + ".count", String(chunks.length));
  },
  async removeItem(key: string) {
    const count = Number(await SecureStore.getItemAsync(key + ".count"));
    for (let i = 0; i < count; i++)
      await SecureStore.deleteItemAsync(key + "." + i);
    await SecureStore.deleteItemAsync(key + ".count");
  },
};
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          storage: Platform.OS === "web" ? AsyncStorage : secureStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          flowType: "pkce",
        },
      })
    : null;
if (Platform.OS !== "web" && supabase) {
  if (AppState.currentState === "active") supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
  AppState.addEventListener("change", (state) => {
    if (state === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
WebBrowser.maybeCompleteAuthSession();
export async function googleLogin() {
  if (!supabase) throw new Error("Supabase is not configured.");
  const redirectTo = Linking.createURL("auth/callback");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type === "success") {
    const code = new URL(result.url).searchParams.get("code");
    if (!code) throw new Error("OAuth did not return an authorization code.");
    const r = await supabase.auth.exchangeCodeForSession(code);
    if (r.error) throw r.error;
  }
}
export async function enableNotifications(userId?: string) {
  if (Platform.OS === "web")
    throw new Error(
      "Notifications require iOS or Android / Requiere iOS o Android.",
    );
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync("default", {
      name: "Finance Forward",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  const p = await Notifications.requestPermissionsAsync();
  if (p.status !== "granted")
    throw new Error(
      "Notification permission not granted / Permiso no concedido.",
    );
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (supabase && userId) {
    if (!projectId)
      throw new Error("Set EXPO_PUBLIC_EAS_PROJECT_ID before enabling push.");
    const token = (await Notifications.getExpoPushTokenAsync({ projectId }))
      .data;
    const { error } = await supabase
      .from("profiles")
      .update({ push_token: token })
      .eq("id", userId);
    if (error) throw error;
  }
}
export async function remind(id: string, name: string, date: string) {
  if (Platform.OS === "web") return;
  if ((await Notifications.getPermissionsAsync()).status !== "granted") return;
  const when = new Date(date + "T09:00:00");
  if (when <= new Date()) return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: "Finance Forward", body: name },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: when,
    },
  });
}
export async function openUrl(url: string) {
  if (!/^https:\/\//.test(url) && !/^tel:[+\d]+$/.test(url))
    throw new Error("This link is unavailable / Enlace no disponible.");
  await Linking.openURL(url);
}

export async function disableNotifications() {
  if (Platform.OS !== "web")
    await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function cancelReminder(id: string) {
  if (Platform.OS !== "web")
    await Notifications.cancelScheduledNotificationAsync(id);
}
