import type { ExpoConfig } from "expo/config";
const { releaseProblems } = require("./release-config.cjs");
if (process.env.EAS_BUILD_PROFILE === "production") {
  const problems: string[] = releaseProblems(process.env);
  if (problems.length)
    throw new Error(
      `iOS release configuration is incomplete:\n${problems.join("\n")}`,
    );
}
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
    icon: "../../brand/icon-ios.png",
    bundleIdentifier: "org.financeforward.mobile",
    supportsTablet: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      CFBundleLocalizations: ["en", "es"],
    },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
    },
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
    ["expo-secure-store", { faceIDPermission: false }],
  ],
  extra: { eas: { projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID } },
  web: { bundler: "metro" },
};
export default config;
