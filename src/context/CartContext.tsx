"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";

export interface CartGiftBundleMeta {
  type: "custom-perfume-gift";
  bundleId: string;
  items: {
    fragranceId: string;
    fragranceName: string;
    variantId: string;
    volume: string;
    unitPrice: number;
    quantity: number;
  }[];
  personalization: {
    recipient: string;
    message: string;
  };
  packaging: "ivory-gold";
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  subtitle?: string;
  volume?: string;
  sku?: string;
  image?: string;
  quantity: number;
  giftBundle?: CartGiftBundleMeta;
}

interface AddItemOptions {
  quantity?: number;
  openDrawer?: boolean;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalCount: number;
  subtotal: number;
  bagPulseCount: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (
    item: Omit<CartItem, "quantity">,
    options?: AddItemOptions
  ) => void;
  triggerBagPulse: () => void;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "orea_boutique_bag_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [bagPulseCount, setBagPulseCount] = useState(0);

  // Hydrate persisted local bag safely on client
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (x): x is CartItem =>
                x &&
                typeof x.id === "string" &&
                typeof x.name === "string" &&
                typeof x.price === "number" &&
                typeof x.quantity === "number" &&
                x.quantity > 0
            )
          );
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota / privacy errors
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);
  const triggerBagPulse = useCallback(
    () => setBagPulseCount((c) => c + 1),
    []
  );

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity">, options?: AddItemOptions) => {
      const qty = Math.max(1, options?.quantity ?? 1);
      const shouldOpen = options?.openDrawer ?? true;
      setItems((prev) => {
        const existing = prev.find((i) => i.id === incoming.id);
        if (existing) {
          return prev.map((i) =>
            i.id === incoming.id
              ? { ...i, ...incoming, quantity: i.quantity + qty }
              : i
          );
        }
        return [...prev, { ...incoming, quantity: qty }];
      });
      setBagPulseCount((c) => c + 1);
      if (shouldOpen) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      totalCount,
      subtotal,
      bagPulseCount,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      triggerBagPulse,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isOpen,
      totalCount,
      subtotal,
      bagPulseCount,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      triggerBagPulse,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
