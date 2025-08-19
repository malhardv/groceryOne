import type { CartItem, Product, Order, DeliveryPartner, Coupon } from '@/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Helper function to get the last assigned partner's ID
const getLastAssignedPartnerId = (orders: Order[]): string | null => {
  const recentOrdersWithPartners = orders
    .filter(order => order.deliveryPartner)
    .sort((a, b) => b.timestamp - a.timestamp);
  return recentOrdersWithPartners.length > 0 ? recentOrdersWithPartners[0].deliveryPartner!.id : null;
};

// Helper function to get the next available partner in a round-robin fashion
const getAvailablePartner = (partners: DeliveryPartner[], lastAssignedPartnerId: string | null): DeliveryPartner | null => {
  if (partners.length === 0) return null;

  if (!lastAssignedPartnerId) {
    return partners[0];
  }

  const lastIndex = partners.findIndex(p => p.id === lastAssignedPartnerId);
  const nextIndex = (lastIndex + 1) % partners.length;
  
  return partners[nextIndex];
};

export interface User {
  name: string;
  email: string;
}

export interface Store {
  user: User | null;
  token: string | null;
  setUser: (user: User, token: string) => void;
  logout: () => void;
  cart: CartItem[];
  orders: Order[];
  deliveryPartners: DeliveryPartner[];
  orderAssignments: Record<string, { assignmentTime: number; assigned: boolean; delayedDueToAvailability?: boolean }>;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  createOrder: (items: CartItem[], total: number, discount: number) => string;
  scheduleDeliveryPartnerAssignment: (orderId: string) => void;
  assignDeliveryPartner: (orderId: string, delayedDueToAvailability?: boolean) => void;
  checkAndAssignAvailablePartner: (orderId: string) => void;
}

const deliveryPartners: DeliveryPartner[] = [
  { id: '1', name: 'Rahul', rating: 4.8 },
  { id: '2', name: 'Parul', rating: 4.9 },
  { id: '3', name: 'Aman', rating: 4.7 },
  { id: '4', name: 'Priya', rating: 4.8 },
];

export const coupons: Coupon[] = [
  { code: 'SAVE10', discount: 10, type: 'percentage' },
  { code: 'FLAT50', discount: 50, type: 'fixed' },
  { code: 'WELCOME20', discount: 20, type: 'percentage' },
];

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setUser: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
      cart: [],
      orders: [],
      deliveryPartners: deliveryPartners,
      orderAssignments: {},
      addToCart: (product) => {
        const existingItem = get().cart.find(item => item.product.id === product.id);
        if (existingItem) {
          get().updateQuantity(product.id, existingItem.quantity + 1);
        } else {
          set(state => ({
            cart: [...state.cart, { product, quantity: 1 }]
          }));
        }
      },
      removeFromCart: (productId) => {
        set(state => ({
          cart: state.cart.filter(item => item.product.id !== productId)
        }));
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set(state => ({
          cart: state.cart.map(item =>
            item.product.id === productId
              ? { ...item, quantity }
              : item
          )
        }));
      },
      clearCart: () => set({ cart: [] }),
      createOrder: (items, total, discount) => {
        const orderId = `ORD${Date.now()}`;
        const order: Order = {
          id: orderId,
          items,
          total,
          discount,
          finalAmount: total - discount,
          status: 'placed',
          timestamp: Date.now(),
        };
        set(state => ({
          orders: [...state.orders, order]
        }));
        // Schedule delivery partner assignment
        get().scheduleDeliveryPartnerAssignment(orderId);
        return orderId;
      },
      scheduleDeliveryPartnerAssignment: (orderId) => {
        const state = get();
        // Check if assignment is already scheduled for this order
        if (state.orderAssignments[orderId]) {
          return;
        }
        // Random delay between 0-3 minutes (0-180 seconds)
        const randomDelay = Math.floor(Math.random() * 181) * 1000; // 0-180 seconds in milliseconds
        const assignmentTime = Date.now() + randomDelay;
        // Store the assignment time
        set(state => ({
          orderAssignments: {
            ...state.orderAssignments,
            [orderId]: { assignmentTime, assigned: false }
          }
        }));
        // Set timeout for assignment
        setTimeout(() => {
          get().checkAndAssignAvailablePartner(orderId);
        }, randomDelay);
      },
      checkAndAssignAvailablePartner: (orderId) => {
        const state = get();
        const assignment = state.orderAssignments[orderId];
        if (!assignment || assignment.assigned) return;
        const lastAssignedPartnerId = getLastAssignedPartnerId(state.orders);
        const availablePartner = getAvailablePartner(state.deliveryPartners, lastAssignedPartnerId);
        if (availablePartner) {
          // Partner available, assign immediately
          get().assignDeliveryPartner(orderId, false);
        } else {
          // No partner available, check every 30 seconds
          setTimeout(() => {
            get().checkAndAssignAvailablePartner(orderId);
          }, 30000); // Check again in 30 seconds
        }
      },
      assignDeliveryPartner: (orderId, delayedDueToAvailability = false) => {
        const state = get();
        const partners = state.deliveryPartners;
        const lastAssignedPartnerId = getLastAssignedPartnerId(state.orders);
        const assignedPartner = getAvailablePartner(partners, lastAssignedPartnerId);
        if (!assignedPartner) {
          // Still no partner available, try again later
          setTimeout(() => {
            get().checkAndAssignAvailablePartner(orderId);
          }, 30000);
          return;
        }
        const now = Date.now();
        // Update partner's last order time
        const updatedPartners = partners.map(partner =>
          partner.id === assignedPartner.id
            ? { ...partner, lastOrderTime: now }
            : partner
        );
        // Update order with assigned partner and estimated delivery
        const estimatedDelivery = now + (25 + Math.floor(Math.random() * 20)) * 60 * 1000; // 25-45 minutes
        set(state => ({
          deliveryPartners: updatedPartners,
          orderAssignments: {
            ...state.orderAssignments,
            [orderId]: {
              ...state.orderAssignments[orderId],
              assigned: true,
              delayedDueToAvailability
            }
          },
          orders: state.orders.map(order =>
            order.id === orderId
              ? {
                  ...order,
                  status: 'assigned' as const,
                  deliveryPartner: assignedPartner,
                  estimatedDelivery
                }
              : order
          )
        }));
      },
    }),
    {
      name: 'grocery-store',
    }
  )
);