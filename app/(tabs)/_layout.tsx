import LanguageSheet from "@/components/LanguageSheet";
import OnboardingSheet from "@/components/OnboardingSheet";
import PrivacySheet from "@/components/PrivacySheet";
import SettingsSheet from "@/components/SettingsSheet";
import { useColorScheme } from "@/components/useColorScheme";
import BottomSheet, { type BottomSheetMethods } from "@devvie/bottom-sheet";
import { Ionicons } from "@expo/vector-icons";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeTabs } from "expo-router/native-tabs";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

const ONBOARDING_KEY = "onboarding_done_v5"; // bump it to the next number for the boarding flow to appear v5 to v6

let _set: ((s: string | null) => void) | null = null;
export const openSheet = (s: string) => _set?.(s);
export const closeSheets = () => _set?.(null);

let _showConfirm: ((s: string | null) => void) | null = null;
export const showServiceConfirm = (s: string) => _showConfirm?.(s);
export const hideServiceConfirm = () => _showConfirm?.(null);

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [sheet, setSheet] = useState<string | null>(null);
  const [confirmService, setConfirmService] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const serviceSheetRef = useRef<BottomSheetMethods>(null);

  useEffect(() => {
    _set = setSheet;
    _showConfirm = setConfirmService;
  }, []);

  useEffect(() => {
    (async () => {
      const done = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (!done) setShowOnboarding(true);
    })();
  }, []);

  useEffect(() => {
    if (confirmService) {
      serviceSheetRef.current?.open();
    } else {
      serviceSheetRef.current?.close();
    }
  }, [confirmService]);

  const handleOnboardingClose = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
    setShowOnboarding(false);
  };

  const ACTIVE_COLOR = "#FF6B00";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <StatusBar style={isDark ? "light" : "dark"} />
        <NativeTabs tintColor={ACTIVE_COLOR} minimizeBehavior="onScrollDown">
          <NativeTabs.Trigger name="index">
            <NativeTabs.Trigger.Icon
              sf={{ default: "storefront", selected: "storefront.fill" }}
              md="home"
            />
            <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="search">
            <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
            <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="three">
            <NativeTabs.Trigger.Icon
              sf={{ default: "heart", selected: "heart.fill" }}
              md="favorite"
            />
            <NativeTabs.Trigger.Label>Wishlist</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="models">
            <NativeTabs.Trigger.Icon
              sf={{ default: "cube", selected: "cube.fill" }}
              md="view_in_ar"
            />
            <NativeTabs.Trigger.Label>3D Models</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
          <NativeTabs.Trigger name="center">
            <NativeTabs.Trigger.Icon sf="headphones" md="headset_mic" />
            <NativeTabs.Trigger.Label>Services</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        </NativeTabs>
        <PrivacySheet visible={sheet === "privacy"} onClose={closeSheets} />
        <LanguageSheet visible={sheet === "language"} onClose={closeSheets} />
        <SettingsSheet visible={sheet === "settings"} onClose={closeSheets} />
        <OnboardingSheet
          visible={showOnboarding}
          onClose={handleOnboardingClose}
        />
        <BottomSheet
          ref={serviceSheetRef}
          height={320}
          style={{
            backgroundColor: "#101928",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
          }}
          closeOnDragDown
          closeOnBackdropPress
          onClose={hideServiceConfirm}
        >
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 24,
              gap: 12,
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: "#1F883D20",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="checkmark-circle" size={44} color="#1F883D" />
            </View>
            <Text style={{ color: "#fff", fontSize: 20, fontWeight: "700" }}>
              Request Sent
            </Text>
            <Text
              style={{ color: "#A9AEC0", fontSize: 14, textAlign: "center" }}
            >
              {confirmService
                ? `Your ${confirmService.toLowerCase()} service request has been submitted. We'll connect you with a professional shortly.`
                : "We'll connect you with a professional shortly."}
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={hideServiceConfirm}
              style={{
                marginTop: 8,
                backgroundColor: "#FF6B00",
                borderRadius: 14,
                paddingHorizontal: 32,
                paddingVertical: 14,
                width: "100%",
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontSize: 14, fontWeight: "700" }}>
                Done
              </Text>
            </TouchableOpacity>
          </View>
        </BottomSheet>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}