import { create } from 'zustand';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

interface AdminAuthState {
  user: AdminUser | null;
  isLoading: boolean;
  setUser: (user: AdminUser | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAdminAuthStore = create<AdminAuthState>((set) => ({
  user: null,
  isLoading: true,
  setUser: (user) => set({ user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, isLoading: false }),
}));

export function hasRole(roles: string[] | undefined, ...required: string[]): boolean {
  return required.some((r) => roles?.includes(r));
}
