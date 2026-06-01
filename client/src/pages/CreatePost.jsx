import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Editor from '../components/Editor';
import { FileText, Image as ImageIcon, Send, Loader2, ArrowLeft } from 'lucide-react';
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

const CreatePost = () => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Preview featured image banner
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
    setLoading(true);

    // Validations
    if (!title || !category || !content) {
      setFormError('Please fill out all text fields (Title, Category, Content).');
      setLoading(false);
      return;
    }

    if (!featuredImage) {
      setFormError('Please upload a featured banner image for this story.');
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('content', content);
      formData.append('featuredImage', featuredImage);

      await api.post('/posts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setToast({ message: 'Blog post published successfully!', type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to publish post.', type: 'error' });
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4">
      
      {/* Back button link */}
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
          <FileText className="w-8 h-8 text-indigo-500" />
          Create New Article
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Express your ideas, add rich formatting, and share your technical guidelines
        </p>
      </div>

      {formError && (
        <div className="mb-6 p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs font-medium text-rose-400">
          {formError}
        </div>
      )}

      {/* Creation form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Title Input */}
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

        {/* Category selector & Featured Image Selector row */}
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

          {/* Featured Image File Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Featured Image Banner</label>
            <div 
              onClick={triggerFileInput}
              className="w-full h-11 bg-slate-900 border border-slate-700 hover:border-indigo-500 cursor-pointer rounded-2xl flex items-center justify-between px-4 transition-all"
            >
              <span className="text-xs text-slate-500 truncate max-w-[200px]">
                {featuredImage ? featuredImage.name : 'Choose cover picture...'}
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

        {/* Featured Image Banner Preview box */}
        {imagePreview && (
          <div className="w-full aspect-video md:max-h-[300px] rounded-2xl overflow-hidden border border-white/10 shadow-lg relative bg-slate-950">
            <img src={imagePreview} alt="Cover Preview" className="w-full h-full object-cover" />
            <div className="absolute top-3 left-3 px-2.5 py-1 text-[9px] font-extrabold bg-slate-900/80 text-white rounded border border-white/5 uppercase tracking-wide">
              Cover Image Preview
            </div>
          </div>
        )}

        {/* Custom Rich Text Editor */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Article Content</label>
          <Editor value={content} onChange={setContent} />
        </div>

        {/* Submit button controls */}
        <button
          type="submit"
          disabled={loading}
          className="glow-btn w-full py-4 bg-gradient-to-r from-indigo-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/10 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading Assets & Writing Post...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Publish Article
            </>
          )}
        </button>

      </form>

      {/* Floating toast notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default CreatePost;
