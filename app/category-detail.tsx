import { CachedImage } from "@/components/CachedImage";
import { ProductCard } from "@/components/ProductCard";
import { useCurrency } from "@/context/CurrencyContext";
import { useOfflineBannerVisible } from "@/hooks/useOfflineBanner";
import { usePrefetchImages } from "@/hooks/usePrefetchImages";
import { useSectionProducts } from "@/hooks/useSectionProducts";
import { categoryIcons } from "@/lib/category-icons";
import { useLocale } from "@/lib/i18n";
import { resolveImageUrl } from "@/lib/image-url";
import { splitPrice } from "@/lib/price";
import { getSectionMeta } from "@/lib/section-meta";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { Chip, RadioButton } from "react-native-paper";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useDebounce } from "use-debounce";

const AMBER = "#FF6B00";
const GLASS_OK = isLiquidGlassAvailable();
const PAGE_SIZE = 20;
const HEADER_ROW_HEIGHT = 64;
const CHIPS_ROW_HEIGHT = 48;
const SEARCH_ROW_HEIGHT = 48;

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const sortOptions = [
  { key: "default", label: "Featured" },
  { key: "price-low", label: "Price: Low → High" },
  { key: "price-high", label: "Price: High → Low" },
];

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

function FilterChip({
  label,
  icon,
  active,
  onPress,
  isDark,
}: {
  label: string;
  icon?: IconName;
  active: boolean;
  onPress: () => void;
  isDark: boolean;
}) {
  const fg = active ? "#000000" : isDark ? "#ffffff" : "#111111";
  const base = {
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 6,
  };
  const content = (
    <>
      {icon ? <Ionicons name={icon} size={15} color={fg} /> : null}
      <Text style={{ fontSize: 13, fontWeight: "700", color: fg }}>{label}</Text>
    </>
  );

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
    >
      {active ? (
        <View style={[base, { backgroundColor: AMBER }]}>{content}</View>
      ) : (
        <GlassView
          glassEffectStyle="regular"
          tintColor={isDark ? undefined : "rgba(0,0,0,0.05)"}
          style={[
            base,
            {
              overflow: "hidden",
              borderWidth: 1,
              borderColor: "rgba(128,128,128,0.3)",
              backgroundColor: GLASS_OK
                ? undefined
                : isDark
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          {content}
        </GlassView>
      )}
    </TouchableOpacity>
  );
}

function SkeletonCard({ isDark }: { isDark: boolean }) {
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.set(withRepeat(withTiming(1, { duration: 800 }), -1, true));
  }, [opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  const block = isDark ? "#1a2030" : "#ececf1";

  return (
    <Animated.View
      style={[
        {
          flex: 1,
          borderRadius: 20,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: isDark ? "#1e2433" : "#eeeeee",
          backgroundColor: isDark ? "#131825" : "#ffffff",
        },
        pulse,
      ]}
    >
      <View style={{ aspectRatio: 1, backgroundColor: block }} />
      <View style={{ padding: 12, gap: 8 }}>
        <View style={{ height: 10, width: "40%", borderRadius: 5, backgroundColor: block }} />
        <View style={{ height: 12, width: "90%", borderRadius: 6, backgroundColor: block }} />
        <View style={{ height: 12, width: "60%", borderRadius: 6, backgroundColor: block }} />
        <View style={{ height: 22, width: "45%", borderRadius: 8, backgroundColor: block, marginTop: 6 }} />
      </View>
    </Animated.View>
  );
}

function SkeletonGrid({ isDark }: { isDark: boolean }) {
  return (
    <View style={{ paddingHorizontal: 16, gap: 12 }}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={{ flexDirection: "row", gap: 12 }}>
          <SkeletonCard isDark={isDark} />
          <SkeletonCard isDark={isDark} />
        </View>
      ))}
    </View>
  );
}

function StateMessage({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  isDark,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  isDark: boolean;
}) {
  const text = isDark ? "#ffffff" : "#111111";
  const sub = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18)}
      style={styles.center}
    >
      <GlassView
        glassEffectStyle="regular"
        tintColor={isDark ? undefined : "rgba(0,0,0,0.05)"}
        style={{
          width: 84,
          height: 84,
          borderRadius: 42,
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
        <Ionicons name={icon} size={36} color={AMBER} />
      </GlassView>
      <Text
        style={{
          fontSize: 18,
          fontWeight: "800",
          color: text,
          marginTop: 18,
          textAlign: "center",
          paddingHorizontal: 32,
        }}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={{
            fontSize: 13,
            color: sub,
            marginTop: 6,
            textAlign: "center",
            paddingHorizontal: 32,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          accessibilityRole="button"
          activeOpacity={0.85}
          style={{
            marginTop: 18,
            backgroundColor: AMBER,
            borderRadius: 24,
            paddingHorizontal: 22,
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: "#000", fontWeight: "800", fontSize: 14 }}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      ) : null}
    </Animated.View>
  );
}

export default function CategoryDetail() {
  useLocale();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const router = useRouter();
  const params = useLocalSearchParams();
  const offlineBannerVisible = useOfflineBannerVisible();
  const insets = useSafeAreaInsets();
  const { convertPrice } = useCurrency();

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["55%"], []);

  // Search bar is hidden until the header icon is tapped
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query, 200);
  const isSearching = query.trim().length > 0;
  const isDebouncing = isSearching && query.trim() !== debouncedQuery.trim();

  const [selectedSort, setSelectedSort] = useState("default");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  const section = (params.section as string) ?? "main";
  const meta = getSectionMeta(section);
  const categoryIcon = categoryIcons[section as keyof typeof categoryIcons];

  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    isFetchNextPageError,
    isRefetching,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useSectionProducts(section, { limit: PAGE_SIZE });

  const products = useMemo(
    () => data?.pages.flatMap((p) => p.data) ?? [],
    [data],
  );
  const total = data?.pages[0]?.total ?? products.length;

  usePrefetchImages(products.map((p) => p.image_filename));

  const bg = isDark ? "#000" : "#ffffff";
  const textColor = isDark ? "#fff" : "#000";
  const subText = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)";
  const inputBg = isDark ? "#1A1A1A" : "#FFFFFF";
  const inputBorder = isDark ? "#2A2A2A" : "#E8E8E8";
  const sheetBg = isDark ? "#161616" : "#FFFFFF";
  const sheetInnerBg = isDark ? "#1E1E1E" : "#F5F5F5";

  const openSearch = () => {
    setShowSearch(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const closeSearch = () => {
    Keyboard.dismiss();
    setQuery("");
    setShowSearch(false);
  };

  const openFilter = () => {
    Keyboard.dismiss();
    bottomSheetRef.current?.present();
  };
  const closeFilter = () => bottomSheetRef.current?.dismiss();
  const resetFilters = () => {
    setSelectedSort("default");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    [],
  );

  // Filtered products
  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (debouncedQuery.trim().length > 0) {
      const q = debouncedQuery.trim().toLowerCase();
      list = list.filter((item: any) =>
        (item.name ?? "").toLowerCase().includes(q),
      );
    }

    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);
    if (!isNaN(min)) {
      list = list.filter((item: any) => (Number(item.price) ?? 0) >= min);
    }
    if (!isNaN(max)) {
      list = list.filter((item: any) => (Number(item.price) ?? 0) <= max);
    }

    if (inStockOnly) {
      list = list.filter((item: any) => item.in_stock);
    }

    if (selectedSort === "price-low") {
      list.sort(
        (a: any, b: any) => (Number(a.price) ?? 0) - (Number(b.price) ?? 0),
      );
    } else if (selectedSort === "price-high") {
      list.sort(
        (a: any, b: any) => (Number(b.price) ?? 0) - (Number(a.price) ?? 0),
      );
    }

    return list;
  }, [products, debouncedQuery, minPrice, maxPrice, inStockOnly, selectedSort]);

  // Header height: title row + chips row + optional search row
  const headerTotalHeight =
    insets.top +
    HEADER_ROW_HEIGHT +
    CHIPS_ROW_HEIGHT +
    (showSearch ? 12 + SEARCH_ROW_HEIGHT + 8 : 4);

  const countLabel = isLoading ? "Loading…" : `${total} products`;

  const emptyContent = isLoading ? (
    <SkeletonGrid isDark={isDark} />
  ) : isError && products.length === 0 ? (
    <StateMessage
      icon="cloud-offline-outline"
      title="Couldn't load products"
      subtitle="Check your connection and try again."
      actionLabel="Retry"
      onAction={() => void refetch()}
      isDark={isDark}
    />
  ) : isSearching && isDebouncing ? (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={AMBER} />
      <Text style={{ color: subText, fontSize: 13, marginTop: 12 }}>
        Searching...
      </Text>
    </View>
  ) : isSearching ? (
    <StateMessage
      icon="search-outline"
      title={`No results for "${debouncedQuery}"`}
      subtitle="Try a different keyword."
      isDark={isDark}
    />
  ) : products.length > 0 ? (
    <StateMessage
      icon="funnel-outline"
      title="No matches"
      subtitle="Try changing your filters."
      actionLabel="Reset filters"
      onAction={resetFilters}
      isDark={isDark}
    />
  ) : (
    <StateMessage
      icon="cube-outline"
      title="No products here yet"
      subtitle="Check back soon."
      isDark={isDark}
    />
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView
        style={[styles.container, { backgroundColor: bg }]}
        edges={offlineBannerVisible ? [] : ["top"]}
      >
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

        <FlatList
          // Force a remount when the layout mode changes
          key={isSearching ? "list" : "grid"}
          data={filteredProducts}
          keyExtractor={(item) => `${item.section}-${item.id}`}
          numColumns={isSearching ? 1 : 2}
          columnWrapperStyle={
            isSearching ? undefined : { gap: 12, paddingHorizontal: 16 }
          }
          contentContainerStyle={{
            flexGrow: filteredProducts.length === 0 ? 1 : undefined,
            paddingBottom: 40,
            gap: isSearching ? 0 : 12,
            paddingTop: headerTotalHeight,
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          refreshing={isRefetching && !isFetchingNextPage}
          onRefresh={() => {
            void refetch();
          }}
          ItemSeparatorComponent={
            isSearching
              ? () => (
                  <View
                    style={{
                      height: 1,
                      backgroundColor: inputBorder,
                      marginLeft: 86,
                    }}
                  />
                )
              : undefined
          }
          ListHeaderComponent={
            <Animated.View
              key={isSearching ? "results-header" : "idle-header"}
              entering={FadeIn.duration(250)}
              exiting={FadeOut.duration(200)}
            >
              {!isSearching ? null : (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingHorizontal: 16,
                    paddingTop: 4,
                    paddingBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      color: textColor,
                      fontSize: 15,
                      fontWeight: "600",
                    }}
                  >
                    Results
                  </Text>
                  <Text style={{ color: subText, fontSize: 13 }}>
                    {isDebouncing ? "…" : `${filteredProducts.length} results`}
                  </Text>
                </View>
              )}
            </Animated.View>
          }
          renderItem={({ item, index }) => {
            if (!isSearching) {
              // 2-COLUMN GRID
              return (
                <Animated.View
                  entering={FadeInDown.delay(index < 8 ? index * 60 : 0)
                    .springify()
                    .damping(18)}
                  style={{ flex: 1 }}
                >
                  <ProductCard
                    product={item}
                    sectionTitle={meta.title}
                    accentColor={meta.accentColor}
                    fluid
                  />
                </Animated.View>
              );
            }

            // SINGLE COLUMN LIST (search results)
            const { whole, dec } = splitPrice(item.price);
            const rowPrice = convertPrice(parseFloat(`${whole}.${dec}`));
            const rowImage = resolveImageUrl(item.image_filename);

            return (
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push({
                    pathname: "/product-detail",
                    params: {
                      productId: String(item.id),
                      section: item.section,
                    },
                  });
                }}
                activeOpacity={0.7}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  backgroundColor: bg,
                  gap: 14,
                }}
              >
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    backgroundColor: sheetInnerBg,
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  {rowImage ? (
                    <CachedImage
                      source={{ uri: rowImage }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                      recyclingKey={String(item.id)}
                    />
                  ) : (
                    <Ionicons name="cube-outline" size={20} color={subText} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    numberOfLines={2}
                    style={{
                      fontSize: 15,
                      fontWeight: "500",
                      color: textColor,
                    }}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: subText,
                      marginTop: 2,
                    }}
                  >
                    {meta.title}
                  </Text>
                </View>
                <Text
                  style={{ fontSize: 14, fontWeight: "700", color: textColor }}
                >
                  {rowPrice}
                </Text>
              </TouchableOpacity>
            );
          }}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator
                color={AMBER}
                style={{ marginVertical: 16 }}
              />
            ) : isError && products.length > 0 ? (
              <TouchableOpacity
                onPress={() =>
                  void (isFetchNextPageError ? fetchNextPage() : refetch())
                }
                accessibilityRole="button"
                style={{ alignItems: "center", padding: 16 }}
              >
                <Text style={{ color: subText }}>
                  Couldn&apos;t load more products. Tap to retry.
                </Text>
              </TouchableOpacity>
            ) : undefined
          }
          ListEmptyComponent={emptyContent}
        />

        {/* FLOATING HEADER */}
        <BlurView
          intensity={80}
          tint={isDark ? "dark" : "light"}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10,
            paddingTop: insets.top,
            overflow: "hidden",
            borderBottomWidth: 1,
            borderBottomColor: isDark
              ? "rgba(255,255,255,0.1)"
              : "rgba(0,0,0,0.05)",
            ...(Platform.OS === "ios" && {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
            }),
            ...(Platform.OS === "android" && {
              elevation: 4,
            }),
          }}
        >
          <View style={styles.header}>
            <GlassCircle
              icon="arrow-back"
              onPress={() => router.back()}
              isDark={isDark}
            />

            <View style={styles.titleWrap}>
              <View
                style={[
                  styles.iconTile,
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.06)"
                      : "#f1f1f6",
                  },
                ]}
              >
                {categoryIcon ? (
                  <CachedImage
                    source={categoryIcon}
                    style={{ width: 38, height: 38 }}
                    contentFit="contain"
                  />
                ) : (
                  <Ionicons
                    name={meta.icon}
                    size={22}
                    color={meta.accentColor}
                  />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 20,
                    fontWeight: "800",
                    letterSpacing: -0.3,
                    color: textColor,
                  }}
                >
                  {meta.title}
                </Text>
                <Text style={{ fontSize: 12, color: subText, marginTop: 1 }}>
                  {countLabel}
                </Text>
              </View>
            </View>

            <GlassCircle
              icon={showSearch ? "close" : "search"}
              onPress={showSearch ? closeSearch : openSearch}
              isDark={isDark}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={styles.chipsRow}
          >
            <FilterChip
              icon="options-outline"
              label="Filters"
              active={false}
              onPress={openFilter}
              isDark={isDark}
            />
            <FilterChip
              label="Featured"
              active={selectedSort === "default"}
              onPress={() => setSelectedSort("default")}
              isDark={isDark}
            />
            <FilterChip
              label="Lowest price"
              active={selectedSort === "price-low"}
              onPress={() => setSelectedSort("price-low")}
              isDark={isDark}
            />
            <FilterChip
              label="Highest price"
              active={selectedSort === "price-high"}
              onPress={() => setSelectedSort("price-high")}
              isDark={isDark}
            />
            <FilterChip
              icon="checkmark-circle-outline"
              label="In stock"
              active={inStockOnly}
              onPress={() => setInStockOnly((prev) => !prev)}
              isDark={isDark}
            />
          </ScrollView>

          {/* SEARCH ROW */}
          {showSearch && (
            <Animated.View
              entering={FadeIn.duration(200)}
              exiting={FadeOut.duration(150)}
              style={[styles.searchRow, { paddingHorizontal: 16 }]}
            >
              <Animated.View
                layout={LinearTransition.duration(250)}
                style={[
                  styles.searchBar,
                  {
                    backgroundColor: inputBg,
                    borderColor: inputBorder,
                    height: SEARCH_ROW_HEIGHT,
                  },
                ]}
              >
                <Ionicons
                  name="search"
                  size={18}
                  color={subText}
                  style={{ marginRight: 10 }}
                />
                <TextInput
                  ref={inputRef}
                  style={{ flex: 1, fontSize: 15, color: textColor }}
                  placeholder="Search this category..."
                  placeholderTextColor={subText}
                  value={query}
                  onChangeText={setQuery}
                  returnKeyType="search"
                />
                <TouchableOpacity
                  onPress={openFilter}
                  style={{ marginLeft: 8 }}
                >
                  <Ionicons name="options-outline" size={20} color={AMBER} />
                </TouchableOpacity>
              </Animated.View>

              <TouchableOpacity
                onPress={closeSearch}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              >
                <Text
                  style={{
                    color: AMBER,
                    fontSize: 15,
                    fontWeight: "600",
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </BlurView>
      </SafeAreaView>

      {/* FILTER BOTTOM SHEET */}
      <BottomSheetModal
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: sheetBg }}
        handleIndicatorStyle={{ backgroundColor: inputBorder, width: 40 }}
      >
        <BottomSheetScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              color: textColor,
              marginBottom: 24,
              textAlign: "center",
            }}
          >
            Filters
          </Text>

          {/* Sort */}
          <View style={{ marginBottom: 24 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Ionicons
                name="swap-vertical-outline"
                size={16}
                color={meta.accentColor}
              />
              <Text
                style={{ fontSize: 14, fontWeight: "700", color: textColor }}
              >
                Sort By
              </Text>
            </View>
            <RadioButton.Group
              onValueChange={(val) => setSelectedSort(val)}
              value={selectedSort}
            >
              {sortOptions.map(({ key, label }) => (
                <RadioButton.Item
                  key={key}
                  label={label}
                  value={key}
                  color={meta.accentColor}
                  labelStyle={{
                    color: selectedSort === key ? meta.accentColor : textColor,
                    fontSize: 14,
                    fontWeight: selectedSort === key ? "600" : "400",
                    textAlign: "left",
                  }}
                  style={{ paddingHorizontal: 0, paddingVertical: 4 }}
                  position="trailing"
                />
              ))}
            </RadioButton.Group>
          </View>

          {/* Price range */}
          <View style={{ marginBottom: 24 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Ionicons
                name="pricetag-outline"
                size={16}
                color={meta.accentColor}
              />
              <Text
                style={{ fontSize: 14, fontWeight: "700", color: textColor }}
              >
                Price Range
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <TextInput
                style={[
                  styles.priceInput,
                  {
                    backgroundColor: inputBg,
                    borderColor: inputBorder,
                    color: textColor,
                  },
                ]}
                placeholder="Min"
                placeholderTextColor={subText}
                keyboardType="numeric"
                value={minPrice}
                onChangeText={setMinPrice}
              />
              <Text style={{ color: subText }}>–</Text>
              <TextInput
                style={[
                  styles.priceInput,
                  {
                    backgroundColor: inputBg,
                    borderColor: inputBorder,
                    color: textColor,
                  },
                ]}
                placeholder="Max"
                placeholderTextColor={subText}
                keyboardType="numeric"
                value={maxPrice}
                onChangeText={setMaxPrice}
              />
            </View>
          </View>

          {/* Availability */}
          <View style={{ marginBottom: 32 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={16}
                color={meta.accentColor}
              />
              <Text
                style={{ fontSize: 14, fontWeight: "700", color: textColor }}
              >
                Availability
              </Text>
            </View>
            <Chip
              selected={inStockOnly}
              onPress={() => setInStockOnly((prev) => !prev)}
              mode={inStockOnly ? "flat" : "outlined"}
              showSelectedCheck
              style={{
                alignSelf: "flex-start",
                backgroundColor: inStockOnly ? meta.accentColor : sheetInnerBg,
                borderColor: inStockOnly ? meta.accentColor : inputBorder,
              }}
              textStyle={{
                color: inStockOnly ? "#fff" : textColor,
                fontSize: 13,
                fontWeight: "500",
              }}
            >
              In Stock Only
            </Chip>
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={resetFilters}
              style={[styles.resetBtn, { borderColor: inputBorder }]}
            >
              <Ionicons name="refresh-outline" size={16} color={textColor} />
              <Text style={{ color: textColor, fontWeight: "600" }}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={closeFilter}
              style={[styles.applyBtn, { backgroundColor: meta.accentColor }]}
            >
              <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}>
                Apply Filters
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </BottomSheetScrollView>
      </BottomSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    height: HEADER_ROW_HEIGHT,
  },
  titleWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  chipsRow: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
    alignItems: "center",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  priceInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  resetBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  applyBtn: {
    flex: 2,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
});