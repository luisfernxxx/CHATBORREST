import jwt from 'jsonwebtoken';
import Chef from '../models/Chef.js';
import Usuario from '../models/Usuario.js';

/**
 * Middleware para proteger rutas de chef
 */
export const protectChef = async (req, res, next) => {
  try {
    let token;

    // Verificar si hay token en el header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No autorizado - Token no proporcionado',
      });
    }

    // Verificar token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'restaurant_secret_key_2024'
    );

    // Buscar chef por ID del token
    const chef = await Chef.findById(decoded.id).select('-password');

    if (!chef) {
      return res.status(401).json({
        success: false,
        message: 'Chef no encontrado',
      });
    }

    if (!chef.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Cuenta desactivada',
      });
    }

    // Agregar chef al request
    req.chef = chef;
    next();
  } catch (error) {
    console.error('Error en protectChef:', error);
    res.status(401).json({
      success: false,
      message: 'Token inválido o expirado',
      error: error.message,
    });
  }
};

/**
 * Middleware genérico para proteger rutas de cualquier usuario
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No autorizado - Token no proporcionado',
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'restaurant_secret_key_2024'
    );

    const usuario = await Usuario.findById(decoded.id).select('-clave');

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    if (!usuario.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Cuenta desactivada',
      });
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    console.error('Error en protect:', error);
    res.status(401).json({
      success: false,
      message: 'Token inválido o expirado',
      error: error.message,
    });
  }
};

/**
 * Middleware para verificar roles específicos
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        success: false,
        message: 'No autenticado',
      });
    }

    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({
        success: false,
        message: `El rol ${req.usuario.rol} no tiene permiso para acceder a esta ruta`,
      });
    }

    next();
  };
};
