import mongoose from 'mongoose';

/**
 * Modelo de Pago - Gestión de pagos en Caja
 * Basado en el diagrama de clases UML
 */
const pagoSchema = new mongoose.Schema(
  {
    idPago: {
      type: String,
      unique: true,
      required: true,
    },
    monto: {
      type: Number,
      required: [true, 'El monto es requerido'],
      min: [0, 'El monto debe ser mayor o igual a 0'],
    },
    metodoPago: {
      type: String,
      required: [true, 'El método de pago es requerido'],
      enum: ['efectivo', 'tarjeta', 'transferencia', 'yape', 'plin'],
      default: 'efectivo',
    },
    fechaHora: {
      type: Date,
      default: Date.now,
    },
    pedido: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    cajero: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Generar ID de pago automáticamente
 */
pagoSchema.pre('save', async function (next) {
  if (!this.idPago) {
    const count = await mongoose.model('Pago').countDocuments();
    const timestamp = Date.now().toString().slice(-6);
    this.idPago = `PAG${timestamp}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

/**
 * Registrar pago de un pedido
 */
pagoSchema.statics.registrarPago = async function (pedidoId, monto, metodoPago, cajeroId) {
  const pago = await this.create({
    pedido: pedidoId,
    monto,
    metodoPago,
    cajero: cajeroId,
  });
  return pago;
};

const Pago = mongoose.model('Pago', pagoSchema);

export default Pago;
