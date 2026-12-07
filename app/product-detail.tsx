import { CachedImage } from "@/components/CachedImage";
import { ProductCard } from "@/components/ProductCard";
import { Text } from "@/components/Themed";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useWishlist } from "@/context/WishlistContext";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useOfflineBannerVisible } from "@/hooks/useOfflineBanner";
import { usePrefetchImages } from "@/hooks/usePrefetchImages";
import { useProductDetail } from "@/hooks/useProductDetail";
import { useSimilarProducts } from "@/hooks/useSimilarProducts";
import { t, useLocale } from "@/lib/i18n";
import { resolveImageUrl } from "@/lib/image-url";
import { splitPrice } from "@/lib/price";
import { getSectionMeta } from "@/lib/section-meta";
import { BouncyAccordion } from "@/src/shared/ui/molecules/bouncy-accordion";
import { Feather, Ionicons } from "@expo/vector-icons";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, type ComponentProps, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  View as RNView,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AMBER = "#FF6B00";
const GLASS_OK = isLiquidGlassAvailable();

type GlassButtonProps = {
  onPress: () => void;
  children: ReactNode;
  isDark: boolean;
  badge?: number;
  size?: number;
};

function GlassButton({
  onPress,
  children,
  badge = 0,
  size = 44,
}: GlassButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <GlassView
        glassEffectStyle="regular"
        colorScheme="dark"
        tintColor="rgba(0,0,0,0.45)"
        isInteractive
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: GLASS_OK ? undefined : "rgba(0,0,0,0.55)",
        }}
      >
        {children}
      </GlassView>
      {badge > 0 && (
        <RNView
          style={{
            position: "absolute",
            top: -2,
            right: -2,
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

type ChipProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  bg: string;
  color: string;
};

function Chip({ icon, label, bg, color }: ChipProps) {
  return (
    <RNView
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: bg,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 7,
      }}
    >
      <Ionicons name={icon} size={14} color={color} />
      <Text style={{ fontSize: 12, fontWeight: "600", color }}>{label}</Text>
    </RNView>
  );
}

export default function ProductDetail() {
  useLocale();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addToCart, totalItems } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { convertPrice } = useCurrency();
  const isDark = useColorScheme() === "dark";
  const offlineBannerVisible = useOfflineBannerVisible();

  const productId = (params.productId as string) ?? "";
  const section = (params.section as string) ?? "main";
  const numericId = Number(productId);
  const detailId = Number.isInteger(numericId) ? numericId : null;
  const meta = getSectionMeta(section);
  const {
    data: product,
    isLoading: productLoading,
    isError: productError,
    fetchStatus: productFetchStatus,
    refetch: refetchProduct,
  } = useProductDetail(section, detailId);
  const isOnline = useIsOnline();
  const productUnavailableOffline =
    !product && !isOnline && productFetchStatus === "paused";
  const { data: similar } = useSimilarProducts(section, detailId);
  const relatedProducts = similar?.data ?? [];
  usePrefetchImages(relatedProducts.map((p) => p.image_filename));

  const name = product?.name ?? "Product";
  const priceRaw = product?.price ?? "";
  const image = resolveImageUrl(product?.image_filename) ?? "";
  const category = product?.category ?? "";
  const { whole, dec } = splitPrice(priceRaw);
  const priceInUSD = parseFloat(`${whole}.${dec}`);
   const wished = isWishlisted(productId, section);

  const [, setAdded] = useState(false);
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [fadeAnim] = useState(() => new Animated.Value(0));

  const PAGE_BG = isDark ? "#131825" : "#ffffff";
  const CARD_BG = isDark ? "#1a2030" : "#f5f5fa";
  const TEXT = isDark ? "#ffffff" : "#111111";
  const SUBTEXT = isDark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.4)";
  const SKELETON = isDark ? "#1e2433" : "#e5e5ea";

  const detailRows = [
    { label: t("product.category"), value: category || meta.title },
    {
      label: t("product.sku"),
      value: `AT-${section.toUpperCase()}-${productId.padStart(3, "0")}`,
    },
    { label: t("product.shipping"), value: t("product.shippingValue") },
  ];

  const handleAddToCart = () => {
    if (!product) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addToCart({
      id: productId,
      name,
      price: whole,
      dec,
      categoryId: section,
      categoryTitle: meta.title,
      image: image || undefined,
    });
    setAdded(true);
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.92,
        useNativeDriver: true,
        speed: 30,
        bounciness: 10,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 30,
        bounciness: 14,
      }),
    ]).start();
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.delay(1500),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setAdded(false));
  };

  const handleWishlist = () => {
    if (!product) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleWishlist({
      id: productId,
      name,
      price: whole,
      dec,
      stock: "",
      low: false,
      sectionId: section,
      sectionTitle: meta.title,
      accentColor: meta.accentColor,
            image: image || undefined,
    });
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: PAGE_BG }}
      edges={offlineBannerVisible ? ["bottom"] : ["top", "bottom"]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {productUnavailableOffline ? (
        <>
          <RNView
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              flexDirection: "row",
            }}
          >
            <GlassButton onPress={() => router.back()} isDark={isDark}>
              <Ionicons name="arrow-back" size={22} color="#ffffff" />
            </GlassButton>
          </RNView>
          <RNView
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 32,
              gap: 16,
            }}
          >
            <Feather name="wifi-off" size={48} color={SUBTEXT} />
            <Text
              style={{
                color: TEXT,
                fontSize: 16,
                fontWeight: "700",
                textAlign: "center",
              }}
            >
              {t("offline.productUnavailable")}
            </Text>
            <TouchableOpacity
              onPress={() => refetchProduct()}
              style={{
                backgroundColor: AMBER,
                borderRadius: 10,
                paddingHorizontal: 18,
                paddingVertical: 10,
              }}
            >
              <Text style={{ color: "#000", fontWeight: "800" }}>Retry</Text>
            </TouchableOpacity>
          </RNView>
        </>
      ) : (
        <>
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 130 }}
          >
            {/* HERO IMAGE WITH GLASS BUTTONS */}
            <RNView
              style={{
                marginHorizontal: 16,
                marginTop: 8,
                height: 340,
                borderRadius: 28,
                overflow: "hidden",
                backgroundColor: CARD_BG,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {productLoading ? (
                <ActivityIndicator size="large" color={meta.accentColor} />
              ) : image ? (
                <CachedImage
                  source={{ uri: image }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                  recyclingKey={productId}
                />
              ) : (
                <Ionicons
                  name="image-outline"
                  size={80}
                  color={isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"}
                />
              )}

              <RNView
                style={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  right: 12,
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <GlassButton onPress={() => router.back()} isDark={isDark}>
                  <Ionicons name="arrow-back" size={22} color="#ffffff" />
                </GlassButton>
                <RNView style={{ flexDirection: "row", gap: 10 }}>
                  <GlassButton onPress={handleWishlist} isDark={isDark}>
                    <Ionicons
                      name={wished ? "heart" : "heart-outline"}
                      size={22}
                      color={wished ? "#e8375a" : "#ffffff"}
                    />
                  </GlassButton>
                  <GlassButton
                    onPress={() => router.push("/cart")}
                    isDark={isDark}
                    badge={totalItems}
                  >
                    <Ionicons name="cart-outline" size={22} color="#ffffff" />
                  </GlassButton>
                </RNView>
              </RNView>
            </RNView>

            <RNView style={{ paddingHorizontal: 20, paddingTop: 20 }}>
              {productLoading ? (
                <>
                  <RNView
                    style={{
                      height: 30,
                      width: "85%",
                      borderRadius: 8,
                      backgroundColor: SKELETON,
                      marginBottom: 14,
                    }}
                  />
                  <RNView
                    style={{
                      height: 40,
                      width: 150,
                      borderRadius: 8,
                      backgroundColor: SKELETON,
                      marginBottom: 24,
                    }}
                  />
                </>
              ) : productError ? (
                <RNView
                  style={{ alignItems: "center", paddingVertical: 24, gap: 12 }}
                >
                  <Ionicons
                    name="alert-circle-outline"
                    size={36}
                    color={SUBTEXT}
                  />
                  <Text
                    style={{ color: TEXT, fontSize: 16, fontWeight: "700" }}
                  >
                    Failed to load product
                  </Text>
                  <TouchableOpacity
                    onPress={() => refetchProduct()}
                    style={{
                      backgroundColor: AMBER,
                      borderRadius: 10,
                      paddingHorizontal: 18,
                      paddingVertical: 10,
                    }}
                  >
                    <Text style={{ color: "#000", fontWeight: "800" }}>
                      Retry
                    </Text>
                  </TouchableOpacity>
                </RNView>
              ) : (
                <>
                  <RNView
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 8,
                      marginBottom: 14,
                    }}
                  >
                    <Chip
                      icon="pricetag-outline"
                      label={category || meta.title}
                      bg={CARD_BG}
                      color={TEXT}
                    />
                    <Chip
                      icon="flash-outline"
                      label={t("product.shippingValue")}
                      bg={CARD_BG}
                      color={AMBER}
                    />
                  </RNView>

                  <Text
                    style={{
                      fontSize: 26,
                      fontWeight: "800",
                      color: TEXT,
                      lineHeight: 32,
                      letterSpacing: -0.5,
                      marginBottom: 10,
                    }}
                  >
                    {name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 30,
                      fontWeight: "800",
                      color: AMBER,
                      marginBottom: 28,
                    }}
                  >
                    {convertPrice(priceInUSD)}
                  </Text>

                   <BouncyAccordion.Root
                    defaultValue="details"
                    collapsible
                    style={{ marginBottom: 28 }}
                  >
                    <BouncyAccordion.Item
                      value="details"
                      style={{ backgroundColor: CARD_BG }}
                    >
                      <BouncyAccordion.Trigger>
                        <BouncyAccordion.Trigger.Icon>
                          <Ionicons
                            name="information-circle-outline"
                            size={20}
                            color={TEXT}
                          />
                        </BouncyAccordion.Trigger.Icon>
                        <BouncyAccordion.Trigger.Label style={{ color: TEXT }}>
                          {t("product.details")}
                        </BouncyAccordion.Trigger.Label>
                      </BouncyAccordion.Trigger>
                      <BouncyAccordion.Content>
                        <RNView>
                          {detailRows.slice(0, 2).map((row) => (
                            <RNView
                              key={row.label}
                              style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                paddingVertical: 8,
                              }}
                            >
                              <Text style={{ fontSize: 14, color: SUBTEXT }}>
                                {row.label}
                              </Text>
                              <Text
                                style={{
                                  fontSize: 14,
                                  fontWeight: "600",
                                  color: TEXT,
                                }}
                              >
                                {row.value}
                              </Text>
                            </RNView>
                          ))}
                        </RNView>
                      </BouncyAccordion.Content>
                    </BouncyAccordion.Item>
                    <BouncyAccordion.Item
                      value="shipping"
                      style={{ backgroundColor: CARD_BG }}
                    >
                      <BouncyAccordion.Trigger>
                        <BouncyAccordion.Trigger.Icon>
                          <Ionicons name="cube-outline" size={20} color={TEXT} />
                        </BouncyAccordion.Trigger.Icon>
                        <BouncyAccordion.Trigger.Label style={{ color: TEXT }}>
                          {t("product.shipping")}
                        </BouncyAccordion.Trigger.Label>
                      </BouncyAccordion.Trigger>
                      <BouncyAccordion.Content>
                        <Text
                          style={{ fontSize: 15, lineHeight: 24, color: SUBTEXT }}
                        >
                          {t("product.shippingValue")}
                        </Text>
                      </BouncyAccordion.Content>
                    </BouncyAccordion.Item>
                  </BouncyAccordion.Root>
                </>
              )}

              {relatedProducts.length > 0 && (
                <RNView style={{ marginBottom: 24 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      color: SUBTEXT,
                      fontWeight: "600",
                      letterSpacing: 0.8,
                      textTransform: "uppercase",
                      marginBottom: 14,
                    }}
                  >
                    {t("product.moreFrom", { title: meta.title })}
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 4 }}
                  >
                    {relatedProducts.map((rel) => (
                      <ProductCard
                        key={`${rel.section}-${rel.id}`}
                        product={rel}
                        sectionTitle={meta.title}
                        accentColor={meta.accentColor}
                        width={148}
                      />
                    ))}
                  </ScrollView>
                </RNView>
              )}
            </RNView>
          </ScrollView>

          {/* FLOATING GLASS BOTTOM BAR */}
          <RNView
            style={{ position: "absolute", left: 16, right: 16, bottom: 8 }}
          >
            <Animated.View
              style={{
                opacity: fadeAnim,
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <RNView
                style={{
                  backgroundColor: "#1F883D",
                  borderRadius: 999,
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                }}
              >
                <Text
                  style={{ fontSize: 12, color: "#fff", fontWeight: "700" }}
                >
                  ✓ {t("product.addedToCart")}
                </Text>
              </RNView>
            </Animated.View>
            <GlassView
              glassEffectStyle="regular"
              style={{
                borderRadius: 32,
                padding: 10,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                overflow: "hidden",
                backgroundColor: GLASS_OK
                  ? undefined
                  : isDark
                    ? "rgba(30,36,51,0.96)"
                    : "rgba(255,255,255,0.96)",
              }}
            >
              <RNView style={{ paddingLeft: 12 }}>
                <Text style={{ fontSize: 20, fontWeight: "800", color: TEXT }}>
                  {productLoading ? "..." : convertPrice(priceInUSD)}
                </Text>
              </RNView>
              <Animated.View
                style={{ flex: 1, transform: [{ scale: scaleAnim }] }}
              >
                <TouchableOpacity
                  onPress={handleAddToCart}
                  disabled={!product || productLoading || productError}
                  activeOpacity={0.85}
                  style={{
                    backgroundColor:
                      product && !productError ? AMBER : "#666",
                    borderRadius: 26,
                    height: 52,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ fontSize: 15, fontWeight: "800", color: "#000" }}
                  >
                    {productLoading ? "..." : t("addToCart")}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </GlassView>
          </RNView>
        </>
      )}
    </SafeAreaView>
  );
}