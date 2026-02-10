
import React from 'react';
import { Member, AppSettings } from '../types';
import { MONTH_NAMES } from '../constants';
import { formatCurrency } from '../services/storage';

interface MemberListProps {
  members: Member[];
  settings: AppSettings;
  onToggleMonth: (memberId: string, monthIndex: number) => void;
  onDeleteMember: (memberId: string) => void;
}

const MemberList: React.FC<MemberListProps> = ({ members, settings, onToggleMonth, onDeleteMember }) => {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-500">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Identité du Membre</th>
              {MONTH_NAMES.map((m, idx) => (
                <th key={idx} className="px-1 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                  {m.substring(0, 3)}
                </th>
              ))}
              <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Cotisation ({settings.currency})</th>
              <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {members.length === 0 ? (
              <tr>
                <td colSpan={15} className="px-6 py-24 text-center">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-users-slash text-3xl text-gray-200"></i>
                  </div>
                  <h4 className="text-gray-900 font-bold mb-1">Aucun membre pour le moment</h4>
                  <p className="text-sm text-gray-400">Commencez par ajouter des membres à votre association.</p>
                </td>
              </tr>
            ) : (
              members.map((member) => {
                const paidCount = member.payments.filter(p => p).length;
                
                return (
                  <tr key={member.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-sm mr-4 bg-indigo-600 shadow-lg shadow-indigo-100 transition-transform group-hover:scale-105">
                          {member.lastName[0]}{member.firstName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 leading-none mb-1 truncate">{member.lastName} {member.firstName}</p>
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">Membre actif</p>
                        </div>
                      </div>
                    </td>
                    
                    {member.payments.map((isPaid, idx) => (
                      <td key={idx} className="px-1 py-5 text-center">
                        <button
                          onClick={() => onToggleMonth(member.id, idx)}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                            isPaid 
                              ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-100' 
                              : 'bg-gray-100 text-gray-300 hover:bg-gray-200 hover:text-gray-400'
                          }`}
                          title={MONTH_NAMES[idx]}
                        >
                          <i className={`fas ${isPaid ? 'fa-check text-[10px]' : 'fa-minus text-[10px]'}`}></i>
                        </button>
                      </td>
                    ))}

                    <td className="px-6 py-5 text-right font-black text-gray-900 whitespace-nowrap">
                      {formatCurrency(paidCount * settings.monthlyFee, settings.currency)}
                    </td>

                    <td className="px-6 py-5 text-center">
                      <button 
                        onClick={() => { if(confirm(`Supprimer ${member.firstName} ${member.lastName} ?`)) onDeleteMember(member.id) }}
                        className="w-10 h-10 flex items-center justify-center rounded-xl text-gray-300 hover:text-rose-500 hover:bg-rose-50 transition-all mx-auto"
                        title="Supprimer"
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MemberList;
