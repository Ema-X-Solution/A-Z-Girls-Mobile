import { Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold, useFonts } from "@expo-google-fonts/cairo";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { I18nManager, View } from "react-native";

// Native mirroring off: the app sets its own layout direction below.
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { IntroSplash } from "../components/IntroSplash";
import { CartProvider } from "../lib/cart";
import { LangProvider, useLang } from "../lib/lang";
import { ThemeProvider, useTheme } from "../lib/theme";

function Shell() {
  const { colors, theme } = useTheme();
  const { rtl } = useLang();
  const [intro, setIntro] = useState(true);
  return (
    <View style={{ flex: 1, backgroundColor: colors.ink, direction: rtl ? "rtl" : "ltr" }}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.ink },
          animation: rtl ? "slide_from_left" : "slide_from_right",
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[slug]" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="order/[number]" />
        <Stack.Screen name="page/[slug]" />
        <Stack.Screen name="contact" />
      </Stack>
      {intro ? <IntroSplash onDone={() => setIntro(false)} /> : null}
    </View>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: "#0b0b0d" }} />;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <LangProvider>
            <CartProvider>
              <Shell />
            </CartProvider>
          </LangProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
