# 🍽️ Sistema de Restaurante Moderno - MERN Stack

Sistema completo de gestión de restaurante con IA integrada, comunicación en tiempo real y arquitectura profesional basada en contenedores.

## 🚀 Características Principales

- **Visualización de Platos**: Catálogo completo con imágenes, descripciones y precios
- **Gestión de Pedidos**: Sistema de carrito y confirmación de pedidos
- **Panel del Chef**: Gestión en tiempo real del estado de los pedidos
- **División de Cuenta**: Permite dividir el pago entre varios clientes
- **Chat Inteligente**: 
  - Mensajería en tiempo real con gerente (Socket.io)
  - Asistente IA con Ollama (Llama 3 / Mistral)
- **Arquitectura Docker**: Entorno profesional con contenedores

## 🛠️ Stack Tecnológico

### Frontend
- React 18 + Vite
- TailwindCSS
- Socket.io Client
- Axios

### Backend
- Node.js + Express
- Socket.io Server
- MongoDB + Mongoose
- Ollama Integration

### DevOps
- Docker + Docker Compose
- MongoDB en contenedor
- Hot-reload en desarrollo

## 📦 Instalación y Uso

### Prerrequisitos
- Docker y Docker Compose instalados
- Ollama instalado localmente (opcional para IA)

### Paso 1: Clonar el repositorio
```bash
git clone <repository-url>
cd kimfullstak
```

### Paso 2: Levantar el entorno con Docker
```bash
docker-compose up --build
```

### Servicios disponibles:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

### Paso 3: Configurar Ollama (opcional)
```bash
# Instalar Ollama
# Descargar modelo
ollama pull llama3
```

## 📁 Estructura del Proyecto

```
kimfullstak/
├── backend/           # API REST + Socket.io
├── frontend/          # React App
├── docker-compose.yml # Orquestación
└── README.md
```

## 🔧 Desarrollo

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🌐 API Endpoints

### Platos
- `GET /api/dishes` - Obtener todos los platos
- `POST /api/dishes` - Crear nuevo plato
- `PUT /api/dishes/:id` - Actualizar plato
- `DELETE /api/dishes/:id` - Eliminar plato

### Pedidos
- `GET /api/orders` - Obtener todos los pedidos
- `POST /api/orders` - Crear nuevo pedido
- `PATCH /api/orders/:id/status` - Actualizar estado

### Chat
- `GET /api/messages` - Obtener historial
- `POST /api/messages` - Enviar mensaje

### IA (Ollama)
- `POST /api/ollama/chat` - Consultar a la IA

## 🔌 Eventos de Socket.io

### Cliente → Servidor
- `join_chat` - Unirse al chat
- `send_message` - Enviar mensaje
- `new_order` - Nuevo pedido
- `update_order_status` - Actualizar estado

### Servidor → Cliente
- `receive_message` - Recibir mensaje
- `order_created` - Pedido creado
- `order_updated` - Pedido actualizado
- `user_connected` - Usuario conectado
- `user_disconnected` - Usuario desconectado

## 👥 Roles de Usuario

- **Cliente**: Realiza pedidos, chatea con gerente/IA
- **Chef**: Gestiona estados de pedidos en tiempo real
- **Gerente**: Responde mensajes de clientes

## 🐳 Docker

### Construir imágenes
```bash
docker-compose build
```

### Detener servicios
```bash
docker-compose down
```

### Ver logs
```bash
docker-compose logs -f backend
```

## 📚 Documentación Complementaria

Toda la documentación operativa y notas detalladas se movió a la carpeta `docs/` para mantener limpio el directorio raíz. Allí encontrarás:

- `docs/README_INICIO.md`: guía rápida para levantar el entorno por primera vez.
- `docs/GUIA_PRUEBA_SISTEMA.md`: pasos del flujo completo Cliente → Caja → Chef.
- `docs/CREDENCIALES.md`: usuarios y contraseñas de prueba vigentes.
- `docs/CASOS_DE_PRUEBA_CHAT_IA.md`: escenarios sugeridos para probar el chat con IA.
- `docs/PROYECTO_EJECUTADO.md` y `docs/RESUMEN.md`: bitácora y resumen de avances.
- Otros documentos históricos como `docs/INSTRUCCIONES.md`, `docs/NUEVAS_FUNCIONALIDADES.md`, etc., agrupados para consulta cuando se necesite contexto adicional.

## 📄 Licencia

MIT

## 👨‍💻 Desarrollado con ❤️

Sistema profesional de restaurante - MERN Stack + IA
