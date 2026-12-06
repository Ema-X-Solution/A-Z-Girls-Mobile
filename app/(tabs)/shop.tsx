import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { BrandHeader } from "../../components/Header";
import { ProductCard } from "../../components/ProductCard";
import { Chip, Label, Panel, Screen, Spinner } from "../../components/ui";
import { getCategories, getProducts, type Card, type Category } from "../../lib/api";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

type Sort = "newest" | "price_asc" | "price_desc";

export default function ShopScreen() {
  const { colors } = useTheme();
  const { t, row, inputAlign } = useLang();
  const params = useLocalSearchParams<{ category?: string }>();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Card[]>([]);
  const [category, setCategory] = useState(params.category ?? "");
  const [sort, setSort] = useState<Sort>("newest");
  const [query, setQuery] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    const search = new URLSearchParams({ sort, pageSize: "60" });
    if (category) search.set("category", category);
    if (query.trim()) search.set("q", query.trim());
    getProducts(search.toString())
      .then((result) => setProducts(result.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, sort, query]);

  useEffect(() => {
    const timer = setTimeout(load, query ? 350 : 0);
    return () => clearTimeout(timer);
  }, [load, query]);

  const sizes = useMemo(() => [...new Set(products.flatMap((product) => product.sizes))], [products]);
  const colorsList = useMemo(() => [...new Set(products.flatMap((product) => product.colors))], [products]);
  const shown = products.filter(
    (product) => (!size || product.sizes.includes(size)) && (!color || product.colors.includes(color)),
  );
  const total = categories.reduce((sum, item) => sum + item.products, 0);
  const sorts: { value: Sort; label: string }[] = [
    { value: "newest", label: t("sort.newest") },
    { value: "price_asc", label: t("sort.priceAsc") },
    { value: "price_desc", label: t("sort.priceDesc") },
  ];
  const filtered = !!(size || color);

  return (
    <Screen>
      <BrandHeader />
      <View style={{ flexDirection: row, alignItems: "center", gap: 8 }}>
        <View
          style={{
            flex: 1,
            flexDirection: row,
            alignItems: "center",
            gap: 8,
            backgroundColor: colors.surface,
            borderColor: colors.line,
            borderWidth: StyleSheet.hairlineWidth * 2,
            borderRadius: 14,
            paddingHorizontal: 12,
            height: 44,
          }}
        >
          <Ionicons name="search-outline" size={16} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("shop.searchPlaceholder")}
            placeholderTextColor={colors.muted}
            textAlign={inputAlign}
            style={{ flex: 1, color: colors.cream, fontFamily: "Cairo_400Regular", fontSize: 13 }}
          />
          {query ? (
            <Pressable onPress={() => setQuery("")}>
              <Ionicons name="close-circle" size={16} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={() => setShowFilters((value) => !value)}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            borderWidth: StyleSheet.hairlineWidth * 2,
            borderColor: filtered ? colors.gold : colors.line,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="options-outline" size={18} color={filtered ? colors.gold : colors.muted} />
        </Pressable>
      </View>

      <View style={{ marginTop: 12 }}>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Chip label={t("list.all")} count={total} active={!category} onPress={() => setCategory("")} />
          {categories.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              count={item.products}
              active={category === item.id || category === item.slug}
              onPress={() => setCategory(item.slug || item.id)}
            />
          ))}
        </View>
      </View>

      {showFilters ? (
        <Panel style={{ marginTop: 12, gap: 10 }}>
          <View style={{ flexDirection: row, gap: 8, flexWrap: "wrap" }}>
            {sorts.map((option) => (
              <Chip key={option.value} label={option.label} active={sort === option.value} onPress={() => setSort(option.value)} />
            ))}
          </View>
          {sizes.length > 0 || colorsList.length > 0 ? <View style={{ height: 1, backgroundColor: colors.line }} /> : null}
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {sizes.map((option) => (
              <Chip
                key={`size-${option}`}
                label={t("size.label", { size: option })}
                active={size === option}
                onPress={() => setSize(size === option ? "" : option)}
              />
            ))}
            {colorsList.map((option) => (
              <Chip key={`color-${option}`} label={option} active={color === option} onPress={() => setColor(color === option ? "" : option)} />
            ))}
          </View>
          {filtered ? (
            <Pressable
              onPress={() => {
                setSize("");
                setColor("");
              }}
            >
              <Text style={{ color: colors.gold, fontSize: 12, fontFamily: "Cairo_600SemiBold" }}>{t("shop.clear")}</Text>
            </Pressable>
          ) : null}
        </Panel>
      ) : null}

      <View style={{ flexDirection: row, justifyContent: "space-between", alignItems: "center", marginTop: 14, marginBottom: 10 }}>
        <Label>{loading ? "…" : t("list.count", { count: shown.length })}</Label>
        {!showFilters ? (
          <Pressable onPress={() => setShowFilters(true)}>
            <Text style={{ color: colors.muted, fontSize: 11 }}>{sorts.find((option) => option.value === sort)?.label}</Text>
          </Pressable>
        ) : null}
      </View>

      {loading ? <Spinner /> : null}

      {!loading && shown.length === 0 ? (
        <Panel style={{ alignItems: "center", paddingVertical: 26 }}>
          <Label>{t("list.empty")}</Label>
        </Panel>
      ) : null}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {shown.map((product) => (
          <View key={product.id} style={{ width: "48%" }}>
            <ProductCard product={product} />
          </View>
        ))}
      </View>
    </Screen>
  );
}
