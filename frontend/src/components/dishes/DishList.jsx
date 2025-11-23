import { useState, useEffect } from 'react';
import { getAllDishes } from '../../services/dishService';
import DishCard from './DishCard';
import Loading from '../common/Loading';
import { Filter } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

/**
 * Lista de platos con filtros y actualizaciones en tiempo real
 */
const DishList = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { socket } = useSocket();

  const categories = [
    { value: 'all', label: 'Todos' },
    { value: 'entrante', label: 'Entrantes' },
    { value: 'principal', label: 'Principales' },
    { value: 'postre', label: 'Postres' },
    { value: 'bebida', label: 'Bebidas' },
  ];

  useEffect(() => {
    fetchDishes();
  }, [selectedCategory]);

  // Escuchar eventos Socket.io para productos
  useEffect(() => {
    if (!socket) return;

    const handleProductAdded = (product) => {
      console.log('📦 [Cliente] Producto agregado:', product);
      toast.success(`Nuevo plato disponible: ${product.name}`, {
        icon: '🆕',
      });
      fetchDishes();
    };

    const handleProductRemoved = (productId) => {
      console.log('🗑️ [Cliente] Producto eliminado:', productId);
      toast.info('Un plato fue eliminado del menú', {
        icon: '📋',
      });
      setDishes(prev => prev.filter(dish => dish._id !== productId));
    };

    socket.on('product_added', handleProductAdded);
    socket.on('product_removed', handleProductRemoved);

    return () => {
      socket.off('product_added', handleProductAdded);
      socket.off('product_removed', handleProductRemoved);
    };
  }, [socket]);

  const fetchDishes = async () => {
    try {
      setLoading(true);
      const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
      const response = await getAllDishes(params);
      
      if (response.success) {
        setDishes(response.data);
      }
    } catch (error) {
      console.error('Error al cargar platos:', error);
      toast.error('Error al cargar el menú');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading text="Cargando menú..." />;
  }

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-md">
        <Filter size={20} className="text-gray-600" />
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`
                px-4 py-2 rounded-lg font-medium transition-colors
                ${
                  selectedCategory === category.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Información */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">
          {selectedCategory === 'all'
            ? 'Todos los platos'
            : categories.find((c) => c.value === selectedCategory)?.label}
        </h2>
        <span className="text-gray-600">
          {dishes.length} {dishes.length === 1 ? 'plato' : 'platos'}
        </span>
      </div>

      {/* Grid de platos */}
      {dishes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No hay platos disponibles en esta categoría
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {dishes.map((dish) => (
            <DishCard key={dish._id} dish={dish} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DishList;
