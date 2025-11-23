import Message from '../models/Message.js';

/**
 * Obtener historial de mensajes
 */
export const getMessages = async (req, res) => {
  try {
    const { roomId, chatType, limit = 50 } = req.query;
    
    let filter = {};
    
    if (roomId) {
      filter.roomId = roomId;
    }
    
    if (chatType) {
      filter.chatType = chatType;
    }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages.reverse(), // Ordenar cronológicamente
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener los mensajes',
      error: error.message,
    });
  }
};

/**
 * Crear un nuevo mensaje
 */
export const createMessage = async (req, res) => {
  try {
    const message = await Message.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Mensaje creado exitosamente',
      data: message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al crear el mensaje',
      error: error.message,
    });
  }
};

/**
 * Marcar mensajes como leídos
 */
export const markAsRead = async (req, res) => {
  try {
    const { roomId } = req.body;

    await Message.updateMany(
      { roomId, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: 'Mensajes marcados como leídos',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al marcar mensajes como leídos',
      error: error.message,
    });
  }
};

/**
 * Eliminar mensajes de una sala
 */
export const deleteMessages = async (req, res) => {
  try {
    const { roomId } = req.params;

    await Message.deleteMany({ roomId });

    res.status(200).json({
      success: true,
      message: 'Mensajes eliminados exitosamente',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar mensajes',
      error: error.message,
    });
  }
};
