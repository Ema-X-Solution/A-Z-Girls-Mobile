import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { BackBar } from "../../components/Header";
import { Body, GoldRule, Label, Panel, Screen, Spinner } from "../../components/ui";
import { getPage, type StorePageData } from "../../lib/api";
import { legal, type LegalSlug } from "../../lib/legal";
import { useLang } from "../../lib/lang";
import { useTheme } from "../../lib/theme";

// Pages come from the dashboard, so the owner edits them without a new build. If a
// page is missing the app falls back to the copy bundled with the store.
export default function StorePageScreen() {
  const { colors } = useTheme();
  const { t, lang, text } = useLang();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [page, setPage] = useState<StorePageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    getPage(String(slug))
      .then(setPage)
      .catch(() => setPage(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const fallback = legal[lang][String(slug) as Exclude<LegalSlug, "contact">];
  const title = page ? (lang === "ar" ? page.titleAr || page.titleEn : page.titleEn || page.titleAr) : fallback?.title ?? "";
  const intro = page ? (lang === "ar" ? page.introAr || page.introEn : page.introEn || page.introAr) : fallback?.intro ?? "";
  const blocks = page
    ? page.sections.map((section) => ({
        heading: lang === "ar" ? section.titleAr || section.titleEn : section.titleEn || section.titleAr,
        body: (lang === "ar" ? section.bodyAr || section.bodyEn : section.bodyEn || section.bodyAr)
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      }))
    : (fallback?.blocks ?? []);

  return (
    <Screen padded={false}>
      <BackBar title={title} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 24, gap: 14 }}>
        {loading ? <Spinner /> : null}
        <View style={{ gap: 6 }}>
          <Text style={{ color: colors.cream, fontSize: 22, fontFamily: "Cairo_700Bold", textAlign: text }}>{title}</Text>
          {intro ? <Body size={13}>{intro}</Body> : null}
          <GoldRule width={72} />
          {!page && fallback ? <Label>{fallback.updated}</Label> : null}
        </View>

        {blocks.map((block, index) => (
          <Panel key={`${block.heading}-${index}`} style={{ gap: 8 }}>
            {block.heading ? (
              <Text style={{ color: colors.cream, fontFamily: "Cairo_700Bold", fontSize: 13, textAlign: text }}>{block.heading}</Text>
            ) : null}
            {block.body.map((line, position) => (
              <Text key={`${index}-${position}`} style={{ color: colors.muted, fontSize: 12, lineHeight: 22, textAlign: text }}>
                {line}
              </Text>
            ))}
          </Panel>
        ))}
      </View>
    </Screen>
  );
}
