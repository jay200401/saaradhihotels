import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  menuItemId: string;
  name: string;
  imageUrl?: string;
  basePrice: number;
  variantName?: string;
  variantPriceDelta?: number;
  addOnNames: string[];
  addOnTotal: number;
  specialInstructions?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface CartState {
  items: CartItem[];
  orderType: 'DELIVERY' | 'PICKUP' | 'DINE_IN';
  couponCode: string;
  couponDiscount: number;
  addItem: (item: CartItem) => void;
  removeItem: (menuItemId: string, variantName?: string) => void;
  updateQuantity: (menuItemId: string, variantName: string | undefined, quantity: number) => void;
  clearCart: () => void;
  setOrderType: (type: CartState['orderType']) => void;
  setCoupon: (code: string, discount: number) => void;
  clearCoupon: () => void;
}

function sameItem(item: CartItem, menuItemId: string, variantName?: string): boolean {
  return item.menuItemId === menuItemId && item.variantName === variantName;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      orderType: 'DELIVERY',
      couponCode: '',
      couponDiscount: 0,

      addItem: (incoming) =>
        set((state) => {
          const existing = state.items.find((i) => sameItem(i, incoming.menuItemId, incoming.variantName));
          if (existing) {
            return {
              items: state.items.map((i) =>
                sameItem(i, incoming.menuItemId, incoming.variantName)
                  ? {
                      ...i,
                      quantity: i.quantity + incoming.quantity,
                      lineTotal: (i.quantity + incoming.quantity) * i.unitPrice,
                      specialInstructions: incoming.specialInstructions ?? i.specialInstructions,
                    }
                  : i,
              ),
            };
          }
          return { items: [...state.items, incoming] };
        }),

      removeItem: (menuItemId, variantName) =>
        set((state) => ({ items: state.items.filter((i) => !sameItem(i, menuItemId, variantName)) })),

      updateQuantity: (menuItemId, variantName, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => !sameItem(i, menuItemId, variantName))
              : state.items.map((i) =>
                  sameItem(i, menuItemId, variantName)
                    ? { ...i, quantity, lineTotal: quantity * i.unitPrice }
                    : i,
                ),
        })),

      clearCart: () => set({ items: [], couponCode: '', couponDiscount: 0 }),
      setOrderType: (orderType) => set({ orderType }),
      setCoupon: (couponCode, couponDiscount) => set({ couponCode, couponDiscount }),
      clearCoupon: () => set({ couponCode: '', couponDiscount: 0 }),
    }),
    { name: 'saaradhi-cart' },
  ),
);

export function useCartSubTotal() {
  return useCartStore((s) => s.items.reduce((sum, i) => sum + i.lineTotal, 0));
}
