import { useState, useEffect } from 'react';
import { Coffee, Clock, CheckCircle, Truck, AlertCircle, RefreshCw, MapPin } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';
import api from '../services/api';

/**
 * Página del Mozo - Gestión de pedidos y mesas
 */
function MozoPage() {
  const { socket } = useSocket();
  const [orders, setOrders] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [selectedMesa, setSelectedMesa] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    pending: 0,
    inProgress: 0,
    ready: 0,
    delivered: 0
  });

  // Cargar órdenes y mesas
  useEffect(() => {
    fetchOrders();
    fetchMesas();
  }, []);

  // Escuchar eventos de socket
  useEffect(() => {
    if (!socket || typeof socket.on !== 'function') {
      console.log('Socket no disponible aún');
      return;
    }

    const handleOrderUpdated = (updatedOrder) => {
      setOrders(prev => 
        prev.map(order => 
          order._id === updatedOrder._id ? updatedOrder : order
        )
      );
      toast.success('Pedido actualizado');
    };

    const handleNewOrder = (newOrder) => {
      setOrders(prev => [newOrder, ...prev]);
      toast.success('¡Nuevo pedido recibido!');
    };

    socket.on('orderUpdated', handleOrderUpdated);
    socket.on('newOrder', handleNewOrder);

    return () => {
      socket.off('orderUpdated', handleOrderUpdated);
      socket.off('newOrder', handleNewOrder);
    };
  }, [socket]);

  // Calcular estadísticas cuando cambien las órdenes
  useEffect(() => {
    const newStats = {
      pending: orders.filter(o => o.status === 'pending').length,
      inProgress: orders.filter(o => o.status === 'in-progress').length,
      ready: orders.filter(o => o.status === 'ready').length,
      delivered: orders.filter(o => o.status === 'delivered').length
    };
    setStats(newStats);
  }, [orders]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/orders');
      const ordersData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setOrders(ordersData);
    } catch (error) {
      toast.error('Error al cargar pedidos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMesas = async () => {
    try {
      // Generar mesas de ejemplo si no hay backend disponible
      const mesasEjemplo = Array.from({ length: 10 }, (_, i) => ({
        _id: `mesa-${i + 1}`,
        numero: i + 1,
        capacidad: i < 4 ? 2 : i < 8 ? 4 : 6,
        estado: 'disponible'
      }));
      setMesas(mesasEjemplo);
    } catch (error) {
      console.error('Error al cargar mesas:', error);
      // Usar mesas de ejemplo en caso de error
      const mesasEjemplo = Array.from({ length: 10 }, (_, i) => ({
        _id: `mesa-${i + 1}`,
        numero: i + 1,
        capacidad: i < 4 ? 2 : i < 8 ? 4 : 6,
        estado: 'disponible'
      }));
      setMesas(mesasEjemplo);
    }
  };

  const handleDeliverOrder = async (orderId) => {
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status: 'delivered' });
      toast.success('Pedido entregado al cliente');
      fetchOrders();
    } catch (error) {
      toast.error('Error al entregar pedido');
      console.error(error);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('¿Estás seguro de cancelar este pedido?')) return;
    
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status: 'cancelled' });
      toast.success('Pedido cancelado');
      fetchOrders();
    } catch (error) {
      toast.error('Error al cancelar pedido');
      console.error(error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'in-progress': 'bg-blue-100 text-blue-800 border-blue-300',
      'ready': 'bg-green-100 text-green-800 border-green-300',
      'delivered': 'bg-gray-100 text-gray-800 border-gray-300',
      'cancelled': 'bg-red-100 text-red-800 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      'pending': 'Pendiente',
      'in-progress': 'En Preparación',
      'ready': 'Listo para Servir',
      'delivered': 'Entregado',
      'cancelled': 'Cancelado'
    };
    return texts[status] || status;
  };

  const filteredOrders = selectedMesa 
    ? orders.filter(o => o?.tableNumber === parseInt(selectedMesa))
    : orders;

  const formatCurrency = (value) => {
    const numberValue = Number(value) || 0;
    return numberValue.toFixed(2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50">
      {/* Header Profesional */}
      <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white py-12 shadow-xl">
        <div className="container mx-auto px-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
              <Coffee size={48} className="drop-shadow-lg" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold drop-shadow-2xl">
                Panel de Mozo
              </h1>
              <p className="text-white/90 text-lg mt-1">
                🍽️ Gestiona los pedidos y atiende a las mesas
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Estadísticas Profesionales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-8 border-l-4 border-yellow-400 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-600 text-sm font-bold mb-2">PENDIENTES</p>
                <p className="text-4xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">{stats.pending}</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-2xl">
                <Clock size={40} className="text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 border-l-4 border-blue-400 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-bold mb-2">EN COCINA</p>
                <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">{stats.inProgress}</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-2xl">
                <Flame size={40} className="text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 border-l-4 border-green-400 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-bold mb-2">LISTOS</p>
                <p className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{stats.ready}</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl">
                <CheckCircle size={40} className="text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 border-l-4 border-gray-400 hover:shadow-xl transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-bold mb-2">ENTREGADOS</p>
                <p className="text-4xl font-bold bg-gradient-to-r from-gray-600 to-slate-600 bg-clip-text text-transparent">{stats.delivered}</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-gray-100 to-slate-100 rounded-2xl">
                <Truck size={40} className="text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filtrar por Mesa
              </label>
              <select
                value={selectedMesa}
                onChange={(e) => setSelectedMesa(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todas las Mesas</option>
                {mesas.map((mesa) => (
                  <option key={mesa._id} value={mesa.numero}>
                    Mesa {mesa.numero} - {mesa.capacidad} personas
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={fetchOrders}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              🔄 Actualizar
            </button>
          </div>
        </div>

        {/* Lista de Pedidos */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Cargando pedidos...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No hay pedidos
            </h3>
            <p className="text-gray-500">
              {selectedMesa 
                ? `No hay pedidos para la mesa ${selectedMesa}`
                : 'Los pedidos aparecerán aquí cuando los clientes realicen órdenes'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredOrders.map((order) => (
              <div
                key={order?._id || Math.random()}
                className={`bg-white rounded-lg shadow-md border-2 hover:shadow-lg transition-shadow ${
                  order?.status === 'ready' ? 'border-green-400 ring-2 ring-green-200' : 'border-gray-200'
                }`}
              >
                {/* Header del pedido */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">
                        Mesa {order?.tableNumber ?? 'N/A'}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Pedido #{order?._id?.slice(-6) || '---'}
                      </p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold border-2 ${getStatusColor(order.status)}`}>
                      {getStatusText(order?.status)}
                    </span>
                  </div>

                  {/* Items del pedido */}
                  <div className="space-y-2">
                    {(order?.items || []).map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">
                            {item?.quantity || 0}x {item?.name || 'Producto' }
                          </p>
                          {item?.notes && (
                            <p className="text-sm text-gray-500 italic">
                              Nota: {item.notes}
                            </p>
                          )}
                        </div>
                        <p className="text-gray-700 font-semibold ml-4">
                          ${formatCurrency(item?.price * item?.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Total */}
                  <div className="mt-4 pt-4 border-t-2 border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-800">Total:</span>
                      <span className="text-2xl font-bold text-blue-600">
                        ${formatCurrency(order?.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Notas adicionales */}
                  {order?.notes && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <p className="text-sm text-yellow-800">
                        <span className="font-semibold">Nota del cliente:</span> {order.notes}
                      </p>
                    </div>
                  )}
                </div>

                {/* Acciones */}
                <div className="p-4 bg-gray-50 flex gap-2">
                  {order?.status === 'ready' && (
                    <button
                      onClick={() => order?._id && handleDeliverOrder(order._id)}
                      className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                    >
                      ✓ Entregar Pedido
                    </button>
                  )}

                  {(order?.status === 'pending' || order?.status === 'in-progress') && (
                    <button
                      onClick={() => order?._id && handleCancelOrder(order._id)}
                      className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                    >
                      ✗ Cancelar Pedido
                    </button>
                  )}

                  {order?.status === 'delivered' && (
                    <div className="flex-1 px-4 py-3 bg-gray-200 text-gray-600 rounded-lg text-center font-semibold">
                      Pedido Completado
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MozoPage;
