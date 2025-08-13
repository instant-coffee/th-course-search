import { useState, useEffect } from 'react';
import SearchForm from './components/SearchForm.tsx';
import CourseTreeDisplay from './components/CourseTreeDisplay.tsx';
import type { TreeNode } from './types.ts';
import './App.css';

function App() {
  const [results, setResults] = useState<TreeNode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors">
      <div className="max-w-4xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-primary">Course Tree Search</h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
        
        <SearchForm 
          onResults={(results) => {
            setResults(results);
            setHasSearched(true);
          }} 
          onError={setError} 
        />

        {error && (
          <div className="bg-red-50 dark:bg-red-900/50 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg border border-red-200 dark:border-red-800 mb-6">
            {error}
          </div>
        )}
        
        <CourseTreeDisplay nodes={results} hasSearched={hasSearched} />
      </div>
    </div>
  );
}

export default App;
