import express from 'express';
import {
  obtenerTodasMesas,
  obtenerMesasPorEstado,
  crearPedidoMesa,
  juntarMesas,
  separarMesas,
  liberarMesa,
  obtenerPedidosMesas,
} from '../controllers/mozoController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/mozo/mesas
 * @desc    Obtener todas las mesas con su información
 * @access  Private (Mozo, Administrador)
 */
router.get('/mesas', protect, authorize('mozo', 'administrador'), obtenerTodasMesas);

/**
 * @route   GET /api/mozo/mesas/estado/:estado
 * @desc    Obtener mesas por estado
 * @access  Private (Mozo, Administrador)
 */
router.get('/mesas/estado/:estado', protect, authorize('mozo', 'administrador'), obtenerMesasPorEstado);

/**
 * @route   POST /api/mozo/pedido-mesa
 * @desc    Crear pedido para una mesa
 * @access  Private (Mozo)
 */
router.post('/pedido-mesa', protect, authorize('mozo', 'administrador'), crearPedidoMesa);

/**
 * @route   POST /api/mozo/juntar-mesas
 * @desc    Juntar mesas
 * @access  Private (Mozo)
 */
router.post('/juntar-mesas', protect, authorize('mozo', 'administrador'), juntarMesas);

/**
 * @route   POST /api/mozo/separar-mesas
 * @desc    Separar mesas juntas
 * @access  Private (Mozo)
 */
router.post('/separar-mesas', protect, authorize('mozo', 'administrador'), separarMesas);

/**
 * @route   POST /api/mozo/liberar-mesa/:mesaId
 * @desc    Liberar mesa (cambiar estado a Disponible)
 * @access  Private (Mozo)
 */
router.post('/liberar-mesa/:mesaId', protect, authorize('mozo', 'administrador'), liberarMesa);

/**
 * @route   GET /api/mozo/pedidos-mesas
 * @desc    Obtener pedidos activos de mesas
 * @access  Private (Mozo, Administrador)
 */
router.get('/pedidos-mesas', protect, authorize('mozo', 'administrador'), obtenerPedidosMesas);

export default router;
