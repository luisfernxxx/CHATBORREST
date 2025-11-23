import api from './api';

/**
 * Servicio para chat y mensajería
 */

/**
 * Obtener historial de mensajes
 */
export const getMessages = async (params = {}) => {
  try {
    const response = await api.get('/api/messages', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear un nuevo mensaje
 */
export const createMessage = async (messageData) => {
  try {
    const response = await api.post('/api/messages', messageData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Marcar mensajes como leídos
 */
export const markAsRead = async (roomId) => {
  try {
    const response = await api.patch('/api/messages/read', { roomId });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Chat con IA (Ollama)
 */
export const chatWithAI = async (message, context = null) => {
  try {
    const response = await api.post('/api/ollama/chat', { 
      message,
      context,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Verificar estado de Ollama
 */
export const checkAIStatus = async () => {
  try {
    const response = await api.get('/api/ollama/status');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {
  getMessages,
  createMessage,
  markAsRead,
  chatWithAI,
  checkAIStatus,
};
