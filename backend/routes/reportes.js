import express from 'express';
import {
  reporteVentasDia,
  reporteVentasRango,
  reportePlatosMasVendidos,
  reporteOcupacionMesas,
  reporteRendimientoEmpleados,
  dashboardGeneral,
} from '../controllers/reportesController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/reportes/ventas-dia
 * @desc    Reporte de ventas del día
 * @access  Private (Administrador)
 */
router.get('/ventas-dia', protect, authorize('administrador'), reporteVentasDia);

/**
 * @route   GET /api/reportes/ventas-rango
 * @desc    Reporte de ventas por rango de fechas
 * @access  Private (Administrador)
 */
router.get('/ventas-rango', protect, authorize('administrador'), reporteVentasRango);

/**
 * @route   GET /api/reportes/platos-mas-vendidos
 * @desc    Reporte de platos más vendidos
 * @access  Private (Administrador)
 */
router.get('/platos-mas-vendidos', protect, authorize('administrador'), reportePlatosMasVendidos);

/**
 * @route   GET /api/reportes/ocupacion-mesas
 * @desc    Reporte de ocupación de mesas
 * @access  Private (Administrador)
 */
router.get('/ocupacion-mesas', protect, authorize('administrador'), reporteOcupacionMesas);

/**
 * @route   GET /api/reportes/rendimiento-empleados
 * @desc    Reporte de rendimiento de empleados (cajeros)
 * @access  Private (Administrador)
 */
router.get('/rendimiento-empleados', protect, authorize('administrador'), reporteRendimientoEmpleados);

/**
 * @route   GET /api/reportes/dashboard
 * @desc    Dashboard general con estadísticas principales
 * @access  Private (Administrador)
 */
router.get('/dashboard', protect, authorize('administrador'), dashboardGeneral);

export default router;
