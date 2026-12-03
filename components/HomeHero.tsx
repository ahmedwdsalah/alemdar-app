import { Text } from "@/components/Themed";
import { categoryIcons } from "@/lib/category-icons";
import { t } from "@/lib/i18n";
import { ParallaxCarousel } from "@/src/shared/ui/molecules/parallax-carousel";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
    StyleSheet,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";

const AMBER = "#FF6B00";
const HERO_HEIGHT = 230;
const SIDE = 16;

const SLIDES = [
  {
    id: "1",
    section: "search",
    image: categoryIcons.electric,
    topLabelKey: "banner.slide1.topLabel",
    titleKey: "banner.slide1.title",
    subtitleKey: "banner.slide1.subtitle",
  },
  {
    id: "2",
    section: "arduino",
    image: categoryIcons.arduino,
    topLabelKey: "banner.slide2.topLabel",
    titleKey: "banner.slide2.title",
    subtitleKey: "banner.slide2.subtitle",
  },
  {
    id: "3",
    section: "solardb",
    image: categoryIcons.solardb,
    topLabelKey: "banner.slide3.topLabel",
    titleKey: "banner.slide3.title",
    subtitleKey: "banner.slide3.subtitle",
  },
  {
    id: "4",
    section: "sound",
    image: categoryIcons.sound,
    topLabelKey: "banner.slide4.topLabel",
    titleKey: "banner.slide4.title",
    subtitleKey: "banner.slide4.subtitle",
  },
];

export function HomeHero() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const innerWidth = width - SIDE * 2;
  const innerHeight = HERO_HEIGHT - SIDE * 2;

  const open = (section: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (section === "search") {
      router.push("/search");
    } else {
      router.push({ pathname: "/category-detail", params: { section } });
    }
  };

  return (
    <View style={{ height: HERO_HEIGHT, marginBottom: 4 }}>
      <LinearGradient
        colors={["#0b1d3f", "#14305f", "#0d0d0d"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          position: "absolute",
          left: SIDE,
          top: SIDE,
          width: innerWidth,
          height: innerHeight,
          borderRadius: 28,
        }}
      />
      <ParallaxCarousel
        data={SLIDES}
        keyExtractor={(s) => s.id}
        itemWidth={width}
        itemHeight={HERO_HEIGHT}
        spacing={SIDE}
        parallaxIntensity={0.5}
        renderItem={({ item }) => (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              left: SIDE,
              top: SIDE,
              width: innerWidth,
              height: innerHeight,
              borderRadius: 28,
              overflow: "hidden",
            }}
          >
            <LinearGradient
              colors={[
                "rgba(7,14,35,0.96)",
                "rgba(7,14,35,0.7)",
                "rgba(7,14,35,0)",
              ]}
              locations={[0, 0.5, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View
              style={{
                flex: 1,
                width: "62%",
                padding: 22,
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  letterSpacing: 1.2,
                  textTransform: "uppercase",
                  color: AMBER,
                }}
              >
                {t(item.topLabelKey)}
              </Text>
              <Text
                style={{
                  fontSize: 32,
                  fontWeight: "900",
                  color: "#ffffff",
                  marginTop: 2,
                }}
              >
                {t(item.titleKey)}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  lineHeight: 17,
                  color: "rgba(255,255,255,0.75)",
                  marginTop: 6,
                }}
              >
                {t(item.subtitleKey)}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => open(item.section)}
                style={{
                  marginTop: 14,
                  alignSelf: "flex-start",
                  backgroundColor: AMBER,
                  paddingHorizontal: 16,
                  paddingVertical: 9,
                  borderRadius: 22,
                }}
              >
                <Text
                  style={{ color: "#000", fontSize: 12, fontWeight: "800" }}
                >
                  {t("shopNow")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}