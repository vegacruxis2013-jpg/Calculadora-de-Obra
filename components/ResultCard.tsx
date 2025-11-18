
import React, { useState } from 'react';
import { CalculationResult, CalculatorType, ConcreteResult, BrickResult, TileResult, PlasterResult, RoofResult, PaintResult, UnitSystem, MaterialPrices } from '../types';
import { Package, Truck, Droplets, Grid, Layers, AlertTriangle, Lightbulb, MapPin, ExternalLink, DollarSign, Home, Ruler, Printer, Copy, Check, Share2, PaintBucket } from 'lucide-react';

interface ResultCardProps {
  type: CalculatorType;
  result: CalculationResult;
  onAskAI: () => void;
  loadingAI: boolean;
  aiAdvice: any;
  unitSystem: UnitSystem;
  prices?: MaterialPrices;
}

const ResultCard: React.FC<ResultCardProps> = ({ type, result, onAskAI, loadingAI, aiAdvice, unitSystem, prices }) => {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const isImperial = unitSystem === UnitSystem.IMPERIAL;

  // Units based on system
  const units = {
    vol: isImperial ? 'yd³' : 'm³',
    volSmall: isImperial ? 'ft³' : 'm³',
    area: isImperial ? 'sq ft' : 'm²',
    weight: isImperial ? 'lb' : 'kg',
    liquid: isImperial ? 'gal' : 'L',
    cementBag: isImperial ? 'Bultos (94lb)' : 'Bultos (50kg)',
    length: isImperial ? 'ft' : 'm',
    roofCover: isImperial ? 'Squares (100 sqft)' : 'm²',
    paintVol: 'gal',
  };

  // Helper to format currency
  const fmtCost = (val: number) => val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const calculateTotalCost = () => {
    if (!prices) return 0;
    let total = 0;

    // Bag weight for conversions (Brick returns Kg)
    const bagWeight = isImperial ? 94 : 50; 

    switch (type) {
      case CalculatorType.CONCRETE:
        const cr = result as ConcreteResult;
        total += cr.cementBags * prices.cementBag;
        total += cr.sand * prices.sandVol;
        total += cr.gravel * prices.gravelVol;
        break;
      case CalculatorType.BRICK_WALL:
        const br = result as BrickResult;
        total += br.totalBricks * prices.brickUnit;
        // Mortar Cement is in Kg/Lb, price is per bag
        const mortarBags = Math.ceil(br.mortarCement / bagWeight);
        total += mortarBags * prices.cementBag;
        if (isImperial) {
           // br.mortarSand is ft3. prices.sandVol is yd3.
           total += (br.mortarSand / 27) * prices.sandVol;
        } else {
           total += br.mortarSand * prices.sandVol;
        }
        break;
      case CalculatorType.FLOOR_TILES:
        const tr = result as TileResult;
        total += tr.boxesNeeded * prices.tileBox;
        total += tr.adhesive * prices.tileAdhesiveKg;
        total += tr.grout * prices.tileGroutKg;
        break;
      case CalculatorType.PLASTER:
        const pr = result as PlasterResult;
        total += pr.cementBags * prices.cementBag;
        if (isImperial) {
           // pr.sand is ft3, price is yd3
           total += (pr.sand / 27) * prices.sandVol;
        } else {
           total += pr.sand * prices.sandVol;
        }
        break;
      case CalculatorType.ROOF:
        const rr = result as RoofResult;
        // Covering: units depend on imperial/metric.
        // If imperial, coveringMaterial is "Squares" (100sqft). 
        // If prices.roofingUnit is per Square, multiply directly.
        // If metric, coveringMaterial is m2, price is per m2.
        total += rr.coveringMaterial * prices.roofingUnit;
        
        // Lumber: rafterCount * rafterLength * pricePerLength
        total += (rr.rafterCount * rr.rafterLength) * prices.lumberUnit;
        break;
      case CalculatorType.PAINT:
        const prt = result as PaintResult;
        total += prt.paintGallons * prices.paintGal;
        total += prt.primerGallons * prices.primerGal;
        break;
    }
    return total;
  };

  const totalCost = calculateTotalCost();

  const handleCopy = () => {
    let text = `ObraCalc Pro - Reporte: ${type}\n------------------------------\n`;
    
    // Build basic text summary
    switch(type) {
      case CalculatorType.CONCRETE:
        const cr = result as ConcreteResult;
        text += `Volumen Total: ${cr.volume} ${units.vol}\n`;
        text += `Cemento: ${cr.cementBags} ${units.cementBag}\n`;
        text += `Arena: ${cr.sand} ${units.vol}\n`;
        text += `Grava: ${cr.gravel} ${units.vol}\n`;
        text += `Agua: ${cr.water} ${units.liquid}\n`;
        break;
      case CalculatorType.BRICK_WALL:
        const br = result as BrickResult;
        text += `Área Muro: ${br.area} ${units.area}\n`;
        text += `Ladrillos: ${br.totalBricks} unidades\n`;
        text += `Cemento Mortero: ${br.mortarCement} ${units.weight}\n`;
        text += `Arena Mortero: ${br.mortarSand} ${units.volSmall}\n`;
        break;
      case CalculatorType.FLOOR_TILES:
        const tr = result as TileResult;
        text += `Área: ${tr.area} ${units.area}\n`;
        text += `Baldosas: ${tr.totalTiles} unidades\n`;
        text += `Cajas: ${tr.boxesNeeded} cajas\n`;
        text += `Adhesivo: ${tr.adhesive} ${units.weight}\n`;
        text += `Boquilla: ${tr.grout} ${units.weight}\n`;
        break;
      case CalculatorType.PLASTER:
        const pr = result as PlasterResult;
        text += `Área: ${pr.area} ${units.area}\n`;
        text += `Cemento: ${pr.cementBags} ${units.cementBag}\n`;
        text += `Arena: ${pr.sand} ${units.volSmall}\n`;
        break;
      case CalculatorType.ROOF:
        const rr = result as RoofResult;
        text += `Área Real: ${rr.realArea} ${units.area}\n`;
        text += `Cobertura: ${rr.coveringMaterial} ${isImperial ? 'Squares' : 'm²'}\n`;
        text += `Vigas: ${rr.rafterCount} unidades (${rr.rafterLength} ${units.length})\n`;
        text += `OSB: ${rr.sheathingSheets} láminas\n`;
        break;
      case CalculatorType.PAINT:
        const prt = result as PaintResult;
        text += `Área a Pintar: ${prt.area} ${units.area}\n`;
        text += `Capas (Manos): ${prt.coats}\n`;
        text += `Pintura Total: ${prt.paintGallons} gal\n`;
        text += `Imprimante: ${prt.primerGallons} gal\n`;
        break;
    }

    if (totalCost > 0) {
      text += `\nCosto Estimado: $${fmtCost(totalCost)}\n`;
    }
    
    if (aiAdvice) {
      text += `\nConsejo IA:\n${aiAdvice.text}\n`;
    }

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const renderContent = () => {
    switch (type) {
      case CalculatorType.CONCRETE:
        const cr = result as ConcreteResult;
        return (
          <div className="grid grid-cols-2 gap-4">
            <ResultItem label="Volumen Total" value={`${cr.volume} ${units.vol}`} icon={<Layers className="w-5 h-5 text-blue-400" />} />
            <ResultItem label={`Cemento`} subLabel={units.cementBag} value={`${cr.cementBags}`} icon={<Package className="w-5 h-5 text-slate-400" />} highlight />
            <ResultItem label="Arena" value={`${cr.sand} ${units.vol}`} icon={<Truck className="w-5 h-5 text-yellow-500" />} />
            <ResultItem label="Grava/Triturado" value={`${cr.gravel} ${units.vol}`} icon={<Truck className="w-5 h-5 text-stone-400" />} />
            <ResultItem label="Agua Aprox." value={`${cr.water} ${units.liquid}`} icon={<Droplets className="w-5 h-5 text-cyan-400" />} />
          </div>
        );
      case CalculatorType.BRICK_WALL:
        const br = result as BrickResult;
        return (
          <div className="grid grid-cols-2 gap-4">
            <ResultItem label="Área Muro" value={`${br.area} ${units.area}`} icon={<Grid className="w-5 h-5 text-blue-400" />} />
            <ResultItem label="Ladrillos (inc. 5%)" value={`${br.totalBricks} un.`} icon={<Grid className="w-5 h-5 text-orange-400" />} highlight />
            <ResultItem label="Cemento Mortero" value={`${br.mortarCement} ${units.weight}`} icon={<Package className="w-5 h-5 text-slate-400" />} />
            <ResultItem label="Arena Mortero" value={`${br.mortarSand} ${units.volSmall}`} icon={<Truck className="w-5 h-5 text-yellow-500" />} />
          </div>
        );
      case CalculatorType.FLOOR_TILES:
        const tr = result as TileResult;
        return (
          <div className="grid grid-cols-2 gap-4">
            <ResultItem label="Área" value={`${tr.area} ${units.area}`} icon={<Layers className="w-5 h-5 text-blue-400" />} />
            <ResultItem label="Baldosas (inc. 10%)" value={`${tr.totalTiles} un.`} icon={<Grid className="w-5 h-5 text-teal-400" />} highlight />
            <ResultItem label="Cajas Estimadas" value={`${tr.boxesNeeded} cajas`} icon={<Package className="w-5 h-5 text-purple-400" />} />
            <ResultItem label="Pegacor/Adhesivo" value={`${tr.adhesive} ${units.weight}`} icon={<Package className="w-5 h-5 text-slate-400" />} />
            <ResultItem label="Boquilla/Fragüe" value={`${tr.grout} ${units.weight}`} icon={<Droplets className="w-5 h-5 text-pink-400" />} />
          </div>
        );
      case CalculatorType.PLASTER:
        const pr = result as PlasterResult;
        return (
          <div className="grid grid-cols-2 gap-4">
            <ResultItem label="Área a Cubrir" value={`${pr.area} ${units.area}`} icon={<Layers className="w-5 h-5 text-blue-400" />} />
            <ResultItem label={`Cemento`} subLabel={units.cementBag} value={`${pr.cementBags}`} icon={<Package className="w-5 h-5 text-slate-400" />} highlight />
            <ResultItem label="Arena Lavada" value={`${pr.sand} ${units.volSmall}`} icon={<Truck className="w-5 h-5 text-yellow-500" />} />
          </div>
        );
      case CalculatorType.ROOF:
        const rr = result as RoofResult;
        return (
          <div className="grid grid-cols-2 gap-4">
            <ResultItem label="Área Real (Inclinada)" value={`${rr.realArea} ${units.area}`} icon={<Layers className="w-5 h-5 text-blue-400" />} />
            <ResultItem label="Cobertura (Tejas/Láminas)" value={`${rr.coveringMaterial} ${isImperial ? 'sq' : 'm²'}`} icon={<Home className="w-5 h-5 text-orange-400" />} highlight />
            <ResultItem label="Cantidad Vigas" value={`${rr.rafterCount} un.`} icon={<Grid className="w-5 h-5 text-stone-400" />} />
            <ResultItem label="Largo Viga" value={`${rr.rafterLength} ${units.length}`} icon={<Ruler className="w-5 h-5 text-yellow-500" />} />
            <ResultItem label="Láminas OSB (4x8)" value={`${rr.sheathingSheets} un.`} icon={<Layers className="w-5 h-5 text-emerald-400" />} />
          </div>
        );
      case CalculatorType.PAINT:
        const prt = result as PaintResult;
        return (
          <div className="grid grid-cols-2 gap-4">
            <ResultItem label="Área a Pintar" value={`${prt.area} ${units.area}`} icon={<Layers className="w-5 h-5 text-blue-400" />} />
            <ResultItem label="Pintura Total" subLabel={`${prt.coats} Manos`} value={`${prt.paintGallons} gal`} icon={<PaintBucket className="w-5 h-5 text-pink-500" />} highlight />
            <ResultItem label="Imprimante/Primer" subLabel="1 Mano" value={`${prt.primerGallons} gal`} icon={<PaintBucket className="w-5 h-5 text-slate-400" />} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div id="printable-area" className="bg-slate-900 rounded-2xl shadow-xl border border-slate-800 overflow-hidden animate-fade-in">
      <div className="bg-construction-500 px-6 py-4 flex justify-between items-center print-force-bg">
        <h3 className="text-slate-900 font-bold text-lg flex items-center gap-2">
          <Truck className="w-5 h-5" />
          Resultados Estimados
        </h3>
        
        {/* Export Actions */}
        <div className="flex items-center gap-2 no-print-button">
           <button 
            onClick={handleCopy}
            title="Copiar Resumen"
            className="p-2 rounded-full bg-white/20 text-slate-900 hover:bg-white/30 transition-colors relative"
           >
             {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
             {copied && (
               <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-black text-white px-2 py-1 rounded">Copiado</span>
             )}
           </button>
           <button 
            onClick={handlePrint}
            title="Imprimir / PDF"
            className="p-2 rounded-full bg-white/20 text-slate-900 hover:bg-white/30 transition-colors"
           >
             <Printer className="w-4 h-4" />
           </button>
        </div>
      </div>
      
      <div className="p-6">
        {renderContent()}

        {/* Cost Estimate Section */}
        {totalCost > 0 && (
          <div className="mt-6 bg-slate-950/50 rounded-xl p-4 border border-slate-800 flex items-center justify-between print:border-gray-300 print:bg-white">
             <div className="flex items-center gap-2 text-slate-400 print:text-black">
                <DollarSign className="w-5 h-5 text-green-500" />
                <span className="text-sm font-semibold uppercase">Costo Estimado</span>
             </div>
             <div className="text-2xl font-bold text-green-400 print:text-black">
                ${fmtCost(totalCost)}
             </div>
          </div>
        )}
        {totalCost === 0 && prices && (
          <div className="mt-6 text-center no-print-button">
             <p className="text-xs text-slate-600">Configura la lista de precios para ver el costo estimado.</p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-800 print:border-gray-300">
          {!aiAdvice ? (
            <div className="space-y-2 no-print-button">
              <button
                onClick={onAskAI}
                disabled={loadingAI}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg border border-slate-700"
              >
                {loadingAI ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Analizando y Buscando Proveedores...
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-5 h-5 text-yellow-400" />
                    Consejos IA + Ferreterías Cercanas
                  </>
                )}
              </button>
              <p className="text-xs text-center text-slate-500">
                * Requiere permiso de ubicación para encontrar tiendas.
              </p>
            </div>
          ) : (
            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 animate-fade-in print:bg-white print:border-gray-200">
              <div className="flex items-start gap-3 mb-3">
                <div className="p-2 bg-construction-500 rounded-full text-slate-900 mt-1 print:border print:border-black">
                   <Lightbulb className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-lg print:text-black">Consejo del Experto</h4>
                  <p className="text-slate-300 mt-1 text-sm leading-relaxed print:text-black">{aiAdvice.text}</p>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 mt-4">
                <div>
                  <h5 className="font-semibold text-slate-400 text-xs uppercase tracking-wider mb-2 flex items-center gap-1 print:text-black">
                     Tips Prácticos
                  </h5>
                  <ul className="space-y-1">
                    {aiAdvice.tips?.map((tip: string, i: number) => (
                      <li key={i} className="text-sm text-slate-300 flex items-start gap-2 print:text-black">
                        <span className="text-construction-500 print:text-black">•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                   <h5 className="font-semibold text-red-400 text-xs uppercase tracking-wider mb-2 flex items-center gap-1 print:text-black">
                     <AlertTriangle className="w-3 h-3" /> Precauciones
                  </h5>
                  <ul className="space-y-1">
                    {aiAdvice.warnings?.map((warn: string, i: number) => (
                      <li key={i} className="text-sm text-slate-300 flex items-start gap-2 print:text-black">
                        <span className="text-red-500 print:text-black">•</span> {warn}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Stores Section */}
              {aiAdvice.stores && aiAdvice.stores.length > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-700 print:hidden">
                  <h5 className="font-semibold text-slate-400 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-red-500" /> 
                    Ferreterías Cercanas
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {aiAdvice.stores.map((store: any, index: number) => (
                      <a 
                        key={index}
                        href={store.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2 bg-slate-900 rounded border border-slate-700 hover:border-construction-500 hover:shadow-sm transition-all group"
                      >
                        <span className="text-sm font-medium text-slate-300 truncate pr-2">{store.name}</span>
                        <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-construction-500" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 text-xs text-slate-500 text-center print:hidden">
        * Los cálculos son aproximados y pueden variar según el desperdicio real y métodos constructivos.
      </div>
    </div>
  );
};

const ResultItem = ({ label, subLabel, value, icon, highlight = false }: { label: string, subLabel?: string, value: string, icon: React.ReactNode, highlight?: boolean }) => (
  <div className={`flex flex-col p-3 rounded-lg ${highlight ? 'bg-construction-500/10 border border-construction-500/50 print:border-black print:bg-gray-100' : 'bg-slate-800 border border-slate-700 print:bg-white print:border-gray-300'}`}>
    <div className="flex items-center gap-2 mb-1">
      {icon}
      <div className="flex flex-col">
        <span className={`text-xs uppercase font-semibold leading-tight print:text-black ${highlight ? 'text-construction-500' : 'text-slate-500'}`}>{label}</span>
        {subLabel && <span className="text-[10px] text-slate-500 font-normal print:text-gray-600">{subLabel}</span>}
      </div>
    </div>
    <span className={`text-xl font-bold print:text-black ${highlight ? 'text-slate-100' : 'text-slate-200'}`}>{value}</span>
  </div>
);

export default ResultCard;
