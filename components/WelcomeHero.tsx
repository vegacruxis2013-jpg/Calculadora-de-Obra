import React from 'react';
import { Brain, Calculator, DollarSign, MapPin, X } from 'lucide-react';

interface WelcomeHeroProps {
  onDismiss: () => void;
}

const WelcomeHero: React.FC<WelcomeHeroProps> = ({ onDismiss }) => {
  return (
    <div className="relative bg-gradient-to-br from-slate-900 to-slate-850 rounded-2xl p-6 mb-8 border border-slate-800 shadow-2xl animate-fade-in-down overflow-hidden">
      {/* Decorative Background Element */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-construction-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <button 
        onClick={onDismiss}
        className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors p-1 hover:bg-slate-800 rounded-full"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="relative z-10">
        <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
          Bienvenido a <span className="text-construction-500">VitrubisPro</span>
        </h2>
        <p className="text-slate-400 max-w-2xl text-sm leading-relaxed mb-6">
          Tu asistente integral para la gestión de obras civiles. Calcula materiales con precisión, 
          optimiza costos y recibe asesoramiento técnico en tiempo real.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <FeatureItem 
            icon={<Calculator className="w-5 h-5 text-blue-400" />}
            title="Cálculos Exactos"
            desc="Concreto, Muros, Pisos y Pañete."
          />
          <FeatureItem 
            icon={<Brain className="w-5 h-5 text-purple-400" />}
            title="Asistente IA"
            desc="Consejos técnicos y alertas de seguridad."
          />
          <FeatureItem 
            icon={<DollarSign className="w-5 h-5 text-green-400" />}
            title="Control de Costos"
            desc="Gestiona precios y estima presupuestos."
          />
          <FeatureItem 
            icon={<MapPin className="w-5 h-5 text-red-400" />}
            title="Proveedores"
            desc="Encuentra ferreterías cercanas a ti."
          />
        </div>
      </div>
    </div>
  );
};

const FeatureItem = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl flex flex-col gap-2 hover:border-slate-700 transition-colors">
    <div className="flex items-center gap-2">
      <div className="p-1.5 bg-slate-900 rounded-lg">
        {icon}
      </div>
      <span className="font-bold text-slate-200 text-sm">{title}</span>
    </div>
    <p className="text-xs text-slate-500 leading-tight">
      {desc}
    </p>
  </div>
);

export default WelcomeHero;