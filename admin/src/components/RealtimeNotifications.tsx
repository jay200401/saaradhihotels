import { useEffect } from 'react';
import { useAdminAuthStore } from '../store/auth';
import { useNotificationsStore } from '../store/notifications';
import { getSocket } from '../lib/socket';
import { playChime } from '../utils/chime';

/**
 * Mounted once near the app root. Owns the single socket connection and fans
 * incoming order:new / reservation:new events into the notifications store
 * (sidebar count badges + the bottom-right popup queue). Renders nothing itself.
 *
 * Lifecycle notes: the socket is only disconnected on logout (user === null), NOT
 * on effect cleanup — under React 18 StrictMode the effect mounts/cleanups/remounts,
 * and disconnecting on cleanup would tear the connection down mid-handshake and the
 * admin would never stay in the admin-dashboard room. `join:admin-dashboard` is
 * re-emitted on every `connect` so it also survives reconnects.
 */
export default function RealtimeNotifications() {
  const user = useAdminAuthStore((s) => s.user);
  const pushOrder = useNotificationsStore((s) => s.pushOrder);
  const pushReservation = useNotificationsStore((s) => s.pushReservation);

  useEffect(() => {
    const socket = getSocket();

    if (!user) {
      socket.disconnect();
      return;
    }

    const joinRoom = () => socket.emit('join:admin-dashboard');
    const onNewOrder = (payload: any) => { pushOrder(payload); playChime(); };
    const onNewReservation = (payload: any) => { pushReservation(payload); playChime(); };

    socket.on('connect', joinRoom);
    socket.on('order:new', onNewOrder);
    socket.on('reservation:new', onNewReservation);

    if (socket.connected) joinRoom();
    else socket.connect();

    return () => {
      socket.off('connect', joinRoom);
      socket.off('order:new', onNewOrder);
      socket.off('reservation:new', onNewReservation);
    };
  }, [user, pushOrder, pushReservation]);

  return null;
}
