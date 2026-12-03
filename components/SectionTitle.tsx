import { Text } from "@/components/Themed";
import { LinearGradient } from "expo-linear-gradient";
import { View, useColorScheme } from "react-native";
import Animated, { FadeInLeft } from "react-native-reanimated";

export function SectionTitle({ title }: { title: string }) {
  const isDark = useColorScheme() === "dark";

  return (
    <Animated.View
      entering={FadeInLeft.springify().damping(18)}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        width: "100%",
      }}
    >
      <LinearGradient
        colors={["#FFB066", "#FF6B00"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ width: 5, height: 26, borderRadius: 3 }}
      />
      <Text
        style={{
          fontSize: 22,
          fontWeight: "800",
          letterSpacing: -0.4,
          color: isDark ? "#ffffff" : "#111111",
        }}
      >
        {title}
      </Text>
      <View style={{ flex: 1, height: 1 }}>
        <LinearGradient
          colors={["rgba(255,107,0,0.5)", "rgba(255,107,0,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ flex: 1 }}
        />
      </View>
    </Animated.View>
  );
}