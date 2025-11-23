import express from 'express';
import {
  getAllDishes,
  getDishById,
  createDish,
  updateDish,
  updateDishAvailability,
  deleteDish,
} from '../controllers/dishController.js';

const router = express.Router();

/**
 * @route   GET /api/dishes
 * @desc    Obtener todos los platos
 * @access  Public
 */
router.get('/', getAllDishes);

/**
 * @route   GET /api/dishes/:id
 * @desc    Obtener un plato por ID
 * @access  Public
 */
router.get('/:id', getDishById);

/**
 * @route   POST /api/dishes
 * @desc    Crear un nuevo plato
 * @access  Private (Admin)
 */
router.post('/', createDish);

/**
 * @route   PUT /api/dishes/:id
 * @desc    Actualizar un plato
 * @access  Private (Admin)
 */
router.put('/:id', updateDish);

/**
 * @route   PUT /api/dishes/:id/availability
 * @desc    Actualizar disponibilidad de un plato
 * @access  Private (Chef)
 */
router.put('/:id/availability', updateDishAvailability);

/**
 * @route   DELETE /api/dishes/:id
 * @desc    Eliminar un plato
 * @access  Private (Admin)
 */
router.delete('/:id', deleteDish);

export default router;
