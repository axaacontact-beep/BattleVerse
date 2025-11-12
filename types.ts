export interface Tournament {
  id: string;
  name: string;
  entry: number;
  prize: number;
  joined: number;
  slots: number;
  banner: string;
  startAt: string;
  endAt: string;
  format: string;
  creator: string;
  gameName: string;
  gameMode: string;
  rules: string;
}

export interface JoinedTournament extends Tournament {
  gameId: string;
  gamePass: string;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'entry_fee';
  amount: number;
  note: string;
  date: string;
  status: 'approved' | 'pending' | 'rejected';
  transactionId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  totalBalance: number;
  winningBalance: number;
  depositBalance: number;
  totalDeposits: number;
  upi: string;
}

export interface LeaderboardUser {
    id: string;
    name: string;
    avatar?: string;
    totalDeposits: number;
    rank: number;
}

export interface SupportInfo {
  email?: string;
  phone?: string;
  message?: string;
}

export interface Participant {
    id: string;
    name: string;
    rank: number;
    prize: number;
    avatar?: string;
}

export interface TournamentResult {
    tournamentId: string;
    participants: Participant[];
}