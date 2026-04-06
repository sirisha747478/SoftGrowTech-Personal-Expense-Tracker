export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface SummaryData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}
