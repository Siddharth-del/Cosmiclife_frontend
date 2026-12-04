import type { Cart } from '@/types/api';
import { http } from './client';

export const getCart = async () => (await http.get<Cart>('/api/carts/users/cart')).data;

/** Adds `quantity` on top of what is already in the cart (max 10 per product, and never above stock). */
export const addToCart = async (productId: number, quantity: number) =>
  (await http.post<Cart>(`/api/carts/products/${productId}/quantity/${quantity}`)).data;

/** The backend treats "delete" as -1 and anything else as +1. */
export const stepCartQuantity = async (productId: number, operation: 'add' | 'delete') =>
  (await http.put<Cart>(`/api/cart/products/${productId}/quantity/${operation}`)).data;

export const removeFromCart = async (cartId: number, productId: number) =>
  (await http.delete<string>(`/api/carts/${cartId}/product/${productId}`)).data;
