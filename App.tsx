import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { Modal } from './components/Modal';
import { TransactionForm } from './components/TransactionForm';
import { StorageService } from './services/storageService';
import { isFirebaseConfigured, getFirebaseProjectId } from './services/firebase';
import { ConfigScreen } from './components/ConfigScreen';
import { Transaction, TransactionType, User } from './types';
import { Plus, Menu, Shield, Trash, LogOut, Database, Flame, Lock, AlertTriangle, Check, Copy, RefreshCw } from 'lucide-react';
import { Button } from './components/Button';
import { GeminiAdvisor } from './components/GeminiAdvisor';

export default function App() {
  // State
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  
  // App States
  const [isLoading, setIsLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Init
  useEffect(() => {
    const initApp = async () => {
      // Load Theme
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
      }

      // Check Firebase Config
      const configured = isFirebaseConfigured();
      setIsConfigured(configured);

      if (!configured) {
        setIsLoading(false);
        return;
      }

      // Check Session
      try {
        const currentUser = await StorageService.getSession();
        if (currentUser) {
          setUser(currentUser);
          loadTransactions(currentUser.id);
        }
      } catch (e) {
        console.error("Failed to load session", e);
      } finally {
        setIsLoading(false);
      }
    };

    initApp();
  }, []);

  const loadTransactions = async (userId: string) => {
      try {
        setIsRetrying(true);
        const data = await StorageService.getTransactions(userId);
        setTransactions(data);
        setPermissionError(false);
      } catch (dbError: any) {
         console.error("Database load error:", dbError);
         if (dbError.code === 'permission-denied' || dbError.message?.includes('Missing or insufficient permissions')) {
             setPermissionError(true);
         }
      } finally {
          setIsRetrying(false);
      }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogout = async () => {
    await StorageService.logout();
    setUser(null);
    setTransactions([]);
    setActiveTab('dashboard');
    setPermissionError(false);
  };

  const handleLoginSuccess = async (u: User) => {
    setUser(u);
    setPermissionError(false);
    loadTransactions(u.id);
  };

  const handleSaveTransaction = async (data: Omit<Transaction, 'id'>) => {
    if (!user) return;
    
    try {
      if (editingTransaction) {
        const updated = { ...data, id: editingTransaction.id };
        const newList = await StorageService.updateTransaction(updated, user.id);
        setTransactions(newList);
      } else {
        const newT = { ...data, id: 'temp-id' }; 
        const newList = await StorageService.addTransaction(newT, user.id);
        setTransactions(newList);
      }
      setIsModalOpen(false);
      setEditingTransaction(null);
    } catch (error: any) {
      let errorMessage = 'An unexpected error occurred';
      
      if (typeof error === 'object' && error !== null) {
          if (error.code === 'permission-denied' || error.message?.includes('Missing or insufficient permissions')) {
              setPermissionError(true);
              return;
          }
          errorMessage = error.message || error.code || JSON.stringify(error);
      } else {
          errorMessage = String(error);
      }

      console.error("Transaction Error:", errorMessage);
      alert(`Save Failed: ${errorMessage}`);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!user) return;
    if (confirm('Are you sure you want to delete this transaction?')) {
      try {
        const newList = await StorageService.deleteTransaction(id, user.id);
        setTransactions(newList);
      } catch (error: any) {
        if (error.code === 'permission-denied') {
            setPermissionError(true);
            return;
        }
        console.error("Delete Error:", error);
        alert('Failed to delete transaction. Please check console for details.');
      }
    }
  };

  // --- RENDER STATES ---

  // 0. Permission Error Screen (Database Rules Help)
  if (permissionError) {
      const simpleRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;
      return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-darker p-4">
              <div className="max-w-2xl w-full bg-white dark:bg-dark p-8 rounded-2xl shadow-xl border border-red-100 dark:border-red-900/30">
                  <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center animate-pulse">
                          <Lock size={32} />
                      </div>
                      <div>
                          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Database Locked</h2>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">Your database rules are blocking the app from reading data.</p>
                      </div>
                  </div>
                  
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30 mb-6">
                      <div className="flex gap-3 mb-2">
                          <AlertTriangle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                          <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                             Quick Fix Instructions
                          </p>
                      </div>
                      <ol className="list-decimal list-inside space-y-1 ml-1 text-sm text-blue-800 dark:text-blue-200">
                          <li>Go to <a href="https://console.firebase.google.com" target="_blank" className="underline font-bold hover:text-blue-600">Firebase Console</a></li>
                          <li>Select project: <strong>{getFirebaseProjectId()}</strong></li>
                          <li>Go to <strong>Build &gt; Firestore Database &gt; Rules</strong> tab</li>
                          <li>Paste the code below and click <strong>Publish</strong></li>
                      </ol>
                  </div>

                  <div className="relative group mb-6">
                      <div className="absolute right-2 top-2">
                         <button 
                            onClick={() => navigator.clipboard.writeText(simpleRules)}
                            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors flex items-center gap-2 text-xs"
                            title="Copy to clipboard"
                         >
                            <Copy size={14} /> Copy Code
                         </button>
                      </div>
                      <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl overflow-x-auto text-sm font-mono leading-relaxed border border-gray-700 shadow-inner">
                          {simpleRules}
                      </pre>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <Button variant="secondary" onClick={handleLogout}>Back to Login</Button>
                      <Button 
                        onClick={() => user && loadTransactions(user.id)} 
                        isLoading={isRetrying}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                         {isRetrying ? 'Checking...' : 'I Published the Rules (Retry)'}
                      </Button>
                  </div>
              </div>
          </div>
      );
  }

  // 1. Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-darker">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-gray-500 font-medium">Loading Zenith...</p>
        </div>
      </div>
    );
  }

  // 2. Configuration Screen (If missing Firebase keys)
  if (!isConfigured) {
    return (
        <>
            <div className="absolute top-4 right-4 z-50">
                <button 
                    onClick={toggleTheme}
                    className="p-2 rounded-lg bg-gray-100 dark:bg-dark text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                >
                    {isDarkMode ? <Shield size={18} /> : <Shield size={18} />}
                </button>
            </div>
            <ConfigScreen />
        </>
    );
  }

  // 3. Auth Screen (Login/Register)
  if (!user) {
    return (
      <>
        <div className="absolute top-4 right-4 z-50">
           <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-dark text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
            >
              {isDarkMode ? <Shield size={18} /> : <Shield size={18} />}
            </button>
        </div>
        <Auth onLogin={handleLoginSuccess} />
      </>
    );
  }

  // 4. Main App
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-darker transition-colors duration-200">
      <Sidebar 
        user={user} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <div className="md:pl-64 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <div className="md:hidden p-4 bg-white dark:bg-dark border-b border-gray-200 dark:border-gray-800 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center space-x-2">
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">Z</span>
              </div>
              <span className="font-bold text-gray-900 dark:text-white">Zenith</span>
          </div>
          <button onClick={() => setIsMobileOpen(true)} className="p-2 text-gray-600 dark:text-gray-300">
            <Menu size={24} />
          </button>
        </div>

        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
             <div className="space-y-6">
                <Dashboard transactions={transactions} userName={user.username} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   <GeminiAdvisor />
                </div>
             </div>
          )}

          {/* Expenses Tab */}
          {activeTab === 'expenses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Expenses</h2>
                <Button onClick={() => {
                  setEditingTransaction(null);
                  setIsModalOpen(true);
                }}>
                  <Plus size={20} className="mr-2" /> Add Expense
                </Button>
              </div>
              <TransactionList 
                transactions={transactions} 
                typeFilter={TransactionType.EXPENSE} 
                onEdit={(t) => { setEditingTransaction(t); setIsModalOpen(true); }}
                onDelete={handleDeleteTransaction}
              />
            </div>
          )}

          {/* Income Tab */}
          {activeTab === 'income' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Income</h2>
                <Button onClick={() => {
                  setEditingTransaction(null);
                  setIsModalOpen(true);
                }}>
                  <Plus size={20} className="mr-2" /> Add Income
                </Button>
              </div>
              <TransactionList 
                transactions={transactions} 
                typeFilter={TransactionType.INCOME} 
                onEdit={(t) => { setEditingTransaction(t); setIsModalOpen(true); }}
                onDelete={handleDeleteTransaction}
              />
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>
              
              <div className="bg-white dark:bg-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                    <Flame size={20} className="text-orange-600" />
                    Cloud Sync (Firebase)
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Your data is safely stored in Google's Firebase cloud database.
                </p>
                <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-100 dark:border-orange-900/30">
                    <div className="flex flex-col">
                        <span className="text-xs text-orange-600 dark:text-orange-400 font-medium uppercase tracking-wide">Project ID</span>
                        <span className="font-mono text-sm text-gray-700 dark:text-gray-300 truncate max-w-[250px]">{getFirebaseProjectId()}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-dark rounded text-xs font-medium text-green-600 border border-green-200 dark:border-green-900">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        Active
                    </div>
                </div>
              </div>

              <div className="bg-white dark:bg-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Account Info</h3>
                <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                       <span className="text-sm text-gray-500">Username</span>
                       <span className="font-medium text-gray-900 dark:text-white">{user.username}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                       <span className="text-sm text-gray-500">Email</span>
                       <span className="font-medium text-gray-900 dark:text-white">{user.email}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                       <span className="text-sm text-gray-500">User ID</span>
                       <span className="font-mono text-xs text-gray-400">{user.id}</span>
                    </div>
                </div>
                
                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                    <Button variant="secondary" onClick={handleLogout} className="w-full sm:w-auto">
                       <LogOut size={16} className="mr-2" /> Sign Out
                    </Button>
                </div>
              </div>

              <div className="bg-white dark:bg-dark rounded-2xl p-6 shadow-sm border border-red-100 dark:border-red-900/30">
                <h3 className="text-lg font-semibold mb-2 text-red-600 dark:text-red-400">Danger Zone</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
                    Deleting your data will permanently remove all your transactions from the database. This action cannot be undone.
                </p>
                <Button 
                    variant="danger" 
                    onClick={async () => {
                        if(confirm("Are you SURE? This will delete all your transactions permanently.")) {
                            await StorageService.deleteAllTransactions(user.id);
                            setTransactions([]);
                            alert("All data cleared.");
                        }
                    }}
                >
                    <Trash size={16} className="mr-2" /> Delete All Data
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
      >
        <TransactionForm
          initialData={editingTransaction}
          onSubmit={handleSaveTransaction}
          onCancel={() => setIsModalOpen(false)}
          defaultType={activeTab === 'income' ? TransactionType.INCOME : TransactionType.EXPENSE}
        />
      </Modal>
    </div>
  );
}