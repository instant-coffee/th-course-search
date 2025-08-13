import { useState, useEffect } from 'react';
import { searchCourseTree } from './services/courseApi.ts';
import { buildTree, flattenTree } from './utils/treeBuilder.ts';
import CourseTreeDisplay from './components/CourseTreeDisplay.tsx';
import type { TreeNode } from './types.ts';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TreeNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    
    try {
      const items = await searchCourseTree(query);
      const tree = buildTree(items);
      const flattenedTree = flattenTree(tree);
      setResults(flattenedTree);
    } catch {
      setError('Failed to search courses. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors">
      <div className="max-w-4xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-primary">Course Tree Search</h1>
          {/* <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            {darkMode ? '☀️' : '🌙'}
          </button> */}
        </div>
        
        <form onSubmit={handleSearch} className="flex gap-4 mb-8 items-center">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter search term..."
            className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          <button 
            type="submit" 
            disabled={loading} 
            className="px-6 py-3 bg-primary hover:bg-purple-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/50 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg border border-red-200 dark:border-red-800 mb-6">
            {error}
          </div>
        )}
        
        <CourseTreeDisplay nodes={results} />
      </div>
    </div>
  );
}

export default App;
