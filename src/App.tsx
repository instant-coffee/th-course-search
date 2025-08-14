import { useState } from 'react';
import Navigation from './components/Navigation.tsx';
import SearchForm from './components/SearchForm.tsx';
import CourseTreeDisplay from './components/CourseTreeDisplay.tsx';
import type { TreeNode } from './types.ts';
import './App.css';

function App() {
  const [results, setResults] = useState<TreeNode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  return (
    <div className="min-h-screen bg-white text-gray-900 w-screen">
      <Navigation />
      <div className="px-4 py-6 sm:px-6 lg:px-8 flex flex-col w-full">
        
        <SearchForm 
          onResults={(results) => {
            setResults(results);
            setHasSearched(true);
          }} 
          onError={setError} 
        />

        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg border border-red-200 mb-6">
            {error}
          </div>
        )}
        
        <CourseTreeDisplay nodes={results} hasSearched={hasSearched} />
      </div>
    </div>
  );
}

export default App;
