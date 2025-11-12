
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Outlet, NavLink, useNavigate, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import WalletPage from './pages/WalletPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import ReferralPage from './pages/ReferralPage';
import NotificationsPage from './pages/NotificationsPage';
import SupportPage from './pages/SupportPage';
import JoinedTournamentsPage from './pages/JoinedTournamentsPage';
import TournamentDetailPage from './pages/TournamentDetailPage';
import RegistrationPage from './pages/RegistrationPage';
import LoginPage from './pages/LoginPage';
import { TOURNAMENTS as INITIAL_TOURNAMENTS } from './constants';
import { User, JoinedTournament, Tournament, Transaction } from './types';

const Header: React.FC<{ user: User }> = ({ user }) => {
    const navigate = useNavigate();
    return (
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#2a0042] to-[#360055] rounded-b-xl shadow-[0_2px_0_rgba(0,0,0,0.25)]">
            <button onClick={() => navigate('/notifications')} title="Notifications" className="bg-[#23003a] p-2.5 rounded-lg border border-white/5 shadow-[0_4px_0_rgba(0,0,0,0.18)]">
                <i className="text-white fas fa-bell"></i>
            </button>
            <div className="text-lg font-black">BattleVerse</div>
            <button onClick={() => navigate('/wallet')} title="Open Wallet" className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-white/5 bg-gradient-to-b from-white/5 to-white/10 shadow-[0_4px_0_rgba(0,0,0,0.18)]">
                <i className="text-[#ffd54a] text-lg fas fa-coins"></i>
                <span className="font-black text-[#ff9800]">₹ {user.totalBalance}</span>
            </button>
        </header>
    );
};

const navItems = [
    { path: '/', icon: 'fa-home', label: 'Home' },
    { path: '/wallet', icon: 'fa-wallet', label: 'Wallet' },
    { path: '/leaderboard', icon: 'fa-trophy', label: 'Leaders' },
    { path: '/referral', icon: 'fa-gift', label: 'Referral' },
    { path: '/profile', icon: 'fa-user-circle', label: 'Profile' }
];

const BottomNav: React.FC = () => {
    return (
        <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[94%] max-w-[450px] bg-[#0f0520] rounded-2xl flex gap-1 p-2 justify-between shadow-[0_8px_30px_rgba(0,0,0,0.45)] z-20 border border-white/5">
            {navItems.map(item => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    end // Use 'end' for the home route to avoid matching all child routes
                    className={({ isActive }) =>
                        `flex-1 text-center flex flex-col items-center justify-center gap-1.5 py-2 px-1 rounded-xl text-sm transition-colors ${
                            isActive ? 'text-[#ffb74d] font-bold' : 'text-[#9aa0a6]'
                        }`
                    }
                >
                    <i className={`fas ${item.icon} text-xl`}></i>
                    <span>{item.label}</span>
                </NavLink>
            ))}
        </nav>
    );
};

// generate game id & pass (simple)
const generateGameId = () => 'ID' + Math.floor(100000 + Math.random() * 900000);
const generateGamePass = () => Math.random().toString(36).slice(2, 8).toUpperCase();

interface AppLayoutContext {
    user: User;
    updateUser: (data: Partial<User>) => void;
    joinedTournaments: JoinedTournament[];
    handleJoinTournament: (t: Tournament) => void;
    transactions: Transaction[];
    addTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
    tournaments: Tournament[];
    handleLogout: () => void;
}

const AppLayout: React.FC<AppLayoutContext> = ({ user, updateUser, joinedTournaments, handleJoinTournament, transactions, addTransaction, tournaments, handleLogout }) => (
    <div className="relative pb-28">
        <Header user={user} />
        <main className="p-3.5">
            <Outlet context={{ user, updateUser, joinedTournaments, handleJoinTournament, transactions, addTransaction, tournaments, handleLogout }} />
        </main>
        <BottomNav />
    </div>
);

export default function App() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [joinedTournaments, setJoinedTournaments] = useState<JoinedTournament[]>([]);
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    
    useEffect(() => {
        setLoading(true);
        try {
            const isLoggedIn = localStorage.getItem('battleverse_user_loggedin') === 'true';
            if (isLoggedIn) {
                const storedUser = localStorage.getItem('battleverse_current_user');
                if (storedUser) {
                    const parsedUser: User = JSON.parse(storedUser);
                    setUser(parsedUser);
                    
                    const storedTransactions = localStorage.getItem(`battleverse_transactions_${parsedUser.id}`);
                    if(storedTransactions) {
                        setTransactions(JSON.parse(storedTransactions));
                    }
                } else {
                     // Logged in flag is there, but no user data. Clean up.
                    localStorage.removeItem('battleverse_user_loggedin');
                }
            }
            
            const storedTournaments = localStorage.getItem('battleverse_tournaments');
            if (storedTournaments) {
                setTournaments(JSON.parse(storedTournaments));
            } else {
                setTournaments(INITIAL_TOURNAMENTS);
                localStorage.setItem('battleverse_tournaments', JSON.stringify(INITIAL_TOURNAMENTS));
            }

        } catch (error) {
            console.error("Failed to load user data from localStorage:", error);
            setTournaments(INITIAL_TOURNAMENTS);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user) return;

        const loadJoinedTournaments = () => {
            try {
                const storageKey = `battleverse_joined_tournaments_${user.id}`;
                let stored = localStorage.getItem(storageKey);

                if (!stored) {
                    const endedTournaments = INITIAL_TOURNAMENTS.filter(t => new Date(t.endAt) < new Date());
                    const seededData: JoinedTournament[] = endedTournaments.map(t => ({
                        ...t,
                        gameId: generateGameId(),
                        gamePass: generateGamePass(),
                    }));
                    const initialJoined = JSON.stringify(seededData);
                    localStorage.setItem(storageKey, initialJoined);
                    stored = initialJoined;
                }

                if (stored) {
                    const joinedList: JoinedTournament[] = JSON.parse(stored);
                    setJoinedTournaments(joinedList);
                }
            } catch (e) {
                console.error("Failed to parse joined tournaments from localStorage", e);
            }
        };

        loadJoinedTournaments();
    }, [user]);
    
    const handleAuthSuccess = (authedUser: User) => {
        try {
            localStorage.setItem('battleverse_current_user', JSON.stringify(authedUser));
            localStorage.setItem('battleverse_user_loggedin', 'true');
            setUser(authedUser);
        } catch (e) {
            console.error("Failed to save user session", e);
        }
    };
    
    const handleLogout = () => {
        try {
            localStorage.removeItem('battleverse_current_user');
            localStorage.removeItem('battleverse_user_loggedin');
            setUser(null);
        } catch (e) {
            console.error("Failed to logout", e);
        }
    };


    const updateUser = (updatedData: Partial<User>) => {
        setUser(currentUser => {
            if (!currentUser) return null;
            const newUserData = { ...currentUser, ...updatedData };
            try {
                localStorage.setItem('battleverse_current_user', JSON.stringify(newUserData));
                const storedUsers = localStorage.getItem('battleverse_users');
                if (storedUsers) {
                    let users: User[] = JSON.parse(storedUsers);
                    users = users.map(u => u.id === newUserData.id ? newUserData : u);
                    localStorage.setItem('battleverse_users', JSON.stringify(users));
                }
            } catch (e) {
                console.error("Failed to save user to localStorage", e);
            }
            return newUserData;
        });
    };

    const addTransaction = (newTxData: Omit<Transaction, 'id' | 'date'>) => {
        if (!user) return;
        const newTransaction: Transaction = {
            id: `tx_${Date.now()}`,
            date: new Date().toISOString(),
            ...newTxData,
        };
        setTransactions(prev => {
            const updatedTransactions = [newTransaction, ...prev];
            localStorage.setItem(`battleverse_transactions_${user.id}`, JSON.stringify(updatedTransactions));
            return updatedTransactions;
        });
    };

    const handleJoinTournament = (tournamentToJoin: Tournament) => {
        const currentUser = user;
        if (!currentUser) return;
        
        const alreadyJoined = joinedTournaments.some(jt => jt.id === tournamentToJoin.id);
        if (alreadyJoined) return;
        
        if (currentUser.totalBalance < tournamentToJoin.entry) {
            console.error("Attempted to join with insufficient funds. This should be handled by UI.");
            return;
        }

        const entryFee = tournamentToJoin.entry;

        setUser(prevUser => {
            if (!prevUser) return null;
            const depositDeduction = Math.min(prevUser.depositBalance, entryFee);
            const winningDeduction = entryFee - depositDeduction;
            const updatedUser = {
                ...prevUser,
                depositBalance: prevUser.depositBalance - depositDeduction,
                winningBalance: prevUser.winningBalance - winningDeduction,
                totalBalance: prevUser.totalBalance - entryFee
            };
            
            try {
                localStorage.setItem('battleverse_current_user', JSON.stringify(updatedUser));
                const storedUsers = localStorage.getItem('battleverse_users');
                if (storedUsers) {
                    let users: User[] = JSON.parse(storedUsers);
                    users = users.map(u => u.id === updatedUser.id ? updatedUser : u);
                    localStorage.setItem('battleverse_users', JSON.stringify(users));
                }
            } catch (e) {
                 console.error("Failed to save user to localStorage", e);
            }
            return updatedUser;
        });

        addTransaction({
            type: 'entry_fee',
            amount: -entryFee,
            note: `Entry: ${tournamentToJoin.name}`,
            status: 'approved'
        });
        
        const newJoinedTournament: JoinedTournament = {
            ...tournamentToJoin,
            gameId: generateGameId(),
            gamePass: generateGamePass(),
        };

        setJoinedTournaments(prevJoined => {
            const newJoined = [...prevJoined, newJoinedTournament];
            try {
                 localStorage.setItem(`battleverse_joined_tournaments_${currentUser.id}`, JSON.stringify(newJoined));
            } catch (e) {
                console.error("Failed to save joined tournaments to localStorage", e);
            }
            return newJoined;
        });

        setTournaments(prevTournaments => {
            const updatedTournaments = prevTournaments.map(t => 
                t.id === tournamentToJoin.id 
                ? { ...t, joined: t.joined + 1 } 
                : t
            );
            localStorage.setItem('battleverse_tournaments', JSON.stringify(updatedTournaments));
            return updatedTournaments;
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen text-white text-lg font-bold">
                <i className="fas fa-spinner fa-spin mr-3"></i>
                Loading BattleVerse...
            </div>
        );
    }
    
    return (
        <HashRouter>
            <Routes>
                {user ? (
                    <Route 
                        element={
                            <AppLayout 
                                user={user} 
                                updateUser={updateUser} 
                                joinedTournaments={joinedTournaments} 
                                handleJoinTournament={handleJoinTournament} 
                                transactions={transactions} 
                                addTransaction={addTransaction} 
                                tournaments={tournaments}
                                handleLogout={handleLogout}
                            />
                        }
                    >
                        <Route path="/" element={<HomePage />} />
                        <Route path="/tournament/:id" element={<TournamentDetailPage />} />
                        <Route path="/wallet" element={<WalletPage />} />
                        <Route path="/leaderboard" element={<LeaderboardPage />} />
                        <Route path="/referral" element={<ReferralPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/profile/edit" element={<EditProfilePage />} />
                        <Route path="/profile/joined-tournaments" element={<JoinedTournamentsPage />} />
                        <Route path="/notifications" element={<NotificationsPage />} />
                        <Route path="/support" element={<SupportPage />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                ) : (
                    <>
                        <Route path="/register" element={<RegistrationPage onAuthSuccess={handleAuthSuccess} />} />
                        <Route path="/login" element={<LoginPage onAuthSuccess={handleAuthSuccess} />} />
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </>
                )}
            </Routes>
        </HashRouter>
    );
}
