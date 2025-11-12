
import React, { useState, useRef } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { User } from '../types';

interface ProfileContext {
  user: User;
  updateUser: (data: Partial<User>) => void;
}

export default function EditProfilePage() {
    const { user, updateUser } = useOutletContext<ProfileContext>();
    const navigate = useNavigate();

    const [name, setName] = useState(user.name);
    const [upi, setUpi] = useState(user.upi);
    const [avatar, setAvatar] = useState(user.avatar);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            setAvatar(e.target?.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleSave = () => {
        updateUser({ name, upi, avatar });
        alert('Profile updated successfully!');
        navigate('/profile');
    };
    
    return (
        <div className="flex flex-col gap-3.5">
             <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)} className="text-[#9aa0a6]"><i className="fas fa-arrow-left text-xl"></i></button>
                <h1 className="text-sm font-semibold text-[#9aa0a6]">Edit Profile</h1>
            </div>
            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-4 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                       {avatar ? (
                            <img src={avatar} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-white/10" />
                        ) : (
                             <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#ffb74d] to-[#ff9800] flex items-center justify-center font-black text-4xl text-[#120019]">
                                {name.substring(0, 2).toUpperCase()}
                            </div>
                        )}
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-0 right-0 bg-[#120019] w-8 h-8 rounded-full flex items-center justify-center border-2 border-white/20">
                           <i className="fas fa-camera text-sm"></i>
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    </div>

                    <div className="w-full">
                        <label htmlFor="nameInput" className="text-sm font-bold text-[#9aa0a6] mb-2 block">Display Name</label>
                        <input 
                            id="nameInput" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-3 rounded-lg border border-white/10 bg-transparent text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff9800]" />
                    </div>
                     <div className="w-full">
                        <label htmlFor="upiInput" className="text-sm font-bold text-[#9aa0a6] mb-2 block">UPI Details</label>
                        <input 
                            id="upiInput" 
                            value={upi} 
                            onChange={(e) => setUpi(e.target.value)}
                            placeholder="example@upi" 
                            className="w-full p-3 rounded-lg border border-white/10 bg-transparent text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff9800]" />
                    </div>
                </div>
                
                <button onClick={handleSave} className="mt-6 w-full py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)]">
                    Save Changes
                </button>
            </div>
        </div>
    );
}
