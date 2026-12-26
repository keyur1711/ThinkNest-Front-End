import { useEffect, useMemo, useRef, useState } from 'react';
import { addComment, getBlogBySlug, getCommentsByBlog, getBlogs } from '../services/api';
import { Helmet } from 'react-helmet-async';
import BlogCard from './BlogCard';
import AdSlot from './AdSlot';
import { Notice } from './UI';
import { calculateReadingTime } from '../utils/readingTime';
import {
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ClockIcon,
  EyeIcon,
  LinkIcon,
  ShareIcon,
} from './Icons';

const isHtmlContent = (str) => /<(p|h[1-6]|div|ul|ol|li|img|blockquote|pre|figure)\b/i.test(str);

const splitAfterFirstBlock = (html) => {
  if (!html) return { before: '', after: '' };
  const regex = /<\/(p|blockquote|ul|ol|pre|h[1-6])>/i;
  const match = regex.exec(html);
  if (!match) return { before: html, after: '' };
  const splitIdx = match.index + match[0].length;
  const before = html.slice(0, splitIdx);
  const after = html.slice(splitIdx).trim();
  return after ? { before, after } : { before: html, after: '' };
};

const plainTextToHtml = (text) => {
  if (!text) return '';
  const cleaned = text.replace(/\r\n/g, '\n');
  const lines = cleaned.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  let html = '';
  for (const line of lines) {
    if (/^\d+[.)]\s+/.test(line)) {
      html += `<h2>${line.replace(/^\d+[.)]\s+/, '')}</h2>\n`;
    } else if (line.length < 60 && !line.endsWith('.') && !line.endsWith(':') && /^[A-Z][A-Za-z\s]+$/.test(line)) {
      html += `<h2>${line}</h2>\n`;
    } else if (/^[-\u2013\u2014\u2022*]\s+/.test(line)) {
      html += `<li>${line.replace(/^[-\u2013\u2014\u2022*]\s+/, '')}</li>\n`;
    } else {
      html += `<p>${line}</p>\n`;
    }
  }
  html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>\n$1</ul>\n');
  return html;
};

const processContentCaptions = (html) => {
  if (!html) return '';
  return html.replace(
    /<p>\s*(<img\s[^>]*>)\s*<\/p>\s*<p>\s*<em>([^<]+)<\/em>\s*<\/p>/gi,
    '<figure>$1<figcaption>$2</figcaption></figure>'
  );
};

const processContent = (content) => {
  if (!content) return '';
  let html = isHtmlContent(content) ? content : plainTextToHtml(content);
  html = processContentCaptions(html);
  return html;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

export default function BlogDetailsPage({ slug, onBack, onSelectTag }) {
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageOk, setImageOk] = useState(true);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentStatus, setCommentStatus] = useState('idle');
  const [commentMessage, setCommentMessage] = useState('');
  const [commentForm, setCommentForm] = useState({ name: '', email: '', comment: '' });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const articleRef = useRef(null);

  const readingTime = useMemo(() => calculateReadingTime(blog?.content), [blog?.content]);
  const shareUrl = useMemo(() => window.location.href, [slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
    let alive = true;
    setLoading(true);
    setError(null);
    setBlog(null);
    setImageOk(true);
    getBlogBySlug(slug)
      .then((res) => {
        if (!alive) return;
        if (res?.success && res?.data) setBlog(res.data);
        else setError(res?.message || 'Failed to load blog');
      })
      .catch((err) => alive && setError(err?.message || 'Failed to load blog'))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [slug]);

  useEffect(() => {
    if (!blog?._id) return;
    let alive = true;
    setCommentsLoading(true);
    getCommentsByBlog(blog._id)
      .then((res) => {
        if (!alive) return;
        if (res?.success && Array.isArray(res?.data)) setComments(res.data);
        else setComments([]);
      })
      .catch(() => alive && setComments([]))
      .finally(() => alive && setCommentsLoading(false));
    return () => { alive = false; };
  }, [blog?._id]);

  useEffect(() => {
    if (!blog?.category) return;
    let alive = true;
    setRelatedLoading(true);
    getBlogs({ category: blog.category, limit: 4 })
      .then((res) => {
        if (alive && res?.success && Array.isArray(res?.data)) {
          setRelatedBlogs(res.data.filter((b) => b._id !== blog._id).slice(0, 3));
        }
      })
      .finally(() => alive && setRelatedLoading(false));
    return () => { alive = false; };
  }, [blog?._id, blog?.category]);

  useEffect(() => {
    const handleScroll = () => {
      if (!articleRef.current) return;
      const el = articleRef.current;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 0;
      const total = Math.max(el.offsetHeight - vh, 0);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      if (total <= 0) {
        setScrollProgress(rect.top < 0 ? 100 : 0);
        return;
      }
      setScrollProgress((scrolled / total) * 100);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [blog?._id]);

  const handleShare = async (type) => {
    const title = blog?.title || 'ThinkNest';
    const url = shareUrl;
    if (type === 'native' && navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // ignore abort
      }
      return;
    }
    if (type === 'copy') {
      try {
        await navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      } catch {
        // ignore clipboard failure
      }
      return;
    }
    const shareLinks = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    };
    window.open(shareLinks[type], '_blank', 'noopener,noreferrer');
  };

  const onCommentChange = (e) => {
    const { name, value } = e.target;
    setCommentForm((p) => ({ ...p, [name]: value }));
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!blog?._id) return;
    if (!commentForm.name.trim() || !commentForm.email.trim() || !commentForm.comment.trim()) return;
    setCommentStatus('loading');
    setCommentMessage('');
    try {
      const res = await addComment({
        name: commentForm.name.trim(),
        email: commentForm.email.trim(),
        comment: commentForm.comment.trim(),
        blogId: blog._id,
      });
      if (res?.success) {
        setCommentStatus('success');
        setCommentMessage('Comment posted');
        setCommentForm({ name: '', email: '', comment: '' });
        const refresh = await getCommentsByBlog(blog._id);
        if (refresh?.success && Array.isArray(refresh?.data)) setComments(refresh.data);
      } else {
        setCommentStatus('error');
        setCommentMessage(res?.message || 'Failed to add comment');
      }
    } catch (err) {
      setCommentStatus('error');
      setCommentMessage(err?.message || 'Failed to add comment');
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Helmet>
        <title>{blog?.title ? `${blog.title} - ThinkNest` : 'ThinkNest'}</title>
        <meta name="description" content={blog?.description || 'Discover thoughtful articles on technology, health, lifestyle, and food.'} />
        <meta name="keywords" content={Array.isArray(blog?.tags) && blog.tags.length ? blog.tags.join(', ') : ['ThinkNest', blog?.category, 'blog', 'articles'].filter(Boolean).join(', ')} />
        {blog?.title && <link rel="canonical" href={shareUrl} />}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={blog?.title || 'ThinkNest'} />
        <meta property="og:description" content={blog?.description || 'Discover thoughtful articles on technology, health, lifestyle, and food.'} />
        <meta property="og:url" content={shareUrl} />
        {blog?.featuredImage && <meta property="og:image" content={blog.featuredImage} />}
        <meta property="og:site_name" content="ThinkNest" />
        {blog?.createdAt && <meta property="article:published_time" content={new Date(blog.createdAt).toISOString()} />}
        {blog?.updatedAt && <meta property="article:modified_time" content={new Date(blog.updatedAt).toISOString()} />}
        {blog?.category && <meta property="article:section" content={blog.category} />}
        {Array.isArray(blog?.tags) && blog.tags.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
        <meta name="twitter:card" content={blog?.featuredImage ? 'summary_large_image' : 'summary'} />
        <meta name="twitter:title" content={blog?.title || 'ThinkNest'} />
        <meta name="twitter:description" content={blog?.description || 'Discover thoughtful articles on technology, health, lifestyle, and food.'} />
        {blog?.featuredImage && <meta name="twitter:image" content={blog.featuredImage} />}
        {blog && (
          <script type="application/ld+json">
            {JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: blog.title,
              description: blog.description,
              image: blog.featuredImage ? [blog.featuredImage] : undefined,
              datePublished: blog.createdAt,
              dateModified: blog.updatedAt || blog.createdAt,
              author: {
                '@type': 'Person',
                name: blog.author || 'ThinkNest Editorial Team',
              },
              publisher: {
                '@type': 'Organization',
                name: 'ThinkNest',
                url: typeof window !== 'undefined' ? window.location.origin : 'https://think-nest-front-end.vercel.app',
                logo: {
                  '@type': 'ImageObject',
                  url: `${typeof window !== 'undefined' ? window.location.origin : 'https://think-nest-front-end.vercel.app'}/favicon.ico`,
                },
              },
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': shareUrl,
              },
            })}
          </script>
        )}
      </Helmet>

      {/* Reading progress bar */}
      {!loading && !error && blog && (
        <div className="fixed inset-x-0 top-14 z-40 h-[2px] bg-hairline pointer-events-none">
          <div
            className="h-full bg-accent transition-[width] duration-75"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}

      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10 pb-12 md:pb-16">
        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-8" aria-busy="true" aria-label="Loading article">
            <div className="max-w-[680px] mx-auto space-y-4">
              <div className="h-4 bg-surface rounded-[4px] w-1/4" />
              <div className="h-10 bg-surface rounded-[4px] w-5/6" />
              <div className="h-5 bg-surface rounded-[4px] w-3/4" />
            </div>
            <div className="aspect-[16/9] bg-surface rounded-[4px]" />
            <div className="max-w-[680px] mx-auto space-y-3">
              <div className="h-4 bg-surface rounded-[4px] w-full" />
              <div className="h-4 bg-surface rounded-[4px] w-11/12" />
              <div className="h-4 bg-surface rounded-[4px] w-4/5" />
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="max-w-[680px] mx-auto">
            <Notice tone="error">{error}</Notice>
          </div>
        )}

        {/* Article */}
        {!loading && !error && blog && (
          <>
            <article ref={articleRef}>
              {/* Editorial Header */}
              <header className="max-w-[680px] mx-auto">
                {/* Back to articles & utilities safely below sticky header, above category label */}
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-hairline">
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-ink-secondary hover:text-accent transition-colors duration-150"
                  >
                    <ChevronLeftIcon className="w-4 h-4" />
                    <span>Back to articles</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {copiedLink && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-accent mr-1.5">
                        <CheckIcon className="w-3.5 h-3.5" />
                        Copied
                      </span>
                    )}
                    {navigator.share && (
                      <button
                        type="button"
                        onClick={() => handleShare('native')}
                        className="w-11 h-11 rounded-[6px] flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
                        aria-label="Share article"
                        title="Share article"
                      >
                        <ShareIcon className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleShare('copy')}
                      className="w-11 h-11 rounded-[6px] flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150"
                      aria-label="Copy link"
                      title="Copy link"
                    >
                      <LinkIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4">
                  <a
                    href={`/#/category/${encodeURIComponent(blog?.category || 'General')}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (blog?.category) {
                        window.location.hash = `#/category/${encodeURIComponent(blog.category)}`;
                        window.scrollTo({ top: 0 });
                      }
                    }}
                    className="text-xs font-semibold uppercase tracking-[0.06em] text-accent hover:text-accent-hover transition-colors duration-150"
                  >
                    {blog?.category || 'General'}
                  </a>

                  {blog?.createdAt && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted tabular-nums">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      {formatDate(blog.createdAt)}
                    </span>
                  )}

                  {readingTime && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted tabular-nums">
                      <ClockIcon className="w-3.5 h-3.5" />
                      {readingTime} min read
                    </span>
                  )}

                  {blog?.views != null && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted tabular-nums">
                      <EyeIcon className="w-3.5 h-3.5" />
                      {Number(blog.views).toLocaleString()} views
                    </span>
                  )}
                </div>

                <h1 className="tn-heading text-[32px] sm:text-[42px] md:text-[48px] leading-[1.08] tracking-[-0.025em]">
                  {blog?.title}
                </h1>

                {blog?.description && (
                  <p className="mt-4 text-lg sm:text-[20px] text-ink-secondary leading-[1.55] font-normal">
                    {blog.description}
                  </p>
                )}

                {/* Byline & Share Strip */}
                <div className="mt-7 py-4 border-y border-hairline flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-surface border border-hairline flex items-center justify-center text-ink font-medium text-sm">
                      {(blog?.author || 'T').charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="text-sm font-medium text-ink">
                        {blog?.author || 'ThinkNest Editorial Team'}
                      </div>
                      <div className="text-xs text-ink-muted">
                        {blog?.updatedAt && new Date(blog.updatedAt).getTime() - new Date(blog.createdAt).getTime() > 86400000
                          ? `Updated ${formatDate(blog.updatedAt)}`
                          : 'ThinkNest'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink-muted mr-1">Share</span>
                    {['twitter', 'linkedin'].map((platform) => (
                      <button
                        key={platform}
                        type="button"
                        onClick={() => handleShare(platform)}
                        className="min-h-[44px] sm:min-h-[36px] px-3 rounded-[4px] text-xs font-medium text-ink-secondary border border-hairline hover:border-hairline-strong hover:text-ink transition-colors duration-150"
                      >
                        {platform === 'twitter' ? 'X / Twitter' : 'LinkedIn'}
                      </button>
                    ))}
                  </div>
                </div>
              </header>

              {/* 3-Column Outer-Gutter Side Rail Wrapper (beside hero image and article column) */}
              <div className="mt-8 md:mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,680px)_160px] xl:grid-cols-[1fr_minmax(0,680px)_1fr] gap-12 items-start">
                {/* Left Outer-Gutter Rail (1280px+); keeps center column centered on 1024-1279px */}
                <div className="hidden lg:block justify-self-start">
                  <div className="hidden xl:block sticky top-24">
                    <AdSlot id="article-rail-left" size="skyscraper" />
                  </div>
                </div>

                {/* Centered Article Column (max 680px): Hero Image + Reading Content */}
                <div className="min-w-0 max-w-[680px] w-full mx-auto">
                  {blog?.featuredImage && imageOk && (
                    <figure className="mb-8 md:mb-10">
                      <div className="overflow-hidden rounded-[4px] bg-surface aspect-[16/9]">
                        <img
                          src={blog.featuredImage}
                          alt={blog?.title || 'Article lead image'}
                          className="w-full h-full object-cover"
                          onError={() => setImageOk(false)}
                        />
                      </div>
                    </figure>
                  )}
                  {(() => {
                    const processed = processContent(blog?.content);
                    const { before, after } = splitAfterFirstBlock(processed);
                    return (
                      <>
                        <div
                          className="blog-content"
                          dangerouslySetInnerHTML={{ __html: before }}
                        />
                        {after && (
                          <>
                            {/* Mobile/Tablet only (<1024px): after first content block */}
                            <AdSlot id="article-slot-1" size="leaderboard" className="my-12 lg:hidden" />
                            <div
                              className="blog-content"
                              dangerouslySetInnerHTML={{ __html: after }}
                            />
                          </>
                        )}
                      </>
                    );
                  })()}

                  {/* Tablet/Desktop (<1280px) & Mobile: after last content block, before Tags */}
                  <AdSlot id="article-slot-2" size="leaderboard" className="my-12 xl:hidden" />

                  {/* Tags */}
                  {Array.isArray(blog?.tags) && blog.tags.length > 0 && (
                    <div className="mt-10 pt-6 border-t border-hairline flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-ink-muted mr-1">Tags</span>
                      {blog.tags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            if (onSelectTag) {
                              onSelectTag(tag);
                            } else {
                              window.location.hash = `#/?search=${encodeURIComponent(tag)}`;
                            }
                          }}
                          className="inline-flex items-center min-h-[36px] px-2.5 py-1 rounded-[4px] border border-hairline text-accent hover:border-accent text-xs font-medium transition-colors duration-150"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Author Bio */}
                  <div className="mt-10 py-6 border-y border-hairline flex items-start gap-4">
                    <div className="w-10 h-10 rounded-[4px] bg-ink text-canvas flex items-center justify-center text-base font-serif font-semibold shrink-0">
                      {(blog?.author || 'T').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-[0.06em] text-accent mb-0.5">
                        Written by
                      </div>
                      <h2 className="font-serif font-semibold text-lg text-ink mb-1">
                        {blog?.author || 'ThinkNest Editorial Team'}
                      </h2>
                      <p className="text-sm text-ink-secondary leading-relaxed">
                        Publishing thoughtful essays and practical reporting across technology, health, and everyday living on ThinkNest.
                      </p>
                    </div>
                  </div>

                  {/* Between Written by and Discussion (all viewports) */}
                  <div className="my-12">
                    <AdSlot id="article-slot-3" size="leaderboard" />
                  </div>

                  {/* Discussion */}
                  <section className="mt-12">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="tn-heading text-2xl">Discussion</h2>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                </span>
              </div>

              <form
                onSubmit={submitComment}
                className="p-5 rounded-[6px] border border-hairline bg-surface/50 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div>
                  <label htmlFor="comment-name" className="block text-xs font-medium text-ink mb-1.5">
                    Name <span className="text-accent">*</span>
                  </label>
                  <input
                    id="comment-name"
                    name="name"
                    value={commentForm.name}
                    onChange={onCommentChange}
                    placeholder="Your name"
                    className="tn-input"
                    disabled={commentStatus === 'loading'}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="comment-email" className="block text-xs font-medium text-ink mb-1.5">
                    Email <span className="text-accent">*</span>
                  </label>
                  <input
                    id="comment-email"
                    name="email"
                    type="email"
                    value={commentForm.email}
                    onChange={onCommentChange}
                    placeholder="you@example.com"
                    className="tn-input"
                    disabled={commentStatus === 'loading'}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="comment-body" className="block text-xs font-medium text-ink mb-1.5">
                    Comment <span className="text-accent">*</span>
                  </label>
                  <textarea
                    id="comment-body"
                    name="comment"
                    value={commentForm.comment}
                    onChange={onCommentChange}
                    placeholder="Share your thoughts on this article"
                    rows={4}
                    className="tn-textarea"
                    disabled={commentStatus === 'loading'}
                    required
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={commentStatus === 'loading'}
                    className="tn-btn-primary"
                  >
                    {commentStatus === 'loading' ? 'Posting…' : 'Post comment'}
                  </button>
                  {commentMessage && (
                    <div className="flex-1 min-w-[200px]">
                      <Notice tone={commentStatus === 'error' ? 'error' : 'success'}>
                        {commentMessage}
                      </Notice>
                    </div>
                  )}
                </div>
              </form>

              <div className="mt-6 divide-y divide-hairline">
                {commentsLoading && (
                  <div className="text-sm text-ink-muted py-4">Loading comments…</div>
                )}
                {!commentsLoading && comments.length === 0 && (
                  <div className="text-sm text-ink-muted py-6">
                    No comments yet. Start the discussion above.
                  </div>
                )}
                {comments.map((c) => (
                  <div key={c._id} className="py-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-surface border border-hairline flex items-center justify-center text-xs font-medium text-ink">
                          {(c.name || 'A').charAt(0).toUpperCase()}
                        </span>
                        <span className="font-medium text-sm text-ink">
                          {c.name || 'Anonymous'}
                        </span>
                      </div>
                      {c.createdAt && (
                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                          {new Date(c.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                      {c.comment}
                    </p>
                  </div>
                ))}
                    </div>
                  </section>

                  {/* Fallback 4th slot below comments on <1024px only if article had a single block */}
                  {!splitAfterFirstBlock(processContent(blog?.content)).after && (
                    <div className="mt-12 lg:hidden">
                      <AdSlot id="article-slot-4" size="leaderboard" />
                    </div>
                  )}
                </div>

                {/* Right Outer-Gutter Rail (1024px+) */}
                <div className="hidden lg:block justify-self-end">
                  <div className="sticky top-24">
                    <AdSlot id="article-rail-right" size="skyscraper" />
                  </div>
                </div>
              </div>
            </article>
          </>
        )}
      </div>

      {/* Related Stories */}
      {!loading && !error && blog && !relatedLoading && relatedBlogs.length > 0 && (
        <section className="border-t border-hairline">
          <div className="tn-container py-10 md:py-12">
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-hairline">
              <h2 className="tn-label text-ink">More in {blog?.category}</h2>
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] text-xs font-medium text-accent hover:text-accent-hover transition-colors duration-150"
              >
                All stories
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-8">
              {relatedBlogs.map((b) => (
                <BlogCard key={b._id} blog={b} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pre-footer Leaderboard (all viewports) */}
      {!loading && !error && blog && (
        <div className="tn-container my-12">
          <AdSlot id="article-pre-footer" size="leaderboard" />
        </div>
      )}
    </div>
  );
}
