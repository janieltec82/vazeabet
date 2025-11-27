import React, { useState } from 'react';
import { Team } from '../types';
import { X, Plus, Trash2, Shield, Image as ImageIcon, Check, Edit3, Save } from 'lucide-react';

interface TeamManagerProps {
  isOpen: boolean;
  onClose: () => void;
  teams: Team[];
  onAddTeam: (team: Team) => void;
  onUpdateTeam: (team: Team) => void;
  onDeleteTeam: (teamId: string) => void;
}

const COLOR_PALETTE = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-yellow-500', 
  'bg-lime-500', 'bg-green-500', 'bg-emerald-500', 'bg-teal-500', 
  'bg-cyan-500', 'bg-sky-500', 'bg-blue-500', 'bg-indigo-500', 
  'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500', 
  'bg-rose-500', 'bg-slate-800', 'bg-gray-500', 'bg-black'
];

export const TeamManager: React.FC<TeamManagerProps> = ({
  isOpen,
  onClose,
  teams,
  onAddTeam,
  onUpdateTeam,
  onDeleteTeam
}) => {
  const [name, setName] = useState('');
  const [logo, setLogo] = useState('');
  const [selectedColor, setSelectedColor] = useState('bg-gray-500');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Confirmação de exclusão state
  const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!name.trim()) {
      alert("O time precisa de um nome!");
      return;
    }

    if (editingId) {
        // Modo Edição
        const updatedTeam: Team = {
            id: editingId,
            name: name.trim(),
            logo: logo.trim() || `https://ui-avatars.com/api/?name=${name}&background=random`,
            color: selectedColor
        };
        onUpdateTeam(updatedTeam);
        handleCancelEdit(); // Limpa o form
    } else {
        // Modo Criação
        const newTeam: Team = {
            id: `team-${Date.now()}`,
            name: name.trim(),
            logo: logo.trim() || `https://ui-avatars.com/api/?name=${name}&background=random`,
            color: selectedColor
        };
        onAddTeam(newTeam);
        // Reset form apenas em adição
        setName('');
        setLogo('');
        setSelectedColor('bg-gray-500');
    }
  };

  const handleStartEdit = (team: Team) => {
    setEditingId(team.id);
    setName(team.name);
    setLogo(team.logo);
    setSelectedColor(team.color);
    setDeletingTeamId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setLogo('');
    setSelectedColor('bg-gray-500');
  };

  const handleConfirmDelete = (teamId: string) => {
      onDeleteTeam(teamId);
      setDeletingTeamId(null);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Shield className="text-indigo-600" size={20} />
              Gerenciar Times
            </h2>
            <p className="text-xs text-gray-500">Cadastre e edite os times da várzea.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Form */}
          <div className={`p-4 rounded-xl border transition-colors space-y-3 ${editingId ? 'bg-amber-50 border-amber-200' : 'bg-indigo-50 border-indigo-100'}`}>
             <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 flex justify-between items-center ${editingId ? 'text-amber-800' : 'text-indigo-800'}`}>
                {editingId ? 'Editando Time' : 'Novo Time'}
                {editingId && (
                    <button onClick={handleCancelEdit} className="text-[10px] underline hover:text-red-500">Cancelar</button>
                )}
             </h3>
             
             <div>
                <input
                  type="text"
                  placeholder="Nome do Time (Ex: Tabajara FC)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-indigo-500 ${editingId ? 'border-amber-200 focus:border-amber-500' : 'border-indigo-200'}`}
                />
             </div>

             <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <ImageIcon size={14} className="absolute left-2.5 top-3 opacity-50" />
                    <input
                      type="text"
                      placeholder="URL do Logo (Opcional)"
                      value={logo}
                      onChange={(e) => setLogo(e.target.value)}
                      className={`w-full pl-8 pr-3 py-2 rounded-lg border text-sm focus:outline-none focus:border-indigo-500 ${editingId ? 'border-amber-200 focus:border-amber-500' : 'border-indigo-200'}`}
                    />
                </div>
             </div>

             <div>
                <label className={`text-xs font-semibold block mb-1 ${editingId ? 'text-amber-800' : 'text-indigo-700'}`}>Cor do Uniforme</label>
                <div className="flex flex-wrap gap-2">
                    {COLOR_PALETTE.map(color => (
                        <button
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            className={`w-6 h-6 rounded-full ${color} shadow-sm transition-transform hover:scale-110 flex items-center justify-center ${selectedColor === color ? 'ring-2 ring-offset-1 ring-indigo-500' : ''}`}
                        >
                            {selectedColor === color && <Check size={12} className="text-white" />}
                        </button>
                    ))}
                </div>
             </div>

             <button 
                onClick={handleSubmit}
                className={`w-full text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm mt-2 ${editingId ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
             >
                {editingId ? <Save size={16} /> : <Plus size={16} />} 
                {editingId ? 'Salvar Alterações' : 'Cadastrar Time'}
             </button>
          </div>

          {/* List */}
          <div>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Times Cadastrados ({teams.length})</h3>
            <div className="space-y-2">
                {teams.map(team => (
                    <div key={team.id} className="relative flex items-center justify-between bg-white p-2 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                        
                        {/* Confirmation Overlay */}
                        {deletingTeamId === team.id && (
                           <div className="absolute inset-0 bg-red-50/95 z-10 flex items-center justify-center gap-2 animate-in fade-in duration-200">
                              <span className="text-red-700 text-xs font-bold">Excluir {team.name}?</span>
                              <button 
                                onClick={() => handleConfirmDelete(team.id)} 
                                className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs font-bold"
                              >
                                Sim
                              </button>
                              <button 
                                 onClick={() => setDeletingTeamId(null)}
                                 className="bg-white border border-gray-300 text-gray-600 px-2 py-1 rounded text-xs font-bold hover:bg-gray-50"
                              >
                                Não
                              </button>
                           </div>
                        )}

                        <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${team.color}`}>
                                {team.logo ? (
                                    <img src={team.logo} alt={team.name} className="w-full h-full object-cover rounded-full" onError={(e) => (e.currentTarget.style.display = 'none')} />
                                ) : (
                                    team.name.substring(0, 2).toUpperCase()
                                )}
                            </div>
                            <span className="text-sm font-semibold text-gray-800">{team.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <button 
                                onClick={() => handleStartEdit(team)}
                                className="p-1.5 text-gray-300 hover:text-indigo-500 hover:bg-indigo-50 rounded transition-colors"
                                title="Editar Time"
                            >
                                <Edit3 size={16} />
                            </button>
                            <button 
                                onClick={() => setDeletingTeamId(team.id)}
                                className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                                title="Excluir Time"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};