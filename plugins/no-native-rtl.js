const { withAndroidManifest } = require("expo/config-plugins");

// The app decides its own layout direction from the selected language, so the
// Android system must not mirror it as well (an Arabic phone would flip twice).
module.exports = function withNoNativeRtl(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application && cfg.modResults.manifest.application[0];
    if (app) app.$["android:supportsRtl"] = "false";
    return cfg;
  });
};
