import React, { useState, useEffect } from 'react';
import { Store, ChevronLeft, ChevronRight, Star, MapPin, ExternalLink } from 'lucide-react';

const SUGGESTED_STORES = [
  {
    id: 1,
    name: "Ferretería El Maestro",
    image: "https://images.unsplash.com/photo-1581783342308-f792ca438912?auto=format&fit=crop&q=80&w=1000",
    promo: "10% Desc. en Cementos",
    rating: 4.8,
    distance: "1.2 km"
  },
  {
    id: 2,
    name: "Depósito La Viga",
    image: "https://images.unsplash.com/photo-1534237710431-e2fc698436d0?auto=format&fit=crop&q=80&w=1000",
    promo: "Envío Gratis > $500",
    rating: 4.5,
    distance: "2.5 km"
  },
  {
    id: 3,
    name: "Construrama Center",
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=1000",
    promo: "2x1 en Pinturas",
    rating: 4.9,
    distance: "0.8 km"
  },
  {
    id: 4,
    name: "Ferretería Industrial",
    image: "https://images.unsplash.com/photo-1565610241793-3222c3d71796?auto=format&fit=crop&q=80&w=1000",
    promo: "Kit de Herramientas Pro",
    rating: 4.6,
    distance: "3.0 km"
  },
  {
    id: 5,
    name: "Materiales San José",
    image: "https://images.unsplash.com/photo-1518709779341-5d98e294ba3b?auto=format&fit=crop&q=80&w=1000",
    promo: "Ladrillos al Mayor",
    rating: 4.7,
    distance: "1.5 km"
  }
];

const StoreCarousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(1);

  // Responsive items per page
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setItemsPerPage(3);
      } else if (window.innerWidth >= 640) {
        setItemsPerPage(2);
      } else {
        setItemsPerPage(1);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalPages = Math.ceil(SUGGESTED_STORES.length / itemsPerPage);

  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(interval);
  }, [currentIndex, itemsPerPage]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % (SUGGESTED_STORES.length - itemsPerPage + 1));
    // Reset to 0 if we reach the end logic for infinite loop effect simplified:
    if (currentIndex >= SUGGESTED_STORES.length - itemsPerPage) {
        setCurrentIndex(0);
    }
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? SUGGESTED_STORES.length - itemsPerPage : prev - 1));
  };

  return (
    <div className="mt-12 border-t border-slate-800 pt-8 pb-8 print:hidden">
      <div className="flex justify-between items-end mb-6 px-2">
        <div>
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Store className="w-6 h-6 text-construction-500" />
            Proveedores Sugeridos
            </h3>
            <p className="text-sm text-slate-400 mt-1">Encuentra las mejores ofertas cerca de tu obra.</p>
        </div>
        
        <div className="flex gap-2">
            <button onClick={prevSlide} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700">
                <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={nextSlide} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700">
                <ChevronRight className="w-5 h-5" />
            </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl">
        <div 
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * (100 / itemsPerPage)}%)` }}
        >
            {SUGGESTED_STORES.map((store) => (
                <div 
                    key={store.id} 
                    className="flex-shrink-0 px-2"
                    style={{ width: `${100 / itemsPerPage}%` }}
                >
                    <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden group hover:border-construction-500 transition-all duration-300 shadow-lg">
                        <div className="h-40 overflow-hidden relative">
                            <img 
                                src={store.image} 
                                alt={store.name} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute top-2 right-2 bg-construction-500 text-slate-900 text-xs font-bold px-2 py-1 rounded shadow-md">
                                {store.promo}
                            </div>
                        </div>
                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-slate-100 truncate">{store.name}</h4>
                                <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold bg-yellow-400/10 px-1.5 py-0.5 rounded">
                                    <Star className="w-3 h-3 fill-yellow-400" />
                                    {store.rating}
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-4 text-xs text-slate-400 mb-4">
                                <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" /> {store.distance}
                                </span>
                                <span className="text-construction-500 font-medium">Abierto ahora</span>
                            </div>

                            <button className="w-full py-2 bg-slate-800 hover:bg-construction-500 hover:text-slate-900 text-slate-300 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
                                Ver Ofertas <ExternalLink className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default StoreCarousel;