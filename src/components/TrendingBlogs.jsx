import { useState, useEffect } from 'react';
import { getBlogs } from '../services/api';
import { calculateReadingTime } from '../utils/readingTime';

export default function TrendingBlogs() {
  const [trendingBlogs, setTrendingBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTrendingBlogs = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getBlogs({ limit: 5, sort: 'views', summary: 'true' });
        if (response.success && response.data) {
          const sorted = [...response.data]
            .sort((a, b) => (b.views || 0) - (a.views || 0))
            .slice(0, 5);
          setTrendingBlogs(sorted);
        } else {
          setError(response.message || 'Failed to load trending blogs');
        }
      } catch (err) {
        setError(err.message || 'Error loading trending blogs');
      } finally {
        setLoading(false);
      }
    };
    fetchTrendingBlogs();
  }, []);

  if (loading) {
    return (
      <aside aria-busy="true" aria-label="Loading trending stories">
        <div className="pb-3 mb-4 border-b border-hairline">
          <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            Trending
          </h2>
        </div>
        <div className="divide-y divide-hairline">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="py-4 flex gap-4">
              <div className="w-5 h-6 bg-surface rounded-[4px] shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-surface rounded-[4px] w-5/6" />
                <div className="h-3 bg-surface rounded-[4px] w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </aside>
    );
  }

  if (error || trendingBlogs.length === 0) return null;

  return (
    <aside aria-label="Trending stories">
      <div className="pb-3 mb-2 border-b border-hairline">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          Trending
        </h2>
      </div>

      <ol className="divide-y divide-hairline">
        {trendingBlogs.map((blog, idx) => {
          const slug = blog?.slug || blog?._id;
          const readingTime = blog?.readingTime || calculateReadingTime(blog?.content);
          return (
            <li key={blog._id || blog.slug || idx}>
              <a
                href={slug ? `/#/blog/${slug}` : '#'}
                onClick={(e) => {
                  e.preventDefault();
                  if (slug) {
                    window.location.hash = `#/blog/${slug}`;
                    window.scrollTo({ top: 0 });
                  }
                }}
                className="group py-4 flex items-start gap-4 min-h-[44px]"
              >
                <span className="font-serif font-semibold text-2xl leading-none text-ink-muted/60 tabular-nums w-6 shrink-0 pt-0.5">
                  {idx + 1}
                </span>

                <div className="flex-1 min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-accent mb-1">
                    {blog?.category || 'Editorial'}
                  </span>
                  <h3 className="font-serif font-semibold text-[17px] leading-[1.3] text-ink group-hover:text-accent transition-colors duration-150 line-clamp-2">
                    {blog?.title}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-muted">
                    {blog?.author && <span>{blog.author}</span>}
                    {blog?.author && readingTime && <span aria-hidden="true">&middot;</span>}
                    {readingTime && <span>{readingTime} min read</span>}
                  </div>
                </div>
              </a>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
