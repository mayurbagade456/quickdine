import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import { API_URL } from '../config';

const BENTO_CLASSES = [
    'md:col-span-2 md:row-span-2', // Large
    'md:col-span-1 md:row-span-1', // Small
    'md:col-span-1 md:row-span-2', // Tall
    'md:col-span-1 md:row-span-1', // Small
    'md:col-span-1 md:row-span-1', // Small
    'md:col-span-2 md:row-span-1', // Wide
];

function Menu() {
  const navigate = useNavigate();
  const { addToCart, removeFromCart, getItemCount, totalAmount, totalItems, formatPrice } = useCart();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
        try {
            const res = await fetch(`${API_URL}/menu`);
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            const data = await res.json();
            console.log('📦 Fetched menu data:', data);
            // Ensure data is an array
            if (Array.isArray(data)) {
                setMenuItems(data);
            } else if (data && data.message) {
                console.error('Error from API:', data.message);
                setMenuItems([]);
            } else {
                console.error('Unexpected data format:', data);
                setMenuItems([]);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching menu:', error);
            setMenuItems([]); // Ensure it's an array even on error
            setLoading(false);
        }
    };
    fetchMenu();
  }, []);

  const handleCheckout = () => {
    navigate('/checkout');
  };

  const handleItemClick = (id) => {
      navigate(`/menu/${id}`);
  };

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading Menu...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans selection:bg-orange-500 selection:text-white overflow-x-hidden">
      <Navbar />

      {/* Main Content */}
      <main className="pt-28 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl -z-10 animate-pulse"></div>
            <h2 className="text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-red-600 animate-fade-in-down">
                Culinary Masterpieces
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto animate-fade-in-up">
                Explore our curated menu of exquisite dishes, crafted for the ultimate dining experience.
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[200px]">
          {menuItems.map((item, index) => {
            const bentoClass = BENTO_CLASSES[index % BENTO_CLASSES.length];
            return (
            <div 
                key={item._id || item.id} 
                className={`group relative bg-gray-800 rounded-3xl overflow-hidden border border-gray-700 hover:border-orange-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/20 cursor-pointer ${bentoClass}`}
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => handleItemClick(item._id || item.id)}
            >
              {/* Background Image with Zoom Effect */}
              <div className="absolute inset-0 overflow-hidden">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-in-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent opacity-90 group-hover:opacity-80 transition-opacity duration-500"></div>
              </div>

              {/* Top Right +/- Controls Overlay */}
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button 
                    onClick={(e) => { e.stopPropagation(); addToCart(item); }}
                    className="w-8 h-8 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-all"
                  >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                  </button>
                  {getItemCount(item._id || item.id) > 0 && (
                    <>
                        <span className="w-8 h-8 bg-black/50 backdrop-blur text-white rounded-full flex items-center justify-center font-bold text-sm border border-white/20">
                            {getItemCount(item._id || item.id)}
                        </span>
                        <button 
                            onClick={(e) => { e.stopPropagation(); removeFromCart(item._id || item.id); }}
                            className="w-8 h-8 bg-gray-700 hover:bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-all"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </>
                  )}
              </div>
              
              {/* Content Overlay */}
              <div className="absolute inset-0 p-6 flex flex-col justify-end pointer-events-none">
                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <div className="flex justify-between items-end mb-2">
                        <div>
                            <span className="inline-block px-2 py-1 mb-2 bg-orange-500/80 backdrop-blur-md text-white text-[10px] font-bold rounded uppercase tracking-wider">
                                {item.category}
                            </span>
                            <h3 className="text-2xl font-bold text-white mb-1 leading-tight">
                                {item.name}
                            </h3>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg border border-white/20">
                            <span className="text-xl font-bold text-orange-400">
                                {formatPrice(item.price)}
                            </span>
                        </div>
                    </div>
                    
                    <p className="text-gray-300 text-sm mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 line-clamp-2">
                        {item.description}
                    </p>
                </div>
              </div>
            </div>
          );
          })}
        </div>
      </main>

      {/* Checkout Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-4">
            <div className="bg-gray-800/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-4 shadow-2xl shadow-black/50 flex items-center justify-between animate-bounce-subtle ring-1 ring-white/10">
              <div className="flex flex-col">
                <span className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Total ({totalItems} items)</span>
                <span className="text-2xl font-bold text-white">{formatPrice(totalAmount)}</span>
              </div>
              <button 
                onClick={handleCheckout}
                className="group bg-white text-gray-900 px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-white/20 transform hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2"
              >
                <span>Checkout</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>
            </div>
        </div>
      )}
      
      <style>{`
        @keyframes fade-in-down {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce-subtle {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
        }
        .animate-fade-in-down { animation: fade-in-down 0.8s ease-out forwards; }
        .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; }
        .animate-bounce-subtle { animation: bounce-subtle 3s infinite ease-in-out; }
      `}</style>
    </div>
  );
}

export default Menu;
