import { createClient } from '@supabase/supabase-js';
import {
  Category,
  Customer,
  Notification,
  OlapLogEntry,
  Order,
  Product,
  Promotion,
  PurchaseOrder,
  ReturnRecord,
  Review,
  Settings,
  ShippingZone,
  SignInAttempt,
  StockMovement,
  StoreState,
  Supplier,
  SupportTicket,
} from '../types';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://olcawbirueytovhxuxtw.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_mI9rAIwAvXvohvm_o5xRYA_--Yuyx34';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Mappers: TypeScript camelCase <-> Postgres snake_case
const mapCategoryToDb = (c: Category) => ({
  id: c.id,
  name: c.name,
  icon: c.icon,
  color: c.color,
  description: c.description,
  subcategories: c.subcategories,
  active: c.active,
  sort_order: c.sortOrder,
});

const mapCategoryFromDb = (r: any): Category => ({
  id: r.id,
  name: r.name,
  icon: r.icon,
  color: r.color,
  description: r.description,
  subcategories: r.subcategories || [],
  active: Boolean(r.active),
  sortOrder: Number(r.sort_order ?? 1),
});

const mapSupplierToDb = (s: Supplier) => ({
  id: s.id,
  name: s.name,
  contact_person: s.contactPerson,
  phone: s.phone,
  email: s.email,
  address: s.address,
  lead_time_days: s.leadTimeDays,
  rating: s.rating,
  status: s.status,
});

const mapSupplierFromDb = (r: any): Supplier => ({
  id: r.id,
  name: r.name,
  contactPerson: r.contact_person,
  phone: r.phone,
  email: r.email,
  address: r.address,
  leadTimeDays: Number(r.lead_time_days ?? 3),
  rating: Number(r.rating ?? 4.8),
  status: r.status,
});

const mapProductToDb = (p: Product) => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  category_id: p.categoryId,
  subcategory: p.subcategory,
  description: p.description,
  variants: p.variants,
  supplier_id: p.supplierId,
  shelf_life_days: p.shelfLifeDays,
  ingredients: p.ingredients,
  nutrition: p.nutrition,
  tags: p.tags,
  age_restricted: p.ageRestricted,
  status: p.status,
  images: p.images,
  created_at: p.createdAt,
  sold_count: p.soldCount,
  rating_avg: p.ratingAvg,
});

const mapProductFromDb = (r: any): Product => ({
  id: r.id,
  sku: r.sku,
  name: r.name,
  categoryId: r.category_id,
  subcategory: r.subcategory || '',
  description: r.description || '',
  variants: r.variants || [],
  supplierId: r.supplier_id,
  shelfLifeDays: Number(r.shelf_life_days ?? 180),
  ingredients: r.ingredients || '',
  nutrition: r.nutrition || { calories: 0, sugar: '0g', caffeine: '0mg' },
  tags: r.tags || [],
  ageRestricted: Boolean(r.age_restricted),
  status: r.status,
  images: r.images || [],
  createdAt: r.created_at,
  soldCount: Number(r.sold_count ?? 0),
  ratingAvg: Number(r.rating_avg ?? 5),
});

const mapCustomerToDb = (c: Customer) => ({
  id: c.id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  addresses: c.addresses,
  saved_addresses: c.savedAddresses ?? [],
  region: c.region,
  loyalty_points: c.loyaltyPoints,
  join_date: c.joinDate,
  status: c.status,
});

const mapCustomerFromDb = (r: any): Customer => ({
  id: r.id,
  name: r.name,
  email: r.email,
  phone: r.phone,
  addresses: r.addresses || [],
  savedAddresses: r.saved_addresses || [],
  region: r.region || 'Bacolod City',
  loyaltyPoints: Number(r.loyalty_points ?? 0),
  joinDate: r.join_date,
  status: r.status,
});

const mapOrderToDb = (o: Order) => ({
  id: o.id,
  customer_id: o.customerId,
  customer_name: o.customerName ?? null,
  customer_email: o.customerEmail ?? null,
  customer_phone: o.customerPhone ?? null,
  order_type: o.orderType ?? 'Delivery',
  table_number: o.tableNumber ?? null,
  items: o.items,
  subtotal: o.subtotal,
  discount: o.discount,
  promo_code: o.promoCode ?? null,
  vat: o.vat,
  delivery_fee: o.deliveryFee,
  total: o.total,
  payment_method: o.paymentMethod,
  address: o.address,
  region: o.region ?? 'Bacolod City',
  time_slot: o.timeSlot,
  tracking_number: o.trackingNumber ?? null,
  status: o.status,
  status_history: o.statusHistory,
  created_at: o.createdAt,
});

const mapOrderFromDb = (r: any): Order => ({
  id: r.id,
  customerId: r.customer_id,
  customerName: r.customer_name ?? undefined,
  customerEmail: r.customer_email ?? undefined,
  customerPhone: r.customer_phone ?? undefined,
  orderType: r.order_type ?? 'Delivery',
  tableNumber: r.table_number ?? undefined,
  items: r.items || [],
  subtotal: Number(r.subtotal ?? 0),
  discount: Number(r.discount ?? 0),
  promoCode: r.promo_code ?? undefined,
  vat: Number(r.vat ?? 0),
  deliveryFee: Number(r.delivery_fee ?? 0),
  total: Number(r.total ?? 0),
  paymentMethod: r.payment_method,
  address: r.address,
  region: r.region ?? 'Bacolod City',
  timeSlot: r.time_slot,
  trackingNumber: r.tracking_number ?? undefined,
  status: r.status,
  statusHistory: r.status_history || [],
  createdAt: r.created_at,
});

const mapReviewToDb = (r: Review) => ({
  id: r.id,
  product_id: r.productId,
  customer_name: r.customerName,
  rating: r.rating,
  comment: r.comment,
  created_at: r.createdAt,
});

const mapReviewFromDb = (r: any): Review => ({
  id: r.id,
  productId: r.product_id,
  customerName: r.customer_name,
  rating: Number(r.rating),
  comment: r.comment,
  createdAt: r.created_at,
});

const mapPromoToDb = (p: Promotion) => ({
  id: p.id,
  name: p.name,
  code: p.code,
  type: p.type,
  value: p.value,
  min_spend: p.minSpend,
  category_id: p.categoryId ?? null,
  start_date: p.startDate,
  end_date: p.endDate,
  active: p.active,
});

const mapPromoFromDb = (r: any): Promotion => ({
  id: r.id,
  name: r.name,
  code: r.code,
  type: r.type,
  value: Number(r.value),
  minSpend: Number(r.min_spend ?? 0),
  categoryId: r.category_id ?? undefined,
  startDate: r.start_date,
  endDate: r.end_date,
  active: Boolean(r.active),
});

const mapPoToDb = (p: PurchaseOrder) => ({
  id: p.id,
  supplier_id: p.supplierId,
  items: p.items,
  total: p.total,
  status: p.status,
  created_at: p.createdAt,
  received_at: p.receivedAt ?? null,
});

const mapPoFromDb = (r: any): PurchaseOrder => ({
  id: r.id,
  supplierId: r.supplier_id,
  items: r.items || [],
  total: Number(r.total ?? 0),
  status: r.status,
  createdAt: r.created_at,
  receivedAt: r.received_at ?? undefined,
});

const mapMovementToDb = (m: StockMovement) => ({
  id: m.id,
  product_id: m.productId,
  volume: m.volume,
  change: m.change,
  reason: m.reason,
  location: m.location ?? null,
  note: m.note ?? null,
  at: m.at,
});

const mapMovementFromDb = (r: any): StockMovement => ({
  id: r.id,
  productId: r.product_id,
  volume: r.volume,
  change: Number(r.change),
  reason: r.reason,
  location: r.location ?? undefined,
  note: r.note ?? undefined,
  at: r.at,
});

const mapNotifToDb = (n: Notification) => ({
  id: n.id,
  text: n.text,
  type: n.type,
  read: n.read,
  at: n.at,
  link: n.link ?? null,
});

const mapNotifFromDb = (r: any): Notification => ({
  id: r.id,
  text: r.text,
  type: r.type,
  read: Boolean(r.read),
  at: r.at,
  link: r.link ?? undefined,
});

const mapZoneToDb = (z: ShippingZone) => ({
  id: z.id,
  name: z.name,
  region: z.region,
  fee: z.fee,
  free_threshold: z.freeThreshold,
  estimated_days: z.estimatedDays,
  active: z.active,
});

const mapZoneFromDb = (r: any): ShippingZone => ({
  id: r.id,
  name: r.name,
  region: r.region,
  fee: Number(r.fee),
  freeThreshold: Number(r.free_threshold),
  estimatedDays: r.estimated_days,
  active: Boolean(r.active),
});

const mapTicketToDb = (t: SupportTicket) => ({
  id: t.id,
  customer_id: t.customerId,
  customer_name: t.customerName,
  subject: t.subject,
  message: t.message,
  status: t.status,
  created_at: t.createdAt,
  replies: t.replies,
});

const mapTicketFromDb = (r: any): SupportTicket => ({
  id: r.id,
  customerId: r.customer_id,
  customerName: r.customer_name,
  subject: r.subject,
  message: r.message,
  status: r.status,
  createdAt: r.created_at,
  replies: r.replies || [],
});

const mapReturnToDb = (r: ReturnRecord) => ({
  id: r.id,
  order_id: r.orderId,
  product_id: r.productId,
  volume: r.volume,
  qty: r.qty,
  reason: r.reason,
  refund_amount: r.refundAmount,
  status: r.status,
  at: r.at,
});

const mapReturnFromDb = (r: any): ReturnRecord => ({
  id: r.id,
  orderId: r.order_id,
  productId: r.product_id,
  volume: r.volume,
  qty: Number(r.qty),
  reason: r.reason,
  refundAmount: Number(r.refund_amount ?? 0),
  status: r.status,
  at: r.at,
});

const mapSignInFromDb = (r: any): SignInAttempt => ({
  id: r.id,
  email: r.email,
  success: Boolean(r.success),
  reason: r.reason ?? undefined,
  ip: r.ip,
  at: r.at,
});

const mapOlapToDb = (o: OlapLogEntry) => ({
  id: o.id,
  operation: o.operation,
  details: o.details,
  engine_mode: o.engineMode,
  at: o.at,
});

const mapOlapFromDb = (r: any): OlapLogEntry => ({
  id: r.id,
  operation: r.operation,
  details: r.details,
  engineMode: r.engine_mode,
  at: r.at,
});

async function upsertBatch(table: string, rows: any[]) {
  if (rows.length === 0) return;
  const chunkSize = 50;
  for (let i = 0; i < rows.length; i += chunkSize) {
    await supabase.from(table).upsert(rows.slice(i, i + chunkSize), { onConflict: 'id' });
  }
}

export async function seedAllToSupabase(state: StoreState): Promise<boolean> {
  try {
    await Promise.all([
      upsertBatch('categories', state.categories.map(mapCategoryToDb)),
      upsertBatch('suppliers', state.suppliers.map(mapSupplierToDb)),
      upsertBatch('products', state.products.map(mapProductToDb)),
      upsertBatch('customers', state.customers.map(mapCustomerToDb)),
      upsertBatch('orders', state.orders.map(mapOrderToDb)),
      upsertBatch('reviews', state.reviews.map(mapReviewToDb)),
      upsertBatch('promotions', state.promotions.map(mapPromoToDb)),
      upsertBatch('purchase_orders', state.purchaseOrders.map(mapPoToDb)),
      upsertBatch('stock_movements', state.stockMovements.map(mapMovementToDb)),
      upsertBatch('notifications', state.notifications.map(mapNotifToDb)),
      upsertBatch('shipping_zones', state.shippingZones.map(mapZoneToDb)),
      upsertBatch('support_tickets', state.supportTickets.map(mapTicketToDb)),
      upsertBatch('returns', state.returns.map(mapReturnToDb)),
      upsertBatch('sign_in_attempts', state.signInAttempts),
      upsertBatch('olap_logs', state.olapLogs.map(mapOlapToDb)),
      supabase.from('app_settings').upsert({ id: 'default', config: state.settings }, { onConflict: 'id' }),
    ]);
    return true;
  } catch {
    return false;
  }
}

export type FetchResult =
  | { status: 'ok'; data: Partial<StoreState> }
  | { status: 'empty' }
  | { status: 'no_tables' };

export async function fetchAllFromSupabase(): Promise<FetchResult> {
  try {
    const prodProbe = await supabase.from('products').select('*');
    if (prodProbe.error) {
      return { status: 'no_tables' };
    }
    if (!prodProbe.data || prodProbe.data.length === 0) {
      return { status: 'empty' };
    }

    const [
      cats,
      sups,
      custs,
      ords,
      revs,
      promos,
      pos,
      movs,
      notifs,
      zones,
      tix,
      rets,
      auths,
      olaps,
      sets,
    ] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('suppliers').select('*'),
      supabase.from('customers').select('*'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('promotions').select('*'),
      supabase.from('purchase_orders').select('*').order('created_at', { ascending: false }),
      supabase.from('stock_movements').select('*').order('at', { ascending: false }),
      supabase.from('notifications').select('*').order('at', { ascending: false }),
      supabase.from('shipping_zones').select('*'),
      supabase.from('support_tickets').select('*').order('created_at', { ascending: false }),
      supabase.from('returns').select('*').order('at', { ascending: false }),
      supabase.from('sign_in_attempts').select('*').order('at', { ascending: false }),
      supabase.from('olap_logs').select('*').order('at', { ascending: false }),
      supabase.from('app_settings').select('*').eq('id', 'default').maybeSingle(),
    ]);

    return {
      status: 'ok',
      data: {
        products: prodProbe.data.map(mapProductFromDb),
        categories: (cats.data || []).map(mapCategoryFromDb),
        suppliers: (sups.data || []).map(mapSupplierFromDb),
        customers: (custs.data || []).map(mapCustomerFromDb),
        orders: (ords.data || []).map(mapOrderFromDb),
        reviews: (revs.data || []).map(mapReviewFromDb),
        promotions: (promos.data || []).map(mapPromoFromDb),
        purchaseOrders: (pos.data || []).map(mapPoFromDb),
        stockMovements: (movs.data || []).map(mapMovementFromDb),
        notifications: (notifs.data || []).map(mapNotifFromDb),
        shippingZones: (zones.data || []).map(mapZoneFromDb),
        supportTickets: (tix.data || []).map(mapTicketFromDb),
        returns: (rets.data || []).map(mapReturnFromDb),
        signInAttempts: (auths.data || []).map(mapSignInFromDb),
        olapLogs: (olaps.data || []).map(mapOlapFromDb),
        settings: sets.data?.config ? (sets.data.config as Settings) : undefined,
      },
    };
  } catch {
    return { status: 'no_tables' };
  }
}

async function syncCollection<T extends { id: string }>(
  table: string,
  prev: T[],
  next: T[],
  mapper: (item: T) => any
) {
  if (prev === next) return;
  const nextIds = new Set(next.map((i) => i.id));
  const deletedIds = prev.filter((i) => !nextIds.has(i.id)).map((i) => i.id);
  const changed = next.filter((item) => {
    const old = prev.find((p) => p.id === item.id);
    return !old || JSON.stringify(old) !== JSON.stringify(item);
  });
  if (changed.length > 0) {
    await upsertBatch(table, changed.map(mapper));
  }
  if (deletedIds.length > 0) {
    await supabase.from(table).delete().in('id', deletedIds);
  }
}

export async function syncStateChangesToSupabase(prev: StoreState, next: StoreState) {
  try {
    await Promise.all([
      syncCollection('categories', prev.categories, next.categories, mapCategoryToDb),
      syncCollection('suppliers', prev.suppliers, next.suppliers, mapSupplierToDb),
      syncCollection('products', prev.products, next.products, mapProductToDb),
      syncCollection('customers', prev.customers, next.customers, mapCustomerToDb),
      syncCollection('orders', prev.orders, next.orders, mapOrderToDb),
      syncCollection('reviews', prev.reviews, next.reviews, mapReviewToDb),
      syncCollection('promotions', prev.promotions, next.promotions, mapPromoToDb),
      syncCollection('purchase_orders', prev.purchaseOrders, next.purchaseOrders, mapPoToDb),
      syncCollection('stock_movements', prev.stockMovements, next.stockMovements, mapMovementToDb),
      syncCollection('notifications', prev.notifications, next.notifications, mapNotifToDb),
      syncCollection('shipping_zones', prev.shippingZones, next.shippingZones, mapZoneToDb),
      syncCollection('support_tickets', prev.supportTickets, next.supportTickets, mapTicketToDb),
      syncCollection('returns', prev.returns, next.returns, mapReturnToDb),
      syncCollection('sign_in_attempts', prev.signInAttempts, next.signInAttempts, (x) => x),
      syncCollection('olap_logs', prev.olapLogs, next.olapLogs, mapOlapToDb),
      prev.settings !== next.settings
        ? supabase.from('app_settings').upsert({ id: 'default', config: next.settings }, { onConflict: 'id' })
        : Promise.resolve(),
    ]);
  } catch {
    // non-blocking live sync
  }
}
