import { useState, useEffect } from 'react';
import { getBlogs } from '../services/api';
import { ArrowRightIcon, EyeIcon } from './Icons';

export default function TrendingBlogs() {
  const [trendingBlogs, setTrendingBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTrendingBlogs = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getBlogs({ limit: 4, sort: 'views', summary: 'true' });
        if (response.success && response.data) {
          const sorted = [...response.data]
            .sort((a, b) => (b.views || 0) - (a.views || 0))
            .slice(0, 4);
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
      <section className="border-y border-paper-ink/8 bg-paper-card">
        <div className="tn-container tn-section">
          <div className="tn-label mb-2">
            <span className="tn-rule" />
            <span>Most read</span>
          </div>
          <h2 className="tn-heading text-2xl sm:text-3xl mb-8">Popular with readers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-[12px] bg-white border border-paper-ink/10 p-5" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || trendingBlogs.length === 0) return null;

  return (
    <section className="border-y border-paper-ink/8 bg-paper-card">
      <div className="tn-container tn-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="tn-label mb-2">
              <span className="tn-rule" />
              <span>Most read</span>
            </div>
            <h2 className="tn-heading text-2xl sm:text-3xl">Popular with readers</h2>
          </div>
          <p className="text-sm text-paper-secondary">
            Ranked by total reader views across ThinkNest.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trendingBlogs.map((blog, idx) => {
            const slug = blog?.slug || blog?._id;
            return (
              <a
                key={blog._id || blog.slug || idx}
                href={slug ? `/#/blog/${slug}` : '#'}
                onClick={(e) => {
                  e.preventDefault();
                  if (slug) {
                    window.location.hash = `#/blog/${slug}`;
                    window.scrollTo({ top: 0 });
                  }
                }}
                className="group flex items-start gap-4 p-5 rounded-[12px] bg-white border border-paper-ink/10 hover:border-paper-ink/25 transition-colors duration-150 ease-editorial"
              >
                <span className="font-mono text-sm font-medium text-primary-700 tabular-nums pt-0.5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-xs font-medium text-paper-secondary">
                      {blog?.category || 'Editorial'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-paper-muted tabular-nums">
                      <EyeIcon className="w-3.5 h-3.5" />
                      {Number(blog?.views || 0).toLocaleString()}
                    </span>
                  </div>

                  <h3 className="font-serif font-medium text-lg text-paper-ink group-hover:text-primary-700 transition-colors duration-150 leading-snug line-clamp-2">
                    {blog?.title}
                  </h3>
                </div>

                <span className="text-paper-muted group-hover:text-primary-700 pt-1 transition-[color,transform] duration-150 ease-editorial group-hover:translate-x-0.5 shrink-0">
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
