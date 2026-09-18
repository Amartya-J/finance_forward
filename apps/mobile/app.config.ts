import type { ExpoConfig } from "expo/config";
const config: ExpoConfig = {
  name: "Finance Forward",
  slug: "finance-forward",
  scheme: "financeforward",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: "../../brand/icon.png",
  splash: {
    image: "../../brand/splash.png",
    resizeMode: "contain",
    backgroundColor: "#163F35",
  },
  ios: {
    bundleIdentifier: "org.financeforward.mobile",
    supportsTablet: true,
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
  },
  android: {
    package: "org.financeforward.mobile",
    adaptiveIcon: {
      foregroundImage: "../../brand/icon.png",
      backgroundColor: "#163F35",
    },
  },
  plugins: [
    "expo-localization",
    "expo-web-browser",
    "expo-notifications",
    "expo-secure-store",
  ],
  extra: { eas: { projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID } },
  web: { bundler: "metro" },
};
export default config;
