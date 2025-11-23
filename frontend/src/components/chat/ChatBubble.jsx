import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import ChatWindow from './ChatWindow';

/**
 * Burbuja flotante de chat
 */
const ChatBubble = ({ userName, tableNumber }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Burbuja flotante */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110 z-40"
          aria-label="Abrir chat"
        >
          <MessageCircle size={28} />
          <span className="absolute top-0 right-0 block h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></span>
        </button>
      )}

      {/* Ventana de chat */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl z-50 flex flex-col">
          {/* Header */}
          <div className="bg-primary-600 text-white p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MessageCircle size={24} />
              <div>
                <h3 className="font-bold">Chat</h3>
                <p className="text-xs text-primary-100">
                  {userName} - Mesa {tableNumber}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-primary-700 p-1 rounded transition"
              aria-label="Cerrar chat"
            >
              <X size={20} />
            </button>
          </div>

          {/* Chat Window */}
          <ChatWindow userName={userName} tableNumber={tableNumber} />
        </div>
      )}
    </>
  );
};

export default ChatBubble;
