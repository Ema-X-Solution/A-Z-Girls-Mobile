import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ProductCard } from "../../components/ProductCard";
import { BrandHeader } from "../../components/Header";
import { Body, GoldRule, Label, Panel, PrimaryButton, Screen, Spinner } from "../../components/ui";
import { getProducts, getStore, type Card, type StoreInfo } from "../../lib/api";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t, row, text } = useLang();
  const router = useRouter();
  const [newest, setNewest] = useState<Card[]>([]);
  const [picks, setPicks] = useState<Card[]>([]);
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    Promise.all([getProducts("sort=newest&pageSize=8"), getProducts("sort=price_desc&pageSize=4")])
      .then(([fresh, top]) => {
        setNewest(fresh.data);
        setPicks(top.data);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
    getStore().then(setStore).catch(() => setStore(null));
  }, []);

  useEffect(load, [load]);

  return (
    <Screen>
      <BrandHeader />

      <View style={{ borderRadius: 26, borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, backgroundColor: colors.surface, padding: 20, overflow: "hidden" }}>
        <View style={{ position: "absolute", width: 180, height: 180, borderRadius: 999, backgroundColor: colors.gold, opacity: 0.08, top: -60, end: -40 }} />
        <Text style={{ color: colors.gold, fontSize: 10, letterSpacing: 3, fontFamily: "Cairo_600SemiBold" }}>{t("home.eyebrow")}</Text>
        <Text style={{ color: colors.cream, fontSize: 26, lineHeight: 38, fontFamily: "Cairo_700Bold", marginTop: 10, textAlign: text }}>
          {t("home.title")} <Text style={{ color: colors.gold }}>{t("home.titleAccent")}</Text>
        </Text>
        <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 22, marginTop: 10, fontFamily: "Cairo_400Regular", textAlign: text }}>
          {t("home.lead")}
        </Text>
        <View style={{ flexDirection: row, gap: 10, marginTop: 16 }}>
          <Pressable
            onPress={() => router.push("/shop")}
            style={{ backgroundColor: colors.gold, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20 }}
          >
            <Text style={{ color: colors.ink, fontFamily: "Cairo_700Bold", fontSize: 13 }}>{t("home.shopNew")}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/track")}
            style={{ borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20 }}
          >
            <Text style={{ color: colors.cream, fontFamily: "Cairo_600SemiBold", fontSize: 13 }}>{t("home.track")}</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: row, gap: 14, marginTop: 16, flexWrap: "wrap" }}>
          {store?.cashOnDelivery ? (
            <View style={{ flexDirection: row, alignItems: "center", gap: 5 }}>
              <Ionicons name="cash-outline" size={13} color={colors.gold} />
              <Text style={{ color: colors.muted, fontSize: 11 }}>{t("home.cod")}</Text>
            </View>
          ) : null}
          {store && store.shipping.length > 0 ? (
            <View style={{ flexDirection: row, alignItems: "center", gap: 5 }}>
              <Ionicons name="location-outline" size={13} color={colors.gold} />
              <Text style={{ color: colors.muted, fontSize: 11 }}>{t("home.governorates", { count: store.shipping.length })}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {loading ? <Spinner /> : null}

      {failed && !loading ? (
        <View style={{ marginTop: 16, gap: 10 }}>
          <Panel>
            <Body>{t("home.failed")}</Body>
          </Panel>
          <PrimaryButton label={t("common.retry")} onPress={load} />
        </View>
      ) : null}

      {!failed && newest.length > 0 ? (
        <View style={{ marginTop: 22, gap: 12 }}>
          <SectionTitle title={t("home.new")} actionLabel={t("home.all")} onPress={() => router.push("/shop")} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {newest.map((product) => (
              <View key={product.id} style={{ width: "48%" }}>
                <ProductCard product={product} />
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {!failed && picks.length > 0 ? (
        <View style={{ marginTop: 24, gap: 12 }}>
          <SectionTitle title={t("home.picks")} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {picks.map((product) => (
              <View key={product.id} style={{ width: "48%" }}>
                <ProductCard product={product} />
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {!loading && !failed && newest.length === 0 ? (
        <View style={{ marginTop: 20 }}>
          <Panel style={{ alignItems: "center", gap: 8 }}>
            <Label>{t("list.empty")}</Label>
            <GoldRule width={60} />
          </Panel>
        </View>
      ) : null}
    </Screen>
  );
}

function SectionTitle({ title, actionLabel, onPress }: { title: string; actionLabel?: string; onPress?: () => void }) {
  const { colors } = useTheme();
  const { row } = useLang();
  return (
    <View style={{ flexDirection: row, alignItems: "flex-end", justifyContent: "space-between" }}>
      <Text style={{ color: colors.cream, fontSize: 17, fontFamily: "Cairo_700Bold" }}>{title}</Text>
      {actionLabel && onPress ? (
        <Pressable onPress={onPress}>
          <Text style={{ color: colors.gold, fontSize: 12, fontFamily: "Cairo_600SemiBold" }}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
