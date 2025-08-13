import { useState } from 'react';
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
    <div className="app">
      <h1>Course Tree Search</h1>
      
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter search term..."
          className="search-input"
        />
        <button type="submit" disabled={loading} className="search-button">
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <div className="error">{error}</div>}
      
      <CourseTreeDisplay nodes={results} />
    </div>
  );
}

export default App;
