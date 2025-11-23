import express from 'express';
import {
  registerChef,
  loginChef,
  getChefProfile,
  getAllChefs,
} from '../controllers/chefController.js';
import { protectChef } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/chefs/register
 * @desc    Registrar nuevo chef
 * @access  Public
 */
router.post('/register', registerChef);

/**
 * @route   POST /api/chefs/login
 * @desc    Login de chef
 * @access  Public
 */
router.post('/login', loginChef);

/**
 * @route   GET /api/chefs/profile
 * @desc    Obtener perfil del chef autenticado
 * @access  Private
 */
router.get('/profile', protectChef, getChefProfile);

/**
 * @route   GET /api/chefs
 * @desc    Listar todos los chefs
 * @access  Private (Admin)
 */
router.get('/', getAllChefs);

export default router;
