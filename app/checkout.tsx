import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BackBar } from "../components/Header";
import { Body, Field, GoldRule, Label, Notice, Panel, PrimaryButton, Screen, Spinner, Title } from "../components/ui";
import { ApiError, createOrder, getStore, money, type StoreInfo } from "../lib/api";
import { setLastOrder, useCart } from "../lib/cart";
import { useLang } from "../lib/lang";
import { useTheme } from "../lib/theme";

export default function CheckoutScreen() {
  const { colors } = useTheme();
  const { t, row, text } = useLang();
  const router = useRouter();
  const { items, subtotal, clear, ready } = useCart();

  const [store, setStore] = useState<StoreInfo | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getStore().then(setStore).catch(() => setStore(null));
  }, []);

  const zone = useMemo(() => store?.shipping.find((item) => item.governorate === governorate) ?? null, [store, governorate]);
  const shipping = zone ? (zone.freeOver != null && subtotal >= zone.freeOver ? 0 : zone.fee) : 0;
  const total = subtotal + shipping;
  const codAvailable = store ? store.cashOnDelivery : true;

  async function submit() {
    setError("");
    if (!items.length) return setError(t("checkout.cartEmpty"));
    if (!governorate) return setError(t("checkout.pickError"));
    if (!name.trim() || !phone.trim() || !address.trim()) return setError(t("checkout.error"));
    setBusy(true);
    try {
      const order = await createOrder({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        governorate,
        address: address.trim(),
        notes: notes.trim(),
        paymentMethod: "COD",
        items: items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
      });
      setLastOrder({ ...order, phone: phone.trim() });
      clear();
      router.replace({ pathname: "/order/[number]", params: { number: order.number } });
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : t("checkout.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen padded={false}>
      <BackBar title={t("checkout.title")} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 24, gap: 14 }}>
        {!ready ? <Spinner /> : null}

        {ready && items.length === 0 ? (
          <Panel style={{ alignItems: "center", gap: 12 }}>
            <Body>{t("checkout.empty")}</Body>
            <PrimaryButton label={t("cart.browse")} onPress={() => router.replace("/shop")} />
          </Panel>
        ) : null}

        {items.length > 0 ? (
          <>
            <Panel style={{ gap: 12 }}>
              <Field label={t("checkout.name")} value={name} onChangeText={setName} placeholder={t("checkout.namePlaceholder")} />
              <Field label={t("checkout.phone")} value={phone} onChangeText={setPhone} placeholder="01xxxxxxxxx" keyboardType="phone-pad" ltr />
              <View style={{ gap: 6 }}>
                <Label>{t("checkout.governorate")}</Label>
                <Pressable
                  onPress={() => setPicker(true)}
                  style={{
                    borderColor: colors.line,
                    borderWidth: StyleSheet.hairlineWidth * 2,
                    borderRadius: 14,
                    paddingHorizontal: 14,
                    paddingVertical: 13,
                    flexDirection: row,
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ color: governorate ? colors.cream : colors.muted, fontSize: 14, fontFamily: "Cairo_400Regular" }}>
                    {governorate || t("checkout.pickGovernorate")}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={colors.muted} />
                </Pressable>
              </View>
              <Field label={t("checkout.address")} value={address} onChangeText={setAddress} placeholder={t("checkout.addressPlaceholder")} />
              <Field label={t("checkout.notes")} value={notes} onChangeText={setNotes} placeholder={t("checkout.notesPlaceholder")} multiline />
            </Panel>

            <Panel style={{ gap: 10 }}>
              <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 14, textAlign: text }}>{t("checkout.payment")}</Text>
              <View
                style={{
                  flexDirection: row,
                  alignItems: "center",
                  gap: 10,
                  borderColor: codAvailable ? colors.gold : colors.line,
                  borderWidth: StyleSheet.hairlineWidth * 2,
                  backgroundColor: codAvailable ? "rgba(195,160,75,0.12)" : "transparent",
                  borderRadius: 14,
                  padding: 12,
                  opacity: codAvailable ? 1 : 0.6,
                }}
              >
                <Ionicons name={codAvailable ? "radio-button-on" : "radio-button-off"} size={16} color={codAvailable ? colors.gold : colors.muted} />
                <Text style={{ color: codAvailable ? colors.cream : colors.muted, fontSize: 13 }}>{t("checkout.cod")}</Text>
              </View>
              <View style={{ flexDirection: row, alignItems: "center", gap: 10, borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 14, padding: 12, opacity: 0.55 }}>
                <Ionicons name="radio-button-off" size={16} color={colors.muted} />
                <Text style={{ color: colors.muted, fontSize: 13 }}>{t("checkout.card")}</Text>
              </View>
              {!codAvailable ? <Notice text={t("checkout.codOff")} tone="danger" /> : null}
            </Panel>

            <Panel style={{ gap: 10 }}>
              <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 14, textAlign: text }}>{t("cart.summary")}</Text>
              {items.map((item) => (
                <View key={item.variantId} style={{ flexDirection: row, justifyContent: "space-between", gap: 10 }}>
                  <Text style={{ color: colors.cream, fontSize: 12, flex: 1, textAlign: text }}>
                    {item.title} <Text style={{ color: colors.muted }}>×{item.quantity}</Text>
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{money(item.price * item.quantity)}</Text>
                </View>
              ))}
              <View style={{ height: 1, backgroundColor: colors.line }} />
              <View style={{ flexDirection: row, justifyContent: "space-between" }}>
                <Label>{t("checkout.items")}</Label>
                <Text style={{ color: colors.cream, fontSize: 12 }}>{money(subtotal)}</Text>
              </View>
              <View style={{ flexDirection: row, justifyContent: "space-between" }}>
                <Label>{t("checkout.shipping")}</Label>
                <Text style={{ color: colors.cream, fontSize: 12 }}>
                  {zone ? (shipping === 0 ? t("checkout.freeShipping") : money(shipping)) : t("checkout.pickFirst")}
                </Text>
              </View>
              <View style={{ flexDirection: row, justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ color: colors.cream, fontSize: 14 }}>{t("checkout.total")}</Text>
                <Text style={{ color: colors.gold, fontFamily: "Cairo_700Bold", fontSize: 16 }}>{money(total)}</Text>
              </View>
            </Panel>

            {error ? <Notice text={error} tone="danger" /> : null}

            <PrimaryButton label={busy ? t("checkout.confirming") : t("checkout.confirm")} onPress={submit} loading={busy} disabled={!codAvailable} />
            <Label>{t("checkout.note")}</Label>
          </>
        ) : null}
      </View>

      <Modal visible={picker} transparent animationType="slide" onRequestClose={() => setPicker(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }} onPress={() => setPicker(false)}>
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={{ backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "70%", paddingTop: 14 }}
          >
            <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 15, textAlign: "center", marginBottom: 8 }}>{t("checkout.governorate")}</Text>
            <View style={{ alignItems: "center" }}>
              <GoldRule width={60} />
            </View>
            <ScrollView contentContainerStyle={{ padding: 12, gap: 4 }}>
              {(store?.shipping ?? []).map((item) => (
                <Pressable
                  key={item.governorate}
                  onPress={() => {
                    setGovernorate(item.governorate);
                    setPicker(false);
                  }}
                  style={{ flexDirection: row, justifyContent: "space-between", paddingVertical: 12, paddingHorizontal: 8, borderBottomColor: colors.line, borderBottomWidth: StyleSheet.hairlineWidth * 2 }}
                >
                  <Text style={{ color: item.governorate === governorate ? colors.gold : colors.cream, fontSize: 14 }}>{item.governorate}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{money(item.fee)}</Text>
                </Pressable>
              ))}
              {(store?.shipping ?? []).length === 0 ? (
                <View style={{ padding: 16 }}>
                  <Body size={12}>{t("checkout.pickFirst")}</Body>
                </View>
              ) : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
