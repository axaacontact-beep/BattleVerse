
import React, { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { TOURNAMENT_RESULTS } from '../constants';
import { Tournament, JoinedTournament, User, TournamentResult } from '../types';
import Modal from '../components/Modal';
import SuccessPopup from '../components/SuccessPopup';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';

interface HomeContext {
    user: User;
    joinedTournaments: JoinedTournament[];
    handleJoinTournament: (t: Tournament) => void;
    tournaments: Tournament[];
}

const ResultsModal: React.FC<{ tournament: Tournament; result?: TournamentResult; onClose: () => void }> = ({ tournament, result, onClose }) => {
    
    const rankStyles: { [key: number]: string } = {
        1: 'border-yellow-400 bg-yellow-400/10',
        2: 'border-gray-400 bg-gray-400/10',
        3: 'border-orange-400 bg-orange-400/10',
    };

    const rankTextStyles: { [key: number]: string } = {
        1: 'text-yellow-300',
        2: 'text-gray-300',
        3: 'text-orange-300',
    };

    return (
        <Modal title={`${tournament.name} - Results`} onClose={onClose}>
            <div className="text-sm text-center text-[#9aa0a6] mb-3">Prize Pool: ₹{tournament.prize.toLocaleString()}</div>
            <div className="max-h-[60vh] overflow-y-auto pr-2 flex flex-col gap-2">
                {!result || result.participants.length === 0 ? (
                    <p className="text-center text-[#9aa0a6]">Results are not yet available.</p>
                ) : (
                    result.participants.map(p => (
                        <div key={p.id} className={`flex items-center p-2 rounded-lg border ${rankStyles[p.rank] || 'border-white/10 bg-white/5'}`}>
                             <div className={`font-black w-10 text-center text-lg ${rankTextStyles[p.rank] || 'text-gray-400'}`}>#{p.rank}</div>
                             <img src={p.avatar} alt={p.name} className="w-9 h-9 rounded-full" />
                             <div className="ml-3 flex-1 font-bold">{p.name}</div>
                             <div className="font-bold text-green-400">
                                 {p.prize > 0 ? `₹${p.prize.toLocaleString()}` : '₹0'}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </Modal>
    );
};


const ResultCard: React.FC<{ tournament: Tournament; onViewResult: (t: Tournament) => void; }> = ({ tournament, onViewResult }) => {
    return (
        <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-3 flex flex-col gap-2.5 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
            <img src={tournament.banner} alt={tournament.name} className="w-full h-36 object-cover rounded-lg" />
            <div className="font-black">{tournament.name}</div>
            <div className="flex justify-between items-center text-sm">
                <span className="text-[#9aa0a6]">{tournament.joined} / {tournament.slots} Joined</span>
                <span className="font-bold text-green-400">Prize: ₹{tournament.prize.toLocaleString()}</span>
            </div>
            <button onClick={() => onViewResult(tournament)} className="w-full py-3 mt-1 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)]">
                VIEW RESULT
            </button>
        </div>
    );
};

const TournamentCard: React.FC<{ tournament: Tournament; onJoin: (t: Tournament) => void; isJoined: boolean }> = ({ tournament, onJoin, isJoined }) => {
    const navigate = useNavigate();
    const { name, prize, banner, entry, joined, slots, gameName, gameMode, rules } = tournament;
    const filledPct = Math.min(100, Math.round((joined / slots) * 100));

    return (
        <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-3 flex flex-col gap-2.5 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
            <img src={banner} alt={name} className="w-full h-36 object-cover rounded-lg" />
            <div className="font-black">{name}</div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div className="font-bold text-[#ffd9c0]">Entry Fee</div>
                <div className="font-black text-lg text-green-400 text-right">Prize Pool</div>
                
                <div className="font-semibold">₹{entry}</div>
                <div className="font-black text-lg text-green-400 text-right">₹{prize.toLocaleString()}</div>
            </div>

             <div className="flex justify-between items-center text-xs text-[#9aa0a6] bg-black/20 p-2 rounded-md">
                <span><i className="fas fa-gamepad mr-1"></i> {gameName}: {gameMode}</span>
                <span><i className="fas fa-gavel mr-1"></i> {rules.split('.')[0]}</span>
             </div>


            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#ffb74d] to-[#ff9800] rounded-full transition-all duration-500 ease-out" style={{ width: `${filledPct}%` }}></div>
            </div>
            <div className="flex justify-between items-center text-xs text-[#9aa0a6]">
                <div><strong>{joined}</strong> / {slots} joined</div>
            </div>
            <div className="flex gap-2.5 mt-1">
                <button onClick={() => navigate(`/tournament/${tournament.id}`)} className="flex-1 py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#373b38] to-[#2a2d2b] text-white shadow-[0_6px_0_rgba(11,11,11,0.6)]">VIEW DETAILS</button>
                <button onClick={() => onJoin(tournament)} disabled={isJoined} className="flex-1 py-3 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)] disabled:opacity-60 disabled:shadow-[0_3px_0_rgba(0,0,0,0.2)] flex items-center justify-center gap-2">
                    {isJoined ? <><i className="fas fa-check"></i> JOINED</> : 'JOIN NOW'}
                </button>
            </div>
        </div>
    );
};

export default function HomePage() {
    const { user, joinedTournaments, handleJoinTournament, tournaments } = useOutletContext<HomeContext>();
    const navigate = useNavigate();
    const [selectedResult, setSelectedResult] = useState<Tournament | null>(null);
    const [announcementText, setAnnouncementText] = useState("🔥 New Free Fire leagues each week! Register early to secure spots. • Check rules before joining.");
    const [activeTab, setActiveTab] = useState<'live' | 'results'>('live');

    const [tournamentForConfirmation, setTournamentForConfirmation] = useState<Tournament | null>(null);
    const [showInsufficientFunds, setShowInsufficientFunds] = useState(false);
    const [showJoinSuccess, setShowJoinSuccess] = useState<Tournament | null>(null);

    const handleJoinClick = (tournament: Tournament) => {
        if (user.totalBalance < tournament.entry) {
            setShowInsufficientFunds(true);
        } else {
            setTournamentForConfirmation(tournament);
        }
    };

    const confirmJoin = () => {
        if (tournamentForConfirmation) {
            handleJoinTournament(tournamentForConfirmation);
            setShowJoinSuccess(tournamentForConfirmation);
            setTournamentForConfirmation(null);
        }
    };

    useEffect(() => {
        const fetchAnnouncement = async () => {
            try {
                const announcementRef = ref(db, 'settings/announcement');
                const snapshot = await get(announcementRef);
                if (snapshot.exists() && snapshot.val()) {
                    setAnnouncementText(snapshot.val());
                }
            } catch (error) {
                console.error("Failed to fetch announcement:", error);
            }
        };

        fetchAnnouncement();
    }, []);

    const now = new Date();
    const liveTournaments = tournaments.filter(t => new Date(t.endAt) > now);
    const endedJoinedTournaments = tournaments.filter(t => 
        new Date(t.endAt) <= now && joinedTournaments.some(jt => jt.id === t.id)
    );
    
    return (
        <div>
            <div className="relative flex items-center gap-3 p-2.5 overflow-hidden bg-gradient-to-r from-[#2a0042] to-[#23003a] rounded-lg border border-white/5 mb-3.5">
                <div className="z-10 bg-[#200033] p-2.5 rounded-lg shadow-[0_4px_0_rgba(0,0,0,0.18)] flex items-center justify-center">
                    <i className="fas fa-bullhorn text-[#ff9800] text-lg"></i>
                </div>
                <div className="relative flex-1 overflow-hidden h-7">
                    <div className="absolute whitespace-nowrap animate-marquee-pause">
                        <span className="text-[#ffb74d] pr-12">{announcementText}</span>
                        <span className="text-[#ffb74d] pr-12">{announcementText}</span>
                    </div>
                </div>
                <style>{`
                    @keyframes marquee-pause {
                      0% { transform: translateX(0%); }
                      10% { transform: translateX(0%); }
                      100% { transform: translateX(-50%); }
                    }
                    .animate-marquee-pause {
                      animation: marquee-pause 17s linear infinite;
                    }
                `}</style>
            </div>
            
            <div className="flex bg-black/20 p-1 rounded-lg mb-3.5">
                <button onClick={() => setActiveTab('live')} className={`flex-1 py-2 text-sm font-bold rounded-md ${activeTab === 'live' ? 'bg-gradient-to-b from-[#2a0042] to-[#23003a] text-[#ff9800]' : 'text-[#9aa0a6]'}`}>
                    Live
                </button>
                <button onClick={() => setActiveTab('results')} className={`flex-1 py-2 text-sm font-bold rounded-md ${activeTab === 'results' ? 'bg-gradient-to-b from-[#2a0042] to-[#23003a] text-[#ff9800]' : 'text-[#9aa0a6]'}`}>
                    Results
                </button>
            </div>

            {activeTab === 'live' && (
                <>
                    <div className="flex justify-between items-center mb-3">
                        <div className="font-extrabold">Live Tournaments</div>
                        <div className="text-sm text-[#9aa0a6]">{liveTournaments.length}</div>
                    </div>
                    <div className="flex flex-col gap-3">
                        {liveTournaments.map(t => (
                            <TournamentCard 
                                key={t.id} 
                                tournament={t} 
                                onJoin={handleJoinClick}
                                isJoined={joinedTournaments.some(jt => jt.id === t.id)}
                            />
                        ))}
                    </div>
                </>
            )}

            {activeTab === 'results' && (
                 <>
                    <div className="flex justify-between items-center mb-3">
                        <div className="font-extrabold">Completed Tournaments</div>
                        <div className="text-sm text-[#9aa0a6]">{endedJoinedTournaments.length}</div>
                    </div>
                    <div className="flex flex-col gap-3">
                       {endedJoinedTournaments.length > 0 ? endedJoinedTournaments.map(t => (
                           <ResultCard key={t.id} tournament={t} onViewResult={setSelectedResult} />
                       )) : (
                        <div className="text-center py-10">
                            <i className="fas fa-trophy text-4xl text-[#9aa0a6] mb-4"></i>
                            <p className="font-bold">No Results Yet</p>
                            <p className="text-sm text-[#9aa0a6]">Results for your joined tournaments will appear here after they end.</p>
                        </div>
                       )}
                    </div>
                </>
            )}

            {selectedResult && (
                 <ResultsModal 
                    tournament={selectedResult} 
                    result={TOURNAMENT_RESULTS.find(r => r.tournamentId === selectedResult.id)}
                    onClose={() => setSelectedResult(null)}
                />
            )}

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
