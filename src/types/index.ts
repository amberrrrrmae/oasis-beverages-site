export type ProductStatus = 'Active' | 'Draft' | 'Out of Stock';
export type SupplierStatus = 'Active' | 'Inactive';
export type PurchaseOrderStatus = 'Draft' | 'Sent' | 'Received';
export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';
export type PaymentMethod = 'GCash' | 'Maya' | 'Bank Card' | 'COD' | 'Cash';
export type OrderType = 'Delivery' | 'Dine-In' | 'Take-Out';
export const NEGROS_CITIES = ['Bacolod City', 'Talisay City', 'Silay City', 'E.B. Magalona'] as const;
export type CustomerStatus = 'Active' | 'Blocked';
export type PromoType = 'percent' | 'fixed';
export type StockReason =
  | 'Received'
  | 'Damaged'
  | 'Expired'
  | 'Sold'
  | 'Correction'
  | 'Cancelled Order'
  | 'Return';
export type StorageLocation = 'Main Warehouse' | 'Cold Storage' | 'Store Shelf';
export type POV = 'manager' | 'customer';
export type Organization = 'Beverage' | 'Accessories' | 'Clothing';

export interface ProductVariant {
  volume: string;
  price: number;
  cost: number;
  stock: number;
  reorderLevel: number;
  location?: StorageLocation;
  expiryDate?: string; // ISO YYYY-MM-DD
}

export interface ProductNutrition {
  calories: number;
  sugar: string;
  caffeine: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  subcategory: string;
  description: string;
  variants: ProductVariant[];
  supplierId: string;
  shelfLifeDays: number;
  ingredients: string;
  nutrition: ProductNutrition;
  tags: string[];
  ageRestricted: boolean;
  status: ProductStatus;
  images: string[];
  createdAt: string;
  soldCount: number;
  ratingAvg: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  subcategories: string[];
  active: boolean;
  sortOrder: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  leadTimeDays: number;
  rating: number;
  status: SupplierStatus;
}

export interface PurchaseOrderItem {
  productId: string;
  volume: string;
  qty: number;
  unitCost: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  items: PurchaseOrderItem[];
  total: number;
  status: PurchaseOrderStatus;
  createdAt: string;
  receivedAt?: string;
}

export interface OrderItem {
  productId: string;
  volume: string;
  qty: number;
  price: number;
  cost?: number;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  at: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  orderType?: OrderType;
  tableNumber?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  vat: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  address: string;
  region?: string;
  timeSlot: string;
  trackingNumber?: string;
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  createdAt: string;
}

export interface CustomerAddress {
  id: string;
  label: string;
  street: string;
  city: string;
  region: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: string[];
  savedAddresses?: CustomerAddress[];
  region: string;
  loyaltyPoints: number;
  joinDate: string;
  status: CustomerStatus;
}

export interface Review {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Promotion {
  id: string;
  name: string;
  code: string;
  type: PromoType;
  value: number;
  minSpend: number;
  categoryId?: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface StockMovement {
  id: string;
  productId: string;
  volume: string;
  change: number;
  reason: StockReason;
  location?: StorageLocation;
  note?: string;
  at: string;
}

export interface Notification {
  id: string;
  text: string;
  type: 'order' | 'low_stock' | 'system' | 'expiry';
  read: boolean;
  at: string;
  link?: string;
}

export interface ShippingZone {
  id: string;
  name: string;
  region: string;
  fee: number;
  freeThreshold: number;
  estimatedDays: string;
  active: boolean;
}

export interface SupportTicket {
  id: string;
  customerId: string;
  customerName: string;
  subject: string;
  message: string;
  status: 'Open' | 'Replied' | 'Resolved';
  createdAt: string;
  replies: { sender: string; text: string; at: string }[];
}

export interface ReturnRecord {
  id: string;
  orderId: string;
  productId: string;
  volume: string;
  qty: number;
  reason: 'Damaged in Transit' | 'Expired' | 'Wrong Item' | 'Customer Return';
  refundAmount: number;
  status: 'Logged' | 'Refunded' | 'Restocked';
  at: string;
}

export interface SignInAttempt {
  id: string;
  email: string;
  success: boolean;
  reason?: string;
  ip: string;
  at: string;
}

export interface OlapLogEntry {
  id: string;
  operation: 'Roll-Up' | 'Drill-Down' | 'Slice' | 'Dice' | 'Pivot' | 'Refresh' | 'Export';
  details: string;
  engineMode: 'MOLAP' | 'ROLAP' | 'HOLAP';
  at: string;
}

export interface Settings {
  storeName: string;
  vatPercent: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  lowStockDefault: number;
  notifyLowStock: boolean;
  notifyNewOrders: boolean;
  notifyExpiring: boolean;
  mfaEnabled: boolean;
  maxLoginAttempts: number;
  lockoutMinutes: number;
}

export interface ManagerProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  password: string;
}

export interface Session {
  isAuthenticated: boolean;
  pov: POV;
  rememberMe: boolean;
  failedAttempts: number;
  lockedUntil: number | null;
  manager: ManagerProfile;
  customerAuth: {
    isAuthenticated: boolean;
    customerId: string | null;
  };
}

export interface CartItem {
  productId: string;
  volume: string;
  qty: number;
}

export interface SalesFactRow {
  factId: string;
  orderId: string;
  productId: string;
  customerId: string;
  supplierId: string;
  categoryId: string;
  dateId: string;
  region: string;
  paymentMethod: PaymentMethod;
  quantity: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface StoreState {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  orders: Order[];
  customers: Customer[];
  reviews: Review[];
  promotions: Promotion[];
  stockMovements: StockMovement[];
  notifications: Notification[];
  shippingZones: ShippingZone[];
  supportTickets: SupportTicket[];
  returns: ReturnRecord[];
  signInAttempts: SignInAttempt[];
  olapLogs: OlapLogEntry[];
  settings: Settings;
  session: Session;
  cart: CartItem[];
  appliedPromoCode: string;
  wishlist: string[];
  activeCustomerId: string;
}
