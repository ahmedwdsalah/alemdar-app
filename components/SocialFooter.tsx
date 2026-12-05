import FacebookIcon from "@/assets/icons/facebook.svg";
import GoogleMapIcon from "@/assets/icons/google_map.svg";
import InstagramIcon from "@/assets/icons/instagram.svg";
import { Text } from "@/components/Themed";
import { t } from "@/lib/i18n";
import { Ionicons } from "@expo/vector-icons";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Linking, TouchableOpacity, View, useColorScheme } from "react-native";

const AMBER = "#FF6B00";
const GLASS_OK = isLiquidGlassAvailable();

const LINKS = [
  {
    key: "facebook",
    label: "Facebook",
    Icon: FacebookIcon,
    rgb: "24,119,242",
    url: "https://www.facebook.com/AlemdarTeknikLtd",
  },
  {
    key: "instagram",
    label: "Instagram",
    Icon: InstagramIcon,
    rgb: "225,48,108",
    url: "https://www.instagram.com/alemdarteknik?igsh=MTV3enhzczUxMGFiYg%3D%3D&utm_source=qr",
  },
  {
    key: "location",
    label: "Location",
    Icon: GoogleMapIcon,
    rgb: "52,168,83",
    url: "https://www.google.com/maps?q=Alemdar+Teknik,+Polis+Sk,+Lefko%C5%9Fa+5000&ftid=0x14de17339227c4f7:0x4bb7a378a71dcdc7&entry=gps&shh=CAE&lucs=,94297699,94275415,94231188,94280568,47071704,94218641,94282134,94286869&g_ep=CAISEjI2LjA1LjEuODYxMzIyMjEwMBgAIMi8BypILDk0Mjk3Njk5LDk0Mjc1NDE1LDk0MjMxMTg4LDk0MjgwNTY4LDQ3MDcxNzA0LDk0MjE4NjQxLDk0MjgyMTM0LDk0Mjg2ODY5QgJDWQ%3D%3D&skid=6b7c7b7d-a985-4e3a-92a6-6e0ec7205e39&g_st=ic",
  },
];

export function SocialFooter() {
  const isDark = useColorScheme() === "dark";
  const text = isDark ? "#ffffff" : "#111111";
  const sub = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";

  return (
    <View style={{ marginHorizontal: 16, marginTop: 8, marginBottom: 16 }}>
      <View
        style={{
          borderRadius: 28,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(128,128,128,0.25)",
        }}
      >
        <LinearGradient
          colors={isDark ? ["#171c2c", "#0f1320"] : ["#f4f6fb", "#ffffff"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: 20, alignItems: "center" }}
        >
          <Text style={{ fontSize: 20, fontWeight: "800", color: text }}>
            Alemdar <Text style={{ color: AMBER }}>Teknik</Text>
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              marginTop: 4,
            }}
          >
            <Ionicons name="location-sharp" size={13} color={AMBER} />
            <Text style={{ fontSize: 12, color: sub }}>
              {t("home.location")}
            </Text>
          </View>

          <Text
            style={{
              fontSize: 11,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: sub,
              marginTop: 18,
              marginBottom: 14,
            }}
          >
            {t("home.followUs")}
          </Text>

          <View style={{ flexDirection: "row", gap: 18 }}>
            {LINKS.map(({ key, label, Icon, rgb, url }) => (
              <TouchableOpacity
                key={key}
                activeOpacity={0.8}
                accessibilityRole="link"
                accessibilityLabel={label}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  Linking.openURL(url);
                }}
                style={{ alignItems: "center", gap: 8 }}
              >
                <GlassView
                  glassEffectStyle="regular"
                  isInteractive
                  tintColor={`rgba(${rgb},0.2)`}
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 34,
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    borderWidth: 1.5,
                    borderColor: `rgba(${rgb},0.55)`,
                    backgroundColor: GLASS_OK ? undefined : `rgba(${rgb},0.12)`,
                  }}
                >
                  <Icon width={32} height={32} />
                </GlassView>
                <Text style={{ fontSize: 11, fontWeight: "600", color: text }}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>
      </View>

      <Text
        style={{
          fontSize: 11,
          color: sub,
          textAlign: "center",
          marginTop: 14,
        }}
      >
        {t("home.copyright")}
      </Text>
    </View>
  );
}