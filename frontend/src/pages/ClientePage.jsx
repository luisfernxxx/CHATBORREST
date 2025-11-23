import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Mail, Lock, User, Phone, Sparkles, UtensilsCrossed } from 'lucide-react';
import api from '../services/api';

const ClientePage = () => {
  const [authMode, setAuthMode] = useState('login'); // 'login' o 'register'
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Formulario de login/registro
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    clave: '',
    confirmarClave: '',
  });

  const navigate = useNavigate();

  // Verificar si hay sesión activa
  useEffect(() => {
    const token = localStorage.getItem('clienteToken');
    const userData = localStorage.getItem('clienteData');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  // Manejar cambios en el formulario
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/api/usuarios/login', {
        email: formData.email,
        clave: formData.clave,
      });

      const { usuario, token } = response.data.data;

      if (usuario.rol !== 'cliente') {
        setError('Esta cuenta no es de cliente');
        setLoading(false);
        return;
      }

      // Guardar token y datos
      localStorage.setItem('clienteToken', token);
      localStorage.setItem('clienteData', JSON.stringify(usuario));
      
      setUser(usuario);
      setIsAuthenticated(true);
      setFormData({
        nombre: '',
        email: '',
        telefono: '',
        clave: '',
        confirmarClave: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  // Registro
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validaciones
    if (formData.clave !== formData.confirmarClave) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    if (formData.clave.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/api/usuarios/register', {
        nombre: formData.nombre,
        email: formData.email,
        telefono: formData.telefono,
        clave: formData.clave,
        rol: 'cliente',
      });

      const { usuario, token } = response.data.data;

      // Guardar token y datos
      localStorage.setItem('clienteToken', token);
      localStorage.setItem('clienteData', JSON.stringify(usuario));
      
      setUser(usuario);
      setIsAuthenticated(true);
      setFormData({
        nombre: '',
        email: '',
        telefono: '',
        clave: '',
        confirmarClave: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('clienteToken');
    localStorage.removeItem('clienteData');
    setIsAuthenticated(false);
    setUser(null);
  };

  // Ir a hacer pedido
  const handleGoToOrder = () => {
    navigate('/order');
  };

  // Vista de autenticación
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl mb-4 shadow-lg">
              <UtensilsCrossed size={48} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              {authMode === 'login' ? '¡Bienvenido!' : 'Crear Cuenta'}
            </h1>
            <p className="text-gray-600 text-lg">
              {authMode === 'login'
                ? '✨ Inicia sesión para hacer tu pedido'
                : '🎉 Regístrate para comenzar'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-200 text-red-700 px-5 py-4 rounded-xl mb-6 text-center font-semibold">
              {error}
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                  <Mail size={18} className="text-purple-500" />
                  <span>Email</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                  <Lock size={18} className="text-purple-500" />
                  <span>Contraseña</span>
                </label>
                <input
                  type="password"
                  name="clave"
                  value={formData.clave}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all duration-200"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:transform-none flex items-center justify-center space-x-2"
              >
                <LogIn size={20} />
                <span>{loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                  <User size={18} className="text-orange-500" />
                  <span>Nombre Completo</span>
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                  <Mail size={18} className="text-orange-500" />
                  <span>Email</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                  <Phone size={18} className="text-orange-500" />
                  <span>Teléfono</span>
                </label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleInputChange}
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
                  name="clave"
                  value={formData.clave}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                  <Lock size={18} className="text-orange-500" />
                  <span>Confirmar Contraseña</span>
                </label>
                <input
                  type="password"
                  name="confirmarClave"
                  value={formData.confirmarClave}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:transform-none flex items-center justify-center space-x-2"
              >
                <UserPlus size={20} />
                <span>{loading ? 'Registrando...' : 'Registrarse'}</span>
              </button>
            </form>
          )}

          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="text-purple-600 hover:text-purple-700 font-semibold text-lg hover:underline transition-all duration-200"
            >
              {authMode === 'login'
                ? '¿No tienes cuenta? Regístrate aquí'
                : '¿Ya tienes cuenta? Inicia sesión'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Vista autenticado
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl">
                <Sparkles size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  ¡Hola, {user?.nombre}!
                </h1>
                <p className="text-gray-500 font-medium mt-1">ID: {user?.idUsuario}</p>
                <p className="text-gray-500">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            onClick={handleGoToOrder}
            className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-xl p-10 cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            <div className="text-white">
              <div className="text-6xl mb-5">🍽️</div>
              <h2 className="text-3xl font-bold mb-3">Hacer Pedido</h2>
              <p className="text-orange-100 text-lg">Ordena tus platillos favoritos</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-xl p-10 cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300">
            <div className="text-white">
              <div className="text-6xl mb-5">📜</div>
              <h2 className="text-3xl font-bold mb-3">Mis Pedidos</h2>
              <p className="text-blue-100 text-lg">Ver historial de pedidos</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl shadow-xl p-10 cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300">
            <div className="text-white">
              <div className="text-6xl mb-5">💬</div>
              <h2 className="text-3xl font-bold mb-3">Chat AI</h2>
              <p className="text-green-100 text-lg">Habla con nuestro asistente</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl shadow-xl p-10 cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300">
            <div className="text-white">
              <div className="text-6xl mb-5">👤</div>
              <h2 className="text-3xl font-bold mb-3">Mi Perfil</h2>
              <p className="text-pink-100 text-lg">Editar información personal</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientePage;
