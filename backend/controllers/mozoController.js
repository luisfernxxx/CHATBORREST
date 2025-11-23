import Mesa from '../models/Mesa.js';
import Order from '../models/Order.js';

/**
 * Controlador de Mozo - Gestión de mesas y pedidos
 */

/**
 * Obtener todas las mesas con su estado
 */
export const obtenerTodasMesas = async (req, res) => {
  try {
    const mesas = await Mesa.find()
      .populate('cliente', 'nombre email')
      .populate('pedidoActual', 'idPedido status totalPrice')
      .sort({ numero: 1 });

    res.status(200).json({
      success: true,
      count: mesas.length,
      data: mesas,
    });
  } catch (error) {
    console.error('Error en obtenerTodasMesas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener mesas',
      error: error.message,
    });
  }
};

/**
 * Obtener mesas por estado
 */
export const obtenerMesasPorEstado = async (req, res) => {
  try {
    const { estado } = req.query; // Disponible, Ocupada, Reservada

    const filter = estado ? { estado } : {};
    const mesas = await Mesa.find(filter)
      .populate('cliente', 'nombre email')
      .populate('pedidoActual', 'idPedido status totalPrice')
      .sort({ numero: 1 });

    res.status(200).json({
      success: true,
      count: mesas.length,
      data: mesas,
    });
  } catch (error) {
    console.error('Error en obtenerMesasPorEstado:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener mesas',
      error: error.message,
    });
  }
};

/**
 * Crear pedido en una mesa
 */
export const crearPedidoMesa = async (req, res) => {
  try {
    const { numeroMesa, clienteId, items, customerName } = req.body;

    // Buscar mesa
    const mesa = await Mesa.findOne({ numero: numeroMesa });

    if (!mesa) {
      return res.status(404).json({
        success: false,
        message: 'Mesa no encontrada',
      });
    }

    if (mesa.estado === 'Ocupada') {
      return res.status(400).json({
        success: false,
        message: 'La mesa ya está ocupada',
      });
    }

    // Crear pedido
    const pedido = await mesa.crearPedidoMesa(clienteId, items);
    
    // Calcular total
    let total = 0;
    for (const item of items) {
      total += item.price * item.quantity;
    }
    
    pedido.totalPrice = total;
    pedido.customerName = customerName || 'Cliente Mesa ' + numeroMesa;
    await pedido.save();

    res.status(201).json({
      success: true,
      message: 'Pedido creado en la mesa',
      data: {
        pedido,
        mesa,
      },
    });
  } catch (error) {
    console.error('Error en crearPedidoMesa:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear pedido',
      error: error.message,
    });
  }
};

/**
 * Juntar mesas
 */
export const juntarMesas = async (req, res) => {
  try {
    const { mesaIds } = req.body; // Array de números de mesa

    if (!Array.isArray(mesaIds) || mesaIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Debes proporcionar al menos 2 mesas para juntar',
      });
    }

    // Verificar que todas estén disponibles
    const mesas = await Mesa.find({ numero: { $in: mesaIds } });
    
    const ocupadas = mesas.filter(m => m.estado === 'Ocupada');
    if (ocupadas.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'No puedes juntar mesas ocupadas',
      });
    }

    // Juntar mesas
    const mesasJuntas = await Mesa.juntarMesas(mesaIds);

    res.status(200).json({
      success: true,
      message: 'Mesas juntadas exitosamente',
      data: mesasJuntas,
    });
  } catch (error) {
    console.error('Error en juntarMesas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al juntar mesas',
      error: error.message,
    });
  }
};

/**
 * Separar mesas (deshacer juntar)
 */
export const separarMesas = async (req, res) => {
  try {
    const { mesaIds } = req.body;

    const mesas = await Mesa.find({ numero: { $in: mesaIds } });
    
    for (const mesa of mesas) {
      mesa.mesasJuntas = [];
      await mesa.save();
    }

    res.status(200).json({
      success: true,
      message: 'Mesas separadas exitosamente',
      data: mesas,
    });
  } catch (error) {
    console.error('Error en separarMesas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al separar mesas',
      error: error.message,
    });
  }
};

/**
 * Liberar mesa después del pago
 */
export const liberarMesa = async (req, res) => {
  try {
    const { numeroMesa } = req.params;

    const mesa = await Mesa.findOne({ numero: parseInt(numeroMesa) });

    if (!mesa) {
      return res.status(404).json({
        success: false,
        message: 'Mesa no encontrada',
      });
    }

    await mesa.liberarMesa();

    res.status(200).json({
      success: true,
      message: 'Mesa liberada exitosamente',
      data: mesa,
    });
  } catch (error) {
    console.error('Error en liberarMesa:', error);
    res.status(500).json({
      success: false,
      message: 'Error al liberar mesa',
      error: error.message,
    });
  }
};

/**
 * Obtener pedidos activos de las mesas
 */
export const obtenerPedidosMesas = async (req, res) => {
  try {
    const pedidos = await Order.find({
      status: { $in: ['pendiente', 'esperando_pago', 'pagado', 'en_preparacion', 'listo'] },
    })
      .populate('items.dish')
      .populate('customer', 'nombre email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: pedidos.length,
      data: pedidos,
    });
  } catch (error) {
    console.error('Error en obtenerPedidosMesas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener pedidos',
      error: error.message,
    });
  }
};
