
import React, { useMemo } from 'react';
import { AppState, Transaction } from '../types';

interface HomeProps {
  state: AppState;
  onAddSale: () => void;
  onAddRepair: () => void;
  onViewDues: () => void;
}

const Home: React.FC<HomeProps> = ({ state, onViewDues }) => {
  const today = new Date().toISOString().split('T')[0];

  const todayTransactions = useMemo(() => {
    return state.transactions.filter(tx => tx.timestamp.startsWith(today));
  }, [state.transactions, today]);

  const totalDueAmount = useMemo(() => {
    return state.dues.filter(d => d.status === 'Pending').reduce((sum, d) => sum + d.remainingAmount, 0);
  }, [state.dues]);

  const stats = useMemo(() => {
    return todayTransactions.reduce((acc, tx) => {
      if (tx.type === 'SALE') acc.sales += tx.totalRevenue;
      else acc.repairs += tx.totalRevenue;
      acc.profit += tx.totalProfit;
      if (tx.paymentMode === 'Cash') acc.cash += tx.totalRevenue;
      else if (tx.paymentMode === 'Due') { /* Do nothing for cash flow yet */ }
      else acc.online += tx.totalRevenue;
      return acc;
    }, { sales: 0, repairs: 0, profit: 0, cash: 0, online: 0 });
  }, [todayTransactions]);

  return (
    <div className="animate-in fade-in duration-500">
      <div className="indigo-header px-6 pt-6 pb-20 relative">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center overflow-hidden border border-white/10">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
             </div>
             <h1 className="text-white font-bold text-sm tracking-tight">I & U Mobile Shop</h1>
          </div>
          <div className="flex gap-4">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
            <div className="relative">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-blue-900"></div>
            </div>
          </div>
        </div>

        <div className="profit-gradient rounded-3xl p-6 text-center shadow-indigo-glow absolute left-6 right-6 bottom-[-60px] z-10">
          <p className="text-white/80 text-xs font-bold uppercase tracking-widest mb-2">Today's Profit</p>
          <div className="flex items-center justify-center gap-2 mb-2">
             <span className="text-white text-3xl font-bold">₹</span>
             <p className="text-4xl font-black text-white">{stats.profit.toLocaleString()}</p>
          </div>
          <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Updated live</p>
        </div>
      </div>

      <div className="px-6 pt-20 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <SummaryCard label="Today Sales" value={stats.sales} symbol="₹" />
          <SummaryCard label="Today Repairs" value={stats.repairs} symbol="₹" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <PaymentCard label="Cash" value={stats.cash} />
          <PaymentCard label="Online" value={stats.online} />
          <PaymentCard label="Due" value={totalDueAmount} alert={totalDueAmount > 0} onClick={onViewDues} />
        </div>

        <div className="space-y-4 pb-20">
          <h2 className="text-[#1E3A8A] font-extrabold text-sm uppercase tracking-widest ml-1">Today's Activity</h2>
          
          {todayTransactions.length === 0 ? (
            <div className="text-center py-10 text-slate-300 font-bold uppercase tracking-widest text-[10px]">No entries yet</div>
          ) : (
            <div className="space-y-3">
              {todayTransactions.map((tx) => (
                <div key={tx.id} className="bg-white p-4 rounded-2xl flex items-center justify-between shadow-card border border-slate-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-[#1E3A8A]">
                      {tx.type === 'SALE' ? <BagIcon /> : <ToolsIcon />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-800">{tx.type === 'SALE' ? 'Sale' : 'Repair'}</span>
                        <span className="text-[10px] font-medium text-slate-400">
                          {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-emerald-50 px-3 py-1.5 rounded-full flex items-center gap-1">
                    <span className="text-[10px] font-black text-emerald-600 tracking-tighter">+₹{tx.totalProfit.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const SummaryCard = ({ label, value, symbol }: { label: string; value: number; symbol: string }) => (
  <div className="bg-[#EBF1FF] p-4 rounded-2xl border border-white/50 shadow-soft">
    <p className="text-[#1E3A8A]/60 text-[10px] font-bold uppercase tracking-widest mb-1.5">{label}</p>
    <div className="flex items-baseline gap-1">
      <span className="text-[#1E3A8A] text-sm font-bold">{symbol}</span>
      <p className="text-lg font-black text-[#1E3A8A]">{value.toLocaleString()}</p>
    </div>
  </div>
);

const PaymentCard = ({ label, value, alert, onClick }: { label: string; value: number; alert?: boolean; onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className="bg-[#1E3A8A] p-3 rounded-2xl shadow-indigo-glow relative text-left active:scale-95 transition-transform"
  >
    <div className="flex justify-between items-start mb-1">
      <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest">{label}</p>
      {alert && <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>}
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-white/60 text-[10px] font-bold">₹</span>
      <p className="text-sm font-black text-white">{value.toLocaleString()}</p>
    </div>
  </button>
);

const BagIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
const ToolsIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>;

export default Home;
