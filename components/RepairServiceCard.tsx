import { Text } from "@/components/Themed";
import { t } from "@/lib/i18n";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
    TextInput,
    TouchableOpacity,
    View,
    useColorScheme,
} from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";

const AMBER = "#FF6B00";

const STEPS = [
  { icon: "call-outline", labelKey: "home.repair.step1" },
  { icon: "bicycle-outline", labelKey: "home.repair.step2" },
  { icon: "construct-outline", labelKey: "home.repair.step3" },
  { icon: "home-outline", labelKey: "home.repair.step4" },
] as const;

export function RepairServiceCard() {
  const isDark = useColorScheme() === "dark";
  const [phone, setPhone] = useState("");
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.set(
      withRepeat(
        withSequence(
          withTiming(1.18, { duration: 700 }),
          withTiming(1, { duration: 700 }),
        ),
        -1,
      ),
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.get() }],
  }));

  const text = isDark ? "#ffffff" : "#111111";
  const sub = isDark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.5)";
  const fieldBg = isDark ? "rgba(255,255,255,0.06)" : "#ffffff";

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginTop: 20,
        marginBottom: 8,
        borderRadius: 28,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(255,107,0,0.35)",
      }}
    >
      <LinearGradient
        colors={isDark ? ["#2b1600", "#120a00"] : ["#fff0e0", "#ffffff"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 20 }}
      >
        <Ionicons
          name="flash"
          size={150}
          color={AMBER}
          style={{ position: "absolute", right: -18, top: -18, opacity: 0.1 }}
        />

        <Text
          style={{
            fontSize: 24,
            fontWeight: "900",
            letterSpacing: -0.5,
            color: text,
          }}
        >
          {t("home.repair.title")}
        </Text>
        <Text
          style={{
            fontSize: 24,
            fontWeight: "900",
            letterSpacing: -0.5,
            color: AMBER,
            marginBottom: 20,
          }}
        >
          {t("home.repair.subtitle")}
        </Text>

        <View style={{ flexDirection: "row", marginBottom: 22 }}>
          {STEPS.map((step, i) => {
            const last = i === STEPS.length - 1;
            return (
              <View key={step.labelKey} style={{ flex: 1, alignItems: "center" }}>
                {!last && (
                  <View
                    style={{
                      position: "absolute",
                      top: 21,
                      left: "50%",
                      right: "-50%",
                      marginLeft: 28,
                      marginRight: 28,
                      height: 2,
                      borderRadius: 1,
                      backgroundColor: "rgba(255,107,0,0.35)",
                    }}
                  />
                )}
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: last ? AMBER : "rgba(255,107,0,0.14)",
                    borderWidth: 1,
                    borderColor: last ? AMBER : "rgba(255,107,0,0.4)",
                  }}
                >
                  <Ionicons
                    name={step.icon}
                    size={20}
                    color={last ? "#ffffff" : AMBER}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: sub,
                    textAlign: "center",
                    marginTop: 8,
                    paddingHorizontal: 2,
                  }}
                >
                  {t(step.labelKey)}
                </Text>
              </View>
            );
          })}
        </View>

        <Text style={{ fontSize: 12, color: sub, marginBottom: 8 }}>
          {t("home.repair.leaveNumber")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: 54,
            borderRadius: 27,
            backgroundColor: fieldBg,
            borderWidth: 1,
            borderColor: "rgba(128,128,128,0.3)",
            paddingHorizontal: 6,
            marginBottom: 12,
          }}
        >
          <View
            style={{
              height: 42,
              borderRadius: 21,
              paddingHorizontal: 14,
              backgroundColor: "rgba(255,107,0,0.14)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "800", color: AMBER }}>
              TR +90
            </Text>
          </View>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="5__ __ __ __"
            placeholderTextColor={
              isDark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)"
            }
            keyboardType="phone-pad"
            maxLength={10}
            style={{
              flex: 1,
              fontSize: 15,
              color: text,
              paddingHorizontal: 14,
            }}
          />
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
          }
        >
          <LinearGradient
            colors={["#FF8A3D", "#FF6B00"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 54,
              borderRadius: 27,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <Animated.View style={pulseStyle}>
              <Ionicons name="call" size={18} color="#000" />
            </Animated.View>
            <Text style={{ fontSize: 15, fontWeight: "800", color: "#000" }}>
              {t("home.repair.callBack")}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}