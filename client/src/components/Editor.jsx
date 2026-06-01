import React, { useState, useRef } from 'react';
import { Bold, Italic, Heading2, Heading3, Quote, List, ListOrdered, Code, Eye, Code2 } from 'lucide-react';

const Editor = ({ value, onChange, placeholder = "Start writing your article here..." }) => {
  const [isPreview, setIsPreview] = useState(false);
  const textareaRef = useRef(null);

  // Helper to insert HTML tags at current selection caret position
  const insertTag = (openTag, closeTag) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);
    
    // Wrap selection or insert empty tag template
    const replacement = `${openTag}${selectedText || 'text'}${closeTag}`;
    const newValue = text.substring(0, start) + replacement + text.substring(end);
    
    onChange(newValue);

    // Refocus and select the newly inserted text
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + openTag.length, start + openTag.length + (selectedText || 'text').length);
    }, 50);
  };

  return (
    <div className="w-full glassmorphism border border-white/10 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/30 transition-all duration-300">
      
      {/* Editor Control Panel */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-slate-900/60 border-b border-white/5">
        
        {/* Formatting buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => insertTag('<strong>', '</strong>')}
            disabled={isPreview}
            className="p-2 text-slate-400 hover:text-white disabled:opacity-20 hover:bg-white/5 rounded-lg transition-colors"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          
          <button
            type="button"
            onClick={() => insertTag('<em>', '</em>')}
            disabled={isPreview}
            className="p-2 text-slate-400 hover:text-white disabled:opacity-20 hover:bg-white/5 rounded-lg transition-colors"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          
          <button
            type="button"
            onClick={() => insertTag('<h2>', '</h2>')}
            disabled={isPreview}
            className="p-2 text-slate-400 hover:text-white disabled:opacity-20 hover:bg-white/5 rounded-lg transition-colors"
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => insertTag('<h3>', '</h3>')}
            disabled={isPreview}
            className="p-2 text-slate-400 hover:text-white disabled:opacity-20 hover:bg-white/5 rounded-lg transition-colors"
            title="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          
          <span className="w-[1px] h-5 bg-white/10 mx-1"></span>

          <button
            type="button"
            onClick={() => insertTag('<blockquote>"', '"</blockquote>')}
            disabled={isPreview}
            className="p-2 text-slate-400 hover:text-white disabled:opacity-20 hover:bg-white/5 rounded-lg transition-colors"
            title="Quote Block"
          >
            <Quote className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => insertTag('<ul>\n  <li>', '</li>\n</ul>')}
            disabled={isPreview}
            className="p-2 text-slate-400 hover:text-white disabled:opacity-20 hover:bg-white/5 rounded-lg transition-colors"
            title="Bulleted List"
          >
            <List className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => insertTag('<pre><code>', '</code></pre>')}
            disabled={isPreview}
            className="p-2 text-slate-400 hover:text-white disabled:opacity-20 hover:bg-white/5 rounded-lg transition-colors"
            title="Code Block"
          >
            <Code className="w-4 h-4" />
          </button>
        </div>

        {/* View Mode toggler */}
        <div className="flex items-center gap-1.5 bg-slate-950/40 p-1 rounded-xl border border-white/5">
          <button
            type="button"
            onClick={() => setIsPreview(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              !isPreview 
                ? 'bg-indigo-600 text-white' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => setIsPreview(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              isPreview 
                ? 'bg-indigo-600 text-white' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        </div>

      </div>

      {/* Editor Content Area */}
      <div className="relative min-h-[300px] bg-slate-950/20">
        {!isPreview ? (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full min-h-[300px] p-5 bg-transparent text-slate-100 placeholder-slate-500 font-mono text-sm leading-relaxed focus:outline-none resize-y"
          />
        ) : (
          <div 
            className="w-full min-h-[300px] p-5 text-slate-200 prose prose-invert max-w-none prose-headings:text-white prose-blockquote:border-l-4 prose-blockquote:border-indigo-500 prose-blockquote:pl-4 prose-blockquote:italic select-text"
            dangerouslySetInnerHTML={{ __html: value || '<p className="text-slate-500 italic">No content written yet. Use the formatting controls above to begin!</p>' }}
          />
        )}
      </div>

      {/* Quick Help Footer */}
      <div className="bg-slate-900/40 border-t border-white/5 px-4 py-1.5 flex items-center justify-between text-[11px] text-slate-500">
        <span>Supports raw HTML tags for absolute control</span>
        <span>Select text and click buttons to format instantly</span>
      </div>

    </div>
  );
};

export default Editor;
