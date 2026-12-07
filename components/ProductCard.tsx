import { CachedImage } from '@/components/CachedImage';
import { Text } from '@/components/Themed';
import { useCart } from '@/context/CartContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useWishlist } from '@/context/WishlistContext';
import { resolveImageUrl } from '@/lib/image-url';
import { splitPrice } from '@/lib/price';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { memo, useState } from 'react';
import { Pressable, View as RNView, TouchableOpacity, useColorScheme } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import CustomShareMenu from './CustomShareMenu';
import ProductContextMenu from './ProductContextMenu';

const AMBER = '#FF6B00';

export type CardProduct = {
  id: number | string;
  section: string;
  name: string | null;
  price: string | null;
  image_filename?: string | null;
  category?: string | null;
};

type Props = {
  product: CardProduct;
  sectionTitle?: string;
  accentColor?: string;
  width?: number;
  fluid?: boolean;
};

function ProductCardBase({ product, sectionTitle, accentColor = AMBER, width = 160, fluid = false }: Props) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { convertPrice } = useCurrency();
  const isDark = useColorScheme() === 'dark';
  const [menuVisible, setMenuVisible] = useState(false);
  const [shareMenuVisible, setShareMenuVisible] = useState(false);
  const [cardPosition, setCardPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });

  const scale = useSharedValue(1);
    const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const CARD_BG = isDark ? '#131825' : '#ffffff';
  const TEXT = isDark ? '#ffffff' : '#111111';
  const SUBTEXT = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.4)';
  const BORDER = isDark ? '#1e2433' : '#eeeeee';
  const IMG_BG = isDark ? '#1a2030' : '#f5f5fa';
  const FAB_BG = isDark ? 'rgba(19,24,37,0.78)' : 'rgba(255,255,255,0.9)';

  const id = String(product.id);
  const name = product.name ?? 'Product';
  const { whole, dec } = splitPrice(product.price);
  const imageUrl = resolveImageUrl(product.image_filename);
  const categoryLabel = sectionTitle ?? product.category ?? '';

  const isProductWishlisted = isWishlisted(id, product.section);
  // Price is in USD from the database
  const priceInUSD = parseFloat(`${whole}.${dec}`);

  const goToDetail = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: '/product-detail',
      params: {
        productId: id,
        section: product.section,
      },
    });
  };

  const handleAdd = (e: any = null) => {
    if (e) e.stopPropagation?.();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addToCart({
      id,
      name,
      price: whole,
      dec,
      categoryId: product.section,
      categoryTitle: categoryLabel || product.section,
      image: imageUrl,
    });
  };

  const handleWishlist = (e: any = null) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault?.();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleWishlist({
      id,
      name,
      price: whole,
      dec,
      stock: '',
      low: false,
      sectionId: product.section,
      sectionTitle: categoryLabel || product.section,
      accentColor,
      image: imageUrl || undefined,
    });
  };

  const openShareMenu = () => {
    setShareMenuVisible(true);
  };

  const handleLongPress = (event: any) => {
    const { pageX, pageY } = event.nativeEvent;
    setCardPosition({
      x: pageX - 20,
      y: pageY - 60,
      width: 0,
      height: 0,
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setMenuVisible(true);
  };

  return (
    <>
      <Pressable
        onPress={goToDetail}
        onLongPress={handleLongPress}
        delayLongPress={400}
        onPressIn={() => {
                    scale.set(withSpring(0.97, { damping: 18, stiffness: 300 }));
        }}
        onPressOut={() => {
                    scale.set(withSpring(1, { damping: 18, stiffness: 300 }));
        }}
        style={{
          width: fluid ? '100%' : width,
          marginRight: fluid ? 0 : 12,
        }}
      >
        <Animated.View
          style={[
            {
              backgroundColor: CARD_BG,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: BORDER,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: isDark ? 0.35 : 0.08,
              shadowRadius: 12,
              elevation: 3,
            },
            pressStyle,
          ]}
        >
          <RNView style={{ borderRadius: 19, overflow: 'hidden' }}>
            <RNView style={{ backgroundColor: IMG_BG, minHeight: 120 }}>
              {imageUrl ? (
                <CachedImage
                  source={{ uri: imageUrl }}
                  style={{ width: '100%', aspectRatio: 1 }}
                  contentFit="cover"
                  recyclingKey={id}
                />
              ) : (
                <RNView style={{ height: 140, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="image-outline" size={30} color={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} />
                </RNView>
              )}

              <TouchableOpacity
                onPress={handleWishlist}
                activeOpacity={0.7}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: FAB_BG,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons
                  name={isProductWishlisted ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isProductWishlisted ? '#e8375a' : TEXT}
                />
              </TouchableOpacity>
            </RNView>

            <RNView style={{ padding: 12 }}>
              {categoryLabel ? (
                <Text
                  numberOfLines={1}
                  style={{ fontSize: 10, fontWeight: '700', letterSpacing: 0.6, color: SUBTEXT, marginBottom: 4, textTransform: 'uppercase' }}
                >
                  {categoryLabel}
                </Text>
              ) : null}

              <Text numberOfLines={2} style={{ fontSize: 13, fontWeight: '600', color: TEXT, lineHeight: 18, minHeight: 36, marginBottom: 10 }}>
                {name}
              </Text>

              <RNView style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  style={{
                    flex: 1,
                    marginRight: 8,
                    fontSize: 17,
                    fontWeight: '800',
                    color: TEXT,
                  }}
                >
                  {convertPrice(priceInUSD)}
                </Text>
                <TouchableOpacity
                  onPress={handleAdd}
                  activeOpacity={0.8}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: AMBER,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="add" size={22} color="#ffffff" />
                </TouchableOpacity>
              </RNView>
                 <Text style={{ fontSize: 10, color: SUBTEXT, marginTop: 3 }}>
                Price
                 </Text>
            </RNView>
          </RNView>
        </Animated.View>
      </Pressable>

      <ProductContextMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onShare={openShareMenu}
        onWishlist={handleWishlist}
        onAddToCart={handleAdd}
        productName={name}
        productImage={imageUrl || undefined}
        cardPosition={cardPosition}
      />

      <CustomShareMenu
        visible={shareMenuVisible}
        onClose={() => setShareMenuVisible(false)}
        title={name}
        message={`Check out ${name} on Alemdar Teknik!`}
        url={imageUrl || 'https://alemdarteknik.com'}
      />
    </>
  );
}

export const ProductCard = memo(ProductCardBase);