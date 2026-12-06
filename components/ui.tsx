import { Image } from "expo-image";
import { ReactNode } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLang } from "../lib/lang";
import { useTheme } from "../lib/theme";

export function Screen({ children, scroll = true, padded = true }: { children: ReactNode; scroll?: boolean; padded?: boolean }) {
  const { colors } = useTheme();
  const body = padded ? { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28 } : { paddingBottom: 28 };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }} edges={["top"]}>
      {scroll ? (
        <ScrollView contentContainerStyle={body} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, body]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Panel({ children, style }: { children: ReactNode; style?: object }) {
  const { colors } = useTheme();
  return (
    <View style={[{ backgroundColor: colors.surface, borderColor: colors.line, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 20, padding: 16 }, style]}>
      {children}
    </View>
  );
}

export function Title({ children, size = 22 }: { children: ReactNode; size?: number }) {
  const { colors } = useTheme();
  const { text } = useLang();
  return <Text style={{ color: colors.cream, fontSize: size, fontFamily: "Cairo_700Bold", textAlign: text }}>{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const { text } = useLang();
  return <Text style={{ color: colors.muted, fontSize: 12, fontFamily: "Cairo_400Regular", textAlign: text }}>{children}</Text>;
}

export function Body({ children, size = 13 }: { children: ReactNode; size?: number }) {
  const { colors } = useTheme();
  const { text } = useLang();
  return <Text style={{ color: colors.muted, fontSize: size, lineHeight: size * 1.7, fontFamily: "Cairo_400Regular", textAlign: text }}>{children}</Text>;
}

export function GoldRule({ width = 96 }: { width?: number }) {
  const { colors } = useTheme();
  return <View style={{ height: 2, width, backgroundColor: colors.gold, opacity: 0.8, borderRadius: 2 }} />;
}

export function PrimaryButton({ label, onPress, disabled, loading }: { label: string; onPress: () => void; disabled?: boolean; loading?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => ({
        backgroundColor: disabled ? colors.line : colors.gold,
        opacity: pressed ? 0.85 : 1,
        borderRadius: 999,
        paddingVertical: 14,
        paddingHorizontal: 22,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
      })}
    >
      {loading ? <ActivityIndicator size="small" color={colors.ink} /> : null}
      <Text style={{ color: disabled ? colors.muted : colors.ink, fontFamily: "Cairo_700Bold", fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        borderColor: colors.line,
        borderWidth: StyleSheet.hairlineWidth * 2,
        opacity: pressed ? 0.8 : 1,
        borderRadius: 999,
        paddingVertical: 13,
        paddingHorizontal: 22,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 8,
      })}
    >
      {icon}
      <Text style={{ color: colors.cream, fontFamily: "Cairo_600SemiBold", fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, count }: { label: string; active?: boolean; onPress: () => void; count?: number }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: active ? colors.gold : colors.surface,
        borderColor: active ? colors.gold : colors.line,
        borderWidth: StyleSheet.hairlineWidth * 2,
        borderRadius: 999,
        paddingVertical: 7,
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
      }}
    >
      <Text style={{ color: active ? colors.ink : colors.cream, fontFamily: "Cairo_600SemiBold", fontSize: 12 }}>{label}</Text>
      {count != null ? (
        <Text style={{ color: active ? colors.ink : colors.muted, fontSize: 10, fontFamily: "Cairo_400Regular", opacity: 0.8 }}>{count}</Text>
      ) : null}
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  ltr,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "number-pad";
  multiline?: boolean;
  ltr?: boolean;
}) {
  const { colors } = useTheme();
  const { text } = useLang();
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType ?? "default"}
        multiline={multiline}
        textAlign={ltr ? "left" : text}
        style={{
          backgroundColor: colors.ink,
          borderColor: colors.line,
          borderWidth: StyleSheet.hairlineWidth * 2,
          borderRadius: 14,
          paddingHorizontal: 14,
          paddingVertical: 12,
          color: colors.cream,
          fontFamily: "Cairo_400Regular",
          fontSize: 14,
          minHeight: multiline ? 84 : undefined,
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
    </View>
  );
}

export function Notice({ text: message, tone = "muted" }: { text: string; tone?: "muted" | "danger" | "ok" }) {
  const { colors } = useTheme();
  const color = tone === "danger" ? colors.danger : tone === "ok" ? colors.ok : colors.muted;
  return (
    <View style={{ borderColor: color, borderWidth: StyleSheet.hairlineWidth * 2, borderRadius: 14, padding: 12, backgroundColor: colors.surface }}>
      <Text style={{ color, fontFamily: "Cairo_400Regular", fontSize: 12, lineHeight: 20 }}>{message}</Text>
    </View>
  );
}

export function Empty({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <Panel style={{ alignItems: "center", gap: 14, paddingVertical: 28 }}>
      <Image source={require("../assets/brand/logo.png")} style={{ width: 56, height: 56, opacity: 0.7 }} contentFit="contain" />
      <Body size={14}>{title}</Body>
      {action}
    </Panel>
  );
}

export function Spinner() {
  const { colors } = useTheme();
  return (
    <View style={{ paddingVertical: 32, alignItems: "center" }}>
      <ActivityIndicator color={colors.gold} />
    </View>
  );
}
