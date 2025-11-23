import mongoose from 'mongoose';

/**
 * Modelo de Plato (Dish)
 */
const dishSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre del plato es requerido'],
      trim: true,
      maxlength: [100, 'El nombre no puede exceder 100 caracteres'],
    },
    description: {
      type: String,
      required: [true, 'La descripción es requerida'],
      trim: true,
      maxlength: [500, 'La descripción no puede exceder 500 caracteres'],
    },
    price: {
      type: Number,
      required: [true, 'El precio es requerido'],
      min: [0, 'El precio debe ser mayor o igual a 0'],
    },
    category: {
      type: String,
      required: [true, 'La categoría es requerida'],
      enum: ['entrante', 'principal', 'postre', 'bebida', 'otro'],
      default: 'principal',
    },
    image: {
      type: String,
      default: 'https://via.placeholder.com/300x200?text=Plato',
    },
    available: {
      type: Boolean,
      default: true,
    },
    ingredients: [
      {
        type: String,
        trim: true,
      },
    ],
    preparationTime: {
      type: Number, // en minutos
      default: 15,
    },
    allergens: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Índice para búsquedas
dishSchema.index({ name: 'text', description: 'text' });

const Dish = mongoose.model('Dish', dishSchema);

export default Dish;
