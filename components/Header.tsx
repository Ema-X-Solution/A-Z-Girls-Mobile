import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLang } from "../lib/lang";
import { useTheme } from "../lib/theme";

export function BrandHeader() {
  const { colors, theme, toggle } = useTheme();
  const { lang, setLang, t, row } = useLang();
  return (
    <View style={{ flexDirection: row, alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 }}>
      <View style={{ flexDirection: row, alignItems: "center", gap: 8 }}>
        <Image source={require("../assets/brand/logo.png")} style={{ width: 38, height: 38 }} contentFit="contain" />
        <View>
          <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 14 }}>A&Z Girls Fashion</Text>
          <Text style={{ color: colors.muted, fontSize: 10 }}>{t("footer.tagline")}</Text>
        </View>
      </View>
      <View style={{ flexDirection: row, alignItems: "center", gap: 8 }}>
        <Pressable
          onPress={() => setLang(lang === "ar" ? "en" : "ar")}
          accessibilityLabel={t("lang.label")}
          style={{ borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 999, paddingHorizontal: 10, height: 34, justifyContent: "center" }}
        >
          <Text style={{ color: colors.muted, fontSize: 11, fontFamily: "Cairo_600SemiBold" }}>{t("lang.switch")}</Text>
        </Pressable>
        <Pressable
          onPress={toggle}
          accessibilityLabel={theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
          style={{ borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 999, width: 34, height: 34, alignItems: "center", justifyContent: "center" }}
        >
          <Ionicons name={theme === "dark" ? "sunny-outline" : "moon-outline"} size={16} color={colors.gold} />
        </Pressable>
      </View>
    </View>
  );
}

export function BackBar({ title }: { title?: string }) {
  const { colors } = useTheme();
  const { t, rtl, row, text } = useLang();
  const router = useRouter();
  return (
    <View style={{ flexDirection: row, alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        accessibilityLabel={t("product.back")}
        style={{ width: 38, height: 38, borderRadius: 999, borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: "center", justifyContent: "center" }}
      >
        <Ionicons name={rtl ? "chevron-forward" : "chevron-back"} size={18} color={colors.cream} />
      </Pressable>
      {title ? (
        <Text numberOfLines={1} style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 15, flex: 1, textAlign: text }}>
          {title}
        </Text>
      ) : null}
    </View>
  );
}
