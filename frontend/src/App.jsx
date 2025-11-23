import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SocketProvider } from './context/SocketContext';
import { OrderProvider } from './context/OrderContext';
import Navbar from './components/common/Navbar';
import HomePage from './pages/HomePage';
import ChefPage from './pages/ChefPage';
import OrderPage from './pages/OrderPage';
import ManagerPage from './pages/ManagerPage';
import ClientePage from './pages/ClientePage';
import CajaPage from './pages/CajaPage';
import MozoPage from './pages/MozoPage';
import AdminReportsPage from './pages/AdminReportsPage';

/**
 * Componente principal de la aplicación
 */
function App() {
  return (
    <Router>
      <SocketProvider>
        <OrderProvider>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            
            <Routes>
              <Route path="/" element={<Navigate to="/cliente" replace />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/cliente" element={<ClientePage />} />
              <Route path="/chef" element={<ChefPage />} />
              <Route path="/mozo" element={<MozoPage />} />
              <Route path="/order" element={<OrderPage />} />
              <Route path="/manager" element={<ManagerPage />} />
              <Route path="/caja" element={<CajaPage />} />
              <Route path="/admin" element={<AdminReportsPage />} />
            </Routes>

            {/* Notificaciones Toast */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: '#333',
                  color: '#fff',
                },
                success: {
                  iconTheme: {
                    primary: '#10b981',
                    secondary: '#fff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </OrderProvider>
      </SocketProvider>
    </Router>
  );
}

export default App;
