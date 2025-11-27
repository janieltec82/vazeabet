import React from 'react';
import { Prediction, Match } from '../types';
import { Trophy, Clock, XCircle, AlertCircle, Calendar } from 'lucide-react';

interface MyPredictionsProps {
  predictions: Prediction[]; // Apenas do usuário atual
  matches: Match[];
}

export const MyPredictions: React.FC<MyPredictionsProps> = ({ predictions, matches }) => {
  
  // Função auxiliar para calcular pontos (mesma lógica do App.tsx)
  const getPointsInfo = (match: Match, pred: Prediction) => {
    if (match.status !== 'finished' || match.homeScore === undefined || match.awayScore === undefined) {
        return { points: 0, label: 'Aguardando', color: 'bg-gray-100 text-gray-500', icon: <Clock size={14} /> };
    }

    const mH = match.homeScore;
    const mA = match.awayScore;
    const pH = Number(pred.homeScore);
    const pA = Number(pred.awayScore);

    if (isNaN(pH) || isNaN(pA)) return { points: 0, label: 'Inválido', color: 'bg-gray-100', icon: <XCircle size={14} /> };

    // 1. Placar Exato (10 pts)
    if (mH === pH && mA === pA) {
      return { points: 10, label: 'NA MOSCA!', color: 'bg-emerald-500 text-white', icon: <Trophy size={14} /> };
    }

    // Analisar vencedor
    const matchWinner = mH > mA ? 'home' : (mA > mH ? 'away' : 'draw');
    const predWinner = pH > pA ? 'home' : (pA > pH ? 'away' : 'draw');

    if (matchWinner === predWinner) {
      // 2. Vencedor e Gols (5 pts)
      if (mH === pH || mA === pA) {
        return { points: 5, label: 'Quase lá!', color: 'bg-blue-500 text-white', icon: <Trophy size={14} /> };
      }
      // 3. Apenas Vencedor (3 pts)
      return { points: 3, label: 'No caminho', color: 'bg-cyan-500 text-white', icon: <Trophy size={14} /> };
    }

    return { points: 0, label: 'Zebra!', color: 'bg-red-100 text-red-500', icon: <XCircle size={14} /> };
  };

  // Ordenar palpites por data do jogo (mais recente primeiro)
  const sortedPredictions = [...predictions].sort((a, b) => {
    const matchA = matches.find(m => m.id === a.matchId);
    const matchB = matches.find(m => m.id === b.matchId);
    if (!matchA || !matchB) return 0;
    return new Date(matchB.date).getTime() - new Date(matchA.date).getTime();
  });

  // Agrupar palpites por Data
  const groupedPredictions: Record<string, Prediction[]> = {};
  
  sortedPredictions.forEach(pred => {
    const match = matches.find(m => m.id === pred.matchId);
    if (match) {
        const dateKey = new Date(match.date).toLocaleDateString('pt-BR');
        if (!groupedPredictions[dateKey]) {
            groupedPredictions[dateKey] = [];
        }
        groupedPredictions[dateKey].push(pred);
    }
  });

  // Helper para formatar data bonita
  const getFriendlyDate = (dateStr: string) => {
    const today = new Date().toLocaleDateString('pt-BR');
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('pt-BR');
    
    if (dateStr === today) return 'Hoje';
    if (dateStr === yesterday) return 'Ontem';
    
    // Tenta formatar com dia da semana
    const [day, month, year] = dateStr.split('/');
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    const weekday = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
    
    return `${weekday}, ${dateStr}`;
  };

  if (sortedPredictions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl m-4 bg-gray-50">
        <AlertCircle size={48} className="mb-2 opacity-50" />
        <p className="text-sm font-medium">Você ainda não palpitou.</p>
        <p className="text-xs">Vá para a aba "Jogos" e dê seus chutes!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="bg-teal-600 rounded-xl p-6 text-white shadow-lg mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Trophy size={20} />
          Meus Palpites
        </h2>
        <p className="opacity-90 text-sm mt-1">Seu histórico de glórias e tropeços.</p>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedPredictions).map(([date, preds]) => (
            <div key={date}>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1 pl-1">
                    <Calendar size={12} />
                    {getFriendlyDate(date)}
                </h3>
                <div className="space-y-3">
                    {preds.map(pred => {
                        const match = matches.find(m => m.id === pred.matchId);
                        if (!match) return null;

                        const { points, label, color, icon } = getPointsInfo(match, pred);

                        return (
                            <div key={pred.matchId} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 relative overflow-hidden">
                                {/* Status Badge */}
                                <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${color}`}>
                                    {icon} {label} {points > 0 && `(+${points} pts)`}
                                </div>

                                <div className="text-[10px] text-gray-400 font-bold uppercase mb-2">
                                    {match.location} • {new Date(match.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </div>

                                {/* Times e Placar */}
                                <div className="flex items-center justify-between gap-2 mt-3">
                                    {/* Casa */}
                                    <div className="flex-1 flex flex-col items-center">
                                        <span className="text-xs font-bold text-gray-800 text-center leading-tight mb-1 h-8 flex items-center">{match.homeTeam.name}</span>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${match.homeTeam.color}`}>
                                            {match.homeTeam.name.substring(0, 2).toUpperCase()}
                                        </div>
                                    </div>

                                    {/* Placar Box */}
                                    <div className="flex flex-col items-center justify-center gap-1">
                                        <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                                            <span className="text-xl font-bold text-gray-800">{pred.homeScore}</span>
                                            <span className="text-gray-400 text-xs font-bold">x</span>
                                            <span className="text-xl font-bold text-gray-800">{pred.awayScore}</span>
                                        </div>
                                        
                                        {match.status === 'finished' && (
                                            <div className="text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                                                Final: {match.homeScore} x {match.awayScore}
                                            </div>
                                        )}
                                    </div>

                                    {/* Visitante */}
                                    <div className="flex-1 flex flex-col items-center">
                                        <span className="text-xs font-bold text-gray-800 text-center leading-tight mb-1 h-8 flex items-center">{match.awayTeam.name}</span>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${match.awayTeam.color}`}>
                                            {match.awayTeam.name.substring(0, 2).toUpperCase()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};