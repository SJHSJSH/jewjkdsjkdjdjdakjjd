
import React, { useState, useMemo } from 'react';
import { AppState } from '../types';

interface ReportsProps {
  state: AppState;
  onBack: () => void;
}

const Reports: React.FC<ReportsProps> = ({ state, onBack }) => {
  const [filter, setFilter] = useState<'Today' | '7 Days' | 'Month'>('Month');

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    return state.transactions.filter(tx => {
      const txDate = new Date(tx.timestamp);
      if (filter === 'Today') return txDate.toDateString() === now.toDateString();
      if (filter === '7 Days') return txDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
    });
  }, [state.transactions, filter]);

  const summary = useMemo(() => {
    return filteredTransactions.reduce((acc, tx) => {
      if (tx.type === 'SALE') acc.salesRev += tx.totalRevenue;
      else acc.repairRev += tx.totalRevenue;
      acc.totalProfit += tx.totalProfit;
      return acc;
    }, { salesRev: 0, repairRev: 0, totalProfit: 0 });
  }, [filteredTransactions]);

  const salesPercentage = summary.salesRev + summary.repairRev === 0 ? 0 : (summary.salesRev / (summary.salesRev + summary.repairRev)) * 100;

  const topProfits = useMemo(() => {
    const map = new Map<string, { type: string, profit: number }>();
    filteredTransactions.forEach(tx => {
      if (tx.type === 'SALE') {
        tx.items.forEach(line => {
          const curr = map.get(line.itemName) || { type: 'SALE', profit: 0 };
          map.set(line.itemName, { type: 'SALE', profit: curr.profit + line.profit });
        });
      } else {
         const curr = map.get(tx.repairType) || { type: 'REPAIR', profit: 0 };
         map.set(tx.repairType, { type: 'REPAIR', profit: curr.profit + tx.totalProfit });
      }
    });
    return Array.from(map.entries()).sort((a, b) => b[1].profit - a[1].profit).slice(0, 5);
  }, [filteredTransactions]);

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header & Filter Section */}
      <div className="bg-[#1E3A8A] px-6 pt-6 pb-20 relative rounded-b-[40px]">
        <header className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="text-white">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          </button>
          <h2 className="text-white font-extrabold tracking-tight">Reports</h2>
          <div className="w-6"></div>
        </header>

        <div className="flex bg-[#172554] p-1 rounded-2xl border border-white/5">
          {(['Today', '7 Days', 'Month'] as const).map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-[#1E3A8A] text-white shadow-md' : 'text-slate-400'}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Profit Card with Segmented Bar */}
        <div className="bg-[#1E3A8A] rounded-3xl p-6 shadow-indigo-glow border border-white/10 absolute left-6 right-6 bottom-[-80px] z-10">
          <p className="text-white/60 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 text-center">Total Profit</p>
          <div className="flex items-center justify-center gap-2 mb-6">
             <span className="text-white text-3xl font-bold">₹</span>
             <p className="text-4xl font-black text-white">{summary.totalProfit.toLocaleString()}</p>
          </div>
          
          {/* Segmented Bar */}
          <div className="h-2 w-full bg-slate-100/10 rounded-full overflow-hidden flex mb-4">
             <div style={{ width: `${salesPercentage}%` }} className="bg-indigo-400 h-full transition-all"></div>
             <div style={{ width: `${100 - salesPercentage}%` }} className="bg-emerald-400 h-full transition-all opacity-50"></div>
          </div>
          
          <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest">
            <div className="flex items-center gap-2 text-white/60">
               <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
               Sales ₹{summary.salesRev.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 text-white/60">
               <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full opacity-50"></div>
               Repairs ₹{summary.repairRev.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pt-24 space-y-6 pb-20">
        {/* Top Profits Section */}
        <div className="bg-white rounded-2xl shadow-card border border-slate-50 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-50">
             <h3 className="text-[#1E3A8A] font-extrabold text-[10px] uppercase tracking-widest">Top Profits</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {topProfits.map(([name, data]) => (
              <div key={name} className="px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-[#1E3A8A]">
                    {data.type === 'SALE' ? <BagIcon /> : <ToolsIcon />}
                  </div>
                  <span className="font-bold text-xs text-slate-800">{name}</span>
                </div>
                <div className="bg-emerald-50 px-3 py-1 rounded-full">
                  <span className="text-[10px] font-black text-emerald-600">+₹{data.profit.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Margin Alerts Section */}
        <div className="bg-white rounded-2xl shadow-card border border-slate-50 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-50">
             <h3 className="text-[#1E3A8A] font-extrabold text-[10px] uppercase tracking-widest">Low Margin Alerts</h3>
          </div>
          <div className="divide-y divide-slate-50">
             <AlertItem name="Old Phone Case" profit={20} />
             <AlertItem name="Speaker Repair" profit={150} />
          </div>
        </div>

        <button className="w-full bg-[#1E3A8A] text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all">
          Export PDF
        </button>
      </div>
    </div>
  );
};

const AlertItem = ({ name, profit }: { name: string; profit: number }) => (
  <div className="px-5 py-4 flex items-center gap-4">
    <div className="w-6 h-6 bg-red-50 rounded-full flex items-center justify-center text-red-500">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    </div>
    <div className="flex-1">
       <span className="text-xs font-bold text-slate-800">{name}</span>
       <span className="text-[10px] text-slate-400 font-medium"> - ₹{profit} Profit</span>
    </div>
  </div>
);

const BagIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const ToolsIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>;

export default Reports;
