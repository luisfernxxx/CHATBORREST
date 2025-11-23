import mongoose from 'mongoose';

/**
 * Modelo de Usuario
 * Representa clientes, chefs y gerentes
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true, // Permite múltiples valores null
    },
    role: {
      type: String,
      enum: ['cliente', 'chef', 'gerente'],
      default: 'cliente',
    },
    socketId: {
      type: String,
      default: null,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    tableNumber: {
      type: Number,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);

export default User;
