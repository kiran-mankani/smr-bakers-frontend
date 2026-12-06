/* =====================================================================
   Dynamic Expo config. Everything static lives in app.json; this file
   only adds what depends on environment variables.
   ===================================================================== */

/* "123-abc.apps.googleusercontent.com" → "com.googleusercontent.apps.123-abc" */
const toIosUrlScheme = (clientId) =>
  `com.googleusercontent.apps.${clientId.replace(/\.apps\.googleusercontent\.com$/, "")}`;

const fs = require("fs");
const path = require("path");

/* Firebase config for Android push notifications.
   - Local builds: frontend/google-services.json (git-ignored)
   - EAS cloud builds: the GOOGLE_SERVICES_JSON file variable
     (npx eas-cli env:create --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --visibility secret)
   Left unset when neither exists so builds still work without push. */
const googleServicesFile = () => {
  if (process.env.GOOGLE_SERVICES_JSON) return process.env.GOOGLE_SERVICES_JSON;
  const local = path.join(__dirname, "google-services.json");
  return fs.existsSync(local) ? "./google-services.json" : undefined;
};

module.exports = ({ config }) => {
  const plugins = [...(config.plugins ?? [])];
  const servicesFile = googleServicesFile();
  if (servicesFile) config = { ...config, android: { ...config.android, googleServicesFile: servicesFile } };

  // Google Sign-In: Android needs no plugin (autolinking is enough).
  // iOS needs the reversed iOS client ID registered as a URL scheme.
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (iosClientId) {
    plugins.push(["@react-native-google-signin/google-signin", { iosUrlScheme: toIosUrlScheme(iosClientId) }]);
  }

  return { ...config, plugins };
};
