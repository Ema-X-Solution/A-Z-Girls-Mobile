import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { money, type Card } from "../lib/api";
import { useCart } from "../lib/cart";
import { useLang } from "../lib/lang";
import { useTheme } from "../lib/theme";
import { ProductMedia } from "./ProductMedia";

// One card in the home rows and the product grid. Quick add puts the item in the
// cart without opening its page: a product with sizes or colours opens a small
// picker first, a product without them goes straight in — same as the website.
export function ProductCard({ product }: { product: Card }) {
  const { t, row, text } = useLang();
  const { colors } = useTheme();
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(false);

  const sizes = useMemo(() => [...new Set(product.variants.map((v) => v.size).filter(Boolean))], [product.variants]);
  const colorsList = useMemo(() => [...new Set(product.variants.map((v) => v.color).filter(Boolean))], [product.variants]);
  const [size, setSize] = useState(sizes[0] ?? "");
  const [color, setColor] = useState(colorsList[0] ?? "");

  const matches = product.variants.filter((v) => (!size || v.size === size) && (!color || v.color === color));
  const chosen = matches.find((v) => v.available > 0) ?? matches[0];
  const offer = !!product.compareAtPrice && product.compareAtPrice > product.price;

  function put(variantId: string) {
    add({
      variantId,
      slug: product.slug,
      title: product.title,
      size,
      color,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
    setOpen(false);
    setToast(true);
    setTimeout(() => setToast(false), 2000);
  }

  function quickAdd() {
    if (!product.inStock) return;
    if (sizes.length > 1 || colorsList.length > 1) return setOpen(true);
    if (chosen && chosen.available > 0) put(chosen.id);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 18, overflow: "hidden" }}>
      <Link href={{ pathname: "/product/[slug]", params: { slug: product.slug } }} asChild>
        <Pressable>
          <View style={{ width: "100%", aspectRatio: 3 / 4, backgroundColor: colors.media }}>
            <ProductMedia src={product.image} />
            {offer ? (
              <View style={{ position: "absolute", top: 8, end: 8, backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
                <Text style={{ color: colors.ink, fontSize: 10, fontFamily: "Cairo_700Bold" }}>{t("card.offer")}</Text>
              </View>
            ) : null}
            {!product.inStock ? (
              <View style={{ position: "absolute", left: 8, right: 8, bottom: 8, backgroundColor: "rgba(11,11,13,0.85)", borderRadius: 999, paddingVertical: 4 }}>
                <Text style={{ color: colors.muted, fontSize: 10, textAlign: "center", fontFamily: "Cairo_600SemiBold" }}>{t("card.soldOut")}</Text>
              </View>
            ) : null}
          </View>
          <View style={{ padding: 10, gap: 3 }}>
            <Text numberOfLines={2} style={{ color: colors.cream, fontSize: 13, fontFamily: "Cairo_600SemiBold", textAlign: text }}>
              {product.title}
            </Text>
            <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 10, textAlign: text }}>
              {product.category.name}
            </Text>
            <View style={{ marginTop: 4 }}>
              <Text style={{ color: colors.gold, fontSize: 13, fontFamily: "Cairo_700Bold" }}>{money(product.price)}</Text>
              {offer ? (
                <Text style={{ color: colors.muted, fontSize: 10, textDecorationLine: "line-through" }}>{money(product.compareAtPrice as number)}</Text>
              ) : null}
            </View>
          </View>
        </Pressable>
      </Link>

      <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
        <Pressable
          onPress={quickAdd}
          disabled={!product.inStock}
          style={({ pressed }) => ({
            borderColor: product.inStock ? colors.gold : colors.line,
            borderWidth: StyleSheet.hairlineWidth * 2,
            borderRadius: 999,
            paddingVertical: 8,
            opacity: pressed ? 0.8 : 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          })}
        >
          <Ionicons name="bag-add-outline" size={14} color={product.inStock ? colors.gold : colors.muted} />
          <Text style={{ color: product.inStock ? colors.gold : colors.muted, fontSize: 11, fontFamily: "Cairo_700Bold" }}>
            {product.inStock ? t("card.quickAdd") : t("card.soldOut")}
          </Text>
        </Pressable>
      </View>

      {toast ? (
        <View style={{ position: "absolute", left: 8, right: 8, bottom: 8, backgroundColor: colors.gold, borderRadius: 999, paddingVertical: 7 }}>
          <Text style={{ color: colors.ink, fontSize: 11, fontFamily: "Cairo_700Bold", textAlign: "center" }}>{t("card.added")}</Text>
        </View>
      ) : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }} onPress={() => setOpen(false)}>
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={{ backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, gap: 12, borderColor: colors.line, borderWidth: 1 }}
          >
            <Text numberOfLines={2} style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 15, textAlign: text }}>
              {product.title}
            </Text>
            {sizes.length > 1 ? (
              <View style={{ gap: 6 }}>
                <Text style={{ color: colors.muted, fontSize: 11, textAlign: text }}>{t("product.size")}</Text>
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
                        paddingHorizontal: 14,
                        paddingVertical: 6,
                      }}
                    >
                      <Text style={{ color: option === size ? colors.ink : colors.cream, fontSize: 12, fontFamily: "Cairo_600SemiBold" }}>{option}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
            {colorsList.length > 1 ? (
              <View style={{ gap: 6 }}>
                <Text style={{ color: colors.muted, fontSize: 11, textAlign: text }}>{t("product.color")}</Text>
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
                        paddingHorizontal: 14,
                        paddingVertical: 6,
                      }}
                    >
                      <Text style={{ color: option === color ? colors.ink : colors.cream, fontSize: 12, fontFamily: "Cairo_600SemiBold" }}>{option}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
            <View style={{ flexDirection: row, gap: 10, marginTop: 4 }}>
              <Pressable
                onPress={() => chosen && put(chosen.id)}
                disabled={!chosen || chosen.available <= 0}
                style={{ flex: 1, backgroundColor: chosen && chosen.available > 0 ? colors.gold : colors.line, borderRadius: 999, paddingVertical: 12, alignItems: "center" }}
              >
                <Text style={{ color: colors.ink, fontFamily: "Cairo_700Bold", fontSize: 13 }}>{t("card.quickConfirm")}</Text>
              </Pressable>
              <Pressable
                onPress={() => setOpen(false)}
                style={{ borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 18 }}
              >
                <Text style={{ color: colors.muted, fontFamily: "Cairo_600SemiBold", fontSize: 13 }}>{t("card.quickCancel")}</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
