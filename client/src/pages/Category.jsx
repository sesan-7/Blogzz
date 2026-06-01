import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import { ArrowLeft, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import Toast from '../components/Toast';

// Premium category decorations & descriptions
const CATEGORY_META = {
  'Technology': {
    desc: 'Discover critical hardware shifts, consumer electronic breakthroughs, and next-generation tech futures.',
    gradient: 'from-[#6366f1]/20 to-[#a855f7]/20 border-indigo-500/20'
  },
  'Programming': {
    desc: 'Refine syntax algorithms, inspect complex data structures, and compile robust architectures in popular language engines.',
    gradient: 'from-[#10b981]/20 to-[#3b82f6]/20 border-emerald-500/20'
  },
  'AI': {
    desc: 'Unlock mathematical insights on Large Language Models, deep learning transformers, AI agents, and computer vision paradigms.',
    gradient: 'from-[#8b5cf6]/20 to-[#ec4899]/20 border-purple-500/20'
  },
  'Education': {
    desc: 'Enhance your mental models with educational tutorials, teaching methods, and academic research summaries.',
    gradient: 'from-[#f59e0b]/20 to-[#ef4444]/20 border-amber-500/20'
  },
  'Web Development': {
    desc: 'Master full-stack systems: inspect client-side state engines, single-page frameworks, layout rules, and server routers.',
    gradient: 'from-[#0ea5e9]/20 to-[#3b82f6]/20 border-sky-500/20'
  },
  'Mobile Development': {
    desc: 'Compile high-performance native and cross-platform smartphone applications using Swift, Kotlin, and React Native platforms.',
    gradient: 'from-[#ec4899]/20 to-[#f43f5e]/20 border-pink-500/20'
  },
  'Cloud Computing': {
    desc: 'Deploy resilient cloud systems: inspect Kubernetes clusters, serverless orchestration, load balancers, and AWS paradigms.',
    gradient: 'from-[#06b6d4]/20 to-[#3b82f6]/20 border-cyan-500/20'
  }
};

const Category = () => {
  const { name } = useParams();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchCategoryPosts = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts?category=${encodeURIComponent(name)}&page=${page}&limit=6`);
        setPosts(res.data.posts);
        setPages(res.data.pages);
      } catch (err) {
        console.error('Error fetching category posts:', err);
        setToast({ message: 'Failed to load category feed.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    if (name) {
      fetchCategoryPosts();
      // Scroll to top when category changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [name, page]);

  const meta = CATEGORY_META[name] || {
    desc: 'Explore curations under our specialized technical network index columns.',
    gradient: 'from-[#334155]/20 to-[#0f172a]/20 border-slate-700/20'
  };

  return (
    <div className="space-y-8">
      
      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home feed
      </button>

      {/* 1. Category Header Visual */}
      <section className={`p-8 md:p-12 rounded-3xl border bg-gradient-to-br ${meta.gradient} shadow-2xl relative overflow-hidden text-center md:text-left`}>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>
        
        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-white/10 text-white/80 bg-white/5 text-[10px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-yellow-400" />
            Category Column
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
            {name}
          </h1>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed font-medium">
            {meta.desc}
          </p>
        </div>
      </section>

      {/* 2. Category articles grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <h2 className="text-lg font-bold text-white tracking-tight">Publications</h2>
          <span className="text-xs text-slate-500 font-medium">Showing page {page} of {pages}</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[30vh]">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
            <p className="text-xs text-slate-500 font-semibold tracking-wider animate-pulse">
              Compiling category posts...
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
            <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white mb-1 font-heading">No publications yet</h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto mb-6">
              There are no articles published in this category yet. Be the first to write one!
            </p>
            <Link
              to="/create-post"
              className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl"
            >
              Write First Article
            </Link>
          </div>
        )}
      </section>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Category;
