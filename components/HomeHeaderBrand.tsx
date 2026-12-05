import { Text } from "@/components/Themed";
import { t } from "@/lib/i18n";
import { Ionicons } from "@expo/vector-icons";
import { View, useColorScheme } from "react-native";
import Animated, { FadeInLeft } from "react-native-reanimated";

const AMBER = "#FF6B00";

export function HomeHeaderBrand() {
  const isDark = useColorScheme() === "dark";
  const text = isDark ? "#ffffff" : "#111111";
  const sub = isDark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)";

  return (
    <Animated.View entering={FadeInLeft.springify().damping(18)}>
      <Text
        style={{
          fontSize: 24,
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
        <Text style={{ fontSize: 11, fontWeight: "600", color: sub }}>
          {t("home.location")}
        </Text>
      </View>
    </Animated.View>
  );
}