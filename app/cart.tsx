import { CachedImage } from "@/components/CachedImage";
import { Text } from "@/components/Themed";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useOfflineBannerVisible } from "@/hooks/useOfflineBanner";
import { usePlaceOrder } from "@/hooks/usePlaceOrder";
import { formatCartItemsForOrder } from "@/lib/cart-order";
import { t, useLocale } from "@/lib/i18n";
import { loadDeliveryProfile } from "@/lib/profile-storage";
import { Ionicons } from "@expo/vector-icons";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import type React from "react";
import {
  ActivityIndicator,
  Alert,
  View as RNView,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const AMBER = "#FF6B00";
const GLASS_OK = isLiquidGlassAvailable();

type IconName = React.ComponentProps<typeof Ionicons>["name"];

function GlassCircle({
  icon,
  onPress,
  isDark,
}: {
  icon: IconName;
  onPress: () => void;
  isDark: boolean;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <GlassView
        glassEffectStyle="regular"
        isInteractive
        tintColor={isDark ? undefined : "rgba(0,0,0,0.05)"}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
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
        <Ionicons name={icon} size={20} color={isDark ? "#ffffff" : "#111111"} />
      </GlassView>
    </TouchableOpacity>
  );
}

export default function CartScreen() {
  const router = useRouter();
  useLocale();
  const {
    items,
    removeFromCart,
    updateQty,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();
  const { convertPrice } = useCurrency();
  const { mutate: placeOrder, isPending: isPlacingOrder } = usePlaceOrder();
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const offlineBannerVisible = useOfflineBannerVisible();

  const PAGE_BG = isDark ? "#0d0d0d" : "#f5f5fa";
  const CARD_BG = isDark ? "#131825" : "#ffffff";
  const TEXT = isDark ? "#ffffff" : "#111111";
  const SUBTEXT = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const BORDER = isDark ? "#1e2433" : "#ebebeb";
  const TILE_BG = isDark ? "#1a2030" : "#f5f5fa";
  const STEPPER_BG = isDark ? "rgba(255,255,255,0.08)" : "#f0f0f5";

  const handlePlaceOrder = async () => {
    const profile = await loadDeliveryProfile();
    const fullAddress = [profile?.address, profile?.flat]
      .filter(Boolean)
      .join(", ");

    if (!profile?.phone) {
      Alert.alert(t("cart.missingAddress"), undefined, [
        {
          text: t("cart.addAddress"),
          onPress: () => router.push("/address-edit"),
        },
        { text: t("search.cancel"), style: "cancel" },
      ]);
      return;
    }

    const total = totalPrice.toFixed(2);
    placeOrder(
      {
        phone: profile.phone,
        name: profile.name || "Customer",
        address: fullAddress,
        city: profile.city || "Lefkoşa",
        total,
        discountedTotal: total,
        cartItemsFormatted: formatCartItemsForOrder(items),
      },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          clearCart();
          Alert.alert(t("cart.placeOrder"), t("cart.orderSuccess"));
        },
        onError: (error) => {
          Alert.alert(t("cart.orderFailed"), error.message);
        },
      },
    );
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: PAGE_BG }}
      edges={offlineBannerVisible ? ["bottom"] : ["top", "bottom"]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* HEADER */}
      <RNView
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <GlassCircle
          icon="arrow-back"
          onPress={() => router.back()}
          isDark={isDark}
        />
        <RNView style={{ alignItems: "center" }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "800",
              letterSpacing: -0.3,
              color: TEXT,
            }}
          >
            {t("cart.title")}
          </Text>
          {totalItems > 0 && (
            <Text style={{ fontSize: 12, color: SUBTEXT, marginTop: 1 }}>
              {totalItems} {t(totalItems !== 1 ? "cart.items" : "cart.item")}
            </Text>
          )}
        </RNView>
        {items.length > 0 ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              clearCart();
            }}
          >
            <GlassView
              glassEffectStyle="regular"
              isInteractive
              tintColor="rgba(227,52,47,0.18)"
              style={{
                height: 40,
                borderRadius: 20,
                paddingHorizontal: 14,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                borderWidth: 1,
                borderColor: "rgba(227,52,47,0.4)",
                backgroundColor: GLASS_OK ? undefined : "rgba(227,52,47,0.12)",
              }}
            >
              <Text
                style={{ fontSize: 13, color: "#e3342f", fontWeight: "700" }}
              >
                {t("cart.clear")}
              </Text>
            </GlassView>
          </TouchableOpacity>
        ) : (
          <RNView style={{ width: 40 }} />
        )}
      </RNView>

      <RNView style={{ flex: 1 }}>
        {items.length === 0 ? (
          <Animated.View
            entering={FadeInDown.springify().damping(18)}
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
              <Ionicons name="cart-outline" size={46} color={AMBER} />
            </GlassView>
            <Text style={{ fontSize: 22, fontWeight: "800", color: TEXT }}>
              {t("cart.empty")}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: SUBTEXT,
                textAlign: "center",
                paddingHorizontal: 40,
              }}
            >
              {t("cart.emptyDesc")}
            </Text>
            <TouchableOpacity
              onPress={() => router.back()}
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
                {t("cart.startShopping")}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingTop: 8,
                gap: 12,
                paddingBottom: 230,
              }}
            >
              {items.map((item, index) => {
                const itemPrice = parseFloat(`${item.price}.${item.dec}`);
                return (
                  <Animated.View
                    key={`${item.categoryId}-${item.id}`}
                    entering={FadeInDown.delay(Math.min(index, 6) * 50)
                      .springify()
                      .damping(18)}
                    exiting={FadeOutLeft.duration(220)}
                    layout={LinearTransition.springify().damping(20)}
                    style={{
                      backgroundColor: CARD_BG,
                      borderRadius: 22,
                      borderWidth: 1,
                      borderColor: BORDER,
                      padding: 12,
                      flexDirection: "row",
                      gap: 12,
                    }}
                  >
                    <RNView
                      style={{
                        width: 88,
                        height: 88,
                        borderRadius: 16,
                        backgroundColor: TILE_BG,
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
                        <Ionicons
                          name="image-outline"
                          size={28}
                          color={
                            isDark
                              ? "rgba(255,255,255,0.08)"
                              : "rgba(0,0,0,0.08)"
                          }
                        />
                      )}
                    </RNView>

                    <RNView style={{ flex: 1, justifyContent: "space-between" }}>
                      <RNView
                        style={{
                          flexDirection: "row",
                          alignItems: "flex-start",
                          gap: 8,
                        }}
                      >
                        <RNView style={{ flex: 1 }}>
                          <Text
                            numberOfLines={1}
                            style={{
                              fontSize: 10,
                              color: AMBER,
                              fontWeight: "800",
                              letterSpacing: 0.6,
                              textTransform: "uppercase",
                              marginBottom: 3,
                            }}
                          >
                            {item.categoryTitle}
                          </Text>
                          <Text
                            numberOfLines={2}
                            style={{
                              fontSize: 14,
                              fontWeight: "600",
                              color: TEXT,
                              lineHeight: 19,
                            }}
                          >
                            {item.name}
                          </Text>
                        </RNView>
                        <TouchableOpacity
                          onPress={() => {
                            Haptics.impactAsync(
                              Haptics.ImpactFeedbackStyle.Light,
                            );
                            removeFromCart(item.id, item.categoryId);
                          }}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 16,
                            backgroundColor: "rgba(227,52,47,0.12)",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={16}
                            color="#e3342f"
                          />
                        </TouchableOpacity>
                      </RNView>

                      <RNView
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginTop: 8,
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.7}
                          style={{
                            flex: 1,
                            marginRight: 8,
                            fontSize: 17,
                            fontWeight: "800",
                            color: AMBER,
                          }}
                        >
                          {convertPrice(itemPrice)}
                        </Text>
                        <RNView
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            backgroundColor: STEPPER_BG,
                            borderRadius: 18,
                            height: 36,
                            overflow: "hidden",
                          }}
                        >
                          <TouchableOpacity
                            onPress={() => {
                              Haptics.impactAsync(
                                Haptics.ImpactFeedbackStyle.Light,
                              );
                              updateQty(
                                item.id,
                                item.categoryId,
                                item.quantity - 1,
                              );
                            }}
                            style={{
                              width: 34,
                              height: 36,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Ionicons name="remove" size={16} color={TEXT} />
                          </TouchableOpacity>
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: "800",
                              color: TEXT,
                              minWidth: 22,
                              textAlign: "center",
                            }}
                          >
                            {item.quantity}
                          </Text>
                          <TouchableOpacity
                            onPress={() => {
                              Haptics.impactAsync(
                                Haptics.ImpactFeedbackStyle.Light,
                              );
                              updateQty(
                                item.id,
                                item.categoryId,
                                item.quantity + 1,
                              );
                            }}
                            style={{
                              width: 34,
                              height: 36,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Ionicons name="add" size={16} color={TEXT} />
                          </TouchableOpacity>
                        </RNView>
                      </RNView>
                    </RNView>
                  </Animated.View>
                );
              })}
            </ScrollView>

            {/* FLOATING GLASS SUMMARY */}
            <RNView
              style={{ position: "absolute", left: 12, right: 12, bottom: 8 }}
            >
              <GlassView
                glassEffectStyle="regular"
                style={{
                  borderRadius: 32,
                  padding: 16,
                  overflow: "hidden",
                  borderWidth: 1,
                  borderColor: "rgba(128,128,128,0.25)",
                  backgroundColor: GLASS_OK
                    ? undefined
                    : isDark
                      ? "rgba(20,26,40,0.97)"
                      : "rgba(255,255,255,0.97)",
                }}
              >
                <RNView
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    marginBottom: 14,
                  }}
                >
                  <RNView style={{ gap: 3 }}>
                    <Text style={{ fontSize: 13, color: SUBTEXT }}>
                      {t("cart.subtotal")} · {totalItems}{" "}
                      {t(totalItems !== 1 ? "cart.items" : "cart.item")}
                    </Text>
                    <Text style={{ fontSize: 13, color: SUBTEXT }}>
                      {t("cart.delivery")}{" "}
                      <Text style={{ color: "#2ecc71", fontWeight: "700" }}>
                        {t("cart.freeDelivery")}
                      </Text>
                    </Text>
                  </RNView>
                  <Text
                    style={{
                      fontSize: 26,
                      fontWeight: "900",
                      letterSpacing: -0.5,
                      color: TEXT,
                    }}
                  >
                    {convertPrice(totalPrice)}
                  </Text>
                </RNView>

                <TouchableOpacity
                  onPress={handlePlaceOrder}
                  disabled={isPlacingOrder}
                  activeOpacity={0.85}
                  style={{ opacity: isPlacingOrder ? 0.7 : 1 }}
                >
                  <LinearGradient
                    colors={["#FF8A3D", "#FF6B00"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      height: 56,
                      borderRadius: 28,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    {isPlacingOrder ? (
                      <ActivityIndicator size="small" color="#000" />
                    ) : (
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={20}
                        color="#000"
                      />
                    )}
                    <Text
                      style={{ fontSize: 16, fontWeight: "800", color: "#000" }}
                    >
                      {isPlacingOrder
                        ? t("cart.placingOrder")
                        : t("cart.placeOrder")}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </GlassView>
            </RNView>
          </>
        )}
      </RNView>
    </SafeAreaView>
  );
}