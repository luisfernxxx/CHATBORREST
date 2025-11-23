import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';

/**
 * Hook personalizado para gestionar pedidos en tiempo real
 */
export const useOrders = (isChef = false, chefName = null) => {
  const { socket, connected } = useSocket();
  const [orders, setOrders] = useState([]);
  const [newOrderNotification, setNewOrderNotification] = useState(null);

  /**
   * Si es chef, unirse a la sala de pedidos
   */
  useEffect(() => {
    if (!socket || !connected || !isChef || !chefName) return;

    socket.emit('join_chef_room', { chefName });

    // Solicitar pedidos activos
    socket.emit('get_active_orders');

    return () => {
      // Limpieza si es necesario
    };
  }, [socket, connected, isChef, chefName]);

  /**
   * Estado para almacenar el último pedido creado (con idPedido)
   */
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);

  /**
   * Escuchar eventos de pedidos
   */
  useEffect(() => {
    if (!socket) return;

    // Nuevo pedido creado
    const handleNewOrder = (data) => {
      setOrders((prev) => [data.order, ...prev]);
      setNewOrderNotification(data);
      
      // Limpiar notificación después de 5 segundos
      setTimeout(() => setNewOrderNotification(null), 5000);
    };

    // Pedido creado (confirmación para cliente)
    const handleOrderCreated = (data) => {
      console.log('Pedido creado:', data.order);
      setLastCreatedOrder(data.order);
    };

    // Estado de pedido actualizado
    const handleOrderStatusUpdated = (data) => {
      setOrders((prev) =>
        prev.map((order) =>
          order._id === data.orderId ? { ...order, status: data.status } : order
        )
      );
    };

    // Actualización para mesa específica
    const handleOrderUpdateForTable = (data) => {
      console.log('Actualización de pedido:', data);
      // Puedes mostrar una notificación al cliente aquí
    };

    // Pedidos activos (respuesta)
    const handleActiveOrders = (data) => {
      setOrders(data.orders);
    };

    // Pedido cancelado
    const handleOrderCancelled = (data) => {
      setOrders((prev) =>
        prev.filter((order) => order._id !== data.orderId)
      );
    };

    socket.on('new_order', handleNewOrder);
    socket.on('order_created', handleOrderCreated);
    socket.on('order_status_updated', handleOrderStatusUpdated);
    socket.on('order_update_for_table', handleOrderUpdateForTable);
    socket.on('active_orders', handleActiveOrders);
    socket.on('order_cancelled', handleOrderCancelled);

    return () => {
      socket.off('new_order', handleNewOrder);
      socket.off('order_created', handleOrderCreated);
      socket.off('order_status_updated', handleOrderStatusUpdated);
      socket.off('order_update_for_table', handleOrderUpdateForTable);
      socket.off('active_orders', handleActiveOrders);
      socket.off('order_cancelled', handleOrderCancelled);
    };
  }, [socket]);

  /**
   * Crear un nuevo pedido
   */
  const createOrder = useCallback(
    (orderData) => {
      if (!socket || !connected) return;

      socket.emit('create_order', orderData);
    },
    [socket, connected]
  );

  /**
   * Actualizar estado de un pedido
   */
  const updateOrderStatus = useCallback(
    (orderId, status, chefName) => {
      if (!socket || !connected) return;

      socket.emit('update_order_status', {
        orderId,
        status,
        chefName,
      });
    },
    [socket, connected]
  );

  /**
   * Cancelar un pedido
   */
  const cancelOrder = useCallback(
    (orderId, reason = 'Sin especificar') => {
      if (!socket || !connected) return;

      socket.emit('cancel_order', {
        orderId,
        reason,
      });
    },
    [socket, connected]
  );

  /**
   * Solicitar pedidos activos
   */
  const refreshOrders = useCallback(() => {
    if (!socket || !connected) return;

    socket.emit('get_active_orders');
  }, [socket, connected]);

  return {
    orders,
    newOrderNotification,
    lastCreatedOrder,
    setLastCreatedOrder,
    createOrder,
    updateOrderStatus,
    cancelOrder,
    refreshOrders,
  };
};

export default useOrders;
