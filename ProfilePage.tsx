
import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { User } from '../types';

interface ProfileContext {
  user: User;
  handleLogout: () => void;
}

const ProfileListItem: React.FC<{ to: string, icon: string, label: string }> = ({ to, icon, label }) => (
    <Link to={to} className="flex items-center p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
        <i className={`fas ${icon} text-[#ff9800] w-6 text-center`}></i>
        <span className="ml-4 font-semibold">{label}</span>
        <i className="fas fa-chevron-right text-[#9aa0a6] ml-auto"></i>
    </Link>
);

export default function ProfilePage() {
    const { user, handleLogout } = useOutletContext<ProfileContext>();

    const UserAvatar = () => {
        if (user.avatar) {
            return <img src={user.avatar} alt="Profile" className="w-20 h-20 rounded-xl object-cover" />;
        }
        return (
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-[#ffb74d] to-[#ff9800] flex items-center justify-center font-black text-3xl text-[#120019]">
                {user.name.substring(0, 2).toUpperCase()}
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-3.5">
            <h1 className="text-sm font-semibold text-[#9aa0a6]">Profile</h1>
            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-4 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <UserAvatar />
                        <div>
                            <div className="font-black text-lg">{user.name}</div>
                            <div className="text-sm text-[#9aa0a6]">{user.email}</div>
                        </div>
                    </div>
                    <Link to="/profile/edit" className="bg-white/10 px-4 py-2 rounded-lg font-bold text-sm border border-white/20 hover:bg-white/20">
                        Edit
                    </Link>
                </div>
            </div>

            <div className="flex flex-col gap-3">
                <ProfileListItem to="/profile/joined-tournaments" icon="fa-gamepad" label="Joined Tournaments" />
                <ProfileListItem to="/profile/edit" icon="fa-credit-card" label="Update UPI ID" />
                <ProfileListItem to="/support" icon="fa-headset" label="Support" />
                <ProfileListItem to="/wallet" icon="fa-history" label="Transaction History" />
                <ProfileListItem to="/notifications" icon="fa-bell" label="Messages & Notifications" />
            </div>
            
            <div className="mt-4">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center p-4 bg-red-500/10 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                    <i className="fas fa-sign-out-alt text-red-400 w-6 text-center"></i>
                    <span className="ml-4 font-semibold">Logout</span>
                    <i className="fas fa-chevron-right text-red-400/50 ml-auto"></i>
                </button>
            </div>
        </div>
    );
}
