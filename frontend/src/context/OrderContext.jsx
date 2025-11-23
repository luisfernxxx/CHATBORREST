import { createContext, useContext, useState, useEffect } from 'react';

const OrderContext = createContext(null);

/**
 * Hook para usar el contexto de pedidos
 */
export const useOrderContext = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrderContext debe usarse dentro de OrderProvider');
  }
  return context;
};

/**
 * Proveedor de contexto para gestión de pedidos
 */
export const OrderProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState(null);

  // Cargar del localStorage al iniciar
  useEffect(() => {
    const savedCart = localStorage.getItem('restaurantCart');
    const savedName = localStorage.getItem('customerName');
    const savedTable = localStorage.getItem('tableNumber');

    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error al cargar carrito:', error);
      }
    }

    if (savedName) setCustomerName(savedName);
    if (savedTable) setTableNumber(parseInt(savedTable));
  }, []);

  // Guardar en localStorage cuando cambie el carrito
  useEffect(() => {
    localStorage.setItem('restaurantCart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (customerName) {
      localStorage.setItem('customerName', customerName);
    }
  }, [customerName]);

  useEffect(() => {
    if (tableNumber) {
      localStorage.setItem('tableNumber', tableNumber.toString());
    }
  }, [tableNumber]);

  /**
   * Agregar plato al carrito
   */
  const addToCart = (dish, quantity = 1, notes = '') => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.dish._id === dish._id);

      if (existingItem) {
        return prevCart.map((item) =>
          item.dish._id === dish._id
            ? { ...item, quantity: item.quantity + quantity, notes }
            : item
        );
      } else {
        return [...prevCart, { dish, quantity, price: dish.price, notes }];
      }
    });
  };

  /**
   * Actualizar cantidad de un item
   */
  const updateQuantity = (dishId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(dishId);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.dish._id === dishId ? { ...item, quantity } : item
      )
    );
  };

  /**
   * Remover plato del carrito
   */
  const removeFromCart = (dishId) => {
    setCart((prevCart) => prevCart.filter((item) => item.dish._id !== dishId));
  };

  /**
   * Limpiar carrito
   */
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('restaurantCart');
  };

  /**
   * Calcular total
   */
  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  /**
   * Obtener cantidad total de items
   */
  const getTotalItems = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  const value = {
    cart,
    customerName,
    setCustomerName,
    tableNumber,
    setTableNumber,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    calculateTotal,
    getTotalItems,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};

export default OrderContext;
