
export type PaymentMode = 'Cash' | 'eSewa' | 'Khalti' | 'Bank' | 'Due';

export type Category = 'Mobile' | 'Charger' | 'Cover' | 'Earphone' | 'Protector' | 'Other';

export interface Item {
  id: string;
  name: string;
  defaultCostPrice: number;
  defaultSellPrice: number;
  category: Category;
}

export interface SaleLine {
  itemId: string;
  itemName: string;
  qty: number;
  costPrice: number;
  sellPrice: number;
  profit: number;
}

export interface Sale {
  id: string;
  type: 'SALE';
  timestamp: string; // ISO
  paymentMode: PaymentMode;
  items: SaleLine[];
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
}

export interface RepairPart {
  name: string;
  cost: number;
  qty: number;
}

export interface Repair {
  id: string;
  type: 'REPAIR';
  timestamp: string;
  repairType: string;
  model?: string;
  customerPhone?: string;
  repairingCharge: number;
  parts: RepairPart[];
  paymentMode: PaymentMode;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  status: 'Completed' | 'Received' | 'In progress' | 'Delivered';
}

export interface Due {
  id: string;
  refType: 'SALE' | 'REPAIR';
  refId: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  remainingAmount: number;
  createdAt: string;
  status: 'Pending' | 'Cleared';
}

export interface DuePayment {
  id: string;
  dueId: string;
  amount: number;
  paymentMode: 'Cash' | 'Online';
  date: string;
}

export type Transaction = Sale | Repair;

export interface AppState {
  transactions: Transaction[];
  items: Item[];
  dues: Due[];
  duePayments: DuePayment[];
  language: 'en' | 'ne';
  lastPaymentMode: PaymentMode;
  expensesEnabled: boolean;
}
