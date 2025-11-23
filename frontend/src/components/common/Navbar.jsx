import { Link } from 'react-router-dom';
import { UtensilsCrossed, ShoppingCart, Shield } from 'lucide-react';
import { useOrderContext } from '../../context/OrderContext';

/**
 * Barra de navegación
 */
const Navbar = () => {
  const { getTotalItems } = useOrderContext();
  const totalItems = getTotalItems();

  return (
    <nav className="bg-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/home" className="flex items-center space-x-2 hover:opacity-80 transition">
            <UtensilsCrossed size={28} />
            <span className="text-xl font-bold">Restaurante App</span>
          </Link>

          {/* Enlaces de navegación */}
          <div className="flex items-center space-x-6">
            <Link
              to="/home"
              className="flex items-center space-x-1 hover:bg-primary-700 px-3 py-2 rounded-lg transition"
            >
              <UtensilsCrossed size={20} />
              <span>Menú</span>
            </Link>

            <Link
              to="/order"
              className="flex items-center space-x-1 hover:bg-primary-700 px-3 py-2 rounded-lg transition relative"
            >
              <ShoppingCart size={20} />
              <span>Pedido</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-400 text-primary-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            <Link
              to="/admin"
              className="flex items-center space-x-1 hover:bg-primary-700 px-3 py-2 rounded-lg transition"
            >
              <Shield size={20} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
