/* =====================================================================
   Dynamic Expo config. Everything static lives in app.json; this file
   only adds what depends on environment variables.
   ===================================================================== */

/* "123-abc.apps.googleusercontent.com" → "com.googleusercontent.apps.123-abc" */
const toIosUrlScheme = (clientId) =>
  `com.googleusercontent.apps.${clientId.replace(/\.apps\.googleusercontent\.com$/, "")}`;

module.exports = ({ config }) => {
  const plugins = [...(config.plugins ?? [])];

  // Google Sign-In: Android needs no plugin (autolinking is enough).
  // iOS needs the reversed iOS client ID registered as a URL scheme.
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (iosClientId) {
    plugins.push(["@react-native-google-signin/google-signin", { iosUrlScheme: toIosUrlScheme(iosClientId) }]);
  }

  return { ...config, plugins };
};
