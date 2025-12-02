import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user');
    const [adminCode, setAdminCode] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            // If Admin, verify code first (client-side simple check or backend)
            if (role === 'admin' && adminCode !== '1234') {
                throw new Error('Invalid Security Key');
            }

            const result = await login(email, password, role === 'admin' ? 'adminrole' : 'userrole', adminCode);
            
            if (result.success) {
                if (role === 'admin') {
                    // Set admin auth flag for the protected route wrapper
                    localStorage.setItem('adminAuth', 'true');
                    navigate('/admin/dashboard');
                } else {
                    navigate('/menu');
                }
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-900">
            {/* Left Side - Image & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-600/30 to-black/60 z-10" />
                <img 
                    src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop" 
                    alt="Restaurant Ambiance" 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-10000 hover:scale-110"
                />
                <div className="relative z-20 flex flex-col justify-center items-center h-full text-white px-12 text-center">
                    <h1 className="text-6xl font-bold mb-6 tracking-tight animate-fade-in-down">
                        Quick<span className="text-orange-500">Dine</span>
                    </h1>
                    <p className="text-xl font-light text-gray-200 max-w-md animate-fade-in-up">
                        Experience the art of dining with our seamless ordering platform. Taste the difference.
                    </p>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-900">
                <div className="max-w-md w-full space-y-8 bg-gray-800 p-10 rounded-2xl shadow-2xl border border-gray-700 transform transition-all hover:shadow-orange-500/10">
                    <div>
                        <h2 className="mt-2 text-center text-3xl font-extrabold text-white">
                            Welcome Back
                        </h2>
                        <p className="mt-2 text-center text-sm text-gray-400">
                            Please sign in to your account
                        </p>
                    </div>

                    {/* Role Toggle */}
                    <div className="flex justify-center mb-6">
                        <div className="bg-gray-700/50 p-1 rounded-xl inline-flex relative">
                            <div className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] bg-orange-500 rounded-lg transition-all duration-300 transform ${role === 'admin' ? 'translate-x-[100%]' : 'translate-x-0'}`}></div>
                            <button 
                                onClick={() => setRole('user')}
                                className={`relative z-10 px-6 py-2 text-sm font-bold rounded-lg transition-colors ${role === 'user' ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                            >
                                User
                            </button>
                            <button 
                                onClick={() => setRole('admin')}
                                className={`relative z-10 px-6 py-2 text-sm font-bold rounded-lg transition-colors ${role === 'admin' ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                            >
                                Admin
                            </button>
                        </div>
                    </div>
                    
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm rounded-lg p-3 text-center animate-pulse">
                                {error}
                            </div>
                        )}
                        
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="email-address" className="block text-sm font-medium text-gray-400 mb-1">
                                    Email address
                                </label>
                                <input
                                    id="email-address"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="appearance-none relative block w-full px-4 py-3 border border-gray-600 placeholder-gray-500 text-white bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-400 mb-1">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className="appearance-none relative block w-full px-4 py-3 border border-gray-600 placeholder-gray-500 text-white bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>

                            {/* Admin Security Key Input with Animation */}
                            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${role === 'admin' ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
                                <div>
                                    <label htmlFor="admin-code" className="block text-sm font-medium text-orange-400 mb-1">
                                        Security Key
                                    </label>
                                    <input
                                        id="admin-code"
                                        name="adminCode"
                                        type="password"
                                        className="appearance-none relative block w-full px-4 py-3 border border-orange-500/50 placeholder-gray-500 text-white bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-colors sm:text-sm"
                                        placeholder="Enter 4-digit security key"
                                        value={adminCode}
                                        onChange={(e) => setAdminCode(e.target.value)}
                                        maxLength={4}
                                        required={role === 'admin'}
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-gradient-to-r from-orange-500 to-pink-600 hover:from-orange-600 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-200 transform hover:scale-[1.02] shadow-lg ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                {isLoading ? (
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (role === 'admin' ? 'Access Dashboard' : 'Sign in')}
                            </button>
                        </div>

                        <div className="flex items-center justify-center mt-4">
                            <div className="text-sm">
                                <Link to="/register" className="font-medium text-orange-500 hover:text-orange-400 transition-colors">
                                    Create an account
                                </Link>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
