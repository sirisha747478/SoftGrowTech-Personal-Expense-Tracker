import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, AlertCircle } from 'lucide-react';
import apiClient from '../api/client';
import clsx from 'clsx';

export function Budgets() {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [category, setCategory] = useState('Food');
  const [limitAmount, setLimitAmount] = useState('');

  const expenseCategories = ['Housing', 'Food', 'Transportation', 'Utilities', 'Insurance', 'Medical', 'Savings', 'Personal', 'Entertainment', 'Other'];

  const fetchBudgets = async () => {
    try {
      const res = await apiClient.get('/budgets/progress');
      setBudgets(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiClient.put(`/budgets/${editingId}`, {
          limit_amount: parseFloat(limitAmount)
        });
      } else {
        await apiClient.post('/budgets', {
          category,
          limit_amount: parseFloat(limitAmount)
        });
      }
      setShowForm(false);
      setEditingId(null);
      setLimitAmount('');
      fetchBudgets();
    } catch (err) {
      alert('Failed to save budget');
    }
  };

  const handleEdit = (budget: any) => {
    setCategory(budget.category);
    setLimitAmount(budget.limit_amount.toString());
    setEditingId(budget.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this budget?')) return;
    try {
      await apiClient.delete(`/budgets/${id}`);
      fetchBudgets();
    } catch (err) {
      alert('Failed to delete budget');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Monthly Budgets</h1>
        <button
          onClick={() => {
            setEditingId(null);
            setLimitAmount('');
            setShowForm(!showForm);
          }}
          className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Set Budget
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={!!editingId}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2 disabled:bg-gray-100"
                >
                  {expenseCategories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Monthly Limit ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
              >
                {editingId ? 'Update Budget' : 'Save Budget'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-8 text-center text-gray-500">Loading budgets...</div>
        ) : budgets.length === 0 ? (
          <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-xl border border-gray-100">
            No budgets set yet. Create one to start tracking your spending!
          </div>
        ) : (
          budgets.map((budget) => {
            const isOverBudget = budget.spent > budget.limit_amount;
            const isNearBudget = budget.percentage >= 80 && !isOverBudget;

            return (
              <div key={budget.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{budget.category}</h3>
                    <p className="text-sm text-gray-500">
                      ${budget.spent.toFixed(2)} of ${budget.limit_amount.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(budget)}
                      className="text-gray-400 hover:text-blue-600"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(budget.id)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="relative pt-1">
                  <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-gray-100">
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
                  <div className="flex items-center text-sm text-red-600 mt-2">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    Over budget by ${Math.abs(budget.remaining).toFixed(2)}
                  </div>
                )}
                {isNearBudget && (
                  <div className="flex items-center text-sm text-yellow-600 mt-2">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    Approaching limit (${budget.remaining.toFixed(2)} left)
                  </div>
                )}
                {!isOverBudget && !isNearBudget && (
                  <div className="text-sm text-emerald-600 mt-2">
                    ${budget.remaining.toFixed(2)} remaining
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
