import React, { useState, useEffect } from 'react';
import { UserRole, User } from '../types';
import { User as UserIcon, ShieldCheck, KeyRound, Lock, ArrowRight, CheckCircle, LogIn, UserPlus } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[]; // Necessário para verificar credenciais
  onUpdateUser: (user: User) => void; // Para salvar a nova senha
}

type LoginStep = 
  | 'select-role' 
  | 'input-name' 
  | 'create-password' // Novo passo para registro
  | 'enter-user-password' // Novo passo para login user
  | 'admin-password' 
  | 'change-password';

export const Login: React.FC<LoginProps> = ({ onLogin, users, onUpdateUser }) => {
  const [step, setStep] = useState<LoginStep>('select-role');
  
  // States para Usuário
  const [name, setName] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [confirmUserPassword, setConfirmUserPassword] = useState('');
  const [targetUser, setTargetUser] = useState<User | null>(null);
  
  // States para Admin
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');

  // Efeito para carregar o último usuário salvo
  useEffect(() => {
    const savedName = localStorage.getItem('varzea_last_user');
    if (savedName) {
      setName(savedName);
    }
  }, []);

  // Passo 1 do User: Verificar se o nome existe
  const handleNameSubmit = () => {
    if (!name.trim()) {
      setError('Por favor, digite um nome.');
      return;
    }
    
    const customName = name.trim();
    // Busca exata (case insensitive)
    const existingUser = users.find(u => u.name.toLowerCase() === customName.toLowerCase() && u.role === 'user');

    if (existingUser) {
        setTargetUser(existingUser);
        setStep('enter-user-password');
        setError('');
    } else {
        setStep('create-password');
        setError('');
    }
  };

  // Passo 2A: Criar novo usuário com senha
  const handleRegisterUser = () => {
    if (userPassword.length < 4) {
        setError('A senha deve ter pelo menos 4 caracteres.');
        return;
    }
    if (userPassword !== confirmUserPassword) {
        setError('As senhas não coincidem.');
        return;
    }

    const customName = name.trim();
    const newUserId = customName.toLowerCase().replace(/\s/g, '-') || `user-${Date.now()}`;
    
    const newUser: User = {
        id: newUserId,
        name: customName,
        email: `${newUserId}@gmail.com`,
        // Avatar removido conforme solicitado
        points: 0,
        exactScores: 0,
        role: 'user',
        password: userPassword // Salva a senha criada
    };
    
    localStorage.setItem('varzea_last_user', customName); // Salva para a próxima vez
    onLogin(newUser);
  };

  // Passo 2B: Logar usuário existente com senha
  const handleLoginUser = () => {
      if (!targetUser) return;

      if (targetUser.password === userPassword) {
          localStorage.setItem('varzea_last_user', targetUser.name); // Salva para a próxima vez
          onLogin(targetUser);
      } else {
          setError('Senha incorreta.');
      }
  };

  // Verificação de senha do Admin
  const handleAdminPasswordCheck = () => {
    const adminUser = users.find(u => u.role === 'admin');
    
    if (!adminUser) {
        setError('Erro interno: Administrador não encontrado.');
        return;
    }

    if (password === adminUser.password) {
        if (adminUser.requiresPasswordChange) {
            setError('');
            setStep('change-password');
        } else {
            onLogin(adminUser);
        }
    } else {
        setError('Senha incorreta.');
    }
  };

  // Troca de senha do Admin
  const handleChangePassword = () => {
    if (newPassword.length < 4) {
        setError('A nova senha deve ter pelo menos 4 caracteres.');
        return;
    }
    if (newPassword === '1234') {
        setError('Você não pode usar a senha padrão.');
        return;
    }
    if (newPassword !== confirmPassword) {
        setError('As senhas não coincidem.');
        return;
    }

    const adminUser = users.find(u => u.role === 'admin');
    if (adminUser) {
        const updatedAdmin = {
            ...adminUser,
            password: newPassword,
            requiresPasswordChange: false
        };
        onUpdateUser(updatedAdmin); // Salva no App state
        onLogin(updatedAdmin); // Loga
    }
  };

  const handleBack = () => {
    setStep('select-role');
    setError('');
    // Não limpa o nome se ele veio do localStorage, mas limpa senhas
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setUserPassword('');
    setConfirmUserPassword('');
    setTargetUser(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-500 to-teal-700 flex flex-col items-center justify-center p-6 text-white">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-8 text-center animate-in fade-in zoom-in duration-300 relative overflow-hidden">
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-teal-600"></div>

        <div className="mb-6 flex justify-center">
            <div className="bg-emerald-100 p-4 rounded-full shadow-inner">
                {(step === 'select-role' || step.includes('user') || step === 'input-name' || step === 'create-password') && <UserIcon className="w-12 h-12 text-emerald-600" />}
                {(step === 'admin-password' || step === 'change-password') && <KeyRound className="w-12 h-12 text-indigo-600" />}
            </div>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-800 mb-2">VarzeaBet</h1>
        
        {/* STEP 1: SELECT ROLE */}
        {step === 'select-role' && (
          <>
            <p className="text-gray-500 mb-8">Onde o futebol amador vira coisa séria.</p>
            <div className="space-y-4">
                <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Como você deseja entrar?</p>
                
                <button 
                    onClick={() => setStep('input-name')}
                    className="w-full flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                    <UserIcon size={20} />
                    <span>Sou Apostador</span>
                </button>

                <button 
                    onClick={() => setStep('admin-password')}
                    className="w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3 px-4 rounded-lg transition-all shadow-sm group"
                >
                    <ShieldCheck size={20} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
                    <span>Sou Organizador</span>
                </button>
            </div>
          </>
        )}

        {/* STEP 2: USER NAME */}
        {step === 'input-name' && (
          <div className="animate-in slide-in-from-right duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Identifique-se, craque!</h2>
            <p className="text-sm text-gray-500 mb-6">Digite seu nome ou apelido.</p>
            
            <div className="text-left mb-4">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Seu Nome</label>
              <input 
                type="text"
                autoFocus
                placeholder="Ex: Canhotinha de Ouro"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-gray-800 placeholder-gray-300 transition-colors"
              />
              {error && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">{error}</p>}
            </div>

            <div className="space-y-3">
              <button 
                  onClick={handleNameSubmit}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-md"
              >
                  Continuar <ArrowRight size={16} />
              </button>
              
              <button 
                  onClick={handleBack}
                  className="text-sm text-gray-400 hover:text-gray-600 font-semibold underline decoration-2 underline-offset-2"
              >
                  Voltar
              </button>
            </div>
          </div>
        )}

        {/* STEP 3A: CREATE PASSWORD (NEW USER) */}
        {step === 'create-password' && (
            <div className="animate-in slide-in-from-right duration-300">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Novo Jogador!</h2>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-4 text-left">
                    <p className="text-xs text-emerald-800">
                        O nome <strong>{name}</strong> está disponível. Crie uma senha para proteger seus palpites.
                    </p>
                </div>

                <div className="text-left space-y-4 mb-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Crie sua Senha</label>
                        <input 
                            type="password"
                            value={userPassword}
                            onChange={(e) => setUserPassword(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-gray-800"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Confirme a Senha</label>
                        <input 
                            type="password"
                            value={confirmUserPassword}
                            onChange={(e) => {
                                setConfirmUserPassword(e.target.value);
                                setError('');
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && handleRegisterUser()}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-gray-800"
                        />
                    </div>
                    {error && <p className="text-red-500 text-xs font-medium">{error}</p>}
                </div>

                <button 
                    onClick={handleRegisterUser}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-md"
                >
                    <UserPlus size={16} /> Cadastrar e Entrar
                </button>
                <button 
                  onClick={handleBack}
                  className="mt-3 text-sm text-gray-400 hover:text-gray-600 font-semibold underline decoration-2 underline-offset-2"
                >
                  Voltar
              </button>
            </div>
        )}

        {/* STEP 3B: ENTER PASSWORD (EXISTING USER) */}
        {step === 'enter-user-password' && (
           <div className="animate-in slide-in-from-right duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Bem-vindo de volta!</h2>
            <p className="text-sm text-gray-500 mb-6">Olá, <strong>{targetUser?.name}</strong>. Digite sua senha.</p>

            <div className="text-left mb-6">
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Sua Senha</label>
                <div className="relative">
                    <Lock size={16} className="absolute left-3 top-3.5 text-gray-400" />
                    <input 
                        type="password"
                        autoFocus
                        value={userPassword}
                        onChange={(e) => {
                            setUserPassword(e.target.value);
                            setError('');
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handleLoginUser()}
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-gray-800 transition-colors"
                    />
                </div>
                {error && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">{error}</p>}
            </div>

            <button 
                onClick={handleLoginUser}
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-md"
            >
                <LogIn size={16} /> Entrar
            </button>
             <button 
                  onClick={handleBack}
                  className="mt-3 text-sm text-gray-400 hover:text-gray-600 font-semibold underline decoration-2 underline-offset-2"
              >
                  Não sou eu
              </button>
           </div>
        )}

        {/* STEP ADMIN: ADMIN PASSWORD */}
        {step === 'admin-password' && (
           <div className="animate-in slide-in-from-right duration-300">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Área Restrita</h2>
            <p className="text-sm text-gray-500 mb-6">Digite a senha do organizador.</p>

            <div className="text-left mb-6">
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Senha</label>
                <div className="relative">
                    <Lock size={16} className="absolute left-3 top-3.5 text-gray-400" />
                    <input 
                        type="password"
                        autoFocus
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                        }}
                        onKeyDown={(e) => e.key === 'Enter' && handleAdminPasswordCheck()}
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 text-gray-800 transition-colors"
                    />
                </div>
                {error && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">{error}</p>}
            </div>

            <div className="space-y-3">
              <button 
                  onClick={handleAdminPasswordCheck}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-md"
              >
                  Acessar Painel <ArrowRight size={16} />
              </button>
              
              <button 
                  onClick={handleBack}
                  className="text-sm text-gray-400 hover:text-gray-600 font-semibold underline decoration-2 underline-offset-2"
              >
                  Voltar
              </button>
            </div>
           </div>
        )}

        {/* STEP ADMIN: CHANGE PASSWORD (FIRST LOGIN) */}
        {step === 'change-password' && (
            <div className="animate-in slide-in-from-right duration-300">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Primeiro Acesso</h2>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-left">
                    <p className="text-xs text-amber-800 leading-relaxed">
                        Por segurança, você deve alterar a senha inicial <strong>1234</strong> antes de continuar.
                    </p>
                </div>

                <div className="text-left space-y-4 mb-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Nova Senha</label>
                        <input 
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 text-gray-800"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase mb-1 ml-1">Confirmar Senha</label>
                        <input 
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);
                                setError('');
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && handleChangePassword()}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 text-gray-800"
                        />
                    </div>
                    {error && <p className="text-red-500 text-xs font-medium">{error}</p>}
                </div>

                <button 
                    onClick={handleChangePassword}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-md"
                >
                    <CheckCircle size={16} /> Salvar e Entrar
                </button>
            </div>
        )}

        <p className="mt-8 text-[10px] text-gray-400">
           {step === 'select-role' ? 'Ao entrar, você concorda que o juiz nunca erra.' : 
            'Sistema de Palpites VárzeaBet'}
        </p>
      </div>
    </div>
  );
};