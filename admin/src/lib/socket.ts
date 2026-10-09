import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

/**
 * One shared connection for the whole admin app. No URL is passed, so it targets
 * the current origin (admin dev server / prod host) and rides the Vite `/socket.io`
 * proxy in dev. Auth rides the same HttpOnly access-token cookie the REST API uses
 * (withCredentials) — the server reads it from the handshake headers.
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io({
      path: '/socket.io',
      withCredentials: true,
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });
  }
  return socket;
}
