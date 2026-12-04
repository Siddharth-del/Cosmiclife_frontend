import type { Address, AddressInput } from '@/types/api';
import { http } from './client';

export const listAddresses = async () => (await http.get<Address[]>('/api/users/addresses')).data;
export const getAddress = async (id: number) => (await http.get<Address>(`/api/users/addresses/${id}`)).data;
export const createAddress = async (input: AddressInput) => (await http.post<Address>('/api/addresses', input)).data;
export const updateAddress = async (id: number, input: AddressInput) =>
  (await http.put<Address>(`/api/addresses/${id}`, input)).data;
export const deleteAddress = async (id: number) => (await http.delete<string>(`/api/addresses/${id}`)).data;
