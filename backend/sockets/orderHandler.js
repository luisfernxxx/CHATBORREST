import Order from '../models/Order.js';

/**
 * Manejo de eventos de pedidos en tiempo real con Socket.io
 */

export const setupOrderHandlers = (io) => {
  io.on('connection', (socket) => {
    
    /**
     * Chef se une a la sala de pedidos
     */
    socket.on('join_chef_room', (data) => {
      const { chefName } = data;
      socket.join('chef_room');
      console.log(`👨‍🍳 Chef ${chefName} se unió a la sala de pedidos`);
      
      socket.emit('joined_chef_room', {
        message: 'Conectado a la sala de pedidos',
        timestamp: new Date(),
      });
    });

    /**
     * Cliente crea un nuevo pedido
     */
    socket.on('create_order', async (data) => {
      try {
        const order = await Order.create(data);
        const populatedOrder = await Order.findById(order._id).populate('items.dish');

        console.log(`📝 Nuevo pedido creado: #${order._id} - Mesa ${order.tableNumber}`);

        // Notificar al chef
        io.to('chef_room').emit('new_order', {
          order: populatedOrder,
          message: `Nuevo pedido de la mesa ${order.tableNumber}`,
          timestamp: new Date(),
        });

        // Confirmar al cliente
        socket.emit('order_created', {
          order: populatedOrder,
          message: 'Tu pedido ha sido enviado a la cocina',
        });

      } catch (error) {
        console.error('Error al crear pedido:', error);
        socket.emit('error', {
          message: 'Error al crear el pedido',
          error: error.message,
        });
      }
    });

    /**
     * Chef actualiza el estado de un pedido
     */
    socket.on('update_order_status', async (data) => {
      try {
        const { orderId, status, chefName } = data;

        const order = await Order.findByIdAndUpdate(
          orderId,
          { status },
          { new: true, runValidators: true }
        ).populate('items.dish');

        if (!order) {
          socket.emit('error', { message: 'Pedido no encontrado' });
          return;
        }

        console.log(`🔄 Pedido ${orderId} actualizado a: ${status} por ${chefName}`);

        // Notificar a todos los chefs
        io.to('chef_room').emit('order_status_updated', {
          orderId: order._id,
          status: order.status,
          order,
          updatedBy: chefName,
          timestamp: new Date(),
        });

        // Notificar al cliente de la mesa
        io.emit('order_update_for_table', {
          tableNumber: order.tableNumber,
          orderId: order._id,
          status: order.status,
          message: getStatusMessage(status),
          timestamp: new Date(),
        });

      } catch (error) {
        console.error('Error al actualizar estado:', error);
        socket.emit('error', {
          message: 'Error al actualizar el estado',
          error: error.message,
        });
      }
    });

    /**
     * Solicitar todos los pedidos activos
     */
    socket.on('get_active_orders', async () => {
      try {
        const orders = await Order.find({
          status: { $in: ['pendiente', 'en_preparacion', 'listo'] },
        })
          .populate('items.dish')
          .sort({ createdAt: 1 });

        socket.emit('active_orders', {
          orders,
          count: orders.length,
          timestamp: new Date(),
        });

      } catch (error) {
        console.error('Error al obtener pedidos activos:', error);
        socket.emit('error', {
          message: 'Error al obtener pedidos',
          error: error.message,
        });
      }
    });

    /**
     * Cancelar un pedido
     */
    socket.on('cancel_order', async (data) => {
      try {
        const { orderId, reason } = data;

        const order = await Order.findByIdAndUpdate(
          orderId,
          { 
            status: 'cancelado',
            notes: `Cancelado: ${reason}`,
          },
          { new: true }
        ).populate('items.dish');

        if (!order) {
          socket.emit('error', { message: 'Pedido no encontrado' });
          return;
        }

        console.log(`🚫 Pedido ${orderId} cancelado`);

        // Notificar a todos
        io.to('chef_room').emit('order_cancelled', {
          orderId: order._id,
          reason,
          timestamp: new Date(),
        });

        io.emit('order_update_for_table', {
          tableNumber: order.tableNumber,
          orderId: order._id,
          status: 'cancelado',
          message: 'Tu pedido ha sido cancelado',
          reason,
          timestamp: new Date(),
        });

      } catch (error) {
        console.error('Error al cancelar pedido:', error);
        socket.emit('error', {
          message: 'Error al cancelar el pedido',
          error: error.message,
        });
      }
    });

  });

  return io;
};

/**
 * Obtener mensaje amigable según el estado
 */
const getStatusMessage = (status) => {
  const messages = {
    pendiente: 'Tu pedido está en cola',
    en_preparacion: '👨‍🍳 Tu pedido se está preparando',
    listo: '✅ Tu pedido está listo',
    entregado: '🍽️ ¡Buen provecho!',
    cancelado: '❌ Tu pedido ha sido cancelado',
  };

  return messages[status] || 'Estado actualizado';
};

export default setupOrderHandlers;
