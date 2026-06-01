import React, { useState } from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({ onSearch, placeholder = "Search for articles..." }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex items-center gap-2 max-w-xl mx-auto">
      <div className="relative flex-grow">
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-slate-900/60 border border-slate-700/80 text-white placeholder-slate-400 text-sm pl-4 pr-10 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
      </div>
      <button
        type="submit"
        className="glow-btn px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-2xl shadow-lg shadow-indigo-600/10 transition-all duration-150"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
