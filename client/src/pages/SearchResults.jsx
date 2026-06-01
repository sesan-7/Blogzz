import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import { ArrowLeft, Loader2, Search, HelpCircle } from 'lucide-react';
import Toast from '../components/Toast';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchSearchHits = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts/search?q=${encodeURIComponent(query)}&page=${page}&limit=6`);
        setPosts(res.data.posts);
        setPages(res.data.pages);
        setTotal(res.data.total);
      } catch (err) {
        console.error('Error querying search index:', err);
        setToast({ message: 'Failed to complete search query.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    if (query) {
      fetchSearchHits();
    }
  }, [query, page]);

  const handleSearchSubmit = (newQuery) => {
    navigate(`/search?q=${encodeURIComponent(newQuery)}`);
    setPage(1); // reset to page 1 for new search
  };

  return (
    <div className="space-y-8">
      
      {/* Back link */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home feed
      </button>

      {/* Search Header */}
      <section className="text-center py-6 max-w-2xl mx-auto space-y-4">
        <h1 className="text-3xl font-extrabold text-white">
          Search <span className="text-gradient">Results</span>
        </h1>
        <p className="text-sm text-slate-400">
          Showing {total} matches for query: <span className="text-indigo-400 font-semibold italic">"{query}"</span>
        </p>

        {/* Reprompt Search Bar */}
        <div className="pt-2">
          <SearchBar onSearch={handleSearchSubmit} placeholder="Refine search terms..." />
        </div>
      </section>

      {/* Grid result section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <h2 className="text-lg font-bold text-white tracking-tight">Search Matches</h2>
          <span className="text-xs text-slate-500 font-medium">Page {page} of {pages}</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[30vh]">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
            <p className="text-xs text-slate-500 font-semibold tracking-wider animate-pulse">
              Querying search indexes...
            </p>
          </div>
        ) : posts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post._id || post.id} post={post} />
              ))}
            </div>

            {/* Pagination */}
            <Pagination page={page} pages={pages} onPageChange={(p) => setPage(p)} />
          </>
        ) : (
          <div className="text-center py-16 glassmorphism rounded-3xl border border-white/5 max-w-lg mx-auto">
            <HelpCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white mb-1">No matches found</h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto mb-6">
              We couldn't find any articles matching your search query. Try broadening your keywords or exploring category feeds.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-white/10 rounded-xl"
            >
              Back to Home Feed
            </Link>
          </div>
        )}
      </section>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default SearchResults;
