import React from 'react';
import { Trash2 } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
}

export function TransactionList({ transactions, onDeleteTransaction }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
        <p className="text-gray-500">No transactions yet. Add one to get started!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
      </div>
      <ul className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
        {transactions.map((transaction) => (
          <li key={transaction.id} className="p-6 hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {transaction.category}
                </p>
                <div className="flex items-center mt-1">
                  <p className="text-sm text-gray-500 truncate mr-4">
                    {transaction.description || 'No description'}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatDate(transaction.date)}
                  </p>
                </div>
              </div>
              <div className="flex items-center ml-4">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mr-4 ${
                    transaction.type === 'income'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </span>
                <button
                  onClick={() => onDeleteTransaction(transaction.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                  aria-label="Delete transaction"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
