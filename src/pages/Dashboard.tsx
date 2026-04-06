import React, { useEffect, useState } from 'react';
import { DollarSign, ArrowUpCircle, ArrowDownCircle, AlertCircle, Target } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { format, parseISO } from 'date-fns';
import apiClient from '../api/client';
import clsx from 'clsx';

interface Summary {
  total_income: number;
  total_expense: number;
  balance: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, transactionsRes, budgetsRes] = await Promise.all([
          apiClient.get('/summary'),
          apiClient.get('/transactions'), // Get all for monthly chart
          apiClient.get('/budgets/progress')
        ]);
        
        setSummary(summaryRes.data);
        setBudgets(budgetsRes.data);
        
        const allTransactions = transactionsRes.data;

        // Process expenses for pie chart
        const expenseData = allTransactions
          .filter((t: any) => t.type === 'expense')
          .reduce((acc: any[], curr: any) => {
            const existing = acc.find(item => item.name === curr.category);
            if (existing) {
              existing.value += curr.amount;
            } else {
              acc.push({ name: curr.category, value: curr.amount });
            }
            return acc;
          }, []).sort((a: any, b: any) => b.value - a.value);
        
        setExpenses(expenseData);

        // Process monthly data for bar chart
        const monthlyMap = new Map();
        allTransactions.forEach((t: any) => {
          const monthYear = format(parseISO(t.date), 'MMM yyyy');
          if (!monthlyMap.has(monthYear)) {
            monthlyMap.set(monthYear, { name: monthYear, income: 0, expense: 0 });
          }
          const monthData = monthlyMap.get(monthYear);
          if (t.type === 'income') monthData.income += t.amount;
          else monthData.expense += t.amount;
        });

        // Convert map to array and take last 6 months
        const monthlyArray = Array.from(monthlyMap.values()).reverse().slice(-6);
        setMonthlyData(monthlyArray);

      } catch (err: any) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl flex items-start">
        <AlertCircle className="w-6 h-6 mr-3 flex-shrink-0" />
        <div>
          <h3 className="font-semibold">Error</h3>
          <p className="mt-1 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const overBudgetItems = budgets.filter(b => b.spent > b.limit_amount);
  const nearBudgetItems = budgets.filter(b => b.percentage >= 80 && b.spent <= b.limit_amount);
  const hasAlerts = overBudgetItems.length > 0 || nearBudgetItems.length > 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
      
      {hasAlerts && (
        <div className="space-y-3">
          {overBudgetItems.map(b => (
            <div key={`alert-over-${b.id}`} className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center">
              <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
              <div>
                <span className="font-semibold">Over Budget:</span> You have exceeded your {b.category} budget by ${Math.abs(b.remaining).toFixed(2)}.
              </div>
            </div>
          ))}
          {nearBudgetItems.map(b => (
            <div key={`alert-near-${b.id}`} className="bg-yellow-50 border border-yellow-200 text-yellow-700 p-4 rounded-xl flex items-center">
              <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
              <div>
                <span className="font-semibold">Nearing Limit:</span> You have used {b.percentage.toFixed(0)}% of your {b.category} budget. Only ${b.remaining.toFixed(2)} remaining.
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Balance</p>
            <h3 className="text-2xl font-bold text-gray-900">
              ${summary?.balance.toFixed(2)}
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <ArrowUpCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Income</p>
            <h3 className="text-2xl font-bold text-gray-900">
              ${summary?.total_income.toFixed(2)}
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
            <ArrowDownCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Expenses</p>
            <h3 className="text-2xl font-bold text-gray-900">
              ${summary?.total_expense.toFixed(2)}
            </h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Income vs Expense (Last 6 Months)</h2>
          {monthlyData.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(value) => `$${value}`} />
                  <Tooltip cursor={{ fill: '#f9fafb' }} formatter={(value: number) => `$${value.toFixed(2)}`} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-12">No data available yet.</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Expenses by Category</h2>
          {expenses.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenses}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {expenses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-12">No expenses recorded yet.</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Budget Progress</h2>
            <Target className="w-5 h-5 text-gray-400" />
          </div>
          
          {budgets.length > 0 ? (
            <div className="space-y-6 overflow-y-auto max-h-[300px] pr-2">
              {budgets.map((budget) => {
                const isOverBudget = budget.spent > budget.limit_amount;
                const isNearBudget = budget.percentage >= 80 && !isOverBudget;

                return (
                  <div key={budget.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">{budget.category}</span>
                      <span className="text-gray-500">
                        ${budget.spent.toFixed(2)} / ${budget.limit_amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="relative pt-1">
                      <div className="overflow-hidden h-2 mb-1 text-xs flex rounded bg-gray-100">
                        <div
                          style={{ width: `${budget.percentage}%` }}
                          className={clsx(
                            "shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-500",
                            isOverBudget ? "bg-red-500" : isNearBudget ? "bg-yellow-500" : "bg-emerald-500"
                          )}
                        ></div>
                      </div>
                    </div>
                    {isOverBudget && (
                      <p className="text-xs text-red-600">Over budget by ${Math.abs(budget.remaining).toFixed(2)}</p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-12">No budgets set yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
