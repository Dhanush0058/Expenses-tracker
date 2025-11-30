import React, { useState } from 'react';
import { Button } from './Button';
import { saveFirebaseConfig } from '../services/firebase';
import { Flame, ShieldCheck } from 'lucide-react';

export const ConfigScreen: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [authDomain, setAuthDomain] = useState('');
  const [projectId, setProjectId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey || !authDomain || !projectId) {
      alert("Please fill in all Firebase fields.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
        saveFirebaseConfig(apiKey, authDomain, projectId);
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-darker p-4">
      <div className="max-w-md w-full bg-white dark:bg-dark p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <Flame size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Connect Firebase
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            Enter your Firebase project details to enable Auth and Database.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              API Key
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all text-sm font-mono"
              placeholder="AIzaSy..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Auth Domain
            </label>
            <input
              type="text"
              value={authDomain}
              onChange={(e) => setAuthDomain(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all text-sm font-mono"
              placeholder="project-id.firebaseapp.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Project ID
            </label>
            <input
              type="text"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all text-sm font-mono"
              placeholder="project-id"
            />
          </div>

          <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg flex gap-3 items-start">
             <ShieldCheck size={20} className="text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
             <p className="text-xs text-orange-700 dark:text-orange-300">
                Credentials are saved locally. Ensure "Email/Password" Auth and "Firestore" Database are enabled in your Firebase Console.
             </p>
          </div>

          <Button type="submit" className="w-full mt-2 py-3 bg-orange-600 hover:bg-orange-700" isLoading={loading}>
            Connect Firebase
          </Button>
        </form>
      </div>
    </div>
  );
};