import { Server } from 'socket.io';

/**
 * Configuración de Socket.io
 * @param {Object} httpServer - Servidor HTTP de Express
 * @returns {Object} - Instancia de Socket.io configurada
 */
const configureSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: parseInt(process.env.SOCKET_PING_TIMEOUT) || 60000,
    pingInterval: parseInt(process.env.SOCKET_PING_INTERVAL) || 25000,
  });

  console.log('🔌 Socket.io configurado correctamente');

  return io;
};

export default configureSocket;
