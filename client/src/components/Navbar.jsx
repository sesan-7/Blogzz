import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, LogOut, LayoutDashboard, User, Edit, Menu, X, BookOpen } from 'lucide-react';
import { API_URL } from '../services/api';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  // Convert avatar path to backend static url
  const getAvatarUrl = (img) => {
    if (!img) return '/uploads/default-avatar.png';
    if (img.startsWith('http')) return img;
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  return (
    <nav className="sticky top-0 z-40 w-full bg-white border-b border-zinc-200 px-4 md:px-8 py-3.5 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Branding Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white group-hover:scale-105 transition-transform duration-200 shadow-sm">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-black">
            Blogz
          </span>
        </Link>

        {/* Global Desktop Search Input */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative w-72 max-w-lg">
          <input
            type="text"
            placeholder="Search articles, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-zinc-200 text-black placeholder-zinc-400 text-sm pl-4 pr-10 py-2 rounded-xl focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all duration-200"
          />
          <button type="submit" className="absolute right-3 text-zinc-400 hover:text-black transition-colors duration-150">
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm font-bold text-zinc-700 hover:text-black transition-colors">Home</Link>
          <Link to="/category/Technology" className="text-sm font-bold text-zinc-700 hover:text-black transition-colors">Categories</Link>

          {/* Authenticated / Guest User controls */}
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <Link 
                to="/create-post"
                className="glow-btn flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl"
              >
                <Edit className="w-3.5 h-3.5" />
                Write Post
              </Link>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 focus:outline-none"
                >
                  <img
                    src={getAvatarUrl(user.profileImage)}
                    alt={user.name}
                    className="w-9 h-9 rounded-full object-cover border border-zinc-200 hover:scale-105 transition-transform"
                  />
                </button>

                {dropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)}></div>
                    <div className="absolute right-0 mt-3 w-56 bg-white border border-zinc-200 rounded-2xl shadow-xl py-2 z-20 animate-fade-in">
                      <div className="px-4 py-2 border-b border-zinc-100 mb-1">
                        <p className="text-sm font-extrabold text-black truncate">{user.name}</p>
                        <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                      </div>
                      
                      <Link
                        to="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-zinc-700 hover:text-black hover:bg-zinc-50 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-zinc-400" />
                        Dashboard
                      </Link>
                      
                      <Link
                        to={`/profile`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-zinc-700 hover:text-black hover:bg-zinc-50 transition-colors"
                      >
                        <User className="w-4 h-4 text-zinc-400" />
                        Edit Profile
                      </Link>
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-xs font-bold text-zinc-700 hover:text-black px-4 py-2 rounded-xl transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="text-xs font-bold px-4 py-2.5 bg-black text-white rounded-xl hover:bg-zinc-800 border border-black shadow-sm hover:shadow-md transition-all duration-150"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger menu toggle */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-black hover:opacity-75 focus:outline-none"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-zinc-200 flex flex-col gap-4 animate-fade-in bg-white">
          
          {/* Mobile search bar */}
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-zinc-200 text-black placeholder-zinc-400 text-sm pl-4 pr-10 py-2 rounded-xl focus:outline-none focus:border-black"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-zinc-400">
              <Search className="w-4 h-4" />
            </button>
          </form>

          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-zinc-700 hover:text-black font-bold text-sm">Home</Link>
          <Link to="/category/Technology" onClick={() => setMobileMenuOpen(false)} className="text-zinc-700 hover:text-black font-bold text-sm">Categories</Link>

          {isAuthenticated ? (
            <div className="flex flex-col gap-3 pt-2 border-t border-zinc-200">
              <div className="flex items-center gap-3">
                <img
                  src={getAvatarUrl(user.profileImage)}
                  alt={user.name}
                  className="w-10 h-10 rounded-full object-cover border border-zinc-200"
                />
                <div>
                  <p className="text-sm font-extrabold text-black">{user.name}</p>
                  <p className="text-xs text-zinc-500">{user.email}</p>
                </div>
              </div>
              
              <Link
                to="/create-post"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2.5 bg-black text-white text-sm font-bold rounded-xl border border-black shadow-sm"
              >
                <Edit className="w-4 h-4 text-white" />
                Write Post
              </Link>
              
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 text-zinc-700 hover:text-black font-bold"
              >
                <LayoutDashboard className="w-4 h-4 text-zinc-400" />
                Dashboard
              </Link>
              
              <Link
                to={`/profile`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 text-zinc-700 hover:text-black font-bold"
              >
                <User className="w-4 h-4 text-zinc-400" />
                Edit Profile
              </Link>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 py-2 text-rose-600 font-bold text-left"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-2 border-t border-zinc-200">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 text-sm font-bold text-zinc-700 border border-zinc-200 rounded-xl bg-white"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 text-sm font-bold bg-black text-white rounded-xl border border-black shadow-sm"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
