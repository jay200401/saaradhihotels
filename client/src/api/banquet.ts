import { apiClient } from './client';

export interface BanquetHall {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  capacityMin: number;
  capacityMax: number;
  basePrice: number;
  perHeadPrice: number;
  images: string[];
  availableTimeSlots: { label: string; startTime: string; endTime: string }[];
  venueType?: 'INDOOR' | 'OUTDOOR' | 'ROOFTOP' | 'LAWN';
  floorAreaSqft?: number;
  parkingCapacity?: number;
  amenities?: string[];
  suitedFor?: string[];
  decorIncluded?: boolean;
  inHouseCateringOnly?: boolean;
  alcoholPolicy?: 'NOT_PERMITTED' | 'BYO_WITH_PERMIT' | 'IN_HOUSE_BAR';
  securityDepositAmount?: number;
  noiseCutoffTime?: string;
  policies: { advancePercentageRequired: number; cancellationPolicy?: string };
}

export interface BanquetBooking {
  _id: string;
  hallId: string;
  date: string;
  timeSlotLabel: string;
  guestCount: number;
  packageName: string;
  totalAmount: number;
  advanceAmount: number;
  amountPaid: number;
  paymentStatus: string;
  status: string;
  createdAt: string;
}

export interface BanquetPackageTemplate {
  _id: string;
  name: string;
  description?: string;
  perHeadPrice: number;
  minGuests?: number;
  cuisineType?: 'VEG' | 'NON_VEG' | 'BOTH';
  serviceStyle?: 'BUFFET' | 'PLATED' | 'LIVE_COUNTERS';
  courseCount?: number;
  includedItems: string[];
  liveCounters?: string[];
  desserts?: string[];
  beveragesIncluded?: boolean;
}

export const banquetApi = {
  halls: () => apiClient.get<{ data: BanquetHall[] }>('/banquets/halls').then((r) => r.data.data),
  hall: (slug: string) =>
    apiClient.get<{ data: BanquetHall }>(`/banquets/halls/${slug}`).then((r) => r.data.data),
  quote: (data: {
    hallSlug: string;
    date: string;
    timeSlotLabel: string;
    guestCount: number;
    packageName?: string;
  }) => apiClient.post<{ data: unknown }>('/banquets/quote', data).then((r) => r.data.data),
  createBooking: (data: unknown) =>
    apiClient.post<{ data: BanquetBooking }>('/banquets/bookings', data).then((r) => r.data.data),
  myBookings: () =>
    apiClient.get<{ data: BanquetBooking[] }>('/banquets/bookings/me').then((r) => r.data.data),
  cancelBooking: (id: string) =>
    apiClient.post<{ data: BanquetBooking }>(`/banquets/bookings/${id}/cancel`).then((r) => r.data.data),
  createInquiry: (data: unknown) =>
    apiClient.post('/banquets/inquiries', data).then((r) => r.data),
  myInquiries: () =>
    apiClient.get('/banquets/inquiries/me').then((r) => r.data.data),
  packages: (hallSlug?: string) =>
    apiClient.get<{ data: BanquetPackageTemplate[] }>('/banquets/packages', { params: hallSlug ? { hallSlug } : {} }).then((r) => r.data.data),
};
