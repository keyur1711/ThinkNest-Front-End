import { useEffect, useMemo, useRef, useState } from 'react';
import { addComment, getBlogBySlug, getCommentsByBlog, getBlogs } from '../services/api';
import { Helmet } from 'react-helmet-async';
import BlogCard from './BlogCard';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ClockIcon,
  EyeIcon,
  LinkIcon,
  ShareIcon,
} from './Icons';

const calculateReadingTime = (content) => {
  if (!content) return null;
  const words = String(content).replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const isHtmlContent = (str) => /<(p|h[1-6]|div|ul|ol|li|img|blockquote|pre|figure)\b/i.test(str);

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

export default function BlogDetailsPage({ slug, onBack }) {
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
    <div className="min-h-screen bg-paper-bg">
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
        <div className="fixed inset-x-0 top-16 z-40 h-[2px] bg-paper-ink/8 pointer-events-none">
          <div
            className="h-full bg-primary-600 transition-[width] duration-75"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}

      <div className="max-w-[920px] mx-auto px-6 sm:px-8 pt-8 pb-14 md:pt-12 md:pb-20">
        {/* Top Utility Row */}
        <div className="max-w-[680px] mx-auto flex items-center justify-between mb-8 md:mb-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-paper-secondary hover:text-paper-ink transition-colors duration-150"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            <span>Back to articles</span>
          </button>

          <div className="flex items-center gap-1.5">
            {copiedLink && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 mr-1.5">
                <CheckIcon className="w-3.5 h-3.5" />
                Copied
              </span>
            )}
            {navigator.share && (
              <button
                type="button"
                onClick={() => handleShare('native')}
                className="w-9 h-9 rounded-[8px] flex items-center justify-center text-paper-secondary hover:text-paper-ink hover:bg-paper-raised/70 transition-colors duration-150"
                aria-label="Share article"
                title="Share article"
              >
                <ShareIcon className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleShare('copy')}
              className="w-9 h-9 rounded-[8px] flex items-center justify-center text-paper-secondary hover:text-paper-ink hover:bg-paper-raised/70 transition-colors duration-150"
              aria-label="Copy link"
              title="Copy link"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-8">
            <div className="max-w-[680px] mx-auto space-y-4">
              <div className="h-4 bg-paper-raised rounded-[4px] w-1/4" />
              <div className="h-10 bg-paper-raised rounded-[4px] w-5/6" />
              <div className="h-5 bg-paper-raised/70 rounded-[4px] w-3/4" />
            </div>
            <div className="aspect-[16/9] bg-paper-raised rounded-[12px]" />
            <div className="max-w-[680px] mx-auto space-y-3">
              <div className="h-4 bg-paper-raised/70 rounded-[4px] w-full" />
              <div className="h-4 bg-paper-raised/70 rounded-[4px] w-11/12" />
              <div className="h-4 bg-paper-raised/70 rounded-[4px] w-4/5" />
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="max-w-[680px] mx-auto rounded-[8px] bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {/* Article */}
        {!loading && !error && blog && (
          <>
            <article ref={articleRef}>
              {/* Editorial Header */}
              <header className="max-w-[680px] mx-auto">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5">
                  <a
                    href={`/#/category/${encodeURIComponent(blog?.category || 'General')}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (blog?.category) {
                        window.location.hash = `#/category/${encodeURIComponent(blog.category)}`;
                        window.scrollTo({ top: 0 });
                      }
                    }}
                    className="inline-flex items-center gap-2 text-[13px] font-medium text-primary-700 hover:text-primary-800 transition-colors duration-150"
                  >
                    <span className="tn-rule" />
                    <span>{blog?.category || 'General'}</span>
                  </a>

                  {blog?.createdAt && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-muted tabular-nums">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      {formatDate(blog.createdAt)}
                    </span>
                  )}

                  {readingTime && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-muted tabular-nums">
                      <ClockIcon className="w-3.5 h-3.5" />
                      {readingTime} min read
                    </span>
                  )}

                  {blog?.views != null && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-muted tabular-nums">
                      <EyeIcon className="w-3.5 h-3.5" />
                      {Number(blog.views).toLocaleString()} views
                    </span>
                  )}
                </div>

                <h1 className="tn-heading text-[34px] sm:text-[44px] md:text-[52px] leading-[1.08] tracking-[-0.025em]">
                  {blog?.title}
                </h1>

                {blog?.description && (
                  <p className="mt-5 text-lg sm:text-[20px] text-paper-secondary leading-[1.55] font-normal">
                    {blog.description}
                  </p>
                )}

                {/* Byline & Share Strip */}
                <div className="mt-8 py-4 border-y border-paper-ink/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-paper-raised border border-paper-ink/10 flex items-center justify-center text-paper-ink font-medium text-sm">
                      {(blog?.author || 'T').charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="text-sm font-medium text-paper-ink">
                        {blog?.author || 'ThinkNest Editorial Team'}
                      </div>
                      <div className="text-xs text-paper-muted">
                        {blog?.updatedAt && new Date(blog.updatedAt).getTime() - new Date(blog.createdAt).getTime() > 86400000
                          ? `Updated ${formatDate(blog.updatedAt)}`
                          : 'ThinkNest'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-paper-muted mr-1">Share</span>
                    {['twitter', 'linkedin'].map((platform) => (
                      <button
                        key={platform}
                        type="button"
                        onClick={() => handleShare(platform)}
                        className="h-8 px-3 rounded-[6px] text-xs font-medium text-paper-secondary bg-white border border-paper-ink/12 hover:border-paper-ink/25 hover:text-paper-ink transition-colors duration-150"
                      >
                        {platform === 'twitter' ? 'X / Twitter' : 'LinkedIn'}
                      </button>
                    ))}
                  </div>
                </div>
              </header>

              {/* Wide Lead Photograph Stage */}
              {blog?.featuredImage && imageOk && (
                <figure className="my-8 md:my-12">
                  <div className="overflow-hidden rounded-[12px] bg-paper-raised border border-paper-ink/10 aspect-[16/9]">
                    <img
                      src={blog.featuredImage}
                      alt={blog?.title || 'Article lead image'}
                      className="w-full h-full object-cover"
                      onError={() => setImageOk(false)}
                    />
                  </div>
                </figure>
              )}

              {/* Focused Reading Column */}
              <div className="max-w-[680px] mx-auto mt-8 md:mt-10">
                <div
                  className="blog-content"
                  dangerouslySetInnerHTML={{ __html: processContent(blog?.content) }}
                />

                {/* Tags */}
                {Array.isArray(blog?.tags) && blog.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t border-paper-ink/8 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-paper-muted mr-1">Topics</span>
                    {blog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center px-2.5 py-1 rounded-[6px] bg-paper-raised text-paper-secondary text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Author Bio Box */}
                <div className="mt-12 p-6 sm:p-7 rounded-[12px] bg-paper-card border border-paper-ink/10">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-11 h-11 rounded-[8px] bg-paper-ink text-paper-bg flex items-center justify-center text-lg font-serif font-medium shrink-0">
                      {(blog?.author || 'T').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-medium text-primary-700 mb-0.5">About the author</div>
                      <h2 className="font-serif font-medium text-lg text-paper-ink mb-1">
                        {blog?.author || 'ThinkNest Editorial Team'}
                      </h2>
                      <p className="text-sm text-paper-secondary leading-relaxed">
                        Publishing thoughtful essays and practical reporting across technology, health, and everyday living on ThinkNest.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Comments Section */}
            <section className="max-w-[680px] mx-auto mt-14 pt-10 border-t border-paper-ink/10">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="tn-heading text-2xl">Discussion</h2>
                <span className="font-mono text-xs text-paper-muted tabular-nums">
                  {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                </span>
              </div>

              <form onSubmit={submitComment} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="name"
                  value={commentForm.name}
                  onChange={onCommentChange}
                  placeholder="Your name"
                  aria-label="Your name"
                  className="tn-input"
                  disabled={commentStatus === 'loading'}
                  required
                />
                <input
                  name="email"
                  type="email"
                  value={commentForm.email}
                  onChange={onCommentChange}
                  placeholder="you@example.com"
                  aria-label="Email address"
                  className="tn-input"
                  disabled={commentStatus === 'loading'}
                  required
                />
                <textarea
                  name="comment"
                  value={commentForm.comment}
                  onChange={onCommentChange}
                  placeholder="Share your thoughts on this article"
                  aria-label="Comment"
                  rows={4}
                  className="sm:col-span-2 tn-textarea"
                  disabled={commentStatus === 'loading'}
                  required
                />
                <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={commentStatus === 'loading'}
                    className="tn-btn-primary"
                  >
                    {commentStatus === 'loading' ? 'Posting…' : 'Post comment'}
                  </button>
                  {commentMessage && (
                    <span
                      className={`text-sm font-medium ${
                        commentStatus === 'error' ? 'text-red-700' : 'text-primary-700'
                      }`}
                    >
                      {commentMessage}
                    </span>
                  )}
                </div>
              </form>

              <div className="mt-8 space-y-3">
                {commentsLoading && (
                  <div className="text-sm text-paper-muted">Loading comments…</div>
                )}
                {!commentsLoading && comments.length === 0 && (
                  <div className="text-sm text-paper-muted py-6 border-t border-paper-ink/8">
                    No comments yet. Start the discussion above.
                  </div>
                )}
                {comments.map((c) => (
                  <div
                    key={c._id}
                    className="p-5 rounded-[12px] bg-white border border-paper-ink/10"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-paper-raised border border-paper-ink/10 flex items-center justify-center text-xs font-medium text-paper-ink">
                          {(c.name || 'A').charAt(0).toUpperCase()}
                        </span>
                        <span className="font-medium text-sm text-paper-ink">
                          {c.name || 'Anonymous'}
                        </span>
                      </div>
                      {c.createdAt && (
                        <span className="font-mono text-xs text-paper-muted tabular-nums">
                          {new Date(c.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm text-paper-secondary leading-relaxed whitespace-pre-line">
                      {c.comment}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Explore More CTA */}
            <div className="max-w-[680px] mx-auto mt-14 p-8 rounded-[12px] bg-paper-card border border-paper-ink/10 text-center">
              <div className="w-10 h-10 rounded-[8px] bg-paper-raised text-primary-700 flex items-center justify-center mx-auto mb-3">
                <BookOpenIcon className="w-[18px] h-[18px]" />
              </div>
              <h3 className="tn-heading text-xl mb-1.5">Keep reading</h3>
              <p className="text-sm text-paper-secondary mb-5 max-w-sm mx-auto">
                Return to the archive to explore more articles on ThinkNest.
              </p>
              <button type="button" onClick={onBack} className="tn-btn-primary">
                <span>All articles</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Related Articles */}
      {!loading && !error && blog && !relatedLoading && relatedBlogs.length > 0 && (
        <section className="border-t border-paper-ink/8 bg-paper-card">
          <div className="tn-container py-12 md:py-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="tn-label mb-1.5">
                  <span className="tn-rule" />
                  <span>More in {blog?.category}</span>
                </div>
                <h2 className="tn-heading text-2xl">Related articles</h2>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="text-sm font-medium text-primary-700 hover:text-primary-800 transition-colors duration-150"
              >
                View all
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedBlogs.map((b) => (
                <BlogCard key={b._id} blog={b} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
