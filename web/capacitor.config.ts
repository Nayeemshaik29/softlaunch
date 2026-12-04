import type { CapacitorConfig } from "@capacitor/cli";

// The iOS and Android apps wrap the static export of this Next.js app (npm run build:mobile → out/).
// appId: change to a reverse domain YOU own before publishing (it can never change after the first release).
// CAP_DEV=1 npm run build:mobile → the apps may call your Mac's plain-http backend (localhost:8080).
// Never ship a build made with CAP_DEV=1.
const dev = process.env.CAP_DEV === "1";

const config: CapacitorConfig = {
  appId: "com.softlaunch.app", // [FILL IN] e.g. com.yourdomain.softlaunch
  appName: "SoftLaunch",
  webDir: ".next-mobile", // the static export (next.config distDir for BUILD_TARGET=mobile)
  backgroundColor: "#0b0b0c",
  ios: { contentInset: "never", scheme: "capacitor" },          // pages run at capacitor://localhost
  android: { allowMixedContent: dev },                          // pages run at https://localhost
  ...(dev ? { server: { cleartext: true } } : {}),
  plugins: {
    SplashScreen: { launchAutoHide: true, launchShowDuration: 3000, backgroundColor: "#0b0b0c", showSpinner: false }, // the app hides it as soon as it is ready; 3 s is a safety net so nobody is ever stuck on it
    PrivacyScreen: { enable: false },   // switched on per screen (chat, match moment)
  },
};

export default config;
