
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from '../types';

export default function RegistrationPage({ onAuthSuccess }: { onAuthSuccess: (user: User) => void }) {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [referralCode, setReferralCode] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

    const isFormValid = email && name && mobile && password && confirmPassword && password === confirmPassword;

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;
        
        const storedUsers = localStorage.getItem('battleverse_users');
        const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];

        if (users.some(user => user.email === email)) {
            alert('An account with this email already exists.');
            return;
        }

        const newUser: User = {
            id: `user_${Date.now()}`,
            name: name,
            email: email,
            password: password,
            totalBalance: 0,
            winningBalance: 0,
            depositBalance: 0,
            totalDeposits: 0,
            upi: '',
        };

        users.push(newUser);
        localStorage.setItem('battleverse_users', JSON.stringify(users));
        
        localStorage.setItem(`battleverse_transactions_${newUser.id}`, JSON.stringify([]));
        localStorage.setItem(`battleverse_joined_tournaments_${newUser.id}`, JSON.stringify([]));

        onAuthSuccess(newUser);
    };

    const togglePasswordVisibility = () => setIsPasswordVisible(!isPasswordVisible);
    const toggleConfirmPasswordVisibility = () => setIsConfirmPasswordVisible(!isConfirmPasswordVisible);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <h1 className="text-3xl font-black text-center mb-6">BattleVerse</h1>
                <form onSubmit={handleRegister} className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-6 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5 flex flex-col gap-4">
                    <InputField label="Display Name" type="text" value={name} onChange={setName} placeholder="Your Gamer Tag" />
                    <InputField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                    <InputField label="Mobile Number" type="tel" value={mobile} onChange={setMobile} placeholder="10-digit mobile number" />
                    <PasswordField label="Password" value={password} onChange={setPassword} isVisible={isPasswordVisible} onToggleVisibility={togglePasswordVisibility} />
                    <PasswordField label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} isVisible={isConfirmPasswordVisible} onToggleVisibility={toggleConfirmPasswordVisibility} />
                    <InputField label="Referral Code (Optional)" type="text" value={referralCode} onChange={setReferralCode} placeholder="Enter referral code" />

                    <button
                        type="submit"
                        disabled={!isFormValid}
                        className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)] disabled:opacity-50 disabled:shadow-none transition-opacity"
                    >
                        Register
                    </button>
                </form>
                <p className="text-center text-sm text-[#9aa0a6] mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="font-bold text-[#ffb74d] hover:underline">
                        Login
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
