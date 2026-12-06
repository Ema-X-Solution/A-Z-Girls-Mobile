import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../lib/theme";

// One neutral placeholder for every product without a picture, the same rule the
// website uses: a flat surface with the brand mark faintly in the middle.
export function ProductMedia({ src, style, contentFit = "cover" }: { src?: string | null; style?: object; contentFit?: "cover" | "contain" }) {
  const { colors } = useTheme();
  if (src) {
    return (
      <Image
        source={{ uri: src }}
        style={[{ width: "100%", height: "100%", backgroundColor: colors.media }, style]}
        contentFit={contentFit}
        transition={180}
        cachePolicy="memory-disk"
      />
    );
  }
  return (
    <View style={[{ width: "100%", height: "100%", backgroundColor: colors.media, alignItems: "center", justifyContent: "center" }, style]}>
      <Image source={require("../assets/brand/logo.png")} style={{ width: "38%", aspectRatio: 1, opacity: colors.logoOpacity }} contentFit="contain" />
    </View>
  );
}

export const styles = StyleSheet.create({});
