import { apiClient } from './client';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  roles: string[];
  loyaltyPoints: number;
  loyaltyTier: string;
  marketingConsent: boolean;
  addresses: Address[];
}

export interface Address {
  _id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  coordinates?: { lat: number; lng: number };
  isDefault?: boolean;
}

export const authApi = {
  register: (data: { name: string; email: string; phone: string; password: string }) =>
    apiClient.post<{ data: UserProfile }>('/auth/register', data).then((r) => r.data.data),
  login: (data: { email: string; password: string }) =>
    apiClient.post<{ data: UserProfile }>('/auth/login', data).then((r) => r.data.data),
  logout: () => apiClient.post('/auth/logout'),
  me: () => apiClient.get<{ data: UserProfile }>('/auth/me').then((r) => r.data.data),
};
