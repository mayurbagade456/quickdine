import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { compressImage } from '../utils/imageCompressor';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const { user } = useAuth();

    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        image: '',
        currency: 'USD',
        toppings: ''
    });
    const [imageLoading, setImageLoading] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch(`${API_URL}/menu`);
            const data = await res.json();
            setProducts(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching products:', error);
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        // Prevent negative prices
        if (name === 'price' && parseFloat(value) < 0) {
            return;
        }
        setNewProduct(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!newProduct.image) {
            alert('Please select an image');
            return;
        }

        try {
            const productData = {
                ...newProduct,
                price: Math.max(0, parseFloat(newProduct.price)),
                toppings: typeof newProduct.toppings === 'string' 
                    ? newProduct.toppings.split(',').map(t => t.trim()).filter(t => t) 
                    : []
            };

            const res = await fetch(`${API_URL}/menu`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productData)
            });

            if (res.ok) {
                const savedProduct = await res.json();
                setProducts([...products, savedProduct]);
                setShowAddModal(false);
                setNewProduct({ name: '', description: '', price: '', category: '', image: '', currency: 'USD', toppings: '' });
            } else {
                const errorData = await res.json();
                alert(`Failed to add product: ${errorData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error adding product:', error);
            alert(`Error: ${error.message}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            <Navbar />
            <div className="pt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-600">
                        Product Management
                    </h1>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all"
                    >
                        + Add New Product
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-10">Loading products...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map(product => (
                            <div key={product._id} className="bg-gray-800 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-700 group">
                                <div className="h-48 overflow-hidden relative">
                                    <img 
                                        src={product.image} 
                                        alt={product.name} 
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-sm font-semibold">
                                        ${product.price}
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-bold mb-2">{product.name}</h3>
                                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{product.description}</p>
                                    <span className="inline-block px-3 py-1 bg-gray-700 rounded-full text-xs text-gray-300 uppercase tracking-wide">
                                        {product.category}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Add Product Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full border border-gray-700 shadow-2xl relative overflow-y-auto">
                            <button 
                                onClick={() => setShowAddModal(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl"
                            >
                                ✕
                            </button>
                            <h2 className="text-2xl font-bold mb-6 text-center">Add New Product</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                                    <input 
                                        type="text" 
                                        name="name" 
                                        value={newProduct.name} 
                                        onChange={handleInputChange}
                                        placeholder="e.g., Margherita Pizza"
                                        required 
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                                    <textarea 
                                        name="description" 
                                        value={newProduct.description} 
                                        onChange={handleInputChange}
                                        placeholder="Describe your dish..."
                                        required 
                                        rows={3}
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:outline-none resize-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Price</label>
                                        <input 
                                            type="number" 
                                            name="price" 
                                            value={newProduct.price} 
                                            onChange={handleInputChange}
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                            required 
                                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Currency</label>
                                        <select 
                                            name="currency" 
                                            value={newProduct.currency || 'USD'} 
                                            onChange={handleInputChange}
                                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                        >
                                            <option value="USD">USD ($)</option>
                                            <option value="AED">AED (د.إ)</option>
                                            <option value="INR">INR (₹)</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Category</label>
                                        <input 
                                            type="text" 
                                            name="category" 
                                            value={newProduct.category} 
                                            onChange={handleInputChange}
                                            placeholder="e.g., Pizza, Burger"
                                            required 
                                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Toppings (comma separated)</label>
                                        <input 
                                            type="text" 
                                            name="toppings" 
                                            value={newProduct.toppings || ''} 
                                            onChange={handleInputChange}
                                            placeholder="Cheese, Olives, Spicy"
                                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Image</label>
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-lg hover:border-orange-500 transition-colors cursor-pointer">
                                        <div className="space-y-1 text-center">
                                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                            <div className="flex text-sm text-gray-400 justify-center">
                                                <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-orange-500 hover:text-orange-400 px-2">
                                                    <span>Upload a file</span>
                                                    <input 
                                                        id="file-upload" 
                                                        name="file-upload" 
                                                        type="file" 
                                                        accept="image/*"
                                                        className="sr-only" 
                                                        onChange={async (e) => {
                                                            const file = e.target.files[0];
                                                            if(file) {
                                                                // Check file size (max 5MB original)
                                                                if(file.size > 5 * 1024 * 1024) {
                                                                    alert('File size should be less than 5MB');
                                                                    return;
                                                                }
                                                                
                                                                setImageLoading(true);
                                                                try {
                                                                    // Compress image to base64
                                                                    const compressedBase64 = await compressImage(file, 800, 0.7, 500);
                                                                    const sizeKB = Math.round((compressedBase64.length * 0.75) / 1024);
                                                                    console.log(`Image compressed to ${sizeKB}KB`);
                                                                    
                                                                    setNewProduct(prev => ({ ...prev, image: compressedBase64 }));
                                                                    setImageLoading(false);
                                                                } catch (error) {
                                                                    alert(error.message || 'Failed to compress image');
                                                                    setImageLoading(false);
                                                                }
                                                            }
                                                        }} 
                                                    />
                                                </label>
                                                <p className="pl-1">or drag and drop</p>
                                            </div>
                                            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                                        </div>
                                    </div>
                                    {imageLoading && (
                                        <div className="mt-2 text-center">
                                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b border-t-2 border-orange-500"></div>
                                            <p className="text-sm text-gray-400 mt-2">Processing image...</p>
                                        </div>
                                    )}
                                    {newProduct.image && !imageLoading && (
                                        <div className="mt-2 relative h-20 w-20 mx-auto rounded-lg overflow-hidden border border-gray-600">
                                            <img src={newProduct.image} alt="Preview" className="h-full w-full object-cover" />
                                        </div>
                                    )}
                                </div>
                                <button 
                                   type="submit" 
                                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg font-bold text-white shadow-lg transform hover:scale-105 transition-all mt-4"
                                >
                                    Add Product
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminProducts;
