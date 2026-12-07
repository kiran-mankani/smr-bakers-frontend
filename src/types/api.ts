/* =====================================================================
   Types mirroring the backend (backend/src/models + services).
   Keep in sync when the API changes.
   ===================================================================== */

export type ID = string;

export interface ApiEnvelope<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

/* ============================ Enums ============================ */

export type Role = "customer" | "admin";
export type RecordStatus = "active" | "inactive";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";
export type PaymentMethod = "cod" | "jazzcash" | "easypaisa";
export type PaymentStatus = "pending" | "paid" | "failed" | "refund_pending" | "refunded";
export type ProductUnit = "piece" | "kg" | "g" | "l" | "ml" | "pack" | "dozen" | "box" | "bottle";
export type CouponType = "percentage" | "fixed";
export type NotificationType = "order" | "payment" | "promotion" | "stock" | "account" | "system";
export type StockStatus = "in-stock" | "low-stock" | "out-of-stock";

/* ============================ Users ============================ */

export interface GeoPoint {
  lat?: number;
  lng?: number;
}

export interface AddressInput {
  label?: string;
  fullName: string;
  phone: string;
  addressLine: string;
  area?: string;
  city: string;
  province?: string;
  postalCode?: string;
  landmark?: string;
  location?: GeoPoint;
  isDefault?: boolean;
}

export interface Address extends AddressInput {
  _id: ID;
  label: string;
  isDefault: boolean;
}

export interface User {
  _id: ID;
  name: string;
  email: string;
  phone: string;
  role: Role;
  isVerified: boolean;
  isActive: boolean;
  blockedReason?: string;
  lastLoginAt?: string;
  profile: {
    profileImage: string;
    gender: "male" | "female" | "other" | "";
    dateOfBirth?: string;
    bio: string;
    language: "en" | "ur";
  };
  addresses: Address[];
  notificationPreferences: {
    orderUpdates: boolean;
    promotions: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
}

/* ============================ Catalog ============================ */

export interface CategoryRef {
  _id: ID;
  name: string;
  slug: string;
}

export interface Category {
  _id: ID;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  parent: ID | CategoryRef | null;
  sortOrder: number;
  isFeatured: boolean;
  status: RecordStatus;
  children?: Category[];
}

export interface Product {
  _id: ID;
  id?: ID;
  name: string;
  slug: string;
  description: string;
  sku?: string;
  barcode?: string;
  price: number;
  costPrice?: number;
  discount: number;
  finalPrice: number;
  unit: ProductUnit;
  unitValue: number;
  categoryId: CategoryRef | ID;
  brand: string;
  tags: string[];
  stock: number;
  lowStockThreshold: number;
  maxOrderQuantity: number;
  soldCount: number;
  images: string[];
  ratingAverage: number;
  ratingCount: number;
  isFeatured: boolean;
  status: RecordStatus;
  stockStatus: StockStatus;
  inStock: boolean;
  createdAt: string;
}

export interface ProductQuery {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  onSale?: boolean;
  status?: RecordStatus;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export type ProductSort =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "popular"
  | "rating"
  | "name"
  | "discount";

export interface Review {
  _id: ID;
  productId: ID | { _id: ID; name: string; slug: string; images: string[] };
  userId: { _id: ID; name: string; email?: string; profile?: { profileImage?: string } } | null;
  rating: number;
  comment: string;
  isVisible: boolean;
  createdAt: string;
}

export interface ReviewList extends Paginated<Review> {
  distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
}

/* ============================ Cart ============================ */

export interface CartLine {
  productId: ID;
  name: string;
  slug: string;
  sku: string;
  image: string;
  unit: ProductUnit;
  unitValue: number;
  price: number;
  discount: number;
  finalPrice: number;
  quantity: number;
  lineTotal: number;
  stock: number;
  maxOrderQuantity: number;
  available: boolean;
}

export interface CartIssue {
  productId: ID;
  code: "REMOVED" | "UNAVAILABLE" | "OUT_OF_STOCK" | "INSUFFICIENT_STOCK" | "MAX_QTY";
  message: string;
}

export interface PriceSummary {
  subtotal: number;
  discount: number;
  itemsTotal: number;
  couponCode: string | null;
  couponDiscount: number;
  couponError: string | null;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  amountForFreeDelivery: number;
  minOrderAmount: number;
  total: number;
  count: number;
}

export interface Cart extends PriceSummary {
  _id: ID;
  items: CartLine[];
  issues: CartIssue[];
  canCheckout: boolean;
}

export interface PaymentMethodOption {
  method: PaymentMethod;
  label: string;
  enabled: boolean;
  maxAmount?: number;
}

export interface CheckoutSummary extends PriceSummary {
  items: CartLine[];
  issues: CartIssue[];
  paymentMethods: PaymentMethodOption[];
}

/* ============================ Orders ============================ */

export interface OrderItem {
  productId: ID;
  productName: string;
  image: string;
  sku: string;
  unit: ProductUnit;
  unitValue: number;
  quantity: number;
  price: number;
  discount: number;
  finalPrice: number;
  subtotal: number;
  isReviewed: boolean;
}

export interface OrderPayment {
  method: PaymentMethod;
  status: PaymentStatus;
  gatewayRef: string | null;
  transactionId: string | null;
  attempts: number;
  paidAt?: string;
  expiresAt?: string;
  failureReason: string;
}

export interface StatusHistoryEntry {
  status: string;
  note: string;
  changedBy: ID | { _id: ID; name: string; role: Role } | null;
  at: string;
}

export interface Order {
  _id: ID;
  orderNumber: string;
  userId: ID | { _id: ID; name: string; email: string; phone?: string };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  couponDiscount: number;
  deliveryFee: number;
  total: number;
  currency: string;
  shippingAddress: Omit<AddressInput, "label" | "isDefault"> & { country: string };
  customerNote: string;
  payment: OrderPayment;
  orderStatus: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  cancelReason: string;
  cancelledBy: "customer" | "admin" | "system" | "";
  cancelledAt?: string;
  deliveredAt?: string;
  /* PDF receipt (private on Cloudinary; download through the receipt link endpoint) */
  receipt?: { url: string; cancelled: boolean; generatedAt?: string };
  createdAt: string;
  updatedAt: string;
}

export interface ReceiptLink {
  url: string;
  expiresAt: string;
  orderNumber: string;
}

export interface AdminOrder extends Order {
  adminNote?: string;
  allowedTransitions: OrderStatus[];
  paymentAttempts: PaymentAttempt[];
}

export interface PaymentAttempt {
  _id: ID;
  method: PaymentMethod;
  gatewayRef: string;
  amount: number;
  status: "initiated" | "success" | "failed" | "expired";
  transactionId: string | null;
  responseCode: string;
  responseMessage: string;
  createdAt: string;
}

export interface PlaceOrderInput {
  paymentMethod: PaymentMethod;
  addressId?: ID;
  shippingAddress?: AddressInput;
  customerNote?: string;
}

export interface PaymentRequest {
  orderId: ID;
  orderNumber: string;
  amount: number;
  actionUrl: string;
  method: "POST" | "GET";
  fields: Record<string, string>;
}

export interface PlaceOrderResult {
  order: Order;
  paymentRequest: PaymentRequest | null;
}

export interface PaymentStatusResult {
  orderId: ID;
  orderStatus: OrderStatus;
  payment: OrderPayment;
}

/* ============================ Notifications ============================ */

export interface AppNotification {
  _id: ID;
  type: NotificationType;
  title: string;
  body: string;
  image: string;
  data: Record<string, string>;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationList extends Paginated<AppNotification> {
  unreadCount: number;
}

/* ============================ Store config ============================ */

export interface StoreConfig {
  storeName: string;
  currency: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  minOrderAmount: number;
  codMaxOrderAmount: number;
  paymentTimeoutMinutes: number;
  paymentMethods: PaymentMethodOption[];
}

/* ============================ Admin ============================ */

export interface DashboardStats {
  totals: {
    customers: number;
    newCustomersToday: number;
    products: number;
    activeProducts: number;
    outOfStockProducts: number;
    lowStockProducts: number;
    orders: number;
    orderCounts: Record<OrderStatus, number>;
    revenue: number;
    todayOrders: number;
    todaySales: number;
    pendingRefunds: number;
  };
  recentOrders: Order[];
  topProducts: { productId: ID; name: string; image: string; quantity: number; revenue: number }[];
}

export interface SalesReport {
  from: string;
  to: string;
  groupBy: "day" | "month";
  rows: { period: string; orders: number; items: number; sales: number; paid: number }[];
}

export interface AdminUser extends User {
  stats?: { orders: number; cancelled: number; totalSpent: number; lastOrderAt: string | null };
}

export interface Coupon {
  _id: ID;
  code: string;
  description: string;
  type: CouponType;
  value: number;
  maxDiscount: number | null;
  minOrderAmount: number;
  startsAt: string;
  expiresAt: string;
  usageLimit: number | null;
  perUserLimit: number;
  usedCount: number;
  isActive: boolean;
}

export type CouponInput = Partial<Omit<Coupon, "_id" | "usedCount">>;

export interface InventoryLog {
  _id: ID;
  productId: { _id: ID; name: string; sku?: string } | null;
  change: number;
  stockAfter: number;
  reason: "order" | "order_cancelled" | "order_returned" | "restock" | "adjustment" | "damage" | "initial";
  note: string;
  performedBy: { _id: ID; name: string } | null;
  createdAt: string;
}

export type ProductInput = Partial<
  Pick<
    Product,
    | "name"
    | "description"
    | "sku"
    | "barcode"
    | "price"
    | "costPrice"
    | "discount"
    | "unit"
    | "unitValue"
    | "brand"
    | "tags"
    | "stock"
    | "lowStockThreshold"
    | "maxOrderQuantity"
    | "images"
    | "isFeatured"
    | "status"
  >
> & { categoryId?: ID };

export type CategoryInput = Partial<
  Pick<Category, "name" | "description" | "image" | "icon" | "sortOrder" | "isFeatured" | "status">
> & { parent?: ID | null };
