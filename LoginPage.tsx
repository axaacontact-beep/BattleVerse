
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from '../types';

export default function LoginPage({ onAuthSuccess }: { onAuthSuccess: (user: User) => void }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const isFormValid = email && password;

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;

        const storedUsers = localStorage.getItem('battleverse_users');
        if (!storedUsers) {
            alert('No user accounts found. Please register first.');
            return;
        }

        const users: User[] = JSON.parse(storedUsers);
        const foundUser = users.find(user => user.email === email && user.password === password);

        if (!foundUser) {
            alert('Invalid email or password.');
            return;
        }

        onAuthSuccess(foundUser);
    };
    
    const togglePasswordVisibility = () => setIsPasswordVisible(!isPasswordVisible);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <h1 className="text-3xl font-black text-center mb-6">BattleVerse</h1>
                <h2 className="text-xl font-bold text-center mb-6">Login</h2>
                <form onSubmit={handleLogin} className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-6 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5 flex flex-col gap-4">
                    <InputField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                    <PasswordField label="Password" value={password} onChange={setPassword} isVisible={isPasswordVisible} onToggleVisibility={togglePasswordVisibility} />
                    
                    <div className="text-right text-sm">
                        <a href="#" className="text-[#9aa0a6] hover:text-white">Forgot Password?</a>
                    </div>

                    <button
                        type="submit"
                        disabled={!isFormValid}
                        className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)] disabled:opacity-50 disabled:shadow-none transition-opacity"
                    >
                        Login
                    </button>
                </form>
                <p className="text-center text-sm text-[#9aa0a6] mt-6">
                    Don't have an account?{' '}
                    <Link to="/register" className="font-bold text-[#ffb74d] hover:underline">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}

const InputField: React.FC<{ label: string, type: string, value: string, onChange: (val: string) => void, placeholder: string }> = ({ label, type, value, onChange, placeholder }) => (
    <div>
        <label className="text-sm font-bold text-[#9aa0a6] mb-2 block">{label}</label>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full p-3 rounded-lg border border-white/10 bg-transparent text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff9800]"
        />
    </div>
);

const PasswordField: React.FC<{ label: string, value: string, onChange: (val: string) => void, isVisible: boolean, onToggleVisibility: () => void }> = ({ label, value, onChange, isVisible, onToggleVisibility }) => (
    <div>
        <label className="text-sm font-bold text-[#9aa0a6] mb-2 block">{label}</label>
        <div className="relative">
            <input
                type={isVisible ? 'text' : 'password'}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3 pr-10 rounded-lg border border-white/10 bg-transparent text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff9800]"
            />
            <button
                type="button"
                onClick={onToggleVisibility}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-[#9aa0a6]"
            >
                <i className={`fas ${isVisible ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            </button>
        </div>
    </div>
);
