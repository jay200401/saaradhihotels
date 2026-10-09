import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { userApi } from '../api/user';
import { useAuthStore } from '../store/auth';

/**
 * Wishlist is account-backed (server persists User.favorites), so it needs a login.
 * Every consumer shares one query cache key — toggling from any page (menu card,
 * item detail, cart) stays in sync everywhere without a separate client store.
 */
export function useWishlist() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();

  const { data: items = [] } = useQuery({
    queryKey: ['wishlist'],
    queryFn: userApi.getWishlist,
    enabled: !!user,
    staleTime: 15000,
  });

  const addMutation = useMutation({
    mutationFn: (menuItemId: string) => userApi.addToWishlist(menuItemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  const removeMutation = useMutation({
    mutationFn: (menuItemId: string) => userApi.removeFromWishlist(menuItemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  const ids = new Set(items.map((i) => i._id));

  function requireLogin() {
    navigate('/auth/login', { state: { from: location } });
  }

  function toggle(menuItemId: string) {
    if (!user) return requireLogin();
    if (ids.has(menuItemId)) removeMutation.mutate(menuItemId);
    else addMutation.mutate(menuItemId);
  }

  return {
    items,
    isWishlisted: (menuItemId: string) => ids.has(menuItemId),
    toggle,
    add: (menuItemId: string) => (user ? addMutation.mutate(menuItemId) : requireLogin()),
    remove: (menuItemId: string) => (user ? removeMutation.mutate(menuItemId) : requireLogin()),
    isLoggedIn: !!user,
  };
}
