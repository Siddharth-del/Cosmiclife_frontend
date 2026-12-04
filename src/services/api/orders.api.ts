import type { Order, Paged, RequestType, ReturnExchange } from '@/types/api';
import { http } from './client';

export const listOrders = async () => (await http.get<Order[]>('/api/orders')).data;
export const getOrder = async (id: number) => (await http.get<Order>(`/api/orders/${id}`)).data;

export async function downloadInvoice(orderId: number): Promise<Blob> {
  const { data } = await http.get<Blob>(`/api/orders/${orderId}/invoice`, { responseType: 'blob' });
  return data;
}

export async function listReturnRequests(): Promise<ReturnExchange[]> {
  const { data } = await http.get<Paged<ReturnExchange>>('/api/customer/return/order', {
    params: { pageNumber: 0, pageSize: 100, sortBy: 'returnId' },
  });
  return data.content ?? [];
}

export const createReturnRequest = async (body: { orderId: number; requestType: RequestType; description: string }) =>
  (await http.post<ReturnExchange>('/api/customer/return/order', body)).data;
