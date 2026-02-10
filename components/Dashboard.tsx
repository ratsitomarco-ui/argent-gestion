
import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Member, Expense, FinancialStats, AppSettings } from '../types';
import { MONTH_NAMES } from '../constants';
import { formatCurrency } from '../services/storage';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface DashboardProps {
  members: Member[];
  expenses: Expense[];
  settings: AppSettings;
}

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', 
  '#fb923c', '#facc15', '#4ade80', '#2dd4bf', 
  '#38bdf8', '#60a5fa', '#818cf8', '#a78bfa'
];

const Dashboard: React.FC<DashboardProps> = ({ members, expenses, settings }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const financialStats: FinancialStats = useMemo(() => {
    let totalContributions = 0;
    members.forEach(m => {
      const paidMonths = m.payments.filter(p => p).length;
      totalContributions += paidMonths * settings.monthlyFee;
    });
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    return {
      totalContributions,
      totalExpenses,
      currentBalance: totalContributions - totalExpenses
    };
  }, [members, expenses, settings]);

  const chartData = useMemo(() => {
    return MONTH_NAMES.map((name, index) => {
      const value = members.reduce((sum, m) => {
        return sum + (m.payments[index] ? settings.monthlyFee : 0);
      }, 0);
      const count = members.filter(m => m.payments[index]).length;
      return { 
        name: name, 
        shortName: name.substring(0, 3),
        value: value,
        count: count,
        percentage: members.length > 0 ? Math.round((count / members.length) * 100) : 0,
        color: COLORS[index % COLORS.length]
      };
    });
  }, [members, settings]);

  const activeChartData = useMemo(() => chartData.filter(d => d.value > 0), [chartData]);

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const dateNow = new Date().toLocaleDateString('fr-FR');
    
    const summaryData = [
      ["RAPPORT DE TRÉSORERIE ASSOCIATION"],
      ["Date d'extraction", dateNow],
      [],
      ["CATÉGORIE", "MONTANT TOTAL", "DEVISE"],
      ["Total Cotisations Reçues (+)", financialStats.totalContributions, settings.currency],
      ["Total Dépenses Effectuées (-)", financialStats.totalExpenses, settings.currency],
      ["SOLDE DE CAISSE RESTANT (=)", financialStats.currentBalance, settings.currency],
      [],
      ["MÉTRIQUES", ""],
      ["Nombre de membres", members.length, ""],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Synthèse");

    const contriHeader = ["NOM & PRÉNOM", ...MONTH_NAMES, `TOTAL (${settings.currency})` ];
    const contriRows = members.map(m => {
      const row: (string | number)[] = [`${m.lastName} ${m.firstName}`];
      m.payments.forEach(p => row.push(p ? "PAYÉ" : "NON PAYÉ"));
      row.push(m.payments.filter(p => p).length * settings.monthlyFee);
      return row;
    });
    const wsMembers = XLSX.utils.aoa_to_sheet([contriHeader, ...contriRows]);
    XLSX.utils.book_append_sheet(wb, wsMembers, "Cotisations");

    const expHeader = ["DATE", "DESCRIPTION", `MONTANT (${settings.currency})` ];
    const expRows = expenses.map(e => [
      new Date(e.date).toLocaleDateString('fr-FR'),
      e.description,
      e.amount
    ]);
    const wsExpenses = XLSX.utils.aoa_to_sheet([expHeader, ...expRows]);
    XLSX.utils.book_append_sheet(wb, wsExpenses, "Journal Dépenses");

    XLSX.writeFile(wb, `Rapport_Asso_${dateNow.replace(/\//g, '-')}.xlsx`);
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF('l', 'mm', 'a4'); 
      const dateStr = new Date().toLocaleDateString('fr-FR');
      
      doc.setFontSize(22);
      doc.setTextColor(79, 70, 229);
      doc.text('Rapport Financier - AssoGestion', 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Document généré le : ${dateStr}`, 14, 28);

      autoTable(doc, {
        startY: 35,
        head: [['Poste Budgétaire', 'Détails', 'Montant']],
        body: [
          ['RECETTES', 'Cotisations encaissées', formatCurrency(financialStats.totalContributions, settings.currency)],
          ['DÉPENSES', 'Total des charges', formatCurrency(financialStats.totalExpenses, settings.currency)],
          ['SOLDE', 'Trésorerie restante', formatCurrency(financialStats.currentBalance, settings.currency)],
        ],
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229] }
      });

      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.text('Suivi des cotisations par membre', 14, (doc as any).lastAutoTable.finalY + 15);
      
      const memberRows = members.map(m => [
        `${m.lastName} ${m.firstName}`,
        ...m.payments.map(p => p ? 'OK' : '-'),
        formatCurrency(m.payments.filter(p => p).length * settings.monthlyFee, settings.currency)
      ]);

      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Membre', ...MONTH_NAMES.map(m => m.substring(0, 3)), 'Total']],
        body: memberRows,
        styles: { fontSize: 7, halign: 'center' },
        headStyles: { fillColor: [79, 70, 229] },
        columnStyles: { 0: { halign: 'left', fontStyle: 'bold', cellWidth: 35 } }
      });

      doc.addPage();
      doc.setFontSize(16);
      doc.setTextColor(244, 63, 94);
      doc.text('Historique Complet des Dépenses', 14, 20);
      
      const expenseRows = expenses.map(e => [
        new Date(e.date).toLocaleDateString('fr-FR'),
        e.description,
        formatCurrency(e.amount, settings.currency)
      ]);

      autoTable(doc, {
        startY: 25,
        head: [['Date', 'Description / Motif', 'Montant Retiré']],
        body: expenseRows,
        headStyles: { fillColor: [244, 63, 94] }
      });

      doc.save(`Rapport_Details_${dateStr.replace(/\//g, '-')}.pdf`);
    } catch (err) {
      console.error("Erreur PDF:", err);
      alert("Une erreur est survenue lors de la création du PDF. Veuillez réessayer.");
    }
  };

  const recentExpenses = useMemo(() => {
    return [...expenses].sort((a, b) => b.date - a.date).slice(0, 8);
  }, [expenses]);

  return (
    <div className="dashboard-theme-bg -m-4 sm:-m-8 p-6 sm:p-12 rounded-[3rem] sm:rounded-[4.5rem] shadow-inner min-h-screen space-y-10 animate-fined">
      {/* Statistiques Globales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="relative group overflow-hidden mesh-gradient-indigo p-8 rounded-[2.5rem] shadow-2xl text-white transition-all hover:scale-[1.02]">
          <div className="noise-overlay"></div>
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Recettes Totales</p>
              <h3 className="text-4xl font-black mt-2 tracking-tighter">{formatCurrency(financialStats.totalContributions, settings.currency)}</h3>
              <div className="mt-4 flex items-center gap-2">
                <span className="bg-white/20 px-2 py-0.5 rounded-md text-[9px] font-bold">Membres Actifs: {members.length}</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20">
              <i className="fas fa-arrow-up-right-dots text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="relative group overflow-hidden mesh-gradient-rose p-8 rounded-[2.5rem] shadow-2xl text-white transition-all hover:scale-[1.02]">
          <div className="noise-overlay"></div>
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Dépenses Totales</p>
              <h3 className="text-4xl font-black mt-2 tracking-tighter">{formatCurrency(financialStats.totalExpenses, settings.currency)}</h3>
              <div className="mt-4 flex items-center gap-2">
                <span className="bg-white/20 px-2 py-0.5 rounded-md text-[9px] font-bold">Opérations: {expenses.length}</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20">
              <i className="fas fa-receipt text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="relative group overflow-hidden mesh-gradient-emerald p-8 rounded-[2.5rem] shadow-2xl text-white transition-all hover:scale-[1.02]">
          <div className="noise-overlay"></div>
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Trésorerie Actuelle</p>
              <h3 className="text-4xl font-black mt-2 tracking-tighter">{formatCurrency(financialStats.currentBalance, settings.currency)}</h3>
              <div className="mt-4 flex items-center gap-2">
                <span className="bg-white/20 px-2 py-0.5 rounded-md text-[9px] font-bold">Disponibilité immédiate</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20">
              <i className="fas fa-building-columns text-2xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Rapports Mensuels & Tendance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 glass-card p-10 rounded-[3.5rem] overflow-hidden">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h4 className="text-2xl font-black text-gray-900 tracking-tight">Performances Mensuelles</h4>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Comparaison des recettes par mois</p>
            </div>
            <div className="flex gap-2">
              <button onClick={handleExportExcel} className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors" title="Export Excel">
                <i className="fas fa-file-excel"></i>
              </button>
              <button onClick={handleExportPDF} className="p-3 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors" title="Export PDF">
                <i className="fas fa-file-pdf"></i>
              </button>
            </div>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="shortName" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }}
                  tickFormatter={(val) => `${val/1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-gray-100">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{data.name}</p>
                          <p className="text-lg font-black text-indigo-600">{formatCurrency(data.value, settings.currency)}</p>
                          <p className="text-[10px] font-bold text-gray-500">{data.count} Membres payés</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey="value" 
                  radius={[8, 8, 8, 8]} 
                  barSize={32}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.value > 0 ? entry.color : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 glass-card p-10 rounded-[3.5rem] flex flex-col items-center justify-center text-center">
          <h4 className="text-xl font-black text-gray-900 tracking-tight mb-8">Répartition des Recettes</h4>
          <div className="w-full h-[280px]">
            {activeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={activeChartData} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={70} 
                    outerRadius={100} 
                    dataKey="value" 
                    stroke="none"
                    paddingAngle={5}
                  >
                    {activeChartData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full space-y-4">
                <i className="fas fa-chart-pie text-5xl text-gray-100"></i>
                <p className="text-xs font-black text-gray-300 uppercase tracking-widest">Aucune donnée</p>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 w-full mt-6">
            <div className="bg-gray-50/50 p-4 rounded-2xl text-left border border-gray-100">
              <p className="text-[9px] font-black text-gray-400 uppercase">Solde Net</p>
              <p className="text-sm font-black text-indigo-600">{formatCurrency(financialStats.currentBalance, settings.currency)}</p>
            </div>
            <div className="bg-gray-50/50 p-4 rounded-2xl text-left border border-gray-100">
              <p className="text-[9px] font-black text-gray-400 uppercase">Taux Moy.</p>
              <p className="text-sm font-black text-indigo-600">
                {Math.round(activeChartData.reduce((acc, d) => acc + d.percentage, 0) / (activeChartData.length || 1))}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grille des mois et Détails Dépenses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 glass-card p-10 rounded-[3.5rem]">
          <h4 className="text-2xl font-black text-gray-900 tracking-tight mb-10">Rapports par mois</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            {chartData.map((data, idx) => (
              <div key={idx} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 transition-all hover:shadow-lg hover:border-indigo-100 group">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">{data.name}</p>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${data.percentage > 75 ? 'bg-emerald-50 text-emerald-500' : 'bg-amber-50 text-amber-500'}`}>
                    {data.percentage}%
                  </span>
                </div>
                <div className="flex items-end justify-between mb-4">
                  <h5 className="text-xl font-black text-gray-900">{data.count} <span className="text-[10px] text-gray-400 font-bold">/ {members.length}</span></h5>
                  <p className="text-[10px] font-bold text-gray-400">{formatCurrency(data.value, settings.currency)}</p>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${data.percentage > 75 ? 'bg-emerald-400' : 'bg-indigo-400'}`} 
                    style={{ width: `${data.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 glass-card p-10 rounded-[3.5rem]">
          <div className="flex items-center justify-between mb-10">
            <h4 className="text-2xl font-black text-gray-900 tracking-tight">Détails des Dépenses</h4>
            <div className="px-3 py-1 bg-rose-50 text-rose-500 rounded-full text-[10px] font-black uppercase tracking-widest">
              Récent
            </div>
          </div>
          
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {recentExpenses.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-receipt text-2xl text-gray-200"></i>
                </div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Aucun historique</p>
              </div>
            ) : (
              recentExpenses.map((exp) => (
                <div key={exp.id} className="flex items-center justify-between p-5 bg-white rounded-3xl border border-gray-100 transition-all hover:bg-gray-50/50">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center shadow-inner">
                      <i className="fas fa-file-invoice text-lg"></i>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm leading-none mb-1.5">{exp.description}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-gray-400 uppercase">{new Date(exp.date).toLocaleDateString('fr-FR')}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span className="text-[10px] font-bold text-rose-400 uppercase">Sortie</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-rose-500 text-base">-{formatCurrency(exp.amount, settings.currency)}</span>
                    <p className="text-[8px] font-black text-gray-300 uppercase mt-0.5">Approuvé</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
