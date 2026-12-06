import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { BrandHeader } from "../../components/Header";
import { Body, GoldRule, Label, Panel, Screen, Title } from "../../components/ui";
import { getStore, type StoreInfo } from "../../lib/api";
import { legalLinks } from "../../lib/legal";
import { useLang } from "../../lib/lang";
import { socialLabel } from "../../lib/social";
import { useTheme } from "../../lib/theme";

export default function MoreScreen() {
  const { colors, theme, toggle } = useTheme();
  const { t, lang, setLang, row, text } = useLang();
  const router = useRouter();
  const [store, setStore] = useState<StoreInfo | null>(null);

  useEffect(() => {
    getStore().then(setStore).catch(() => setStore(null));
  }, []);

  const social = (store?.socialLinks ?? []).filter((link) => link.url.trim());

  return (
    <Screen>
      <BrandHeader />
      <Title>{t("more.title")}</Title>

      <Panel style={{ marginTop: 14, gap: 4 }}>
        <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 13, textAlign: text }}>{t("more.appearance")}</Text>
        <GoldRule width={40} />
        <View style={{ flexDirection: row, alignItems: "center", justifyContent: "space-between", paddingVertical: 10 }}>
          <View style={{ flexDirection: row, alignItems: "center", gap: 8 }}>
            <Ionicons name={theme === "dark" ? "moon-outline" : "sunny-outline"} size={17} color={colors.gold} />
            <Text style={{ color: colors.cream, fontSize: 13 }}>{t("more.darkMode")}</Text>
          </View>
          <Switch
            value={theme === "dark"}
            onValueChange={toggle}
            trackColor={{ false: colors.line, true: colors.gold }}
            thumbColor={theme === "dark" ? colors.ink : colors.surface}
          />
        </View>
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <View style={{ flexDirection: row, alignItems: "center", justifyContent: "space-between", paddingVertical: 10 }}>
          <View style={{ flexDirection: row, alignItems: "center", gap: 8 }}>
            <Ionicons name="language-outline" size={17} color={colors.gold} />
            <Text style={{ color: colors.cream, fontSize: 13 }}>{t("more.language")}</Text>
          </View>
          <View style={{ flexDirection: row, gap: 6 }}>
            {(["ar", "en"] as const).map((option) => (
              <Pressable
                key={option}
                onPress={() => setLang(option)}
                style={{
                  borderColor: lang === option ? colors.gold : colors.line,
                  backgroundColor: lang === option ? colors.gold : "transparent",
                  borderWidth: StyleSheet.hairlineWidth * 2,
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                }}
              >
                <Text style={{ color: lang === option ? colors.ink : colors.muted, fontSize: 11, fontFamily: "Cairo_600SemiBold" }}>
                  {option === "ar" ? "العربية" : "English"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Panel>

      <Panel style={{ marginTop: 12, gap: 2 }}>
        <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 13, textAlign: text }}>{t("more.support")}</Text>
        <GoldRule width={40} />
        <Row label={t("nav.contact")} onPress={() => router.push("/contact")} icon="chatbubble-ellipses-outline" />
        <Row label={t("nav.track")} onPress={() => router.push("/track")} icon="cube-outline" />
      </Panel>

      <Panel style={{ marginTop: 12, gap: 2 }}>
        <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 13, textAlign: text }}>{t("more.links")}</Text>
        <GoldRule width={40} />
        {legalLinks
          .filter((link) => link.slug !== "contact")
          .map((link) => (
            <Row
              key={link.slug}
              label={lang === "ar" ? link.ar : link.en}
              icon={link.slug === "faq" ? "help-circle-outline" : "document-text-outline"}
              onPress={() => router.push({ pathname: "/page/[slug]", params: { slug: link.slug } })}
            />
          ))}
      </Panel>

      {social.length > 0 ? (
        <Panel style={{ marginTop: 12, gap: 10 }}>
          <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 13, textAlign: text }}>{t("more.follow")}</Text>
          <View style={{ flexDirection: row, flexWrap: "wrap", gap: 8 }}>
            {social.map((link) => (
              <Pressable
                key={`${link.kind}-${link.url}`}
                onPress={() => Linking.openURL(link.url)}
                style={{ borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Ionicons name="link-outline" size={13} color={colors.gold} />
                <Text style={{ color: colors.cream, fontSize: 12 }}>{socialLabel(link, lang)}</Text>
              </Pressable>
            ))}
          </View>
        </Panel>
      ) : null}

      <Panel style={{ marginTop: 12, gap: 8 }}>
        <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 13, textAlign: text }}>{t("more.about")}</Text>
        <GoldRule width={40} />
        <Body size={12}>{t("more.aboutBody")}</Body>
        <Label>
          {t("more.version")} {Constants.expoConfig?.version ?? "1.0.0"}
        </Label>
      </Panel>

      <View style={{ alignItems: "center", marginTop: 18, gap: 4 }}>
        <Text style={{ color: colors.muted, fontSize: 10 }}>A&Z Girls Fashion</Text>
        <Text style={{ color: colors.muted, fontSize: 10 }}>
          © {new Date().getFullYear()} {t("footer.rights")}
        </Text>
      </View>
    </Screen>
  );
}

function Row({ label, onPress, icon }: { label: string; onPress: () => void; icon: keyof typeof Ionicons.glyphMap }) {
  const { colors } = useTheme();
  const { rtl, row } = useLang();
  return (
    <Pressable onPress={onPress} style={{ flexDirection: row, alignItems: "center", justifyContent: "space-between", paddingVertical: 12 }}>
      <View style={{ flexDirection: row, alignItems: "center", gap: 8 }}>
        <Ionicons name={icon} size={16} color={colors.muted} />
        <Text style={{ color: colors.cream, fontSize: 13 }}>{label}</Text>
      </View>
      <Ionicons name={rtl ? "chevron-back" : "chevron-forward"} size={15} color={colors.muted} />
    </Pressable>
  );
}
