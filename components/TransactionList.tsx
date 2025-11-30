import React, { useState } from 'react';
import { Transaction, TransactionType } from '../types';
import { CATEGORY_ICONS } from '../constants';
import { Search, Edit2, Trash2, Filter, Calendar } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  typeFilter: TransactionType | 'all';
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, typeFilter, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const filteredData = transactions.filter(t => {
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    const matchesDate = !dateFilter || t.date === dateFilter;
    return matchesType && matchesSearch && matchesCategory && matchesDate;
  });

  const categories = Array.from(new Set(transactions.map(t => t.category)));

  return (
    <div className="bg-white dark:bg-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
      {/* Toolbar */}
      <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search transactions..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary outline-none transition-colors"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-lg px-2">
                <Calendar size={16} className="text-gray-400 ml-1" />
                <input 
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="bg-transparent border-none text-sm px-2 py-2 outline-none text-gray-600 dark:text-gray-300 w-32"
                />
            </div>

            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-lg px-2">
                <Filter size={16} className="text-gray-400 ml-1" />
                <select 
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-transparent border-none rounded-lg text-sm px-2 py-2 outline-none focus:ring-0 text-gray-600 dark:text-gray-300"
                >
                    <option value="all">All Categories</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
            
            {(categoryFilter !== 'all' || dateFilter || searchTerm) && (
                 <button 
                    onClick={() => {
                        setCategoryFilter('all');
                        setDateFilter('');
                        setSearchTerm('');
                    }}
                    className="text-xs text-primary hover:underline px-2"
                 >
                    Clear Filters
                 </button>
            )}
        </div>
      </div>

      {/* Table Header - Hidden on mobile */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-800/50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        <div className="col-span-5">Details</div>
        <div className="col-span-2">Category</div>
        <div className="col-span-2">Date</div>
        <div className="col-span-2 text-right">Amount</div>
        <div className="col-span-1 text-center">Actions</div>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {filteredData.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
                <Search size={24} className="text-gray-300 dark:text-gray-600" />
            </div>
            <p className="text-gray-500 font-medium">No transactions found.</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters.</p>
          </div>
        ) : (
          filteredData.map(t => {
            const Icon = CATEGORY_ICONS[t.category] || CATEGORY_ICONS['Other'];
            const isIncome = t.type === TransactionType.INCOME;
            
            return (
              <div key={t.id} className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors p-4 md:px-6 md:py-4">
                {/* Mobile View */}
                <div className="flex md:hidden items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${isIncome ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            <Icon size={18} />
                        </div>
                        <div>
                            <div className="font-medium text-gray-900 dark:text-white">{t.title}</div>
                            <div className="text-xs text-gray-500">{t.date}</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className={`font-semibold ${isIncome ? 'text-secondary' : 'text-gray-900 dark:text-white'}`}>
                            {isIncome ? '+' : '-'}${Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div className="flex gap-2 justify-end mt-2">
                            <button onClick={() => onEdit(t)} className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500 hover:text-primary"><Edit2 size={14}/></button>
                            <button onClick={() => onDelete(t.id)} className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500 hover:text-danger"><Trash2 size={14}/></button>
                        </div>
                    </div>
                </div>

                {/* Desktop View */}
                <div className="hidden md:grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-5 flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isIncome ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                        <div className="truncate font-medium text-gray-900 dark:text-white" title={t.title}>
                            {t.title}
                        </div>
                        {t.note && <div className="text-xs text-gray-400 font-normal truncate max-w-[200px]" title={t.note}>{t.note}</div>}
                    </div>
                  </div>
                  <div className="col-span-2 text-sm text-gray-600 dark:text-gray-400">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-medium">
                        {t.category}
                    </span>
                  </div>
                  <div className="col-span-2 text-sm text-gray-500 font-mono">
                    {t.date}
                  </div>
                  <div className={`col-span-2 text-right font-medium ${isIncome ? 'text-secondary' : 'text-gray-900 dark:text-white'}`}>
                    {isIncome ? '+' : '-'}${Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="col-span-1 flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onEdit(t)} className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-gray-500 hover:text-primary transition-colors" title="Edit">
                        <Edit2 size={16} />
                    </button>
                    <button onClick={() => onDelete(t.id)} className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-gray-500 hover:text-danger transition-colors" title="Delete">
                        <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};