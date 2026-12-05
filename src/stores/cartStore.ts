import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  CartItem,
  createShopifyCart,
  addLineToShopifyCart,
  updateShopifyCartLine,
  removeLineFromShopifyCart,
  updateCartGiftMessage,
  storefrontApiRequest,
  CART_QUERY,
  type ShopifyProduct,
} from '@/lib/shopify';
import { formatCheckoutUrl } from '@/lib/checkoutUrl';

export type { CartItem };
export type { ShopifyProduct };

export const GIFT_MESSAGE_MAX_LENGTH = 250;

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  isGift: boolean;
  giftMessage: string;
  /** The gift message last saved to Shopify ('' = none), used to skip redundant saves. */
  savedGiftMessage: string;
  addItem: (item: Omit<CartItem, 'lineId'>) => Promise<boolean>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  getCheckoutUrl: () => string | null;
  setIsGift: (isGift: boolean) => void;
  setGiftMessage: (message: string) => void;
  saveGiftMessage: () => Promise<void>;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      isLoading: false,
      isSyncing: false,
      isGift: false,
      giftMessage: '',
      savedGiftMessage: '',

      addItem: async (item) => {
        const { items, cartId, clearCart } = get();
        const existingItem = items.find(i => i.variantId === item.variantId);
        set({ isLoading: true });
        try {
          if (!cartId) {
            const result = await createShopifyCart({ ...item, lineId: null });
            if (result) {
              set({ cartId: result.cartId, checkoutUrl: result.checkoutUrl, items: [{ ...item, lineId: result.lineId }], savedGiftMessage: '' });
              return true;
            }
          } else if (existingItem) {
            const newQuantity = existingItem.quantity + item.quantity;
            if (!existingItem.lineId) return false;
            const result = await updateShopifyCartLine(cartId, existingItem.lineId, newQuantity);
            if (result.success) {
              set({ items: get().items.map(i => i.variantId === item.variantId ? { ...i, quantity: newQuantity } : i) });
              return true;
            } else if (result.cartNotFound) clearCart();
          } else {
            const result = await addLineToShopifyCart(cartId, { ...item, lineId: null });
            if (result.success && result.lineId) {
              set({ items: [...get().items, { ...item, lineId: result.lineId ?? null }] });
              return true;
            } else if (result.cartNotFound) clearCart();
          }
        } catch (error) {
          console.error('Failed to add item:', error);
        } finally {
          set({ isLoading: false });
        }
        return false;
      },

      updateQuantity: async (variantId, quantity) => {
        if (quantity <= 0) { await get().removeItem(variantId); return; }
        const { items, cartId, clearCart } = get();
        const item = items.find(i => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(cartId, item.lineId, quantity);
          if (result.success) set({ items: get().items.map(i => i.variantId === variantId ? { ...i, quantity } : i) });
          else if (result.cartNotFound) clearCart();
        } catch (error) { console.error('Failed to update quantity:', error); }
        finally { set({ isLoading: false }); }
      },

      removeItem: async (variantId) => {
        const { items, cartId, clearCart } = get();
        const item = items.find(i => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;
        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, item.lineId);
          if (result.success) {
            const newItems = get().items.filter(i => i.variantId !== variantId);
            newItems.length === 0 ? clearCart() : set({ items: newItems });
          } else if (result.cartNotFound) clearCart();
        } catch (error) { console.error('Failed to remove item:', error); }
        finally { set({ isLoading: false }); }
      },

      clearCart: () => set({ items: [], cartId: null, checkoutUrl: null, isGift: false, giftMessage: '', savedGiftMessage: '' }),
      getCheckoutUrl: () => formatCheckoutUrl(get().checkoutUrl),

      setIsGift: (isGift) => set({ isGift }),
      setGiftMessage: (message) => set({ giftMessage: message.slice(0, GIFT_MESSAGE_MAX_LENGTH) }),

      saveGiftMessage: async () => {
        const { cartId, isGift, giftMessage, savedGiftMessage, clearCart } = get();
        if (!cartId) return;
        const target = isGift ? giftMessage.trim() : '';
        if (target === savedGiftMessage) return;
        try {
          const result = await updateCartGiftMessage(cartId, target);
          if (result.success) set({ savedGiftMessage: target });
          else if (result.cartNotFound) clearCart();
        } catch (error) { console.error('Failed to save gift message:', error); }
      },

      syncCart: async () => {
        const { cartId, isSyncing, clearCart } = get();
        if (!cartId || isSyncing) return;
        set({ isSyncing: true });
        try {
          const data = await storefrontApiRequest(CART_QUERY, { id: cartId });
          if (!data) return;
          const cart = data?.data?.cart;
          if (!cart || cart.totalQuantity === 0) clearCart();
          else if (cart.checkoutUrl) {
            set({ checkoutUrl: formatCheckoutUrl(cart.checkoutUrl) });
          }
        } catch (error) { console.error('Failed to sync cart:', error); }
        finally { set({ isSyncing: false }); }
      },
    }),
    {
      name: 'shopify-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        cartId: state.cartId,
        checkoutUrl: state.checkoutUrl,
        isGift: state.isGift,
        giftMessage: state.giftMessage,
        savedGiftMessage: state.savedGiftMessage,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.checkoutUrl) {
          state.checkoutUrl = formatCheckoutUrl(state.checkoutUrl);
        }
      },
    }
  )
);
