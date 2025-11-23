import mongoose from 'mongoose';

/**
 * Modelo de Pedido (Order) - Actualizado según diagrama UML
 */
const orderSchema = new mongoose.Schema(
  {
    idPedido: {
      type: String,
      unique: true,
      required: true,
    },
    tableNumber: {
      type: Number,
      required: [true, 'El número de mesa es requerido'],
      min: 1,
    },
    customerName: {
      type: String,
      required: [true, 'El nombre del cliente es requerido'],
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null,
    },
    items: [
      {
        dish: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Dish',
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
        notes: {
          type: String,
          trim: true,
        },
        // Para división de cuenta
        assignedTo: {
          type: String, // Nombre del cliente que paga este item
          trim: true,
        },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pendiente', 'esperando_pago', 'pagado', 'en_preparacion', 'listo', 'entregado', 'cancelado'],
      default: 'pendiente',
    },
    paymentStatus: {
      type: String,
      enum: ['pendiente', 'parcial', 'pagado'],
      default: 'pendiente',
    },
    pago: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pago',
      default: null,
    },
    splitBill: {
      enabled: {
        type: Boolean,
        default: false,
      },
      participants: [
        {
          name: String,
          items: [Number], // Índices de items asignados
          total: Number,
          paid: {
            type: Boolean,
            default: false,
          },
        },
      ],
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Generar ID de pedido automáticamente
 */
orderSchema.pre('save', async function (next) {
  if (!this.idPedido) {
    const count = await mongoose.model('Order').countDocuments();
    const timestamp = Date.now().toString().slice(-6);
    this.idPedido = `PED${timestamp}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Calcular total antes de guardar
orderSchema.pre('save', function (next) {
  if (this.items && this.items.length > 0) {
    this.totalPrice = this.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;
