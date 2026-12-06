import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { BrandHeader } from "../../components/Header";
import { Body, Field, GoldRule, Label, Notice, Panel, PrimaryButton, Screen, Title } from "../../components/ui";
import { ApiError, money, trackOrder, type TrackedOrder } from "../../lib/api";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

const steps: TrackedOrder["status"][] = ["NEW", "PREPARING", "SHIPPED", "DELIVERED"];

export default function TrackScreen() {
  const { colors } = useTheme();
  const { t, row, text } = useLang();
  const params = useLocalSearchParams<{ number?: string }>();
  const [number, setNumber] = useState(params.number ?? "");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (params.number) setNumber(String(params.number));
  }, [params.number]);

  async function submit() {
    if (!number.trim() || !phone.trim()) return;
    setError("");
    setOrder(null);
    setBusy(true);
    try {
      setOrder(await trackOrder(number.trim(), phone.trim()));
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : t("track.error"));
    } finally {
      setBusy(false);
    }
  }

  const current = order ? steps.indexOf(order.status) : -1;

  return (
    <Screen>
      <BrandHeader />
      <Title>{t("track.title")}</Title>
      <Panel style={{ marginTop: 14, gap: 12 }}>
        <Field label={t("track.number")} value={number} onChangeText={setNumber} placeholder={t("track.numberPlaceholder")} keyboardType="number-pad" ltr />
        <Field label={t("track.phone")} value={phone} onChangeText={setPhone} placeholder="01xxxxxxxxx" keyboardType="phone-pad" ltr />
        {error ? <Notice text={error} tone="danger" /> : null}
        <PrimaryButton label={busy ? t("track.loading") : t("track.submit")} onPress={submit} loading={busy} />
      </Panel>

      {order ? (
        <Panel style={{ marginTop: 14, gap: 12 }}>
          <View style={{ flexDirection: row, alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 14 }}>#{order.number}</Text>
            <View style={{ borderColor: colors.gold, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
              <Text style={{ color: colors.gold, fontSize: 11, fontFamily: "Cairo_600SemiBold" }}>{t(`status.${order.status}` as "status.NEW")}</Text>
            </View>
          </View>
          <GoldRule width={48} />
          {order.status === "CANCELLED" ? (
            <Notice text={t("track.cancelled")} tone="danger" />
          ) : (
            <View style={{ gap: 10 }}>
              {steps.map((step, index) => (
                <View key={step} style={{ flexDirection: row, alignItems: "center", gap: 10 }}>
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: index <= current ? colors.gold : "transparent",
                      borderColor: index <= current ? colors.gold : colors.line,
                      borderWidth: StyleSheet.hairlineWidth * 2,
                    }}
                  >
                    {index <= current ? (
                      <Ionicons name="checkmark" size={13} color={colors.ink} />
                    ) : (
                      <Text style={{ color: colors.muted, fontSize: 10 }}>{index + 1}</Text>
                    )}
                  </View>
                  <Text style={{ color: index <= current ? colors.cream : colors.muted, fontSize: 12, fontFamily: "Cairo_600SemiBold" }}>
                    {t(`status.${step}` as "status.NEW")}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={{ borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth * 2, paddingTop: 10, gap: 6 }}>
            {order.items.map((item, index) => (
              <View key={index} style={{ flexDirection: row, justifyContent: "space-between", gap: 10 }}>
                <Text style={{ color: colors.cream, fontSize: 12, flex: 1, textAlign: text }}>
                  {item.name}{" "}
                  <Text style={{ color: colors.muted, fontSize: 11 }}>
                    {[item.size, item.color].filter(Boolean).join(" · ")} ×{item.quantity}
                  </Text>
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{money(item.total)}</Text>
              </View>
            ))}
            <View style={{ flexDirection: row, justifyContent: "space-between", marginTop: 6 }}>
              <Text style={{ color: colors.cream, fontSize: 13 }}>{t("order.total")}</Text>
              <Text style={{ color: colors.gold, fontFamily: "Cairo_700Bold", fontSize: 14 }}>{money(order.total)}</Text>
            </View>
            <Label>
              {t("order.payment")}: {order.paymentMethod === "COD" ? t("order.cod") : t("order.online")}
            </Label>
            <Body size={11}>
              {order.governorate} · {new Date(order.createdAt).toLocaleDateString("en-GB")}
            </Body>
          </View>
        </Panel>
      ) : null}
    </Screen>
  );
}
