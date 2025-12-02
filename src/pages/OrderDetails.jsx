import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/${id}`, {
          headers: user ? { Authorization: `Bearer ${user.token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          setOrder(data);
        } else {
          setError('Failed to fetch order');
        }
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchOrder();
  }, [id, user]);

  const markDelivered = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ status: 'Delivered' }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrder(updated);
      } else {
        console.error('Failed to update status');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-900 text-white pt-28">Loading...</div>;
  if (error) return <div className="min-h-screen bg-gray-900 text-white pt-28 text-red-500">{error}</div>;
  if (!order) return <div className="min-h-screen bg-gray-900 text-white pt-28">Order not found</div>;

  // Check if user owns this order (for non-admins)
  const isOrderOwner = user?.id === order.user;
  const isAdmin = user?.role === 'adminrole' || user?.isAdmin;

  if (!isAdmin && !isOrderOwner) {
    return (
      <div className="min-h-screen bg-gray-900 text-white pt-28">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold text-red-400 mb-4">Access Denied</h3>
          <p className="text-gray-400 mb-6">You don't have permission to view this order.</p>
          <button
            onClick={() => navigate('/orders')}
            className="px-6 py-2 bg-orange-500 rounded-lg font-bold hover:bg-orange-600"
          >
            Go to My Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <Navbar />
      <main className="pt-28 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gray-800 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xl font-bold">Order #{order._id}</h3>
              <p className="text-gray-400">{order.customerDetails?.email}</p>
            </div>
            <div>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${order.status === 'Paid' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>
                {order.status}
              </span>
            </div>
          </div>

          <div className="space-y-3 mb-4">
            {order.items.map((it, idx) => (
              <div key={idx} className="flex justify-between items-center bg-gray-900/50 p-3 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-sm font-bold">
                    {it.quantity}x
                  </div>
                  <div>
                    <div className="font-semibold">{it.name}</div>
                    <div className="text-sm text-gray-400">${it.price.toFixed(2)} each</div>
                  </div>
                </div>
                <div className="font-bold">${(it.price * it.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-6">
            <div>
              <p className="text-gray-400">Total</p>
              <p className="text-2xl font-bold">${order.totalAmount.toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigate(isAdmin ? '/admin' : '/orders')} 
                className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition"
              >
                Back
              </button>
              {isAdmin && order.status !== 'Delivered' && (
                <button 
                  onClick={markDelivered} 
                  className="px-4 py-2 bg-green-600 rounded-lg font-bold hover:bg-green-500 transition"
                >
                  Mark Delivered
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrderDetails;
