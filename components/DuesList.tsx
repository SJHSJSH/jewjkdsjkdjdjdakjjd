
import React, { useState, useMemo } from 'react';
import { AppState, Due } from '../types';
import ReceivePayment from './ReceivePayment';

interface DuesListProps {
  state: AppState;
  onBack: () => void;
  onReceivePayment: (dueId: string, amount: number, mode: 'Cash' | 'Online') => void;
}

const DuesList: React.FC<DuesListProps> = ({ state, onBack, onReceivePayment }) => {
  const [search, setSearch] = useState('');
  const [selectedDue, setSelectedDue] = useState<Due | null>(null);

  const pendingDues = useMemo(() => {
    return state.dues.filter(d => 
      d.status === 'Pending' && 
      (d.customerName.toLowerCase().includes(search.toLowerCase()) || d.customerPhone.includes(search))
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.dues, search]);

  const totalDue = useMemo(() => pendingDues.reduce((sum, d) => sum + d.remainingAmount, 0), [pendingDues]);
  
  const overdueCount = useMemo(() => {
    return pendingDues.filter(d => {
      const days = Math.floor((Date.now() - new Date(d.createdAt).getTime()) / 86400000);
      return days > 3;
    }).length;
  }, [pendingDues]);

  const overdueAmount = useMemo(() => {
    return pendingDues.filter(d => {
      const days = Math.floor((Date.now() - new Date(d.createdAt).getTime()) / 86400000);
      return days > 3;
    }).reduce((sum, d) => sum + d.remainingAmount, 0);
  }, [pendingDues]);

  return (
    <div className="animate-in fade-in duration-500 min-h-screen bg-[#F8F9FB] pb-32">
      <header className="p-6 flex items-center justify-center relative bg-white border-b border-slate-100">
        <button onClick={onBack} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800">
           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
        <h2 className="text-slate-800 font-extrabold tracking-tight">Dues</h2>
      </header>

      <div className="p-6 space-y-6">
        {/* Summary Card */}
        <div className="bg-[#1E3A8A] rounded-3xl p-6 shadow-indigo-glow text-center">
          <p className="text-white/60 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Total Due</p>
          <p className="text-3xl font-black text-white mb-6">₹{totalDue.toLocaleString()}</p>
          
          <div className="flex bg-white/5 rounded-2xl overflow-hidden divide-x divide-white/10">
            <div className="flex-1 p-3">
              <p className="text-red-400 text-[8px] font-black uppercase tracking-widest mb-1">Overdue</p>
              <p className="text-lg font-black text-red-400">₹{overdueAmount.toLocaleString()}</p>
            </div>
            <div className="flex-1 p-3">
              <p className="text-white/40 text-[8px] font-black uppercase tracking-widest mb-1">Customers</p>
              <p className="text-lg font-black text-white">{pendingDues.length}</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search customer"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-xl p-4 pl-12 text-sm font-bold shadow-sm focus:outline-none"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
        </div>

        {/* Due List */}
        <div className="space-y-4">
          {pendingDues.map(due => {
            const days = Math.floor((Date.now() - new Date(due.createdAt).getTime()) / 86400000);
            const isOverdue = days > 3;
            return (
              <div key={due.id} className="bg-white rounded-2xl p-5 shadow-card border border-slate-50 flex items-center justify-between active:scale-[0.98] transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-[#1E3A8A] font-black text-xs">
                    {due.customerName.substring(0, 1)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">{due.customerName}</h4>
                    <p className="text-[10px] font-medium text-slate-400 mt-0.5">Since {days} days ago</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{due.refType} #{due.refId}</p>
                  </div>
                </div>
                <div className="text-right space-y-2">
                  <p className="text-lg font-black text-slate-800">₹{due.remainingAmount.toLocaleString()}</p>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Pending</span>
                    <button 
                      onClick={() => setSelectedDue(due)}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${isOverdue ? 'bg-red-50 text-red-500 border-red-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}
                    >
                      {isOverdue ? '+ Overdue' : 'Receive'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-20 left-0 w-full p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs font-black uppercase tracking-widest text-slate-400">
         <span>Total Due</span>
         <span className="text-slate-800">₹{totalDue.toLocaleString()}</span>
      </div>

      {selectedDue && (
        <ReceivePayment 
          due={selectedDue} 
          onClose={() => setSelectedDue(null)} 
          onSave={(amount, mode) => {
            onReceivePayment(selectedDue.id, amount, mode);
            setSelectedDue(null);
          }}
        />
      )}
    </div>
  );
};

export default DuesList;
