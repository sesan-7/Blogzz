import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { API_URL } from '../services/api';
import { Edit3, Trash2, LayoutDashboard, FileText, Eye, MessageSquare, AlertTriangle, Loader2, Plus } from 'lucide-react';
import Toast from '../components/Toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ totalPosts: 0, totalViews: 0, totalComments: 0 });
  const [loading, setLoading] = useState(true);
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);
  const [toast, setToast] = useState(null);

  const userId = user?._id || user?.id;

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch user profile stats
      const statsRes = await api.get(`/users/${userId}`);
      setStats(statsRes.data.stats);

      // 2. Fetch posts written by this author
      const postsRes = await api.get(`/posts?author=${userId}&limit=100`);
      setPosts(postsRes.data.posts);
    } catch (err) {
      console.error('Error fetching dashboard info:', err);
      setToast({ message: 'Failed to load dashboard data.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchDashboardData();
    }
  }, [userId]);

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to permanently delete this blog post? This action cannot be undone.')) {
      setDeleteLoadingId(postId);
      try {
        await api.delete(`/posts/${postId}`);
        setToast({ message: 'Post removed successfully!', type: 'success' });
        
        // Refresh local listings and stats count
        setPosts(posts.filter(p => (p._id || p.id) !== postId));
        setStats(prev => ({
          ...prev,
          totalPosts: prev.totalPosts - 1
        }));
      } catch (err) {
        setToast({ message: err.response?.data?.message || 'Failed to remove post.', type: 'error' });
      } finally {
        setDeleteLoadingId(null);
      }
    }
  };

  const getImageUrl = (img) => {
    if (!img) return '/uploads/seeded-blog-banner.png';
    if (img.startsWith('http')) return img;
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  if (loading && posts.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400 font-semibold tracking-wider animate-pulse">
          Loading dashboard analytics...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <LayoutDashboard className="w-8 h-8 text-indigo-500" />
            Writer Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Analyze your performance metrics and manage your published works
          </p>
        </div>

        <Link
          to="/create-post"
          className="glow-btn inline-flex items-center gap-1.5 px-5 py-3 bg-gradient-to-r from-indigo-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white text-xs font-bold rounded-2xl shadow-xl shadow-indigo-600/10 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Write New Article
        </Link>
      </div>

      {/* 1. Analytics Cards Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Posts Card */}
        <div className="glassmorphism p-6 rounded-2xl border border-white/5 flex items-center justify-between gap-4 shadow-md">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Articles</span>
            <p className="text-3xl font-black text-white">{stats.totalPosts}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* Total Views Card */}
        <div className="glassmorphism p-6 rounded-2xl border border-white/5 flex items-center justify-between gap-4 shadow-md">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Simulated Views</span>
            <p className="text-3xl font-black text-white">{stats.totalViews.toLocaleString()}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
            <Eye className="w-6 h-6" />
          </div>
        </div>

        {/* Total Comments Card */}
        <div className="glassmorphism p-6 rounded-2xl border border-white/5 flex items-center justify-between gap-4 shadow-md">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Comments Count</span>
            <p className="text-3xl font-black text-white">{stats.totalComments}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center border border-pink-500/20 text-pink-400">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* 2. Management Table for Authored Posts */}
      <div className="glassmorphism rounded-2xl border border-white/5 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5 bg-slate-900/40">
          <h2 className="text-lg font-bold text-white tracking-tight">Your Published Stories</h2>
        </div>

        {posts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/20">
                  <th className="px-6 py-3.5">Title</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Published Date</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {posts.map((post) => {
                  const pId = post._id || post.id;
                  return (
                    <tr key={pId} className="hover:bg-white/2 transition-colors">
                      {/* Post title info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={getImageUrl(post.featuredImage)}
                            alt=""
                            className="w-10 h-7 rounded object-cover flex-shrink-0"
                          />
                          <Link 
                            to={`/post/${pId}`}
                            className="text-sm font-semibold text-slate-100 hover:text-indigo-400 transition-colors line-clamp-1 max-w-sm md:max-w-md"
                          >
                            {post.title}
                          </Link>
                        </div>
                      </td>

                      {/* Post category */}
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2 py-0.5 text-[10px] font-bold text-slate-300 border border-slate-700/80 rounded-md">
                          {post.category}
                        </span>
                      </td>

                      {/* Post date */}
                      <td className="px-6 py-4 text-xs text-slate-400 font-medium">
                        {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>

                      {/* Management Edit / Delete controls */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <Link
                            to={`/edit-post/${pId}`}
                            className="p-2 text-indigo-400 hover:text-indigo-300 bg-indigo-500/5 hover:bg-indigo-500/10 rounded-lg border border-indigo-500/10 transition-colors"
                            title="Edit Post"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
                          
                          <button
                            onClick={() => handleDeletePost(pId)}
                            disabled={deleteLoadingId === pId}
                            className="p-2 text-rose-400 hover:text-rose-300 bg-rose-500/5 hover:bg-rose-500/10 rounded-lg border border-rose-500/10 transition-colors disabled:opacity-50"
                            title="Delete Post"
                          >
                            {deleteLoadingId === pId ? (
                              <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 px-4">
            <AlertTriangle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white mb-1">No articles found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
              You haven't written any posts yet. Express your ideas and publish your very first coding guide!
            </p>
            <Link
              to="/create-post"
              className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl"
            >
              Write First Article
            </Link>
          </div>
        )}
      </div>

      {/* Dynamic Toast notifications */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Dashboard;
