import Message from '../models/Message.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Manejo de eventos de chat con Socket.io
 */

const connectedUsers = new Map(); // socketId -> userData

export const setupChatHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`✅ Usuario conectado: ${socket.id}`);

    /**
     * Usuario se une a una sala de chat
     */
    socket.on('join_chat', async (data) => {
      try {
        const { userName, userRole, tableNumber, roomId } = data;
        
        const chatRoom = roomId || `table_${tableNumber}`;
        
        // Guardar información del usuario
        connectedUsers.set(socket.id, {
          socketId: socket.id,
          userName,
          userRole: userRole || 'cliente',
          tableNumber,
          roomId: chatRoom,
        });

        // Unir a la sala
        socket.join(chatRoom);

        console.log(`👤 ${userName} (${userRole}) se unió a la sala: ${chatRoom}`);

        // Notificar a la sala
        io.to(chatRoom).emit('user_joined', {
          userName,
          userRole,
          roomId: chatRoom,
          timestamp: new Date(),
        });

        // Enviar historial de mensajes al usuario
        const messages = await Message.find({ roomId: chatRoom })
          .sort({ createdAt: 1 })
          .limit(50);

        socket.emit('chat_history', {
          roomId: chatRoom,
          messages,
        });

      } catch (error) {
        console.error('Error en join_chat:', error);
        socket.emit('error', {
          message: 'Error al unirse al chat',
          error: error.message,
        });
      }
    });

    /**
     * Enviar mensaje
     */
    socket.on('send_message', async (data) => {
      try {
        const { message, chatType, recipientRole, roomId } = data;
        const userData = connectedUsers.get(socket.id);

        if (!userData) {
          socket.emit('error', { message: 'Usuario no identificado' });
          return;
        }

        const chatRoom = roomId || userData.roomId;

        // Guardar mensaje en la base de datos
        const newMessage = await Message.create({
          sender: userData.userName,
          senderRole: userData.userRole,
          recipient: recipientRole === 'gerente' ? 'Gerente' : null,
          recipientRole: recipientRole || 'gerente',
          message,
          chatType: chatType || 'gerente',
          roomId: chatRoom,
          metadata: {
            tableNumber: userData.tableNumber,
            socketId: socket.id,
          },
        });

        console.log(`💬 Mensaje de ${userData.userName} en ${chatRoom}: ${message.substring(0, 50)}...`);

        // Emitir mensaje a todos en la sala
        io.to(chatRoom).emit('receive_message', {
          id: newMessage._id,
          sender: userData.userName,
          senderRole: userData.userRole,
          message,
          chatType,
          timestamp: newMessage.createdAt,
          roomId: chatRoom,
        });

        // NUEVO: Emitir TODOS los mensajes globalmente para el gerente
        io.emit('manager_message_update', {
          id: newMessage._id,
          sender: userData.userName,
          senderRole: userData.userRole,
          message,
          chatType,
          timestamp: newMessage.createdAt,
          roomId: chatRoom,
          tableNumber: userData.tableNumber,
        });

        // Notificar al gerente si está conectado
        if (chatType === 'gerente' && userData.userRole === 'cliente') {
          io.emit('new_customer_message', {
            from: userData.userName,
            tableNumber: userData.tableNumber,
            roomId: chatRoom,
            preview: message.substring(0, 50),
          });
        }

      } catch (error) {
        console.error('Error en send_message:', error);
        socket.emit('error', {
          message: 'Error al enviar mensaje',
          error: error.message,
        });
      }
    });

    /**
     * Usuario está escribiendo
     */
    socket.on('typing', (data) => {
      const userData = connectedUsers.get(socket.id);
      if (userData) {
        socket.to(userData.roomId).emit('user_typing', {
          userName: userData.userName,
          isTyping: data.isTyping,
        });
      }
    });

    /**
     * Marcar mensajes como leídos
     */
    socket.on('mark_as_read', async (data) => {
      try {
        const { roomId } = data;
        await Message.updateMany(
          { roomId, isRead: false },
          { isRead: true }
        );

        io.to(roomId).emit('messages_read', { roomId });
      } catch (error) {
        console.error('Error en mark_as_read:', error);
      }
    });

    /**
     * Desconexión
     */
    socket.on('disconnect', (reason) => {
      const userData = connectedUsers.get(socket.id);
      
      if (userData) {
        console.log(`❌ Usuario desconectado: ${userData.userName}`);
        
        // Notificar a la sala
        if (userData.roomId) {
          io.to(userData.roomId).emit('user_left', {
            userName: userData.userName,
            userRole: userData.userRole,
            timestamp: new Date(),
          });
        }

        // Eliminar usuario del mapa
        connectedUsers.delete(socket.id);
      } else {
        if (reason !== 'transport close') {
          console.warn(`⚠️ Socket desconectado (${reason}): ${socket.id}`);
        }
      }
    });

    /**
     * Producto creado - Broadcast a todos los clientes
     */
    socket.on('product_created', (productData) => {
      console.log(`📦 Nuevo producto creado: ${productData.name}`);
      io.emit('product_added', productData);
    });

    /**
     * Producto eliminado - Broadcast a todos los clientes
     */
    socket.on('product_deleted', (productId) => {
      console.log(`🗑️ Producto eliminado: ${productId}`);
      io.emit('product_removed', productId);
    });
  });

  return io;
};

export default setupChatHandlers;
