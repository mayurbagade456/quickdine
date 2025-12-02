import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { API_URL } from '../config';

const MyOrders = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch(`${API_URL}/orders/myorders`, {
                    method: 'GET',
                    cache: 'no-store',
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                        'Content-Type': 'application/json'
                    },
                });
                const data = await response.json();
                if (response.ok) {
                    setOrders(data);
                } else {
                    setError(data.message || 'Failed to fetch orders');
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchOrders();
        }
    }, [user]);

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-900 text-white">
                <Navbar />
                <div className="pt-32 text-center">
                    <h2 className="text-2xl font-bold">Please login to view your orders</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            <Navbar />
            <main className="pt-28 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl font-bold mb-8">Orders History</h2>
                
                {loading ? (
                    <div className="text-center py-12">Loading...</div>
                ) : error ? (
                    <div className="text-red-500 text-center py-12">{error}</div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">No orders found</div>
                ) : (
                    <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-700 border-b border-gray-600">
                                        <th className="px-6 py-4 text-left text-sm font-semibold">Order ID</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold">Date</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold">Items</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold">Total</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order._id} className="border-b border-gray-700 hover:bg-gray-700/50 transition">
                                            <td className="px-6 py-4 text-sm text-orange-400 font-semibold">
                                                {order._id.slice(-8)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-300">
                                                {new Date(order.createdAt).toLocaleDateString()} <br />
                                                <span className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleTimeString()}</span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-300">
                                                {order.items.length} item{order.items.length > 1 ? 's' : ''}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-bold">
                                                ${order.totalAmount.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    order.status === 'Delivered' ? 'bg-green-500/20 text-green-400' :
                                                    order.status === 'Paid' ? 'bg-blue-500/20 text-blue-400' : 
                                                    'bg-yellow-500/20 text-yellow-400'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                <Link
                                                    to={`/orders/${order._id}`}
                                                    className="text-orange-400 hover:text-orange-300 font-semibold transition"
                                                >
                                                    View Details →
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MyOrders;
