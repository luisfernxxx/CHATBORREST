import Order from '../models/Order.js';
import Pago from '../models/Pago.js';
import Mesa from '../models/Mesa.js';

/**
 * Controlador de Caja - Gestión de pagos
 */

/**
 * Buscar pedido por ID para procesar pago
 */
export const buscarPedidoPorId = async (req, res) => {
  try {
    const { idPedido } = req.params;

    const pedido = await Order.findOne({ idPedido })
      .populate('items.dish')
      .populate('customer', 'nombre email');

    if (!pedido) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      data: pedido,
    });
  } catch (error) {
    console.error('Error en buscarPedidoPorId:', error);
    res.status(500).json({
      success: false,
      message: 'Error al buscar pedido',
      error: error.message,
    });
  }
};

/**
 * Registrar pago de un pedido
 */
export const registrarPago = async (req, res) => {
  try {
    const { idPedido, metodoPago } = req.body;
    const cajeroId = req.usuario.id; // Del middleware de auth

    // Buscar pedido
    const pedido = await Order.findOne({ idPedido });

    if (!pedido) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado',
      });
    }

    // Verificar que no esté ya pagado
    if (pedido.paymentStatus === 'pagado') {
      return res.status(400).json({
        success: false,
        message: 'Este pedido ya ha sido pagado',
      });
    }

    // Crear registro de pago
    const pago = await Pago.registrarPago(
      pedido._id,
      pedido.totalPrice,
      metodoPago,
      cajeroId
    );

    // Actualizar pedido
    pedido.paymentStatus = 'pagado';
    pedido.status = 'pagado'; // Cambiar a pagado antes de ir a cocina
    pedido.pago = pago._id;
    await pedido.save();

    // Emitir evento Socket.io para notificar al chef
    const io = req.app.get('io');
    if (io) {
      io.emit('pedido_pagado', {
        pedidoId: pedido.idPedido,
        pedido: pedido,
        mensaje: `Pedido ${pedido.idPedido} pagado - Listo para preparar`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Pago registrado exitosamente',
      data: {
        pago,
        pedido,
      },
    });
  } catch (error) {
    console.error('Error en registrarPago:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar pago',
      error: error.message,
    });
  }
};

/**
 * Obtener historial de pagos del día
 */
export const obtenerPagosDelDia = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const pagos = await Pago.find({
      createdAt: { $gte: hoy },
    })
      .populate('pedido', 'idPedido tableNumber customerName totalPrice')
      .populate('cajero', 'nombre')
      .sort({ createdAt: -1 });

    const totalRecaudado = pagos.reduce((sum, pago) => sum + pago.monto, 0);

    res.status(200).json({
      success: true,
      count: pagos.length,
      totalRecaudado,
      data: pagos,
    });
  } catch (error) {
    console.error('Error en obtenerPagosDelDia:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener pagos',
      error: error.message,
    });
  }
};

/**
 * Obtener pedidos pendientes de pago
 */
export const obtenerPedidosPendientesPago = async (req, res) => {
  try {
    const pedidos = await Order.find({
      status: { $in: ['pendiente', 'esperando_pago'] },
      paymentStatus: 'pendiente',
    })
      .populate('items.dish')
      .populate('customer', 'nombre email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: pedidos.length,
      data: pedidos,
    });
  } catch (error) {
    console.error('Error en obtenerPedidosPendientesPago:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener pedidos pendientes',
      error: error.message,
    });
  }
};
