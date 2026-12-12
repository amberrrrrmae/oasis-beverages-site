import {
  CartItem,
  Order,
  Product,
  Promotion,
  SalesFactRow,
  Settings,
} from '../types';
import { formatPHP } from '../utils/format';

export interface PromoValidationResult {
  valid: boolean;
  promo?: Promotion;
  discount: number;
  reason?: string;
}

export function getPromoStatus(promo: Promotion, now = new Date()): 'Active' | 'Scheduled' | 'Expired' | 'Inactive' {
  if (!promo.active) return 'Inactive';
  const start = new Date(promo.startDate);
  const end = new Date(promo.endDate);
  end.setHours(23, 59, 59, 999);
  if (now < start) return 'Scheduled';
  if (now > end) return 'Expired';
  return 'Active';
}

export function validatePromoCode(
  code: string,
  cartItems: CartItem[],
  products: Product[],
  promotions: Promotion[],
  now = new Date()
): PromoValidationResult {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, discount: 0, reason: 'Please enter a promo code.' };
  }

  const promo = promotions.find((p) => p.code.toUpperCase() === cleanCode);
  if (!promo) {
    return { valid: false, discount: 0, reason: `Promo code "${cleanCode}" not found.` };
  }

  if (!promo.active) {
    return { valid: false, discount: 0, reason: 'This promotion is currently inactive.' };
  }

  const start = new Date(promo.startDate);
  const end = new Date(promo.endDate);
  end.setHours(23, 59, 59, 999);

  if (now < start) {
    return { valid: false, discount: 0, reason: 'This promo code is not active yet.' };
  }
  if (now > end) {
    return { valid: false, discount: 0, reason: 'Code expired.' };
  }

  let subtotal = 0;
  let eligibleSubtotal = 0;

  for (const item of cartItems) {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.volume === item.volume);
    if (!product || !variant) continue;
    const lineTotal = variant.price * item.qty;
    subtotal += lineTotal;
    if (!promo.categoryId || product.categoryId === promo.categoryId) {
      eligibleSubtotal += lineTotal;
    }
  }

  if (subtotal < promo.minSpend) {
    return {
      valid: false,
      discount: 0,
      reason: `Minimum spend ${formatPHP(promo.minSpend)} not met.`,
    };
  }

  if (promo.categoryId && eligibleSubtotal === 0) {
    return {
      valid: false,
      discount: 0,
      reason: 'No items in your cart match the eligible category for this promo.',
    };
  }

  let discount = 0;
  if (promo.type === 'percent') {
    discount = Math.round(((eligibleSubtotal * promo.value) / 100) * 100) / 100;
  } else {
    discount = Math.min(promo.value, eligibleSubtotal || subtotal);
  }

  return {
    valid: true,
    promo,
    discount,
  };
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  promoResult?: PromoValidationResult;
  vat: number;
  deliveryFee: number;
  total: number;
  hasAgeRestricted: boolean;
  itemCount: number;
}

export function calculateCartTotals(
  cartItems: CartItem[],
  products: Product[],
  promotions: Promotion[],
  settings: Settings,
  appliedPromoCode?: string,
  customDeliveryFee?: number
): CartTotals {
  let subtotal = 0;
  let hasAgeRestricted = false;
  let itemCount = 0;

  for (const item of cartItems) {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.volume === item.volume);
    if (!product || !variant) continue;
    subtotal += variant.price * item.qty;
    itemCount += item.qty;
    if (product.ageRestricted) hasAgeRestricted = true;
  }

  subtotal = Math.round(subtotal * 100) / 100;

  let discount = 0;
  let promoResult: PromoValidationResult | undefined;
  if (appliedPromoCode && appliedPromoCode.trim()) {
    promoResult = validatePromoCode(appliedPromoCode, cartItems, products, promotions);
    if (promoResult.valid) {
      discount = promoResult.discount;
    }
  }

  const netSubtotal = Math.max(0, subtotal - discount);
  const vat = Math.round(((netSubtotal * settings.vatPercent) / 100) * 100) / 100;
  const baseDelivery = customDeliveryFee ?? settings.deliveryFee;
  const deliveryFee =
    itemCount === 0
      ? 0
      : netSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : baseDelivery;
  const total = Math.round((netSubtotal + vat + deliveryFee) * 100) / 100;

  return {
    subtotal,
    discount,
    promoResult,
    vat,
    deliveryFee,
    total,
    hasAgeRestricted,
    itemCount,
  };
}

export function deriveProductStatus(product: Product): Product['status'] {
  if (product.status === 'Draft') return 'Draft';
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  return totalStock <= 0 ? 'Out of Stock' : 'Active';
}

export function buildSalesFacts(orders: Order[], products: Product[]): SalesFactRow[] {
  const rows: SalesFactRow[] = [];
  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    const dateId = order.createdAt.slice(0, 10);
    for (const item of order.items) {
      const product = products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.volume === item.volume);
      const unitCost = item.cost ?? variant?.cost ?? Math.round(item.price * 0.58);
      const revenue = Math.round(item.price * item.qty * 100) / 100;
      const cost = Math.round(unitCost * item.qty * 100) / 100;
      rows.push({
        factId: `${order.id}-${item.productId}-${item.volume}`,
        orderId: order.id,
        productId: item.productId,
        customerId: order.customerId,
        supplierId: product?.supplierId ?? 'sup-1',
        categoryId: product?.categoryId ?? 'cat-1',
        dateId,
        region: order.region || 'Bacolod City',
        paymentMethod: order.paymentMethod,
        quantity: item.qty,
        revenue,
        cost,
        profit: Math.round((revenue - cost) * 100) / 100,
      });
    }
  }
  return rows;
}
