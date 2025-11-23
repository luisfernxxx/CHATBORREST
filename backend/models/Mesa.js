import mongoose from 'mongoose';

/**
 * Modelo de Mesa - Gestión de mesas del restaurante
 * Estados: Disponible, Ocupada, Reservada
 */
const mesaSchema = new mongoose.Schema(
  {
    idMesa: {
      type: Number,
      unique: true,
      required: true,
    },
    numero: {
      type: Number,
      required: true,
      unique: true,
    },
    capacidad: {
      type: Number,
      required: true,
      min: 1,
    },
    estado: {
      type: String,
      enum: ['Disponible', 'Ocupada', 'Reservada'],
      default: 'Disponible',
    },
    mesasJuntas: [{
      type: Number, // Números de mesas que están juntas con esta
    }],
    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null,
    },
    pedidoActual: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Crear pedido en mesa
 */
mesaSchema.methods.crearPedidoMesa = async function (clienteId, items) {
  const Order = mongoose.model('Order');
  
  const pedido = await Order.create({
    customerName: 'Cliente Mesa ' + this.numero,
    tableNumber: this.numero,
    items,
    customer: clienteId,
  });

  this.estado = 'Ocupada';
  this.cliente = clienteId;
  this.pedidoActual = pedido._id;
  await this.save();

  return pedido;
};

/**
 * Liberar mesa después del pago
 */
mesaSchema.methods.liberarMesa = async function () {
  this.estado = 'Disponible';
  this.cliente = null;
  this.pedidoActual = null;
  await this.save();
};

/**
 * Juntar mesas
 */
mesaSchema.statics.juntarMesas = async function (mesaIds) {
  const mesas = await this.find({ numero: { $in: mesaIds } });
  
  for (const mesa of mesas) {
    mesa.mesasJuntas = mesaIds.filter(id => id !== mesa.numero);
    await mesa.save();
  }

  return mesas;
};

const Mesa = mongoose.model('Mesa', mesaSchema);

export default Mesa;
