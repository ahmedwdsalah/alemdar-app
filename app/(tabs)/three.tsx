import { CachedImage } from "@/components/CachedImage";
import { SectionTitle } from "@/components/SectionTitle";
import { Text } from "@/components/Themed";
import { useCurrency } from "@/context/CurrencyContext";
import { useWishlist, WishlistItem } from "@/context/WishlistContext";
import { useOfflineBannerVisible } from "@/hooks/useOfflineBanner";
import { t, useLocale } from "@/lib/i18n";
import { Ionicons } from "@expo/vector-icons";
import { FlashList, ListRenderItemInfo } from "@shopify/flash-list";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback } from "react";
import {
  Alert,
  View as RNView,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AMBER = "#FF6B00";
const GLASS_OK = isLiquidGlassAvailable();

type WishlistCardProps = {
  item: WishlistItem;
  onRemove: (item: WishlistItem) => void;
  isDark: boolean;
  CARD_BG: string;
  TEXT: string;
  BORDER: string;
};

function WishlistCard({
  item,
  onRemove,
  isDark,
  CARD_BG,
  TEXT,
  BORDER,
}: WishlistCardProps) {
  const router = useRouter();
  const { convertPrice } = useCurrency();
  const priceNum = parseFloat(`${item.price}.${item.dec}`);

  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      t("wishlistPage.removeTitle"),
      `Remove "${item.name}" from your wishlist?`,
      [
        { text: t("cancel"), style: "cancel" },
        {
          text: t("wishlistPage.remove"),
          style: "destructive",
          onPress: () => onRemove(item),
        },
      ],
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push({
          pathname: "/product-detail",
          params: { productId: item.id, section: item.sectionId },
        });
      }}
      style={{
        backgroundColor: CARD_BG,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: BORDER,
        padding: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 12,
      }}
    >
            <RNView
        style={{
          width: 80,
          height: 80,
          borderRadius: 16,
          backgroundColor: isDark ? "#1a2030" : "#f5f5fa",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {item.image ? (
          <CachedImage
            source={{ uri: item.image }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            recyclingKey={item.id}
          />
        ) : (
          <Ionicons name="cube-outline" size={30} color={item.accentColor} />
        )}
      </RNView>

      <RNView style={{ flex: 1 }}>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 10,
            color: item.accentColor,
            fontWeight: "800",
            letterSpacing: 0.6,
            textTransform: "uppercase",
            marginBottom: 3,
          }}
        >
          {item.sectionTitle}
        </Text>
        <Text
          numberOfLines={2}
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: TEXT,
            lineHeight: 19,
            marginBottom: 8,
          }}
        >
          {item.name}
        </Text>
        <RNView style={{ flexDirection: "row", alignItems: "center" }}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={{ fontSize: 17, fontWeight: "800", color: AMBER }}
          >
            {convertPrice(priceNum)}
          </Text>
          {item.stock ? (
            <RNView
              style={{
                marginLeft: 10,
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
              }}
            >
              <RNView
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: item.low ? AMBER : "#2ecc71",
                }}
              />
              <Text
                style={{
                  fontSize: 10,
                  color: item.low ? AMBER : "#2ecc71",
                  fontWeight: "600",
                }}
              >
                {item.stock}
              </Text>
            </RNView>
          ) : null}
        </RNView>
      </RNView>

      <TouchableOpacity
        onPress={handleRemove}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: "rgba(227,52,47,0.12)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name="heart" size={22} color="#e3342f" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

function EmptyWishlist({
  isDark,
  TEXT,
  SUBTEXT,
}: {
  isDark: boolean;
  TEXT: string;
  SUBTEXT: string;
}) {
  const router = useRouter();
  return (
    <RNView
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
      }}
    >
      <GlassView
        glassEffectStyle="regular"
        tintColor={isDark ? undefined : "rgba(0,0,0,0.05)"}
        style={{
          width: 104,
          height: 104,
          borderRadius: 52,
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
        <Ionicons name="heart-outline" size={46} color={AMBER} />
      </GlassView>
      <Text style={{ fontSize: 22, fontWeight: "800", color: TEXT }}>
        {t("wishlistPage.empty")}
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: SUBTEXT,
          textAlign: "center",
          paddingHorizontal: 40,
        }}
      >
        {t("wishlistPage.emptyDesc")}
      </Text>
      <TouchableOpacity
        onPress={() => router.push("/search")}
        activeOpacity={0.85}
        style={{
          marginTop: 8,
          backgroundColor: AMBER,
          borderRadius: 26,
          paddingHorizontal: 32,
          paddingVertical: 14,
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: "800", color: "#000" }}>
          {t("wishlistPage.browseItems")}
        </Text>
      </TouchableOpacity>
    </RNView>
  );
}

export default function WishlistScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const offlineBannerVisible = useOfflineBannerVisible();

  const PAGE_BG = isDark ? "#0d0d0d" : "#f5f5fa";
  const CARD_BG = isDark ? "#131825" : "#ffffff";
  const TEXT = isDark ? "#ffffff" : "#111111";
  const SUBTEXT = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const BORDER = isDark ? "#1e2433" : "#ebebeb";

  useLocale();
  const { items, toggleWishlist } = useWishlist();

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<WishlistItem>) => (
      <WishlistCard
        item={item}
        onRemove={toggleWishlist}
        isDark={isDark}
        CARD_BG={CARD_BG}
        TEXT={TEXT}
        BORDER={BORDER}
      />
    ),
    [toggleWishlist, isDark, CARD_BG, TEXT, BORDER],
  );

    const keyExtractor = useCallback(
    (item: WishlistItem) => `${item.sectionId}-${item.id}`,
    [],
  );

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: PAGE_BG }}
      edges={offlineBannerVisible ? [] : ["top"]}
    >
      <RNView
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 14,
          gap: 10,
        }}
      >
        <RNView style={{ flex: 1 }}>
          <SectionTitle title={t("wishlistPage.title")} />
        </RNView>
        {items.length > 0 && (
          <RNView
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 12,
              backgroundColor: "rgba(255,107,0,0.12)",
              borderWidth: 1,
              borderColor: "rgba(255,107,0,0.3)",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: AMBER }}>
              {items.length}{" "}
              {t(items.length !== 1 ? "wishlistPage.items" : "wishlistPage.item")}
            </Text>
          </RNView>
        )}
      </RNView>

      {items.length === 0 ? (
        <EmptyWishlist isDark={isDark} TEXT={TEXT} SUBTEXT={SUBTEXT} />
      ) : (
        <FlashList<WishlistItem>
          data={items}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}