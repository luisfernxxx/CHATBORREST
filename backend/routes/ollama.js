import express from 'express';
import {
  chatWithOllama,
  checkOllamaStatus,
} from '../controllers/ollamaController.js';

const router = express.Router();

/**
 * @route   POST /api/ollama/chat
 * @desc    Enviar mensaje a Ollama y obtener respuesta
 * @access  Public
 */
router.post('/chat', chatWithOllama);

/**
 * @route   GET /api/ollama/status
 * @desc    Verificar disponibilidad de Ollama
 * @access  Public
 */
router.get('/status', checkOllamaStatus);

export default router;
