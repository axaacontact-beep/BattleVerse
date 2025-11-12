

import { Tournament, User, LeaderboardUser, Participant, TournamentResult } from './types';

export const TOURNAMENTS: Tournament[] = [
  { id:'t1', name:'Squad Royale Showdown', entry:20, prize:5000, joined:50, slots:50, banner:'https://picsum.photos/seed/squad/720/360', startAt:'2023-11-10T19:00:00', endAt:'2023-11-10T20:00:00', format:'Squad', creator:'BattleVerse', gameName: 'Free Fire', gameMode: 'Classic Squad', rules: '4v4, Full Map. No emulators allowed. All standard Free Fire rules apply. Payouts are processed within 24 hours of tournament completion.' },
  { id:'t2', name:'Solo Sniper League', entry:15, prize:3000, joined:30, slots:30, banner:'https://picsum.photos/seed/sniper/720/360', startAt:'2023-11-11T17:30:00', endAt:'2023-11-11T18:30:00', format:'Solo', creator:'BV Events', gameName: 'Free Fire', gameMode: 'Lone Wolf', rules: '1v1, Custom - Headshots Only. AWM and Kar98k only. No secondary weapons. Best of 3 rounds.' },
  { id:'t3', name:'Ultimate Clash Tournament', entry:50, prize:20000, joined:48, slots:100, banner:'https://picsum.photos/seed/clash/720/360', startAt:'2025-11-15T21:00:00', endAt:'2025-11-15T22:00:00', format:'Solo', creator:'BattleVerse Org', gameName: 'Free Fire', gameMode: 'Clash Squad', rules: '4v4, Without Headshots. Standard Clash Squad rules apply. Teams will be auto-balanced.' },
  { id:'t4', name:'Duo Deathmatch', entry:25, prize:7500, joined:18, slots:40, banner:'https://picsum.photos/seed/duo/720/360', startAt:'2025-11-20T18:00:00', endAt:'2025-11-20T19:00:00', format:'Duo', creator:'BattleVerse', gameName: 'Free Fire', gameMode: 'Classic Duo', rules: '2v2, Full Map. Teams must register together. Points are awarded for kills and placement.' }
];

export const CURRENT_USER: User = {
    id: 'user12',
    name: 'PlayerX007',
    email: 'player.x007@email.com',
    totalBalance: 0,
    winningBalance: 0,
    depositBalance: 0,
    totalDeposits: 0,
    upi: ''
};

const userNames = ["Shadow", "Viper", "Phoenix", "Ghost", "Raptor", "Blaze", "Fury", "Storm", "Titan", "Specter", "Wolf", "Cobra", "Reaper", "Dragon", "Hunter", "Knight", "Rogue", "Warlock", "Wizard", "Jester"];

export const LEADERBOARD_USERS: LeaderboardUser[] = userNames
  .map((name, index) => ({
    id: `user${index + 1}`,
    name: `${name}${Math.floor(100 + Math.random() * 900)}`,
    totalDeposits: Math.floor(Math.random() * 10000) + (index < 3 ? 15000 : 500),
    rank: 0, 
    avatar: `https://i.pravatar.cc/150?u=user${index + 1}`
  }))
  .sort((a, b) => b.totalDeposits - a.totalDeposits)
  .map((user, index) => ({ ...user, rank: index + 1 }));

export const NOTIFICATIONS: { id: string, title: string, message: string, date: string, read: boolean }[] = [];

// Generate mock participants for results
const generateParticipants = (count: number, prizePool: number): Participant[] => {
    const participants: Participant[] = [];
    // 60% for 1st, 30% for 2nd, 10% for 3rd
    const prizeDistribution = [0.6, 0.3, 0.1]; 
    
    for (let i = 1; i <= count; i++) {
        let prize = 0;
        if (i <= 3) {
            prize = Math.floor(prizePool * prizeDistribution[i-1]);
        }
        participants.push({
            id: `user-result-${i}`,
            name: `Player${100 + i}`,
            rank: i,
            prize: prize,
            avatar: `https://i.pravatar.cc/150?u=player${100+i}`
        });
    }
    return participants;
};

export const TOURNAMENT_RESULTS: TournamentResult[] = [
    {
        tournamentId: 't1',
        participants: generateParticipants(50, 5000),
    },
    {
        tournamentId: 't2',
        participants: generateParticipants(30, 3000),
    }
];
