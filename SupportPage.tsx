
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';
import { SupportInfo } from '../types';

export default function SupportPage() {
    const navigate = useNavigate();
    const [supportInfo, setSupportInfo] = useState<SupportInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchSupportInfo = async () => {
            try {
                const supportRef = ref(db, 'settings/support');
                const snapshot = await get(supportRef);
                if (snapshot.exists()) {
                    setSupportInfo(snapshot.val());
                } else {
                    // Provide default info if nothing is in the database
                    setSupportInfo({
                        email: 'support@battleverse.com',
                        phone: '+1-800-BATTLEV',
                        message: 'Contact us for any issues or inquiries. We are available 24/7.'
                    });
                }
            } catch (err) {
                setError('Failed to load support information. Please try again later.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchSupportInfo();
    }, []);

    const renderContent = () => {
        if (loading) {
            return <p className="text-center text-[#9aa0a6]">Loading...</p>;
        }
        if (error) {
            return <p className="text-center text-red-500">{error}</p>;
        }
        if (supportInfo) {
            return (
                <>
                    {supportInfo.message && <p className="text-center text-[#9aa0a6] mb-6">{supportInfo.message}</p>}
                    <div className="space-y-4">
                        {supportInfo.email && (
                            <div className="text-center">
                                <i className="fas fa-envelope text-2xl text-[#ff9800]"></i>
                                <h3 className="font-bold mt-2">Email Support</h3>
                                <a href={`mailto:${supportInfo.email}`} className="text-white hover:text-[#ff9800]">{supportInfo.email}</a>
                            </div>
                        )}
                        {supportInfo.phone && (
                             <div className="text-center">
                                <i className="fas fa-phone-alt text-2xl text-[#ff9800]"></i>
                                <h3 className="font-bold mt-2">Phone Support</h3>
                                <a href={`tel:${supportInfo.phone}`} className="text-white hover:text-[#ff9800]">{supportInfo.phone}</a>
                            </div>
                        )}
                    </div>
                </>
            );
        }
        return <p className="text-center text-[#9aa0a6]">No support information available.</p>;
    }

    return (
        <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)} className="text-[#9aa0a6]"><i className="fas fa-arrow-left text-xl"></i></button>
                <h1 className="text-sm font-semibold text-[#9aa0a6]">Support</h1>
            </div>
            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-6 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
                {renderContent()}
            </div>
        </div>
    );
}
