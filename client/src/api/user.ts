import { apiClient } from './client';
import { Address, UserProfile } from './auth';
import { MenuItem } from './menu';

export interface PaymentMethod {
  _id: string;
  label: string;
  brand: string;
  last4: string;
  isDefault: boolean;
}

export const userApi = {
  getMe: () => apiClient.get<{ data: UserProfile }>('/users/me').then((r) => r.data.data),
  updateMe: (data: Partial<Pick<UserProfile, 'name' | 'marketingConsent'>>) =>
    apiClient.put<{ data: UserProfile }>('/users/me', data).then((r) => r.data.data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.put<{ data: { success: boolean } }>('/users/me/password', data).then((r) => r.data.data),

  getAddresses: () =>
    apiClient.get<{ data: Address[] }>('/users/me/addresses').then((r) => r.data.data),
  addAddress: (data: Omit<Address, '_id'>) =>
    apiClient.post<{ data: Address }>('/users/me/addresses', data).then((r) => r.data.data),
  updateAddress: (id: string, data: Partial<Omit<Address, '_id'>>) =>
    apiClient.put<{ data: Address }>(`/users/me/addresses/${id}`, data).then((r) => r.data.data),
  deleteAddress: (id: string) => apiClient.delete(`/users/me/addresses/${id}`),
  setDefaultAddress: (id: string) =>
    apiClient.patch<{ data: Address[] }>(`/users/me/addresses/${id}/default`).then((r) => r.data.data),

  getWishlist: () => apiClient.get<{ data: MenuItem[] }>('/users/me/wishlist').then((r) => r.data.data),
  addToWishlist: (menuItemId: string) =>
    apiClient.post('/users/me/wishlist', { menuItemId }).then((r) => r.data.data),
  removeFromWishlist: (menuItemId: string) =>
    apiClient.delete(`/users/me/wishlist/${menuItemId}`),

  getPaymentMethods: () =>
    apiClient.get<{ data: PaymentMethod[] }>('/users/me/payment-methods').then((r) => r.data.data),
  addPaymentMethod: (data: Omit<PaymentMethod, '_id'>) =>
    apiClient.post<{ data: PaymentMethod }>('/users/me/payment-methods', data).then((r) => r.data.data),
  deletePaymentMethod: (id: string) => apiClient.delete(`/users/me/payment-methods/${id}`),
};
