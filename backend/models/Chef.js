import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * Modelo de Chef - Sistema de autenticación para múltiples chefs
 */
const chefSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true,
      maxlength: [100, 'El nombre no puede exceder 100 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Por favor ingresa un email válido',
      ],
    },
    password: {
      type: String,
      required: [true, 'La contraseña es requerida'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false, // No devolver la contraseña en consultas por defecto
    },
    role: {
      type: String,
      default: 'chef',
      enum: ['chef', 'admin'],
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
 * Middleware para hashear la contraseña antes de guardar
 */
chefSchema.pre('save', async function (next) {
  // Solo hashear si la contraseña fue modificada
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Método para comparar contraseñas
 */
chefSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    return false;
  }
};

/**
 * Método para obtener datos públicos del chef (sin contraseña)
 */
chefSchema.methods.toJSON = function () {
  const chef = this.toObject();
  delete chef.password;
  return chef;
};

const Chef = mongoose.model('Chef', chefSchema);

export default Chef;
