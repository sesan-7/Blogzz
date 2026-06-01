import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, AlignLeft, Camera, Loader2, ArrowRight, BookOpen } from 'lucide-react';
import Toast from '../components/Toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const { register, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Handle avatar image selection and set visual preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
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

    // Validations
    if (!name || !email || !password) {
      setFormError('Please fill out all required fields (Name, Email, Password).');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    try {
      // Build Multipart FormData
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('bio', bio);
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }

      await register(formData);
      setToast({ message: 'Welcome to Blogz! Registration successful.', type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      setToast({ message: err.message || 'Registration failed. Try again.', type: 'error' });
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center py-12">
      <div className="w-full max-w-lg glassmorphism border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        
        {/* Decorative ambient lights */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl"></div>

        {/* Branding header */}
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Create <span className="text-gradient">Account</span>
          </h2>
          <p className="text-sm text-slate-400">
            Join the Blogz writer network to publish your stories
          </p>
        </div>

        {/* Form Error alert */}
        {formError && (
          <div className="mb-6 p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs font-medium text-rose-400">
            {formError}
          </div>
        )}

        {/* Registration Wizard Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Circular Interactive Avatar Uploader */}
          <div className="flex flex-col items-center justify-center space-y-2 mb-4">
            <div 
              onClick={triggerFileInput}
              className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-slate-700 hover:border-indigo-500 cursor-pointer group bg-slate-900 flex items-center justify-center transition-all"
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Avatar Preview" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-slate-600 group-hover:text-indigo-400 transition-colors" />
              )}
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>
            
            <button 
              type="button" 
              onClick={triggerFileInput}
              className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              Upload Profile Image
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Full Name <span className="text-indigo-400">*</span></label>
            <div className="relative">
              <input
                type="text"
                placeholder="Emma Watson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
                required
              />
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Email Address <span className="text-indigo-400">*</span></label>
            <div className="relative">
              <input
                type="email"
                placeholder="emma@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
                required
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Password <span className="text-indigo-400">*</span></label>
            <div className="relative">
              <input
                type="password"
                placeholder="Must be at least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150"
                required
              />
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 font-sans">Short Bio</label>
            <div className="relative">
              <textarea
                placeholder="Tell the community about yourself, your interests, or what you write about..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full min-h-[80px] bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150 resize-none"
                maxLength={200}
              />
              <AlignLeft className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
            <div className="text-[10px] text-slate-500 text-right font-medium">
              {bio.length}/200 characters limit
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="glow-btn w-full py-3.5 bg-gradient-to-r from-indigo-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/10 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Registering Account...
              </>
            ) : (
              <>
                <BookOpen className="w-4 h-4" />
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Footer link */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <span>Already have an account?</span>
          <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 transition-colors">
            Sign in
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

      </div>

      {/* Toast Alert */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Register;
