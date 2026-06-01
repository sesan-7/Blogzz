import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock } from 'lucide-react';
import { API_URL } from '../services/api';

const PostCard = ({ post }) => {
  const { _id, id, title, content, category, featuredImage, author, createdAt } = post;
  const postId = _id || id;

  // Resolve absolute path for images (handles uploads static URL)
  const getImageUrl = (img) => {
    if (!img) return '/uploads/seeded-blog-banner.png';
    if (img.startsWith('http')) return img;
    const baseUrl = API_URL.replace('/api', '');
    return `${baseUrl}${img}`;
  };

  // Utility to clean rich text HTML for the card's snippet text
  const getExcerpt = (htmlString) => {
    if (!htmlString) return '';
    const cleanText = htmlString.replace(/<[^>]*>?/gm, ''); // Regex to strip HTML tags
    return cleanText.length > 120 ? cleanText.substring(0, 120) + '...' : cleanText;
  };

  // Helper to format date cleanly
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Simulate reading time based on content length
  const getReadingTime = (text) => {
    const wpm = 225;
    const words = text.replace(/<[^>]*>?/gm, '').split(/\s+/).length;
    const time = Math.ceil(words / wpm);
    return `${time} min read`;
  };

  const authorName = author?.name || 'Unknown Author';
  const authorAvatar = author?.profileImage || '/uploads/default-avatar.png';

  return (
    <article className="glassmorphism rounded-2xl overflow-hidden flex flex-col h-full bg-white">
      
      {/* Featured Image Link */}
      <Link to={`/post/${postId}`} className="block relative aspect-video overflow-hidden border-b border-zinc-100 bg-zinc-50">
        <img
          src={getImageUrl(featuredImage)}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          loading="lazy"
        />
      </Link>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-grow">
        
        {/* Category & Read Time header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Link 
            to={`/category/${encodeURIComponent(category)}`}
            className="text-[10px] font-bold px-2.5 py-1 rounded-md border border-zinc-200 text-zinc-700 bg-zinc-50 tracking-wider uppercase hover:bg-zinc-100 transition-colors"
          >
            {category}
          </Link>
          <span className="text-xs text-zinc-500 font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
            {getReadingTime(content)}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-extrabold text-black mb-2 leading-snug group-hover:underline transition-all line-clamp-2">
          <Link to={`/post/${postId}`}>{title}</Link>
        </h3>

        {/* Snippet summary */}
        <p className="text-xs text-zinc-500 leading-relaxed mb-5 line-clamp-3">
          {getExcerpt(content)}
        </p>

        {/* Author / Date Footer details */}
        <div className="mt-auto pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
          <Link to={`/author/${author?._id || author?.id}`} className="flex items-center gap-2 group/author">
            <img
              src={getImageUrl(authorAvatar)}
              alt={authorName}
              className="w-7 h-7 rounded-full object-cover border border-zinc-200 group-hover/author:scale-105 transition-transform"
            />
            <span className="text-xs font-bold text-zinc-700 group-hover/author:text-black transition-colors truncate max-w-[100px]">
              {authorName}
            </span>
          </Link>

          <span className="text-xs text-zinc-500 font-semibold flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            {formatDate(createdAt)}
          </span>
        </div>

      </div>
    </article>
  );
};

export default PostCard;
