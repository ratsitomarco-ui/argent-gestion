
import React, { useState, useEffect } from 'react';
import { Member, Expense, AppSettings, User } from './types';
import { TOTAL_MONTHS, DEFAULT_SETTINGS } from './constants';
import { 
  loadMembers, saveMembers, 
  loadExpenses, saveExpenses, 
  loadSettings, saveSettings,
  loadUserSession, saveUserSession
} from './services/storage';
import Dashboard from './components/Dashboard';
import MemberList from './components/MemberList';
import ExpensesManager from './components/ExpensesManager';
import AddMemberModal from './components/AddMemberModal';
import SettingsModal from './components/SettingsModal';
import Auth from './components/Auth';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'members' | 'expenses'>('dashboard');
  const [isSyncing, setIsSyncing] = useState(false);

  // Auth initialization
  useEffect(() => {
    const session = loadUserSession();
    if (session) setCurrentUser(session);
  }, []);

  // Load user-specific data when logged in
  useEffect(() => {
    if (currentUser) {
      setMembers(loadMembers(currentUser.id));
      setExpenses(loadExpenses(currentUser.id));
      setSettings(loadSettings(currentUser.id));
    }
  }, [currentUser]);

  // Sync to storage
  useEffect(() => {
    if (currentUser) {
      saveMembers(members, currentUser.id);
      triggerSync();
    }
  }, [members, currentUser]);

  useEffect(() => {
    if (currentUser) {
      saveExpenses(expenses, currentUser.id);
      triggerSync();
    }
  }, [expenses, currentUser]);

  useEffect(() => {
    if (currentUser) {
      saveSettings(settings, currentUser.id);
      triggerSync();
    }
  }, [settings, currentUser]);

  const triggerSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 800);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    saveUserSession(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveUserSession(null);
    setActiveTab('dashboard');
  };

  const handleAddMember = (lastName: string, firstName: string) => {
    const newMember: Member = {
      id: crypto.randomUUID(),
      lastName: lastName.toUpperCase(),
      firstName,
      payments: new Array(TOTAL_MONTHS).fill(false),
      createdAt: Date.now()
    };
    setMembers(prev => [...prev, newMember]);
  };

  const handleToggleMonth = (memberId: string, monthIndex: number) => {
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        const newPayments = [...m.payments];
        newPayments[monthIndex] = !newPayments[monthIndex];
        return { ...m, payments: newPayments };
      }
      return m;
    }));
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers(prev => prev.filter(m => m.id !== memberId));
  };

  const handleAddExpense = (description: string, amount: number) => {
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      description,
      amount,
      date: Date.now()
    };
    setExpenses(prev => [...prev, newExpense]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <i className="fas fa-hand-holding-dollar text-xl"></i>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 tracking-tight leading-none">AssoGestion</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`}></span>
                <span className="text-[9px] text-gray-400 uppercase font-black tracking-widest">
                  {isSyncing ? 'Synchronisation...' : 'Données Cloud Synchro'}
                </span>
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex space-x-1 bg-gray-100 p-1 rounded-xl">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
              { id: 'members', label: 'Membres', icon: 'fa-users' },
              { id: 'expenses', label: 'Dépenses', icon: 'fa-receipt' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center space-x-2 ${
                  activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <i className={`fas ${tab.icon} text-xs`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-right">
              <p className="text-xs font-black text-gray-900 leading-none">{currentUser.name}</p>
              <button onClick={handleLogout} className="text-[10px] font-bold text-rose-500 uppercase tracking-tighter hover:underline">Déconnexion</button>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                title="Paramètres"
              >
                <i className="fas fa-cog text-xl"></i>
              </button>
              <button 
                onClick={handleLogout}
                className="lg:hidden p-2.5 text-rose-400 hover:bg-rose-50 rounded-xl"
              >
                <i className="fas fa-sign-out-alt text-xl"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Mobile Nav Tabs */}
        <div className="lg:hidden flex space-x-1 bg-gray-200/50 p-1.5 rounded-xl mb-8">
          {[
            { id: 'dashboard', label: 'Stats' },
            { id: 'members', label: 'Membres' },
            { id: 'expenses', label: 'Dépenses' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <Dashboard members={members} expenses={expenses} settings={settings} />
        )}
        
        {activeTab === 'members' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <h2 className="text-2xl font-bold text-gray-900">Membres & Paiements</h2>
                <div className="bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                  <span className="text-sm font-bold text-gray-900">{members.length}</span>
                  <span className="text-[10px] text-gray-400 ml-1 uppercase font-black">Membres</span>
                </div>
              </div>
              
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl text-sm font-bold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-100 transition-all active:scale-95"
              >
                <i className="fas fa-user-plus"></i>
                <span>Nouveau Membre</span>
              </button>
            </div>
            
            <MemberList 
              members={members} 
              settings={settings}
              onToggleMonth={handleToggleMonth} 
              onDeleteMember={handleDeleteMember} 
            />
          </div>
        )}

        {activeTab === 'expenses' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Gestion des Dépenses</h2>
            <ExpensesManager 
              expenses={expenses} 
              settings={settings}
              onAddExpense={handleAddExpense} 
              onDeleteExpense={handleDeleteExpense} 
            />
          </div>
        )}
      </main>

      {isModalOpen && (
        <AddMemberModal 
          onClose={() => setIsModalOpen(false)} 
          onAdd={handleAddMember} 
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          onClose={() => setIsSettingsOpen(false)}
          onSave={handleUpdateSettings}
        />
      )}
    </div>
  );
};

export default App;
