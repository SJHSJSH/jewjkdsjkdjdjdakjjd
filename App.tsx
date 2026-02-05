
import React, { useState, useEffect } from 'react';
import { Transaction, Item, AppState, PaymentMode, Due, DuePayment } from './types';
import { TRANSLATIONS } from './constants';
import Home from './components/Home';
import AddTransaction from './components/AddTransaction';
import Reports from './components/Reports';
import DuesList from './components/DuesList';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'reports' | 'add' | 'dues'>('home');
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('i_u_mobile_state');
    if (saved) return JSON.parse(saved);
    return {
      transactions: [],
      items: [
        { id: '1', name: 'iPhone 13', defaultCostPrice: 65000, defaultSellPrice: 79000, category: 'Mobile' },
        { id: '2', name: 'Samsung Charger', defaultCostPrice: 1200, defaultSellPrice: 1800, category: 'Charger' },
        { id: '3', name: 'Earbuds Pro', defaultCostPrice: 3500, defaultSellPrice: 5200, category: 'Other' },
      ],
      dues: [
        { id: 'd1', refType: 'SALE', refId: '102', customerName: 'Amit Shrestha', customerPhone: '9841234567', totalAmount: 5000, remainingAmount: 5000, createdAt: new Date(Date.now() - 3 * 86400000).toISOString(), status: 'Pending' },
        { id: 'd2', refType: 'REPAIR', refId: '45', customerName: 'Bijay Lama', customerPhone: '9812345678', totalAmount: 4500, remainingAmount: 4500, createdAt: new Date(Date.now() - 5 * 86400000).toISOString(), status: 'Pending' },
        { id: 'd3', refType: 'SALE', refId: '85', customerName: 'Ram Karki', customerPhone: '9865432109', totalAmount: 3000, remainingAmount: 3000, createdAt: new Date(Date.now() - 1 * 86400000).toISOString(), status: 'Pending' },
      ],
      duePayments: [],
      language: 'en',
      lastPaymentMode: 'Cash',
      expensesEnabled: false,
    };
  });

  useEffect(() => {
    localStorage.setItem('i_u_mobile_state', JSON.stringify(state));
  }, [state]);

  const addTransaction = (tx: Transaction, customerName?: string) => {
    setState(prev => {
      let newDues = [...prev.dues];
      if (tx.paymentMode === 'Due' && customerName) {
        newDues.push({
          id: Math.random().toString(36).substr(2, 9),
          refType: tx.type,
          refId: tx.id.substring(0, 4),
          customerName,
          customerPhone: (tx as any).customerPhone || '',
          totalAmount: tx.totalRevenue,
          remainingAmount: tx.totalRevenue,
          createdAt: new Date().toISOString(),
          status: 'Pending'
        });
      }
      return {
        ...prev,
        transactions: [tx, ...prev.transactions],
        dues: newDues,
        lastPaymentMode: tx.paymentMode,
      };
    });
    setActiveTab('home');
  };

  const receivePayment = (dueId: string, amount: number, mode: 'Cash' | 'Online') => {
    setState(prev => {
      const payment: DuePayment = {
        id: Math.random().toString(36).substr(2, 9),
        dueId,
        amount,
        paymentMode: mode,
        date: new Date().toISOString()
      };
      const newDues: Due[] = prev.dues.map(d => {
        if (d.id === dueId) {
          const newRemaining = d.remainingAmount - amount;
          return {
            ...d,
            remainingAmount: newRemaining,
            status: (newRemaining <= 0 ? 'Cleared' : 'Pending') as 'Pending' | 'Cleared'
          };
        }
        return d;
      });
      return {
        ...prev,
        duePayments: [...prev.duePayments, payment],
        dues: newDues
      };
    });
  };

  const addItem = (item: Item) => {
    setState(prev => ({ ...prev, items: [...prev.items, item] }));
  };

  const updateItemCost = (itemId: string, newCost: number) => {
    setState(prev => ({
      ...prev,
      items: prev.items.map(i => i.id === itemId ? { ...i, defaultCostPrice: newCost } : i)
    }));
  };

  // Check if we should show the global navigation bar
  const showNavbar = activeTab !== 'add';

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F9FB] select-none">
      <main className={`flex-1 ${showNavbar ? 'pb-24' : ''}`}>
        {activeTab === 'home' && (
          <Home 
            state={state} 
            onAddSale={() => setActiveTab('add')} 
            onAddRepair={() => setActiveTab('add')} 
            onViewDues={() => setActiveTab('dues')}
          />
        )}
        {activeTab === 'add' && (
          <AddTransaction 
            state={state} 
            onSave={addTransaction} 
            onCancel={() => setActiveTab('home')}
            onAddItem={addItem}
            onUpdateItemCost={updateItemCost}
          />
        )}
        {activeTab === 'reports' && (
          <Reports state={state} onBack={() => setActiveTab('home')} />
        )}
        {activeTab === 'dues' && (
          <DuesList 
            state={state} 
            onBack={() => setActiveTab('home')} 
            onReceivePayment={receivePayment}
          />
        )}
      </main>

      {showNavbar && (
        <nav className="fixed bottom-0 w-full bg-white h-20 flex justify-around items-center px-6 bottom-nav-shadow z-50">
          <NavButton 
            active={activeTab === 'home' || activeTab === 'dues'} 
            onClick={() => setActiveTab('home')}
            label="Home"
            icon={<HomeIcon />}
          />
          
          <div className="relative -top-6">
            <button 
              onClick={() => setActiveTab('add')}
              className="w-16 h-16 bg-[#1E3A8A] rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-all border-4 border-white"
            >
              <PlusIcon size={32} color="white" />
            </button>
          </div>

          <NavButton 
            active={activeTab === 'reports'} 
            onClick={() => setActiveTab('reports')}
            label="Reports"
            icon={<ReportsIcon />}
          />
        </nav>
      )}
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; label: string; icon: React.ReactNode }> = ({ active, onClick, label, icon }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center gap-1 w-16 transition-all ${active ? 'text-[#1E3A8A]' : 'text-slate-400'}`}
  >
    {icon}
    <span className="text-[10px] font-bold">{label}</span>
  </button>
);

const HomeIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const ReportsIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>;
const PlusIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>;

export default App;
