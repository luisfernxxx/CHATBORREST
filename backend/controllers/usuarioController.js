import Usuario from '../models/Usuario.js';
import jwt from 'jsonwebtoken';

/**
 * Generar JWT Token
 */
const generateToken = (usuarioId) => {
  return jwt.sign(
    { id: usuarioId },
    process.env.JWT_SECRET || 'restaurant_secret_key_2024',
    { expiresIn: '7d' }
  );
};

/**
 * Registrar nuevo usuario (Cliente, Mozo, Cajero, etc.)
 */
export const registrarUsuario = async (req, res) => {
  try {
    const { nombre, email, clave, rol } = req.body;

    if (!nombre || !email || !clave) {
      return res.status(400).json({
        success: false,
        message: 'Por favor proporciona nombre, email y contraseña',
      });
    }

    // Verificar si el email ya existe
    const existingUsuario = await Usuario.findOne({ email });
    if (existingUsuario) {
      return res.status(400).json({
        success: false,
        message: 'Este email ya está registrado',
      });
    }

    // Crear nuevo usuario
    const usuario = await Usuario.create({
      nombre,
      email,
      clave,
      rol: rol || 'cliente',
    });

    // Generar token
    const token = generateToken(usuario._id);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        usuario: {
          id: usuario._id,
          idUsuario: usuario.idUsuario,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Error en registrarUsuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
      error: error.message,
    });
  }
};

/**
 * Login de usuario
 */
export const iniciarSesion = async (req, res) => {
  try {
    const { email, clave } = req.body;

    if (!email || !clave) {
      return res.status(400).json({
        success: false,
        message: 'Por favor proporciona email y contraseña',
      });
    }

    // Buscar usuario con contraseña
    const usuario = await Usuario.findOne({ email }).select('+clave');
    
    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    // Verificar contraseña
    const isClaveValid = await usuario.iniciarSesion(clave);
    
    if (!isClaveValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    // Verificar si está activo
    if (!usuario.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Tu cuenta ha sido desactivada',
      });
    }

    // Generar token
    const token = generateToken(usuario._id);

    res.status(200).json({
      success: true,
      message: 'Login exitoso',
      data: {
        usuario: {
          id: usuario._id,
          idUsuario: usuario.idUsuario,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Error en iniciarSesion:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      error: error.message,
    });
  }
};

/**
 * Obtener perfil del usuario autenticado
 */
export const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id);
    
    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    res.status(200).json({
      success: true,
      data: usuario,
    });
  } catch (error) {
    console.error('Error en obtenerPerfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener perfil',
      error: error.message,
    });
  }
};

/**
 * Listar todos los usuarios por rol
 */
export const listarUsuariosPorRol = async (req, res) => {
  try {
    const { rol } = req.query;
    
    const filter = { isActive: true };
    if (rol) {
      filter.rol = rol;
    }

    const usuarios = await Usuario.find(filter).select('-clave');
    
    res.status(200).json({
      success: true,
      count: usuarios.length,
      data: usuarios,
    });
  } catch (error) {
    console.error('Error en listarUsuariosPorRol:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios',
      error: error.message,
    });
  }
};
