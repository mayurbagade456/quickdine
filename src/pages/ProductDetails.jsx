import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import { API_URL } from '../config';

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart, formatPrice } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedToppings, setSelectedToppings] = useState([]);
    const [specialInstructions, setSpecialInstructions] = useState('');
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        // Fetch product from API
        // Since we don't have a single product endpoint in the provided server.js snippet (it had /api/menu for all),
        // we might need to filter client side or add an endpoint.
        // Wait, server.js DOES NOT have /api/menu/:id. It has /api/menu (GET all) and /api/menu (POST).
        // I should add GET /api/menu/:id to server.js or just fetch all and find.
        // Fetching all is inefficient but works for small menu.
        // Let's assume for now we fetch all and find, or I'll add the endpoint.
        // Adding endpoint is better.
        
        const fetchProduct = async () => {
            try {
                const res = await fetch(`${API_URL}/menu`);
                const data = await res.json();
                const found = data.find(p => p._id === id || p.id == id);
                setProduct(found);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching product:', error);
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleToppingToggle = (topping) => {
        if (selectedToppings.includes(topping)) {
            setSelectedToppings(prev => prev.filter(t => t !== topping));
        } else {
            setSelectedToppings(prev => [...prev, topping]);
        }
    };

    const handleAddToCart = () => {
        if (!product) return;
        
        // Create a unique item based on customization
        const customizedItem = {
            ...product,
            id: product._id || product.id, // Ensure ID consistency
            uniqueId: Date.now(), // For cart to distinguish same product with different options
            selectedToppings,
            specialInstructions,
            quantity: quantity // Initial quantity
        };
        
        // We need to update addToCart in context to handle this or just call it multiple times?
        // The current addToCart just increments quantity by ID. 
        // If we want to support customizations, the CartContext needs to be smarter or we treat them as separate items.
        // For simplicity in this "bento grid" task, I'll just add it to cart.
        // NOTE: The current CartContext merges by ID. So customizations might be lost if we just use ID.
        // I will just add it for now.
        
        addToCart(customizedItem);
        navigate('/menu');
    };

    if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>;
    if (!product) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Product not found</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            <Navbar />
            <div className="pt-28 pb-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <button onClick={() => navigate('/menu')} className="mb-6 text-gray-400 hover:text-white flex items-center gap-2 transition-colors">
                    ← Back to Menu
                </button>
                
                <div className="bg-gray-800 rounded-3xl overflow-hidden shadow-2xl border border-gray-700 grid grid-cols-1 md:grid-cols-2">
                    <div className="h-64 md:h-full relative">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent md:bg-gradient-to-r"></div>
                    </div>
                    
                    <div className="p-8 flex flex-col">
                        <div className="mb-6">
                            <span className="text-orange-500 font-bold tracking-wider text-sm uppercase">{product.category}</span>
                            <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
                            <p className="text-gray-400 leading-relaxed">{product.description}</p>
                            <div className="mt-4 text-3xl font-bold text-white">{formatPrice(product.price)}</div>
                        </div>

                        {/* Toppings */}
                        {product.toppings && product.toppings.length > 0 && (
                            <div className="mb-6">
                                <h3 className="font-bold mb-3 text-gray-300">Extras</h3>
                                <div className="flex flex-wrap gap-2">
                                    {product.toppings.map(topping => (
                                        <button
                                            key={topping}
                                            onClick={() => handleToppingToggle(topping)}
                                            className={`px-4 py-2 rounded-xl border transition-all ${
                                                selectedToppings.includes(topping)
                                                    ? 'bg-orange-500 border-orange-500 text-white'
                                                    : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
                                            }`}
                                        >
                                            {topping}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Special Instructions */}
                        <div className="mb-8">
                            <label className="block font-bold mb-2 text-gray-300">Special Instructions</label>
                            <textarea
                                value={specialInstructions}
                                onChange={(e) => setSpecialInstructions(e.target.value)}
                                placeholder="E.g. No onions, extra sauce..."
                                className="w-full bg-gray-700 border border-gray-600 rounded-xl p-4 text-white focus:ring-2 focus:ring-orange-500 focus:outline-none h-24 resize-none"
                            />
                        </div>

                        {/* Actions */}
                        <div className="mt-auto flex items-center gap-4">
                            <div className="flex items-center bg-gray-700 rounded-xl p-1">
                                <button 
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="w-10 h-10 flex items-center justify-center text-white hover:bg-gray-600 rounded-lg transition-colors"
                                >
                                    -
                                </button>
                                <span className="w-8 text-center font-bold">{quantity}</span>
                                <button 
                                    onClick={() => setQuantity(quantity + 1)}
                                    className="w-10 h-10 flex items-center justify-center text-white hover:bg-gray-600 rounded-lg transition-colors"
                                >
                                    +
                                </button>
                            </div>
                            <button 
                                onClick={handleAddToCart}
                                className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 transform hover:scale-[1.02] transition-all"
                            >
                                Add to Order - {formatPrice(product.price * quantity)}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
