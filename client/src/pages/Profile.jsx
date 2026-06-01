import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, AlignLeft, Camera, Loader2, Save } from 'lucide-react';
import { API_URL } from '../services/api';
import Toast from '../components/Toast';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);

  // Convert avatar path to server static URL
  const getAvatarUrl = (img) => {
    if (!img) return '/uploads/default-avatar.png';
    if (img.startsWith('http')) return img;
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  // Preview chosen avatar picture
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
    setLoading(true);

    if (!name) {
      setFormError('Name field cannot be left blank.');
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('bio', bio);
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }

      // Call Context Profile update which updates backend AND global state!
      await updateProfile(formData);
      setToast({ message: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setToast({ message: err.message || 'Failed to save changes.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      
      {/* Page header */}
      <div className="border-b border-white/5 pb-4 mb-8">
        <h1 className="text-3xl font-extrabold text-white">Edit Profile</h1>
        <p className="text-sm text-slate-400 mt-1">
          Customize your author card, display avatar, and bio details
        </p>
      </div>

      <div className="glassmorphism border border-white/10 rounded-3xl p-8 shadow-2xl relative">
        {formError && (
          <div className="mb-6 p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs font-medium text-rose-400">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Circular Interactive Avatar Uploader */}
          <div className="flex flex-col items-center justify-center space-y-2.5">
            <div 
              onClick={triggerFileInput}
              className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-slate-700 hover:border-indigo-500 cursor-pointer group bg-slate-900 flex items-center justify-center transition-all shadow-lg"
            >
              {imagePreview ? (
                <img src={imagePreview} alt="New Preview" className="w-full h-full object-cover" />
              ) : (
                <img 
                  src={getAvatarUrl(user?.profileImage)} 
                  alt={user?.name} 
                  className="w-full h-full object-cover" 
                />
              )}
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>
            
            <button 
              type="button" 
              onClick={triggerFileInput}
              className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Change Profile Picture
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          {/* Email input (Read-only security field) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Email Address (Security Linked - Read Only)</label>
            <div className="relative">
              <input
                type="email"
                value={user?.email || ''}
                readOnly
                className="w-full bg-slate-900/40 border border-slate-800 text-slate-500 text-sm pl-10 pr-4 py-3 rounded-2xl cursor-not-allowed focus:outline-none"
              />
              <Mail className="w-4 h-4 text-slate-700 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Name input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Display Name</label>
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

          {/* Bio input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Author Bio</label>
            <div className="relative">
              <textarea
                placeholder="Write something about your experiences..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full min-h-[100px] bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-150 resize-none"
                maxLength={200}
              />
              <AlignLeft className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
            <div className="text-[10px] text-slate-500 text-right font-medium">
              {bio.length}/200 characters limit
            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={loading}
            className="glow-btn w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/10 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Profile Changes
              </>
            )}
          </button>
        </form>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Profile;
