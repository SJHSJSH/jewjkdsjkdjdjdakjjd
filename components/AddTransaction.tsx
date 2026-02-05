
import React, { useState, useMemo } from 'react';
import { AppState, Transaction, Item, SaleLine, PaymentMode, Category, RepairPart, Repair } from '../types';
import { TRANSLATIONS, REPAIR_TYPES, CATEGORIES, PAYMENT_MODES } from '../constants';

interface AddTransactionProps {
  state: AppState;
  onSave: (tx: Transaction, customerName?: string) => void;
  onCancel: () => void;
  onAddItem: (item: Item) => void;
  onUpdateItemCost: (itemId: string, newCost: number) => void;
}

const AddTransaction: React.FC<AddTransactionProps> = ({ state, onSave, onCancel, onAddItem, onUpdateItemCost }) => {
  const [mode, setMode] = useState<'SELECT' | 'SALE' | 'REPAIR'>('SELECT');
  
  // Sale specific steps: SELECTION -> SUMMARY -> SUCCESS
  const [saleStep, setSaleStep] = useState<'SELECTION' | 'SUMMARY' | 'SUCCESS'>('SELECTION');
  const [lastSavedProfit, setLastSavedProfit] = useState(0);

  // Repair specific steps: CUSTOMER_TYPE -> DETAILS
  const [repairStep, setRepairStep] = useState<'CUSTOMER_TYPE' | 'DETAILS'>('CUSTOMER_TYPE');
  const [customerType, setCustomerType] = useState<'Walk-In' | 'Customer'>('Walk-In');
  
  const [saleItems, setSaleItems] = useState<SaleLine[]>([]);
  const [repairData, setRepairData] = useState({
    type: REPAIR_TYPES[0],
    repairingCharge: 0,
    parts: [] as RepairPart[],
    customerName: '',
    customerPhone: '',
    model: '',
    notes: ''
  });
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(state.lastPaymentMode);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');

  const t = TRANSLATIONS[state.language];

  const filteredItems = useMemo(() => {
    return state.items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [state.items, search, selectedCategory]);

  const addSaleItem = (item: Item) => {
    const existing = saleItems.find(si => si.itemId === item.id);
    if (existing) {
      setSaleItems(saleItems.map(si => si.itemId === item.id ? { ...si, qty: si.qty + 1, profit: (si.sellPrice - si.costPrice) * (si.qty + 1) } : si));
    } else {
      setSaleItems([...saleItems, {
        itemId: item.id,
        itemName: item.name,
        qty: 1,
        costPrice: item.defaultCostPrice,
        sellPrice: item.defaultSellPrice,
        profit: item.defaultSellPrice - item.defaultCostPrice
      }]);
    }
  };

  const updateSaleLine = (idx: number, updates: Partial<SaleLine>) => {
    const newItems = [...saleItems];
    const item = { ...newItems[idx], ...updates };
    item.profit = (item.sellPrice - item.costPrice) * item.qty;
    newItems[idx] = item;
    setSaleItems(newItems);
  };

  const totalSaleRevenue = saleItems.reduce((sum, item) => sum + (item.sellPrice * item.qty), 0);
  const totalSaleCost = saleItems.reduce((sum, item) => sum + (item.costPrice * item.qty), 0);
  const totalSaleProfit = totalSaleRevenue - totalSaleCost;

  const handleSaveSale = () => {
    if (saleItems.length === 0) return;
    if (paymentMode === 'Due' && !repairData.customerName) {
      alert("Customer name required for Due payment");
      return;
    }
    const profit = totalSaleProfit;
    onSave({
      id: Math.random().toString(36).substr(2, 9),
      type: 'SALE',
      timestamp: new Date().toISOString(),
      paymentMode,
      items: saleItems,
      totalRevenue: totalSaleRevenue,
      totalCost: totalSaleCost,
      totalProfit: totalSaleProfit
    }, repairData.customerName);
    setLastSavedProfit(profit);
    setSaleStep('SUCCESS');
  };

  const totalPartsCost = repairData.parts.reduce((sum, p) => sum + (p.cost * p.qty), 0);
  const totalRepairRevenue = Number(repairData.repairingCharge) + totalPartsCost;

  const handleSaveRepair = () => {
    if (paymentMode === 'Due' && !repairData.customerName) {
      alert("Customer name required for Due payment");
      return;
    }
    onSave({
      id: Math.random().toString(36).substr(2, 9),
      type: 'REPAIR',
      timestamp: new Date().toISOString(),
      repairType: repairData.type,
      model: repairData.model,
      customerPhone: repairData.customerPhone,
      repairingCharge: Number(repairData.repairingCharge),
      parts: repairData.parts,
      paymentMode,
      totalRevenue: totalRepairRevenue,
      totalCost: totalPartsCost,
      totalProfit: Number(repairData.repairingCharge),
      status: 'Completed'
    } as Repair, repairData.customerName);
  };

  if (mode === 'SELECT') {
    return (
      <div className="animate-in fade-in duration-500 min-h-screen bg-white">
        <header className="p-6 flex items-center justify-center relative">
          <button onClick={onCancel} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          </button>
          <h2 className="text-slate-800 font-extrabold tracking-tight">Add Entry</h2>
        </header>

        <div className="px-6 py-10 grid grid-cols-2 gap-6">
          <button 
            onClick={() => { setMode('SALE'); setSaleStep('SELECTION'); }}
            className="bg-[#FFF7F2] rounded-2xl p-6 flex flex-col items-center gap-4 shadow-sm border border-orange-100 active:scale-95 transition-all text-center"
          >
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-md">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#E67E22" strokeWidth="2.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            </div>
            <div>
              <span className="text-base font-black tracking-tight block text-slate-800">Add Sale</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Record product sales</span>
            </div>
          </button>
          <button 
            onClick={() => { setMode('REPAIR'); setRepairStep('CUSTOMER_TYPE'); }}
            className="bg-[#F2F6FF] rounded-2xl p-6 flex flex-col items-center gap-4 shadow-sm border border-blue-100 active:scale-95 transition-all text-center"
          >
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-md">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1E3A8A" strokeWidth="2.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            </div>
            <div>
              <span className="text-base font-black tracking-tight block text-slate-800">Add Repair</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Log repair services</span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'SALE') {
    if (saleStep === 'SELECTION') {
      return (
        <div className="animate-in fade-in duration-500 min-h-screen bg-[#F8F9FB] pb-32">
          <header className="p-6 flex items-center justify-center relative bg-white border-b border-slate-100">
            <button onClick={() => setMode('SELECT')} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            </button>
            <h2 className="text-slate-800 font-extrabold tracking-tight">Add Sale</h2>
          </header>

          <div className="p-5 space-y-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <input 
                  type="text" 
                  placeholder="Search item"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white border border-slate-100 rounded-xl p-4 pl-12 text-sm font-bold shadow-sm focus:outline-none"
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {filteredItems.map(item => (
                <button 
                  key={item.id}
                  onClick={() => addSaleItem(item)}
                  className="bg-white p-3 rounded-2xl shadow-sm border border-white flex flex-col items-center gap-2 active:scale-95 transition-all relative"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300">
                    {getItemIcon(item.category)}
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-extrabold text-slate-800 line-clamp-2">{item.name}</p>
                    <p className="text-[10px] font-black text-slate-400 mt-0.5">₹{item.defaultSellPrice}</p>
                  </div>
                  {saleItems.some(si => si.itemId === item.id) && (
                    <div className="absolute top-2 right-2 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                       <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4"><path d="M20 6L9 17L4 12"/></svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="fixed bottom-0 left-0 w-full p-5 bg-white border-t border-slate-100 z-50">
            <div className="flex justify-between items-center bg-slate-50 px-6 py-4 rounded-2xl mb-4">
               <span className="text-sm font-bold text-slate-400 tracking-tight">Subtotal</span>
               <span className="text-lg font-black text-slate-800">₹{totalSaleRevenue}</span>
            </div>
            <button 
              onClick={() => saleItems.length > 0 && setSaleStep('SUMMARY')}
              className="w-full bg-[#1E3A8A] text-white py-5 rounded-2xl font-black text-base active:scale-95 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
              disabled={saleItems.length === 0}
            >
              Next Step
            </button>
          </div>
        </div>
      );
    }

    if (saleStep === 'SUMMARY') {
      return (
        <div className="animate-in fade-in duration-500 min-h-screen bg-[#F8F9FB] pb-64">
          <header className="p-6 flex items-center justify-center relative bg-white border-b border-slate-100">
            <button onClick={() => setSaleStep('SELECTION')} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            </button>
            <h2 className="text-slate-800 font-extrabold tracking-tight">Add Sale</h2>
          </header>

          <div className="p-5 space-y-6">
            <div className="space-y-4">
              {saleItems.map((si, idx) => (
                <div key={idx} className="bg-white rounded-[1.5rem] border border-white p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-[#1E3A8A]">
                        {getItemIcon(state.items.find(i => i.id === si.itemId)?.category || 'Other')}
                      </div>
                      <span className="text-sm font-extrabold text-slate-800">{si.itemName}</span>
                    </div>
                    <div className="flex items-center gap-4 bg-slate-50 px-2 py-1 rounded-lg">
                      <button onClick={() => updateSaleLine(idx, { qty: Math.max(1, si.qty - 1) })} className="w-8 h-8 flex items-center justify-center text-slate-400 text-lg font-bold">−</button>
                      <span className="text-sm font-black text-slate-900 w-4 text-center">{si.qty}</span>
                      <button onClick={() => updateSaleLine(idx, { qty: si.qty + 1 })} className="w-8 h-8 flex items-center justify-center text-slate-400 text-lg font-bold">+</button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cost Price</span>
                       <span className="text-xs font-black text-slate-700">₹{si.costPrice}</span>
                    </div>
                    <div className="flex flex-col items-end">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Selling</span>
                       <div className="flex items-center gap-2">
                          <input 
                             type="number" 
                             value={si.sellPrice} 
                             onChange={(e) => updateSaleLine(idx, { sellPrice: Number(e.target.value) })}
                             className="w-16 text-right font-black text-xs text-slate-900 focus:outline-none bg-transparent"
                          />
                          <div className="bg-emerald-100 px-2 py-0.5 rounded-lg">
                            <span className="text-[9px] font-black text-emerald-600 tracking-tighter">+{si.profit}</span>
                          </div>
                       </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {paymentMode === 'Due' && (
              <div className="bg-white rounded-2xl p-5 shadow-card space-y-4 border border-red-50">
                 <h3 className="text-red-500 font-black text-[10px] uppercase tracking-widest">Customer Information</h3>
                 <input 
                   type="text" 
                   placeholder="Customer Name" 
                   value={repairData.customerName}
                   onChange={(e) => setRepairData({ ...repairData, customerName: e.target.value })}
                   className="w-full bg-slate-50 rounded-xl p-4 text-xs font-bold focus:outline-none"
                 />
                 <input 
                   type="text" 
                   placeholder="Phone Number" 
                   value={repairData.customerPhone}
                   onChange={(e) => setRepairData({ ...repairData, customerPhone: e.target.value })}
                   className="w-full bg-slate-50 rounded-xl p-4 text-xs font-bold focus:outline-none"
                 />
              </div>
            )}
          </div>

          <div className="fixed bottom-0 left-0 w-full p-6 bg-white border-t border-slate-100 z-50 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <span className="text-sm font-extrabold text-slate-400">Total Profit</span>
              <span className="text-2xl font-black text-emerald-500">+₹{totalSaleProfit.toLocaleString()}</span>
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {['Cash', 'eSewa', 'Khalti', 'Bank', 'Due'].map(mode => (
                <button 
                  key={mode} 
                  onClick={() => setPaymentMode(mode as PaymentMode)}
                  className={`flex-none px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${paymentMode === mode ? 'bg-[#1E3A8A] text-white shadow-md' : 'bg-slate-50 text-slate-400'}`}
                >
                  {getPaymentIcon(mode)} {mode}
                </button>
              ))}
            </div>

            <button 
              onClick={handleSaveSale}
              className="w-full py-5 bg-[#4ED6A3] text-white rounded-2xl font-black text-base active:scale-95 transition-all shadow-xl shadow-emerald-100"
            >
              Save Sale ₹{totalSaleRevenue.toLocaleString()}
            </button>
          </div>
        </div>
      );
    }

    if (saleStep === 'SUCCESS') {
      return (
        <div className="animate-in zoom-in-95 duration-500 min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center">
           <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-200">
             <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4"><path d="M20 6L9 17L4 12"/></svg>
           </div>
           <h2 className="text-2xl font-black text-slate-800 mb-8">Sale Saved!</h2>
           
           <div className="w-full bg-emerald-50 rounded-2xl p-6 mb-8 border border-emerald-100">
             <p className="text-xl font-black text-emerald-600">+₹{lastSavedProfit.toLocaleString()} Profit</p>
           </div>

           <div className="flex w-full gap-4 mb-32">
              <button className="flex-1 bg-slate-50 border border-slate-100 py-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-slate-600">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg> Print Receipt
              </button>
           </div>

           <button 
             onClick={() => {
                setSaleItems([]);
                setSaleStep('SELECTION');
             }}
             className="w-full py-5 bg-[#1E3A8A] text-white rounded-2xl font-black text-base shadow-xl"
           >
             Add Another Sale
           </button>
        </div>
      );
    }
  }

  // REPAIR FLOW: Step 1 (Customer Selection)
  if (mode === 'REPAIR' && repairStep === 'CUSTOMER_TYPE') {
    return (
      <div className="animate-in fade-in duration-500 min-h-screen bg-[#F8F9FB]">
        <header className="p-6 flex items-center justify-center relative bg-white border-b border-slate-100">
          <button onClick={() => setMode('SELECT')} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          </button>
          <h2 className="text-slate-800 font-extrabold tracking-tight">New Repair</h2>
        </header>

        <div className="p-6 space-y-6">
          <button 
            onClick={() => { setCustomerType('Walk-In'); setRepairStep('DETAILS'); }}
            className={`w-full bg-white p-6 rounded-2xl border-2 transition-all flex items-center justify-between group shadow-sm ${customerType === 'Walk-In' ? 'border-[#4ED6A3] bg-emerald-50/20' : 'border-transparent'}`}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <div className="text-left">
                <h3 className="font-extrabold text-slate-800">Walk-In Customer</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Guest entry, no record</p>
              </div>
            </div>
          </button>
          
          <button 
            onClick={() => { setCustomerType('Customer'); setRepairStep('DETAILS'); }}
            className={`w-full bg-white p-6 rounded-2xl border-2 transition-all flex items-center justify-between group shadow-sm border-transparent hover:border-blue-200`}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </div>
              <div className="text-left">
                <h3 className="font-extrabold text-slate-800">Registered Customer</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Existing record, history kept</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'REPAIR' && repairStep === 'DETAILS') {
    return (
      <div className="animate-in fade-in duration-500 min-h-screen bg-[#F8F9FB] pb-64">
        <header className="p-6 flex items-center justify-center relative bg-white border-b border-slate-100">
          <button onClick={() => setRepairStep('CUSTOMER_TYPE')} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-800">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          </button>
          <h2 className="text-slate-800 font-extrabold tracking-tight">New Repair</h2>
        </header>

        <div className="p-5 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {REPAIR_TYPES.map(type => (
              <button 
                key={type}
                onClick={() => setRepairData({ ...repairData, type })}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${repairData.type === type ? 'bg-indigo-50 border-indigo-200 text-[#1E3A8A]' : 'bg-white border-transparent text-slate-400'}`}
              >
                <span className="text-[10px] font-bold">{type}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-card space-y-4">
              <input 
                type="text" 
                placeholder="Model name" 
                value={repairData.model}
                onChange={(e) => setRepairData({ ...repairData, model: e.target.value })}
                className="w-full bg-slate-50 rounded-xl p-3 text-sm font-bold text-slate-800 focus:outline-none" 
              />
              <input 
                type="text" 
                placeholder="Customer Name" 
                value={repairData.customerName}
                onChange={(e) => setRepairData({ ...repairData, customerName: e.target.value })}
                className="w-full bg-slate-50 rounded-xl p-3 text-sm font-bold text-slate-800 focus:outline-none" 
              />
              <input 
                type="text" 
                placeholder="Phone" 
                value={repairData.customerPhone}
                onChange={(e) => setRepairData({ ...repairData, customerPhone: e.target.value })}
                className="w-full bg-slate-50 rounded-xl p-3 text-sm font-bold text-slate-800 focus:outline-none" 
              />
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-card flex justify-between items-center">
               <span className="text-sm font-extrabold text-slate-800">Repairing Charge</span>
               <div className="flex items-center gap-2">
                 <span className="text-lg font-black text-slate-800">₹</span>
                 <input 
                   type="number" 
                   value={repairData.repairingCharge || ''} 
                   onChange={(e) => setRepairData({ ...repairData, repairingCharge: Number(e.target.value) })}
                   className="w-20 text-right text-lg font-black text-slate-800 focus:outline-none bg-transparent"
                 />
               </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 w-full p-6 bg-white border-t border-slate-100 z-50 space-y-4 shadow-2xl">
           <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
             {['Cash', 'eSewa', 'Khalti', 'Bank', 'Due'].map(mode => (
               <button 
                key={mode} 
                onClick={() => setPaymentMode(mode as PaymentMode)}
                className={`flex-none px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all ${paymentMode === mode ? 'bg-[#1E3A8A] text-white shadow-md' : 'bg-slate-50 text-slate-400'}`}
               >
                 {getPaymentIcon(mode)} {mode}
               </button>
             ))}
           </div>
           <button 
            onClick={handleSaveRepair}
            className="w-full py-5 bg-[#4ED6A3] text-white rounded-2xl font-black text-base active:scale-95 transition-all shadow-xl"
           >
             Save Repair ₹{totalRepairRevenue}
           </button>
        </div>
      </div>
    );
  }

  return null;
};

const getItemIcon = (category: string) => {
  switch (category) {
    case 'Mobile': return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg>;
    case 'Charger': return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="6" y="7" width="12" height="10" rx="2"/><path d="M22 12h-4"/><path d="M2 12h4"/><path d="M12 2v5"/><path d="M12 17v5"/></svg>;
    case 'Cover': return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 6v12M12 6h2M12 18h-2"/></svg>;
    default: return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>;
  }
};

const getPaymentIcon = (mode: string) => {
  switch (mode) {
    case 'Cash': return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>;
    case 'eSewa': return <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full"></div>;
    case 'Khalti': return <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full"></div>;
    case 'Due': return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>;
    default: return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 10h18"/><path d="M7 15h.01"/><path d="M11 15h.01"/><rect x="3" y="5" width="18" height="14" rx="2"/></svg>;
  }
};

const PlusIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>;

export default AddTransaction;
