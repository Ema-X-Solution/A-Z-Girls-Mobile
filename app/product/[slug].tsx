import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Dimensions, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BackBar } from "../../components/Header";
import { ProductMedia } from "../../components/ProductMedia";
import { Body, GhostButton, GoldRule, Label, Panel, PrimaryButton, Screen, Spinner } from "../../components/ui";
import { ApiError, getProduct, money, type Product } from "../../lib/api";
import { useCart } from "../../lib/cart";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

export default function ProductScreen() {
  const { colors } = useTheme();
  const { t, row, text } = useLang();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [added, setAdded] = useState(false);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);

  const width = Dimensions.get("window").width - 32;

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getProduct(String(slug))
      .then((data) => {
        setProduct(data);
        const firstSize = [...new Set(data.variants.map((v) => v.size).filter(Boolean))][0] ?? "";
        const firstColor = [...new Set(data.variants.map((v) => v.color).filter(Boolean))][0] ?? "";
        setSize(firstSize);
        setColor(firstColor);
      })
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : t("product.missing")))
      .finally(() => setLoading(false));
  }, [slug, t]);

  const sizes = useMemo(() => [...new Set((product?.variants ?? []).map((v) => v.size).filter(Boolean))], [product]);
  const colorsList = useMemo(() => [...new Set((product?.variants ?? []).map((v) => v.color).filter(Boolean))], [product]);
  const matches = (product?.variants ?? []).filter((v) => (!size || v.size === size) && (!color || v.color === color));
  const chosen = matches.find((v) => v.available > 0) ?? matches[0];
  const soldOut = !chosen || chosen.available <= 0;
  const pictures = product?.images ?? [];
  const offer = !!product?.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <Screen padded={false}>
      <BackBar title={product?.title ?? ""} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {loading ? <Spinner /> : null}
        {error && !loading ? (
          <Panel style={{ gap: 10, alignItems: "center" }}>
            <Body>{error}</Body>
            <GhostButton label={t("product.back")} onPress={() => router.replace("/")} />
          </Panel>
        ) : null}

        {product ? (
          <>
            <Label>{product.category.name}</Label>

            <View style={{ marginTop: 8, borderRadius: 22, overflow: "hidden", backgroundColor: colors.media }}>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
              >
                {(pictures.length ? pictures : [{ url: "", color: "" }]).map((picture, position) => (
                  <Pressable key={`${picture.url}-${position}`} onPress={() => picture.url && setZoom(true)} style={{ width, aspectRatio: 3 / 4 }}>
                    <ProductMedia src={picture.url || null} />
                  </Pressable>
                ))}
              </ScrollView>
              {pictures.length > 1 ? (
                <View style={{ position: "absolute", bottom: 10, left: 0, right: 0, flexDirection: "row", justifyContent: "center", gap: 5 }}>
                  {pictures.map((picture, position) => (
                    <View
                      key={picture.url}
                      style={{ width: 6, height: 6, borderRadius: 999, backgroundColor: position === index ? colors.gold : "rgba(244,240,230,0.4)" }}
                    />
                  ))}
                </View>
              ) : null}
            </View>
            {pictures.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 8 }}>
                {pictures.map((picture, position) => (
                  <Pressable
                    key={picture.url}
                    onPress={() => setIndex(position)}
                    style={{ width: 52, height: 66, borderRadius: 10, overflow: "hidden", borderWidth: StyleSheet.hairlineWidth * 3, borderColor: position === index ? colors.gold : colors.line }}
                  >
                    <ProductMedia src={picture.url} />
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}

            <Text style={{ color: colors.cream, fontSize: 20, fontFamily: "Cairo_700Bold", marginTop: 14, textAlign: text }}>{product.title}</Text>
            <View style={{ flexDirection: row, alignItems: "baseline", gap: 10, marginTop: 4, flexWrap: "wrap" }}>
              <Text style={{ color: colors.gold, fontSize: 18, fontFamily: "Cairo_700Bold" }}>{money(product.price)}</Text>
              {offer ? (
                <Text style={{ color: colors.muted, fontSize: 11, textDecorationLine: "line-through" }}>{money(product.compareAtPrice as number)}</Text>
              ) : null}
            </View>

            {sizes.length > 0 ? (
              <View style={{ marginTop: 16, gap: 8 }}>
                <Label>{t("product.size")}</Label>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {sizes.map((option) => (
                    <Pressable
                      key={option}
                      onPress={() => setSize(option)}
                      style={{
                        borderColor: option === size ? colors.gold : colors.line,
                        backgroundColor: option === size ? colors.gold : "transparent",
                        borderWidth: StyleSheet.hairlineWidth * 2,
                        borderRadius: 999,
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                      }}
                    >
                      <Text style={{ color: option === size ? colors.ink : colors.cream, fontSize: 12, fontFamily: "Cairo_600SemiBold" }}>{option}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {colorsList.length > 0 ? (
              <View style={{ marginTop: 14, gap: 8 }}>
                <Label>{t("product.color")}</Label>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {colorsList.map((option) => (
                    <Pressable
                      key={option}
                      onPress={() => setColor(option)}
                      style={{
                        borderColor: option === color ? colors.gold : colors.line,
                        backgroundColor: option === color ? colors.gold : "transparent",
                        borderWidth: StyleSheet.hairlineWidth * 2,
                        borderRadius: 999,
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                      }}
                    >
                      <Text style={{ color: option === color ? colors.ink : colors.cream, fontSize: 12, fontFamily: "Cairo_600SemiBold" }}>{option}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            <Text style={{ color: soldOut ? colors.danger : colors.ok, fontSize: 12, marginTop: 14, fontFamily: "Cairo_600SemiBold" }}>
              {soldOut ? t("product.outOfStock") : t("product.inStock", { count: chosen.available })}
            </Text>

            <View style={{ flexDirection: row, gap: 10, marginTop: 14 }}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  label={soldOut ? t("product.unavailable") : t("product.add")}
                  disabled={soldOut}
                  onPress={() => {
                    if (!chosen || !product) return;
                    add({
                      variantId: chosen.id,
                      slug: product.slug,
                      title: product.title,
                      size: chosen.size,
                      color: chosen.color,
                      price: chosen.price,
                      image: pictures[0]?.url ?? null,
                      quantity: 1,
                    });
                    setAdded(true);
                  }}
                />
              </View>
              <GhostButton label={t("nav.cart")} onPress={() => router.push("/cart")} />
            </View>

            {added ? (
              <Pressable onPress={() => router.push("/checkout")} style={{ marginTop: 10 }}>
                <Text style={{ color: colors.ok, fontSize: 12, fontFamily: "Cairo_600SemiBold", textDecorationLine: "underline" }}>
                  {t("product.added")} {t("product.finish")}
                </Text>
              </Pressable>
            ) : null}

            {product.description ? (
              <View style={{ marginTop: 18, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth * 2, paddingTop: 14, gap: 6 }}>
                <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 13, textAlign: text }}>{t("product.details")}</Text>
                <GoldRule width={40} />
                <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 22, textAlign: text }}>{product.description}</Text>
              </View>
            ) : null}

            <Panel style={{ marginTop: 16 }}>
              <Body size={11}>{t("product.shippingNote")}</Body>
            </Panel>
          </>
        ) : null}
      </View>

      <Modal visible={zoom} transparent animationType="fade" onRequestClose={() => setZoom(false)}>
        <Pressable onPress={() => setZoom(false)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.94)", alignItems: "center", justifyContent: "center" }}>
          <Image source={{ uri: pictures[index]?.url }} style={{ width: "100%", height: "80%" }} contentFit="contain" />
          <View style={{ position: "absolute", top: 52, end: 20 }}>
            <Ionicons name="close" size={26} color="#f4f0e6" />
          </View>
          <Text style={{ color: "#9a968c", fontSize: 11, marginTop: 10 }}>{t("product.zoom")}</Text>
        </Pressable>
      </Modal>
    </Screen>
  );
}
