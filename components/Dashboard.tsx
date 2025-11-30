import React, { useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../constants';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { getFinancialInsights } from '../services/geminiService';
import { Button } from './Button';

interface DashboardProps {
  transactions: Transaction[];
  userName: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, userName }) => {
  const [insight, setInsight] = React.useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = React.useState(false);

  const { totalIncome, totalExpense, balance, categoryData, monthlyData } = useMemo(() => {
    let income = 0;
    let expense = 0;
    const catMap: Record<string, number> = {};
    const monthMap: Record<string, { income: number, expense: number }> = {};

    transactions.forEach(t => {
      const amount = Number(t.amount);
      const date = new Date(t.date);
      const monthKey = date.toLocaleString('default', { month: 'short' });

      if (!monthMap[monthKey]) monthMap[monthKey] = { income: 0, expense: 0 };

      if (t.type === TransactionType.INCOME) {
        income += amount;
        monthMap[monthKey].income += amount;
      } else {
        expense += amount;
        monthMap[monthKey].expense += amount;
        catMap[t.category] = (catMap[t.category] || 0) + amount;
      }
    });

    const cData = Object.entries(catMap).map(([name, value]) => ({ name, value }));
    // Sort months strictly? For demo, keys might be unordered, let's keep it simple.
    // In production, sort by date object.
    const mData = Object.entries(monthMap).map(([name, vals]) => ({ 
      name, 
      Income: vals.income, 
      Expense: vals.expense 
    }));

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
      categoryData: cData,
      monthlyData: mData,
    };
  }, [transactions]);

  const handleGenerateInsight = async () => {
    setLoadingInsight(true);
    const result = await getFinancialInsights(transactions);
    setInsight(result);
    setLoadingInsight(false);
  };

  const StatCard = ({ title, amount, icon: Icon, type }: { title: string, amount: number, icon: any, type: 'neutral' | 'success' | 'danger' }) => {
    const colorClass = type === 'success' ? 'text-secondary bg-secondary/10' : type === 'danger' ? 'text-danger bg-danger/10' : 'text-primary bg-primary/10';
    return (
      <div className="bg-white dark:bg-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl ${colorClass}`}>
            <Icon size={24} />
          </div>
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${type === 'success' ? 'bg-green-100 text-green-700' : type === 'danger' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
            {type === 'success' ? '+2.5%' : type === 'danger' ? '-1.2%' : 'Stable'}
          </span>
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
          ${amount.toLocaleString()}
        </h3>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {userName}! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Here's what's happening with your finance today.</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={() => {
              const csvContent = "data:text/csv;charset=utf-8," 
                  + ["ID,Title,Amount,Type,Category,Date"].join(",") + "\n" 
                  + transactions.map(t => `${t.id},${t.title},${t.amount},${t.type},${t.category},${t.date}`).join("\n");
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", "transactions.csv");
              document.body.appendChild(link);
              link.click();
          }}>Export CSV</Button>
          <Button onClick={handleGenerateInsight} disabled={loadingInsight}>
             {loadingInsight ? 'Analyzing...' : 'AI Analysis'}
          </Button>
        </div>
      </div>

      {/* AI Insight Box */}
      {insight && (
        <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-900/30 animate-fade-in">
          <h3 className="text-lg font-semibold text-indigo-700 dark:text-indigo-300 mb-2 flex items-center gap-2">
             ✨ Gemini AI Insights
          </h3>
          <div className="prose dark:prose-invert max-w-none text-sm text-gray-700 dark:text-gray-300">
             <div dangerouslySetInnerHTML={{ __html: insight.replace(/\n/g, '<br/>') }} />
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Income" amount={totalIncome} icon={TrendingUp} type="success" />
        <StatCard title="Total Expense" amount={totalExpense} icon={TrendingDown} type="danger" />
        <StatCard title="Total Balance" amount={balance} icon={Wallet} type="neutral" />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Chart */}
        <div className="bg-white dark:bg-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Expense Categories</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#cbd5e1'} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-4 justify-center">
            {categoryData.map((cat) => (
              <div key={cat.name} className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: CATEGORY_COLORS[cat.name] }}></span>
                {cat.name}
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Activity Chart */}
        <div className="bg-white dark:bg-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Monthly Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.3} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <RechartsTooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transactions List (Brief) */}
      <div className="bg-white dark:bg-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Transactions</h3>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {transactions.slice(0, 5).map(t => {
                 const Icon = CATEGORY_ICONS[t.category] || CATEGORY_ICONS['Other'];
                 const isIncome = t.type === TransactionType.INCOME;
                 return (
                     <div key={t.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className={`p-2.5 rounded-full ${isIncome ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">{t.title}</p>
                                <p className="text-xs text-gray-500">{t.date} • {t.category}</p>
                            </div>
                        </div>
                        <span className={`font-semibold ${isIncome ? 'text-secondary' : 'text-gray-900 dark:text-white'}`}>
                            {isIncome ? '+' : '-'}${Number(t.amount).toLocaleString()}
                        </span>
                     </div>
                 )
            })}
        </div>
      </div>
    </div>
  );
};
