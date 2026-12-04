import type { OrderStatus, PaymentMethod, ReturnExchangeStatus } from '@/types/api';

export type Tone = 'neutral' | 'positive' | 'negative' | 'accent';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  PAID: 'Payment received',
  CONFIRMED: 'Confirmed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const ORDER_STATUS_TONE: Record<OrderStatus, Tone> = {
  PENDING_PAYMENT: 'accent',
  PAID: 'neutral',
  CONFIRMED: 'neutral',
  SHIPPED: 'neutral',
  DELIVERED: 'positive',
  CANCELLED: 'negative',
  REFUNDED: 'negative',
};

/** The backend's forward-only order flow (see OrderServiceImpl.ALLOWED). */
export const ORDER_STEPS: OrderStatus[] = ['PAID', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  RAZORPAY: 'Paid online',
  COD: 'Cash on delivery',
  UPI: 'UPI',
};

export const RETURN_STATUS_LABEL: Record<ReturnExchangeStatus, string> = {
  REQUESTED: 'Requested',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PICKUP_SCHEDULED: 'Pickup scheduled',
  PICKED_UP: 'Picked up',
  RECEIVED: 'Received',
  REFUND_INITIATED: 'Refund started',
  REFUNDED: 'Refunded',
  EXCHANGE_PROCESSING: 'Replacement in progress',
  EXCHANGE_SHIPPED: 'Replacement shipped',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const isPaidState = (s: OrderStatus) => ['PAID', 'CONFIRMED', 'SHIPPED', 'DELIVERED'].includes(s);
