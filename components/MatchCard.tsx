import React, { useState } from 'react';
import { Match, Prediction } from '../types';
import { Trophy, Save, Lock, Edit3, CheckCircle2, Clock, Trash2, AlertCircle } from 'lucide-react';

interface MatchCardProps {
  match: Match;
  savedPrediction?: Prediction;
  onSavePrediction: (prediction: Prediction) => void;
  onUpdateMatchResult?: (matchId: string, home: number, away: number) => void; // Apenas para admin
  onDeleteMatch?: (matchId: string) => void; // Apenas para admin
  isAdmin: boolean;
}

export const MatchCard: React.FC<MatchCardProps> = ({ 
  match, 
  savedPrediction, 
  onSavePrediction, 
  onUpdateMatchResult,
  onDeleteMatch,
  isAdmin 
}) => {
  // Estado inicial depende se é admin (vê placar real) ou user (vê seu palpite)
  const initialHome = isAdmin ? (match.homeScore ?? '') : (savedPrediction?.homeScore ?? '');
  const initialAway = isAdmin ? (match.awayScore ?? '') : (savedPrediction?.awayScore ?? '');

  const [homeScore, setHomeScore] = useState<number | ''>(initialHome);
  const [awayScore, setAwayScore] = useState<number | ''>(initialAway);
  
  const [isSaved, setIsSaved] = useState(false);
  const [isEditingResult, setIsEditingResult] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  // Lógica de tempo limite (30 min antes)
  const matchDate = new Date(match.date);
  const now = new Date();
  const lockTime = new Date(matchDate.getTime() - 30 * 60000); // 30 minutos antes
  const isTimeLocked = now > lockTime;

  const handleSave = () => {
    if (homeScore === '' || awayScore === '') return;
    
    if (isAdmin && onUpdateMatchResult) {
      onUpdateMatchResult(match.id, Number(homeScore), Number(awayScore));
      setIsEditingResult(false);
    } else {
      onSavePrediction({
        matchId: match.id,
        userId: 'currentUser', // No App.tsx isso é substituído pelo ID real
        homeScore: Number(homeScore),
        awayScore: Number(awayScore),
      });
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleConfirmDelete = () => {
    if (onDeleteMatch) {
      onDeleteMatch(match.id);
    }
    setIsConfirmingDelete(false);
  };

  const isFinished = match.status === 'finished';
  
  // O input está desabilitado se:
  // 1. Admin: Só habilita se clicar em editar.
  // 2. User: Desabilitado se jogo acabou OU passou do tempo limite.
  const isInputDisabled = isAdmin 
    ? !isEditingResult 
    : (isFinished || isTimeLocked);

  // Renderização do cabeçalho de status
  const renderStatus = () => {
    if (match.status === 'live') return <span className="flex items-center gap-1 text-red-600 font-bold animate-pulse">AO VIVO</span>;
    if (match.status === 'finished') return <span className="text-gray-600 font-bold">ENCERRADO</span>;
    
    // Status de tempo para apostas
    if (!isAdmin && isTimeLocked) {
        return <span className="text-amber-600 font-bold flex items-center gap-1"><Lock size={12}/> APOSTAS FECHADAS</span>;
    }

    return <span className="text-green-600 font-bold">{match.location}</span>;
  };

  return (
    <div className={`rounded-xl shadow-sm border overflow-hidden mb-4 relative ${isAdmin ? 'bg-slate-50 border-slate-200' : 'bg-white border-gray-100'}`}>
      {/* Admin Badge */}
      {isAdmin && (
        <div className="absolute top-0 left-0 bg-slate-800 text-white text-[10px] px-2 py-0.5 rounded-br-lg z-20">
          Visão do Organizador
        </div>
      )}

      {/* Delete Confirmation Overlay */}
      {isConfirmingDelete && (
        <div className="absolute inset-0 bg-red-50/95 z-30 flex flex-col items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
           <AlertCircle className="text-red-500 mb-2" size={32} />
           <p className="text-red-900 font-bold text-sm mb-1">Excluir este Jogo?</p>
           <p className="text-red-600 text-xs text-center mb-4 max-w-[200px]">
             Isso apagará o jogo e todos os palpites associados a ele.
           </p>
           <div className="flex gap-3">
             <button 
                onClick={() => setIsConfirmingDelete(false)}
                className="px-4 py-2 bg-white border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-50 transition-colors"
             >
                Cancelar
             </button>
             <button 
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
             >
                Sim, Excluir
             </button>
           </div>
        </div>
      )}

      {/* Date Header */}
      <div className="bg-gray-50/50 px-4 py-2 mt-2 text-xs text-gray-500 font-semibold uppercase tracking-wider flex justify-between items-center">
        <span>{matchDate.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
        {renderStatus()}
      </div>
      
      {/* Aviso de Fechamento */}
      {!isAdmin && !isFinished && !isTimeLocked && (
        <div className="bg-blue-50/50 px-4 py-1 text-[10px] text-blue-600 flex justify-center items-center gap-1">
             <Clock size={10} />
             Palpites até {lockTime.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})} (30min antes)
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          {/* Home Team */}
          <div className="flex flex-col items-center w-1/3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold mb-2 ${match.homeTeam.color} shadow-lg ring-2 ring-white`}>
                {match.homeTeam.name.substring(0, 2).toUpperCase()}
            </div>
            <span className="text-sm font-bold text-center leading-tight">{match.homeTeam.name}</span>
          </div>

          {/* Score/Inputs */}
          <div className="flex flex-col items-center justify-center w-1/3 relative">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="20"
                value={homeScore}
                disabled={isInputDisabled}
                onChange={(e) => setHomeScore(e.target.value ? parseInt(e.target.value) : '')}
                className={`w-10 h-10 text-center text-xl font-bold border-2 rounded-lg outline-none transition-colors 
                  ${isInputDisabled ? 'bg-gray-100 border-gray-200 text-gray-500' : 'bg-white border-gray-200 focus:border-emerald-500 text-gray-900'}
                  ${isAdmin && isEditingResult ? 'border-amber-400 focus:border-amber-500 bg-amber-50' : ''}
                `}
              />
              <span className="text-gray-400 font-bold text-sm">X</span>
              <input
                type="number"
                min="0"
                max="20"
                value={awayScore}
                disabled={isInputDisabled}
                onChange={(e) => setAwayScore(e.target.value ? parseInt(e.target.value) : '')}
                className={`w-10 h-10 text-center text-xl font-bold border-2 rounded-lg outline-none transition-colors 
                  ${isInputDisabled ? 'bg-gray-100 border-gray-200 text-gray-500' : 'bg-white border-gray-200 focus:border-emerald-500 text-gray-900'}
                  ${isAdmin && isEditingResult ? 'border-amber-400 focus:border-amber-500 bg-amber-50' : ''}
                `}
              />
            </div>
            
            {/* Label do que está sendo exibido */}
            <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wide font-medium">
              {isAdmin 
                ? (isFinished ? 'Resultado Final' : 'Aguardando') 
                : (isFinished ? 'Seu Palpite' : 'Seu Palpite')}
            </span>

            {/* Se o jogo acabou e é usuário, mostrar resultado real abaixo */}
            {!isAdmin && isFinished && (
               <div className="mt-1 text-xs font-bold text-gray-800 bg-gray-200 px-2 py-0.5 rounded">
                 Oficial: {match.homeScore} x {match.awayScore}
               </div>
            )}
          </div>

          {/* Away Team */}
          <div className="flex flex-col items-center w-1/3">
             <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold mb-2 ${match.awayTeam.color} shadow-lg ring-2 ring-white`}>
                {match.awayTeam.name.substring(0, 2).toUpperCase()}
            </div>
            <span className="text-sm font-bold text-center leading-tight">{match.awayTeam.name}</span>
          </div>
        </div>

        {/* Actions Area */}
        <div className="mt-6 flex flex-col gap-2">
          
          <div className="flex gap-2">
            {/* Botões Admin */}
            {isAdmin ? (
              <>
                 {/* Delete Button (Novo) */}
                 <button
                    onClick={() => setIsConfirmingDelete(true)}
                    className="py-2 px-3 bg-white border border-red-200 text-red-400 rounded-lg text-xs font-semibold hover:bg-red-50 hover:text-red-600 transition-colors flex items-center justify-center"
                    title="Excluir Jogo"
                 >
                    <Trash2 size={16} />
                 </button>

                {!isEditingResult ? (
                  <button
                    onClick={() => setIsEditingResult(true)}
                    className="flex-1 py-2 px-3 bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-300 transition-colors flex items-center justify-center gap-1"
                  >
                    <Edit3 size={16} /> Alterar Resultado
                  </button>
                ) : (
                  <button
                    onClick={handleSave}
                    className="flex-1 py-2 px-3 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600 transition-colors flex items-center justify-center gap-1 shadow-sm"
                  >
                    <CheckCircle2 size={16} /> Confirmar Placar
                  </button>
                )}
              </>
            ) : (
              /* Botões User */
              (!isFinished && !isTimeLocked) ? (
                <button
                  onClick={handleSave}
                  className={`flex-1 py-2 px-3 rounded-lg text-white text-xs font-semibold flex items-center justify-center gap-1 transition-all shadow-sm ${
                    isSaved ? 'bg-green-600' : 'bg-emerald-500 hover:bg-emerald-600'
                  }`}
                >
                  {isSaved ? <Trophy size={16} /> : <Save size={16} />}
                  {isSaved ? 'Salvo!' : 'Salvar Palpite'}
                </button>
              ) : (
                <div className="flex-1 py-2 px-3 bg-gray-100 text-gray-400 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-not-allowed">
                  <Lock size={16} /> {isTimeLocked && !isFinished ? 'Tempo Esgotado' : 'Palpites Encerrados'}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};