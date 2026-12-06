import { Image } from "expo-image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, Text, View } from "react-native";
import { useLang } from "../lib/lang";
import { useTheme } from "../lib/theme";

// A short branded intro on launch: the logo settles inside a gold ring, then the
// store opens underneath. Tapping anywhere skips it; it never blocks the store.
export function IntroSplash({ onDone }: { onDone: () => void }) {
  const { colors } = useTheme();
  const { t } = useLang();
  const fade = useRef(new Animated.Value(1)).current;
  const logo = useRef(new Animated.Value(0.82)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const done = useRef(false);
  const [hidden, setHidden] = useState(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setHidden(true);
      onDone();
    });
  }, [fade, onDone]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(ring, { toValue: 1, duration: 750, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(text, { toValue: 1, duration: 500, delay: 120, useNativeDriver: true }),
      Animated.spring(logo, { toValue: 1, friction: 6, tension: 55, useNativeDriver: true }),
    ]).start();
    const timer = setTimeout(finish, 1600);
    return () => clearTimeout(timer);
  }, [fade, logo, ring, text, finish]);

  if (hidden) return null;

  return (
    <Animated.View style={{ position: "absolute", inset: 0, backgroundColor: colors.ink, opacity: fade, alignItems: "center", justifyContent: "center" }}>
      <Pressable onPress={finish} style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }} accessibilityLabel={t("home.eyebrow")}>
        <View style={{ width: 168, height: 168, alignItems: "center", justifyContent: "center" }}>
          <Animated.View
            style={{
              position: "absolute",
              width: 168,
              height: 168,
              borderRadius: 999,
              borderWidth: 2,
              borderColor: colors.gold,
              opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }),
              transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1.18, 1] }) }],
            }}
          />
          <Animated.View style={{ transform: [{ scale: logo }], opacity: fade }}>
            <Image source={require("../assets/brand/logo.png")} style={{ width: 132, height: 132 }} contentFit="contain" />
          </Animated.View>
        </View>

        <Animated.View style={{ alignItems: "center", marginTop: 22, opacity: text }}>
          <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 20 }}>A&Z Girls Fashion</Text>
          <Text style={{ color: colors.gold, fontFamily: "Cairo_600SemiBold", fontSize: 10, letterSpacing: 3, marginTop: 8 }}>
            {t("home.eyebrow")}
          </Text>
          <View style={{ width: 44, height: 2, backgroundColor: colors.gold, opacity: 0.8, marginTop: 14, borderRadius: 2 }} />
          <Text style={{ color: colors.muted, fontFamily: "Cairo_400Regular", fontSize: 11, marginTop: 14 }}>{t("footer.tagline")}</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
