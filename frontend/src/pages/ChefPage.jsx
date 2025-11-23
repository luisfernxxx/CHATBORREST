import { useState, useEffect } from 'react';
import { ChefHat, RefreshCw, Package, ToggleLeft, ToggleRight, Flame, Clock, CheckCircle, AlertCircle, Mail, Lock, User } from 'lucide-react';
import { useOrders } from '../hooks/useOrders';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import toast from 'react-hot-toast';

/**
 * Página del chef - Panel de pedidos y catálogo
 */
const ChefPage = () => {
  const [chefName, setChefName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState('pedidos'); // 'pedidos' o 'catalogo'
  const [dishes, setDishes] = useState([]);
  const [chefToken, setChefToken] = useState(localStorage.getItem('chefToken') || '');
  const { socket } = useSocket();

  const { orders, updateOrderStatus, refreshOrders, newOrderNotification } = useOrders(
    isAuthenticated,
    chefName
  );

  // Verificar token al cargar
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('chefToken');
      const storedName = localStorage.getItem('chefName');
      
      if (token && storedName) {
        setChefToken(token);
        setChefName(storedName);
        setIsAuthenticated(true);
      }
    };
    
    checkAuth();
  }, []);

  // Cargar platos al autenticarse
  useEffect(() => {
    if (isAuthenticated) {
      loadDishes();
    }
  }, [isAuthenticated]);

  // Escuchar eventos Socket.io para productos
  useEffect(() => {
    if (!socket || !isAuthenticated) return;

    const handleProductAdded = (product) => {
      console.log('📦 Producto agregado:', product);
      toast.success(`Nuevo producto: ${product.name}`);
      loadDishes();
    };

    const handleProductRemoved = (productId) => {
      console.log('🗑️ Producto eliminado:', productId);
      toast.info('Producto eliminado del catálogo');
      setDishes(prev => prev.filter(dish => dish._id !== productId));
    };

    const handlePedidoPagado = (data) => {
      console.log('💰 Pedido pagado:', data);
      toast.success(`¡Nuevo pedido pagado! ID: ${data.pedido.idPedido}`, {
        icon: '💰',
        duration: 5000,
      });
      // Refrescar pedidos para mostrar el nuevo pedido pagado
      if (refreshOrders) {
        refreshOrders();
      }
    };

    socket.on('product_added', handleProductAdded);
    socket.on('product_removed', handleProductRemoved);
    socket.on('pedido_pagado', handlePedidoPagado);

    return () => {
      socket.off('product_added', handleProductAdded);
      socket.off('product_removed', handleProductRemoved);
      socket.off('pedido_pagado', handlePedidoPagado);
    };
  }, [socket, isAuthenticated, refreshOrders]);

  const loadDishes = async () => {
    try {
      const response = await api.get('/api/dishes');
      setDishes(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar platos:', error);
      toast.error('Error al cargar el catálogo');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (!chefName.trim() || !email.trim() || !password.trim()) {
      toast.error('Completa todos los campos');
      return;
    }

    try {
      const response = await api.post('/api/chefs/register', {
        name: chefName,
        email,
        password,
      });

      if (response.data.success) {
        const { token, chef } = response.data.data;
        localStorage.setItem('chefToken', token);
        localStorage.setItem('chefName', chef.name);
        setChefToken(token);
        setIsAuthenticated(true);
        toast.success(`¡Bienvenido, Chef ${chef.name}!`);
      }
    } catch (error) {
      console.error('Error al registrar:', error);
      toast.error(error.response?.data?.message || 'Error al registrar');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      toast.error('Ingresa email y contraseña');
      return;
    }

    try {
      const response = await api.post('/api/chefs/login', {
        email,
        password,
      });

      if (response.data.success) {
        const { token, chef } = response.data.data;
        localStorage.setItem('chefToken', token);
        localStorage.setItem('chefName', chef.name);
        setChefToken(token);
        setChefName(chef.name);
        setIsAuthenticated(true);
        toast.success(`¡Bienvenido de vuelta, Chef ${chef.name}!`);
      }
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      toast.error(error.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('chefToken');
    localStorage.removeItem('chefName');
    setChefToken('');
    setChefName('');
    setIsAuthenticated(false);
    toast.success('Sesión cerrada');
  };

  // Vista de login profesional
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl mb-4 shadow-lg">
              <ChefHat size={48} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              {isRegistering ? 'Registro Chef' : 'Panel de Cocina'}
            </h1>
            <p className="text-gray-600 text-lg">
              🔥 {isRegistering ? 'Crear nueva cuenta' : 'Gestión de pedidos'}
            </p>
          </div>

          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-6">
            {isRegistering && (
              <div>
                <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                  <User size={18} className="text-orange-500" />
                  <span>Nombre del Chef</span>
                </label>
                <input
                  type="text"
                  value={chefName}
                  onChange={(e) => setChefName(e.target.value)}
                  placeholder="Ej: Carlos Ramírez"
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                <Mail size={18} className="text-orange-500" />
                <span>Email</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="chef@restaurant.com"
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                <Lock size={18} className="text-orange-500" />
                <span>Contraseña</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <ChefHat size={22} />
              <span>{isRegistering ? 'Registrarse' : 'Acceder'}</span>
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setEmail('');
                setPassword('');
                setChefName('');
              }}
              className="text-orange-600 hover:text-orange-700 font-semibold text-lg hover:underline transition-all duration-200"
            >
              {isRegistering
                ? '¿Ya tienes cuenta? Inicia sesión'
                : '¿Primera vez? Regístrate aquí'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleToggleAvailability = async (dishId, currentStatus) => {
    try {
      await api.put(`/api/dishes/${dishId}/availability`, {
        available: !currentStatus,
      });
      
      setDishes(prev =>
        prev.map(dish =>
          dish._id === dishId ? { ...dish, available: !currentStatus } : dish
        )
      );
      
      toast.success(`Plato ${!currentStatus ? 'disponible' : 'no disponible'}`);
    } catch (error) {
      console.error('Error al actualizar disponibilidad:', error);
      toast.error('Error al actualizar disponibilidad');
    }
  };

  const handleStatusChange = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus, chefName);
    toast.success('Estado actualizado');
  };

  const getStatusColor = (status) => {
    const colors = {
      pendiente: 'badge-pending',
      en_preparacion: 'badge-preparing',
      listo: 'badge-ready',
      entregado: 'badge-delivered',
      cancelado: 'badge-cancelled',
    };
    return colors[status] || 'badge';
  };

  const statusOptions = [
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'en_preparacion', label: 'En Preparación' },
    { value: 'listo', label: 'Listo' },
    { value: 'entregado', label: 'Entregado' },
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 max-w-md w-full shadow-lg">
          <div className="flex items-center justify-center mb-6">
            <ChefHat size={48} className="text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
            🔐 {isRegistering ? 'Registrar Chef' : 'Login Chef'}
          </h2>
          <p className="text-gray-600 mb-6 text-center">
            {isRegistering 
              ? 'Crea tu cuenta de chef'
              : 'Ingresa tus credenciales para acceder'}
          </p>

          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
            {isRegistering && (
              <input
                type="text"
                value={chefName}
                onChange={(e) => setChefName(e.target.value)}
                placeholder="Nombre completo"
                className="input-field"
                required
                autoFocus
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="input-field"
              required
              autoFocus={!isRegistering}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña (mín. 6 caracteres)"
              className="input-field"
              required
              minLength={6}
            />
            <button
              type="submit"
              className="w-full btn-primary"
            >
              {isRegistering ? '📝 Registrarse' : '🔓 Iniciar Sesión'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setChefName('');
                setEmail('');
                setPassword('');
              }}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              {isRegistering 
                ? '¿Ya tienes cuenta? Inicia sesión' 
                : '¿No tienes cuenta? Regístrate'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ChefHat size={40} />
              <div>
                <h1 className="text-3xl font-bold">Panel del Chef</h1>
                <p className="text-orange-100">Chef {chefName}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={activeTab === 'pedidos' ? refreshOrders : loadDishes}
                className="bg-white text-orange-600 px-4 py-2 rounded-lg font-semibold hover:bg-orange-50 transition flex items-center space-x-2"
              >
                <RefreshCw size={20} />
                <span>Actualizar</span>
              </button>
              <button
                onClick={handleLogout}
                className="bg-orange-800 hover:bg-orange-900 text-white px-4 py-2 rounded-lg font-semibold transition"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('pedidos')}
              className={`py-4 px-2 font-semibold transition border-b-2 ${
                activeTab === 'pedidos'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              📋 Pedidos ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab('catalogo')}
              className={`py-4 px-2 font-semibold transition border-b-2 ${
                activeTab === 'catalogo'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              📦 Catálogo ({dishes.length})
            </button>
          </div>
        </div>
      </div>

      {/* Notificación de nuevo pedido */}
      {newOrderNotification && (
        <div className="bg-green-500 text-white py-3 px-4 text-center font-semibold">
          🔔 Nuevo pedido de la mesa {newOrderNotification.order.tableNumber}
        </div>
      )}

      {/* Contenido según tab activo */}
      <div className="container mx-auto px-4 py-8">
        {activeTab === 'pedidos' ? (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Pedidos Activos ({orders.length})
              </h2>
            </div>

        {orders.length === 0 ? (
          <div className="text-center py-12">
            <ChefHat size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">No hay pedidos activos</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {orders.map((order) => (
              <div key={order._id} className="card">
                {/* Header del pedido */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      Mesa {order.tableNumber}
                    </h3>
                    <p className="text-sm text-gray-600">{order.customerName}</p>
                  </div>
                  <span className={`badge ${getStatusColor(order.status)}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Items del pedido */}
                <div className="space-y-2 mb-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {item.quantity}x {item.dish?.name || 'Plato'}
                      </span>
                      <span className="text-gray-600">
                        S/ {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="border-t pt-2 mb-4">
                  <div className="flex justify-between font-bold">
                    <span>Total:</span>
                    <span className="text-primary-600">
                      S/ {order.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Notas */}
                {order.notes && (
                  <div className="bg-yellow-50 p-3 rounded-lg mb-4">
                    <p className="text-sm text-yellow-800">
                      <span className="font-semibold">Nota:</span> {order.notes}
                    </p>
                  </div>
                )}

                {/* Cambiar estado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cambiar estado:
                  </label>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tiempo */}
                <div className="mt-3 text-xs text-gray-500">
                  Creado: {new Date(order.createdAt).toLocaleTimeString('es-ES')}
                </div>
              </div>
            ))}
          </div>
        )}
        </>
        ) : (
          /* Catálogo de productos */
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Catálogo de Productos ({dishes.length})
              </h2>
              <p className="text-gray-600 mt-1">
                Gestiona la disponibilidad de los platos del menú
              </p>
            </div>

            {dishes.length === 0 ? (
              <div className="text-center py-12">
                <Package size={64} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">No hay platos en el catálogo</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {dishes.map((dish) => (
                  <div
                    key={dish._id}
                    className={`card border-2 transition ${
                      dish.available
                        ? 'border-green-200 bg-white'
                        : 'border-red-200 bg-gray-50'
                    }`}
                  >
                    {/* Imagen */}
                    <div className="relative mb-4">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className={`w-full h-40 object-cover rounded-lg ${
                          !dish.available ? 'opacity-50 grayscale' : ''
                        }`}
                      />
                      {!dish.available && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 rounded-lg">
                          <span className="text-white font-bold text-lg">
                            NO DISPONIBLE
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Info del plato */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-gray-800 mb-1">
                        {dish.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {dish.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-orange-600 font-bold text-lg">
                          S/ {dish.price.toFixed(2)}
                        </span>
                        <span className="text-xs text-gray-500 capitalize">
                          {dish.category}
                        </span>
                      </div>
                    </div>

                    {/* Toggle de disponibilidad */}
                    <button
                      onClick={() => handleToggleAvailability(dish._id, dish.available)}
                      className={`w-full py-3 px-4 rounded-lg font-semibold flex items-center justify-center space-x-2 transition ${
                        dish.available
                          ? 'bg-green-500 hover:bg-green-600 text-white'
                          : 'bg-red-500 hover:bg-red-600 text-white'
                      }`}
                    >
                      {dish.available ? (
                        <>
                          <ToggleRight size={24} />
                          <span>Disponible</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft size={24} />
                          <span>No Disponible</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ChefPage;
