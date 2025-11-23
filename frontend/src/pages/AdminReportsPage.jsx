import { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  BarChart3,
  TrendingUp,
  PieChart,
  Store,
  Users,
  Loader2,
  CalendarRange,
  LogOut,
  RefreshCw,
  ClipboardList,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  loginAdministrador,
  obtenerDashboard,
  obtenerVentasDia,
  obtenerVentasRango,
  obtenerPlatosMasVendidos,
  obtenerOcupacionMesas,
  obtenerRendimientoEmpleados,
} from '../services/reportService';

const formatCurrency = (value) => `S/${Number(value || 0).toFixed(2)}`;
const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;
const todayISO = () => new Date().toISOString().split('T')[0];
const sevenDaysAgoISO = () => {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  return date.toISOString().split('T')[0];
};

const AdminReportsPage = () => {
  const [email, setEmail] = useState('admin@restaurant.com');
  const [password, setPassword] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [token, setToken] = useState('');
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loadingTab, setLoadingTab] = useState(false);

  const [dashboardData, setDashboardData] = useState(null);
  const [ventasDia, setVentasDia] = useState(null);
  const [ventasRango, setVentasRango] = useState(null);
  const [platosVendidos, setPlatosVendidos] = useState([]);
  const [ocupacionMesas, setOcupacionMesas] = useState(null);
  const [rendimientoEmpleados, setRendimientoEmpleados] = useState(null);

  const [filtroRango, setFiltroRango] = useState({
    inicio: sevenDaysAgoISO(),
    fin: todayISO(),
  });
  const [filtroEmpleados, setFiltroEmpleados] = useState({
    inicio: sevenDaysAgoISO(),
    fin: todayISO(),
  });

  const tabs = useMemo(() => ([
    { id: 'dashboard', label: 'Dashboard General', icon: BarChart3 },
    { id: 'ventas', label: 'Ventas', icon: TrendingUp },
    { id: 'platos', label: 'Platos más vendidos', icon: PieChart },
    { id: 'mesas', label: 'Ocupación de mesas', icon: Store },
    { id: 'empleados', label: 'Rendimiento empleados', icon: Users },
  ]), []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsAuthenticating(true);
    try {
      const data = await loginAdministrador(email, password);
      if (!data?.usuario || data.usuario.rol !== 'administrador') {
        toast.error('El usuario no tiene rol de administrador');
        return;
      }
      setToken(data.token);
      setAdminUser(data.usuario);
      setPassword('');
      toast.success(`Bienvenido ${data.usuario.nombre}`);
    } catch (error) {
      const message = error.response?.data?.message || 'Credenciales inválidas';
      toast.error(message);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setAdminUser(null);
    setDashboardData(null);
    setVentasDia(null);
    setVentasRango(null);
    setPlatosVendidos([]);
    setOcupacionMesas(null);
    setRendimientoEmpleados(null);
  };

  const fetchDashboard = async () => {
    if (!token) return;
    setLoadingTab(true);
    try {
      const [dashboardResponse, ventasDiaResponse] = await Promise.all([
        obtenerDashboard(token),
        obtenerVentasDia(token),
      ]);
      setDashboardData(dashboardResponse);
      setVentasDia(ventasDiaResponse);
    } catch (error) {
      console.error(error);
      toast.error('No se pudo cargar el dashboard');
    } finally {
      setLoadingTab(false);
    }
  };

  const fetchVentasRango = async () => {
    if (!token) return;
    setLoadingTab(true);
    try {
      const data = await obtenerVentasRango(token, filtroRango.inicio, filtroRango.fin);
      setVentasRango(data);
      toast.success('Reporte de ventas generado');
    } catch (error) {
      console.error(error);
      toast.error('No se pudo obtener el reporte de ventas');
    } finally {
      setLoadingTab(false);
    }
  };

  const fetchPlatos = async () => {
    if (!token) return;
    setLoadingTab(true);
    try {
      const data = await obtenerPlatosMasVendidos(token, 10);
      setPlatosVendidos(data || []);
    } catch (error) {
      console.error(error);
      toast.error('No se pudieron cargar los platos más vendidos');
    } finally {
      setLoadingTab(false);
    }
  };
  const fetchOcupacion = async () => {
    if (!token) return;
    setLoadingTab(true);
    try {
      const data = await obtenerOcupacionMesas(token);
      setOcupacionMesas(data);
    } catch (error) {
      console.error(error);
      toast.error('No se pudo cargar la ocupación de mesas');
    } finally {
      setLoadingTab(false);
    }
  };

  const fetchRendimiento = async () => {
    if (!token) return;
    setLoadingTab(true);
    try {
      const data = await obtenerRendimientoEmpleados(
        token,
        filtroEmpleados.inicio,
        filtroEmpleados.fin,
      );
      setRendimientoEmpleados(data);
      toast.success('Reporte de empleados actualizado');
    } catch (error) {
      console.error(error);
      toast.error('No se pudo obtener el rendimiento de empleados');
    } finally {
      setLoadingTab(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    if (activeTab === 'dashboard') {
      fetchDashboard();
    } else if (activeTab === 'platos') {
      fetchPlatos();
    } else if (activeTab === 'mesas') {
      fetchOcupacion();
    }
  }, [activeTab, token]);

  const renderLoader = (message = 'Cargando...') => (
    <div className="flex items-center justify-center py-12 text-primary-600">
      <Loader2 className="animate-spin mr-2" size={24} />
      <span>{message}</span>
    </div>
  );

  if (!token || !adminUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-blue-900 flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="p-10 text-white bg-gradient-to-br from-indigo-600/40 to-blue-500/40">
              <ShieldCheck size={48} className="mb-6" />
              <h2 className="text-3xl font-bold mb-4">Panel Administrativo</h2>
              <p className="text-indigo-100 mb-6">
                Accede a reportes financieros, rendimiento de equipos y métricas en tiempo real.
              </p>
              <ul className="space-y-3 text-indigo-100">
                <li className="flex items-center space-x-3">
                  <BarChart3 size={18} />
                  <span>Dashboard con ventas, pedidos y ocupación</span>
                </li>
                <li className="flex items-center space-x-3">
                  <TrendingUp size={18} />
                  <span>Reportes por rango de fechas en segundos</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Users size={18} />
                  <span>Seguimiento del rendimiento del personal</span>
                </li>
              </ul>
            </div>
            <div className="p-10 bg-white">
              <h3 className="text-2xl font-semibold text-gray-800 mb-2">Inicia sesión como Administrador</h3>
              <p className="text-gray-500 mb-8">Usa tus credenciales para acceder a los reportes estratégicos.</p>
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Correo electrónico</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@restaurant.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="********"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-2">Contraseña sugerida: <code>admin123</code></p>
                </div>
                <button
                  type="submit"
                  disabled={isAuthenticating}
                  className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition"
                >
                  {isAuthenticating ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      <span>Validando...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={20} />
                      <span>Ingresar</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-900 border-b border-white/10">
        <div className="container mx-auto px-6 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm text-indigo-200 uppercase tracking-wide">Panel de administración</p>
            <h1 className="text-3xl font-bold">Bienvenido, {adminUser.nombre}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/10 rounded-xl px-4 py-2 text-sm text-indigo-100">
              Rol: <span className="font-semibold text-white">{adminUser.rol}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-xl text-sm"
            >
              <LogOut size={18} />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-10">
        <nav className="flex flex-wrap gap-4 mb-10">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-5 py-3 rounded-2xl border transition shadow-sm ${
                  isActive
                    ? 'bg-white text-slate-950 font-semibold border-white'
                    : 'bg-white/5 border-white/10 text-indigo-100 hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {activeTab === 'dashboard' && (
          <section className="space-y-8">
            {loadingTab && renderLoader('Obteniendo métricas del día...')}
            {!loadingTab && dashboardData && ventasDia && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white/10 border border-white/10 rounded-3xl p-6 shadow-lg">
                    <p className="text-sm text-indigo-200">Ventas hoy</p>
                    <h3 className="text-3xl font-bold mt-3">{formatCurrency(dashboardData.ventasHoy.total)}</h3>
                    <p className="text-xs text-indigo-200 mt-2">{dashboardData.ventasHoy.cantidad} pagos registrados</p>
                  </div>
                  <div className="bg-white/10 border border-white/10 rounded-3xl p-6 shadow-lg">
                    <p className="text-sm text-indigo-200">Pedidos hoy</p>
                    <h3 className="text-3xl font-bold mt-3">{dashboardData.pedidosHoy.total}</h3>
                    <p className="text-xs text-indigo-200 mt-2">{dashboardData.pedidosHoy.completados} completados • {dashboardData.pedidosHoy.pendientes} pendientes</p>
                  </div>
                  <div className="bg-white/10 border border-white/10 rounded-3xl p-6 shadow-lg">
                    <p className="text-sm text-indigo-200">Mesas ocupadas</p>
                    <h3 className="text-3xl font-bold mt-3">{dashboardData.mesas.ocupadas} / {dashboardData.mesas.total}</h3>
                    <p className="text-xs text-indigo-200 mt-2">Disponibles: {dashboardData.mesas.disponibles}</p>
                  </div>
                  <div className="bg-white/10 border border-white/10 rounded-3xl p-6 shadow-lg">
                    <p className="text-sm text-indigo-200">Roles activos</p>
                    <h3 className="text-3xl font-bold mt-3">{dashboardData.usuarios.clientes + dashboardData.usuarios.mozos + dashboardData.usuarios.cajeros + dashboardData.usuarios.cocineros}</h3>
                    <p className="text-xs text-indigo-200 mt-2">Clientes {dashboardData.usuarios.clientes} • Mozos {dashboardData.usuarios.mozos}</p>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-semibold">Resumen del día</h2>
                      <p className="text-indigo-200 text-sm">Fecha: {ventasDia.fecha}</p>
                    </div>
                    <button
                      onClick={fetchDashboard}
                      className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-xl text-sm"
                    >
                      <RefreshCw size={16} />
                      <span>Actualizar</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/10 rounded-2xl p-6">
                      <p className="text-sm text-indigo-100">Total ventas</p>
                      <h3 className="text-2xl font-bold mt-2">{formatCurrency(ventasDia.resumen.totalVentas)}</h3>
                      <p className="text-xs text-indigo-200 mt-2">Promedio por pedido: {formatCurrency(ventasDia.resumen.promedioVenta)}</p>
                    </div>
                    <div className="bg-white/10 rounded-2xl p-6">
                      <p className="text-sm text-indigo-100">Pedidos pagados</p>
                      <h3 className="text-2xl font-bold mt-2">{ventasDia.resumen.totalPedidos}</h3>
                      <p className="text-xs text-indigo-200 mt-2">Pagos registrados: {ventasDia.pagos.length}</p>
                    </div>
                    <div className="bg-white/10 rounded-2xl p-6">
                      <p className="text-sm text-indigo-100">Métodos de pago</p>
                      <div className="space-y-2 mt-3 text-sm">
                        {Object.entries(ventasDia.porMetodoPago).map(([metodo, info]) => (
                          <div key={metodo} className="flex justify-between text-indigo-100">
                            <span className="capitalize">{metodo}</span>
                            <span>{info.cantidad} • {formatCurrency(info.total)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {activeTab === 'ventas' && (
          <section className="space-y-10">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 shadow-xl">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
                <div>
                  <h2 className="text-2xl font-semibold flex items-center gap-2">
                    <CalendarRange size={20} />
                    Reporte por rango de fechas
                  </h2>
                  <p className="text-sm text-indigo-200">Selecciona el periodo y genera el reporte consolidado.</p>
                </div>
                <div className="flex flex-col md:flex-row gap-4">
                  <div>
                    <label className="text-xs uppercase text-indigo-200">Fecha inicio</label>
                    <input
                      type="date"
                      value={filtroRango.inicio}
                      max={filtroRango.fin}
                      onChange={(event) => setFiltroRango((prev) => ({ ...prev, inicio: event.target.value }))}
                      className="mt-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase text-indigo-200">Fecha fin</label>
                    <input
                      type="date"
                      value={filtroRango.fin}
                      min={filtroRango.inicio}
                      max={todayISO()}
                      onChange={(event) => setFiltroRango((prev) => ({ ...prev, fin: event.target.value }))}
                      className="mt-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={fetchVentasRango}
                    className="self-end flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2 rounded-xl font-semibold"
                  >
                    <ClipboardList size={18} />
                    Generar
                  </button>
                </div>
              </div>
              {loadingTab && renderLoader('Generando reporte...')}
              {!loadingTab && ventasRango && (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white/10 rounded-2xl p-6">
                    <p className="text-sm text-indigo-100">Ventas totales</p>
                    <h3 className="text-3xl font-bold mt-2">{formatCurrency(ventasRango.totalVentas)}</h3>
                    <p className="text-xs text-indigo-200 mt-2">Pedidos pagados: {ventasRango.totalPedidos}</p>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-6">
                    <p className="text-sm text-indigo-100">Pagos registrados</p>
                    <h3 className="text-3xl font-bold mt-2">{ventasRango.pagos?.length || 0}</h3>
                    <p className="text-xs text-indigo-200 mt-2">Periodo: {ventasRango.fechaInicio} al {ventasRango.fechaFin}</p>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-6">
                    <p className="text-sm text-indigo-100">Pedidos analizados</p>
                    <h3 className="text-3xl font-bold mt-2">{ventasRango.pedidos?.length || 0}</h3>
                    <p className="text-xs text-indigo-200 mt-2">Incluye detalles de artículos y clientes</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'platos' && (
          <section className="bg-white/5 border border-white/10 rounded-3xl p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <PieChart size={20} />
                Ranking de platos más vendidos
              </h2>
              <button
                onClick={() => {
                  setPlatosVendidos([]);
                  fetchPlatos();
                }}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-xl text-sm"
              >
                <RefreshCw size={16} />
                <span>Actualizar</span>
              </button>
            </div>
            {loadingTab && renderLoader('Analizando ventas por plato...')}
            {!loadingTab && (
              <div className="space-y-3">
                {platosVendidos.length === 0 && (
                  <p className="text-indigo-200">No hay información disponible.</p>
                )}
                {platosVendidos.map((item, index) => (
                  <div
                    key={item.plato?._id || index}
                    className="flex items-center justify-between bg-white/10 rounded-2xl px-5 py-4"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-semibold bg-white/10 rounded-full h-10 w-10 flex items-center justify-center">
                        #{index + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-lg">{item.plato?.name || 'Plato sin nombre'}</p>
                        <p className="text-sm text-indigo-200">Vendidos: {item.cantidadVendida}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-indigo-200">Total generado</p>
                      <p className="text-xl font-bold">{formatCurrency(item.totalGenerado)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'mesas' && (
          <section className="bg-white/5 border border-white/10 rounded-3xl p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <Store size={20} />
                Ocupación y estado de mesas
              </h2>
              <button
                onClick={() => {
                  setOcupacionMesas(null);
                  fetchOcupacion();
                }}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-xl text-sm"
              >
                <RefreshCw size={16} />
                <span>Actualizar</span>
              </button>
            </div>
            {loadingTab && renderLoader('Consultando estado de mesas...')}
            {!loadingTab && ocupacionMesas && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white/10 rounded-2xl p-6">
                    <p className="text-sm text-indigo-100">Total de mesas</p>
                    <h3 className="text-3xl font-bold mt-2">{ocupacionMesas.total}</h3>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-6">
                    <p className="text-sm text-indigo-100">Ocupadas</p>
                    <h3 className="text-3xl font-bold mt-2 text-amber-300">{ocupacionMesas.ocupadas}</h3>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-6">
                    <p className="text-sm text-indigo-100">Disponibles</p>
                    <h3 className="text-3xl font-bold mt-2 text-emerald-300">{ocupacionMesas.disponibles}</h3>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-6">
                    <p className="text-sm text-indigo-100">Porcentaje ocupación</p>
                    <h3 className="text-3xl font-bold mt-2">{formatPercent(ocupacionMesas.porcentajeOcupacion)}</h3>
                  </div>
                </div>
                <div className="overflow-hidden rounded-3xl border border-white/10">
                  <table className="min-w-full divide-y divide-white/10">
                    <thead className="bg-white/5">
                      <tr className="text-left text-sm uppercase tracking-wide text-indigo-200">
                        <th className="px-6 py-3">Mesa</th>
                        <th className="px-6 py-3">Estado</th>
                        <th className="px-6 py-3">Cliente</th>
                        <th className="px-6 py-3">Pedido actual</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {ocupacionMesas.mesas?.map((mesa) => (
                        <tr key={mesa._id} className="hover:bg-white/5 transition">
                          <td className="px-6 py-4 font-semibold">Mesa {mesa.numeroMesa || mesa.numero || mesa.nombre || '-'}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              mesa.estado === 'Ocupada'
                                ? 'bg-red-500/20 text-red-200'
                                : mesa.estado === 'Reservada'
                                  ? 'bg-amber-400/20 text-amber-200'
                                  : 'bg-emerald-500/20 text-emerald-200'
                            }`}>
                              {mesa.estado}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-indigo-100">{mesa.cliente?.nombre || '—'}</td>
                          <td className="px-6 py-4 text-sm text-indigo-100">
                            {mesa.pedidoActual ? `${mesa.pedidoActual.idPedido} • ${mesa.pedidoActual.status}` : 'Sin pedido'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}

        {activeTab === 'empleados' && (
          <section className="bg-white/5 border border-white/10 rounded-3xl p-8 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-6">
              <div>
                <h2 className="text-2xl font-semibold flex items-center gap-2">
                  <Users size={20} />
                  Rendimiento de cajeros
                </h2>
                <p className="text-sm text-indigo-200">Monitorea los pagos procesados y montos recaudados por cada cajero.</p>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <div>
                  <label className="text-xs uppercase text-indigo-200">Fecha inicio</label>
                  <input
                    type="date"
                    value={filtroEmpleados.inicio}
                    max={filtroEmpleados.fin}
                    onChange={(event) => setFiltroEmpleados((prev) => ({ ...prev, inicio: event.target.value }))}
                    className="mt-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase text-indigo-200">Fecha fin</label>
                  <input
                    type="date"
                    value={filtroEmpleados.fin}
                    min={filtroEmpleados.inicio}
                    max={todayISO()}
                    onChange={(event) => setFiltroEmpleados((prev) => ({ ...prev, fin: event.target.value }))}
                    className="mt-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none"
                  />
                </div>
                <button
                  onClick={fetchRendimiento}
                  className="self-end flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2 rounded-xl font-semibold"
                >
                  <Zap size={18} />
                  Evaluar
                </button>
              </div>
            </div>
            {loadingTab && renderLoader('Calculando rendimiento...')}
            {!loadingTab && rendimientoEmpleados && (
              <div className="space-y-3">
                {rendimientoEmpleados.cajeros?.length === 0 && (
                  <p className="text-indigo-200">No se registraron pagos en el periodo seleccionado.</p>
                )}
                {rendimientoEmpleados.cajeros?.map((registro) => (
                  <div key={registro.cajero?._id} className="bg-white/10 rounded-2xl px-6 py-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-lg">{registro.cajero?.nombre}</p>
                      <p className="text-sm text-indigo-200">Pagos procesados: {registro.totalPagos}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-indigo-200">Monto recaudado</p>
                      <p className="text-2xl font-bold">{formatCurrency(registro.montoTotal)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default AdminReportsPage;
