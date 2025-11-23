import Order from '../models/Order.js';

/**
 * Obtener todos los pedidos
 */
export const getAllOrders = async (req, res) => {
  try {
    const { status, tableNumber } = req.query;
    
    let filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (tableNumber) {
      filter.tableNumber = parseInt(tableNumber);
    }

    const orders = await Order.find(filter)
      .populate('items.dish')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener los pedidos',
      error: error.message,
    });
  }
};

/**
 * Obtener un pedido por ID
 */
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.dish');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener el pedido',
      error: error.message,
    });
  }
};

/**
 * Crear un nuevo pedido
 */
export const createOrder = async (req, res) => {
  try {
    const order = await Order.create(req.body);
    const populatedOrder = await Order.findById(order._id).populate('items.dish');
    
    // Emitir evento Socket.io para notificar al chef
    if (req.app.get('io')) {
      req.app.get('io').emit('new_order', populatedOrder);
    }

    res.status(201).json({
      success: true,
      message: 'Pedido creado exitosamente',
      data: populatedOrder,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al crear el pedido',
      error: error.message,
    });
  }
};

/**
 * Actualizar el estado de un pedido
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'El estado es requerido',
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('items.dish');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado',
      });
    }

    // Emitir evento Socket.io
    if (req.app.get('io')) {
      req.app.get('io').emit('order_status_updated', {
        orderId: order._id,
        status: order.status,
        order,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Estado del pedido actualizado',
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al actualizar el estado',
      error: error.message,
    });
  }
};

/**
 * Actualizar información de división de cuenta
 */
export const updateSplitBill = async (req, res) => {
  try {
    const { splitBill } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { splitBill },
      { new: true, runValidators: true }
    ).populate('items.dish');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: 'División de cuenta actualizada',
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al actualizar la división de cuenta',
      error: error.message,
    });
  }
};

/**
 * Eliminar un pedido
 */
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Pedido eliminado exitosamente',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el pedido',
      error: error.message,
    });
  }
};
