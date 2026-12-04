import { io } from 'socket.io-client';

const BACKEND_URL = (
  import.meta.env.VITE_SOCKET_URL ||
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:5000'
).replace(/\/$/, '');

// Use a single WebSocket transport in local development. This avoids
// stale polling-session 400 errors when the backend restarts.
export const socket = io(BACKEND_URL, {
  autoConnect: true,
  transports: ['websocket'],
  reconnection: true,
  reconnectionAttempts: 6,
  reconnectionDelay: 1500,
  reconnectionDelayMax: 5000,
  timeout: 10000,
  forceNew: false,
});

socket.on('connect', () => {
  console.log('JARVIS Socket connected:', socket.id);
});

socket.on('disconnect', (reason) => {
  console.log('JARVIS Socket disconnected:', reason);
});

socket.on('connect_error', (error) => {
  console.warn('JARVIS Socket unavailable:', error?.message || error);
});

export function connectSocket() {
  if (!socket.connected) socket.connect();
  return socket;
}

export function disconnectSocket() {
  if (socket.connected) socket.disconnect();
}
