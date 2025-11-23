import { useState, useEffect } from 'react';
import { Search, DollarSign, CreditCard, Smartphone, Banknote, Wallet, TrendingUp, ShoppingCart, CheckCircle, Mail, Lock } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useSocket } from '../context/SocketContext';

const CajaPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const { socket } = useSocket();

  // Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Buscar pedido
  const [searchId, setSearchId] = useState('');
  const [pedido, setPedido] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);

  // Pago
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [montoRecibido, setMontoRecibido] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Pedidos pendientes y pagos del día
  const [pedidosPendientes, setPedidosPendientes] = useState([]);
  const [pagosDelDia, setPagosDelDia] = useState(null);

  // Verificar sesión
  useEffect(() => {
    const token = localStorage.getItem('cajaToken');
    const userData = localStorage.getItem('cajaData');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      cargarDatosCaja();
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/api/usuarios/login', {
        email,
        clave: password,
      });

      const { usuario, token } = response.data.data;

      if (usuario.rol !== 'cajero' && usuario.rol !== 'administrador') {
        toast.error('No tienes permisos de cajero');
        setLoading(false);
        return;
      }

      localStorage.setItem('cajaToken', token);
      localStorage.setItem('cajaData', JSON.stringify(usuario));
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(usuario);
      setIsAuthenticated(true);
      toast.success('Bienvenido a Caja');
      
      cargarDatosCaja();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('cajaToken');
    localStorage.removeItem('cajaData');
    delete api.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    setUser(null);
    setPedido(null);
  };

  // Vista de login profesional
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 via-emerald-600 to-teal-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl mb-4 shadow-lg">
              <Wallet size={48} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
              Punto de Caja
            </h1>
            <p className="text-gray-600 text-lg">
              💰 Gestión de pagos y cobros
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                <Mail size={18} className="text-green-500" />
                <span>Email del Cajero</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cajero@restaurant.com"
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-all duration-200"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                <Lock size={18} className="text-green-500" />
                <span>Contraseña</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-all duration-200"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:transform-none flex items-center justify-center space-x-2"
            >
              <DollarSign size={22} />
              <span>{loading ? 'Accediendo...' : 'Acceder a Caja'}</span>
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>💡 Credenciales de prueba:</p>
            <p className="font-mono text-xs mt-1">cajero@restaurant.com / cajero123</p>
          </div>
        </div>
      </div>
    );
  }

  // Cargar datos de caja (pendientes y pagos del día)
  const cargarDatosCaja = async () => {
    try {
      const [pendientesRes, pagosRes] = await Promise.all([
        api.get('/api/caja/pendientes'),
        api.get('/api/caja/pagos-dia'),
      ]);

      setPedidosPendientes(pendientesRes.data.pedidos || []);
      setPagosDelDia(pagosRes.data);
    } catch (err) {
      console.error('Error al cargar datos:', err);
    }
  };

  // Buscar pedido por ID
  const handleBuscarPedido = async (e) => {
    e.preventDefault();
    if (!searchId.trim()) {
      toast.error('Ingresa un ID de pedido');
      return;
    }

    setSearchLoading(true);
    try {
      const response = await api.get(`/api/caja/pedido/${searchId}`);
      setPedido(response.data.pedido);
      toast.success('Pedido encontrado');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Pedido no encontrado');
      setPedido(null);
    } finally {
      setSearchLoading(false);
    }
  };

  // Registrar pago
  const handleRegistrarPago = async (e) => {
    e.preventDefault();
    if (!pedido) {
      toast.error('No hay pedido seleccionado');
      return;
    }

    if (!metodoPago) {
      toast.error('Selecciona un método de pago');
      return;
    }

    const monto = parseFloat(montoRecibido);
    if (isNaN(monto) || monto < pedido.totalPrice) {
      toast.error('El monto recibido debe ser mayor o igual al total');
      return;
    }

    setPaymentLoading(true);
    try {
      const response = await api.post('/api/caja/pagar', {
        pedidoId: pedido._id,
        metodoPago,
        montoRecibido: monto,
      });

      const cambio = response.data.cambio || 0;
      
      toast.success(
        cambio > 0
          ? `Pago registrado. Cambio: S/ ${cambio.toFixed(2)}`
          : 'Pago registrado exitosamente',
        { duration: 5000 }
      );

      // Limpiar formulario
      setPedido(null);
      setSearchId('');
      setMontoRecibido('');
      setMetodoPago('efectivo');

      // Recargar datos
      cargarDatosCaja();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar pago');
    } finally {
      setPaymentLoading(false);
    }
  };

  // Vista de login
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <DollarSign size={64} className="mx-auto text-green-600 mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Caja</h1>
            <p className="text-gray-600">Inicia sesión para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Vista principal de caja
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-teal-700 text-white py-6 shadow-lg">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Caja - {user?.nombre}</h1>
            <p className="text-green-100">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel de búsqueda y pago */}
          <div className="lg:col-span-2 space-y-6">
            {/* Buscar pedido */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Search className="mr-2" />
                Buscar Pedido
              </h2>

              <form onSubmit={handleBuscarPedido} className="flex gap-2">
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value.toUpperCase())}
                  placeholder="Ingresa el ID del pedido (ej: PED1234567890)"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition-colors disabled:opacity-50"
                >
                  {searchLoading ? 'Buscando...' : 'Buscar'}
                </button>
              </form>
            </div>

            {/* Detalles del pedido */}
            {pedido && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Detalles del Pedido
                </h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID:</span>
                    <span className="font-bold">{pedido.idPedido}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cliente:</span>
                    <span className="font-medium">{pedido.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mesa:</span>
                    <span className="font-medium">{pedido.tableNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Estado:</span>
                    <span className={`px-2 py-1 rounded text-sm ${
                      pedido.status === 'esperando_pago' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {pedido.status === 'esperando_pago' ? 'Esperando Pago' : pedido.status}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <h3 className="font-bold text-gray-800 mb-3">Items:</h3>
                  {pedido.items.map((item, index) => (
                    <div key={index} className="flex justify-between mb-2">
                      <span>
                        {item.quantity}x {item.dish?.name || 'Platillo'}
                      </span>
                      <span>S/ {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-green-50 rounded-lg p-4 mb-6">
                  <div className="flex justify-between text-2xl font-bold text-green-800">
                    <span>TOTAL:</span>
                    <span>S/ {pedido.totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                {/* Formulario de pago */}
                {pedido.status === 'esperando_pago' && (
                  <form onSubmit={handleRegistrarPago} className="space-y-4">
                    <div>
                      <label className="block text-gray-700 font-medium mb-2">
                        Método de Pago
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: 'efectivo', icon: Banknote, label: 'Efectivo' },
                          { value: 'tarjeta', icon: CreditCard, label: 'Tarjeta' },
                          { value: 'yape', icon: Smartphone, label: 'Yape' },
                          { value: 'plin', icon: Smartphone, label: 'Plin' },
                        ].map((metodo) => (
                          <button
                            key={metodo.value}
                            type="button"
                            onClick={() => setMetodoPago(metodo.value)}
                            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                              metodoPago === metodo.value
                                ? 'border-green-500 bg-green-50 text-green-700'
                                : 'border-gray-300 hover:border-green-300'
                            }`}
                          >
                            <metodo.icon size={20} />
                            {metodo.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-medium mb-2">
                        Monto Recibido
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={montoRecibido}
                        onChange={(e) => setMontoRecibido(e.target.value)}
                        placeholder="0.00"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        required
                      />
                    </div>

                    {montoRecibido && parseFloat(montoRecibido) > pedido.totalPrice && (
                      <div className="bg-blue-50 border border-blue-300 rounded-lg p-3">
                        <div className="flex justify-between text-blue-800">
                          <span className="font-medium">Cambio:</span>
                          <span className="font-bold">
                            S/ {(parseFloat(montoRecibido) - pedido.totalPrice).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={paymentLoading}
                      className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {paymentLoading ? 'Procesando...' : 'Registrar Pago'}
                    </button>
                  </form>
                )}

                {pedido.status !== 'esperando_pago' && (
                  <div className="bg-gray-100 rounded-lg p-4 text-center">
                    <p className="text-gray-600">Este pedido ya fue pagado</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Panel lateral con resumen */}
          <div className="space-y-6">
            {/* Pagos del día */}
            {pagosDelDia && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Pagos del Día</h2>
                
                <div className="space-y-3">
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Total</p>
                    <p className="text-3xl font-bold text-green-700">
                      S/ {pagosDelDia.total?.toFixed(2) || '0.00'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {pagosDelDia.totalesPorMetodo?.map((metodo) => (
                      <div key={metodo._id} className="flex justify-between py-2 border-b">
                        <span className="text-gray-600 capitalize">{metodo._id}:</span>
                        <span className="font-bold">S/ {metodo.total.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t">
                    <p className="text-sm text-gray-600">
                      {pagosDelDia.cantidad} pagos registrados
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Pedidos pendientes */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Pendientes de Pago ({pedidosPendientes.length})
              </h2>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {pedidosPendientes.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => {
                      setSearchId(p.idPedido);
                      setPedido(p);
                    }}
                    className="p-3 bg-yellow-50 hover:bg-yellow-100 rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-sm">{p.idPedido}</p>
                        <p className="text-xs text-gray-600">Mesa {p.tableNumber}</p>
                      </div>
                      <p className="font-bold text-green-700">S/ {p.totalPrice.toFixed(2)}</p>
                    </div>
                  </div>
                ))}

                {pedidosPendientes.length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    No hay pedidos pendientes
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CajaPage;
