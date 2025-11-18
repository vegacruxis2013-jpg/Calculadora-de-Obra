
import React from 'react';
import { CalculatorType, HistoryItem } from '../types';
import { Clock, RotateCcw, ChevronRight } from 'lucide-react';

interface HistoryPanelProps {
  type: CalculatorType;
  history: HistoryItem[];
  onRestore: (item: HistoryItem) => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ type, history, onRestore }) => {
  if (!history || history.length === 0) {
    return null;
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSummary = (item: HistoryItem) => {
    const i = item.inputs;
    switch (item.type) {
      case CalculatorType.CONCRETE:
        return `L: ${i.length}m, A: ${i.width}m, H: ${i.height}m (Mix ${i.ratio || '1:2:3'})`;
      case CalculatorType.BRICK_WALL:
        return `Muro: ${i.length}x${i.height}m (Ladrillo: ${i.brickL}cm)`;
      case CalculatorType.FLOOR_TILES:
        return `Piso: ${i.length}x${i.width}m (Baldosa: ${i.tileL}cm)`;
      case CalculatorType.PLASTER:
        return `Muro: ${i.length}x${i.height}m, Espesor: ${i.thickness}cm`;
      case CalculatorType.ROOF:
        return `Techo: ${i.length}x${i.width}m, Pendiente: ${i.slopePercentage}%`;
      case CalculatorType.PAINT:
        return `Pintura: ${i.length}x${i.height}m, Manos: ${i.coats}`;
      default:
        return 'Cálculo guardado';
    }
  };

  return (
    <div className="mt-8 pt-6 border-t border-slate-800">
      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4" />
        Historial Reciente
      </h3>
      
      <div className="space-y-3">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onRestore(item)}
            className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-lg p-3 text-left transition-all duration-200 group flex items-center justify-between"
          >
            <div>
              <div className="text-xs text-slate-500 font-mono mb-1">
                {formatDate(item.timestamp)}
              </div>
              <div className="text-sm font-semibold text-slate-300 group-hover:text-construction-500 transition-colors">
                {getSummary(item)}
              </div>
            </div>
            <div className="text-slate-600 group-hover:text-construction-500 transition-colors">
              <RotateCcw className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default HistoryPanel;
