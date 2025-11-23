import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import configureSocket from './config/socket.js';
import setupChatHandlers from './sockets/chatHandler.js';
import setupOrderHandlers from './sockets/orderHandler.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

// Rutas
import dishRoutes from './routes/dishes.js';
import orderRoutes from './routes/orders.js';
import messageRoutes from './routes/messages.js';
import ollamaRoutes from './routes/ollama.js';
import chefRoutes from './routes/chefs.js';
import usuarioRoutes from './routes/usuarios.js';
import cajaRoutes from './routes/caja.js';
import mozoRoutes from './routes/mozo.js';
import reportesRoutes from './routes/reportes.js';

// Cargar variables de entorno
dotenv.config();

// Crear aplicación Express
const app = express();
const httpServer = createServer(app);

// Configurar Socket.io
const io = configureSocket(httpServer);

// Conectar a MongoDB
connectDB();

// Configurar handlers de Socket.io
setupChatHandlers(io);
setupOrderHandlers(io);

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Hacer io accesible en las rutas
app.set('io', io);

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.json({
    message: '🍽️ API del Sistema de Restaurante',
    version: '1.0.0',
    status: 'activo',
    endpoints: {
      dishes: '/api/dishes',
      orders: '/api/orders',
      messages: '/api/messages',
      ollama: '/api/ollama',
      chefs: '/api/chefs',
      usuarios: '/api/usuarios',
      caja: '/api/caja',
      mozo: '/api/mozo',
      reportes: '/api/reportes',
    },
    socket: 'Socket.io habilitado',
  });
});

// Rutas de la API
app.use('/api/dishes', dishRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/ollama', ollamaRoutes);
app.use('/api/chefs', chefRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/caja', cajaRoutes);
app.use('/api/mozo', mozoRoutes);
app.use('/api/reportes', reportesRoutes);

// Middleware de manejo de errores
app.use(notFound);
app.use(errorHandler);

// Puerto del servidor
const PORT = process.env.PORT || 5000;

// Iniciar servidor
httpServer.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 Servidor iniciado');
  console.log('='.repeat(60));
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔌 Socket.io: Habilitado`);
  console.log(`🗄️  Base de datos: ${process.env.MONGODB_URI}`);
  console.log('='.repeat(60));
});

// Manejo de errores no capturados
process.on('unhandledRejection', (err) => {
  console.error('❌ Error no manejado:', err);
  httpServer.close(() => process.exit(1));
});

export default app;
