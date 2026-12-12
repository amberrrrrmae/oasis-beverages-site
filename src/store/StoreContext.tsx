import React, { createContext, useContext, useEffect, useReducer, useState, useCallback, useRef } from 'react';
import {
  CartItem,
  Category,
  Customer,
  CustomerAddress,
  OlapLogEntry,
  Order,
  OrderStatus,
  OrderType,
  POV,
  Product,
  Promotion,
  PurchaseOrder,
  PurchaseOrderStatus,
  ReturnRecord,
  Settings,
  ShippingZone,
  StockReason,
  StorageLocation,
  StoreState,
  Supplier,
} from '../types';
import { createSeedState } from '../data/seedData';
import { calculateCartTotals, deriveProductStatus } from './calculations';
import { generateId } from '../utils/format';
import {
  fetchAllFromSupabase,
  seedAllToSupabase,
  syncStateChangesToSupabase,
} from '../lib/supabase';

const STORAGE_KEY = 'oasis_house_bev_v2';

export interface ToastMessage {
  id: string;
  text: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}

type Action =
  | { type: 'LOGIN_SUCCESS'; payload: { rememberMe: boolean; pov?: POV } }
  | { type: 'LOGIN_FAILURE'; payload: { email: string; reason: string } }
  | { type: 'CLEAR_LOCKOUT' }
  | { type: 'LOGOUT' }
  | { type: 'CUSTOMER_LOGIN'; payload: { customerId: string } }
  | { type: 'CUSTOMER_SIGNUP'; payload: { name: string; email: string; phone: string } }
  | { type: 'CUSTOMER_LOGOUT' }
  | { type: 'SET_POV'; payload: POV }
  | { type: 'UPDATE_MANAGER_PROFILE'; payload: { name: string; email: string; phone: string; password?: string } }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'BULK_DELETE_PRODUCTS'; payload: string[] }
  | { type: 'BULK_STATUS_PRODUCTS'; payload: { ids: string[]; status: Product['status'] } }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'REORDER_CATEGORIES'; payload: Category[] }
  | { type: 'BULK_TOGGLE_CATEGORIES'; payload: { ids: string[]; active: boolean } }
  | { type: 'REASSIGN_CATEGORY_PRODUCTS'; payload: { fromId: string; toId: string } }
  | { type: 'ADJUST_STOCK'; payload: { productId: string; volume: string; change: number; reason: StockReason; location?: StorageLocation; note?: string } }
  | { type: 'ADD_SUPPLIER'; payload: Supplier }
  | { type: 'UPDATE_SUPPLIER'; payload: Supplier }
  | { type: 'DELETE_SUPPLIER'; payload: string }
  | { type: 'REASSIGN_SUPPLIER_PRODUCTS'; payload: { fromId: string; toId: string } }
  | { type: 'CREATE_PO'; payload: PurchaseOrder }
  | { type: 'UPDATE_PO_STATUS'; payload: { id: string; status: PurchaseOrderStatus } }
  | {
      type: 'PLACE_ORDER';
      payload: {
        customerId: string;
        customerName: string;
        customerEmail: string;
        customerPhone: string;
        orderType: OrderType;
        tableNumber?: string;
        address: string;
        region: string;
        timeSlot: string;
        paymentMethod: Order['paymentMethod'];
        promoCode?: string;
        deliveryFee?: number;
        orderId: string;
      };
    }
  | { type: 'UPDATE_ORDER_STATUS'; payload: { orderId: string; status: OrderStatus; trackingNumber?: string } }
  | { type: 'ADD_CUSTOMER'; payload: Customer }
  | { type: 'UPDATE_CUSTOMER'; payload: Customer }
  | { type: 'ADJUST_CUSTOMER_POINTS'; payload: { customerId: string; delta: number } }
  | { type: 'SAVE_CUSTOMER_ADDRESS'; payload: { customerId: string; address: CustomerAddress } }
  | { type: 'DELETE_CUSTOMER_ADDRESS'; payload: { customerId: string; addressId: string } }
  | { type: 'SET_DEFAULT_ADDRESS'; payload: { customerId: string; addressId: string } }
  | { type: 'ADD_PROMOTION'; payload: Promotion }
  | { type: 'UPDATE_PROMOTION'; payload: Promotion }
  | { type: 'DELETE_PROMOTION'; payload: string }
  | { type: 'ADD_REVIEW'; payload: { productId: string; customerName: string; rating: number; comment: string } }
  | { type: 'ADD_TO_CART'; payload: CartItem }
  | { type: 'UPDATE_CART_QTY'; payload: { productId: string; volume: string; qty: number } }
  | { type: 'REMOVE_FROM_CART'; payload: { productId: string; volume: string } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_APPLIED_PROMO'; payload: string }
  | { type: 'TOGGLE_WISHLIST'; payload: string }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> }
  | { type: 'ADD_SHIPPING_ZONE'; payload: ShippingZone }
  | { type: 'UPDATE_SHIPPING_ZONE'; payload: ShippingZone }
  | { type: 'REPLY_TICKET'; payload: { ticketId: string; text: string } }
  | { type: 'RESOLVE_TICKET'; payload: string }
  | { type: 'LOG_RETURN'; payload: ReturnRecord }
  | { type: 'ADD_OLAP_LOG'; payload: Omit<OlapLogEntry, 'id' | 'at'> }
  | { type: 'HYDRATE_FROM_SUPABASE'; payload: Partial<StoreState> }
  | { type: 'RESET_DEMO_DATA' };

function loadInitialState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed && Array.isArray(parsed.products) && parsed.session?.manager) {
        return {
          ...parsed,
          session: {
            ...parsed.session,
            customerAuth: parsed.session.customerAuth ?? {
              isAuthenticated: false,
              customerId: null,
            },
          },
        };
      }
    }
  } catch {
    // fallback to seed
  }
  return createSeedState();
}

function storeReducer(state: StoreState, action: Action): StoreState {
  const nowIso = new Date().toISOString();

  switch (action.type) {
    case 'LOGIN_SUCCESS': {
      return {
        ...state,
        session: {
          ...state.session,
          isAuthenticated: true,
          rememberMe: action.payload.rememberMe,
          pov: action.payload.pov ?? state.session.pov,
          failedAttempts: 0,
          lockedUntil: null,
        },
        signInAttempts: [
          {
            id: generateId('auth'),
            email: state.session.manager.email,
            success: true,
            ip: '192.168.1.24',
            at: nowIso,
          },
          ...state.signInAttempts,
        ].slice(0, 50),
      };
    }

    case 'LOGIN_FAILURE': {
      const nextAttempts = state.session.failedAttempts + 1;
      const maxAttempts = state.settings.maxLoginAttempts || 3;
      const lockMinutes = state.settings.lockoutMinutes || 5;
      const lockedUntil =
        nextAttempts >= maxAttempts ? Date.now() + lockMinutes * 60 * 1000 : state.session.lockedUntil;
      return {
        ...state,
        session: {
          ...state.session,
          failedAttempts: nextAttempts,
          lockedUntil,
        },
        signInAttempts: [
          {
            id: generateId('auth'),
            email: action.payload.email || 'unknown',
            success: false,
            reason: action.payload.reason,
            ip: '192.168.1.24',
            at: nowIso,
          },
          ...state.signInAttempts,
        ].slice(0, 50),
      };
    }

    case 'CLEAR_LOCKOUT':
      return {
        ...state,
        session: { ...state.session, failedAttempts: 0, lockedUntil: null },
      };

    case 'LOGOUT':
      return {
        ...state,
        session: { ...state.session, isAuthenticated: false },
      };

    case 'CUSTOMER_LOGIN':
      return {
        ...state,
        activeCustomerId: action.payload.customerId,
        session: {
          ...state.session,
          customerAuth: {
            isAuthenticated: true,
            customerId: action.payload.customerId,
          },
        },
      };

    case 'CUSTOMER_SIGNUP': {
      const newCust: Customer = {
        id: generateId('cust'),
        name: action.payload.name,
        email: action.payload.email,
        phone: action.payload.phone || '+63 917 000 0000',
        addresses: ['Bacolod City, Negros Occidental'],
        savedAddresses: [],
        region: 'Bacolod City',
        loyaltyPoints: 150,
        joinDate: nowIso,
        status: 'Active',
      };
      return {
        ...state,
        customers: [newCust, ...state.customers],
        activeCustomerId: newCust.id,
        session: {
          ...state.session,
          customerAuth: {
            isAuthenticated: true,
            customerId: newCust.id,
          },
        },
      };
    }

    case 'CUSTOMER_LOGOUT':
      return {
        ...state,
        session: {
          ...state.session,
          customerAuth: { isAuthenticated: false, customerId: null },
        },
      };

    case 'SET_POV':
      return {
        ...state,
        session: { ...state.session, pov: action.payload },
      };

    case 'UPDATE_MANAGER_PROFILE':
      return {
        ...state,
        session: {
          ...state.session,
          manager: {
            ...state.session.manager,
            name: action.payload.name,
            email: action.payload.email,
            phone: action.payload.phone,
            password: action.payload.password ?? state.session.manager.password,
          },
        },
      };

    case 'ADD_PRODUCT': {
      const p: Product = { ...action.payload, status: deriveProductStatus(action.payload) };
      return { ...state, products: [p, ...state.products] };
    }

    case 'UPDATE_PRODUCT': {
      const updated = { ...action.payload, status: deriveProductStatus(action.payload) };
      return {
        ...state,
        products: state.products.map((p) => (p.id === updated.id ? updated : p)),
      };
    }

    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
        cart: state.cart.filter((c) => c.productId !== action.payload),
        wishlist: state.wishlist.filter((id) => id !== action.payload),
      };

    case 'BULK_DELETE_PRODUCTS': {
      const idSet = new Set(action.payload);
      return {
        ...state,
        products: state.products.filter((p) => !idSet.has(p.id)),
        cart: state.cart.filter((c) => !idSet.has(c.productId)),
      };
    }

    case 'BULK_STATUS_PRODUCTS': {
      const idSet = new Set(action.payload.ids);
      return {
        ...state,
        products: state.products.map((p) =>
          idSet.has(p.id) ? { ...p, status: action.payload.status } : p
        ),
      };
    }

    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };

    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((c) => (c.id === action.payload.id ? action.payload : c)),
      };

    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.payload),
      };

    case 'REORDER_CATEGORIES':
      return {
        ...state,
        categories: action.payload.map((c, idx) => ({ ...c, sortOrder: idx + 1 })),
      };

    case 'BULK_TOGGLE_CATEGORIES': {
      const idSet = new Set(action.payload.ids);
      return {
        ...state,
        categories: state.categories.map((c) =>
          idSet.has(c.id) ? { ...c, active: action.payload.active } : c
        ),
      };
    }

    case 'REASSIGN_CATEGORY_PRODUCTS': {
      const targetCat = state.categories.find((c) => c.id === action.payload.toId);
      const fallbackSub = targetCat?.subcategories[0] ?? '';
      return {
        ...state,
        products: state.products.map((p) =>
          p.categoryId === action.payload.fromId
            ? { ...p, categoryId: action.payload.toId, subcategory: fallbackSub }
            : p
        ),
      };
    }

    case 'ADJUST_STOCK': {
      const { productId, volume, change, reason, location, note } = action.payload;
      let lowStockNotif = null as StoreState['notifications'][0] | null;

      const products = state.products.map((p) => {
        if (p.id !== productId) return p;
        const variants = p.variants.map((v) => {
          if (v.volume !== volume) return v;
          const nextStock = Math.max(0, v.stock + change);
          if (nextStock <= v.reorderLevel && state.settings.notifyLowStock) {
            lowStockNotif = {
              id: generateId('notif'),
              text: `Low stock: ${p.name} (${v.volume}) now has ${nextStock} left.`,
              type: 'low_stock',
              read: false,
              at: nowIso,
              link: '/manager/inventory',
            };
          }
          return { ...v, stock: nextStock, location: location ?? v.location };
        });
        const nextProd: Product = { ...p, variants, status: p.status === 'Draft' ? 'Draft' : 'Active' };
        return { ...nextProd, status: deriveProductStatus(nextProd) };
      });

      const movement = {
        id: generateId('mov'),
        productId,
        volume,
        change,
        reason,
        location,
        note,
        at: nowIso,
      };

      return {
        ...state,
        products,
        stockMovements: [movement, ...state.stockMovements],
        notifications: lowStockNotif ? [lowStockNotif, ...state.notifications] : state.notifications,
      };
    }

    case 'ADD_SUPPLIER':
      return { ...state, suppliers: [action.payload, ...state.suppliers] };

    case 'UPDATE_SUPPLIER':
      return {
        ...state,
        suppliers: state.suppliers.map((s) => (s.id === action.payload.id ? action.payload : s)),
      };

    case 'DELETE_SUPPLIER':
      return {
        ...state,
        suppliers: state.suppliers.filter((s) => s.id !== action.payload),
      };

    case 'REASSIGN_SUPPLIER_PRODUCTS':
      return {
        ...state,
        products: state.products.map((p) =>
          p.supplierId === action.payload.fromId ? { ...p, supplierId: action.payload.toId } : p
        ),
      };

    case 'CREATE_PO':
      return {
        ...state,
        purchaseOrders: [action.payload, ...state.purchaseOrders],
      };

    case 'UPDATE_PO_STATUS': {
      const po = state.purchaseOrders.find((p) => p.id === action.payload.id);
      if (!po) return state;

      const isReceiving = action.payload.status === 'Received' && po.status !== 'Received';
      let products = state.products;
      const newMovements = [...state.stockMovements];

      if (isReceiving) {
        products = state.products.map((prod) => {
          const matchingItems = po.items.filter((it) => it.productId === prod.id);
          if (matchingItems.length === 0) return prod;

          const variants = prod.variants.map((v) => {
            const match = matchingItems.find((it) => it.volume === v.volume);
            if (!match) return v;
            newMovements.unshift({
              id: generateId('mov'),
              productId: prod.id,
              volume: v.volume,
              change: match.qty,
              reason: 'Received',
              location: v.location ?? 'Main Warehouse',
              note: `Received via ${po.id}`,
              at: nowIso,
            });
            return { ...v, stock: v.stock + match.qty };
          });

          const nextProd: Product = { ...prod, variants, status: prod.status === 'Draft' ? 'Draft' : 'Active' };
          return { ...nextProd, status: deriveProductStatus(nextProd) };
        });
      }

      return {
        ...state,
        products,
        stockMovements: newMovements,
        purchaseOrders: state.purchaseOrders.map((p) =>
          p.id === action.payload.id
            ? {
                ...p,
                status: action.payload.status,
                receivedAt: isReceiving ? nowIso : p.receivedAt,
              }
            : p
        ),
        notifications: isReceiving
          ? [
              {
                id: generateId('notif'),
                text: `Purchase Order ${po.id} marked Received — inventory replenished.`,
                type: 'system',
                read: false,
                at: nowIso,
                link: '/manager/inventory',
              },
              ...state.notifications,
            ]
          : state.notifications,
      };
    }

    case 'PLACE_ORDER': {
      const {
        customerId,
        customerName,
        customerEmail,
        customerPhone,
        orderType,
        tableNumber,
        address,
        region,
        timeSlot,
        paymentMethod,
        promoCode,
        deliveryFee,
        orderId,
      } = action.payload;
      const effectiveFee = orderType === 'Delivery' ? deliveryFee : 0;
      const totals = calculateCartTotals(
        state.cart,
        state.products,
        state.promotions,
        state.settings,
        promoCode,
        effectiveFee
      );

      const newMovements = [...state.stockMovements];
      const newNotifications = [...state.notifications];

      if (state.settings.notifyNewOrders) {
        newNotifications.unshift({
          id: generateId('notif'),
          text: `New order ${orderId} placed for ${totals.itemCount} item(s).`,
          type: 'order',
          read: false,
          at: nowIso,
          link: `/manager/orders/${orderId}`,
        });
      }

      const orderItems = state.cart
        .map((c) => {
          const p = state.products.find((pr) => pr.id === c.productId);
          const v = p?.variants.find((vr) => vr.volume === c.volume);
          if (!p || !v) return null;
          return {
            productId: p.id,
            volume: v.volume,
            qty: c.qty,
            price: v.price,
            cost: v.cost,
          };
        })
        .filter(Boolean) as Order['items'];

      const products = state.products.map((prod) => {
        const cartLines = state.cart.filter((c) => c.productId === prod.id);
        if (cartLines.length === 0) return prod;

        let addedSold = 0;
        const variants = prod.variants.map((v) => {
          const line = cartLines.find((c) => c.volume === v.volume);
          if (!line) return v;
          const nextStock = Math.max(0, v.stock - line.qty);
          addedSold += line.qty;

          newMovements.unshift({
            id: generateId('mov'),
            productId: prod.id,
            volume: v.volume,
            change: -line.qty,
            reason: 'Sold',
            location: v.location ?? 'Main Warehouse',
            note: orderId,
            at: nowIso,
          });

          if (nextStock <= v.reorderLevel && state.settings.notifyLowStock) {
            newNotifications.unshift({
              id: generateId('notif'),
              text: `Low stock: ${prod.name} (${v.volume}) has ${nextStock} remaining.`,
              type: 'low_stock',
              read: false,
              at: nowIso,
              link: '/manager/inventory',
            });
          }
          return { ...v, stock: nextStock };
        });

        const nextProd: Product = {
          ...prod,
          variants,
          soldCount: prod.soldCount + addedSold,
        };
        return { ...nextProd, status: deriveProductStatus(nextProd) };
      });

      const newOrder: Order = {
        id: orderId,
        customerId,
        customerName,
        customerEmail,
        customerPhone,
        orderType,
        tableNumber,
        items: orderItems,
        subtotal: totals.subtotal,
        discount: totals.discount,
        promoCode: totals.promoResult?.valid ? promoCode?.toUpperCase() : undefined,
        vat: totals.vat,
        deliveryFee: orderType === 'Delivery' ? totals.deliveryFee : 0,
        total:
          orderType === 'Delivery'
            ? totals.total
            : Math.round((Math.max(0, totals.subtotal - totals.discount) + totals.vat) * 100) / 100,
        paymentMethod,
        address,
        region,
        timeSlot,
        trackingNumber: `OH-TRK-${Math.floor(100000 + Math.random() * 899999)}`,
        status: 'Pending',
        statusHistory: [{ status: 'Pending', at: nowIso }],
        createdAt: nowIso,
      };

      const earnedPoints = Math.floor(newOrder.total / 50);
      const customers = state.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              name: customerName || c.name,
              email: customerEmail || c.email,
              phone: customerPhone || c.phone,
              loyaltyPoints: c.loyaltyPoints + earnedPoints,
            }
          : c
      );

      return {
        ...state,
        products,
        customers,
        orders: [newOrder, ...state.orders],
        stockMovements: newMovements,
        notifications: newNotifications,
        cart: [],
        appliedPromoCode: '',
      };
    }

    case 'UPDATE_ORDER_STATUS': {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (!order || order.status === action.payload.status) return state;

      const isCancelling = action.payload.status === 'Cancelled' && order.status !== 'Cancelled';
      let products = state.products;
      const newMovements = [...state.stockMovements];

      if (isCancelling) {
        products = state.products.map((prod) => {
          const matching = order.items.filter((i) => i.productId === prod.id);
          if (matching.length === 0) return prod;
          let restoredQty = 0;
          const variants = prod.variants.map((v) => {
            const line = matching.find((i) => i.volume === v.volume);
            if (!line) return v;
            restoredQty += line.qty;
            newMovements.unshift({
              id: generateId('mov'),
              productId: prod.id,
              volume: v.volume,
              change: line.qty,
              reason: 'Cancelled Order',
              location: v.location ?? 'Main Warehouse',
              note: `Cancelled ${order.id}`,
              at: nowIso,
            });
            return { ...v, stock: v.stock + line.qty };
          });
          const nextProd: Product = {
            ...prod,
            variants,
            soldCount: Math.max(0, prod.soldCount - restoredQty),
            status: prod.status === 'Draft' ? 'Draft' : 'Active',
          };
          return { ...nextProd, status: deriveProductStatus(nextProd) };
        });
      }

      return {
        ...state,
        products,
        stockMovements: newMovements,
        orders: state.orders.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: action.payload.status,
                trackingNumber: action.payload.trackingNumber ?? o.trackingNumber,
                statusHistory: [...o.statusHistory, { status: action.payload.status, at: nowIso }],
              }
            : o
        ),
      };
    }

    case 'ADD_CUSTOMER':
      return { ...state, customers: [action.payload, ...state.customers] };

    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map((c) => (c.id === action.payload.id ? action.payload : c)),
      };

    case 'ADJUST_CUSTOMER_POINTS':
      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === action.payload.customerId
            ? { ...c, loyaltyPoints: Math.max(0, c.loyaltyPoints + action.payload.delta) }
            : c
        ),
      };

    case 'SAVE_CUSTOMER_ADDRESS': {
      return {
        ...state,
        customers: state.customers.map((c) => {
          if (c.id !== action.payload.customerId) return c;
          const existing = c.savedAddresses ?? [];
          const exists = existing.some((a) => a.id === action.payload.address.id);
          let nextList = exists
            ? existing.map((a) => (a.id === action.payload.address.id ? action.payload.address : a))
            : [...existing, action.payload.address];
          if (action.payload.address.isDefault) {
            nextList = nextList.map((a) => ({ ...a, isDefault: a.id === action.payload.address.id }));
          }
          const formatted = nextList.map((a) => `${a.street}, ${a.city}`);
          return { ...c, savedAddresses: nextList, addresses: formatted, region: action.payload.address.isDefault ? action.payload.address.region : c.region };
        }),
      };
    }

    case 'DELETE_CUSTOMER_ADDRESS':
      return {
        ...state,
        customers: state.customers.map((c) => {
          if (c.id !== action.payload.customerId) return c;
          const nextList = (c.savedAddresses ?? []).filter((a) => a.id !== action.payload.addressId);
          return {
            ...c,
            savedAddresses: nextList,
            addresses: nextList.map((a) => `${a.street}, ${a.city}`),
          };
        }),
      };

    case 'SET_DEFAULT_ADDRESS':
      return {
        ...state,
        customers: state.customers.map((c) => {
          if (c.id !== action.payload.customerId) return c;
          const nextList = (c.savedAddresses ?? []).map((a) => ({
            ...a,
            isDefault: a.id === action.payload.addressId,
          }));
          const def = nextList.find((a) => a.isDefault);
          return { ...c, savedAddresses: nextList, region: def?.region ?? c.region };
        }),
      };

    case 'ADD_PROMOTION':
      return { ...state, promotions: [action.payload, ...state.promotions] };

    case 'UPDATE_PROMOTION':
      return {
        ...state,
        promotions: state.promotions.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };

    case 'DELETE_PROMOTION':
      return {
        ...state,
        promotions: state.promotions.filter((p) => p.id !== action.payload),
      };

    case 'ADD_REVIEW': {
      const newReview = {
        id: generateId('rev'),
        productId: action.payload.productId,
        customerName: action.payload.customerName,
        rating: action.payload.rating,
        comment: action.payload.comment,
        createdAt: nowIso,
      };
      const nextReviews = [newReview, ...state.reviews];
      const prodReviews = nextReviews.filter((r) => r.productId === action.payload.productId);
      const avg =
        Math.round(
          (prodReviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, prodReviews.length)) * 10
        ) / 10;

      return {
        ...state,
        reviews: nextReviews,
        products: state.products.map((p) =>
          p.id === action.payload.productId ? { ...p, ratingAvg: avg } : p
        ),
      };
    }

    case 'ADD_TO_CART': {
      const existing = state.cart.find(
        (c) => c.productId === action.payload.productId && c.volume === action.payload.volume
      );
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((c) =>
            c.productId === action.payload.productId && c.volume === action.payload.volume
              ? { ...c, qty: c.qty + action.payload.qty }
              : c
          ),
        };
      }
      return { ...state, cart: [...state.cart, action.payload] };
    }

    case 'UPDATE_CART_QTY':
      return {
        ...state,
        cart: state.cart
          .map((c) =>
            c.productId === action.payload.productId && c.volume === action.payload.volume
              ? { ...c, qty: action.payload.qty }
              : c
          )
          .filter((c) => c.qty > 0),
      };

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(
          (c) => !(c.productId === action.payload.productId && c.volume === action.payload.volume)
        ),
      };

    case 'CLEAR_CART':
      return { ...state, cart: [], appliedPromoCode: '' };

    case 'SET_APPLIED_PROMO':
      return { ...state, appliedPromoCode: action.payload };

    case 'TOGGLE_WISHLIST': {
      const exists = state.wishlist.includes(action.payload);
      return {
        ...state,
        wishlist: exists
          ? state.wishlist.filter((id) => id !== action.payload)
          : [action.payload, ...state.wishlist],
      };
    }

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };

    case 'MARK_ALL_NOTIFICATIONS_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    case 'ADD_SHIPPING_ZONE':
      return { ...state, shippingZones: [...state.shippingZones, action.payload] };

    case 'UPDATE_SHIPPING_ZONE':
      return {
        ...state,
        shippingZones: state.shippingZones.map((z) =>
          z.id === action.payload.id ? action.payload : z
        ),
      };

    case 'REPLY_TICKET':
      return {
        ...state,
        supportTickets: state.supportTickets.map((t) =>
          t.id === action.payload.ticketId
            ? {
                ...t,
                status: 'Replied',
                replies: [
                  ...t.replies,
                  { sender: state.session.manager.name, text: action.payload.text, at: nowIso },
                ],
              }
            : t
        ),
      };

    case 'RESOLVE_TICKET':
      return {
        ...state,
        supportTickets: state.supportTickets.map((t) =>
          t.id === action.payload ? { ...t, status: 'Resolved' } : t
        ),
      };

    case 'LOG_RETURN':
      return { ...state, returns: [action.payload, ...state.returns] };

    case 'ADD_OLAP_LOG':
      return {
        ...state,
        olapLogs: [
          { ...action.payload, id: generateId('olap'), at: nowIso },
          ...state.olapLogs,
        ].slice(0, 40),
      };

    case 'HYDRATE_FROM_SUPABASE':
      return {
        ...state,
        ...action.payload,
        products: action.payload.products?.length ? action.payload.products : state.products,
        categories: action.payload.categories?.length ? action.payload.categories : state.categories,
        suppliers: action.payload.suppliers?.length ? action.payload.suppliers : state.suppliers,
        customers: action.payload.customers?.length ? action.payload.customers : state.customers,
        orders: action.payload.orders?.length ? action.payload.orders : state.orders,
        reviews: action.payload.reviews?.length ? action.payload.reviews : state.reviews,
        promotions: action.payload.promotions?.length ? action.payload.promotions : state.promotions,
        purchaseOrders: action.payload.purchaseOrders?.length
          ? action.payload.purchaseOrders
          : state.purchaseOrders,
        stockMovements: action.payload.stockMovements?.length
          ? action.payload.stockMovements
          : state.stockMovements,
        notifications: action.payload.notifications?.length
          ? action.payload.notifications
          : state.notifications,
        shippingZones: action.payload.shippingZones?.length
          ? action.payload.shippingZones
          : state.shippingZones,
        supportTickets: action.payload.supportTickets?.length
          ? action.payload.supportTickets
          : state.supportTickets,
        returns: action.payload.returns?.length ? action.payload.returns : state.returns,
        signInAttempts: action.payload.signInAttempts?.length
          ? action.payload.signInAttempts
          : state.signInAttempts,
        olapLogs: action.payload.olapLogs?.length ? action.payload.olapLogs : state.olapLogs,
        settings: action.payload.settings ?? state.settings,
      };

    case 'RESET_DEMO_DATA': {
      const fresh = createSeedState();
      void seedAllToSupabase(fresh);
      return fresh;
    }

    default:
      return state;
  }
}

interface StoreContextValue {
  state: StoreState;
  dispatch: React.Dispatch<Action>;
  toasts: ToastMessage[];
  showToast: (text: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  miniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(storeReducer, undefined, loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const hydratedRef = useRef(false);
  const prevStateRef = useRef<StoreState>(state);

  // Initial live Supabase sync: pull live rows OR auto-seed empty Supabase tables
  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetchAllFromSupabase();
      if (!active) return;
      if (res.status === 'ok') {
        dispatch({ type: 'HYDRATE_FROM_SUPABASE', payload: res.data });
      } else if (res.status === 'empty') {
        await seedAllToSupabase(state);
      }
      hydratedRef.current = true;
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist to localStorage & live-sync deltas to Supabase
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
    if (hydratedRef.current) {
      void syncStateChangesToSupabase(prevStateRef.current, state);
    }
    prevStateRef.current = state;
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, text, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  return (
    <StoreContext.Provider
      value={{ state, dispatch, toasts, showToast, dismissToast, miniCartOpen, setMiniCartOpen }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
