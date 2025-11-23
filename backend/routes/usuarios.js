import express from 'express';
import {
  registrarUsuario,
  iniciarSesion,
  obtenerPerfil,
  listarUsuariosPorRol,
} from '../controllers/usuarioController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/usuarios/register
 * @desc    Registrar nuevo usuario (Cliente, Mozo, Cajero, etc.)
 * @access  Public
 */
router.post('/register', registrarUsuario);

/**
 * @route   POST /api/usuarios/login
 * @desc    Login de usuario
 * @access  Public
 */
router.post('/login', iniciarSesion);

/**
 * @route   GET /api/usuarios/profile
 * @desc    Obtener perfil del usuario autenticado
 * @access  Private
 */
router.get('/profile', protect, obtenerPerfil);

/**
 * @route   GET /api/usuarios
 * @desc    Listar usuarios por rol
 * @access  Private (Administrador)
 */
router.get('/', protect, authorize('administrador'), listarUsuariosPorRol);

export default router;
