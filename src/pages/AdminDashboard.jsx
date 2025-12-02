import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('pending');
  const { user } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/orders', {
          headers: user ? { Authorization: `Bearer ${user.token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        } else {
          console.error('Failed to fetch orders');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchOrders();
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <Navbar />
      <main className="pt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-4 gap-6">
        <aside className="col-span-1 bg-gray-800 rounded-2xl p-6 border border-gray-700 h-fit sticky top-28">
          <h3 className="font-bold mb-6 text-xl text-white border-b border-gray-700 pb-4">Admin Panel</h3>
          <nav className="flex flex-col gap-3">
            <button onClick={() => setView('pending')} className={`text-left px-4 py-3 rounded-xl transition-all ${view === 'pending' ? 'bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-400 border border-orange-500/30' : 'hover:bg-gray-700 text-gray-400'}`}>
                Orders Pending
            </button>
            <button onClick={() => setView('all')} className={`text-left px-4 py-3 rounded-xl transition-all ${view === 'all' ? 'bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-400 border border-orange-500/30' : 'hover:bg-gray-700 text-gray-400'}`}>
                All Orders
            </button>
            <Link to="/admin/products" className="text-left px-4 py-3 rounded-xl hover:bg-gray-700 text-gray-400 transition-all flex items-center justify-between group">
                <span>Manage Products</span>
                <span className="text-gray-600 group-hover:text-white transition-colors">→</span>
            </Link>
          </nav>
        </aside>

        <section className="col-span-3">
          <h2 className="text-3xl font-bold mb-6">Admin Dashboard</h2>

          {loading ? (
            <div>Loading orders...</div>
          ) : (
            <div className="space-y-4">
              {orders
                .filter(o => view === 'all' ? true : (o.status || '').toLowerCase() !== 'delivered')
                .map((order) => (
                <div key={order._id} className="bg-gray-800 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400">Order #{order._id}</p>
                    <p className="font-bold">{order.customerDetails?.email || 'No email'}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${order.status === 'Paid' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>
                      {order.status}
                    </span>
                    <Link to={`/admin/orders/${order._id}`} className="px-4 py-2 bg-orange-500 rounded-lg font-semibold">Details</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
