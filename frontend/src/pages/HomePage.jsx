import { useState, useEffect } from 'react';
import { UtensilsCrossed, Sparkles, MapPin } from 'lucide-react';
import DishList from '../components/dishes/DishList';
import ChatBubble from '../components/chat/ChatBubble';
import TableMap from '../components/common/TableMap';
import { useOrderContext } from '../context/OrderContext';
import { useSocket } from '../context/SocketContext';

/**
 * Página principal - Menú de platos
 */
const HomePage = () => {
  const { customerName, setCustomerName, tableNumber, setTableNumber } = useOrderContext();
  const { socket } = useSocket();
  const [showModal, setShowModal] = useState(false);
  const [tempName, setTempName] = useState('');
  const [tempTable, setTempTable] = useState(null);
  const [occupiedTables, setOccupiedTables] = useState([]);
  const [showTableMap, setShowTableMap] = useState(true);

  useEffect(() => {
    // Mostrar modal si no hay nombre o mesa
    if (!customerName || !tableNumber) {
      setShowModal(true);
    } else {
      setShowTableMap(false);
    }
  }, [customerName, tableNumber]);

  // Escuchar mesas ocupadas desde Socket.io
  useEffect(() => {
    if (!socket) return;

    // Simular detección de mesas ocupadas (en producción vendría del backend)
    const handleUserJoined = (data) => {
      if (data.roomId && data.roomId.startsWith('table_')) {
        const tableNum = parseInt(data.roomId.split('_')[1]);
        setOccupiedTables(prev => {
          if (!prev.includes(tableNum)) {
            return [...prev, tableNum];
          }
          return prev;
        });
      }
    };

    socket.on('user_joined', handleUserJoined);

    return () => {
      socket.off('user_joined', handleUserJoined);
    };
  }, [socket]);

  const handleSaveInfo = () => {
    if (tempName.trim() && tempTable) {
      setCustomerName(tempName.trim());
      setTableNumber(tempTable);
      setShowModal(false);
      setShowTableMap(false);
    }
  };

  const handleSelectTable = (tableId) => {
    setTempTable(tableId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Hero Section Profesional */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white py-16 shadow-xl">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
              <UtensilsCrossed size={56} className="drop-shadow-lg" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold drop-shadow-2xl">Nuestro Menú</h1>
          </div>
          <p className="text-center text-white/90 text-xl max-w-3xl mx-auto leading-relaxed">
            ✨ Descubre nuestros deliciosos platos preparados con ingredientes frescos y amor
          </p>
          {customerName && tableNumber && (
            <div className="text-center mt-6 bg-white/10 backdrop-blur-md rounded-2xl py-4 px-6 max-w-md mx-auto shadow-lg">
              <p className="text-white text-lg font-semibold flex items-center justify-center space-x-2">
                <Sparkles size={20} />
                <span>Bienvenido, {customerName}</span>
                <MapPin size={20} />
                <span>Mesa {tableNumber}</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Lista de platos */}
      <div className="container mx-auto px-4 py-8">
        <DishList />
      </div>

      {/* Chat flotante (solo si hay nombre y mesa) */}
      {customerName && tableNumber && (
        <ChatBubble userName={customerName} tableNumber={tableNumber} />
      )}

      {/* Modal de información del cliente - Profesional */}
      {showModal && (
        <div className="fixed inset-0 bg-gradient-to-br from-purple-900/50 via-pink-900/50 to-orange-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl p-10 max-w-5xl w-full my-8 shadow-2xl transform transition-all">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl mb-4 shadow-lg">
                <UtensilsCrossed size={48} className="text-white" />
              </div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
                Bienvenido al Restaurante
              </h2>
              <p className="text-gray-600 text-lg">
                ✨ Ingresa tu nombre y selecciona una mesa disponible del mapa
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Formulario */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    placeholder="Ej: Juan Pérez"
                    className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all duration-200 text-lg"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Mesa seleccionada
                  </label>
                  <div className={`px-5 py-4 rounded-xl text-lg font-bold text-center transition-all duration-200 ${
                    tempTable 
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-2 border-green-200' 
                      : 'bg-gray-100 text-gray-400 border-2 border-gray-200'
                  }`}>
                    {tempTable ? `🪑 Mesa ${tempTable}` : '👉 Selecciona en el mapa'}
                  </div>
                </div>

                <button
                  onClick={handleSaveInfo}
                  disabled={!tempName.trim() || !tempTable}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                >
                  ✓ Confirmar y Continuar
                </button>

                {tempTable && (
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                    <p className="text-green-700 text-center font-semibold flex items-center justify-center space-x-2">
                      <Sparkles size={20} />
                      <span>¡Perfecto! Mesa {tempTable} disponible para ti</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Mapa de Mesas Compacto */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 max-h-[500px] overflow-y-auto border-2 border-purple-100 shadow-inner">
                <TableMap 
                  onSelectTable={handleSelectTable}
                  selectedTable={tempTable}
                  occupiedTables={occupiedTables}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
