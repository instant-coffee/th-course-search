import { useState, useCallback, useMemo } from 'react';
import Navigation from './components/Navigation.tsx';
import SearchForm from './components/SearchForm.tsx';
import CourseTreeDisplay from './components/CourseTreeDisplay.tsx';
import type { TreeNode } from './types.ts';
import './App.css';

function App() {
  const [results, setResults] = useState<TreeNode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleResults = useCallback((newResults: TreeNode[]) => {
    setResults(newResults);
    setHasSearched(true);
  }, []);

  const handleError = useCallback((newError: string | null) => {
    setError(newError);
  }, []);

  const memoizedResults = useMemo(() => results, [results]);

  return (
    <div className="min-h-screen bg-white text-gray-900 w-screen">
      <Navigation />
      <div className="px-4 py-6 sm:px-6 lg:px-8 flex flex-col w-full">
        
        <SearchForm 
          onResults={handleResults}
          onError={handleError} 
        />

        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg border border-red-200 mb-6">
            {error}
          </div>
        )}
        
        <CourseTreeDisplay nodes={memoizedResults} hasSearched={hasSearched} />
      </div>
    </div>
  );
}

export default App;
