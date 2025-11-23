import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * Modelo de Usuario - Sistema unificado para Cliente, Mozo, Cocinero, Administrador, Cajero
 * Basado en el diagrama de clases UML
 */
const usuarioSchema = new mongoose.Schema(
  {
    idUsuario: {
      type: String,
      unique: true,
    },
    nombre: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    clave: {
      type: String,
      required: [true, 'La contraseña es requerida'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false,
    },
    rol: {
      type: String,
      required: true,
      enum: ['cliente', 'mozo', 'cocinero', 'administrador', 'cajero'],
      default: 'cliente',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Generar ID de usuario automáticamente antes de guardar
 */
usuarioSchema.pre('save', async function (next) {
  try {
    // Generar idUsuario si no existe
    if (!this.idUsuario) {
      const count = await mongoose.model('Usuario').countDocuments();
      this.idUsuario = `USR${String(count + 1).padStart(6, '0')}`;
    }

    // Hashear contraseña solo si fue modificada
    if (this.isModified('clave')) {
      const salt = await bcrypt.genSalt(10);
      this.clave = await bcrypt.hash(this.clave, salt);
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Método para iniciar sesión (verificar credenciales)
 */
usuarioSchema.methods.iniciarSesion = async function (clave) {
  try {
    return await bcrypt.compare(clave, this.clave);
  } catch (error) {
    return false;
  }
};

/**
 * Método para obtener datos públicos del usuario
 */
usuarioSchema.methods.toJSON = function () {
  const usuario = this.toObject();
  delete usuario.clave;
  return usuario;
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

export default Usuario;
