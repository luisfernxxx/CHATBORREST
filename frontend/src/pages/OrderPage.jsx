import { useState } from 'react';
import { ShoppingCart, Trash2, Send, Users, Package, CreditCard, Sparkles } from 'lucide-react';
import { useOrderContext } from '../context/OrderContext';
import { useOrders } from '../hooks/useOrders';
import toast from 'react-hot-toast';

/**
 * Página de pedido y división de cuenta
 */
const OrderPage = () => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    calculateTotal,
    customerName,
    tableNumber,
  } = useOrderContext();

  const { createOrder, lastCreatedOrder, setLastCreatedOrder } = useOrders();
  const [showSplitBill, setShowSplitBill] = useState(false);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOrderIdModal, setShowOrderIdModal] = useState(false);

  const handleQuantityChange = (dishId, newQuantity) => {
    if (newQuantity < 1) return;
    updateQuantity(dishId, newQuantity);
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    if (!customerName || !tableNumber) {
      toast.error('Por favor, configura tu nombre y mesa desde la página principal');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderData = {
        tableNumber,
        customerName,
        items: cart.map((item) => ({
          dish: item.dish._id,
          quantity: item.quantity,
          price: item.price,
          notes: item.notes || '',
        })),
        totalPrice: calculateTotal(),
        notes: notes.trim(),
      };

      createOrder(orderData);

      toast.success('¡Pedido enviado exitosamente!', {
        icon: '🍽️',
        duration: 4000,
      });

      // Mostrar modal con el ID del pedido
      setShowOrderIdModal(true);

      clearCart();
      setNotes('');
    } catch (error) {
      console.error('Error al enviar pedido:', error);
      toast.error('Error al enviar el pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cerrar modal del ID del pedido
  const handleCloseOrderIdModal = () => {
    setShowOrderIdModal(false);
    setLastCreatedOrder(null);
  };

  if (!customerName || !tableNumber) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
        <div className="text-center bg-white rounded-3xl p-12 shadow-2xl max-w-md">
          <div className="inline-flex items-center justify-center p-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl mb-6">
            <ShoppingCart size={64} className="text-gray-400" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Configura tu información
          </h2>
          <p className="text-gray-600 text-lg">
            Por favor, ingresa tu nombre y mesa desde la página principal
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Header Profesional */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white py-12 shadow-xl">
        <div className="container mx-auto px-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
              <ShoppingCart size={48} className="drop-shadow-lg" />
            </div>
            <div>
              <h1 className="text-4xl font-bold drop-shadow-2xl">Tu Pedido</h1>
              <p className="text-white/90 text-lg mt-1 flex items-center space-x-2">
                <Sparkles size={18} />
                <span>{customerName} - Mesa {tableNumber}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="container mx-auto px-4 py-10">
        {cart.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl shadow-2xl max-w-2xl mx-auto">
            <div className="inline-flex items-center justify-center p-6 bg-gradient-to-r from-gray-200 to-gray-300 rounded-3xl mb-6">
              <ShoppingCart size={72} className="text-gray-400" />
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
              Tu carrito está vacío
            </h2>
            <p className="text-gray-600 text-xl mb-8">
              ✨ Agrega platos desde el menú para hacer tu pedido
            </p>
            <a
              href="/home"
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              <Package size={24} />
              <span>Ver Menú</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items del carrito */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Items ({cart.length})
                </h2>
                <button
                  onClick={clearCart}
                  className="text-red-600 hover:text-red-700 font-bold flex items-center space-x-2 px-4 py-2 rounded-xl hover:bg-red-50 transition-all duration-200"
                >
                  <Trash2 size={20} />
                  <span>Limpiar todo</span>
                </button>
              </div>

              {cart.map((item) => (
                <div key={item.dish._id} className="bg-white rounded-2xl shadow-lg p-6 flex items-center space-x-6 hover:shadow-xl transition-shadow duration-200">
                  <img
                    src={item.dish.image}
                    alt={item.dish.name}
                    className="w-28 h-28 object-cover rounded-xl shadow-md"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/100?text=Plato';
                    }}
                  />

                  <div className="flex-1">
                    <h3 className="font-bold text-xl text-gray-800">
                      {item.dish.name}
                    </h3>
                    <p className="text-gray-600 mt-1">{item.dish.description}</p>
                    <p className="text-purple-600 font-bold text-lg mt-2">
                      S/ {item.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => handleQuantityChange(item.dish._id, item.quantity - 1)}
                      className="w-10 h-10 bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 rounded-xl font-bold text-purple-600 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      -
                    </button>
                    <span className="font-bold text-xl w-10 text-center text-purple-600">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(item.dish._id, item.quantity + 1)}
                      className="w-10 h-10 bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 rounded-xl font-bold text-purple-600 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.dish._id)}
                    className="text-red-600 hover:text-red-700 p-3 hover:bg-red-50 rounded-xl transition-all duration-200"
                  >
                    <Trash2 size={24} />
                  </button>
                </div>
              ))}
            </div>

            {/* Resumen del pedido Profesional */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-2xl p-8 sticky top-4">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
                  Resumen del Pedido
                </h2>

                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div key={item.dish._id} className="flex justify-between items-center">
                      <span className="text-gray-700 font-medium">
                        {item.quantity}x {item.dish.name}
                      </span>
                      <span className="text-gray-900 font-bold">
                        S/ {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t-2 border-purple-100 pt-6 mb-6">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span className="text-gray-700">Total:</span>
                    <span className="text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      S/ {calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Notas */}
                <div className="mb-6">
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    📝 Notas del pedido (opcional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej: Sin cebolla, extra picante..."
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 resize-none transition-all duration-200"
                  />
                </div>

                {/* Botón de enviar */}
                <button
                  onClick={handleSubmitOrder}
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:transform-none flex items-center justify-center space-x-3 mb-4"
                >
                  <Send size={22} />
                  <span>{isSubmitting ? 'Enviando...' : 'Enviar Pedido'}</span>
                </button>

                {/* Botón de división de cuenta */}
                <button
                  onClick={() => setShowSplitBill(!showSplitBill)}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center space-x-3"
                >
                  <Users size={22} />
                  <span>Dividir Cuenta</span>
                </button>

                {showSplitBill && (
                  <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl">
                    <p className="text-blue-900 font-semibold">
                      <strong className="block mb-2">ℹ️ Nota:</strong>
                      La función de división de cuenta estará disponible después de enviar el pedido.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal para mostrar el ID del pedido */}
      {showOrderIdModal && lastCreatedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-bounce-in">
            <div className="text-center">
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                ¡Pedido Confirmado!
              </h2>
              
              <div className="bg-gradient-to-br from-orange-500 to-red-600 text-white rounded-xl p-6 mb-6">
                <p className="text-sm font-medium mb-2">Tu ID de Pedido:</p>
                <p className="text-4xl font-bold tracking-wider">
                  {lastCreatedOrder.idPedido}
                </p>
              </div>

              <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 mb-6">
                <p className="text-sm text-yellow-900 font-medium">
                  ⚠️ <strong>IMPORTANTE:</strong>
                </p>
                <p className="text-sm text-yellow-900 mt-2">
                  Presenta este ID en caja para realizar tu pago
                </p>
              </div>

              <div className="space-y-2 mb-6 text-left">
                <p className="text-gray-600">
                  <strong>Mesa:</strong> {lastCreatedOrder.tableNumber}
                </p>
                <p className="text-gray-600">
                  <strong>Cliente:</strong> {lastCreatedOrder.customerName}
                </p>
                <p className="text-gray-600">
                  <strong>Total:</strong> S/ {lastCreatedOrder.totalPrice.toFixed(2)}
                </p>
                <p className="text-gray-600">
                  <strong>Estado:</strong>{' '}
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">
                    Esperando Pago
                  </span>
                </p>
              </div>

              <button
                onClick={handleCloseOrderIdModal}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderPage;
