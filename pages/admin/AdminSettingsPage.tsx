
import React, { useState } from 'react';
import { useGeneralState, useAppDispatch } from '../../contexts/AppContext';
import { isGeminiAvailable } from '../../services/geminiService';
import { AlertTriangle, CheckCircle, Database, Key } from 'lucide-react';
import { seedDatabase } from '../../services/seed';
import Button from '../../components/Button';
import toast from 'react-hot-toast';
import { supabase } from '../../services/supabaseClient';

const ToggleSwitch: React.FC<{
    id?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
}> = ({ id, checked, onChange, disabled = false }) => {
    return (
        <label className={`relative inline-flex items-center cursor-pointer ${disabled ? 'opacity-50' : ''}`}>
            <input 
                id={id}
                type="checkbox" 
                className="sr-only peer" 
                checked={checked} 
                onChange={(e) => !disabled && onChange(e.target.checked)}
                disabled={disabled}
            />
            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-800"></div>
        </label>
    );
};


const AdminSettingsPage: React.FC = () => {
    const { 
        safeMode, geminiEnabled, geminiMode
    } = useGeneralState();
    const {
        setSafeMode, setGeminiEnabled, setGeminiMode
    } = useAppDispatch();
    const [newPassword, setNewPassword] = useState('');
    const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);

    const geminiAvailable = isGeminiAvailable();

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters long.");
            return;
        }
        setIsPasswordUpdating(true);
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) {
            toast.error(`Failed to update password: ${error.message}`);
        } else {
            toast.success("Password updated successfully!");
            setNewPassword('');
        }
        setIsPasswordUpdating(false);
    };

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-6">Settings</h1>
            <div className="space-y-8 max-w-2xl">
                {/* Security Settings */}
                <div className="p-6 bg-white border rounded-lg">
                    <h2 className="text-xl font-semibold">Security</h2>
                    <p className="text-sm text-gray-500 mt-1 mb-4">Manage your admin account credentials.</p>
                     <form onSubmit={handleChangePassword} className="space-y-2">
                        <label className="font-medium text-sm" htmlFor="new-password">Change Admin Password</label>
                        <div className="flex gap-2">
                            <input
                                id="new-password"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="New Password"
                                className="flex-grow p-2 border rounded-md"
                            />
                            <Button type="submit" isLoading={isPasswordUpdating} disabled={!newPassword}>
                                <Key className="mr-2 h-4 w-4"/> Update
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Safe Mode */}
                <div className="p-6 bg-white border rounded-lg">
                    <h2 className="text-xl font-semibold">Safe Mode</h2>
                    <p className="text-sm text-gray-500 mt-1 mb-4">Globally disables all destructive actions (create, update, delete) for testing or debugging purposes.</p>
                    <div className="flex items-center justify-between">
                        <label className="font-medium" htmlFor="safe-mode-toggle">Enable Safe Mode</label>
                        <ToggleSwitch id="safe-mode-toggle" checked={safeMode} onChange={setSafeMode} />
                    </div>
                </div>

                {/* Gemini AI Settings */}
                <div className="p-6 bg-white border rounded-lg">
                    <h2 className="text-xl font-semibold">Gemini AI</h2>
                    <p className="text-sm text-gray-500 mt-1">Manage AI-powered features for product content generation.</p>

                    <div className="mt-4 p-4 rounded-md flex items-center gap-3" style={{backgroundColor: geminiAvailable ? '#f0fdf4' : '#fffbeb', color: geminiAvailable ? '#166534' : '#b45309'}}>
                        {geminiAvailable ? <CheckCircle className="h-5 w-5"/> : <AlertTriangle className="h-5 w-5"/>}
                        <span className="text-sm font-medium">
                            {geminiAvailable ? "Gemini API key found and is active." : "Gemini API key not found. AI features are disabled."}
                        </span>
                    </div>

                    <div className="mt-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="font-medium" htmlFor="gemini-toggle">Enable Gemini Features</label>
                            <ToggleSwitch id="gemini-toggle" checked={geminiEnabled} onChange={setGeminiEnabled} disabled={!geminiAvailable} />
                        </div>
                        <div className="flex items-center justify-between">
                            <label className="font-medium" htmlFor="gemini-mode">Access Mode</label>
                            <select 
                                id="gemini-mode" 
                                value={geminiMode} 
                                onChange={(e) => setGeminiMode(e.target.value as 'Preview Only' | 'Full Access')}
                                className="p-2 border rounded-md text-sm"
                                disabled={!geminiEnabled || !geminiAvailable}
                            >
                                <option>Full Access</option>
                                <option>Preview Only</option>
                            </select>
                        </div>
                        <p className="text-xs text-gray-500">
                            - <strong>Full Access:</strong> AI can be used to generate and save content.
                            <br/>
                            - <strong>Preview Only:</strong> AI can generate content, but saving it to the database is disabled.
                        </p>
                    </div>
                </div>

                 {/* Database Seeding */}
                <div className="p-6 bg-white border rounded-lg">
                    <h2 className="text-xl font-semibold">Database Tools</h2>
                    <p className="text-sm text-gray-500 mt-1 mb-4">Populate your database with initial sample data. This is useful for testing and demonstrations. This action is not reversible.</p>
                    <Button onClick={seedDatabase} disabled={safeMode}>
                        <Database className="mr-2 h-4 w-4"/> Seed Database
                    </Button>
                    {safeMode && <p className="text-xs text-red-600 mt-2">Database seeding is disabled in Safe Mode.</p>}
                </div>
            </div>
        </div>
    );
};

export default AdminSettingsPage;