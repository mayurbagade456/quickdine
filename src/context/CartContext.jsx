import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  // Initialize cart from localStorage
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('quickdine_cart');
      return savedCart ? JSON.parse(savedCart) : {};
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      return {};
    }
  });
  const [currency, setCurrency] = useState('USD');

  // Save cart to localStorage whenever it changes
  React.useEffect(() => {
    try {
      localStorage.setItem('quickdine_cart', JSON.stringify(cart));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [cart]);

  const CURRENCY_RATES = {
    USD: { rate: 1, symbol: '$' },
    AED: { rate: 3.67, symbol: 'AED ' },
    INR: { rate: 83.0, symbol: '₹' }
  };

  const formatPrice = (priceInUSD) => {
    const { rate, symbol } = CURRENCY_RATES[currency];
    return `${symbol}${(priceInUSD * rate).toFixed(2)}`;
  };

  const addToCart = (item) => {
    const id = item.uniqueId || item._id || item.id;
    setCart(prev => ({
      ...prev,
      [id]: {
        ...item,
        id, // Ensure id is set (this might be the uniqueId for customized items)
        productId: item._id || item.id, // Keep reference to original product ID
        quantity: (prev[id]?.quantity || 0) + (item.quantity || 1)
      }
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => {
      const newCount = (prev[id]?.quantity || 0) - 1;
      if (newCount <= 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { 
        ...prev, 
        [id]: { ...prev[id], quantity: newCount }
      };
    });
  };

  const clearCart = () => {
    setCart({});
    try {
      localStorage.removeItem('quickdine_cart');
    } catch (error) {
      console.error('Error clearing cart from localStorage:', error);
    }
  };

  const getItemCount = (id) => cart[id]?.quantity || 0;

  const totalAmount = Object.values(cart).reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);

  const totalItems = Object.values(cart).reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  const cartItems = Object.values(cart);

  return (
    <CartContext.Provider value={{
      cart,
      cartItems,
      addToCart,
      removeFromCart,
      clearCart,
      getItemCount,
      totalAmount,
      totalItems,
      currency,
      setCurrency,
      formatPrice
    }}>
      {children}
    </CartContext.Provider>
  );
};
