import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { JoinedTournament, User } from '../types';
import Modal from '../components/Modal';

interface AppContext {
    user: User;
    joinedTournaments: JoinedTournament[];
}

const JoinedTournamentCard: React.FC<{ tournament: JoinedTournament }> = ({ tournament }) => {
    const [showCredentials, setShowCredentials] = useState(false);
    const [showNotAvailableModal, setShowNotAvailableModal] = useState(false);

    const handleViewCredentials = () => {
        // Credentials available 30 minutes before start time
        const startTime = new Date(tournament.startAt);
        const credentialsAvailableTime = new Date(startTime.getTime() - 30 * 60 * 1000);
        const now = new Date();

        if (now >= credentialsAvailableTime) {
            setShowCredentials(true);
        } else {
            setShowNotAvailableModal(true);
        }
    };
    
    // Check if the tournament has already ended.
    const isEnded = new Date(tournament.endAt) < new Date();

    const handleCopy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            alert('Copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy: ', err);
            alert('Failed to copy.');
        }
    };

    return (
        <>
            <div className="bg-gradient-to-b from-white/5 to-white/[.01] rounded-xl p-3 flex flex-col gap-2.5 shadow-[0_6px_0_rgba(0,0,0,0.14)] border border-white/5">
                <img src={tournament.banner} alt={tournament.name} className="w-full h-36 object-cover rounded-lg" />
                <div className="font-black text-[#ff9800]">{tournament.name}</div>
                <div className="text-sm text-[#9aa0a6]">{tournament.format} • Entry ₹{tournament.entry}</div>
                
                { isEnded ? (
                     <div className="bg-red-500/10 text-red-400 text-center p-2 rounded-lg mt-2 font-bold text-sm border border-red-500/20">
                        This tournament has ended.
                    </div>
                ) : showCredentials ? (
                    <div className="flex gap-2.5 mt-2">
                        <div className="flex-1 bg-white/5 p-2 rounded-lg text-center border border-white/5">
                            <div className="text-xs text-[#9aa0a6]">GAME ID</div>
                            <div className="flex items-center justify-center gap-2 mt-1">
                                <button onClick={() => handleCopy(tournament.gameId)} className="text-[#9aa0a6] hover:text-white">
                                    <i className="fas fa-copy"></i>
                                </button>
                                <div className="font-bold">{tournament.gameId}</div>
                            </div>
                        </div>
                        <div className="flex-1 bg-white/5 p-2 rounded-lg text-center border border-white/5">
                            <div className="text-xs text-[#9aa0a6]">PASSWORD</div>
                            <div className="flex items-center justify-center gap-2 mt-1">
                                <button onClick={() => handleCopy(tournament.gamePass)} className="text-[#9aa0a6] hover:text-white">
                                    <i className="fas fa-copy"></i>
                                </button>
                                <div className="font-bold">{tournament.gamePass}</div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <button onClick={handleViewCredentials} className="w-full py-3 mt-2 rounded-lg font-extrabold text-sm bg-gradient-to-b from-[#ffb74d] to-[#ff9800] text-[#120019] shadow-[0_6px_0_rgba(139,69,19,0.25)]">
                        VIEW ID & PASSWORD
                    </button>
                )}
            </div>
            
            {showNotAvailableModal && (
                <Modal title="Credentials Not Ready" onClose={() => setShowNotAvailableModal(false)}>
                    <div className="text-center flex flex-col items-center gap-4 p-4">
                        <i className="fas fa-clock text-4xl text-[#ff9800]"></i>
                        <p className="font-bold text-lg">It's not time yet!</p>
                        <p className="text-sm text-[#9aa0a6]">
                            The Room ID and Password will be available here shortly before the tournament starts.
                            You'll receive a notification when they are ready.
                        </p>
                    </div>
                </Modal>
            )}
        </>
    );
};

export default function JoinedTournamentsPage() {
    const navigate = useNavigate();
    const { joinedTournaments } = useOutletContext<AppContext>();

    const now = new Date();
    // Sort by start date to show nearest tournament first
    const ongoingTournaments = joinedTournaments
        .filter(t => new Date(t.endAt) >= now)
        .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

    const pastTournaments = joinedTournaments
        .filter(t => new Date(t.endAt) < now)
        .sort((a, b) => new Date(b.endAt).getTime() - new Date(a.endAt).getTime());

    return (
        <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)} className="text-[#9aa0a6]"><i className="fas fa-arrow-left text-xl"></i></button>
                <h1 className="text-sm font-semibold text-[#9aa0a6]">Joined Tournaments</h1>
            </div>
            
            {joinedTournaments.length > 0 ? (
                <>
                    <div className="font-bold text-md mt-2">Ongoing & Upcoming</div>
                    {ongoingTournaments.length > 0 ? (
                        <div className="flex flex-col gap-3">
                            {ongoingTournaments.map(t => <JoinedTournamentCard key={t.id} tournament={t} />)}
                        </div>
                    ) : (
                        <p className="text-center text-sm text-[#9aa0a6] py-4">You have no ongoing tournaments.</p>
                    )}

                    {pastTournaments.length > 0 && (
                        <>
                            <div className="font-bold text-md mt-4">Past Tournaments</div>
                            <div className="flex flex-col gap-3 opacity-60">
                                {pastTournaments.map(t => <JoinedTournamentCard key={t.id} tournament={t} />)}
                            </div>
                        </>
                    )}
                </>
            ) : (
                <div className="text-center py-10">
                    <i className="fas fa-gamepad text-4xl text-[#9aa0a6] mb-4"></i>
                    <p className="font-bold">No Tournaments Joined</p>
                    <p className="text-sm text-[#9aa0a6]">Join a tournament from the home screen to see it here.</p>
                </div>
            )}
        </div>
    );
}