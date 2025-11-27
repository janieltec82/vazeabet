import React from 'react';
import { Prediction, User, Match, Round } from '../types';
import { ScrollText } from 'lucide-react';

interface PredictionsListProps {
  predictions: Prediction[];
  users: User[];
  matches: Match[];
  rounds?: Round[]; // Opcional, mas ideal passar para filtrar a rodada atual
}

export const PredictionsList: React.FC<PredictionsListProps> = ({ predictions, users, matches, rounds = [] }) => {
  
  // 1. Determinar qual é a "Rodada Atual" (Mural Ativo)
  // Prioridade: Rodada Aberta > Última rodada criada (caso não tenha aberta, mostra a mais recente para não ficar vazio)
  const sortedRounds = [...rounds].sort((a, b) => {
     // Sort by createdAt desc if available, else id
     if (a.createdAt && b.createdAt) return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
     return b.id.localeCompare(a.id);
  });

  const activeRound = sortedRounds.find(r => r.status === 'open') || sortedRounds[0];

  // 2. Preparar dados para exibição
  const displayItems = predictions
    .map(pred => {
      const match = matches.find(m => m.id === pred.matchId);
      const user = users.find(u => u.id === pred.userId);
      return { pred, match, user };
    })
    // Filtrar: Remover palpites sem match/user, remover admins e APENAS RODADA ATUAL
    .filter(item => {
        if (!item.match || !item.user) return false;
        if (item.user.role === 'admin') return false;
        if (activeRound && item.match.roundId !== activeRound.id) return false;
        return true;
    })
    // 3. Ordenar: Do jogo mais recente para o mais antigo
    .sort((a, b) => {
        const timeA = new Date(a.match!.date).getTime();
        const timeB = new Date(b.match!.date).getTime();
        return timeB - timeA;
    });

  if (displayItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-gray-400">
        <ScrollText size={48} className="mb-2 opacity-50" />
        <p className="text-sm font-medium">Mural vazio.</p>
        <p className="text-xs text-center mt-1">
            {activeRound 
                ? `Nenhum palpite para ${activeRound.name} ainda.` 
                : 'Aguardando criação de rodadas.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="bg-indigo-600 rounded-xl p-6 text-white shadow-lg mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ScrollText size={20} />
          Mural da Galera
        </h2>
        <div className="flex justify-between items-end mt-1">
            <p className="opacity-90 text-sm">Palpites da rodada atual.</p>
            {activeRound && (
                <span className="text-[10px] bg-indigo-500/50 px-2 py-1 rounded text-indigo-100 font-bold uppercase tracking-wide border border-indigo-400/30">
                    {activeRound.name}
                </span>
            )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-12 bg-gray-50 px-4 py-2 border-b border-gray-100 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
            <div className="col-span-4">Apostador</div>
            <div className="col-span-6 text-center">Data & Jogo</div>
            <div className="col-span-2 text-right">Placar</div>
        </div>
        
        <div className="divide-y divide-gray-100">
          {displayItems.map(({ pred, match, user }, index) => {
            if (!user || !match) return null; // Type guard check
            
            const matchDate = new Date(match.date);
            const dateStr = matchDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            const timeStr = matchDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            
            // Verifica se o jogo tem resultado oficial
            const isFinished = match.status === 'finished' && match.homeScore !== undefined && match.awayScore !== undefined;

            return (
              <div key={`${pred.userId}-${pred.matchId}-${index}`} className="grid grid-cols-12 px-4 py-3 items-center hover:bg-gray-50 transition-colors">
                {/* Nome do Apostador */}
                <div className="col-span-4 pr-1">
                  <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                </div>

                {/* Info do Jogo e DATA */}
                <div className="col-span-6 flex flex-col items-center justify-center px-1">
                   {/* Data na linha */}
                   <div className="text-[9px] text-gray-400 font-medium mb-1 flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded-full">
                      {dateStr} <span className="text-gray-300">•</span> {timeStr}
                   </div>

                   <div className="flex items-center gap-1 w-full justify-center">
                      <span className="text-xs text-gray-600 font-medium truncate max-w-[45%] text-right">{match.homeTeam.name}</span>
                      <span className="text-[10px] text-gray-300">x</span>
                      <span className="text-xs text-gray-600 font-medium truncate max-w-[45%] text-left">{match.awayTeam.name}</span>
                   </div>
                </div>

                {/* Placar Palpitado e Oficial */}
                <div className="col-span-2 flex flex-col items-end justify-center gap-1">
                   {/* Palpite do Usuário */}
                   <div className="bg-gray-100 px-2 py-1 rounded text-center min-w-[3rem] shadow-sm border border-gray-200">
                      <span className="text-sm font-bold text-indigo-700">
                        {pred.homeScore}-{pred.awayScore}
                      </span>
                   </div>
                   
                   {/* Placar Oficial (Se existir) */}
                   {isFinished && (
                       <div className="text-[9px] font-bold text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded border border-gray-300 min-w-[3rem] text-center" title="Placar Oficial">
                           Final: {match.homeScore}-{match.awayScore}
                       </div>
                   )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};