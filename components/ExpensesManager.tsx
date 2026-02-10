
import React, { useState } from 'react';
import { Expense, AppSettings } from '../types';
import { formatCurrency } from '../services/storage';

interface ExpensesManagerProps {
  expenses: Expense[];
  settings: AppSettings;
  onAddExpense: (description: string, amount: number) => void;
  onDeleteExpense: (id: string) => void;
}

const ExpensesManager: React.FC<ExpensesManagerProps> = ({ expenses, settings, onAddExpense, onDeleteExpense }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (description.trim() && !isNaN(numAmount) && numAmount > 0) {
      onAddExpense(description.trim(), numAmount);
      setDescription('');
      setAmount('');
    }
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form Section */}
      <div className="lg:col-span-1">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 sticky top-28">
          <h3 className="text-lg font-black text-gray-900 mb-6 uppercase tracking-wider">Nouvelle dépense</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Description</label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Facture électricité"
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 focus:border-rose-500 focus:ring-0 outline-none transition-all font-bold text-gray-700 bg-gray-50/30"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Montant ({settings.currency})</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-50 focus:border-rose-500 focus:ring-0 outline-none transition-all font-bold text-gray-700 bg-gray-50/30"
              />
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-rose-700 shadow-xl shadow-rose-100 transition-all flex items-center justify-center space-x-3 active:scale-95"
            >
              <i className="fas fa-plus"></i>
              <span>Enregistrer</span>
            </button>
          </form>
        </div>
      </div>

      {/* List Section */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-widest">Historique</h3>
            <div className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-black">
              Total: {formatCurrency(total, settings.currency)}
            </div>
          </div>
          <div className="overflow-y-auto max-h-[600px]">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Détails</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Montant</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-8 py-20 text-center text-gray-400">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-receipt text-2xl"></i>
                      </div>
                      <p className="font-bold text-gray-500 uppercase text-xs tracking-widest">Aucune dépense enregistrée.</p>
                    </td>
                  </tr>
                ) : (
                  expenses.sort((a,b) => b.date - a.date).map((exp) => (
                    <tr key={exp.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-8 py-5">
                        <p className="font-bold text-gray-800 leading-none mb-1">{exp.description}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{new Date(exp.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </td>
                      <td className="px-8 py-5 text-right font-black text-rose-600 whitespace-nowrap">
                        {formatCurrency(exp.amount, settings.currency)}
                      </td>
                      <td className="px-8 py-5 text-center">
                        <button
                          onClick={() => { if(confirm('Supprimer cette dépense ?')) onDeleteExpense(exp.id) }}
                          className="text-gray-300 hover:text-rose-500 p-3 rounded-xl hover:bg-rose-50 transition-colors"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpensesManager;
