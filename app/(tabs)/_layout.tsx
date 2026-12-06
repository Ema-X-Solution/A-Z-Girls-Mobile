import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet } from "react-native";
import { useCart } from "../../lib/cart";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

export default function TabsLayout() {
  const { colors } = useTheme();
  const { t } = useLang();
  const { count } = useCart();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          borderTopWidth: StyleSheet.hairlineWidth * 2,
          height: 74,
          paddingBottom: 14,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: "Cairo_600SemiBold", fontSize: 10, lineHeight: 14 },
        tabBarItemStyle: { paddingVertical: 0 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tab.home"),
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size - 2} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: t("tab.shop"),
          tabBarIcon: ({ color, size }) => <Ionicons name="pricetags-outline" size={size - 2} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t("tab.cart"),
          tabBarBadge: count > 0 ? count : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.gold, color: colors.ink, fontSize: 10, fontFamily: "Cairo_700Bold" },
          tabBarIcon: ({ color, size }) => <Ionicons name="bag-outline" size={size - 2} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="track"
        options={{
          title: t("tab.track"),
          tabBarIcon: ({ color, size }) => <Ionicons name="cube-outline" size={size - 2} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t("tab.more"),
          tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size - 2} color={color as string} />,
        }}
      />
    </Tabs>
  );
}
