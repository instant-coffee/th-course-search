import { useEffect, useState } from 'react';
import { buildTree, flattenTree } from '../utils/treeBuilder.ts';
import type { TreeNode } from '../types.ts';
import { useCourseTree } from '../hooks/useCourseTree';

interface SearchFormProps {
  onResults: (results: TreeNode[]) => void;
  onError: (error: string | null) => void;
}

// TODO move into ErrorMessage component
// Accessible inline error message with optional retry button
type InlineErrorMessageProps = {
  id?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
};
function InlineErrorMessage({ id = 'search-error', message, onRetry, isRetrying }: InlineErrorMessageProps) {
  return (
    <div
      id={id}
      role="alert"
      aria-live="polite"
      className="mt-2 w-1.5rounded-lg border border-red-300 bg-red-50 p-3 text-red-800"
    >
      <p className="mb-2">{message}</p>
      <div className="flex items-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700 disabled:bg-red-400"
            disabled={!!isRetrying}
          >
            {isRetrying ? 'Retrying…' : 'Try Again'}
          </button>
        )}
        <span className="text-sm text-red-700">
          {message}
          Tip: searching for <code className="rounded bg-red-100 px-1 py-0.5">error</code> returns an empty result.
        </span>
      </div>
    </div>
  );
}


function SearchForm({ onResults, onError }: SearchFormProps) {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState(''); // set on submit only
  const MIN_LEN = 2;

  const { data, isFetching, isError, error, refetch, isRefetching } = useCourseTree(activeQuery, {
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
    <>
      <form onSubmit={handleSearch} className="flex gap-4 mb-8 items-center w-full md:w-1/2 self-center" aria-busy={isFetching}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter search term..."
          className=" flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent self-center"
          aria-label="Search query"
          aria-invalid={isError}
          aria-describedby={isError ? 'search-error' : undefined}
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
      {isError && (
        <InlineErrorMessage
          message={error?.message ?? 'We hit a snag contacting the server. Please try again.'}
          onRetry={() => {
            onError(null);
            refetch();
          }}
          isRetrying={isRefetching}
        />
      )}
    </>
  );
}

export default SearchForm;