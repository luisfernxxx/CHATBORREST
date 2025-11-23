import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';
import { getMessages } from '../services/chatService';

/**
 * Hook personalizado para gestionar chat en tiempo real
 */
export const useChat = (roomId, userName, userRole = 'cliente', tableNumber = null) => {
  const { socket, connected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [joined, setJoined] = useState(false);

  /**
   * Unirse a la sala de chat
   */
  useEffect(() => {
    if (!socket || !connected || !roomId || !userName) return;

    socket.emit('join_chat', {
      userName,
      userRole,
      tableNumber,
      roomId,
    });

    setJoined(true);

    // Cargar historial de mensajes
    getMessages({ roomId, limit: 50 })
      .then((response) => {
        if (response.success) {
          setMessages(response.data);
        }
      })
      .catch((error) => {
        console.error('Error al cargar mensajes:', error);
      });

    return () => {
      setJoined(false);
    };
  }, [socket, connected, roomId, userName, userRole, tableNumber]);

  /**
   * Escuchar eventos de socket
   */
  useEffect(() => {
    if (!socket) return;

    // Recibir historial de mensajes
    const handleChatHistory = (data) => {
      setMessages(data.messages);
    };

    // Recibir nuevo mensaje
    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    // Usuario escribiendo
    const handleUserTyping = (data) => {
      setIsTyping(data.isTyping);
      if (data.isTyping) {
        setTimeout(() => setIsTyping(false), 3000);
      }
    };

    // Usuario se unió
    const handleUserJoined = (data) => {
      console.log(`${data.userName} se unió al chat`);
    };

    // Usuario salió
    const handleUserLeft = (data) => {
      console.log(`${data.userName} salió del chat`);
    };

    socket.on('chat_history', handleChatHistory);
    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_joined', handleUserJoined);
    socket.on('user_left', handleUserLeft);

    return () => {
      socket.off('chat_history', handleChatHistory);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_joined', handleUserJoined);
      socket.off('user_left', handleUserLeft);
    };
  }, [socket]);

  /**
   * Enviar mensaje
   */
  const sendMessage = useCallback(
    (message, chatType = 'gerente', recipientRole = 'gerente') => {
      if (!socket || !joined || !message.trim()) return;

      socket.emit('send_message', {
        message: message.trim(),
        chatType,
        recipientRole,
        roomId,
      });
    },
    [socket, joined, roomId]
  );

  /**
   * Notificar que está escribiendo
   */
  const notifyTyping = useCallback(
    (isTyping) => {
      if (!socket || !joined) return;

      socket.emit('typing', { isTyping });
    },
    [socket, joined]
  );

  /**
   * Marcar mensajes como leídos
   */
  const markMessagesAsRead = useCallback(() => {
    if (!socket || !joined) return;

    socket.emit('mark_as_read', { roomId });
  }, [socket, joined, roomId]);

  return {
    messages,
    isTyping,
    joined,
    sendMessage,
    notifyTyping,
    markMessagesAsRead,
  };
};

export default useChat;
