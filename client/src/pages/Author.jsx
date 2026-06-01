import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { API_URL } from '../services/api';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import { ArrowLeft, Loader2, User, BookOpen, Mail, Award } from 'lucide-react';
import Toast from '../components/Toast';

const Author = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [author, setAuthor] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ totalPosts: 0 });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchAuthorData = async () => {
      setLoading(true);
      try {
        // 1. Fetch author details & stats
        const profileRes = await api.get(`/users/${id}`);
        setAuthor(profileRes.data.user);
        setStats(profileRes.data.stats);

        // 2. Fetch posts by this author with pagination
        const postsRes = await api.get(`/posts?author=${id}&page=${page}&limit=6`);
        setPosts(postsRes.data.posts);
        setPages(postsRes.data.pages);
      } catch (err) {
        console.error('Error fetching author portfolio:', err);
        setToast({ message: 'Failed to load author profile details.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAuthorData();
    }
  }, [id, page]);

  const getImageUrl = (img) => {
    if (!img) return '/uploads/default-avatar.png';
    if (img.startsWith('http')) return img;
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  if (loading && !author) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400 font-semibold tracking-wider animate-pulse">
          Opening author profile...
        </p>
      </div>
    );
  }

  if (!author) return null;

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

      {/* 1. Author Biography Card */}
      <section className="p-8 rounded-3xl glassmorphism border border-white/10 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center md:items-start gap-8 max-w-4xl mx-auto">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl"></div>
        
        <img
          src={getImageUrl(author.profileImage)}
          alt={author.name}
          className="w-28 h-28 rounded-full object-cover border-4 border-indigo-500/20 shadow-xl flex-shrink-0"
        />

        <div className="space-y-4 text-center md:text-left flex-grow">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-white flex items-center justify-center md:justify-start gap-2">
              {author.name}
              <Award className="w-5.5 h-5.5 text-indigo-400" />
            </h1>
            <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">
              Verified Content Contributor
            </p>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
            {author.bio || 'This writer is a core contributor of guides on Blogz, helping coders build amazing web applications!'}
          </p>

          {/* Quick stats & contact row */}
          <div className="pt-4 border-t border-white/5 flex flex-wrap items-center justify-center md:justify-start gap-6 text-xs text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-slate-500" />
              {author.email}
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-slate-500" />
              {stats.totalPosts} Published Articles
            </span>
          </div>
        </div>

      </section>

      {/* 2. Author's articles grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <h2 className="text-lg font-bold text-white tracking-tight">Articles by {author.name}</h2>
          <span className="text-xs text-slate-500 font-medium">Showing page {page} of {pages}</span>
        </div>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post._id || post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 glassmorphism rounded-2xl border border-white/5">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white mb-1">No articles found</h3>
            <p className="text-xs text-slate-500">This author hasn't published any stories yet.</p>
          </div>
        )}

        {/* Pagination */}
        <Pagination page={page} pages={pages} onPageChange={(p) => setPage(p)} />
      </section>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Author;
