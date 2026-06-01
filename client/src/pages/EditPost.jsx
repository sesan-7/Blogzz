import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { API_URL } from '../services/api';
import Editor from '../components/Editor';
import { Edit3, Image as ImageIcon, Save, Loader2, ArrowLeft, AlertOctagon } from 'lucide-react';
import Toast from '../components/Toast';

const PREDEFINED_CATEGORIES = [
  'Technology',
  'Programming',
  'AI',
  'Education',
  'Web Development',
  'Mobile Development',
  'Cloud Computing'
];

const EditPost = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [content, setContent] = useState('');
  const [existingImage, setExistingImage] = useState('');
  const [featuredImage, setFeaturedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(true);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchPostDetails = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        const post = res.data.post;

        // Dynamic client-side ownership check!
        const authorId = post.author?._id || post.author || '';
        const currentUserId = user?._id || user?.id || '';

        if (authorId.toString() !== currentUserId.toString()) {
          setIsAuthorized(false);
          setLoading(false);
          return;
        }

        setTitle(post.title);
        setCategory(post.category);
        setContent(post.content);
        setExistingImage(post.featuredImage);
      } catch (err) {
        console.error('Error fetching post for editing:', err);
        setToast({ message: 'Failed to retrieve blog post details.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    if (id && user) {
      fetchPostDetails();
    }
  }, [id, user]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFeaturedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaveLoading(true);

    if (!title || !category || !content) {
      setFormError('Please fill out all text fields (Title, Category, Content).');
      setSaveLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('content', content);
      if (featuredImage) {
        formData.append('featuredImage', featuredImage);
      }

      await api.put(`/posts/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setToast({ message: 'Blog post updated successfully!', type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to update post.', type: 'error' });
      setSaveLoading(false);
    }
  };

  const getImageUrl = (img) => {
    if (!img) return '/uploads/seeded-blog-banner.png';
    if (img.startsWith('http')) return img;
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  // Render Loader spinner on fetch load
  if (loading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400 font-semibold tracking-wider animate-pulse">
          Loading article records...
        </p>
      </div>
    );
  }

  // Visual guard block if user attempts editing post owned by other writers
  if (!isAuthorized) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[50vh] text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20">
          <AlertOctagon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Edit Access Denied</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          You are not authorized to modify this content. Only the author who published this post has permissions to edit it.
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-white/10 rounded-xl"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-4">
      
      {/* Back link */}
      <button 
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to previous view
      </button>

      {/* Page Header */}
      <div className="border-b border-white/5 pb-4 mb-8">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <Edit3 className="w-8 h-8 text-indigo-500" />
          Edit Article
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Make corrections, adjust tags, or replace the cover featured banner
        </p>
      </div>

      {formError && (
        <div className="mb-6 p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs font-medium text-rose-400">
          {formError}
        </div>
      )}

      {/* Editing Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Article Title</label>
          <input
            type="text"
            placeholder="e.g. Master the Core Principles of Redux State Systems..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm px-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150 font-sans"
            maxLength={100}
            required
          />
          <div className="text-[10px] text-slate-500 text-right font-medium">{title.length}/100 characters</div>
        </div>

        {/* Category & Image input triggers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Topic Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-white text-sm px-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
              required
            >
              <option value="" disabled>Select category topic...</option>
              {PREDEFINED_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Featured Image uploader */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Replace Banner Image (Optional)</label>
            <div 
              onClick={triggerFileInput}
              className="w-full h-11 bg-slate-900 border border-slate-700 hover:border-indigo-500 cursor-pointer rounded-2xl flex items-center justify-between px-4 transition-all"
            >
              <span className="text-xs text-slate-500 truncate max-w-[200px]">
                {featuredImage ? featuredImage.name : 'Change banner photo...'}
              </span>
              <ImageIcon className="w-4 h-4 text-slate-500" />
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />
          </div>

        </div>

        {/* Banner Preview box */}
        <div className="w-full aspect-video md:max-h-[300px] rounded-2xl overflow-hidden border border-white/10 shadow-lg relative bg-slate-950">
          <img 
            src={imagePreview ? imagePreview : getImageUrl(existingImage)} 
            alt="Cover Preview" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute top-3 left-3 px-2.5 py-1 text-[9px] font-extrabold bg-slate-900/80 text-white rounded border border-white/5 uppercase tracking-wide">
            {imagePreview ? 'New Image Preview' : 'Current Active Image'}
          </div>
        </div>

        {/* Rich Text Editor */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Article Content</label>
          <Editor value={content} onChange={setContent} />
        </div>

        {/* Save button */}
        <button
          type="submit"
          disabled={saveLoading}
          className="glow-btn w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/10 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {saveLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving Article Updates...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>

      </form>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default EditPost;
