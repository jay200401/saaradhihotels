import { create } from 'zustand';

export interface NewOrderPopup {
  kind: 'order';
  popupId: string;
  _id: string;
  orderType: string;
  itemsCount: number;
  grandTotal: number;
  placedAt: string;
  customerName?: string;
}

export interface NewReservationPopup {
  kind: 'reservation';
  popupId: string;
  _id: string;
  guestName?: string;
  guestPhone?: string;
  partySize: number;
  startTime: string;
  tableLabel?: string;
}

export type NotificationPopup = NewOrderPopup | NewReservationPopup;

interface NotificationsState {
  newOrdersCount: number;
  newReservationsCount: number;
  popups: NotificationPopup[];
  pushOrder: (data: Omit<NewOrderPopup, 'kind' | 'popupId'>) => void;
  pushReservation: (data: Omit<NewReservationPopup, 'kind' | 'popupId'>) => void;
  dismissPopup: (popupId: string) => void;
  clearOrdersCount: () => void;
  clearReservationsCount: () => void;
}

let counter = 0;

export const useNotificationsStore = create<NotificationsState>((set) => ({
  newOrdersCount: 0,
  newReservationsCount: 0,
  popups: [],
  pushOrder: (data) =>
    set((s) => ({
      newOrdersCount: s.newOrdersCount + 1,
      popups: [...s.popups, { kind: 'order', popupId: `p${++counter}`, ...data }],
    })),
  pushReservation: (data) =>
    set((s) => ({
      newReservationsCount: s.newReservationsCount + 1,
      popups: [...s.popups, { kind: 'reservation', popupId: `p${++counter}`, ...data }],
    })),
  dismissPopup: (popupId) => set((s) => ({ popups: s.popups.filter((p) => p.popupId !== popupId) })),
  clearOrdersCount: () => set({ newOrdersCount: 0 }),
  clearReservationsCount: () => set({ newReservationsCount: 0 }),
}));
