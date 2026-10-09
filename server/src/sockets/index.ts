import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { env } from '../config/env';
import { verifyAccessToken } from '../utils/jwt';
import { logger } from '../config/logger';

let io: SocketIOServer | null = null;

export function initSockets(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: [env.cors.clientOrigin, env.cors.adminOrigin],
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers.cookie || '')
        .split('; ')
        .find((c) => c.startsWith('accessToken='))
        ?.split('=')[1];

    if (token) {
      try {
        const payload = verifyAccessToken(token);
        socket.data.userId = payload.sub;
        socket.data.roles = payload.roles;
      } catch {
        // allow anonymous connections for public order-status tracking via room join
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    logger.debug({ socketId: socket.id, userId: socket.data.userId }, 'Socket connected');

    socket.on('join:order', (orderId: string) => {
      socket.join(`order:${orderId}`);
    });

    socket.on('join:admin-dashboard', () => {
      if (socket.data.roles?.length) {
        socket.join('admin-dashboard');
      }
    });

    socket.on('join:kitchen', () => {
      if (socket.data.roles?.length) {
        socket.join('kitchen');
      }
    });

    socket.on('join:waitlist', () => {
      socket.join('waitlist');
    });
  });

  return io;
}

export function getIO(): SocketIOServer {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
}

export function emitOrderUpdate(orderId: string, payload: unknown) {
  io?.to(`order:${orderId}`).to('admin-dashboard').to('kitchen').emit('order:update', payload);
}

// Distinct from order:update — fired once on creation so admin can pop a "new order"
// alert (sound + accept/reject) without treating every status change the same way.
export function emitNewOrder(payload: unknown) {
  io?.to('admin-dashboard').to('kitchen').emit('order:new', payload);
}

export function emitReservationUpdate(payload: unknown) {
  io?.to('admin-dashboard').emit('reservation:update', payload);
}

export function emitNewReservation(payload: unknown) {
  io?.to('admin-dashboard').emit('reservation:new', payload);
}

export function emitWaitlistUpdate(payload: unknown) {
  io?.to('waitlist').to('admin-dashboard').emit('waitlist:update', payload);
}

export function emitBanquetUpdate(payload: unknown) {
  io?.to('admin-dashboard').emit('banquet:update', payload);
}
