import { useColorScheme } from "@/components/useColorScheme";
import hizmetData from "@/constants/hizmet-data.json";
import { useOfflineBannerVisible } from "@/hooks/useOfflineBanner";
import { useLocale } from "@/lib/i18n";
import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import type React from "react";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDebounce } from "use-debounce";
import { showServiceConfirm } from "./_layout";

const GLASS_OK = isLiquidGlassAvailable();

const getColors = (isDark: boolean) => ({
  bg: isDark ? "#0d0d0d" : "#FFFFFF",
  panel: isDark ? "#131825" : "#F5F5F5",
  border: isDark ? "#1e2433" : "#E8E8E8",
  text: isDark ? "#FFFFFF" : "#111111",
  muted: isDark ? "#A9AEC0" : "#6B6B80",
  input: isDark ? "#131825" : "#F0F0F5",
  orange: "#FF6B00",
});

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type Service = {
  id: string;
  icon: IconName;
  title: string;
  subtitle: string;
  colors: readonly [string, string];
};

type HizmetItem = {
  code: string;
  sector_code: string;
  sector: string;
  name: string;
  list: string;
  area_code?: string;
  isco?: string;
};

const SERVICES: Service[] = [
  {
    id: "electrician",
    icon: "flash",
    title: "Electrician",
    subtitle: "Wiring, panels, repairs & installation",
    colors: ["#3a2400", "#8a5400"],
  },
  {
    id: "plumber",
    icon: "water",
    title: "Plumber",
    subtitle: "Pipe repair, leaks, bathroom install",
    colors: ["#06283d", "#0d5a8c"],
  },
  {
    id: "ac",
    icon: "snow",
    title: "AC / Heating",
    subtitle: "Cooling & heating maintenance & repair",
    colors: ["#052e3a", "#0f7a8a"],
  },
  {
    id: "solar",
    icon: "sunny",
    title: "Solar Energy",
    subtitle: "Panel installation & energy systems",
    colors: ["#3d2a00", "#a06a00"],
  },
  {
    id: "carpenter",
    icon: "hammer",
    title: "Carpenter",
    subtitle: "Custom furniture, doors & woodwork",
    colors: ["#2e1a0e", "#7a4524"],
  },
  {
    id: "network",
    icon: "wifi",
    title: "IT & Network",
    subtitle: "Cabling, WiFi setup & tech support",
    colors: ["#1a1f45", "#3a47b0"],
  },
  {
    id: "appliance",
    icon: "construct",
    title: "Appliance Repair",
    subtitle: "Fridge, washer, oven & electronics",
    colors: ["#24242f", "#5a5a72"],
  },
  {
    id: "painter",
    icon: "color-palette",
    title: "Painting",
    subtitle: "Interior, exterior & decorative",
    colors: ["#3a0f2e", "#94307a"],
  },
];

// ── Turkish-aware normalizer ──────────────────────────────────────
function normalize(str: string): string {
  return str
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .replace(/Ğ/g, "ğ")
    .replace(/Ü/g, "ü")
    .replace(/Ş/g, "ş")
    .replace(/Ö/g, "ö")
    .replace(/Ç/g, "ç")
    .toLowerCase();
}

function turkishIncludes(text: string, query: string): boolean {
  return normalize(text).includes(normalize(query));
}

// ── Result Card ───────────────────────────────────────────────────
function ResultCard({
  item,
  C,
}: {
  item: HizmetItem;
  C: ReturnType<typeof getColors>;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: C.panel,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: C.border,
        padding: 14,
        marginBottom: 10,
        gap: 12,
        marginHorizontal: 20,
      }}
    >
      {/* Code badge */}
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          backgroundColor: C.orange + "22",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: "800",
            color: C.orange,
            textAlign: "center",
          }}
        >
          {item.code}
        </Text>
      </View>

      {/* Name + sector */}
      <View style={{ flex: 1 }}>
        <Text
          style={{ fontSize: 15, fontWeight: "700", color: C.text }}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        <Text
          style={{ fontSize: 12, color: C.muted, marginTop: 4 }}
          numberOfLines={1}
        >
          {item.sector}
        </Text>
      </View>

      {/* List badge */}
      <View
        style={{
          backgroundColor: item.list === "list1" ? "#00979d22" : "#f5a62322",
          borderRadius: 10,
          paddingHorizontal: 8,
          paddingVertical: 4,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            color: item.list === "list1" ? "#00979d" : C.orange,
          }}
        >
          {item.list === "list1" ? "VET" : "ESNAF"}
        </Text>
      </View>
    </View>
  );
}

export default function ServiceScreen() {
  useLocale();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const C = getColors(isDark);
  const { width } = useWindowDimensions();
  const offlineBannerVisible = useOfflineBannerVisible();

  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query, 300);
  const trimmed = debouncedQuery.trim();
  const loading = query.trim() !== trimmed;

  const localResults = useMemo<HizmetItem[]>(() => {
    if (!trimmed) return [];
    return (hizmetData as HizmetItem[]).filter(
      (item) =>
        turkishIncludes(item.name, trimmed) ||
        turkishIncludes(item.sector, trimmed) ||
        turkishIncludes(item.code, trimmed),
    );
  }, [trimmed]);

  const handleRequest = useCallback((service: Service) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showServiceConfirm(service.title);
  }, []);

  const CARD_HEIGHT = (width - 40) * 0.42;
  const isSearching = query.trim().length > 0;

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: C.bg }}
      edges={offlineBannerVisible ? [] : ["top"]}
    >
      {/* ── HEADER ── */}
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 }}>
        <Animated.View entering={FadeInDown.delay(100)}>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "900",
              color: C.text,
              letterSpacing: -0.6,
            }}
          >
            Alemdar <Text style={{ color: C.orange }}>Hizmet</Text>
          </Text>
        </Animated.View>
      </View>

      {/* ── SEARCH BAR ── */}
      <Animated.View
        entering={FadeInDown.delay(150)}
        style={{ paddingHorizontal: 20, marginTop: 10, marginBottom: 4 }}
      >
        <GlassView
          glassEffectStyle="regular"
          tintColor={isDark ? undefined : "rgba(0,0,0,0.05)"}
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderRadius: 26,
            height: 52,
            paddingLeft: 6,
            paddingRight: 14,
            overflow: "hidden",
            borderWidth: 1,
            borderColor: "rgba(255,107,0,0.4)",
            backgroundColor: GLASS_OK ? undefined : C.input,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: C.orange,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 10,
            }}
          >
            <Ionicons name="search" size={18} color="#ffffff" />
          </View>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search professions or trade sectors..."
            placeholderTextColor={C.muted}
            style={{ flex: 1, fontSize: 14, color: C.text }}
            returnKeyType="search"
            autoCorrect={false}
          />
          {loading && (
            <ActivityIndicator
              size="small"
              color={C.orange}
              style={{ marginLeft: 8 }}
            />
          )}
          {!loading && query.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setQuery("");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <Ionicons name="close-circle" size={20} color={C.muted} />
            </TouchableOpacity>
          )}
        </GlassView>
      </Animated.View>

      {/* ── SEARCH RESULTS using FlashList ── */}
      {isSearching ? (
        <FlashList
          data={localResults}
          keyExtractor={(item) => `${item.list}-${item.code}`}

          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 110, paddingTop: 8 }}
          ListHeaderComponent={
            !loading ? (
              <Text
                style={{
                  fontSize: 12,
                  color: C.muted,
                  marginBottom: 10,
                  marginHorizontal: 20,
                }}
              >
                {localResults.length === 0
                  ? `No results for "${query}"`
                  : `${localResults.length} result${localResults.length !== 1 ? "s" : ""} found`}
              </Text>
            ) : null
          }
          ListEmptyComponent={
            !loading ? (
              <View style={{ alignItems: "center", paddingVertical: 40 }}>
                <Ionicons name="search-outline" size={44} color={C.muted} />
                <Text style={{ color: C.muted, fontSize: 14, marginTop: 12 }}>
                  {`No professions found for "${query}"`}
                </Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => <ResultCard item={item} C={C} />}
        />
      ) : (
        /* ── SERVICES GRID ── */
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 110 }}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
        >
          {SERVICES.map((service, idx) => (
            <Animated.View
              key={service.id}
              entering={FadeInDown.delay(150 + idx * 60).springify()}
              style={{ paddingHorizontal: 20, marginTop: 12 }}
            >
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handleRequest(service)}
              >
                <View
                  style={{
                    height: CARD_HEIGHT,
                    borderRadius: 26,
                    overflow: "hidden",
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.12)",
                  }}
                >
                  <LinearGradient
                    colors={service.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Ionicons
                    name={service.icon}
                    size={150}
                    color="#ffffff"
                    style={{
                      position: "absolute",
                      right: -14,
                      top: -10,
                      opacity: 0.12,
                    }}
                  />
                  <View
                    style={{
                      flex: 1,
                      padding: 16,
                      justifyContent: "space-between",
                    }}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 14,
                        backgroundColor: "rgba(255,255,255,0.16)",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name={service.icon} size={22} color="#ffffff" />
                    </View>
                    <View
                      style={{ flexDirection: "row", alignItems: "flex-end" }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            color: "#fff",
                            fontSize: 18,
                            fontWeight: "800",
                            letterSpacing: -0.3,
                          }}
                        >
                          {service.title}
                        </Text>
                        <Text
                          style={{
                            color: "rgba(255,255,255,0.72)",
                            fontSize: 12,
                            marginTop: 2,
                          }}
                        >
                          {service.subtitle}
                        </Text>
                      </View>
                      <View
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 19,
                          backgroundColor: C.orange,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Ionicons name="arrow-forward" size={17} color="#fff" />
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
