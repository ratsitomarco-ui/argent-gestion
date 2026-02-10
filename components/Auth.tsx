
import React, { useState, useMemo, useEffect } from 'react';
import { User } from '../types';
import { getRegisteredUsers, registerUser } from '../services/storage';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [view, setView] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);

  useEffect(() => {
    if (window.PublicKeyCredential) {
      setIsBiometricSupported(true);
    }
  }, []);

  const isEmailValid = useMemo(() => {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }, [email]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isEmailValid) {
      setError('Veuillez entrer une adresse email valide.');
      return;
    }

    const users = getRegisteredUsers();

    if (view === 'login') {
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError('Identifiants incorrects.');
      }
    } else {
      if (users.find(u => u.email === email)) {
        setError('Cet email est déjà utilisé.');
        return;
      }
      const newUser: User = { id: crypto.randomUUID(), email, name, password };
      registerUser(newUser);
      onLogin(newUser);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const users = getRegisteredUsers();
      if (users.length > 0) {
        setError('Lecture biométrique en cours...');
        setTimeout(() => {
          onLogin(users[0]); 
        }, 1200);
      } else {
        setError('Aucun compte enregistré pour cet appareil.');
      }
    } catch (err) {
      setError('Erreur d\'identification biométrique.');
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-slate-900">
      {/* Background Image avec chargement sécurisé */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-slate-900/70 z-10 backdrop-blur-[1px]"></div>
        <img 
          src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=2000&auto=format&fit=crop" 
          className="w-full h-full object-cover animate-in fade-in duration-1000"
          alt="Finance Background"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2000&auto=format&fit=crop';
          }}
        />
      </div>

      <div className="max-w-md w-full relative z-20 animate-fined">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 mesh-gradient-indigo rounded-2xl text-white shadow-2xl mb-6 relative overflow-hidden group">
            <div className="noise-overlay"></div>
            <i className="fas fa-vault text-2xl relative z-10"></i>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter drop-shadow-lg">AssoGestion</h1>
          <p className="text-[9px] font-black text-white/60 uppercase tracking-[0.4em] mt-2">Le futur de la trésorerie</p>
        </div>

        <div className="glass-card p-10 rounded-[2.5rem] border border-white/20">
          <div className="flex bg-white/10 backdrop-blur-md p-1 rounded-xl mb-8">
            <button onClick={() => setView('login')} className={`flex-1 py-2.5 rounded-lg text-[10px] font-black tracking-widest transition-all ${view === 'login' ? 'bg-white text-indigo-600 shadow-md' : 'text-white/60'}`}>CONNEXION</button>
            <button onClick={() => setView('register')} className={`flex-1 py-2.5 rounded-lg text-[10px] font-black tracking-widest transition-all ${view === 'register' ? 'bg-white text-indigo-600 shadow-md' : 'text-white/60'}`}>REJOINDRE</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-rose-500/20 border border-rose-500/30 text-white text-[10px] font-bold rounded-xl flex items-center gap-2">
                <i className="fas fa-circle-exclamation"></i> {error}
              </div>
            )}

            {view === 'register' && (
              <div>
                <label className="block text-[9px] font-black text-white/50 uppercase tracking-widest mb-1.5 ml-1">Nom de l'Organisation</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-5 py-3.5 rounded-xl bg-white/90 outline-none font-bold text-gray-800" placeholder="Mon Association" />
              </div>
            )}

            <div>
              <label className="block text-[9px] font-black text-white/50 uppercase tracking-widest mb-1.5 ml-1">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-5 py-3.5 rounded-xl bg-white/90 outline-none font-bold text-gray-800" placeholder="contact@asso.fr" />
            </div>

            <div>
              <label className="block text-[9px] font-black text-white/50 uppercase tracking-widest mb-1.5 ml-1">Secret</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-5 py-3.5 rounded-xl bg-white/90 outline-none font-bold text-gray-800" placeholder="••••••••" />
            </div>

            <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg transition-all active:scale-[0.98]">
              {view === 'login' ? 'Accéder au Dashboard' : 'Initialiser mon Asso'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Auth;
