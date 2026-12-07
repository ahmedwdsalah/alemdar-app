import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type WishlistItem = {
  id: string;
  name: string;
  price: string;
  dec: string;
  stock: string;
  low: boolean;
  sectionId: string;
  sectionTitle: string;
  accentColor: string;
  image?: string;
};

type WishlistContextType = {
  items: WishlistItem[];
  toggleWishlist: (item: WishlistItem) => void;
  isWishlisted: (id: string, sectionId?: string) => boolean;
  totalItems: number;
};

const STORAGE_KEY = "wishlist_v1";

const WishlistContext = createContext<WishlistContextType | null>(null);

// A product is identified by its section AND its id, because two sections
// can both have a product with id "1".
const isSame = (a: WishlistItem, id: string, sectionId?: string) =>
  a.id === id && (sectionId === undefined || a.sectionId === sectionId);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load the saved wishlist once, when the app starts.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && !cancelled) {
          const saved = JSON.parse(raw) as WishlistItem[];
          if (Array.isArray(saved)) {
            setItems((prev) => {
              const extra = saved.filter(
                (s) => !prev.some((p) => isSame(p, s.id, s.sectionId)),
              );
              return [...extra, ...prev];
            });
          }
        }
      } catch {
        // unreadable data: start with an empty wishlist
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Save every change (only after the first load has finished).
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch(() => {});
  }, [items, hydrated]);

  const toggleWishlist = useCallback((item: WishlistItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => isSame(i, item.id, item.sectionId));
      return exists
        ? prev.filter((i) => !isSame(i, item.id, item.sectionId))
        : [...prev, item];
    });
  }, []);

  const isWishlisted = useCallback(
    (id: string, sectionId?: string) =>
      items.some((i) => isSame(i, id, sectionId)),
    [items],
  );

  return (
    <WishlistContext.Provider
      value={{ items, toggleWishlist, isWishlisted, totalItems: items.length }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be inside WishlistProvider");
  return ctx;
}