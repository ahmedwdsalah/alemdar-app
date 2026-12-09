import { currencies, useCurrency } from "@/context/CurrencyContext";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const AMBER = "#FF6B00";
const GLASS_OK = isLiquidGlassAvailable();

export default function CurrencySwitcher() {
  const [visible, setVisible] = useState(false);
  const {
    currency,
    setCurrency,
    refreshRates,
    lastUpdated,
    isLoading,
    isUsingFallback,
  } = useCurrency();
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width < 390;

  const textColor = isDark ? "#FFFFFF" : "#111111";
  const subTextColor = isDark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.5)";
  const rowBg = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)";
  const circleBg = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.07)";
  const sheetFallback = isDark ? "#1C1C1E" : "#FFFFFF";

  const handleCurrencySelect = (cur: (typeof currencies)[0]) => {
    Haptics.selectionAsync();
    setCurrency({ ...cur, rate: 1 });
    setVisible(false);
  };

  const statusText = isLoading
    ? "Loading rates..."
    : isUsingFallback
      ? "Using cached rates (offline)"
      : `Updated: ${lastUpdated || "Today"}`;

  return (
    <>
      <TouchableOpacity onPress={() => setVisible(true)} activeOpacity={0.8}>
        <GlassView
          glassEffectStyle="regular"
          isInteractive
          tintColor={isDark ? undefined : "rgba(0,0,0,0.05)"}
          style={[
            styles.pill,
            compact && styles.pillCompact,
            {
              backgroundColor: GLASS_OK
                ? undefined
                : isDark
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(0,0,0,0.06)",
            },
          ]}
        >
          <Text style={[styles.pillSymbol, { color: textColor }]}>
            {currency.symbol}
          </Text>
          <Ionicons name="chevron-down" size={12} color={subTextColor} />
        </GlassView>
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.root}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setVisible(false)}
          >
            <BlurView
              intensity={25}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: "rgba(0,0,0,0.35)" },
              ]}
            />
          </Pressable>

          <View
            style={{
              paddingHorizontal: 12,
              paddingBottom: Math.max(insets.bottom, 12),
            }}
          >
            <GlassView
              glassEffectStyle="regular"
              style={[
                styles.sheet,
                { backgroundColor: GLASS_OK ? undefined : sheetFallback },
              ]}
            >
              <View
                style={[
                  styles.grabber,
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.25)"
                      : "rgba(0,0,0,0.2)",
                  },
                ]}
              />

              <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: textColor }]}>
                  Select Currency
                </Text>
                <TouchableOpacity
                  onPress={() => setVisible(false)}
                  style={[styles.closeBtn, { backgroundColor: circleBg }]}
                >
                  <Ionicons name="close" size={18} color={textColor} />
                </TouchableOpacity>
              </View>

              <Text
                style={[
                  styles.status,
                  { color: isUsingFallback ? AMBER : subTextColor },
                ]}
              >
                {statusText}
              </Text>

              {currencies.map((cur) => {
                const isSelected = currency.code === cur.code;
                return (
                  <TouchableOpacity
                    key={cur.code}
                    onPress={() => handleCurrencySelect(cur)}
                    activeOpacity={0.8}
                    style={[
                      styles.row,
                      {
                        backgroundColor: isSelected
                          ? "rgba(255,107,0,0.14)"
                          : rowBg,
                        borderColor: isSelected ? AMBER : "transparent",
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.symbolCircle,
                        { backgroundColor: isSelected ? AMBER : circleBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.symbol,
                          { color: isSelected ? "#ffffff" : textColor },
                        ]}
                      >
                        {cur.symbol}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.label, { color: textColor }]}>
                        {cur.label}
                      </Text>
                      <Text style={[styles.code, { color: subTextColor }]}>
                        {cur.code}
                      </Text>
                    </View>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color={AMBER}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                onPress={() => refreshRates()}
                style={styles.refreshButton}
              >
                <Ionicons
                  name="refresh-outline"
                  size={18}
                  color={subTextColor}
                />
                <Text style={[styles.refreshText, { color: subTextColor }]}>
                  {isLoading ? "Updating..." : "Refresh Rates"}
                </Text>
              </TouchableOpacity>
            </GlassView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 38,
    minWidth: 52,
    borderRadius: 19,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(128,128,128,0.3)",
  },
  pillCompact: {
    height: 34,
    minWidth: 46,
    borderRadius: 17,
    paddingHorizontal: 10,
  },
  pillSymbol: {
    fontSize: 16,
    fontWeight: "700",
  },
  root: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderRadius: 32,
    padding: 20,
    paddingTop: 10,
    overflow: "hidden",
  },
  grabber: {
    alignSelf: "center",
    width: 40,
    height: 5,
    borderRadius: 3,
    marginBottom: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  status: {
    fontSize: 12,
    marginBottom: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  symbolCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  symbol: {
    fontSize: 20,
    fontWeight: "800",
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
  },
  code: {
    fontSize: 12,
    marginTop: 1,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginTop: 2,
  },
  refreshText: {
    fontSize: 13,
    fontWeight: "600",
  },
});