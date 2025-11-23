import express from 'express';
import {
  buscarPedidoPorId,
  registrarPago,
  obtenerPagosDelDia,
  obtenerPedidosPendientesPago,
} from '../controllers/cajaController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/caja/pedido/:idPedido
 * @desc    Buscar pedido por ID para pagar
 * @access  Private (Cajero)
 */
router.get('/pedido/:idPedido', protect, authorize('cajero', 'administrador'), buscarPedidoPorId);

/**
 * @route   POST /api/caja/pagar
 * @desc    Registrar pago de un pedido
 * @access  Private (Cajero)
 */
router.post('/pagar', protect, authorize('cajero', 'administrador'), registrarPago);

/**
 * @route   GET /api/caja/pagos-dia
 * @desc    Obtener pagos del día
 * @access  Private (Cajero, Administrador)
 */
router.get('/pagos-dia', protect, authorize('cajero', 'administrador'), obtenerPagosDelDia);

/**
 * @route   GET /api/caja/pendientes
 * @desc    Obtener pedidos pendientes de pago
 * @access  Private (Cajero)
 */
router.get('/pendientes', protect, authorize('cajero', 'administrador'), obtenerPedidosPendientesPago);

export default router;
