
import React, { useState, useEffect } from 'react';
import { CalculatorType, CalculationResult, HistoryItem, UnitSystem, MaterialPrices } from './types';
import { calculateConcrete, calculateBrickWall, calculateTiles, calculatePlaster, calculateRoof, calculatePaint } from './utils/calculations';
import { getConstructionAdvice } from './services/geminiService';
import ResultCard from './components/ResultCard';
import HistoryPanel from './components/HistoryPanel';
import PriceEditor from './components/PriceEditor';
import WelcomeHero from './components/WelcomeHero';
import StoreCarousel from './components/StoreCarousel';
import { Calculator, Hammer, Grid, PaintBucket, Ruler, Info, Layers, Box, Settings, DollarSign, Home } from 'lucide-react';

const HISTORY_KEY = 'construction_history';
const PRICES_KEY = 'construction_prices';

const DEFAULT_PRICES: MaterialPrices = {
  cementBag: 0,
  sandVol: 0,
  gravelVol: 0,
  brickUnit: 0,
  tileBox: 0,
  tileAdhesiveKg: 0,
  tileGroutKg: 0,
  roofingUnit: 0,
  lumberUnit: 0,
  paintGal: 0,
  primerGal: 0
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CalculatorType>(CalculatorType.CONCRETE);
  const [inputs, setInputs] = useState<Record<string, any>>({});
  const [result, setResult] = useState<CalculationResult>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<any>(null);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(UnitSystem.METRIC);
  
  // Price State
  const [showPriceEditor, setShowPriceEditor] = useState(false);
  const [prices, setPrices] = useState<MaterialPrices>(DEFAULT_PRICES);
  
  // Welcome State
  const [showWelcome, setShowWelcome] = useState(true);

  // History State: Map of CalculatorType to array of items
  const [history, setHistory] = useState<Record<CalculatorType, HistoryItem[]>>({
    [CalculatorType.CONCRETE]: [],
    [CalculatorType.BRICK_WALL]: [],
    [CalculatorType.FLOOR_TILES]: [],
    [CalculatorType.PLASTER]: [],
    [CalculatorType.ROOF]: [],
    [CalculatorType.PAINT]: []
  });

  // Load data from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        // Ensure all keys exist
        setHistory({
          [CalculatorType.CONCRETE]: [],
          [CalculatorType.BRICK_WALL]: [],
          [CalculatorType.FLOOR_TILES]: [],
          [CalculatorType.PLASTER]: [],
          [CalculatorType.ROOF]: [],
          [CalculatorType.PAINT]: [],
          ...parsed
        });
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }

    const savedPrices = localStorage.getItem(PRICES_KEY);
    if (savedPrices) {
      try {
        setPrices({ ...DEFAULT_PRICES, ...JSON.parse(savedPrices) });
      } catch (e) {
        console.error("Failed to parse prices", e);
      }
    }
  }, []);

  const handleSavePrices = (newPrices: MaterialPrices) => {
    setPrices(newPrices);
    localStorage.setItem(PRICES_KEY, JSON.stringify(newPrices));
  };

  // Set default inputs on tab change if empty
  useEffect(() => {
    if (Object.keys(inputs).length > 0 && !inputs.ratio) return; 

    setInputs({});
    setResult(null);
    setAiAdvice(null);

    const isMet = unitSystem === UnitSystem.METRIC;

    if (activeTab === CalculatorType.CONCRETE) {
      setInputs({ ratio: "1:2:3" });
    } else if (activeTab === CalculatorType.BRICK_WALL) {
      if (isMet) {
        setInputs({ brickL: 24, brickH: 9, brickW: 13, joint: 1.5 });
      } else {
        setInputs({ brickL: 8, brickH: 2.25, brickW: 3.625, joint: 0.375 });
      }
    } else if (activeTab === CalculatorType.FLOOR_TILES) {
      if (isMet) {
        setInputs({ tileL: 60, tileW: 60 });
      } else {
        setInputs({ tileL: 24, tileW: 24 });
      }
    } else if (activeTab === CalculatorType.PLASTER) {
      setInputs({ thickness: isMet ? 1.5 : 0.6 });
    } else if (activeTab === CalculatorType.ROOF) {
      setInputs({ 
        overhang: isMet ? 50 : 20, 
        slopePercentage: 30, 
        spacing: isMet ? 60 : 24 
      });
    } else if (activeTab === CalculatorType.PAINT) {
      setInputs({
        coats: 2,
        coverage: isMet ? 30 : 350 // 30 m2/gal or 350 sqft/gal default
      });
    }
  }, [activeTab, unitSystem]);

  const toggleUnitSystem = () => {
    const newSystem = unitSystem === UnitSystem.METRIC ? UnitSystem.IMPERIAL : UnitSystem.METRIC;
    
    // Convert existing inputs to new system for UX
    const newInputs = { ...inputs };
    
    if (newSystem === UnitSystem.IMPERIAL) {
      // Metric -> Imperial
      if (newInputs.length) newInputs.length = parseFloat((newInputs.length / 0.3048).toFixed(2)); // m -> ft
      if (newInputs.width) newInputs.width = parseFloat((newInputs.width / 0.3048).toFixed(2));
      if (newInputs.height && activeTab !== CalculatorType.PLASTER) newInputs.height = parseFloat((newInputs.height / 0.3048).toFixed(2)); // height of wall
      
      // Small dims (cm -> in)
      const smallFields = ['brickL', 'brickH', 'brickW', 'joint', 'tileL', 'tileW', 'thickness', 'overhang', 'spacing'];
      smallFields.forEach(f => {
        if (newInputs[f]) newInputs[f] = parseFloat((newInputs[f] / 2.54).toFixed(2));
      });
      
      // Paint Coverage (m2/gal -> sqft/gal)
      if (newInputs.coverage) {
        newInputs.coverage = parseFloat((newInputs.coverage * 10.764).toFixed(0));
      }

    } else {
      // Imperial -> Metric
      if (newInputs.length) newInputs.length = parseFloat((newInputs.length * 0.3048).toFixed(2)); // ft -> m
      if (newInputs.width) newInputs.width = parseFloat((newInputs.width * 0.3048).toFixed(2));
      if (newInputs.height && activeTab !== CalculatorType.PLASTER) newInputs.height = parseFloat((newInputs.height * 0.3048).toFixed(2));

      const smallFields = ['brickL', 'brickH', 'brickW', 'joint', 'tileL', 'tileW', 'thickness', 'overhang', 'spacing'];
      smallFields.forEach(f => {
        if (newInputs[f]) newInputs[f] = parseFloat((newInputs[f] * 2.54).toFixed(2));
      });

      // Paint Coverage (sqft/gal -> m2/gal)
      if (newInputs.coverage) {
        newInputs.coverage = parseFloat((newInputs.coverage / 10.764).toFixed(0));
      }
    }

    setInputs(newInputs);
    setUnitSystem(newSystem);
    setResult(null); // Force recalc
    setAiAdvice(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    setResult(null);
    setAiAdvice(null);
  };

  const handleRatioChange = (ratio: string) => {
    setInputs(prev => ({ ...prev, ratio }));
    setResult(null);
    setAiAdvice(null);
  }

  const saveToHistory = (newResult: CalculationResult, currentInputs: Record<string, any>) => {
    if (!newResult) return;

    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      type: activeTab,
      inputs: { ...currentInputs },
      result: newResult,
      unitSystem: unitSystem
    };

    setHistory(prev => {
      const typeHistory = prev[activeTab] || [];
      const newTypeHistory = [newItem, ...typeHistory].slice(0, 5);
      const updatedHistory = { ...prev, [activeTab]: newTypeHistory };
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      return updatedHistory;
    });
  };

  const restoreFromHistory = (item: HistoryItem) => {
    setInputs(item.inputs);
    setResult(item.result);
    setUnitSystem(item.unitSystem || UnitSystem.METRIC);
    setAiAdvice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const calculate = () => {
    let res: CalculationResult = null;
    const isImp = unitSystem === UnitSystem.IMPERIAL;

    const getM = (val: number) => isImp ? val * 0.3048 : val;
    const getCm = (val: number) => isImp ? val * 2.54 : val;

    switch (activeTab) {
      case CalculatorType.CONCRETE:
        if (inputs.length && inputs.width && inputs.height) {
          res = calculateConcrete(
            getM(inputs.length), 
            getM(inputs.width), 
            getM(inputs.height), 
            inputs.ratio || "1:2:3",
            unitSystem
          );
        }
        break;
      case CalculatorType.BRICK_WALL:
        if (inputs.length && inputs.height && inputs.brickL && inputs.brickH && inputs.brickW) {
          res = calculateBrickWall(
            getM(inputs.length), 
            getM(inputs.height), 
            getCm(inputs.brickL), 
            getCm(inputs.brickH), 
            getCm(inputs.brickW), 
            getCm(inputs.joint || (isImp ? 0.5 : 1.5)),
            unitSystem
          );
        }
        break;
      case CalculatorType.FLOOR_TILES:
        if (inputs.length && inputs.width && inputs.tileL && inputs.tileW) {
          res = calculateTiles(
            getM(inputs.length), 
            getM(inputs.width), 
            getCm(inputs.tileL), 
            getCm(inputs.tileW),
            unitSystem
          );
        }
        break;
      case CalculatorType.PLASTER:
        if (inputs.length && inputs.height && inputs.thickness) {
          res = calculatePlaster(
            getM(inputs.length), 
            getM(inputs.height), 
            getCm(inputs.thickness),
            unitSystem
          );
        }
        break;
      case CalculatorType.ROOF:
        if (inputs.length && inputs.width && inputs.slopePercentage && inputs.spacing) {
          res = calculateRoof(
            getM(inputs.length),
            getM(inputs.width),
            getCm(inputs.overhang || 0),
            inputs.slopePercentage,
            getCm(inputs.spacing),
            unitSystem
          );
        }
        break;
      case CalculatorType.PAINT:
        if (inputs.length && inputs.height && inputs.coats && inputs.coverage) {
          res = calculatePaint(
            getM(inputs.length),
            getM(inputs.height),
            inputs.coats,
            inputs.coverage,
            unitSystem
          );
        }
        break;
    }
    setResult(res);
    
    if (res) {
      saveToHistory(res, inputs);
    }
  };

  const fetchAdvice = async () => {
    if (!result) return;
    setLoadingAI(true);
    const advice = await getConstructionAdvice(activeTab, inputs, result);
    setAiAdvice(advice);
    setLoadingAI(false);
  };

  const U_LEN = unitSystem === UnitSystem.METRIC ? "(m)" : "(ft)";
  const U_DIM = unitSystem === UnitSystem.METRIC ? "(cm)" : "(in)";
  const U_COV = unitSystem === UnitSystem.METRIC ? "(m²/gal)" : "(ft²/gal)";

  const renderInputs = () => {
    switch (activeTab) {
      case CalculatorType.CONCRETE:
        const ratios = [
          { val: "1:2:2", label: "1:2:2 (3500 PSI)", desc: "Alta Resistencia (Columnas)" },
          { val: "1:2:3", label: "1:2:3 (3000 PSI)", desc: "Estándar (Vigas/Losas)" },
          { val: "1:2:4", label: "1:2:4 (2500 PSI)", desc: "Media (Pisos/Aceras)" },
          { val: "1:3:6", label: "1:3:6 (1500 PSI)", desc: "Baja (Cimientos/Solados)" },
        ];
        return (
          <div className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input label={`Largo ${U_LEN}`} name="length" value={inputs.length} onChange={handleInputChange} icon={<Ruler className="w-4 h-4" />} />
                <Input label={`Ancho ${U_LEN}`} name="width" value={inputs.width} onChange={handleInputChange} icon={<Ruler className="w-4 h-4" />} />
                <Input label={`Espesor ${U_LEN}`} name="height" value={inputs.height} onChange={handleInputChange} icon={<Ruler className="w-4 h-4" />} />
             </div>
             
             <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h4 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4"/> 
                  Dosificación de Mezcla (Cemento : Arena : Grava)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ratios.map((r) => (
                    <button
                      key={r.val}
                      onClick={() => handleRatioChange(r.val)}
                      className={`flex flex-col items-start p-3 rounded-lg border transition-all ${
                        inputs.ratio === r.val 
                        ? 'bg-construction-500/10 border-construction-500 ring-1 ring-construction-500/50' 
                        : 'bg-slate-900 border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      <span className={`text-sm font-bold ${inputs.ratio === r.val ? 'text-construction-500' : 'text-slate-300'}`}>
                        {r.label}
                      </span>
                      <span className="text-xs text-slate-500">{r.desc}</span>
                    </button>
                  ))}
                </div>
             </div>
          </div>
        );
      case CalculatorType.BRICK_WALL:
        const brickPresets = unitSystem === UnitSystem.METRIC ? [
          { name: "Ladrillo Común", l: 24, h: 6, w: 12, desc: "24x6x12 (Macizo)" },
          { name: "King Kong 18", l: 24, h: 9, w: 13, desc: "24x9x13 (Estructural)" },
          { name: "Pandereta", l: 23, h: 12, w: 10, desc: "23x12x10 (Tabique)" },
          { name: "Bloque 15", l: 39, h: 19, w: 14, desc: "39x19x14 (Concreto)" },
        ] : [
          { name: "US Standard", l: 8, h: 2.25, w: 3.625, desc: "8 x 2.25 x 3.625 in" },
          { name: "US Modular", l: 7.625, h: 2.25, w: 3.625, desc: "7.6 x 2.25 x 3.6 in" },
          { name: "Concrete Block", l: 16, h: 8, w: 8, desc: "16 x 8 x 8 in" },
        ];

        const handleBrickPreset = (p: {l: number, h: number, w: number}) => {
          setInputs(prev => ({ ...prev, brickL: p.l, brickH: p.h, brickW: p.w }));
          setResult(null);
          setAiAdvice(null);
        };

        return (
          <div className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label={`Largo Muro ${U_LEN}`} name="length" value={inputs.length} onChange={handleInputChange} />
                <Input label={`Alto Muro ${U_LEN}`} name="height" value={inputs.height} onChange={handleInputChange} />
             </div>
             <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <h4 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                  <Box className="w-4 h-4"/> 
                  Tipos Comunes
                </h4>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {brickPresets.map((p) => (
                    <button
                      key={p.name}
                      onClick={() => handleBrickPreset(p)}
                      className="flex flex-col items-start p-2 rounded-lg border bg-slate-900 border-slate-700 hover:bg-slate-800 hover:border-construction-500 hover:text-construction-500 transition-all group"
                    >
                      <span className="text-sm font-bold text-slate-300 group-hover:text-construction-500">{p.name}</span>
                      <span className="text-xs text-slate-500">{p.desc}</span>
                    </button>
                  ))}
                </div>

                <h4 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2"><Info className="w-4 h-4"/> Detalles Personalizados {U_DIM}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Input label="Largo" name="brickL" value={inputs.brickL} onChange={handleInputChange} />
                  <Input label="Alto" name="brickH" value={inputs.brickH} onChange={handleInputChange} />
                  <Input label="Ancho" name="brickW" value={inputs.brickW} onChange={handleInputChange} />
                  <Input label="Junta" name="joint" value={inputs.joint} onChange={handleInputChange} />
                </div>
             </div>
          </div>
        );
      case CalculatorType.FLOOR_TILES:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label={`Largo Habitación ${U_LEN}`} name="length" value={inputs.length} onChange={handleInputChange} />
              <Input label={`Ancho Habitación ${U_LEN}`} name="width" value={inputs.width} onChange={handleInputChange} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label={`Largo Baldosa ${U_DIM}`} name="tileL" value={inputs.tileL} onChange={handleInputChange} />
              <Input label={`Ancho Baldosa ${U_DIM}`} name="tileW" value={inputs.tileW} onChange={handleInputChange} />
            </div>
          </div>
        );
      case CalculatorType.PLASTER:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label={`Largo Muro ${U_LEN}`} name="length" value={inputs.length} onChange={handleInputChange} />
              <Input label={`Alto Muro ${U_LEN}`} name="height" value={inputs.height} onChange={handleInputChange} />
            </div>
            <Input label={`Espesor Capa ${U_DIM}`} name="thickness" value={inputs.thickness} onChange={handleInputChange} />
          </div>
        );
      case CalculatorType.ROOF:
        return (
          <div className="space-y-4">
             <div className="bg-slate-800/30 p-4 rounded border border-slate-700 mb-4">
               <p className="text-xs text-slate-400">
                 Cálculo estimado para un techo a dos aguas (Gable Roof).
               </p>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <Input label={`Largo Edificio (Cumbrera) ${U_LEN}`} name="length" value={inputs.length} onChange={handleInputChange} />
               <Input label={`Ancho Edificio (Luz) ${U_LEN}`} name="width" value={inputs.width} onChange={handleInputChange} />
             </div>
             <div className="grid grid-cols-3 gap-4">
               <Input label={`Alero/Voladizo ${U_DIM}`} name="overhang" value={inputs.overhang} onChange={handleInputChange} />
               <Input label="Pendiente (%)" name="slopePercentage" value={inputs.slopePercentage} onChange={handleInputChange} />
               <Input label={`Espacio Vigas ${U_DIM}`} name="spacing" value={inputs.spacing} onChange={handleInputChange} />
             </div>
          </div>
        );
      case CalculatorType.PAINT:
        const coveragePresets = unitSystem === UnitSystem.METRIC ? [
          { val: 25, label: "25 m² (Estándar)", desc: "Pared nueva / Rugosa" },
          { val: 35, label: "35 m² (Alta Calidad)", desc: "Repinte / Lisa" },
          { val: 45, label: "45 m² (Premium)", desc: "Superficie sellada" },
        ] : [
          { val: 250, label: "250 ft² (Standard)", desc: "Rough / New Wall" },
          { val: 350, label: "350 ft² (Quality)", desc: "Repaint / Smooth" },
          { val: 450, label: "450 ft² (Premium)", desc: "Sealed surface" },
        ];

        return (
          <div className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label={`Largo Muro ${U_LEN}`} name="length" value={inputs.length} onChange={handleInputChange} />
                <Input label={`Alto Muro ${U_LEN}`} name="height" value={inputs.height} onChange={handleInputChange} />
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <Input label="Manos (Capas)" name="coats" value={inputs.coats} onChange={handleInputChange} />
               <Input label={`Rendimiento ${U_COV}`} name="coverage" value={inputs.coverage} onChange={handleInputChange} />
             </div>

             <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h4 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                  <PaintBucket className="w-4 h-4"/> 
                  Rendimientos Típicos (por Galón)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {coveragePresets.map((p) => (
                    <button
                      key={p.val}
                      onClick={() => {
                        setInputs(prev => ({ ...prev, coverage: p.val }));
                        setResult(null);
                        setAiAdvice(null);
                      }}
                      className={`flex flex-col items-start p-3 rounded-lg border transition-all ${
                        inputs.coverage === p.val 
                        ? 'bg-construction-500/10 border-construction-500 ring-1 ring-construction-500/50' 
                        : 'bg-slate-900 border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      <span className={`text-sm font-bold ${inputs.coverage === p.val ? 'text-construction-500' : 'text-slate-300'}`}>
                        {p.label}
                      </span>
                      <span className="text-xs text-slate-500">{p.desc}</span>
                    </button>
                  ))}
                </div>
             </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <div className="print:hidden">
        <PriceEditor 
          isOpen={showPriceEditor} 
          onClose={() => setShowPriceEditor(false)} 
          prices={prices} 
          onSave={handleSavePrices}
          unitSystem={unitSystem}
        />
      </div>

      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 pt-10 pb-24 px-6 relative overflow-hidden print:hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=80&w=2000" 
            alt="Construction Background" 
            className="w-full h-full object-cover opacity-20 mix-blend-overlay grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/90 to-slate-900"></div>
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-3 text-slate-100">
                <span className="bg-construction-500 text-slate-900 p-2 rounded-lg shadow-lg shadow-construction-500/20">
                  <Hammer className="w-8 h-8" />
                </span>
                VitrubisPro
              </h1>
              <p className="mt-2 text-slate-400 text-lg max-w-xl">
                Calculadora maestra para materiales de construcción. 
              </p>
            </div>
            
            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowPriceEditor(true)}
                className="bg-slate-800/80 backdrop-blur-sm hover:bg-slate-700 border border-slate-700 text-construction-500 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
              >
                <DollarSign className="w-4 h-4" />
                Lista de Precios
              </button>

              <button 
                onClick={toggleUnitSystem}
                className="bg-slate-800/80 backdrop-blur-sm hover:bg-slate-700 border border-slate-700 text-slate-300 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
              >
                <Settings className="w-4 h-4" />
                {unitSystem === UnitSystem.METRIC ? 'Métrico' : 'Imperial'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-16 relative z-20">
        
        {showWelcome && (
          <div className="print:hidden">
            <WelcomeHero onDismiss={() => setShowWelcome(false)} />
          </div>
        )}

        {/* Tabs Navigation */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-6 p-1 bg-slate-900/95 backdrop-blur-sm rounded-xl shadow-lg border border-slate-800 overflow-x-auto print:hidden">
          <TabButton 
            active={activeTab === CalculatorType.CONCRETE} 
            onClick={() => setActiveTab(CalculatorType.CONCRETE)}
            icon={<Calculator className="w-4 h-4" />}
            label="Concreto"
          />
          <TabButton 
            active={activeTab === CalculatorType.BRICK_WALL} 
            onClick={() => setActiveTab(CalculatorType.BRICK_WALL)}
            icon={<Grid className="w-4 h-4" />}
            label="Muros"
          />
          <TabButton 
            active={activeTab === CalculatorType.FLOOR_TILES} 
            onClick={() => setActiveTab(CalculatorType.FLOOR_TILES)}
            icon={<Grid className="w-4 h-4 rotate-45" />}
            label="Pisos"
          />
          <TabButton 
            active={activeTab === CalculatorType.PLASTER} 
            onClick={() => setActiveTab(CalculatorType.PLASTER)}
            icon={<Layers className="w-4 h-4" />}
            label="Pañete"
          />
          <TabButton 
            active={activeTab === CalculatorType.ROOF} 
            onClick={() => setActiveTab(CalculatorType.ROOF)}
            icon={<Home className="w-4 h-4" />}
            label="Techos"
          />
          <TabButton 
            active={activeTab === CalculatorType.PAINT} 
            onClick={() => setActiveTab(CalculatorType.PAINT)}
            icon={<PaintBucket className="w-4 h-4" />}
            label="Pintura"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-3 space-y-6 print:hidden">
            <div className="bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-800">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-100">Dimensiones e Insumos</h2>
                <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded text-construction-500 border border-slate-700">
                  {activeTab.replace('_', ' ')}
                </span>
              </div>
              
              {renderInputs()}

              <div className="mt-8">
                <button 
                  onClick={calculate}
                  className="w-full bg-construction-500 hover:bg-construction-400 text-slate-900 font-bold py-4 rounded-xl shadow-lg shadow-construction-500/20 transition-all transform hover:scale-[1.01] active:scale-[0.99] flex justify-center items-center gap-2"
                >
                  <Calculator className="w-5 h-5" />
                  Calcular Materiales
                </button>
              </div>
              
              {/* History Panel Integration */}
              <HistoryPanel 
                type={activeTab}
                history={history[activeTab]}
                onRestore={restoreFromHistory}
              />

            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2 w-full">
             {result ? (
               <ResultCard 
                 type={activeTab} 
                 result={result} 
                 onAskAI={fetchAdvice}
                 loadingAI={loadingAI}
                 aiAdvice={aiAdvice}
                 unitSystem={unitSystem}
                 prices={prices}
               />
             ) : (
               <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-slate-900/50 border-2 border-dashed border-slate-800 rounded-2xl p-8 text-center text-slate-500 print:hidden">
                 <Calculator className="w-16 h-16 mb-4 opacity-20 text-slate-400" />
                 <p>Ingresa las dimensiones y presiona "Calcular" para ver el desglose de materiales.</p>
               </div>
             )}
          </div>
        </div>

        {/* Store Carousel Integration */}
        <StoreCarousel />

      </main>

      <footer className="mt-12 text-center text-slate-500 text-sm pb-8 print:hidden">
        <p>© 2025 VitrubisPro. Diseñado por Arq Jorge Luis Rodriguez Lobo. Powered by GoogleAi Studio</p>
      </footer>
    </div>
  );
};

// Subcomponents for cleaner App.tsx

const TabButton: React.FC<{active: boolean, onClick: () => void, icon: React.ReactNode, label: string}> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
      active 
      ? 'bg-construction-500 text-slate-900 shadow-md' 
      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`}
  >
    {icon}
    {label}
  </button>
);

interface InputProps {
  label: string;
  name: string;
  value: number | undefined;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({ label, name, value, onChange, icon }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
    <div className="relative group">
      <input
        type="number"
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder="0"
        className="w-full pl-3 pr-3 py-3 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-construction-500 focus:border-construction-500 outline-none transition-all font-mono text-slate-100 text-lg placeholder-slate-600"
      />
      {icon && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none group-focus-within:text-construction-500">
          {icon}
        </div>
      )}
    </div>
  </div>
);

export default App;
