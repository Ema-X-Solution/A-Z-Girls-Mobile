import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  variantId: string;
  slug: string;
  title: string;
  size: string;
  color: string;
  price: number;
  image: string | null;
  quantity: number;
};

type Cart = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: CartItem) => void;
  remove: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  ready: boolean;
};

const CartContext = createContext<Cart | null>(null);
// Same key as the website's cart, so the choice of storage stays one name.
const KEY = "az-store-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((stored) => {
        if (stored) {
          const parsed = JSON.parse(stored) as CartItem[];
          if (Array.isArray(parsed)) setItems(parsed.filter((row) => row && row.variantId));
        }
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => undefined);
  }, [items, ready]);

  const add = useCallback((item: CartItem) => {
    setItems((current) => {
      const existing = current.find((row) => row.variantId === item.variantId);
      if (!existing) return [...current, item];
      return current.map((row) =>
        row.variantId === item.variantId ? { ...row, quantity: Math.min(row.quantity + item.quantity, 10) } : row,
      );
    });
  }, []);

  const remove = useCallback((variantId: string) => setItems((rows) => rows.filter((row) => row.variantId !== variantId)), []);

  const setQuantity = useCallback(
    (variantId: string, quantity: number) =>
      setItems((rows) =>
        rows.map((row) => (row.variantId === variantId ? { ...row, quantity: Math.max(1, Math.min(quantity, 10)) } : row)),
      ),
    [],
  );

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<Cart>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      add,
      remove,
      setQuantity,
      clear,
      ready,
    }),
    [items, add, remove, setQuantity, clear, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart outside CartProvider");
  return cart;
}

// The order just placed, kept for the confirmation screen after the cart is cleared.
let lastOrder: { number: string; total: number; subtotal: number; shipping: number; paymentMethod: string; phone: string } | null = null;
export const setLastOrder = (order: NonNullable<typeof lastOrder>) => {
  lastOrder = order;
  AsyncStorage.setItem("az-last-order", JSON.stringify(order)).catch(() => undefined);
};
export const getLastOrder = () => lastOrder;
export const loadLastOrder = async () => {
  if (lastOrder) return lastOrder;
  try {
    const stored = await AsyncStorage.getItem("az-last-order");
    if (stored) lastOrder = JSON.parse(stored);
  } catch {
    /* ignore */
  }
  return lastOrder;
};
