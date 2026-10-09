import { apiClient } from './client';

export const couponApi = {
  validate: (data: { code: string; cartSubTotal: number; orderType: string }) =>
    apiClient.post<{ data: { code: string; discount: number } }>('/coupons/validate', data).then((r) => r.data.data),
};
