import React, { useState } from 'react';
import { User } from '../types';
import { X, KeyRound, Save, Search, User as UserIcon, ShieldAlert, Trash2, Pencil, Check } from 'lucide-react';

interface UserManagerProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
}

export const UserManager: React.FC<UserManagerProps> = ({
  isOpen,
  onClose,
  users,
  onUpdateUser,
  onDeleteUser
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // State para Reset de Senha
  const [passwordResetUserId, setPasswordResetUserId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');

  // State para Renomear
  const [renamingUserId, setRenamingUserId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  // State para Confirmação de Exclusão
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  // Filtra apenas usuários comuns (não admins)
  const players = users.filter(u => u.role === 'user');
  
  const filteredPlayers = players.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handlers para Senha
  const handleStartPasswordReset = (userId: string) => {
    setPasswordResetUserId(userId);
    setRenamingUserId(null); // Fecha o outro modo se estiver aberto
    setDeletingUserId(null);
    setNewPassword('');
  };

  const handleSavePassword = (user: User) => {
    if (newPassword.length < 4) {
      alert("A senha deve ter pelo menos 4 caracteres.");
      return;
    }

    const updatedUser = { ...user, password: newPassword };
    onUpdateUser(updatedUser);
    setPasswordResetUserId(null);
    setNewPassword('');
    alert(`Senha de ${user.name} alterada com sucesso!`);
  };

  // Handlers para Renomear
  const handleStartRename = (user: User) => {
    setRenamingUserId(user.id);
    setPasswordResetUserId(null); // Fecha o outro modo se estiver aberto
    setDeletingUserId(null);
    setNewName(user.name);
  };

  const handleSaveName = (user: User) => {
    if (!newName.trim()) {
        alert("O nome não pode ser vazio.");
        return;
    }
    
    // Verifica se já existe alguém com esse nome (opcional, mas bom para evitar confusão)
    const nameExists = users.some(u => u.id !== user.id && u.name.toLowerCase() === newName.trim().toLowerCase());
    if (nameExists) {
        alert("Já existe um usuário com este nome.");
        return;
    }

    const updatedUser = { ...user, name: newName.trim() };
    onUpdateUser(updatedUser);
    setRenamingUserId(null);
    setNewName('');
  };

  // Handlers para Exclusão
  const handleStartDelete = (userId: string) => {
      setDeletingUserId(userId);
      setPasswordResetUserId(null);
      setRenamingUserId(null);
  }

  const handleConfirmDelete = () => {
      if (deletingUserId) {
          onDeleteUser(deletingUserId);
          setDeletingUserId(null);
      }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[90vh] relative">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <UserIcon className="text-indigo-600" size={20} />
              Gerenciar Apostadores
            </h2>
            <p className="text-xs text-gray-500">Renomear, resetar senhas e banir.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-100">
           <div className="relative">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Buscar apostador..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
           </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredPlayers.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
               <p className="text-sm">Nenhum apostador encontrado.</p>
            </div>
          ) : (
            filteredPlayers.map(player => (
              <div key={player.id} className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm flex flex-col gap-3 relative overflow-hidden">
                 
                 {/* Conteúdo Normal */}
                 <div className="flex items-center gap-3">
                    {/* Avatar removido */}
                    <div className="flex-1 min-w-0">
                       <p className="text-sm font-bold text-gray-800 truncate">{player.name}</p>
                       <p className="text-xs text-gray-400 truncate">Pontos: {player.points}</p>
                    </div>
                    
                    {/* Botões de Ação */}
                    {passwordResetUserId !== player.id && renamingUserId !== player.id && deletingUserId !== player.id && (
                        <div className="flex gap-1">
                          <button 
                              onClick={() => handleStartRename(player)}
                              className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                              title="Renomear Usuário"
                          >
                              <Pencil size={14} />
                          </button>
                          <button 
                              onClick={() => handleStartPasswordReset(player.id)}
                              className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                              title="Alterar Senha"
                          >
                              <KeyRound size={14} />
                          </button>
                          <button 
                              onClick={() => handleStartDelete(player.id)}
                              className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors border border-red-100"
                              title="Banir Usuário"
                          >
                              <Trash2 size={14} />
                          </button>
                        </div>
                    )}
                 </div>

                 {/* Área de Reset de Senha */}
                 {passwordResetUserId === player.id && (
                    <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 animate-in slide-in-from-top-2 duration-200">
                        <p className="text-xs text-amber-800 font-semibold mb-2 flex items-center gap-1">
                            <ShieldAlert size={12} /> Nova senha para {player.name}
                        </p>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                placeholder="Nova senha"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="flex-1 px-3 py-1.5 text-sm border border-amber-200 rounded-md focus:outline-none focus:border-amber-500"
                            />
                            <button 
                                onClick={() => handleSavePassword(player)}
                                className="px-3 py-1.5 bg-amber-500 text-white rounded-md text-xs font-bold hover:bg-amber-600 transition-colors flex items-center gap-1"
                            >
                                <Save size={14} />
                            </button>
                            <button 
                                onClick={() => setPasswordResetUserId(null)}
                                className="px-3 py-1.5 bg-white border border-gray-200 text-gray-600 rounded-md text-xs font-bold hover:bg-gray-50 transition-colors"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>
                 )}

                 {/* Área de Renomear */}
                 {renamingUserId === player.id && (
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 animate-in slide-in-from-top-2 duration-200">
                        <p className="text-xs text-blue-800 font-semibold mb-2 flex items-center gap-1">
                            <Pencil size={12} /> Alterar nome do apostador
                        </p>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className="flex-1 px-3 py-1.5 text-sm border border-blue-200 rounded-md focus:outline-none focus:border-blue-500"
                            />
                            <button 
                                onClick={() => handleSaveName(player)}
                                className="px-3 py-1.5 bg-blue-500 text-white rounded-md text-xs font-bold hover:bg-blue-600 transition-colors flex items-center gap-1"
                            >
                                <Check size={14} />
                            </button>
                            <button 
                                onClick={() => setRenamingUserId(null)}
                                className="px-3 py-1.5 bg-white border border-gray-200 text-gray-600 rounded-md text-xs font-bold hover:bg-gray-50 transition-colors"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>
                 )}

                 {/* Caixa de Confirmação de Exclusão (Sobreposto) */}
                 {deletingUserId === player.id && (
                     <div className="absolute inset-0 bg-red-50/95 backdrop-blur-[1px] flex flex-col items-center justify-center p-2 text-center animate-in fade-in duration-200 z-10">
                        <p className="text-red-800 font-bold text-sm mb-1">Tem certeza?</p>
                        <p className="text-red-600 text-[10px] mb-2 leading-tight">Apagar usuário e todos palpites.</p>
                        <div className="flex gap-2">
                            <button 
                                onClick={handleConfirmDelete}
                                className="px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded shadow-sm transition-colors"
                            >
                                Sim, Excluir
                            </button>
                            <button 
                                onClick={() => setDeletingUserId(null)}
                                className="px-4 py-1.5 bg-white border border-red-200 text-red-500 hover:bg-red-50 text-xs font-bold rounded transition-colors"
                            >
                                Cancelar
                            </button>
                        </div>
                     </div>
                 )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};