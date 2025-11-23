import api from './api';

/**
 * Servicio para gestión de platos
 */

/**
 * Obtener todos los platos
 */
export const getAllDishes = async (params = {}) => {
  try {
    const response = await api.get('/api/dishes', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener un plato por ID
 */
export const getDishById = async (id) => {
  try {
    const response = await api.get(`/api/dishes/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear un nuevo plato
 */
export const createDish = async (dishData) => {
  try {
    const response = await api.post('/api/dishes', dishData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar un plato
 */
export const updateDish = async (id, dishData) => {
  try {
    const response = await api.put(`/api/dishes/${id}`, dishData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar un plato
 */
export const deleteDish = async (id) => {
  try {
    const response = await api.delete(`/api/dishes/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {
  getAllDishes,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
};
