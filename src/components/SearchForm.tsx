import { useEffect, useState } from 'react';
import { buildTree, flattenTree } from '../utils/treeBuilder.ts';
import type { TreeNode } from '../types.ts';
import { useCourseTree } from '../hooks/useCourseTree';

interface SearchFormProps {
  onResults: (results: TreeNode[]) => void;
  onError: (error: string | null) => void;
}

function SearchForm({ onResults, onError }: SearchFormProps) {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState(''); // set on submit only
  const MIN_LEN = 2;

  const { data, isFetching, isError, error } = useCourseTree(activeQuery, {
    mode: 'submit',
    minLength: MIN_LEN,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    retry: 2,
  });

  // Push results upstream whenever fresh data arrives
  useEffect(() => {
    if (!data) return;
    const tree = buildTree(data);
    const flattened = flattenTree(tree);
    onResults(flattened);
  }, [data, onResults]);

  // Report errors upstream (and keep UX friendly)
  useEffect(() => {
    if (isError) {
      onError(error?.message ?? 'Failed to search courses. Please try again.');
      onResults([]);
    }
  }, [isError, error, onError, onResults]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length < MIN_LEN) {
      onError(`Please enter at least ${MIN_LEN} characters.`);
      onResults([]);
      return;
    }
    onError(null);
    setActiveQuery(q); // triggers the React Query fetch
  }

  return (
    <form onSubmit={handleSearch} className="flex gap-4 mb-8 items-center w-full md:w-1/2 self-center" aria-busy={isFetching}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Enter search term..."
        className=" flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent self-center"
        aria-label="Search query"
      />
      <button
        type="submit"
        disabled={isFetching}
        className="px-6 py-3 bg-primary hover:bg-purple-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed self-center"
        aria-live="polite"
      >
        {isFetching ? 'Searching…' : 'Search'}
      </button>
    </form>
  );
}

export default SearchForm;