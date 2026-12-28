// src/components/blog/BlogPostActions.jsx
// Like (with its public count) and share buttons of an article. Shown under
// the title and again at the end; both read the same useBlogLikes state.

import React, { useEffect, useState } from 'react';
import { Check, Heart, Share2 } from 'lucide-react';
import { shareLink } from '../../services/share/shareLink';
import { BLOG_ACCENT } from '../../utils/blog';

const UI = {
  en: { like: 'Like', unlike: 'Remove like', share: 'Share', copied: 'Link copied', failed: 'Could not share' },
  es: { like: 'Me gusta', unlike: 'Quitar me gusta', share: 'Compartir', copied: 'Enlace copiado', failed: 'No se pudo compartir' },
  fr: { like: "J'aime", unlike: "Retirer le j'aime", share: 'Partager', copied: 'Lien copié', failed: 'Partage impossible' },
};

const BUTTON = 'inline-flex min-h-[2.75rem] items-center gap-2 text-sm font-semibold text-slate-700 transition-colors hover:text-slate-900';

const BlogPostActions = ({ likes, title, url, lang = 'en', className = '' }) => {
  const ui = UI[lang] || UI.en;
  const { count, liked, toggle } = likes;
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(null), 2500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const handleShare = async () => {
    const result = await shareLink({ title, url, dialogTitle: ui.share });
    if (result === 'copied' || result === 'failed') setFeedback(result);
  };

  const label = liked ? ui.unlike : ui.like;
  const ShareIcon = feedback === 'copied' ? Check : Share2;

  return (
    <div className={`flex items-center gap-6 ${className}`}>
      <button type="button" onClick={toggle} aria-pressed={liked} aria-label={count === null ? label : `${label} (${count})`} className={BUTTON}>
        <Heart
          size={20}
          className={`transition-transform ${liked ? 'scale-110' : ''}`}
          style={liked ? { color: BLOG_ACCENT, fill: BLOG_ACCENT } : undefined}
          aria-hidden="true"
        />
        <span className="tabular-nums">{count === null ? ui.like : count.toLocaleString(lang)}</span>
      </button>
      <button type="button" onClick={handleShare} className={BUTTON}>
        <ShareIcon size={18} aria-hidden="true" />
        <span aria-live="polite">{feedback ? ui[feedback] : ui.share}</span>
      </button>
    </div>
  );
};

export default BlogPostActions;
