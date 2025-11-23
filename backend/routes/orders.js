import express from 'express';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateSplitBill,
  deleteOrder,
} from '../controllers/orderController.js';

const router = express.Router();

/**
 * @route   GET /api/orders
 * @desc    Obtener todos los pedidos
 * @access  Private
 */
router.get('/', getAllOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Obtener un pedido por ID
 * @access  Private
 */
router.get('/:id', getOrderById);

/**
 * @route   POST /api/orders
 * @desc    Crear un nuevo pedido
 * @access  Public
 */
router.post('/', createOrder);

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Actualizar el estado de un pedido
 * @access  Private (Chef)
 */
router.patch('/:id/status', updateOrderStatus);

/**
 * @route   PATCH /api/orders/:id/split-bill
 * @desc    Actualizar división de cuenta
 * @access  Private
 */
router.patch('/:id/split-bill', updateSplitBill);

/**
 * @route   DELETE /api/orders/:id
 * @desc    Eliminar un pedido
 * @access  Private (Admin)
 */
router.delete('/:id', deleteOrder);

export default router;
