import api from './api';

/**
 * Servicio para gestión de pedidos
 */

/**
 * Obtener todos los pedidos
 */
export const getAllOrders = async (params = {}) => {
  try {
    const response = await api.get('/api/orders', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener un pedido por ID
 */
export const getOrderById = async (id) => {
  try {
    const response = await api.get(`/api/orders/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear un nuevo pedido
 */
export const createOrder = async (orderData) => {
  try {
    const response = await api.post('/api/orders', orderData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar el estado de un pedido
 */
export const updateOrderStatus = async (id, status) => {
  try {
    const response = await api.patch(`/api/orders/${id}/status`, { status });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar división de cuenta
 */
export const updateSplitBill = async (id, splitBill) => {
  try {
    const response = await api.patch(`/api/orders/${id}/split-bill`, { splitBill });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar un pedido
 */
export const deleteOrder = async (id) => {
  try {
    const response = await api.delete(`/api/orders/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateSplitBill,
  deleteOrder,
};
