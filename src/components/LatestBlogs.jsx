import BlogCard from './BlogCard';
import { SearchIcon, XIcon } from './Icons';

export default function LatestBlogs({
  blogs = [],
  loading = false,
  search = '',
  category = '',
  hasFeatured = false,
  onResetFilters,
}) {
  const isFiltering = Boolean(search || category);

  if (loading) {
    return (
      <section id="articles-section" className="tn-container tn-section scroll-mt-20">
        <div className="tn-label mb-2">
          <span className="tn-rule" />
          <span>Latest articles</span>
        </div>
        <h2 className="tn-heading text-2xl sm:text-3xl mb-8">Recent dispatches</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-[12px] bg-white border border-paper-ink/10 overflow-hidden">
              <div className="aspect-[16/10] bg-paper-raised" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-paper-raised rounded-[4px] w-1/4" />
                <div className="h-5 bg-paper-raised rounded-[4px] w-4/5" />
                <div className="h-4 bg-paper-raised/60 rounded-[4px] w-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!isFiltering && blogs.length === 0 && hasFeatured) {
    return null;
  }

  return (
    <section id="articles-section" className="tn-container tn-section scroll-mt-20">
      {/* Active Filter Banner */}
      {isFiltering && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 p-4 bg-paper-card border border-paper-ink/12 rounded-[12px]">
          <div className="flex items-center gap-3 text-sm text-paper-ink">
            <span className="flex items-center justify-center w-8 h-8 rounded-[8px] bg-paper-raised text-paper-secondary shrink-0">
              <SearchIcon className="w-4 h-4" />
            </span>
            <div>
              <span>
                {search && category ? (
                  <>
                    Results for &ldquo;<strong>{search}</strong>&rdquo; in <strong>{category}</strong>
                  </>
                ) : search ? (
                  <>
                    Results for &ldquo;<strong>{search}</strong>&rdquo;
                  </>
                ) : (
                  <>
                    Topic: <strong>{category}</strong>
                  </>
                )}
              </span>
              <span className="ml-2 font-mono text-xs text-paper-muted tabular-nums">
                ({blogs.length} {blogs.length === 1 ? 'article' : 'articles'})
              </span>
            </div>
          </div>

          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="tn-btn-secondary h-8 px-3 text-xs"
            >
              <XIcon className="w-3.5 h-3.5" />
              Clear filter
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="tn-label mb-2">
            <span className="tn-rule" />
            <span>{isFiltering ? 'Filtered archive' : 'Latest articles'}</span>
          </div>
          <h2 className="tn-heading text-2xl sm:text-3xl">
            {category ? `${category} stories` : 'Recent dispatches'}
          </h2>
        </div>
        {!isFiltering && blogs.length > 0 && (
          <span className="font-mono text-xs text-paper-muted tabular-nums">
            Showing {blogs.length} {blogs.length === 1 ? 'story' : 'stories'}
          </span>
        )}
      </div>

      {blogs.length === 0 ? (
        <div className="text-center py-14 px-6 bg-paper-card border border-paper-ink/10 rounded-[16px] max-w-xl mx-auto">
          <div className="w-11 h-11 rounded-[10px] bg-paper-raised text-paper-secondary flex items-center justify-center mx-auto mb-4">
            <SearchIcon className="w-5 h-5" />
          </div>
          <h3 className="font-serif font-medium text-xl text-paper-ink mb-2">
            No matching stories found
          </h3>
          <p className="text-sm text-paper-secondary mb-6 max-w-md mx-auto leading-relaxed">
            Try another keyword or browse one of our main topics below.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {['Technology', 'Health', 'Lifestyle', 'Food', 'Education'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  window.location.hash = `#/category/${encodeURIComponent(cat)}`;
                  const el = document.getElementById('articles-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="h-8 px-3 rounded-[6px] bg-white border border-paper-ink/12 text-xs font-medium text-paper-secondary hover:border-paper-ink/25 hover:text-paper-ink transition-colors duration-150"
              >
                {cat}
              </button>
            ))}
          </div>
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-medium text-primary-700 hover:text-primary-800 underline underline-offset-4"
            >
              Reset all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog, i) => (
            <BlogCard key={`${blog._id || blog.slug || 'blog'}-${i}`} blog={blog} />
          ))}
        </div>
      )}
    </section>
  );
}
