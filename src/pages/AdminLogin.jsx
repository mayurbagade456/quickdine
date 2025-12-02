import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
    const [securityKey, setSecurityKey] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        // In a real app, you might validate the key against the backend here or during the actual login.
        // For now, we'll assume the user is already logged in as a user or needs to log in.
        // But the requirement says "use the next page for admin to enter security key".
        // This implies they might already be logged in or this IS the login.
        // Let's assume this is a gatekeeper for the /admin routes.
        
        // Simple client-side check for demo purposes, or we can send it to backend.
        // The user said "security key".
        if (securityKey === '1234') { // Replace with env var or backend check
             // Store admin access in session/local storage or context
             localStorage.setItem('adminAuth', 'true');
             navigate('/admin/dashboard');
        } else {
            setError('Invalid Security Key');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
            <div className="max-w-md w-full space-y-8 bg-gray-800 p-10 rounded-xl shadow-2xl border border-gray-700">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
                        Admin Access
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-400">
                        Enter the security key to continue
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div>
                            <label htmlFor="security-key" className="sr-only">Security Key</label>
                            <input
                                id="security-key"
                                name="securityKey"
                                type="password"
                                required
                                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-gray-700 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                placeholder="Security Key"
                                value={securityKey}
                                onChange={(e) => setSecurityKey(e.target.value)}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-red-500 text-sm text-center">
                            {error}
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 ease-in-out transform hover:scale-105"
                        >
                            Access Dashboard
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
