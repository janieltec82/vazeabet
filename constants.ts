import { Match, User, Team, Prediction, Round } from './types';

// Banco de dados zerado para início do uso real

export const TEAMS: Record<string, Team> = {};

export const MOCK_ROUNDS: Round[] = [];

export const MOCK_MATCHES: Match[] = [];

export const MOCK_USERS: User[] = [
  // Mantemos apenas o Admin para permitir o gerenciamento inicial do sistema
  { 
    id: 'admin1', 
    name: 'Organizador (Admin)', 
    email: 'admin@varzea.com', 
    avatar: 'https://ui-avatars.com/api/?name=Admin&background=6366f1&color=fff', 
    points: 0, 
    exactScores: 0, 
    role: 'admin',
    password: '1234', // Senha inicial
    requiresPasswordChange: true // Deve trocar no primeiro login
  },
];

export const MOCK_PREDICTIONS: Prediction[] = [];