import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { API_URL } from '../services/api';
import PostCard from '../components/PostCard';
import { Calendar, User, Clock, ArrowLeft, Loader2, BookOpen, Share2 } from 'lucide-react';
import Toast from '../components/Toast';

const SinglePost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchPostDetails = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts/${id}`);
        setPost(res.data.post);
        setRelatedPosts(res.data.relatedPosts || []);
        setRecentPosts(res.data.recentPosts || []);
      } catch (err) {
        console.error('Error fetching single post:', err);
        setToast({ message: 'Failed to load blog post details.', type: 'error' });
        setTimeout(() => navigate('/'), 2000);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPostDetails();
      // Smoothly scroll browser viewport to top when post changes!
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [id, navigate]);

  const getImageUrl = (img) => {
    if (!img) return '/uploads/seeded-blog-banner.png';
    if (img.startsWith('http')) return img;
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getReadingTime = (text) => {
    if (!text) return '1 min read';
    const wpm = 225;
    const words = text.replace(/<[^>]*>?/gm, '').split(/\s+/).length;
    const time = Math.ceil(words / wpm);
    return `${time} min read`;
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setToast({ message: 'Article URL copied to clipboard!', type: 'success' });
  };

  if (loading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400 font-semibold tracking-wider animate-pulse">
          Opening article page...
        </p>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="space-y-10 max-w-4xl mx-auto py-2">
      
      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home feed
      </button>

      {/* 1. Article Header Info */}
      <header className="space-y-4 text-center md:text-left">
        
        {/* Category Badge & Stats row */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
          <Link
            to={`/category/${encodeURIComponent(post.category)}`}
            className="px-3 py-1 text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-md tracking-wider uppercase"
          >
            {post.category}
          </Link>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            {getReadingTime(post.content)}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            {formatDate(post.createdAt)}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
          {post.title}
        </h1>

        {/* Author signature row */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <Link to={`/author/${post.author?._id || post.author?.id}`} className="flex items-center gap-3 justify-center sm:justify-start group">
            <img
              src={getImageUrl(post.author?.profileImage)}
              alt={post.author?.name}
              className="w-11 h-11 rounded-full object-cover border border-white/10 group-hover:border-indigo-500 transition-colors"
            />
            <div className="text-left">
              <p className="text-sm font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                {post.author?.name || 'Emma Watson'}
              </p>
              <p className="text-xs text-slate-500">Verified Technical Writer</p>
            </div>
          </Link>

          {/* Social Share action button */}
          <button
            onClick={handleShare}
            className="glow-btn inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-slate-900 border border-slate-700/80 hover:border-slate-600 text-slate-300 hover:text-white text-xs font-semibold rounded-xl self-center sm:self-auto transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Article
          </button>
        </div>

      </header>

      {/* 2. Featured Image Hero Banner */}
      <section className="w-full aspect-video md:max-h-[420px] rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
        <img
          src={getImageUrl(post.featuredImage)}
          alt={post.title}
          className="w-full h-full object-cover"
        />
      </section>

      {/* 3. HTML Content Body */}
      <article 
        className="text-slate-200 leading-relaxed text-base md:text-lg select-text select-all space-y-6 prose prose-invert max-w-none 
        prose-headings:text-white prose-headings:font-bold prose-headings:tracking-tight prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4 
        prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3 prose-p:mb-5 prose-blockquote:border-l-4 prose-blockquote:border-indigo-500 
        prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:bg-white/2 prose-blockquote:py-2 prose-blockquote:rounded-r-lg
        prose-strong:text-white prose-ul:list-disc prose-ul:pl-6 prose-ol:list-decimal prose-ol:pl-6 prose-li:mb-1.5 
        prose-pre:bg-slate-950 prose-pre:p-4 prose-pre:rounded-2xl prose-pre:border prose-pre:border-white/5 prose-code:font-mono prose-code:text-indigo-400"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* 4. Author Bio Box */}
      {post.author && (
        <section className="p-6 md:p-8 rounded-3xl glassmorphism border border-white/5 shadow-lg flex flex-col md:flex-row items-center md:items-start gap-6 mt-16">
          <img
            src={getImageUrl(post.author.profileImage)}
            alt={post.author.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500/20 shadow-md flex-shrink-0"
          />
          <div className="space-y-2 text-center md:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white">
                About the Author: <span className="text-indigo-400">{post.author.name}</span>
              </h3>
              <Link 
                to={`/author/${post.author._id || post.author.id}`}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-wider"
              >
                View Author Portfolio
              </Link>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {post.author.bio || 'This author has not added a bio description yet, but keeps publishing amazing articles on our platform!'}
            </p>
          </div>
        </section>
      )}

      {/* 5. Related Articles Suggestions */}
      {relatedPosts.length > 0 && (
        <section className="space-y-6 pt-12 border-t border-white/5">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">Related Stories</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPosts.map((rPost) => (
              <PostCard key={rPost._id || rPost.id} post={rPost} />
            ))}
          </div>
        </section>
      )}

      {/* 6. Recent Publications Sidebar / Suggestions */}
      {recentPosts.length > 0 && (
        <section className="space-y-6 pt-12 border-t border-white/5">
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            Recent Stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentPosts.map((rPost) => (
              <PostCard key={rPost._id || rPost.id} post={rPost} />
            ))}
          </div>
        </section>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default SinglePost;
