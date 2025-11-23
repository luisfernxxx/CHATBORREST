import mongoose from 'mongoose';

/**
 * Modelo de Mensaje (Message)
 * Para el chat entre cliente y gerente
 */
const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: [true, 'El remitente es requerido'],
      trim: true,
    },
    senderRole: {
      type: String,
      enum: ['cliente', 'gerente', 'ia'],
      default: 'cliente',
    },
    recipient: {
      type: String,
      trim: true,
    },
    recipientRole: {
      type: String,
      enum: ['cliente', 'gerente', 'ia'],
    },
    message: {
      type: String,
      required: [true, 'El mensaje es requerido'],
      trim: true,
    },
    chatType: {
      type: String,
      enum: ['gerente', 'ia'],
      default: 'gerente',
    },
    roomId: {
      type: String, // ID de la sala de chat
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    metadata: {
      tableNumber: Number,
      socketId: String,
    },
  },
  {
    timestamps: true,
  }
);

// Índice para búsquedas por sala
messageSchema.index({ roomId: 1, createdAt: -1 });

const Message = mongoose.model('Message', messageSchema);

export default Message;
