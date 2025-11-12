
import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { LEADERBOARD_USERS as MOCK_LEADERBOARD_USERS } from '../constants';
import { User, LeaderboardUser } from '../types';

interface LeaderboardContext {
    user: User;
}

const LeaderboardCard: React.FC<{ user: LeaderboardUser, rank: number }> = ({ user, rank }) => {
    const isTopThree = rank <= 3;

    const rankStyles = {
        1: { card: 'bg-gradient-to-br from-yellow-400/30 to-purple-600/10 border-yellow-400/50', text: 'text-5xl', textColor: 'text-yellow-300' },
        2: { card: 'bg-gradient-to-br from-gray-300/30 to-purple-600/10 border-gray-300/50', text: 'text-4xl', textColor: 'text-gray-200' },
        3: { card: 'bg-gradient-to-br from-orange-400/30 to-purple-600/10 border-orange-400/50', text: 'text-3xl', textColor: 'text-orange-300' },
    };
    
    const defaultStyle = { card: 'bg-white/5 border-white/10', text: 'text-2xl', textColor: 'text-gray-400' };

    const style = isTopThree ? rankStyles[rank as 1|2|3] : defaultStyle;

    return (
        <div className={`relative flex items-center p-3 rounded-xl border-2 transition-all duration-300 ${style.card}`}>
            <div className={`font-black w-16 text-center ${style.text} ${style.textColor}`}>#{rank}</div>
            <img src={user.avatar || `https://i.pravatar.cc/150?u=${user.id}`} alt={user.name} className="w-12 h-12 rounded-full border-2 border-white/20" />
            <div className="ml-4 flex-1">
                <div className="font-bold text-white">{user.name}</div>
                <div className="text-sm text-green-400 font-semibold">₹{user.totalDeposits.toLocaleString()}</div>
            </div>
        </div>
    );
};

export default function LeaderboardPage() {
    const { user } = useOutletContext<LeaderboardContext>();

    // Add current user to the list and re-sort to get a dynamic leaderboard
    const allUsers: LeaderboardUser[] = MOCK_LEADERBOARD_USERS
        .filter(u => u.id !== user.id) // remove mock version of current user if it exists
        .concat({
            id: user.id,
            name: user.name,
            avatar: user.avatar,
            totalDeposits: user.totalDeposits,
            rank: 0, // Rank will be recalculated
        })
        .sort((a, b) => b.totalDeposits - a.totalDeposits)
        .map((u, index) => ({ ...u, rank: index + 1 }));


    const top10 = allUsers.slice(0, 10);
    const currentUserRankData = allUsers.find(u => u.id === user.id);
    const isCurrentUserInTop10 = currentUserRankData && currentUserRankData.rank <= 10;

    return (
        <div className="flex flex-col gap-3.5">
            <h1 className="text-sm font-semibold text-[#9aa0a6]">Top Depositors</h1>
            
            <div className="flex flex-col gap-3">
                {top10.map((user) => (
                    <LeaderboardCard key={user.id} user={user} rank={user.rank} />
                ))}
            </div>

            {!isCurrentUserInTop10 && currentUserRankData && (
                <div className="mt-4">
                     <div className="text-center text-sm text-[#9aa0a6] mb-2">Your Rank</div>
                     <div className="flex items-center p-3 rounded-xl border-2 border-dashed border-white/20 bg-black/20">
                        <div className="font-black w-16 text-center text-2xl text-gray-400">#{currentUserRankData.rank}</div>
                        <img src={currentUserRankData.avatar || `https://i.pravatar.cc/150?u=${currentUserRankData.id}`} alt={currentUserRankData.name} className="w-12 h-12 rounded-full border-2 border-white/20" />
                        <div className="ml-4 flex-1">
                            <div className="font-bold text-white">{currentUserRankData.name}</div>
                            <div className="text-sm text-green-400 font-semibold">₹{currentUserRankData.totalDeposits.toLocaleString()}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
