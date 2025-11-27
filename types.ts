export interface Team {
  id: string;
  name: string;
  logo: string; // URL or placeholder
  color: string;
}

export interface Round {
  id: string;
  name: string; // "Rodada 1", "Quartas de Final"
  status: 'open' | 'closed'; // Para controle visual
  createdAt?: string;
}

export interface Match {
  id: string;
  roundId: string;
  homeTeam: Team;
  awayTeam: Team;
  date: string;
  location: string;
  status: 'upcoming' | 'live' | 'finished';
  homeScore?: number; // Placar oficial
  awayScore?: number; // Placar oficial
}

export interface Prediction {
  matchId: string;
  homeScore: number | '';
  awayScore: number | '';
  userId: string;
}

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string; // Tornado opcional pois foi removido visualmente
  points: number;
  exactScores: number; // Number of exact predictions (cravar o placar)
  role: UserRole;
  password?: string; // Simulação de senha
  requiresPasswordChange?: boolean; // Flag para primeiro acesso
}

export enum Tab {
  MATCHES = 'MATCHES',
  FEED = 'FEED',
  MY_PREDICTIONS = 'MY_PREDICTIONS',
  LEADERBOARD = 'LEADERBOARD',
  RULES = 'RULES'
}