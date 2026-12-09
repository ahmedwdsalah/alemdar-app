import { Text } from "@/components/Themed";
import { t } from "@/lib/i18n";
import { Ionicons } from "@expo/vector-icons";
import { View, useColorScheme, useWindowDimensions } from "react-native";
import Animated, { FadeInLeft } from "react-native-reanimated";

const AMBER = "#FF6B00";

export function HomeHeaderBrand() {
  const isDark = useColorScheme() === "dark";
  const { width } = useWindowDimensions();
  const compact = width < 390;
  const text = isDark ? "#ffffff" : "#111111";
  const sub = isDark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)";

  return (
    <Animated.View
      entering={FadeInLeft.springify().damping(18)}
      style={{ flex: 1, minWidth: 0, marginRight: 8 }}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        maxFontSizeMultiplier={1.15}
        style={{
          fontSize: compact ? 20 : 24,
          fontWeight: "900",
          letterSpacing: -0.6,
          color: text,
        }}
      >
        Alemdar <Text style={{ color: AMBER }}>Teknik</Text>
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          alignSelf: "flex-start",
          maxWidth: "100%",
          marginTop: 5,
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 10,
          backgroundColor: "rgba(255,107,0,0.12)",
          borderWidth: 1,
          borderColor: "rgba(255,107,0,0.3)",
        }}
      >
        <Ionicons name="location-sharp" size={11} color={AMBER} />
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.15}
          style={{
            flexShrink: 1,
            fontSize: compact ? 10 : 11,
            fontWeight: "600",
            color: sub,
          }}
        >
          {t("home.location")}
        </Text>
      </View>
    </Animated.View>
  );
}