import Order from '../models/Order.js';
import Pago from '../models/Pago.js';
import Mesa from '../models/Mesa.js';
import Dish from '../models/Dish.js';
import Usuario from '../models/Usuario.js';

/**
 * Controlador de Reportes - Para Administrador
 */

/**
 * Reporte de ventas del día
 */
export const reporteVentasDia = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    // Pedidos del día
    const pedidos = await Order.find({
      createdAt: { $gte: hoy, $lt: manana },
      paymentStatus: 'pagado',
    }).populate('items.dish');

    // Pagos del día
    const pagos = await Pago.find({
      createdAt: { $gte: hoy, $lt: manana },
    }).populate('cajero', 'nombre');

    const totalVentas = pagos.reduce((sum, pago) => sum + pago.monto, 0);
    const totalPedidos = pedidos.length;

    // Agrupador por método de pago
    const porMetodoPago = {};
    pagos.forEach(pago => {
      if (!porMetodoPago[pago.metodoPago]) {
        porMetodoPago[pago.metodoPago] = { cantidad: 0, total: 0 };
      }
      porMetodoPago[pago.metodoPago].cantidad++;
      porMetodoPago[pago.metodoPago].total += pago.monto;
    });

    res.status(200).json({
      success: true,
      data: {
        fecha: hoy.toISOString().split('T')[0],
        resumen: {
          totalVentas,
          totalPedidos,
          promedioVenta: totalPedidos > 0 ? totalVentas / totalPedidos : 0,
        },
        porMetodoPago,
        pedidos,
        pagos,
      },
    });
  } catch (error) {
    console.error('Error en reporteVentasDia:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message,
    });
  }
};

/**
 * Reporte de ventas por rango de fechas
 */
export const reporteVentasRango = async (req, res) => {
  try {
    const { fechaInicio, fechaFin } = req.query;

    const inicio = new Date(fechaInicio);
    inicio.setHours(0, 0, 0, 0);
    const fin = new Date(fechaFin);
    fin.setHours(23, 59, 59, 999);

    const pagos = await Pago.find({
      createdAt: { $gte: inicio, $lte: fin },
    })
      .populate('pedido', 'idPedido tableNumber customerName')
      .populate('cajero', 'nombre');

    const pedidos = await Order.find({
      createdAt: { $gte: inicio, $lte: fin },
      paymentStatus: 'pagado',
    }).populate('items.dish');

    const totalVentas = pagos.reduce((sum, pago) => sum + pago.monto, 0);

    res.status(200).json({
      success: true,
      data: {
        fechaInicio,
        fechaFin,
        totalVentas,
        totalPedidos: pedidos.length,
        pagos,
        pedidos,
      },
    });
  } catch (error) {
    console.error('Error en reporteVentasRango:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message,
    });
  }
};

/**
 * Reporte de platos más vendidos
 */
export const reportePlatosMasVendidos = async (req, res) => {
  try {
    const { limite = 10 } = req.query;

    const pedidos = await Order.find({
      paymentStatus: 'pagado',
    }).populate('items.dish');

    // Contar ventas por plato
    const ventasPorPlato = {};

    pedidos.forEach(pedido => {
      pedido.items.forEach(item => {
        if (item.dish) {
          const dishId = item.dish._id.toString();
          if (!ventasPorPlato[dishId]) {
            ventasPorPlato[dishId] = {
              plato: item.dish,
              cantidadVendida: 0,
              totalGenerado: 0,
            };
          }
          ventasPorPlato[dishId].cantidadVendida += item.quantity;
          ventasPorPlato[dishId].totalGenerado += item.price * item.quantity;
        }
      });
    });

    // Convertir a array y ordenar
    const ranking = Object.values(ventasPorPlato)
      .sort((a, b) => b.cantidadVendida - a.cantidadVendida)
      .slice(0, parseInt(limite));

    res.status(200).json({
      success: true,
      count: ranking.length,
      data: ranking,
    });
  } catch (error) {
    console.error('Error en reportePlatosMasVendidos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message,
    });
  }
};

/**
 * Reporte de ocupación de mesas
 */
export const reporteOcupacionMesas = async (req, res) => {
  try {
    const mesas = await Mesa.find()
      .populate('cliente', 'nombre')
      .populate('pedidoActual', 'idPedido status totalPrice');

    const disponibles = mesas.filter(m => m.estado === 'Disponible').length;
    const ocupadas = mesas.filter(m => m.estado === 'Ocupada').length;
    const reservadas = mesas.filter(m => m.estado === 'Reservada').length;
    const total = mesas.length;

    const porcentajeOcupacion = total > 0 ? (ocupadas / total) * 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        disponibles,
        ocupadas,
        reservadas,
        porcentajeOcupacion: porcentajeOcupacion.toFixed(2),
        mesas,
      },
    });
  } catch (error) {
    console.error('Error en reporteOcupacionMesas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message,
    });
  }
};

/**
 * Reporte de rendimiento de empleados
 */
export const reporteRendimientoEmpleados = async (req, res) => {
  try {
    const { fechaInicio, fechaFin } = req.query;

    const inicio = new Date(fechaInicio || new Date().setHours(0, 0, 0, 0));
    const fin = new Date(fechaFin || new Date().setHours(23, 59, 59, 999));

    // Cajeros
    const pagos = await Pago.find({
      createdAt: { $gte: inicio, $lte: fin },
    }).populate('cajero', 'nombre email');

    const rendimientoCajeros = {};
    pagos.forEach(pago => {
      if (pago.cajero) {
        const cajeroId = pago.cajero._id.toString();
        if (!rendimientoCajeros[cajeroId]) {
          rendimientoCajeros[cajeroId] = {
            cajero: pago.cajero,
            totalPagos: 0,
            montoTotal: 0,
          };
        }
        rendimientoCajeros[cajeroId].totalPagos++;
        rendimientoCajeros[cajeroId].montoTotal += pago.monto;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        periodo: { inicio, fin },
        cajeros: Object.values(rendimientoCajeros),
      },
    });
  } catch (error) {
    console.error('Error en reporteRendimientoEmpleados:', error);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message,
    });
  }
};

/**
 * Dashboard general con estadísticas
 */
export const dashboardGeneral = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    // Estadísticas del día
    const ventasHoy = await Pago.find({
      createdAt: { $gte: hoy },
    });
    
    const pedidosHoy = await Order.find({
      createdAt: { $gte: hoy },
    });

    const mesas = await Mesa.find();
    const mesasOcupadas = mesas.filter(m => m.estado === 'Ocupada').length;

    const usuarios = await Usuario.find({ isActive: true });
    const porRol = {
      clientes: usuarios.filter(u => u.rol === 'cliente').length,
      mozos: usuarios.filter(u => u.rol === 'mozo').length,
      cocineros: usuarios.filter(u => u.rol === 'cocinero').length,
      cajeros: usuarios.filter(u => u.rol === 'cajero').length,
    };

    res.status(200).json({
      success: true,
      data: {
        ventasHoy: {
          total: ventasHoy.reduce((sum, p) => sum + p.monto, 0),
          cantidad: ventasHoy.length,
        },
        pedidosHoy: {
          total: pedidosHoy.length,
          pendientes: pedidosHoy.filter(p => p.status === 'pendiente').length,
          enPreparacion: pedidosHoy.filter(p => p.status === 'en_preparacion').length,
          completados: pedidosHoy.filter(p => p.status === 'entregado').length,
        },
        mesas: {
          total: mesas.length,
          ocupadas: mesasOcupadas,
          disponibles: mesas.length - mesasOcupadas,
        },
        usuarios: porRol,
      },
    });
  } catch (error) {
    console.error('Error en dashboardGeneral:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener dashboard',
      error: error.message,
    });
  }
};
