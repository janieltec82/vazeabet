import React from 'react';
import { User } from '../types';
import { Medal, Crosshair } from 'lucide-react';

interface LeaderboardProps {
  users: User[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ users }) => {
  // Filter out admins and sort by points
  const sortedUsers = [...users]
    .filter(u => u.role !== 'admin')
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return b.exactScores - a.exactScores; // Tiebreaker: exact scores
    });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-emerald-600 p-4 text-white">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Medal size={20} />
          Classificação Geral
        </h2>
        <p className="text-emerald-100 text-xs mt-1">Quem paga o churrasco no final?</p>
      </div>
      
      <div className="divide-y divide-gray-100">
        <div className="bg-gray-50 px-4 py-2 flex text-[10px] text-gray-500 font-bold uppercase tracking-wider">
           <div className="w-8 text-center">#</div>
           <div className="flex-1">Apostador</div>
           <div className="text-right">Pontos</div>
        </div>
        
        {sortedUsers.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">
            Nenhum apostador pontuou ainda.
          </div>
        ) : (
          sortedUsers.map((user, index) => (
            <div key={user.id} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
              <div className={`flex-shrink-0 w-8 text-center font-bold ${
                index === 0 ? 'text-yellow-500 text-xl' : 
                index === 1 ? 'text-gray-400 text-lg' : 
                index === 2 ? 'text-amber-600 text-lg' : 'text-gray-400 text-sm'
              }`}>
                {index + 1}º
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                   <Crosshair size={12} /> {user.exactScores} na mosca
                </p>
              </div>

              <div className="text-right">
                <span className="block text-lg font-bold text-emerald-600 leading-none">{user.points}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};