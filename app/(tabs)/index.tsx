import { CachedImage } from "@/components/CachedImage";
import CurrencySwitcher from '@/components/CurrencySwitcher';
import { HomeHeaderBrand } from "@/components/HomeHeaderBrand";
import { HomeHero } from "@/components/HomeHero";
import { HomeProductSection } from "@/components/HomeProductSection";
import { RepairServiceCard } from "@/components/RepairServiceCard";
import { SectionTitle } from "@/components/SectionTitle";
import { SocialFooter } from "@/components/SocialFooter";
import { Text } from "@/components/Themed";
import { useCart } from "@/context/CartContext";
import { useOfflineBannerVisible } from "@/hooks/useOfflineBanner";
import { categoryIcons } from "@/lib/category-icons";
import { t, useLocale } from "@/lib/i18n";
import { HOME_SECTIONS } from "@/lib/section-meta";
import { Ionicons } from "@expo/vector-icons";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";

import {
  View as RNView,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  useWindowDimensions
} from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { openSheet } from "./_layout";


const AMBER = "#FF6B00";



// ⭐ CATEGORIES using categoryIcons
const categories = [
  {
    id: "1",
    nameKey: "categories.solar",
    section: "solardb",
    icon: categoryIcons.solardb,
  },
  {
    id: "2",
    nameKey: "categories.arduino",
    section: "arduino",
    icon: categoryIcons.arduino,
  },
  {
    id: "3",
    nameKey: "categories.sound",
    section: "sound",
    icon: categoryIcons.sound,
  },
  {
    id: "4",
    nameKey: "categories.batteries",
    section: "batteries",
    icon: categoryIcons.batteries,
  },
  {
    id: "5",
    nameKey: "categories.chargers",
    section: "chargers",
    icon: categoryIcons.chargers,
  },
  {
    id: "6",
    nameKey: "categories.adapters",
    section: "adapters",
    icon: categoryIcons.adapters,
  },
  {
    id: "7",
    nameKey: "categories.lamps",
    section: "lamps",
    icon: categoryIcons.lamps,
  },
  {
    id: "8",
    nameKey: "categories.mexxsun",
    section: "mexxsun",
    icon: categoryIcons.mexxsun,
  },
  {
    id: "9",
    nameKey: "categories.filaments",
    section: "filaments",
    icon: categoryIcons.filaments,
  },
  {
    id: "10",
    nameKey: "categories.tv_remotes",
    section: "tv_remotes",
    icon: categoryIcons.tv_remotes,
  },
  {
    id: "11",
    nameKey: "categories.fans",
    section: "fans",
    icon: categoryIcons.fans,
  },
  {
    id: "12",
    nameKey: "categories.electric",
    section: "electric",
    icon: categoryIcons.electric,
  },
  {
    id: "13",
    nameKey: "categories.screwdrivers",
    section: "scrawesdriver",
    icon: categoryIcons.scrawesdriver,
  },
  {
    id: "14",
    nameKey: "categories.spray_gum",
    section: "spray_gum",
    icon: categoryIcons.spray_gum,
  },
];


 // ─── CATEGORY TILE
function CategoryTile({
  icon,
  nameKey,
  onPress,
}: {
  icon: number;
  nameKey: string;
  onPress: () => void;
}) {
  const isDark = useColorScheme() === "dark";
  const TEXT = isDark ? "#ffffff" : "#111111";

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel={t(nameKey)}
      accessibilityRole="button"
      style={{ alignItems: "center", width: 80 }}
    >
      <GlassView
        glassEffectStyle="regular"
        style={{
          width: 76,
          height: 76,
          borderRadius: 23,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderWidth: 1,
          borderColor: isDark
            ? "rgba(255,255,255,0.12)"
            : "rgba(255,107,0,0.22)",
          backgroundColor: isDark
            ? "rgba(255,255,255,0.07)"
            : "rgba(255,255,255,0.88)",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: isDark ? 0.15 : 0.08,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <CachedImage
          source={icon}
          style={{ width: 62, height: 62 }}
          contentFit="contain"
        />
      </GlassView>

      <Text
        style={{
          fontSize: 10,
          fontWeight: "600",
          color: TEXT,
          textAlign: "center",
          marginTop: 7,
        }}
        numberOfLines={1}
      >
        {t(nameKey)}
      </Text>
    </TouchableOpacity>
  );
}



// brands
const brands = [
  { id: "1", name: "ARDUINO", color: "#00979d" },
  { id: "2", name: "ESPRESSIF", color: "#e3342f" },
  { id: "3", name: "MEXXSUN", color: "#10b981" },
  { id: "4", name: "WEKO", color: "#f5a623" },
  { id: "5", name: "VARTA", color: "#1d4ed8" },
  { id: "6", name: "ORION", color: "#7c3aed" },
  { id: "7", name: "MARXLOW", color: "#06b6d4" },
];

const GLASS_OK = isLiquidGlassAvailable();

function GlassIconButton({
  icon,
  onPress,
  isDark,
  badge = 0,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  isDark: boolean;
  badge?: number;
}) {
  const { width } = useWindowDimensions();
  const size = width < 390 ? 34 : 38;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <GlassView
        glassEffectStyle="regular"
        isInteractive
        tintColor={isDark ? undefined : "rgba(0,0,0,0.05)"}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(128,128,128,0.3)",
          backgroundColor: GLASS_OK
            ? undefined
            : isDark
              ? "rgba(255,255,255,0.08)"
              : "rgba(0,0,0,0.06)",
        }}
      >
        <Ionicons
          name={icon}
          size={size < 38 ? 18 : 20}
          color={isDark ? "#ffffff" : "#111111"}
        />
      </GlassView>
      {badge > 0 && (
        <RNView
          style={{
            position: "absolute",
            top: -3,
            right: -3,
            backgroundColor: "#e3342f",
            borderRadius: 9,
            minWidth: 18,
            height: 18,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 4,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: "800", color: "#fff" }}>
            {badge}
          </Text>
        </RNView>
      )}
    </TouchableOpacity>
  );
}
function SearchPill({
  isDark,
  fallbackBg,
  placeholderColor,
  placeholders,
  onPress,
}: {
  isDark: boolean;
  fallbackBg: string;
  placeholderColor: string;
  placeholders: string[];
  onPress: () => void;
}) {
  const [index, setIndex] = useState(0);
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(id);
  }, [placeholders.length]);

  return (
    <Animated.View style={[{ flex: 1 }, pressStyle]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={() =>
          scale.set(withSpring(0.97, { damping: 18, stiffness: 300 }))
        }
        onPressOut={() =>
          scale.set(withSpring(1, { damping: 18, stiffness: 300 }))
        }
      >
        <GlassView
          glassEffectStyle="regular"
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderRadius: 26,
            padding: 6,
            paddingRight: 16,
            overflow: "hidden",
            borderWidth: 1,
            borderColor: "rgba(255,107,0,0.4)",
            backgroundColor: GLASS_OK ? undefined : fallbackBg,
          }}
        >
          <RNView
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: AMBER,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 10,
            }}
          >
            <Ionicons name="search" size={18} color="#ffffff" />
          </RNView>
          <RNView
            style={{ flex: 1, height: 20, justifyContent: "center", overflow: "hidden" }}
          >
            <Animated.Text
              key={index}
              entering={FadeInDown.duration(300)}
              exiting={FadeOutUp.duration(250)}
              numberOfLines={1}
              style={{ fontSize: 13, color: placeholderColor }}
            >
              {placeholders[index]}
            </Animated.Text>
          </RNView>
        </GlassView>
      </TouchableOpacity>
    </Animated.View>
  );
}
//  MAIN COMPONENT
export default function HomeScreen() {
  useLocale();
  const router = useRouter();
  const { totalItems } = useCart();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const offlineBannerVisible = useOfflineBannerVisible();

  const PAGE_BG = isDark ? "#0d0d0d" : "#ffffff";
  const HEADER_BG = isDark ? "#0d0d0d" : "#fffefe";
  const BORDER = isDark ? "#1e2433" : "#ebebeb";
  const SEARCH_BG = isDark ? "#0B1525" : "#f0f0f5";
  const SEARCH_PH = isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)";

  // ─── RENDER ──────────────────────────────────────────────────
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: HEADER_BG }}
      edges={offlineBannerVisible ? [] : ["top"]}
    >
      {/* HEADER */}
      <RNView
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: HEADER_BG,
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: 10,
          zIndex: 999,
        }}
      >
                <HomeHeaderBrand />

        {/* ⭐ Right side icons - Language replaced with Currency Switcher */}
          <RNView style={{ flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {/* Currency Switcher (replaces Language) */}
          <CurrencySwitcher />

                    <GlassIconButton
            icon="notifications-outline"
            isDark={isDark}
            onPress={() => router.push("/notifications")}
          />
          <GlassIconButton
            icon="settings-outline"
            isDark={isDark}
            onPress={() => openSheet("settings")}
          />
          <GlassIconButton
            icon="cart-outline"
            isDark={isDark}
            badge={totalItems}
            onPress={() => router.push("/cart")}
          />
        </RNView>
      </RNView>

      {/* SEARCH */}
      <RNView
        style={{
          flexDirection: "row",
          gap: 8,
          backgroundColor: HEADER_BG,
          paddingHorizontal: 16,
          paddingBottom: 14,
        }}
      >
                        <SearchPill
          isDark={isDark}
          fallbackBg={SEARCH_BG}
          placeholderColor={SEARCH_PH}
          placeholders={[t("home.searchPlaceholder"), t("search.placeholder")]}
          onPress={() => router.push("/search")}
        />
      </RNView>

      {/* BODY */}
      <ScrollView
        style={{ flex: 1, backgroundColor: PAGE_BG }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 120 }}
      >
        {/* CATEGORIES */}
        <RNView
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 16,
            marginTop: 16,
            marginBottom: 12,
          }}
        >
           <SectionTitle title={t("home.categories")} />
        </RNView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
          style={{ marginBottom: 24 }}
        >
          {categories.map((cat) => {
            const onPress = () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push({
                pathname: "/category-detail",
                params: { section: cat.section },
              });
            };

            return (
              <CategoryTile
                key={cat.id}
                icon={cat.icon}
                nameKey={cat.nameKey}
                onPress={onPress}
              />
            );
          })}
        </ScrollView>

               {/* BANNER */}
        <HomeHero />

        {/* BRANDS */}
        <RNView
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 16,
            marginTop: 28,
            marginBottom: 12,
          }}
        >
                    <SectionTitle title={t("home.brands")} />
        </RNView>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
        >
          {brands.map((brand) => (
            <TouchableOpacity
              key={brand.id}
              style={{
                paddingHorizontal: 16,
                height: 34,
                backgroundColor: PAGE_BG,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: isDark ? AMBER : "#0d0d0d",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
              }}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({
                  pathname: "/search",
                  params: { query: brand.name },
                });
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: isDark ? AMBER : "#0d0d0d",
                  letterSpacing: 0.8,
                }}
              >
                {brand.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* DIVIDER */}
        <RNView
          style={{
            height: 1,
            backgroundColor: BORDER,
            marginHorizontal: 16,
            marginTop: 28,
            marginBottom: 28,
          }}
        />

        {/* PRODUCT SECTIONS (live API) */}
        <HomeProductSection sectionKey={HOME_SECTIONS[0]} />

                <RepairServiceCard />

        {HOME_SECTIONS.slice(1).map((key) => (
          <HomeProductSection key={key} sectionKey={key} />
        ))}

        {/* SOCIAL FOOTER */}
                <SocialFooter />
      </ScrollView>
    </SafeAreaView>
  );
}