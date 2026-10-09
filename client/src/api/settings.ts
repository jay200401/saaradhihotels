import { apiClient } from './client';

export interface PublicSettings {
  restaurantName: string;
  logoUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  isTaxInclusive: boolean;
  gstPercent: number;
  serviceChargePercent: number;
  packagingFee: number;
  acceptingOnlineOrders: boolean;
  acceptingReservations: boolean;
  acceptingBanquetInquiries: boolean;
}

export const settingsApi = {
  public: () =>
    apiClient.get<{ data: PublicSettings }>('/settings/public').then((r) => r.data.data),
};
