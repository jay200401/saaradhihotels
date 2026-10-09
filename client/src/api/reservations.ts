import { apiClient } from './client';

export interface TableReservation {
  _id: string;
  partySize: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  tableIds: string[];
  status: string;
  notes?: string;
  createdAt: string;
}

export type TableFloorStatus = 'FREE' | 'RESERVED' | 'HELD';

export interface FloorTable {
  _id: string;
  label: string;
  capacity: number;
  zone: string;
  status: TableFloorStatus;
  fitsParty: boolean;
}

export const reservationsApi = {
  availability: (params: { date: string; time: string; partySize: number; zone?: string }) =>
    apiClient.get('/reservations/availability', { params }).then((r) => r.data.data),
  floor: (params: { date: string; time: string; partySize?: number }) =>
    apiClient.get<{ data: FloorTable[] }>('/reservations/floor', { params }).then((r) => r.data.data),
  create: (data: { partySize: number; date: string; time: string; zone?: string; tableId?: string; notes?: string; guestName?: string; guestPhone?: string }) =>
    apiClient.post<{ data: TableReservation }>('/reservations', data).then((r) => r.data.data),
  mine: () =>
    apiClient.get<{ data: TableReservation[] }>('/reservations/me').then((r) => r.data.data),
  cancel: (id: string) =>
    apiClient.post<{ data: TableReservation }>(`/reservations/${id}/cancel`).then((r) => r.data.data),
};
