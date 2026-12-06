import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { BackBar } from "../components/Header";
import { Body, GoldRule, Label, Panel, Screen, Title } from "../components/ui";
import { getStore, type StoreInfo } from "../lib/api";
import { contactCopy } from "../lib/legal";
import { useLang } from "../lib/lang";
import { socialLabel } from "../lib/social";
import { useTheme } from "../lib/theme";

// Egypt numbers are stored locally (01xxxxxxxxx); wa.me wants the country code.
function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("20")) return digits;
  if (digits.startsWith("0")) return `20${digits.slice(1)}`;
  return digits;
}

export default function ContactScreen() {
  const { colors } = useTheme();
  const { t, lang, row, text } = useLang();
  const router = useRouter();
  const [store, setStore] = useState<StoreInfo | null>(null);
  const copy = contactCopy[lang];

  useEffect(() => {
    getStore().then(setStore).catch(() => setStore(null));
  }, []);

  const phone = store?.supportPhone ?? "";
  const email = store?.supportEmail ?? "";
  const wa = waNumber(phone);
  const social = (store?.socialLinks ?? []).filter((link) => link.url.trim());

  return (
    <Screen padded={false}>
      <BackBar title={copy.title} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 24, gap: 14 }}>
        <View style={{ gap: 6 }}>
          <Title>{copy.title}</Title>
          <Body size={13}>{copy.intro}</Body>
          <GoldRule width={72} />
        </View>

        {phone || email ? (
          <View style={{ gap: 10 }}>
            {wa ? (
              <Row primary label={copy.whatsapp} value={phone} icon="logo-whatsapp" onPress={() => Linking.openURL(`https://wa.me/${wa}`)} />
            ) : null}
            {phone ? <Row label={copy.call} value={phone} icon="call-outline" onPress={() => Linking.openURL(`tel:${phone}`)} /> : null}
            {email ? <Row label={copy.email} value={email} icon="mail-outline" onPress={() => Linking.openURL(`mailto:${email}`)} /> : null}
          </View>
        ) : (
          <Panel>
            <Body size={12}>{copy.missing}</Body>
          </Panel>
        )}

        {social.length > 0 ? (
          <Panel style={{ gap: 10 }}>
            <Label>{t("more.follow")}</Label>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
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

        <Panel>
          <Body size={12}>{copy.hours}</Body>
        </Panel>

        <View style={{ flexDirection: row, justifyContent: "center", gap: 18 }}>
          <Pressable onPress={() => router.push({ pathname: "/page/[slug]", params: { slug: "faq" } })}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{copy.faqLink}</Text>
          </Pressable>
          <Text style={{ color: colors.line }}>·</Text>
          <Pressable onPress={() => router.push("/track")}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{copy.trackLink}</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

function Row({
  label,
  value,
  icon,
  onPress,
  primary,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  primary?: boolean;
}) {
  const { colors } = useTheme();
  const { row, text } = useLang();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: row,
        alignItems: "center",
        gap: 14,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: primary ? colors.gold : colors.surface,
        borderColor: primary ? colors.gold : colors.line,
        borderWidth: StyleSheet.hairlineWidth * 2,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: primary ? "rgba(11,11,13,0.15)" : "rgba(195,160,75,0.12)",
        }}
      >
        <Ionicons name={icon} size={20} color={primary ? colors.ink : colors.gold} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: primary ? "rgba(11,11,13,0.7)" : colors.muted, fontSize: 11, textAlign: text }}>{label}</Text>
        <Text style={{ color: primary ? colors.ink : colors.cream, fontSize: 15, fontFamily: "Cairo_700Bold", textAlign: text }}>{value}</Text>
      </View>
      <Ionicons name="chevron-back" size={16} color={primary ? colors.ink : colors.muted} />
    </Pressable>
  );
}
