import Chef from '../models/Chef.js';
import jwt from 'jsonwebtoken';

/**
 * Generar JWT Token
 */
const generateToken = (chefId) => {
  return jwt.sign(
    { id: chefId },
    process.env.JWT_SECRET || 'restaurant_secret_key_2024',
    { expiresIn: '7d' } // Token válido por 7 días
  );
};

/**
 * Registrar nuevo chef
 */
export const registerChef = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validar datos
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor proporciona nombre, email y contraseña',
      });
    }

    // Verificar si el email ya existe
    const existingChef = await Chef.findOne({ email });
    if (existingChef) {
      return res.status(400).json({
        success: false,
        message: 'Este email ya está registrado',
      });
    }

    // Crear nuevo chef
    const chef = await Chef.create({
      name,
      email,
      password,
    });

    // Generar token
    const token = generateToken(chef._id);

    res.status(201).json({
      success: true,
      message: 'Chef registrado exitosamente',
      data: {
        chef: {
          id: chef._id,
          name: chef.name,
          email: chef.email,
          role: chef.role,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Error en registerChef:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar chef',
      error: error.message,
    });
  }
};

/**
 * Login de chef
 */
export const loginChef = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar datos
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor proporciona email y contraseña',
      });
    }

    // Buscar chef con contraseña (select: false por defecto)
    const chef = await Chef.findOne({ email }).select('+password');
    
    if (!chef) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    // Verificar contraseña
    const isPasswordValid = await chef.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    // Verificar si está activo
    if (!chef.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Tu cuenta ha sido desactivada',
      });
    }

    // Generar token
    const token = generateToken(chef._id);

    res.status(200).json({
      success: true,
      message: 'Login exitoso',
      data: {
        chef: {
          id: chef._id,
          name: chef.name,
          email: chef.email,
          role: chef.role,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Error en loginChef:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      error: error.message,
    });
  }
};

/**
 * Obtener perfil del chef autenticado
 */
export const getChefProfile = async (req, res) => {
  try {
    const chef = await Chef.findById(req.chef.id);
    
    if (!chef) {
      return res.status(404).json({
        success: false,
        message: 'Chef no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      data: chef,
    });
  } catch (error) {
    console.error('Error en getChefProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener perfil',
      error: error.message,
    });
  }
};

/**
 * Listar todos los chefs (solo para admin)
 */
export const getAllChefs = async (req, res) => {
  try {
    const chefs = await Chef.find({ isActive: true }).select('-password');
    
    res.status(200).json({
      success: true,
      count: chefs.length,
      data: chefs,
    });
  } catch (error) {
    console.error('Error en getAllChefs:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener chefs',
      error: error.message,
    });
  }
};
