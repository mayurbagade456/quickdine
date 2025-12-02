import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { config } from '../config';

function Success() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { cartItems, clearCart } = useCart();
  const { user } = useAuth();
  const [paymentDetails, setPaymentDetails] = useState(null);
  const orderProcessed = useRef(false); // Use ref instead of state to prevent re-renders

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    
    // Prevent duplicate processing using ref (survives React Strict Mode)
    if (!sessionId || orderProcessed.current) {
      console.log('⏭️ Skipping order creation - sessionId:', sessionId, 'orderProcessed:', orderProcessed.current);
      return;
    }

    // Mark as processing immediately
    orderProcessed.current = true;

    console.log('🔄 Processing session:', sessionId);
    console.log('🛒 Cart items available:', cartItems);
    console.log('👤 User:', user);
    
    // Verify payment with backend
    fetch(`${config.apiUrl}/verify-payment/${sessionId}`)
      .then(res => res.json())
      .then(async (data) => {
        console.log('✅ Payment verified:', data);
        setPaymentDetails(data);
       
        // Create order with cart items and customer email
        const customerEmail = (user && user.email) ? user.email : data.customerEmail;
        
        console.log('📧 Customer email:', customerEmail);
        console.log('📦 Cart items count:', cartItems?.length);
        
        if (customerEmail && cartItems && cartItems.length > 0) {
          try {
            // Fetch menu items to get proper MongoDB IDs
            const menuRes = await fetch(`${config.apiUrl}/menu`);
            const menuItems = await menuRes.json();
            
            console.log('📦 Menu items fetched:', menuItems.length);

            const orderData = {
              items: cartItems.map(item => {
                // Find matching menu item by name or _id to get the MongoDB ID
                const menuItem = menuItems.find(m => 
                  m.name === item.name || m._id === (item._id || item.productId || item.id)
                );
                const productId = menuItem ? menuItem._id : (item._id || item.productId || item.id);
                
                console.log(`🔍 Mapping "${item.name}" -> product ID: ${productId}`);
                
                return {
                  name: item.name,
                  quantity: item.quantity,
                  price: item.price,
                  product: productId
                };
              }),
              totalAmount: data.amountTotal,
              paymentMethod: 'stripe',
              customerDetails: {
                email: customerEmail,
                address: 'Stripe customer'
              }
            };

            console.log('📤 Sending order data to backend:', JSON.stringify(orderData, null, 2));

            // Create order (include auth header when user is logged in)
            const headers = { 'Content-Type': 'application/json' };
            if (user && user.token) {
              headers.Authorization = `Bearer ${user.token}`;
              console.log('🔑 Including auth token for user:', user.email);
            } else {
              console.log('⚠️ No auth token - order will be created without user association');
            }

            const orderRes = await fetch(`${config.apiUrl}/orders`, {
              method: 'POST',
              headers,
              body: JSON.stringify(orderData)
            });

            console.log('📥 Order API response status:', orderRes.status);
            const orderResData = await orderRes.json();
            
            if (orderRes.ok) {
              console.log('✅ Order created successfully:', orderResData);
              clearCart();
              console.log('🗑️ Cart cleared');
            } else {
              console.error('❌ Order creation failed:', orderResData);
              alert(`Failed to create order: ${orderResData.message || 'Unknown error'}`);
              // Still clear cart even if order creation failed to avoid confusion
              clearCart();
            }
          } catch (err) {
            console.error('❌ Error creating order:', err);
            alert(`Error creating order: ${err.message}`);
            // Still clear cart to avoid repeated failed attempts
            clearCart();
          }
        } else {
          console.warn('⚠️ Cannot create order - missing data:', {
            customerEmail,
            cartItemsCount: cartItems?.length
          });
          if (!customerEmail) alert('Customer email is missing');
          if (!cartItems || cartItems.length === 0) {
            alert('Cart is empty. Your order may have already been processed.');
          }
          clearCart();
        }
      })
      .catch(err => {
        console.error('❌ Error verifying payment:', err);
        alert(`Error verifying payment: ${err.message}`);
      });
  }, [searchParams.get('session_id')]); // Only depend on session_id

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="bg-gray-800/50 rounded-3xl border border-gray-700 p-8">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="text-3xl font-bold mb-3">Payment Successful!</h1>
          <p className="text-gray-400 mb-6">
            Thank you for your order. We've received your payment and your order is being prepared.
          </p>

          {paymentDetails && (
            <div className="bg-gray-900/50 rounded-2xl p-4 mb-6 text-left">
              <div className="flex justify-between mb-2">
                <span className="text-gray-400">Amount Paid:</span>
                <span className="font-bold text-green-400">${paymentDetails.amountTotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-400">Status:</span>
                <span className="font-bold text-green-400 capitalize">{paymentDetails.status}</span>
              </div>
              {paymentDetails.customerEmail && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Email:</span>
                  <span className="font-bold">{paymentDetails.customerEmail}</span>
                </div>
              )}
            </div>
          )}

          <p className="text-sm text-gray-500 mb-6">
            A confirmation email has been sent to your inbox.
          </p>

          <div className="space-y-3">
            {user && (
              <button
                onClick={() => navigate('/orders')}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white px-8 py-3 rounded-xl font-bold transform hover:scale-105 transition-all duration-200"
              >
                View My Orders
              </button>
            )}
            <button
              onClick={() => navigate('/')}
              className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-orange-500/30 transform hover:scale-105 transition-all duration-200"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Success;
