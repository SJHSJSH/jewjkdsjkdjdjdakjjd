
import React, { useState } from 'react';
import { Due } from '../types';

interface ReceivePaymentProps {
  due: Due;
  onClose: () => void;
  onSave: (amount: number, mode: 'Cash' | 'Online') => void;
}

const ReceivePayment: React.FC<ReceivePaymentProps> = ({ due, onClose, onSave }) => {
  const [amount, setAmount] = useState(due.remainingAmount.toString());
  const [mode, setMode] = useState<'Cash' | 'Online'>('Cash');

  const addDigit = (d: string) => {
    if (amount === '0') setAmount(d);
    else setAmount(amount + d);
  };

  const removeDigit = () => {
    if (amount.length <= 1) setAmount('0');
    else setAmount(amount.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 flex flex-col justify-end animate-in fade-in duration-300">
      <div className="bg-white rounded-t-[2.5rem] p-8 space-y-8 animate-in slide-in-from-bottom-20 duration-500 shadow-2xl">
        <div className="flex justify-between items-center">
           <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Receive Payment</h3>
           <button onClick={onClose} className="text-slate-300 p-2"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
        </div>

        <div className="bg-slate-50 rounded-2xl py-8 flex flex-col items-center justify-center border border-slate-100">
           <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-slate-800">₹</span>
              <p className="text-4xl font-black text-slate-800 tracking-tighter">{Number(amount).toLocaleString()}</p>
           </div>
        </div>

        <div className="flex bg-slate-100 p-1.5 rounded-2xl">
           <button onClick={() => setMode('Cash')} className={`flex-1 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${mode === 'Cash' ? 'bg-[#1E3A8A] text-white shadow-md' : 'text-slate-400'}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg> Cash
           </button>
           <button onClick={() => setMode('Online')} className={`flex-1 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${mode === 'Online' ? 'bg-[#1E3A8A] text-white shadow-md' : 'text-slate-400'}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Online
           </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
           {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
             <KeyButton key={n} onClick={() => addDigit(n.toString())}>{n}</KeyButton>
           ))}
           <KeyButton onClick={removeDigit}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><path d="m18 9-6 6"/><path d="m12 9 6 6"/></svg>
           </KeyButton>
           <KeyButton onClick={() => addDigit('0')}>0</KeyButton>
           <KeyButton onClick={() => onSave(Number(amount), mode)} active>Done</KeyButton>
        </div>

        <button 
          onClick={() => onSave(Number(amount), mode)}
          className="w-full py-5 bg-[#4ED6A3] text-white rounded-2xl font-black text-base shadow-xl active:scale-95 transition-all"
        >
          Save
        </button>
      </div>
    </div>
  );
};

const KeyButton = ({ children, onClick, active }: { children: React.ReactNode; onClick: () => void; active?: boolean }) => (
  <button 
    onClick={onClick}
    className={`py-4 rounded-xl font-bold text-lg active:scale-95 transition-all flex items-center justify-center ${active ? 'bg-indigo-50 text-[#1E3A8A]' : 'bg-slate-50 text-slate-800'}`}
  >
    {children}
  </button>
);

export default ReceivePayment;
