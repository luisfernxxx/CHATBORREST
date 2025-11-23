import api from './api';

const authHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const loginAdministrador = async (email, clave) => {
  const response = await api.post('/api/usuarios/login', { email, clave });
  return response.data?.data;
};

export const obtenerDashboard = async (token) => {
  const response = await api.get('/api/reportes/dashboard', authHeaders(token));
  return response.data?.data;
};

export const obtenerVentasDia = async (token) => {
  const response = await api.get('/api/reportes/ventas-dia', authHeaders(token));
  return response.data?.data;
};

export const obtenerVentasRango = async (token, fechaInicio, fechaFin) => {
  const response = await api.get('/api/reportes/ventas-rango', {
    ...authHeaders(token),
    params: { fechaInicio, fechaFin },
  });
  return response.data?.data;
};

export const obtenerPlatosMasVendidos = async (token, limite = 10) => {
  const response = await api.get('/api/reportes/platos-mas-vendidos', {
    ...authHeaders(token),
    params: { limite },
  });
  return response.data?.data;
};

export const obtenerOcupacionMesas = async (token) => {
  const response = await api.get('/api/reportes/ocupacion-mesas', authHeaders(token));
  return response.data?.data;
};

export const obtenerRendimientoEmpleados = async (token, fechaInicio, fechaFin) => {
  const params = {};
  if (fechaInicio) params.fechaInicio = fechaInicio;
  if (fechaFin) params.fechaFin = fechaFin;

  const response = await api.get('/api/reportes/rendimiento-empleados', {
    ...authHeaders(token),
    params,
  });
  return response.data?.data;
};
