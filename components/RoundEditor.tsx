import React, { useState, useEffect } from 'react';
import { Match, Round, Team } from '../types';
import { X, Plus, Trash2, Calendar, MapPin, Save, AlertCircle } from 'lucide-react';

interface RoundEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (roundName: string, matches: Match[]) => void;
  initialRound?: Round;
  existingMatches?: Match[];
  availableTeams: Team[];
}

export const RoundEditor: React.FC<RoundEditorProps> = ({
  isOpen,
  onClose,
  onSave,
  initialRound,
  existingMatches = [],
  availableTeams
}) => {
  const [roundName, setRoundName] = useState('');
  const [matches, setMatches] = useState<Match[]>([]);
  
  // Form State para novo jogo
  const [homeTeamId, setHomeTeamId] = useState<string>('');
  const [awayTeamId, setAwayTeamId] = useState<string>('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('Arena Várzea');

  // Confirmação de exclusão state
  const [deletingMatchId, setDeletingMatchId] = useState<string | null>(null);

  // Inicializa dados quando abre
  useEffect(() => {
    if (isOpen) {
      setRoundName(initialRound?.name || '');
      setMatches(existingMatches);
      
      // Reset form
      setHomeTeamId('');
      setAwayTeamId('');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDate(tomorrow.toISOString().split('T')[0]);
      setTime('16:00');
    }
  }, [isOpen, initialRound, existingMatches]);

  const handleAddMatch = () => {
    if (!homeTeamId || !awayTeamId || !date || !time || !location) {
      alert("Preencha todos os campos do jogo!");
      return;
    }

    if (homeTeamId === awayTeamId) {
      alert("Um time não pode jogar contra si mesmo (a menos que seja treino).");
      return;
    }

    const homeTeam = availableTeams.find(t => t.id === homeTeamId);
    const awayTeam = availableTeams.find(t => t.id === awayTeamId);

    if (!homeTeam || !awayTeam) {
        alert("Erro ao selecionar times.");
        return;
    }

    const newMatch: Match = {
      id: `m-temp-${Date.now()}`, // ID temporário
      roundId: initialRound?.id || 'temp', // Será corrigido no save
      homeTeam: homeTeam,
      awayTeam: awayTeam,
      date: new Date(`${date}T${time}:00`).toISOString(),
      location: location,
      status: 'upcoming'
    };

    setMatches([...matches, newMatch]);
    
    // Limpar seleção de times para facilitar próxima inserção
    setHomeTeamId('');
    setAwayTeamId('');
  };

  const handleRemoveMatch = (matchId: string) => {
    setMatches(matches.filter(m => m.id !== matchId));
    setDeletingMatchId(null);
  };

  const handleSave = () => {
    if (!roundName.trim()) {
      alert("A rodada precisa de um nome!");
      return;
    }
    if (matches.length === 0) {
      if (!window.confirm("Esta rodada não tem jogos. Deseja salvar mesmo assim?")) {
        return;
      }
    }
    onSave(roundName, matches);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {initialRound ? 'Editar Rodada' : 'Nova Rodada'}
            </h2>
            <p className="text-xs text-gray-500">Defina o nome e os jogos da rodada.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Nome da Rodada */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Nome da Rodada</label>
            <input
              type="text"
              value={roundName}
              onChange={(e) => setRoundName(e.target.value)}
              placeholder="Ex: Final do Campeonato"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors bg-gray-50 focus:bg-white"
            />
          </div>

          {/* Adicionar Jogo Form */}
          <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
            <h3 className="text-sm font-bold text-indigo-900 mb-4 flex items-center gap-2">
              <Plus size={16} /> Adicionar Jogo
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs font-semibold text-indigo-700 block mb-1">Time da Casa</label>
                <select 
                  value={homeTeamId} 
                  onChange={(e) => setHomeTeamId(e.target.value)}
                  className="w-full p-2 rounded border border-indigo-200 text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Selecione...</option>
                  {availableTeams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-indigo-700 block mb-1">Visitante</label>
                <select 
                  value={awayTeamId} 
                  onChange={(e) => setAwayTeamId(e.target.value)}
                  className="w-full p-2 rounded border border-indigo-200 text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Selecione...</option>
                  {availableTeams.map(t => (
                    <option key={t.id} value={t.id} disabled={t.id === homeTeamId}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                 <label className="text-xs font-semibold text-indigo-700 block mb-1">Data</label>
                 <div className="relative">
                    <Calendar size={14} className="absolute left-2.5 top-2.5 text-indigo-400" />
                    <input 
                      type="date" 
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-8 p-2 rounded border border-indigo-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                 </div>
              </div>
              <div>
                 <label className="text-xs font-semibold text-indigo-700 block mb-1">Horário</label>
                 <input 
                    type="time" 
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full p-2 rounded border border-indigo-200 text-sm focus:outline-none focus:border-indigo-500"
                 />
              </div>
            </div>

            <div className="mb-4">
               <label className="text-xs font-semibold text-indigo-700 block mb-1">Local</label>
               <div className="relative">
                  <MapPin size={14} className="absolute left-2.5 top-2.5 text-indigo-400" />
                  <input 
                    type="text" 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: Campo do Zé"
                    className="w-full pl-8 p-2 rounded border border-indigo-200 text-sm focus:outline-none focus:border-indigo-500"
                  />
               </div>
            </div>

            <button 
              onClick={handleAddMatch}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-bold transition-colors shadow-sm"
            >
              Confirmar Jogo
            </button>
          </div>

          {/* Lista de Jogos */}
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center justify-between">
              Jogos da Rodada <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs">{matches.length}</span>
            </h3>
            
            {matches.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
                <AlertCircle className="mx-auto text-gray-300 mb-2" size={32} />
                <p className="text-gray-400 text-sm">Nenhum jogo adicionado ainda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {matches.map((match, idx) => (
                  <div key={match.id || idx} className="relative flex items-center bg-white p-3 rounded-xl border border-gray-200 shadow-sm gap-3 overflow-hidden">
                    
                    {/* Confirmation Overlay */}
                    {deletingMatchId === match.id && (
                       <div className="absolute inset-0 bg-red-50/95 z-10 flex items-center justify-center gap-2 animate-in fade-in duration-200">
                          <span className="text-red-700 text-xs font-bold">Excluir?</span>
                          <button 
                            onClick={() => handleRemoveMatch(match.id)} 
                            className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs font-bold"
                          >
                            Sim
                          </button>
                          <button 
                             onClick={() => setDeletingMatchId(null)}
                             className="bg-white border border-gray-300 text-gray-600 px-2 py-1 rounded text-xs font-bold hover:bg-gray-50"
                          >
                            Não
                          </button>
                       </div>
                    )}

                    <div className="flex flex-col items-center w-12 shrink-0">
                      <span className="text-[10px] text-gray-400 font-bold uppercase">
                        {new Date(match.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        {new Date(match.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <div className="flex-1 flex items-center justify-center gap-3">
                       <span className="text-sm font-bold text-gray-800 text-right w-1/3 truncate">{match.homeTeam.name}</span>
                       <span className="text-xs text-gray-400 font-bold">vs</span>
                       <span className="text-sm font-bold text-gray-800 text-left w-1/3 truncate">{match.awayTeam.name}</span>
                    </div>

                    <button 
                      onClick={() => setDeletingMatchId(match.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remover Jogo"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex gap-3">
           <button 
             onClick={onClose}
             className="flex-1 py-3 text-gray-600 font-bold text-sm hover:bg-gray-200 rounded-lg transition-colors"
           >
             Cancelar
           </button>
           <button 
             onClick={handleSave}
             className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
           >
             <Save size={18} />
             {initialRound ? 'Salvar Alterações' : 'Criar Rodada'}
           </button>
        </div>

      </div>
    </div>
  );
};