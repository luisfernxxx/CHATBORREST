import { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle } from 'lucide-react';

/**
 * Mapa visual de mesas del restaurante
 * Muestra qué mesas están ocupadas y disponibles
 */
const TableMap = ({ onSelectTable, selectedTable, occupiedTables = [] }) => {
  // Configuración de mesas (15 mesas en total)
  const tables = [
    { id: 1, capacity: 2, x: 10, y: 10 },
    { id: 2, capacity: 2, x: 30, y: 10 },
    { id: 3, capacity: 4, x: 55, y: 10 },
    { id: 4, capacity: 4, x: 75, y: 10 },
    
    { id: 5, capacity: 2, x: 10, y: 35 },
    { id: 6, capacity: 6, x: 30, y: 35 },
    { id: 7, capacity: 4, x: 55, y: 35 },
    { id: 8, capacity: 2, x: 75, y: 35 },
    
    { id: 9, capacity: 4, x: 10, y: 60 },
    { id: 10, capacity: 4, x: 30, y: 60 },
    { id: 11, capacity: 6, x: 55, y: 60 },
    { id: 12, capacity: 2, x: 75, y: 60 },
    
    { id: 13, capacity: 8, x: 20, y: 85 },
    { id: 14, capacity: 8, x: 50, y: 85 },
    { id: 15, capacity: 4, x: 75, y: 85 },
  ];

  const isOccupied = (tableId) => occupiedTables.includes(tableId);
  const isSelected = (tableId) => selectedTable === tableId;

  const getTableColor = (tableId) => {
    if (isSelected(tableId)) return 'bg-blue-500 border-blue-700';
    if (isOccupied(tableId)) return 'bg-red-400 border-red-600';
    return 'bg-green-400 border-green-600 hover:bg-green-500';
  };

  const getTableSize = (capacity) => {
    if (capacity <= 2) return 'w-16 h-16';
    if (capacity <= 4) return 'w-20 h-20';
    if (capacity <= 6) return 'w-24 h-24';
    return 'w-28 h-28';
  };

  const handleTableClick = (table) => {
    if (isOccupied(table.id)) {
      // No se puede seleccionar mesa ocupada
      return;
    }
    onSelectTable(table.id);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Mapa de Mesas del Restaurante
        </h2>
        <p className="text-gray-600">Selecciona una mesa disponible</p>
      </div>

      {/* Leyenda */}
      <div className="flex items-center justify-center space-x-6 mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-400 border-2 border-green-600 rounded"></div>
          <span className="text-sm font-medium text-gray-700">Disponible</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-400 border-2 border-red-600 rounded"></div>
          <span className="text-sm font-medium text-gray-700">Ocupada</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-500 border-2 border-blue-700 rounded"></div>
          <span className="text-sm font-medium text-gray-700">Seleccionada</span>
        </div>
      </div>

      {/* Mapa de Mesas */}
      <div className="relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-8 border-4 border-amber-200 h-[500px]">
        {tables.map((table) => (
          <button
            key={table.id}
            onClick={() => handleTableClick(table)}
            disabled={isOccupied(table.id)}
            className={`
              absolute transform -translate-x-1/2 -translate-y-1/2
              ${getTableSize(table.capacity)}
              ${getTableColor(table.id)}
              border-4 rounded-lg
              flex flex-col items-center justify-center
              transition-all duration-200
              ${isOccupied(table.id) ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:scale-105'}
              ${isSelected(table.id) ? 'ring-4 ring-blue-300 scale-110' : ''}
            `}
            style={{ left: `${table.x}%`, top: `${table.y}%` }}
            title={isOccupied(table.id) ? 'Mesa ocupada' : `Mesa ${table.id} - ${table.capacity} personas`}
          >
            <div className="text-white font-bold text-lg mb-1">
              Mesa {table.id}
            </div>
            <div className="flex items-center space-x-1 text-white text-xs">
              <Users size={14} />
              <span>{table.capacity}</span>
            </div>
            {isOccupied(table.id) && (
              <XCircle size={20} className="absolute -top-2 -right-2 text-white bg-red-600 rounded-full" />
            )}
            {isSelected(table.id) && (
              <CheckCircle size={20} className="absolute -top-2 -right-2 text-white bg-blue-600 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Información de la mesa seleccionada */}
      {selectedTable && (
        <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
          <h3 className="font-bold text-blue-900 mb-2">
            ✓ Mesa {selectedTable} Seleccionada
          </h3>
          <p className="text-sm text-blue-700">
            Capacidad: {tables.find(t => t.id === selectedTable)?.capacity} personas
          </p>
        </div>
      )}

      {/* Estadísticas */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-green-700">
            {tables.length - occupiedTables.length}
          </div>
          <div className="text-sm text-green-600">Disponibles</div>
        </div>
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-red-700">
            {occupiedTables.length}
          </div>
          <div className="text-sm text-red-600">Ocupadas</div>
        </div>
        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-gray-700">
            {tables.length}
          </div>
          <div className="text-sm text-gray-600">Total</div>
        </div>
      </div>
    </div>
  );
};

export default TableMap;
