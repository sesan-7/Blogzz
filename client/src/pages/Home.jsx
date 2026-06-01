import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import { ArrowRight, BookOpen, Loader2, Sparkles } from 'lucide-react';

const PREDEFINED_CATEGORIES = [
  'Technology',
  'Programming',
  'AI',
  'Education',
  'Web Development',
  'Mobile Development',
  'Cloud Computing'
];

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/posts?page=${page}&limit=7`); // fetch 7 posts (1 for featured banner, 6 for grid)
        const allPosts = res.data.posts;
        
        if (allPosts.length > 0) {
          // Set the very first post in the feed as the featured banner post
          setFeaturedPost(allPosts[0]);
          setPosts(allPosts.slice(1));
        } else {
          setFeaturedPost(null);
          setPosts([]);
        }
        
        setPages(res.data.pages);
      } catch (err) {
        console.error('Error fetching home posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [page]);

  const handleSearch = (query) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const getFeaturedImageUrl = (img) => {
    if (!img) return '/uploads/seeded-blog-banner.png';
    if (img.startsWith('http')) return img;
    const baseUrl = api.defaults.baseURL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  return (
    <div className="space-y-12">
      
      {/* 1. Hero Landing Section */}
      <section className="text-center space-y-6 py-8 md:py-12 max-w-4xl mx-auto">

        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Where Knowledge Meets <br />
          <span className="text-gradient">Limitless Inspiration</span>
        </h1>
        
        <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Explore production-grade guides, coding concepts, and technological futures curated by our developer network. Sign up to share your stories.
        </p>

        {/* Global Search Bar */}
        <div className="pt-2">
          <SearchBar onSearch={handleSearch} placeholder="Explore articles, tags, authors..." />
        </div>
      </section>

      {/* 2. Predefined Category Selector Pill Slider */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <h2 className="text-lg font-bold text-white tracking-tight">Explore Categories</h2>
        </div>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-3 pt-1 -mx-4 px-4 scrollbar-thin">
          {PREDEFINED_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/category/${encodeURIComponent(cat)}`}
              className="flex-shrink-0 px-4 py-2 border border-slate-700/80 hover:border-indigo-500 text-slate-300 hover:text-white bg-slate-900/40 hover:bg-indigo-600/5 text-xs font-semibold rounded-xl transition-all duration-200"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Loading Skeleton Panel */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] py-12">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
          <p className="text-xs text-slate-500 font-semibold tracking-widest uppercase animate-pulse">
            Syncing post networks...
          </p>
        </div>
      ) : (
        <>
          {/* 3. Featured Banner Post */}
          {featuredPost && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-white tracking-tight">Featured Story</h2>
              <div className="glassmorphism rounded-3xl overflow-hidden border border-white/5 hover:border-white/10 transition-all duration-300 grid grid-cols-1 lg:grid-cols-2 shadow-2xl">
                
                {/* Featured image banner */}
                <div className="relative aspect-video lg:aspect-auto min-h-[250px] lg:h-full overflow-hidden">
                  <img
                    src={getFeaturedImageUrl(featuredPost.featuredImage)}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover hover:scale-102 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-950/60 to-transparent"></div>
                </div>

                {/* Banner Content info */}
                <div className="p-6 md:p-8 flex flex-col justify-center space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-md tracking-wider uppercase">
                      {featuredPost.category}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {new Date(featuredPost.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>

                  <h3 className="text-2xl md:text-3xl font-extrabold text-white leading-tight hover:text-indigo-400 transition-colors">
                    <Link to={`/post/${featuredPost._id || featuredPost.id}`}>{featuredPost.title}</Link>
                  </h3>

                  <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                    {featuredPost.content.replace(/<[^>]*>?/gm, '')}
                  </p>

                  {/* Writer profile row */}
                  <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={getFeaturedImageUrl(featuredPost.author?.profileImage)}
                        alt={featuredPost.author?.name}
                        className="w-10 h-10 rounded-full object-cover border border-white/10"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">{featuredPost.author?.name || 'Emma Watson'}</p>
                        <p className="text-xs text-slate-500">Author & Content Creator</p>
                      </div>
                    </div>

                    <Link
                      to={`/post/${featuredPost._id || featuredPost.id}`}
                      className="glow-btn inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-white/10 transition-colors"
                    >
                      Read Full Article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

              </div>
            </section>
          )}

          {/* 4. Latest Articles Feed Grid */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Recent Articles</h2>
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
                <h3 className="text-base font-semibold text-white mb-1">No additional posts found</h3>
                <p className="text-xs text-slate-500">Verify filters or contribute by writing a post!</p>
              </div>
            )}

            {/* Pagination Controls */}
            <Pagination page={page} pages={pages} onPageChange={(p) => setPage(p)} />
          </section>
        </>
      )}

    </div>
  );
};

export default Home;
