





import React, { useState } from 'react';
// @ts-ignore
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/Button';
import toast from 'react-hot-toast';
import { STORE_CONFIG } from '../../config';

const AdminLoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        
        const { error } = await login(email, password);

        if (error) {
            let errorMessage = error.message;
            if (error.name === 'TimeoutError' || error.message.includes('timed out')) {
                errorMessage = 'Login timed out. Please check your connection and try again.';
            } else if (error.message === "Invalid login credentials") {
                errorMessage = "Invalid login credentials. Please double-check your password or email. Remember that the user must be created in your Supabase project's Authentication panel.";
            }
            toast.error(errorMessage, { duration: 8000 });
            setIsLoading(false);
        } else {
            // The onAuthStateChange listener in AuthContext will handle the state update.
            // We navigate immediately for a faster user experience.
            navigate('/admin/dashboard');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <div className="text-center">
                    <div className="inline-block" dangerouslySetInnerHTML={{ __html: STORE_CONFIG.logoSvg.replace('w-6 h-6', 'w-12 h-12') }} />
                    <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">The {STORE_CONFIG.name} Throne</h1>
                    <p className="mt-2 text-sm text-gray-600">Admin Access Only</p>
                </div>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500"
                            autoComplete="email"
                        />
                    </div>
                    <div>
                        <label htmlFor="password-input" className="text-sm font-medium text-gray-700">Password</label>
                         <input
                            id="password-input"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-gray-500 focus:border-gray-500"
                            autoComplete="current-password"
                        />
                    </div>
                    <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
                        Ascend the Throne
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default AdminLoginPage;