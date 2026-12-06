import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BrandHeader } from "../../components/Header";
import { ProductMedia } from "../../components/ProductMedia";
import { Body, Empty, GoldRule, Label, Panel, PrimaryButton, Screen, Spinner, Title } from "../../components/ui";
import { money } from "../../lib/api";
import { useCart } from "../../lib/cart";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

export default function CartScreen() {
  const { colors } = useTheme();
  const { t, row, text } = useLang();
  const router = useRouter();
  const { items, subtotal, setQuantity, remove, ready, count } = useCart();

  return (
    <Screen>
      <BrandHeader />
      <View style={{ flexDirection: row, alignItems: "baseline", justifyContent: "space-between" }}>
        <Title>{t("cart.title")}</Title>
        {count > 0 ? <Label>{t("cart.itemsCount", { count })}</Label> : null}
      </View>

      {!ready ? <Spinner /> : null}

      {ready && items.length === 0 ? (
        <View style={{ marginTop: 16 }}>
          <Empty title={t("cart.empty")} action={<PrimaryButton label={t("cart.browse")} onPress={() => router.push("/shop")} />} />
        </View>
      ) : null}

      <View style={{ marginTop: 14, gap: 10 }}>
        {items.map((item) => (
          <View
            key={item.variantId}
            style={{
              flexDirection: row,
              gap: 12,
              backgroundColor: colors.surface,
              borderColor: colors.line,
              borderWidth: StyleSheet.hairlineWidth * 2,
              borderRadius: 18,
              padding: 10,
            }}
          >
            <View style={{ width: 74, height: 96, borderRadius: 12, overflow: "hidden", backgroundColor: colors.media }}>
              <ProductMedia src={item.image} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Link href={{ pathname: "/product/[slug]", params: { slug: item.slug } }} asChild>
                <Pressable>
                  <Text numberOfLines={2} style={{ color: colors.cream, fontFamily: "Cairo_600SemiBold", fontSize: 13, textAlign: text }}>
                    {item.title}
                  </Text>
                </Pressable>
              </Link>
              <Text style={{ color: colors.muted, fontSize: 11, textAlign: text }}>{[item.size, item.color].filter(Boolean).join(" · ")}</Text>
              <View style={{ flexDirection: row, alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                <View style={{ flexDirection: row, alignItems: "center", gap: 12, borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Pressable onPress={() => setQuantity(item.variantId, item.quantity - 1)}>
                    <Ionicons name="remove" size={14} color={colors.muted} />
                  </Pressable>
                  <Text style={{ color: colors.cream, fontSize: 12, minWidth: 16, textAlign: "center" }}>{item.quantity}</Text>
                  <Pressable onPress={() => setQuantity(item.variantId, item.quantity + 1)}>
                    <Ionicons name="add" size={14} color={colors.muted} />
                  </Pressable>
                </View>
                <Text style={{ color: colors.gold, fontFamily: "Cairo_700Bold", fontSize: 13 }}>{money(item.price * item.quantity)}</Text>
              </View>
            </View>
            <Pressable onPress={() => remove(item.variantId)} style={{ alignSelf: "flex-start", padding: 4 }}>
              <Ionicons name="trash-outline" size={16} color={colors.muted} />
            </Pressable>
          </View>
        ))}
      </View>

      {items.length > 0 ? (
        <Panel style={{ marginTop: 16, gap: 12 }}>
          <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 14, textAlign: text }}>{t("cart.summary")}</Text>
          <GoldRule width={48} />
          <View style={{ flexDirection: row, justifyContent: "space-between" }}>
            <Label>{t("cart.subtotal")}</Label>
            <Text style={{ color: colors.cream, fontSize: 13 }}>{money(subtotal)}</Text>
          </View>
          <Body size={11}>{t("cart.shippingNote")}</Body>
          <PrimaryButton label={t("cart.checkout")} onPress={() => router.push("/checkout")} />
        </Panel>
      ) : null}
    </Screen>
  );
}
