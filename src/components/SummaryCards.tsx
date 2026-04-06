import React from 'react';
import { ArrowDownCircle, ArrowUpCircle, DollarSign } from 'lucide-react';
import { SummaryData } from '../types';
import { formatCurrency } from '../lib/utils';

interface SummaryCardsProps {
  summary: SummaryData;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
          <DollarSign className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">Total Balance</p>
          <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(summary.balance)}</h3>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
          <ArrowUpCircle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">Total Income</p>
          <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalIncome)}</h3>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
        <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
          <ArrowDownCircle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">Total Expenses</p>
          <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalExpense)}</h3>
        </div>
      </div>
    </div>
  );
}
