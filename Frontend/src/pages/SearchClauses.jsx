import React, { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Search, Loader2, FileText, FileSearch, Database } from 'lucide-react';

const SearchClauses = () => {
  const { getToken } = useAuth();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const hasSearched = results !== null;

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim() || searching) return;

    setSearching(true);
    setResults(null);
    setError(null);

    try {
      const token = await getToken();
      const res = await fetch('http://127.0.0.1:8000/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ query: query.trim() })
      });

      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] animate-fade-in-up pb-6 space-y-6">
      <header className="shrink-0">
        <h2 className="text-4xl font-bold text-white tracking-tight">Search Clauses</h2>
        <p className="text-zinc-400 mt-2 text-lg">Find specific clauses, policies, or text snippets across all documents.</p>
      </header>

      <form onSubmit={handleSearch} className="relative max-w-3xl mx-auto">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="E.g., What are the indemnification terms in the master agreement?"
          className="w-full glass-input pl-14 pr-32 py-4 rounded-lg text-lg outline-none"
          required
        />
        <button
          type="submit"
          disabled={searching || !query.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-white hover:bg-zinc-200 text-black rounded-sm transition-colors font-bold disabled:opacity-50 flex items-center gap-2"
        >
          {searching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Search'}
        </button>
      </form>

      {error && <p className="text-red-400">{error}</p>}

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-4 max-w-5xl">
        {!hasSearched ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500 space-y-4">
            <Database className="w-16 h-16 opacity-50" />
            <p className="text-xl">Search across all your indexed documents.</p>
          </div>
        ) : searching ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-400 space-y-4">
            <Loader2 className="w-12 h-12 animate-spin" />
            <p>Scanning documents...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="glass-panel p-8 rounded-lg text-center text-zinc-400">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No matching clauses found for "{query}".</p>
            <p className="text-sm mt-2 opacity-70">Try adjusting your search query or uploading more relevant documents.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((result, idx) => (
              <div key={idx} className="glass-panel p-6 rounded-lg border-zinc-800 shadow-xl hover:bg-white/5 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white truncate max-w-[200px] sm:max-w-md">{result.source}</h4>
                      <p className="text-zinc-400 text-sm">Page {result.page}</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-sm bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-semibold">
                    {(result.relevance_score * 100).toFixed(0)}% Match
                  </div>
                </div>
                <div className="bg-zinc-900/50 p-4 rounded-md border border-zinc-800/50">
                  <p className="text-gray-300 leading-relaxed text-sm font-serif">"{result.clause_text}"</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchClauses;
