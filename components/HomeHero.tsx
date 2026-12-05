import { CachedImage } from "@/components/CachedImage";
import { Text } from "@/components/Themed";
import { categoryIcons } from "@/lib/category-icons";
import { t } from "@/lib/i18n";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";

const AMBER = "#FF6B00";
const CARD_HEIGHT = 190;
const SIDE = 16;

const SLIDES = [
  {
    id: "1",
    section: "search",
    image: categoryIcons.electric,
    colors: ["#0b1d3f", "#16396f"] as const,
    topLabelKey: "banner.slide1.topLabel",
    titleKey: "banner.slide1.title",
    subtitleKey: "banner.slide1.subtitle",
  },
  {
    id: "2",
    section: "arduino",
    image: categoryIcons.arduino,
    colors: ["#2b1200", "#5a2a05"] as const,
    topLabelKey: "banner.slide2.topLabel",
    titleKey: "banner.slide2.title",
    subtitleKey: "banner.slide2.subtitle",
  },
  {
    id: "3",
    section: "solardb",
    image: categoryIcons.solardb,
    colors: ["#0b1d3f", "#16396f"] as const,
    topLabelKey: "banner.slide3.topLabel",
    titleKey: "banner.slide3.title",
    subtitleKey: "banner.slide3.subtitle",
  },
  {
    id: "4",
    section: "sound",
    image: categoryIcons.sound,
    colors: ["#2b1200", "#5a2a05"] as const,
    topLabelKey: "banner.slide4.topLabel",
    titleKey: "banner.slide4.title",
    subtitleKey: "banner.slide4.subtitle",
  },
];

type HeroSlide = (typeof SLIDES)[number];
// A copy of slide 1 at the end, so the loop keeps going in the same direction.
const DATA: HeroSlide[] = [...SLIDES, { ...SLIDES[0], id: "1-clone" }];

function Slide({
  item,
  index,
  scrollX,
  pageWidth,
  onPress,
}: {
  item: HeroSlide;
  index: number;
  scrollX: SharedValue<number>;
  pageWidth: number;
  onPress: (section: string) => void;
}) {
  const artStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * pageWidth, index * pageWidth, (index + 1) * pageWidth];
    return {
      opacity: interpolate(scrollX.get(), input, [0.3, 1, 0.3], Extrapolation.CLAMP),
      transform: [
        {
          translateX: interpolate(scrollX.get(), input, [70, 0, -70], Extrapolation.CLAMP),
        },
        {
          scale: interpolate(scrollX.get(), input, [0.8, 1, 0.8], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const textStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * pageWidth, index * pageWidth, (index + 1) * pageWidth];
    return {
      opacity: interpolate(scrollX.get(), input, [0.2, 1, 0.2], Extrapolation.CLAMP),
      transform: [
        {
          translateX: interpolate(scrollX.get(), input, [-30, 0, 30], Extrapolation.CLAMP),
        },
      ],
    };
  });

  return (
    <View style={{ width: pageWidth, paddingHorizontal: SIDE }}>
      <View
        style={{
          height: CARD_HEIGHT,
          borderRadius: 28,
          overflow: "hidden",
        }}
      >
        <LinearGradient
          colors={item.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View
          style={{
            position: "absolute",
            right: -50,
            top: -40,
            width: 240,
            height: 240,
            borderRadius: 120,
            backgroundColor: "rgba(255,107,0,0.1)",
          }}
        />
        <View
          style={{
            position: "absolute",
            right: -10,
            top: 0,
            width: 170,
            height: 170,
            borderRadius: 85,
            backgroundColor: "rgba(255,107,0,0.16)",
          }}
        />

        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              right: 12,
              top: 18,
              width: 150,
              height: 150,
            },
            artStyle,
          ]}
        >
          <CachedImage
            source={item.image}
            style={{ width: "100%", height: "100%" }}
            contentFit="contain"
          />
        </Animated.View>

        <Animated.View
          style={[
            {
              flex: 1,
              width: "62%",
              padding: 22,
              justifyContent: "center",
            },
            textStyle,
          ]}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: AMBER,
            }}
          >
            {t(item.topLabelKey)}
          </Text>
          <Text
            style={{
              fontSize: 30,
              fontWeight: "900",
              color: "#ffffff",
              marginTop: 2,
            }}
          >
            {t(item.titleKey)}
          </Text>
          <Text
            style={{
              fontSize: 12,
              lineHeight: 17,
              color: "rgba(255,255,255,0.75)",
              marginTop: 6,
            }}
          >
            {t(item.subtitleKey)}
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onPress(item.section)}
            style={{
              marginTop: 14,
              alignSelf: "flex-start",
              backgroundColor: AMBER,
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 22,
            }}
          >
            <Text style={{ color: "#000", fontSize: 12, fontWeight: "800" }}>
              {t("shopNow")}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

function Dot({
  index,
  scrollX,
  pageWidth,
}: {
  index: number;
  scrollX: SharedValue<number>;
  pageWidth: number;
}) {
  const style = useAnimatedStyle(() => {
    const progress = scrollX.get() / pageWidth;
    let distance = Math.abs(progress - index);
    // While the copy of slide 1 is on screen, light up the first dot.
    if (index === 0 && progress > SLIDES.length - 1) {
      distance = Math.abs(progress - SLIDES.length);
    }
    return {
      width: interpolate(distance, [0, 1], [20, 7], Extrapolation.CLAMP),
      opacity: interpolate(distance, [0, 1], [1, 0.35], Extrapolation.CLAMP),
    };
  });
  return (
    <Animated.View
      style={[{ height: 7, borderRadius: 4, backgroundColor: AMBER }, style]}
    />
  );
}

export function HomeHero() {
  const router = useRouter();
  const { width: pageWidth } = useWindowDimensions();
  const scrollX = useSharedValue(0);
  const listRef = useAnimatedRef<Animated.FlatList<HeroSlide>>();
  const indexRef = useRef(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.set(e.contentOffset.x);
    },
  });

  useEffect(() => {
    const id = setInterval(() => {
      indexRef.current = Math.min(indexRef.current + 1, DATA.length - 1);
      listRef.current?.scrollToIndex({
        index: indexRef.current,
        animated: true,
      });
    }, 4000);
    return () => clearInterval(id);
  }, [listRef]);

  const open = (section: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (section === "search") {
      router.push("/search");
    } else {
      router.push({ pathname: "/category-detail", params: { section } });
    }
  };

  return (
    <View>
      <Animated.FlatList
        ref={listRef}
        data={DATA}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onMomentumScrollEnd={(e) => {
          const page = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
          if (page >= SLIDES.length) {
            // Reached the copy of slide 1: jump to the real one, no animation.
            listRef.current?.scrollToIndex({ index: 0, animated: false });
            indexRef.current = 0;
          } else {
            indexRef.current = page;
          }
        }}
        getItemLayout={(_, i) => ({
          length: pageWidth,
          offset: pageWidth * i,
          index: i,
        })}
        renderItem={({ item, index }) => (
          <Slide
            item={item}
            index={index}
            scrollX={scrollX}
            pageWidth={pageWidth}
            onPress={open}
          />
        )}
      />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 6,
          marginTop: 12,
        }}
      >
        {SLIDES.map((s, i) => (
          <Dot key={s.id} index={i} scrollX={scrollX} pageWidth={pageWidth} />
        ))}
      </View>
    </View>
  );
}