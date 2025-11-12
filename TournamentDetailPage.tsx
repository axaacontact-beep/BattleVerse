
import React, { useState } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Tournament, JoinedTournament, User } from '../types';
import Modal from '../components/Modal';
import SuccessPopup from '../components/SuccessPopup';

interface DetailPageContext {
    user: User;
    joinedTournaments: JoinedTournament[];
    handleJoinTournament: (t: Tournament) => void;
    tournaments: Tournament[];
}

const DetailItem: React.FC<{ icon: string, label: string, value: string | number }> = ({ icon, label, value }) => (
    <div className="flex items-center bg-white/5 p-3 rounded-lg border border-white/5">
        <i className={`fas ${icon} text-xl text-[#ff9800] w-8 text-center`}></i>
        <div className="ml-3">
            <div className="text-xs text-[#9aa0a6]">{label}</div>
            <div className="font-bold">{value}</div>
        </div>
    </div>
);

export default function TournamentDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user, joinedTournaments, handleJoinTournament, tournaments } = useOutletContext<DetailPageContext>();

    const tournament = tournaments.find(t => t.id === id);

    const [tournamentForConfirmation, setTournamentForConfirmation] = useState<Tournament | null>(null);
    const [showInsufficientFunds, setShowInsufficientFunds] = useState(false);
    const [showJoinSuccess, setShowJoinSuccess] = useState<Tournament | null>(null);

    const handleJoinClick = (tournamentToJoin: Tournament) => {
        if (user.totalBalance < tournamentToJoin.entry) {
            setShowInsufficientFunds(true);
        } else {
            setTournamentForConfirmation(tournamentToJoin);
        }
    };

    const confirmJoin = () => {
        if (tournamentForConfirmation) {
            handleJoinTournament(tournamentForConfirmation);
            setShowJoinSuccess(tournamentForConfirmation);
            setTournamentForConfirmation(null);
        }
    };

    if (!tournament) {
        return (
            <div className="text-center py-10">
                <h1 className="text-xl font-bold">Tournament Not Found</h1>
                <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 bg-[#ff9800] text-black rounded-lg">Go Home</button>
            </div>
        );
    }
    
    const { name, prize, banner, entry, joined, slots, format, gameName, gameMode, rules, creator } = tournament;
    const isJoined = joinedTournaments.some(jt => jt.id === tournament.id);
    const filledPct = Math.min(100, Math.round((joined / slots) * 100));

    return (
        <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)} className="text-[#9aa0a6]"><i className="fas fa-arrow-left text-xl"></i></button>
                <h1 className="text-sm font-semibold text-[#9aa0a6] truncate">{name}</h1>
            </div>
            
            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5 overflow-hidden">
                <img src={banner} alt={name} className="w-full h-40 object-cover" />
                <div className="p-4 flex flex-col gap-4">
                    <h2 className="text-xl font-black">{name}</h2>

                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#ffb74d] to-[#ff9800] rounded-full transition-all duration-500 ease-out" style={{ width: `${filledPct}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center text-sm text-[#9aa0a6]">
                        <div>Slots Filled: <strong>{joined} / {slots}</strong></div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <DetailItem icon="fa-coins" label="Entry Fee" value={`₹${entry}`} />
                        <DetailItem icon="fa-trophy" label="Prize Pool" value={`₹${prize.toLocaleString()}`} />
                        <DetailItem icon="fa-gamepad" label="Game" value={gameName} />
                        <DetailItem icon="fa-users" label="Format" value={format} />
                        <DetailItem icon="fa-user-cog" label="Mode" value={gameMode} />
                        <DetailItem icon="fa-user-edit" label="Creator" value={creator} />
                    </div>

                    <div>
                        <h3 className="font-bold text-md mb-2">Rules & Regulations</h3>
                        <p className="text-sm text-[#9aa0a6] bg-black/20 p-3 rounded-md border border-white/10 whitespace-pre-wrap">{rules}</p>
                    </div>

                    <button onClick={() => handleJoinClick(tournament)} disabled={isJoined} className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)] disabled:opacity-60 disabled:shadow-[0_3px_0_rgba(0,0,0,0.2)] flex items-center justify-center gap-2">
                        {isJoined ? <><i className="fas fa-check"></i> JOINED</> : 'JOIN NOW'}
                    </button>
                </div>
            </div>
            
            {showInsufficientFunds && (
                <Modal title="Insufficient Funds" onClose={() => setShowInsufficientFunds(false)}>
                    <div className="text-center flex flex-col items-center gap-4 p-4">
                        <i className="fas fa-exclamation-circle text-4xl text-yellow-400"></i>
                        <p className="font-bold text-lg">Not Enough Balance</p>
                        <p className="text-sm text-[#9aa0a6]">
                            Your balance is too low to join this tournament. Please add funds to your wallet.
                        </p>
                        <button 
                            onClick={() => {
                                setShowInsufficientFunds(false);
                                navigate('/wallet');
                            }}
                            className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#1c4b2b] to-[#16421f] text-white shadow-[0_6px_0_rgba(11,34,15,0.6)]"
                        >
                            GO TO WALLET
                        </button>
                    </div>
                </Modal>
            )}

            {tournamentForConfirmation && (
                <Modal title="Confirm Entry" onClose={() => setTournamentForConfirmation(null)}>
                    <div className="flex flex-col gap-4 p-2">
                        <p className="text-sm text-[#9aa0a6] text-center">
                            You are about to join <strong className="text-white">{tournamentForConfirmation.name}</strong>.
                        </p>
                        <div className="bg-black/20 p-3 rounded-lg border border-white/10">
                            <div className="flex justify-between items-center text-md">
                                <span className="text-[#9aa0a6]">Entry Fee</span>
                                <span className="font-bold">₹{tournamentForConfirmation.entry}</span>
                            </div>
                            <hr className="border-white/10 my-2" />
                            <div className="flex justify-between items-center text-md">
                                <span className="text-[#9aa0a6]">Remaining Balance</span>
                                <span className="font-bold text-green-400">₹{user.totalBalance - tournamentForConfirmation.entry}</span>
                            </div>
                        </div>
                        <p className="text-xs text-[#9aa0a6] text-center">
                            The entry fee will be deducted from your wallet. This action cannot be undone.
                        </p>
                        <div className="flex gap-2.5 mt-2">
                            <button onClick={() => setTournamentForConfirmation(null)} className="flex-1 py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#373b38] to-[#2a2d2b] text-white shadow-[0_6px_0_rgba(11,11,11,0.6)]">
                                CANCEL
                            </button>
                             <button onClick={confirmJoin} className="flex-1 py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)]">
                                CONFIRM & JOIN
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {showJoinSuccess && (
                <SuccessPopup 
                    title="Successfully Joined!"
                    message={`You have entered the "${showJoinSuccess.name}" tournament. Check 'Joined Tournaments' in your profile for details.`}
                    onClose={() => setShowJoinSuccess(null)}
                />
            )}
        </div>
    );
}
