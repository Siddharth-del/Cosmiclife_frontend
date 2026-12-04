/**
 * Types mirror the Spring Boot DTOs in Forgex/src/main/java/com/example/ForgeX/dto.
 * Money fields are integers in the minor unit (paise for INR, cents for USD).
 */

export type Market = 'IN' | 'INTL';
export type Currency = 'INR' | 'USD';
export type Gender = 'MEN' | 'WOMEN' | 'UNISEX';
export type PaymentMethod = 'RAZORPAY' | 'COD' | 'UPI';
export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';
export type PaymentStatus = 'CREATED' | 'CAPTURED' | 'FAILED' | 'REFUNDED' | 'PENDING_COD';
export type RequestType = 'REPLACE' | 'RETURN';
export type ReturnExchangeStatus =
  | 'REQUESTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'PICKUP_SCHEDULED'
  | 'PICKED_UP'
  | 'RECEIVED'
  | 'REFUND_INITIATED'
  | 'REFUNDED'
  | 'EXCHANGE_PROCESSING'
  | 'EXCHANGE_SHIPPED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Paged<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

/* ---------- catalogue ---------- */

export interface ProductImage {
  imageId: number;
  imageUrl: string;
  sortOrder: number;
}

export interface Product {
  productId: number;
  name: string;
  slug: string;
  description?: string | null;
  categoryId?: number | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  /** Legacy code computed by the backend: ATTAR | PERFUME | HANDICRAFT | null */
  category?: string | null;
  productTypeId?: number | null;
  productTypeName?: string | null;
  productTypeSlug?: string | null;
  gender?: Gender | null;
  fragranceFamily?: string | null;
  material?: string | null;
  /** In cart responses this is the quantity in the cart. */
  quantity?: number | null;
  mrp?: number | null;
  price?: number | null;
  /** Percent off MRP (INR). */
  discount?: number | null;
  mrpUsd?: number | null;
  priceUsd?: number | null;
  discountUsd?: number | null;
  stock?: number | null;
  image?: string | null;
  images?: ProductImage[];
  active?: boolean | null;
}

export interface Category {
  categoryId: number;
  categoryName: string;
  slug?: string | null;
  description?: string | null;
  iconImage?: string | null;
  theme?: string | null;
  sortOrder?: number | null;
  active?: boolean | null;
  productCount?: number | null;
}

export interface ProductType {
  productTypeId: number;
  /** Serialised as `productTypeName`; `typeName`/`name` accepted defensively. */
  productTypeName?: string;
  typeName?: string;
  name?: string;
  slug: string;
  displayOrder?: number | null;
  categoryId: number;
  categoryName?: string | null;
  categorySlug?: string | null;
  active?: boolean | null;
  productCount?: number | null;
}

export type BannerPlacement =
  | 'HERO'
  | 'SPLIT_ATTAR'
  | 'SPLIT_PERFUME'
  | 'CATEGORY'
  | 'GIFTING'
  | 'BUILD_YOUR_BOX'
  | 'FRAGRANCE_DISCOVERY'
  | 'JOURNAL'
  | 'PROMO_STRIP';

export interface BannerImage {
  imageId: number;
  sortOrder?: number | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  altText?: string | null;
  decorative?: boolean | null;
  linkHref?: string | null;
  linkLabel?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
  subheading?: string | null;
}

export interface Banner {
  bannerId: number;
  placement: BannerPlacement;
  internalName?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
  subheading?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  theme?: 'LIGHT' | 'DARK' | null;
  sortOrder?: number | null;
  active?: boolean | null;
  live?: boolean | null;
  singleSlot?: boolean | null;
  images: BannerImage[];
}

export type BannerMap = Partial<Record<BannerPlacement, Banner[]>>;

/* ---------- cart / checkout ---------- */

export interface Cart {
  cartId: number;
  /** INR paise only. For INTL, derive totals from product.priceUsd or use /checkout/preview. */
  totalPrice: number;
  products: Product[];
}

export interface PriceBreakdown {
  subtotal: number;
  mrpTotal: number;
  productSavings: number;
  couponDiscount: number;
  couponCode: string | null;
  couponMessage: string | null;
  shipping: number;
  total: number;
}

export interface CheckoutRequest {
  addressId: number;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  market: Market;
}

export interface CheckoutResponse {
  orderId: number;
  status: OrderStatus;
  price?: PriceBreakdown;
  razorpayKeyId?: string;
  razorpayOrderId?: string;
  /** minor unit */
  amount?: number;
  currency?: string;
  customerEmail?: string;
}

export interface PaymentVerifyRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/* ---------- account ---------- */

export interface Address {
  addressId: number;
  street: string;
  buildingName: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  phoneNumber: string;
}
export type AddressInput = Omit<Address, 'addressId'>;

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  roles: string[];
}

export interface OrderItem {
  orderItemId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  mrp: number | null;
  lineTotal: number;
}

export interface Order {
  orderId: number;
  email: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus | null;
  subtotal: number;
  discount: number | null;
  shipping: number | null;
  total: number;
  couponCode: string | null;
  market: Market;
  currency: Currency | string;
  addressId: number | null;
  createdAt: string;
  paidAt: string | null;
  orderItems: OrderItem[];
}

export interface ReturnExchange {
  returnExchangeId: string;
  orderId?: number;
  orderNumber?: string;
  requestType: RequestType;
  status: ReturnExchangeStatus;
  description: string;
  requestedAt?: string | null;
  approvedAt?: string | null;
  completedAt?: string | null;
  adminNote?: string | null;
}
