import { useState } from 'react';
import { searchCourseTree } from '../services/courseApi.ts';
import { buildTree, flattenTree } from '../utils/treeBuilder.ts';
import type { TreeNode } from '../types.ts';

interface SearchFormProps {
  onResults: (results: TreeNode[]) => void;
  onError: (error: string | null) => void;
}

function SearchForm({ onResults, onError }: SearchFormProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    onError(null);
    
    try {
      const items = await searchCourseTree(query);
      const tree = buildTree(items);
      const flattenedTree = flattenTree(tree);
      onResults(flattenedTree);
    } catch {
      onError('Failed to search courses. Please try again.');
      onResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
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
  );
}

export default SearchForm;
