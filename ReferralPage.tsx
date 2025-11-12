
import React from 'react';

export default function ReferralPage() {
    const refCode = 'BATTLEVERSE500';
    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(refCode);
            alert('Referral code copied!');
        } catch (err) {
            alert('Failed to copy.');
        }
    };
    
    return (
        <div className="flex flex-col gap-3.5">
            <h1 className="text-sm font-semibold text-[#9aa0a6]">Referral & Earn</h1>
            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-6 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5 text-center">
                <h2 className="font-black text-xl">Invite Friends — Earn Rewards</h2>
                <p className="text-[#9aa0a6] mt-2 mb-4">Share your referral code and get bonus credits when they join.</p>
                <div className="bg-[#120019] inline-block p-3 px-6 rounded-lg font-black text-[#ff9800] tracking-widest border border-white/10">{refCode}</div>
                <button onClick={copyCode} className="mt-6 w-full py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#1c4b2b] to-[#16421f] text-white shadow-[0_6px_0_rgba(11,34,15,0.6)]">
                    <i className="fas fa-copy"></i>&nbsp; COPY CODE
                </button>
            </div>
        </div>
    );
}
