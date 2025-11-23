import express from 'express';
import {
  getMessages,
  createMessage,
  markAsRead,
  deleteMessages,
} from '../controllers/messageController.js';

const router = express.Router();

/**
 * @route   GET /api/messages
 * @desc    Obtener historial de mensajes
 * @access  Private
 */
router.get('/', getMessages);

/**
 * @route   POST /api/messages
 * @desc    Crear un nuevo mensaje
 * @access  Public
 */
router.post('/', createMessage);

/**
 * @route   PATCH /api/messages/read
 * @desc    Marcar mensajes como leídos
 * @access  Private
 */
router.patch('/read', markAsRead);

/**
 * @route   DELETE /api/messages/:roomId
 * @desc    Eliminar mensajes de una sala
 * @access  Private (Admin)
 */
router.delete('/:roomId', deleteMessages);

export default router;
