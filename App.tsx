import React, { useState } from 'react';
import { Tab, Match, Prediction, User, UserRole, Round, Team } from './types';
import { MOCK_MATCHES, MOCK_USERS, MOCK_PREDICTIONS, MOCK_ROUNDS, TEAMS } from './constants';
import { MatchCard } from './components/MatchCard';
import { Leaderboard } from './components/Leaderboard';
import { PredictionsList } from './components/PredictionsList';
import { MyPredictions } from './components/MyPredictions';
import { Login } from './components/Login';
import { RoundEditor } from './components/RoundEditor';
import { TeamManager } from './components/TeamManager';
import { UserManager } from './components/UserManager';
import { LayoutList, Trophy, BookOpen, LogOut, PlusCircle, ShieldAlert, ScrollText, CalendarPlus, Lock, Unlock, PenSquare, Shield, Users, Medal } from 'lucide-react';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // App Data State
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.MATCHES);
  
  // Teams State
  const [teams, setTeams] = useState<Team[]>(Object.values(TEAMS));

  const [rounds, setRounds] = useState<Round[]>(MOCK_ROUNDS);
  const [matches, setMatches] = useState<Match[]>(MOCK_MATCHES);
  
  // Lista global de palpites
  const [allPredictions, setAllPredictions] = useState<Prediction[]>(MOCK_PREDICTIONS);
  
  // Meus palpites
  const [myPredictions, setMyPredictions] = useState<Record<string, Prediction>>({});

  // Editor State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingRound, setEditingRound] = useState<Round | undefined>(undefined);
  const [editingRoundMatches, setEditingRoundMatches] = useState<Match[]>([]);

  // Team Manager State
  const [isTeamManagerOpen, setIsTeamManagerOpen] = useState(false);

  // User Manager State
  const [isUserManagerOpen, setIsUserManagerOpen] = useState(false);

  // Handler Login (Agora recebe o User completo e autenticado)
  const handleLogin = (user: User) => {
      // Se for usuário novo (não existe no array), adiciona
      const userExists = allUsers.find(u => u.id === user.id);
      if (!userExists) {
          setAllUsers(prev => [...prev, user]);
      }
      
      setCurrentUser(user);

      // Se for user comum, carrega palpites
      if (user.role === 'user') {
          const userPreds = allPredictions.filter(p => p.userId === user.id);
          const predsMap: Record<string, Prediction> = {};
          userPreds.forEach(p => predsMap[p.matchId] = p);
          setMyPredictions(predsMap);
      }
  };

  const handleUpdateUser = (updatedUser: User) => {
      setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      if (currentUser && currentUser.id === updatedUser.id) {
          setCurrentUser(updatedUser);
      }
  };

  const handleDeleteUser = (userId: string) => {
    // Confirmação movida para o componente UserManager para melhor UX
    
    // Remove usuário
    setAllUsers(prev => prev.filter(u => u.id !== userId));
    
    // Remove palpites do usuário
    setAllPredictions(prev => prev.filter(p => p.userId !== userId));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab(Tab.MATCHES);
    setMyPredictions({});
  };

  // User Action: Salvar Palpite
  const handleSavePrediction = (prediction: Prediction) => {
    if (!currentUser || currentUser.role === 'admin') return; // Admin não palpita
    
    setMyPredictions(prev => ({
      ...prev,
      [prediction.matchId]: { ...prediction, userId: currentUser.id }
    }));

    setAllPredictions(prev => {
      const filtered = prev.filter(p => !(p.userId === currentUser.id && p.matchId === prediction.matchId));
      return [...filtered, { ...prediction, userId: currentUser.id }];
    });
  };

  // Lógica de cálculo de pontuação
  const calculateUserPoints = (users: User[], matchesList: Match[], predictionsList: Prediction[]) => {
    return users.map(user => {
      if (user.role === 'admin') return user; // Ignora admin

      let points = 0;
      let exactScores = 0;
      const userPreds = predictionsList.filter(p => p.userId === user.id);

      userPreds.forEach(pred => {
        const match = matchesList.find(m => m.id === pred.matchId);
        
        // Só conta pontos se o jogo acabou e tem placar definido
        if (match && match.status === 'finished' && match.homeScore !== undefined && match.awayScore !== undefined) {
          const mH = match.homeScore;
          const mA = match.awayScore;
          const pH = Number(pred.homeScore);
          const pA = Number(pred.awayScore);

          if (isNaN(pH) || isNaN(pA)) return;

          // 1. Placar Exato (10 pts)
          if (mH === pH && mA === pA) {
            points += 10;
            exactScores++;
          } else {
            // Analisar vencedor
            const matchWinner = mH > mA ? 'home' : (mA > mH ? 'away' : 'draw');
            const predWinner = pH > pA ? 'home' : (pA > pH ? 'away' : 'draw');

            if (matchWinner === predWinner) {
              // Acertou o vencedor
              
              // 2. Vencedor e Gols (5 pts) - Acertou vencedor E gols de pelo menos um time
              if (mH === pH || mA === pA) {
                points += 5;
              } else {
                // 3. Apenas Vencedor (3 pts)
                points += 3;
              }
            }
          }
        }
      });

      return { ...user, points, exactScores };
    });
  };

  // Admin Action: Atualizar Resultado Oficial e Recalcular Ranking
  const handleUpdateMatchResult = (matchId: string, home: number, away: number) => {
    // 1. Atualiza lista de jogos
    const updatedMatches = matches.map(m => {
        if (m.id === matchId) {
            return {
                ...m,
                homeScore: home,
                awayScore: away,
                status: 'finished' as const
            };
        }
        return m;
    });
    setMatches(updatedMatches);

    // 2. Recalcula Ranking
    const updatedUsers = calculateUserPoints(allUsers, updatedMatches, allPredictions);
    setAllUsers(updatedUsers);
  };

  const handleDeleteMatch = (matchId: string) => {
    // Confirmação movida para o componente MatchCard
    
    // Remove o jogo
    const updatedMatches = matches.filter(m => m.id !== matchId);
    setMatches(updatedMatches);
    
    // Remove palpites
    const updatedPredictions = allPredictions.filter(p => p.matchId !== matchId);
    setAllPredictions(updatedPredictions);
    
    // Atualiza estado local
    setMyPredictions(prev => {
        const newState = { ...prev };
        delete newState[matchId];
        return newState;
    });

    // Recalcula Ranking (pois pontos podem ter sido removidos)
    const updatedUsers = calculateUserPoints(allUsers, updatedMatches, updatedPredictions);
    setAllUsers(updatedUsers);
  };

  const handleOpenCreateRound = () => {
    const openRound = rounds.find(r => r.status === 'open');
    if (openRound) {
        alert(`Não é possível criar uma nova rodada.\nA "${openRound.name}" ainda está ABERTA.\n\nPor favor, feche a rodada atual antes de abrir a próxima.`);
        return;
    }
    setEditingRound(undefined);
    setEditingRoundMatches([]);
    setIsEditorOpen(true);
  };

  const handleOpenEditRound = (round: Round) => {
    setEditingRound(round);
    const roundMatches = matches.filter(m => m.roundId === round.id);
    setEditingRoundMatches(roundMatches);
    setIsEditorOpen(true);
  };

  const handleSaveRoundData = (roundName: string, roundMatches: Match[]) => {
    if (editingRound) {
        const updatedRound = { ...editingRound, name: roundName };
        setRounds(prev => prev.map(r => r.id === editingRound.id ? updatedRound : r));
        setMatches(prev => {
            const otherMatches = prev.filter(m => m.roundId !== editingRound.id);
            const processedMatches = roundMatches.map(m => ({
                ...m,
                roundId: editingRound.id,
                id: m.id.startsWith('m-temp-') ? `m-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` : m.id
            }));
            return [...otherMatches, ...processedMatches];
        });

    } else {
        const newRoundId = `r-${Date.now()}`;
        const newRound: Round = {
            id: newRoundId,
            name: roundName,
            status: 'open',
            createdAt: new Date().toISOString()
        };
        setRounds(prev => [newRound, ...prev]);
        const processedMatches = roundMatches.map(m => ({
            ...m,
            roundId: newRoundId,
            id: `m-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
        }));
        setMatches(prev => [...processedMatches, ...prev]);
    }
  };

  const handleToggleRoundStatus = (roundId: string) => {
    setRounds(prev => prev.map(r => {
        if (r.id === roundId) {
            const newStatus = r.status === 'open' ? 'closed' : 'open';
            if (newStatus === 'open') {
                const otherOpen = prev.find(or => or.status === 'open' && or.id !== roundId);
                if (otherOpen) {
                    alert(`Já existe uma rodada aberta (${otherOpen.name}). Feche-a antes de reabrir esta.`);
                    return r;
                }
            }
            return { ...r, status: newStatus };
        }
        return r;
    }));
  };

  const handleAddTeam = (team: Team) => {
    setTeams(prev => [...prev, team]);
  };

  const handleUpdateTeam = (updatedTeam: Team) => {
    setTeams(prev => prev.map(t => t.id === updatedTeam.id ? updatedTeam : t));
  };

  const handleDeleteTeam = (teamId: string) => {
    // Confirmação movida para o TeamManager
    const isInUse = matches.some(m => m.homeTeam.id === teamId || m.awayTeam.id === teamId);
    if (isInUse) {
        alert("Não é possível excluir este time pois ele já possui jogos registrados.");
        return;
    }
    setTeams(prev => prev.filter(t => t.id !== teamId));
  };


  const renderContent = () => {
    switch (activeTab) {
      case Tab.MATCHES:
        // Ordena rodadas pela data de criação (mais recente primeiro)
        const sortedRounds = [...rounds].sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return dateB - dateA;
        });

        return (
          <div className="space-y-6 pb-24">
            {currentUser?.role === 'admin' ? (
                 <div className="bg-slate-800 rounded-2xl p-6 text-white shadow-lg mb-6 relative overflow-hidden">
                    <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
                        <ShieldAlert size={150} />
                    </div>
                    <h1 className="text-2xl font-bold mb-2">Painel do Organizador</h1>
                    <p className="opacity-80 text-sm mb-4">Gerencie rodadas, times e apostadores.</p>
                    
                    <div className="grid grid-cols-3 gap-2">
                        <button 
                            onClick={handleOpenCreateRound}
                            className="bg-slate-700 hover:bg-slate-600 py-2 px-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-colors border border-slate-600 h-16"
                        >
                            <PlusCircle size={20} /> Nova Rodada
                        </button>
                        <button 
                            onClick={() => setIsTeamManagerOpen(true)}
                            className="bg-slate-700 hover:bg-slate-600 py-2 px-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-colors border border-slate-600 h-16"
                        >
                            <Shield size={20} /> Times
                        </button>
                        <button 
                            onClick={() => setIsUserManagerOpen(true)}
                            className="bg-slate-700 hover:bg-slate-600 py-2 px-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-colors border border-slate-600 h-16"
                        >
                            <Users size={20} /> Apostadores
                        </button>
                    </div>
                 </div>
            ) : (
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg mb-6">
                    <h1 className="text-2xl font-bold mb-2 truncate">Olá, {currentUser?.name.split(' ')[0]}!</h1>
                    <p className="opacity-90 text-sm mb-4">Acerte o placar para subir no ranking.</p>
                    <div className="flex gap-4">
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 flex-1 text-center">
                            <span className="block text-2xl font-bold">{Object.keys(myPredictions).length}</span>
                            <span className="text-xs font-medium opacity-80">Seus Palpites</span>
                        </div>
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 flex-1 text-center">
                            <span className="block text-2xl font-bold">{currentUser?.points || 0}</span>
                            <span className="text-xs font-medium opacity-80">Pontos</span>
                        </div>
                    </div>
                </div>
            )}

            {sortedRounds.map(round => {
                const roundMatches = matches.filter(m => m.roundId === round.id);
                roundMatches.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                const isClosed = round.status === 'closed';

                if (roundMatches.length === 0 && currentUser?.role !== 'admin') return null;

                return (
                    <div key={round.id} className={`mb-8 ${isClosed ? 'opacity-75 grayscale-[0.5]' : ''}`}>
                         <div className="flex flex-col gap-2 mb-3 bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                            <div className="flex justify-between items-center">
                                <h3 className={`text-lg font-bold flex items-center gap-2 ${isClosed ? 'text-gray-500' : 'text-indigo-900'}`}>
                                    {round.name}
                                    {isClosed && <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full uppercase tracking-wider">Encerrada</span>}
                                </h3>
                                
                                {currentUser?.role === 'admin' && (
                                    <div className="flex items-center gap-1">
                                        <button 
                                            onClick={() => handleOpenEditRound(round)}
                                            className="p-2 text-gray-400 hover:text-indigo-600 rounded-full hover:bg-indigo-50 transition-colors"
                                            title="Editar Rodada e Jogos"
                                        >
                                            <PenSquare size={16} />
                                        </button>
                                        
                                        <button 
                                            onClick={() => handleToggleRoundStatus(round.id)}
                                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                                isClosed 
                                                ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' 
                                                : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100'
                                            }`}
                                            title={isClosed ? "Reabrir Rodada" : "Fechar Rodada"}
                                        >
                                            {isClosed ? <Unlock size={14} /> : <Lock size={14} />}
                                            {isClosed ? 'Reabrir' : 'Fechar'}
                                        </button>
                                    </div>
                                )}
                            </div>
                         </div>

                        {roundMatches.length === 0 ? (
                            <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                                <p className="text-gray-400 text-sm">Nenhum jogo nesta rodada.</p>
                            </div>
                        ) : (
                            roundMatches.map(match => (
                                <MatchCard
                                    key={match.id}
                                    match={match}
                                    savedPrediction={myPredictions[match.id]}
                                    onSavePrediction={handleSavePrediction}
                                    onUpdateMatchResult={handleUpdateMatchResult}
                                    onDeleteMatch={handleDeleteMatch}
                                    isAdmin={currentUser?.role === 'admin'}
                                />
                            ))
                        )}
                    </div>
                );
            })}
          </div>
        );
      case Tab.FEED:
        return (
          <PredictionsList 
            predictions={allPredictions} 
            users={allUsers} 
            matches={matches} 
          />
        );
      case Tab.MY_PREDICTIONS:
        return (
            <MyPredictions 
                predictions={Object.values(myPredictions)} 
                matches={matches}
            />
        );
      case Tab.LEADERBOARD:
        return <Leaderboard users={allUsers} />;
      case Tab.RULES:
        return (
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 pb-24">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BookOpen className="text-emerald-500" /> Regras do Bolão
            </h2>
            <ul className="space-y-4 text-sm text-gray-600">
                <li className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <strong className="text-amber-800 flex items-center gap-2 mb-1">
                        <CalendarPlus size={16} /> Fique Esperto!
                    </strong>
                    <p className="text-amber-700">As apostas encerram <strong>30 minutos</strong> antes do início de cada partida.</p>
                </li>
                <li className="flex gap-3 pt-2">
                    <span className="bg-emerald-100 text-emerald-800 font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0">10</span>
                    <p><strong className="text-gray-900">Placar Exato:</strong> Acertou na mosca o placar do jogo (Ex: chutou 2x1 e foi 2x1).</p>
                </li>
                <li className="flex gap-3">
                    <span className="bg-teal-100 text-teal-800 font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0">5</span>
                    <p><strong className="text-gray-900">Vencedor e Gols:</strong> Acertou o vencedor e os gols de um dos times.</p>
                </li>
                 <li className="flex gap-3">
                    <span className="bg-blue-100 text-blue-800 font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0">3</span>
                    <p><strong className="text-gray-900">Apenas Vencedor:</strong> Acertou quem ganhou, mas errou o placar.</p>
                </li>
            </ul>
          </div>
        );
      default:
        return null;
    }
  };

  if (!currentUser) {
      return (
        <Login 
            onLogin={handleLogin} 
            users={allUsers}
            onUpdateUser={handleUpdateUser}
        />
      );
  }

  return (
    <div className="bg-gray-50 min-h-screen max-w-md mx-auto shadow-2xl overflow-hidden border-x border-gray-100 flex flex-col">
      <header className="bg-white px-6 py-4 border-b border-gray-100 sticky top-0 z-20 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <div className={`${currentUser.role === 'admin' ? 'bg-indigo-600' : 'bg-emerald-600'} p-2 rounded-lg transition-colors`}>
                <Trophy className="text-white" size={18} />
            </div>
            <div className="min-w-0">
                <span className="text-lg font-bold tracking-tight text-gray-900 block leading-none truncate">Varzea<span className={`${currentUser.role === 'admin' ? 'text-indigo-600' : 'text-emerald-600'}`}>Bet</span></span>
                <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider truncate block">
                    {currentUser.role === 'admin' ? 'Modo Organizador' : 'Liga dos Amigos'}
                </span>
            </div>
        </div>
        <button 
            onClick={handleLogout}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-500 overflow-hidden border border-gray-300 flex items-center justify-center transition-colors shrink-0"
            title="Sair"
        >
           <LogOut size={14} />
        </button>
      </header>

      <main className="p-4 flex-1 overflow-y-auto">
        {renderContent()}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-3 flex justify-between items-center max-w-md mx-auto z-20 shadow-[0_-5px_10px_rgba(0,0,0,0.02)]">
        <button
          onClick={() => setActiveTab(Tab.MATCHES)}
          className={`flex-1 flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.MATCHES ? (currentUser.role === 'admin' ? 'text-indigo-600' : 'text-emerald-600') : 'text-gray-400 hover:text-gray-600'}`}
        >
          <LayoutList size={20} strokeWidth={activeTab === Tab.MATCHES ? 2.5 : 2} />
          <span className="text-[9px] font-medium">Jogos</span>
        </button>
        <button
          onClick={() => setActiveTab(Tab.FEED)}
          className={`flex-1 flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.FEED ? (currentUser.role === 'admin' ? 'text-indigo-600' : 'text-emerald-600') : 'text-gray-400 hover:text-gray-600'}`}
        >
          <ScrollText size={20} strokeWidth={activeTab === Tab.FEED ? 2.5 : 2} />
          <span className="text-[9px] font-medium">Mural</span>
        </button>
        
        {/* Nova Aba Meus Palpites */}
        {currentUser.role !== 'admin' && (
            <button
            onClick={() => setActiveTab(Tab.MY_PREDICTIONS)}
            className={`flex-1 flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.MY_PREDICTIONS ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
            <Medal size={20} strokeWidth={activeTab === Tab.MY_PREDICTIONS ? 2.5 : 2} />
            <span className="text-[9px] font-medium">Meus</span>
            </button>
        )}

        <button
          onClick={() => setActiveTab(Tab.LEADERBOARD)}
          className={`flex-1 flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.LEADERBOARD ? (currentUser.role === 'admin' ? 'text-indigo-600' : 'text-emerald-600') : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Trophy size={20} strokeWidth={activeTab === Tab.LEADERBOARD ? 2.5 : 2} />
          <span className="text-[9px] font-medium">Ranking</span>
        </button>
        <button
          onClick={() => setActiveTab(Tab.RULES)}
          className={`flex-1 flex flex-col items-center gap-1 transition-colors ${activeTab === Tab.RULES ? (currentUser.role === 'admin' ? 'text-indigo-600' : 'text-emerald-600') : 'text-gray-400 hover:text-gray-600'}`}
        >
          <BookOpen size={20} strokeWidth={activeTab === Tab.RULES ? 2.5 : 2} />
          <span className="text-[9px] font-medium">Regras</span>
        </button>
      </nav>

      <RoundEditor 
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveRoundData}
        initialRound={editingRound}
        existingMatches={editingRoundMatches}
        availableTeams={teams}
      />

      <TeamManager
        isOpen={isTeamManagerOpen}
        onClose={() => setIsTeamManagerOpen(false)}
        teams={teams}
        onAddTeam={handleAddTeam}
        onUpdateTeam={handleUpdateTeam}
        onDeleteTeam={handleDeleteTeam}
      />

      <UserManager 
        isOpen={isUserManagerOpen}
        onClose={() => setIsUserManagerOpen(false)}
        users={allUsers}
        onUpdateUser={handleUpdateUser}
        onDeleteUser={handleDeleteUser}
      />
    </div>
  );
};

export default App;