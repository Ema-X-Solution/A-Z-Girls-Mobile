import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GoldRule, Label, Panel, PrimaryButton, Screen } from "../../components/ui";
import { money } from "../../lib/api";
import { loadLastOrder } from "../../lib/cart";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

type LastOrder = { number: string; total: number; subtotal: number; shipping: number; paymentMethod: string; phone: string };

export default function OrderScreen() {
  const { colors } = useTheme();
  const { t, row } = useLang();
  const router = useRouter();
  const { number } = useLocalSearchParams<{ number: string }>();
  const [order, setOrder] = useState<LastOrder | null>(null);

  useEffect(() => {
    loadLastOrder().then((stored) => {
      if (stored && String(stored.number) === String(number)) setOrder(stored as LastOrder);
    });
  }, [number]);

  return (
    <Screen>
      <View style={{ alignItems: "center", gap: 14, paddingTop: 30 }}>
        <View style={{ width: 68, height: 68, borderRadius: 999, borderColor: colors.gold, borderWidth: StyleSheet.hairlineWidth * 3, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="checkmark" size={30} color={colors.gold} />
        </View>
        <Text style={{ color: colors.cream, fontSize: 22, fontFamily: "Cairo_700Bold", textAlign: "center" }}>{t("order.thanks")}</Text>
        <Text style={{ color: colors.muted, fontSize: 13, textAlign: "center", lineHeight: 22 }}>{t("order.note")}</Text>

        <Panel style={{ width: "100%", gap: 10 }}>
          <View style={{ flexDirection: row, justifyContent: "space-between" }}>
            <Label>{t("order.number")}</Label>
            <Text style={{ color: colors.gold, fontFamily: "Cairo_700Bold", fontSize: 15 }}>#{number}</Text>
          </View>
          {order ? (
            <>
              <GoldRule width={40} />
              <View style={{ flexDirection: row, justifyContent: "space-between" }}>
                <Label>{t("order.total")}</Label>
                <Text style={{ color: colors.cream, fontSize: 13 }}>{money(order.total)}</Text>
              </View>
              <View style={{ flexDirection: row, justifyContent: "space-between" }}>
                <Label>{t("order.payment")}</Label>
                <Text style={{ color: colors.cream, fontSize: 13 }}>{order.paymentMethod === "COD" ? t("order.cod") : t("order.online")}</Text>
              </View>
            </>
          ) : null}
        </Panel>

        <View style={{ width: "100%", gap: 10 }}>
          <PrimaryButton label={t("order.track")} onPress={() => router.replace({ pathname: "/track", params: { number: String(number) } })} />
          <PrimaryButton label={t("order.continue")} onPress={() => router.replace("/")} />
        </View>
      </View>
    </Screen>
  );
}
