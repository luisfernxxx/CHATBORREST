import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon, Loader2, Sparkles, MessageCircle } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { chatWithAI } from '../../services/chatService';
import toast from 'react-hot-toast';

/**
 * Ventana de chat profesional con diseño moderno
 */
const ChatWindow = ({ userName, tableNumber }) => {
  const [chatMode, setChatMode] = useState('ia'); // Modo IA por defecto
  const [message, setMessage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [localMessages, setLocalMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const roomId = `table_${tableNumber}`;
  
  const {
    messages: managerMessages,
    isTyping,
    sendMessage: sendManagerMessage,
    notifyTyping,
  } = useChat(roomId, userName, 'cliente', tableNumber);

  const displayMessages = chatMode === 'gerente' ? managerMessages : localMessages;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayMessages]);

  // Manejar envío de mensaje
  const handleSend = async () => {
    if (!message.trim()) return;

    if (chatMode === 'gerente') {
      // Enviar a gerente vía Socket.io
      sendManagerMessage(message, 'gerente', 'gerente');
      setMessage('');
    } else {
      // Enviar a IA
      const userMessage = {
        id: Date.now(),
        sender: userName,
        senderRole: 'cliente',
        message,
        timestamp: new Date(),
      };

      setLocalMessages((prev) => [...prev, userMessage]);
      setMessage('');
      setAiLoading(true);

      try {
        const response = await chatWithAI(message);
        
        if (response.success) {
          const aiMessage = {
            id: Date.now() + 1,
            sender: 'Asistente IA',
            senderRole: 'ia',
            message: response.data.message,
            timestamp: new Date(),
          };
          setLocalMessages((prev) => [...prev, aiMessage]);
        }
      } catch (error) {
        console.error('Error con IA:', error);
        
        const errorMessage = {
          id: Date.now() + 1,
          sender: 'Sistema',
          senderRole: 'ia',
          message: 'Lo siento, el asistente de IA no está disponible. Por favor, contacta con el gerente.',
          timestamp: new Date(),
        };
        setLocalMessages((prev) => [...prev, errorMessage]);
        toast.error('IA no disponible');
      } finally {
        setAiLoading(false);
      }
    }
  };

  // Manejar cambio de modo
  const handleModeChange = (mode) => {
    setChatMode(mode);
    setMessage('');
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header Profesional con Tabs */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => handleModeChange('ia')}
            className={`flex-1 py-4 px-6 font-semibold transition-all duration-300 flex items-center justify-center space-x-2 relative ${
              chatMode === 'ia'
                ? 'text-purple-600'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Sparkles size={20} className={chatMode === 'ia' ? 'text-purple-500' : ''} />
            <span>Asistente IA</span>
            {chatMode === 'ia' && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-full"></div>
            )}
          </button>
          <button
            onClick={() => handleModeChange('gerente')}
            className={`flex-1 py-4 px-6 font-semibold transition-all duration-300 flex items-center justify-center space-x-2 relative ${
              chatMode === 'gerente'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <MessageCircle size={20} className={chatMode === 'gerente' ? 'text-blue-500' : ''} />
            <span>Gerente</span>
            {chatMode === 'gerente' && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-t-full"></div>
            )}
          </button>
        </div>
      </div>

      {/* Área de Mensajes con scroll suave */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4"
           style={{ scrollBehavior: 'smooth' }}>
        {displayMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            {chatMode === 'ia' ? (
              <>
                <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-6 rounded-full mb-4">
                  <Sparkles size={48} className="text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Asistente IA Disponible</h3>
                <p className="text-gray-600 max-w-sm">
                  ¡Hola! Pregúntame sobre nuestro menú, precios, recomendaciones y más 😊
                </p>
              </>
            ) : (
              <>
                <div className="bg-gradient-to-br from-blue-100 to-cyan-100 p-6 rounded-full mb-4">
                  <MessageCircle size={48} className="text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Chat con Gerente</h3>
                <p className="text-gray-600 max-w-sm">
                  Inicia una conversación para recibir atención personalizada
                </p>
              </>
            )}
          </div>
        )}

        {displayMessages.map((msg) => (
          <div
            key={msg.id || msg._id}
            className={`flex ${
              msg.senderRole === 'cliente' ? 'justify-end' : 'justify-start'
            } animate-fadeIn`}
          >
            <div className={`flex items-start space-x-2 max-w-[80%] ${
              msg.senderRole === 'cliente' ? 'flex-row-reverse space-x-reverse' : ''
            }`}>
              {/* Avatar */}
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                msg.senderRole === 'cliente'
                  ? 'bg-gradient-to-br from-orange-400 to-red-500'
                  : msg.senderRole === 'ia'
                  ? 'bg-gradient-to-br from-purple-400 to-pink-500'
                  : 'bg-gradient-to-br from-blue-400 to-cyan-500'
              }`}>
                {msg.senderRole === 'cliente' ? (
                  <UserIcon size={16} className="text-white" />
                ) : msg.senderRole === 'ia' ? (
                  <Sparkles size={16} className="text-white" />
                ) : (
                  <MessageCircle size={16} className="text-white" />
                )}
              </div>
              
              {/* Mensaje */}
              <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                msg.senderRole === 'cliente'
                  ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-tr-sm'
                  : msg.senderRole === 'ia'
                  ? 'bg-white text-gray-800 border border-purple-200 rounded-tl-sm'
                  : 'bg-white text-gray-800 border border-blue-200 rounded-tl-sm'
              }`}>
                <p className="text-xs font-semibold mb-1 opacity-70">
                  {msg.sender}
                </p>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                <p className="text-xs opacity-50 mt-1">
                  {new Date(msg.timestamp || msg.createdAt).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Indicador de escritura */}
        {chatMode === 'gerente' && isTyping && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-white text-gray-600 rounded-2xl px-4 py-3 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <p className="text-sm">Gerente escribiendo...</p>
              </div>
            </div>
          </div>
        )}

        {/* Indicador de carga IA */}
        {aiLoading && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 rounded-2xl px-4 py-3 flex items-center space-x-2 border border-purple-200">
              <Loader2 size={18} className="animate-spin" />
              <p className="text-sm font-medium">Consultando IA...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Profesional con Gradiente */}
      <div className="p-4 bg-white border-t border-gray-200 shadow-lg">
        <div className="flex space-x-3 items-end">
          <div className="flex-1">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              onFocus={() => chatMode === 'gerente' && notifyTyping(true)}
              onBlur={() => chatMode === 'gerente' && notifyTyping(false)}
              placeholder={
                chatMode === 'gerente'
                  ? '💬 Escribe tu mensaje al gerente...'
                  : '✨ Pregunta sobre el menú, precios, recomendaciones...'
              }
              className="w-full px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all duration-200 text-gray-700 placeholder-gray-400"
              disabled={aiLoading}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!message.trim() || aiLoading}
            className={`p-3 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none ${
              chatMode === 'ia'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
            }`}
          >
            <Send size={22} className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
