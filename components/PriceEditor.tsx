
import React, { useState, useEffect } from 'react';
import { MaterialPrices, UnitSystem } from '../types';
import { DollarSign, Save, X, Coins, Package, Truck, Grid, Layers, PaintBucket, Droplets, Home, Ruler } from 'lucide-react';

interface PriceEditorProps {
  isOpen: boolean;
  onClose: () => void;
  prices: MaterialPrices;
  onSave: (newPrices: MaterialPrices) => void;
  unitSystem: UnitSystem;
}

const PriceEditor: React.FC<PriceEditorProps> = ({ isOpen, onClose, prices, onSave, unitSystem }) => {
  const [localPrices, setLocalPrices] = useState<MaterialPrices>(prices);

  useEffect(() => {
    setLocalPrices(prices);
  }, [prices, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLocalPrices(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localPrices);
    onClose();
  };

  const isImp = unitSystem === UnitSystem.IMPERIAL;
  const uVol = isImp ? 'yd³' : 'm³';
  // uVolSmall unused variable removed or kept if needed for future, but strictly following previous logic
  const uWeight = isImp ? 'lb' : 'kg';
  const uBag = isImp ? '94lb' : '50kg';
  const uLen = isImp ? 'ft' : 'm';
  const uRoof = isImp ? 'Square (100ft²)' : 'm²';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-5 bg-slate-800 border-b border-slate-700">
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Coins className="w-6 h-6 text-construction-500" />
            Lista de Precios
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <p className="text-sm text-slate-400 mb-4 bg-slate-800/50 p-3 rounded border border-slate-700">
            Ingresa los precios unitarios según tu moneda local. Estos valores se usarán para estimar el costo total.
          </p>

          <PriceInput 
            label={`Cemento (Bulto ${uBag})`} 
            name="cementBag" 
            value={localPrices.cementBag} 
            onChange={handleChange}
            icon={<Package className="w-4 h-4" />}
          />
          <PriceInput 
            label={`Arena de Río (${uVol})`} 
            name="sandVol" 
            value={localPrices.sandVol} 
            onChange={handleChange}
            icon={<Truck className="w-4 h-4" />}
          />
          <PriceInput 
            label={`Grava / Triturado (${uVol})`} 
            name="gravelVol" 
            value={localPrices.gravelVol} 
            onChange={handleChange}
            icon={<Truck className="w-4 h-4 text-stone-400" />}
          />
          <PriceInput 
            label="Ladrillo (Unidad)" 
            name="brickUnit" 
            value={localPrices.brickUnit} 
            onChange={handleChange}
            icon={<Grid className="w-4 h-4" />}
          />
          <PriceInput 
            label="Caja de Baldosas (Caja)" 
            name="tileBox" 
            value={localPrices.tileBox} 
            onChange={handleChange}
            icon={<Layers className="w-4 h-4" />}
          />
          <PriceInput 
            label={`Adhesivo/Pegacor (${uWeight})`} 
            name="tileAdhesiveKg" 
            value={localPrices.tileAdhesiveKg} 
            onChange={handleChange}
            icon={<PaintBucket className="w-4 h-4" />}
          />
          <PriceInput 
            label={`Boquilla/Fragüe (${uWeight})`} 
            name="tileGroutKg" 
            value={localPrices.tileGroutKg} 
            onChange={handleChange}
            icon={<Droplets className="w-4 h-4" />}
          />
           <PriceInput 
            label={`Cobertura Techo (${uRoof})`} 
            name="roofingUnit" 
            value={localPrices.roofingUnit} 
            onChange={handleChange}
            icon={<Home className="w-4 h-4" />}
          />
          <PriceInput 
            label={`Madera/Viga (Lineal ${uLen})`} 
            name="lumberUnit" 
            value={localPrices.lumberUnit} 
            onChange={handleChange}
            icon={<Ruler className="w-4 h-4" />}
          />
          <PriceInput 
            label="Pintura (Galón)" 
            name="paintGal" 
            value={localPrices.paintGal} 
            onChange={handleChange}
            icon={<PaintBucket className="w-4 h-4 text-pink-500" />}
          />
          <PriceInput 
            label="Imprimante (Galón)" 
            name="primerGal" 
            value={localPrices.primerGal} 
            onChange={handleChange}
            icon={<PaintBucket className="w-4 h-4 text-slate-400" />}
          />

        </form>

        <div className="p-5 border-t border-slate-700 bg-slate-800/50 flex justify-end gap-3">
          <button 
            type="button" 
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-slate-300 hover:text-white font-semibold transition-colors"
          >
            Cancelar
          </button>
          <button 
            onClick={handleSubmit}
            className="bg-construction-500 hover:bg-construction-400 text-slate-900 px-6 py-2 rounded-lg font-bold shadow-lg shadow-construction-500/20 flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            Guardar Precios
          </button>
        </div>
      </div>
    </div>
  );
};

const PriceInput = ({ label, name, value, onChange, icon }: any) => (
  <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800 focus-within:border-construction-500 transition-colors">
    <div className="p-2 bg-slate-800 rounded-full text-slate-400">
      {icon || <DollarSign className="w-4 h-4" />}
    </div>
    <div className="flex-1">
      <label className="text-xs text-slate-500 font-bold uppercase block mb-1">{label}</label>
      <input
        type="number"
        name={name}
        value={value || ''}
        onChange={onChange}
        step="0.01"
        placeholder="0.00"
        className="w-full bg-transparent text-slate-100 font-mono outline-none placeholder-slate-700"
      />
    </div>
  </div>
);

export default PriceEditor;
