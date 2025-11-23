import { useState, useEffect } from 'react';
import { MessageSquare, Users, Clock, Package, Plus, Trash2, Crown, Lock, BarChart3, ShoppingBag } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import toast from 'react-hot-toast';

/**
 * Panel del Gerente para gestionar chats y productos
 */
const ManagerPage = () => {
  const [managerName, setManagerName] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeChats, setActiveChats] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' o 'productos'
  const [dishes, setDishes] = useState([]);
  const [newDish, setNewDish] = useState({
    name: '',
    description: '',
    price: '',
    category: 'principal',
    image: '',
  });
  const { socket } = useSocket();

  // Chat del gerente para la sala seleccionada
  const {
    messages,
    sendMessage,
    notifyTyping,
  } = useChat(selectedRoom, managerName, 'gerente', null);

  // Autenticación del gerente con contraseña
  const handleLogin = (e) => {
    e.preventDefault();
    
    // Contraseña simple (en producción debería ser con backend)
    const MANAGER_PASSWORD = 'gerente123';
    
    if (password !== MANAGER_PASSWORD) {
      toast.error('Contraseña incorrecta', {
        icon: '🔒',
      });
      return;
    }
    
    if (managerName.trim()) {
      setIsAuthenticated(true);
      toast.success(`Bienvenido, ${managerName}! 👋`, {
        icon: '👨‍💼',
        duration: 3000,
      });
    }
  };

  // Vista de login profesional
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl mb-4 shadow-lg">
              <Crown size={48} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Panel de Gerente
            </h1>
            <p className="text-gray-600 text-lg">
              👑 Gestión y administración
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                <User size={18} className="text-blue-500" />
                <span>Nombre del Gerente</span>
              </label>
              <input
                type="text"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                placeholder="Ej: Juan Pérez"
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-3 flex items-center space-x-2">
                <Lock size={18} className="text-blue-500" />
                <span>Contraseña</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-200"
                required
              />
              <p className="text-sm text-gray-500 mt-2">💡 Contraseña: gerente123</p>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <Crown size={22} />
              <span>Acceder</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Cargar productos
  useEffect(() => {
    if (isAuthenticated && activeTab === 'productos') {
      loadDishes();
    }
  }, [isAuthenticated, activeTab]);

  const loadDishes = async () => {
    try {
      const response = await api.get('/api/dishes');
      setDishes(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar productos:', error);
      toast.error('Error al cargar productos');
    }
  };

  const handleCreateDish = async (e) => {
    e.preventDefault();
    
    if (!newDish.name || !newDish.description || !newDish.price) {
      toast.error('Completa todos los campos requeridos');
      return;
    }

    try {
      const dishData = {
        ...newDish,
        price: parseFloat(newDish.price),
      };

      const response = await api.post('/api/dishes', dishData);
      
      // Emitir evento Socket.io para actualizar en tiempo real
      if (socket) {
        socket.emit('product_created', response.data.data);
      }

      toast.success('Producto creado exitosamente');
      setNewDish({
        name: '',
        description: '',
        price: '',
        category: 'principal',
        image: '',
      });
      loadDishes();
    } catch (error) {
      console.error('Error al crear producto:', error);
      toast.error('Error al crear producto');
    }
  };

  const handleDeleteDish = async (dishId, dishName) => {
    if (!confirm(`¿Eliminar el producto "${dishName}"?`)) {
      return;
    }

    try {
      await api.delete(`/api/dishes/${dishId}`);
      
      // Emitir evento Socket.io para actualizar en tiempo real
      if (socket) {
        socket.emit('product_deleted', dishId);
      }

      toast.success('Producto eliminado');
      loadDishes();
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      toast.error('Error al eliminar producto');
    }
  };

  // Formatear hora
  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Detectar chats activos desde Socket.io
  useEffect(() => {
    if (!isAuthenticated || !socket) return;

    console.log('🎧 Gerente escuchando mensajes...');

    // Escuchar nuevos mensajes de clientes
    const handleNewMessage = (data) => {
      console.log('📩 Mensaje recibido en ManagerPage:', data);
      
      if (data.senderRole === 'cliente') {
        // Actualizar o agregar chat activo
        setActiveChats((prev) => {
          const existing = prev.find(chat => chat.roomId === data.roomId);
          
          if (existing) {
            // Actualizar chat existente
            return prev.map(chat => 
              chat.roomId === data.roomId
                ? {
                    ...chat,
                    lastMessage: data.message.substring(0, 50),
                    time: formatTime(new Date()),
                    unreadCount: selectedRoom === data.roomId ? 0 : chat.unreadCount + 1,
                  }
                : chat
            );
          } else {
            // Nuevo chat
            const tableMatch = data.roomId.match(/table_(\d+)/);
            const tableNumber = tableMatch ? tableMatch[1] : '?';
            
            const newChat = {
              roomId: data.roomId,
              tableName: `Mesa ${tableNumber}`,
              lastMessage: data.message.substring(0, 50),
              time: formatTime(new Date()),
              unreadCount: 1,
            };
            
            console.log('✅ Nuevo chat agregado:', newChat);
            return [newChat, ...prev];
          }
        });

        // Toast de notificación
        if (selectedRoom !== data.roomId) {
          toast(`Nuevo mensaje de ${data.sender}`, {
            icon: '💬',
          });
        }
      }
    };

    const handleNewCustomerMessage = (data) => {
      console.log('📢 new_customer_message:', data);
    };

    // NUEVO: Escuchar evento global para gerente
    const handleManagerUpdate = (data) => {
      console.log('🎯 manager_message_update recibido:', data);
      handleNewMessage(data); // Usar el mismo handler
    };

    socket.on('receive_message', handleNewMessage);
    socket.on('new_customer_message', handleNewCustomerMessage);
    socket.on('manager_message_update', handleManagerUpdate); // NUEVO

    return () => {
      console.log('🔇 Gerente dejó de escuchar mensajes');
      socket.off('receive_message', handleNewMessage);
      socket.off('new_customer_message', handleNewCustomerMessage);
      socket.off('manager_message_update', handleManagerUpdate); // NUEVO
    };
  }, [isAuthenticated, socket, selectedRoom]);

  // Actualizar contador de no leídos cuando se selecciona un chat
  useEffect(() => {
    if (selectedRoom) {
      setActiveChats(prev => 
        prev.map(chat => 
          chat.roomId === selectedRoom 
            ? { ...chat, unreadCount: 0 }
            : chat
        )
      );
    }
  }, [selectedRoom]);

  // Si no está autenticado, mostrar formulario de login
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
        <div className="card max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={40} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Panel del Gerente</h1>
            <p className="text-gray-600 mt-2">Gestiona los chats de las mesas</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tu Nombre
              </label>
              <input
                type="text"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                placeholder="Ej: Carlos Rodríguez"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa la contraseña"
                className="input-field"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Contraseña por defecto: <code className="bg-gray-100 px-1 rounded">gerente123</code>
              </p>
            </div>

            <button type="submit" className="btn-primary w-full">
              🔐 Iniciar Sesión Segura
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Panel principal del gerente
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageSquare className="text-primary-600" size={28} />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Panel del Gerente</h1>
                <p className="text-sm text-gray-600">Bienvenido, {managerName}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <Users size={20} />
                <span className="font-medium">
                  {activeChats.length > 0 ? `${activeChats.length} Chats Activos` : 'Sin chats activos'}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="border-t border-gray-200">
          <div className="container mx-auto px-4">
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab('chats')}
                className={`py-4 px-2 font-semibold transition border-b-2 flex items-center space-x-2 ${
                  activeTab === 'chats'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-gray-800'
                }`}
              >
                <MessageSquare size={20} />
                <span>Chats ({activeChats.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('productos')}
                className={`py-4 px-2 font-semibold transition border-b-2 flex items-center space-x-2 ${
                  activeTab === 'productos'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-gray-800'
                }`}
              >
                <Package size={20} />
                <span>Productos ({dishes.length})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="container mx-auto p-4">
        {activeTab === 'chats' ? (
          <div className="grid grid-cols-12 gap-4 h-[calc(100vh-140px)]">
            {/* Lista de Chats */}
            <div className="col-span-12 lg:col-span-4 bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-primary-600 text-white p-4">
              <h2 className="font-bold text-lg">Mesas Activas</h2>
            </div>
            
            <div className="overflow-y-auto h-full">
              {activeChats.length === 0 ? (
                <div className="text-center text-gray-500 py-12">
                  <MessageSquare size={48} className="mx-auto mb-3 opacity-50" />
                  <p className="font-medium">No hay chats activos</p>
                  <p className="text-sm mt-2">Los chats aparecerán aquí cuando</p>
                  <p className="text-sm">un cliente te envíe un mensaje</p>
                </div>
              ) : (
                activeChats.map((chat) => (
                  <button
                    key={chat.roomId}
                    onClick={() => setSelectedRoom(chat.roomId)}
                    className={`w-full p-4 border-b hover:bg-gray-50 transition text-left ${
                      selectedRoom === chat.roomId ? 'bg-primary-50 border-l-4 border-primary-600' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-gray-800">{chat.tableName}</h3>
                          {chat.unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                              {chat.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-1">{chat.lastMessage}</p>
                        <div className="flex items-center mt-2 text-xs text-gray-500">
                          <Clock size={12} className="mr-1" />
                          <span>{chat.time}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Ventana de Chat */}
          <div className="col-span-12 lg:col-span-8 bg-white rounded-lg shadow-md flex flex-col overflow-hidden">
            {selectedRoom ? (
              <>
                {/* Header del Chat */}
                <div className="bg-primary-600 text-white p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">
                      {activeChats.find(c => c.roomId === selectedRoom)?.tableName || 'Chat'}
                    </h3>
                    <p className="text-sm opacity-90">Chat en tiempo real</p>
                  </div>
                </div>

                {/* Mensajes */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                  {messages.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      <MessageSquare size={48} className="mx-auto mb-2 opacity-50" />
                      <p>No hay mensajes aún</p>
                      <p className="text-sm">Espera a que un cliente escriba...</p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isManager = msg.senderRole === 'gerente';
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isManager ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[70%] rounded-lg p-3 ${
                              isManager
                                ? 'bg-primary-600 text-white'
                                : 'bg-white border border-gray-200 text-gray-800'
                            }`}
                          >
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-bold text-sm">
                                {isManager ? '👨‍💼 ' : '👤 '}
                                {msg.sender}
                              </span>
                            </div>
                            <p className="text-sm">{msg.message}</p>
                            <p className={`text-xs mt-1 ${isManager ? 'text-white opacity-75' : 'text-gray-500'}`}>
                              {formatTime(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Input de Mensaje */}
                <ManagerChatInput
                  onSend={(message) => {
                    sendMessage(message, 'gerente', 'cliente');
                  }}
                  onTyping={notifyTyping}
                />
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <MessageSquare size={64} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Selecciona un chat para comenzar</p>
                  <p className="text-sm mt-2">o espera a que un cliente te escriba</p>
                </div>
              </div>
            )}
          </div>
        </div>
        ) : (
          /* Gestión de Productos */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Formulario para crear producto */}
            <div className="lg:col-span-1">
              <div className="card sticky top-24">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                  <Plus size={24} className="text-primary-600" />
                  <span>Crear Producto</span>
                </h2>
                
                <form onSubmit={handleCreateDish} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      value={newDish.name}
                      onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                      placeholder="Ej: Lomo Saltado"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descripción *
                    </label>
                    <textarea
                      value={newDish.description}
                      onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
                      placeholder="Describe el plato..."
                      className="input-field"
                      rows="3"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Precio (S/) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newDish.price}
                      onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
                      placeholder="0.00"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoría
                    </label>
                    <select
                      value={newDish.category}
                      onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
                      className="input-field"
                    >
                      <option value="entrante">Entrante</option>
                      <option value="principal">Principal</option>
                      <option value="postre">Postre</option>
                      <option value="bebida">Bebida</option>
                      <option value="otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL de Imagen
                    </label>
                    <input
                      type="url"
                      value={newDish.image}
                      onChange={(e) => setNewDish({ ...newDish, image: e.target.value })}
                      placeholder="https://..."
                      className="input-field"
                    />
                  </div>

                  <button type="submit" className="btn-primary w-full">
                    <Plus size={20} className="inline mr-2" />
                    Crear Producto
                  </button>
                </form>
              </div>
            </div>

            {/* Lista de productos */}
            <div className="lg:col-span-2">
              <div className="card">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center space-x-2">
                  <Package size={24} className="text-primary-600" />
                  <span>Productos ({dishes.length})</span>
                </h2>

                {dishes.length === 0 ? (
                  <div className="text-center py-12">
                    <Package size={64} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 text-lg">No hay productos</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {dishes.map((dish) => (
                      <div key={dish._id} className="border rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex items-start space-x-3">
                          <img
                            src={dish.image || 'https://via.placeholder.com/80'}
                            alt={dish.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-800">{dish.name}</h3>
                            <p className="text-sm text-gray-600 line-clamp-2">{dish.description}</p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-primary-600 font-bold">
                                S/ {dish.price.toFixed(2)}
                              </span>
                              <span className="text-xs text-gray-500 capitalize">
                                {dish.category}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteDish(dish._id, dish.name)}
                          className="mt-3 w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg font-semibold flex items-center justify-center space-x-2 transition"
                        >
                          <Trash2 size={18} />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Componente de input para el gerente
 */
const ManagerChatInput = ({ onSend, onTyping }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSend(message);
      setMessage('');
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    onTyping(true);
    setTimeout(() => onTyping(false), 1000);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t bg-white">
      <div className="flex space-x-2">
        <input
          type="text"
          value={message}
          onChange={handleChange}
          placeholder="Escribe tu respuesta..."
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          type="submit"
          disabled={!message.trim()}
          className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white px-6 py-3 rounded-lg font-semibold transition flex items-center space-x-2"
        >
          <span>Enviar</span>
          <MessageSquare size={20} />
        </button>
      </div>
    </form>
  );
};

export default ManagerPage;
