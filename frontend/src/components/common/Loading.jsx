import { Loader2 } from 'lucide-react';

/**
 * Componente de carga
 */
const Loading = ({ text = 'Cargando...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
      <p className="mt-4 text-gray-600 font-medium">{text}</p>
    </div>
  );
};

export default Loading;
