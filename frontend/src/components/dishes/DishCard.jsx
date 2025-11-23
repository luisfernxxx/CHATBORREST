import { Plus, Clock, AlertCircle } from 'lucide-react';
import { useOrderContext } from '../../context/OrderContext';
import toast from 'react-hot-toast';

/**
 * Tarjeta de plato individual
 */
const DishCard = ({ dish }) => {
  const { addToCart } = useOrderContext();

  const handleAddToCart = () => {
    addToCart(dish, 1);
    toast.success(`${dish.name} agregado al pedido`, {
      icon: '🍽️',
      duration: 2000,
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      entrante: 'bg-green-100 text-green-800',
      principal: 'bg-blue-100 text-blue-800',
      postre: 'bg-pink-100 text-pink-800',
      bebida: 'bg-purple-100 text-purple-800',
      otro: 'bg-gray-100 text-gray-800',
    };
    return colors[category] || colors.otro;
  };

  return (
    <div className="card hover:shadow-xl transition-shadow duration-300 fade-in">
      {/* Imagen */}
      <div className="relative overflow-hidden rounded-lg mb-4">
        <img
          src={dish.image}
          alt={dish.name}
          className="w-full h-48 object-cover hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x200?text=Sin+Imagen';
          }}
        />
        {!dish.available && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold">
              No disponible
            </span>
          </div>
        )}
      </div>

      {/* Información */}
      <div className="space-y-3">
        {/* Categoría */}
        <span className={`badge ${getCategoryColor(dish.category)} capitalize`}>
          {dish.category}
        </span>

        {/* Nombre */}
        <h3 className="text-xl font-bold text-gray-800">{dish.name}</h3>

        {/* Descripción */}
        <p className="text-gray-600 text-sm line-clamp-2">{dish.description}</p>

        {/* Tiempo de preparación */}
        <div className="flex items-center text-sm text-gray-500">
          <Clock size={16} className="mr-1" />
          <span>{dish.preparationTime} min</span>
        </div>

        {/* Alérgenos */}
        {dish.allergens && dish.allergens.length > 0 && (
          <div className="flex items-start text-sm text-amber-600">
            <AlertCircle size={16} className="mr-1 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-1">
              Alérgenos: {dish.allergens.join(', ')}
            </span>
          </div>
        )}

        {/* Precio y botón */}
        <div className="flex items-center justify-between pt-4 border-t">
          <span className="text-2xl font-bold text-primary-600">
            S/ {dish.price.toFixed(2)}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={!dish.available}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold transition-colors
              ${
                dish.available
                  ? 'bg-primary-600 hover:bg-primary-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            <Plus size={20} />
            <span>Agregar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DishCard;
