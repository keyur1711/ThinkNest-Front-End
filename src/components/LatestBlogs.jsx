import BlogCard from './BlogCard';
import { SearchIcon, XIcon } from './Icons';
import { EmptyState, Pagination } from './UI';

export default function LatestBlogs({
  blogs = [],
  loading = false,
  search = '',
  category = '',
  hasFeatured = false,
  page = 1,
  totalPages = 1,
  total = 0,
  onPageChange,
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
        <h2 className="tn-heading text-2xl sm:text-3xl mb-8">Recent stories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[16/10] bg-paper-raised rounded-[10px]" />
              <div className="h-3.5 bg-paper-raised rounded-[4px] w-1/4" />
              <div className="h-6 bg-paper-raised rounded-[4px] w-4/5" />
              <div className="h-4 bg-paper-raised/60 rounded-[4px] w-full" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!isFiltering && blogs.length === 0 && hasFeatured && page === 1) {
    return null;
  }

  const primaryCards = isFiltering || page > 1 ? blogs : blogs.slice(0, 3);
  const digestRows = isFiltering || page > 1 ? [] : blogs.slice(3);

  return (
    <section id="articles-section" className="tn-container tn-section scroll-mt-20">
      {/* Active Filter Banner */}
      {isFiltering && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 p-4 bg-paper-card border border-paper-ink/12 rounded-[10px]">
          <div className="flex items-center gap-3 text-sm text-paper-ink">
            <span className="flex items-center justify-center w-8 h-8 rounded-[6px] bg-paper-raised text-paper-secondary shrink-0">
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
                    Section: <strong>{category}</strong>
                  </>
                )}
              </span>
              <span className="ml-2 font-mono text-xs text-paper-muted tabular-nums">
                ({total || blogs.length} {(total || blogs.length) === 1 ? 'article' : 'articles'})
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
            <span>{isFiltering ? 'Filtered archive' : 'Latest dispatches'}</span>
          </div>
          <h2 className="tn-heading text-2xl sm:text-3xl">
            {category ? `${category} stories` : page > 1 ? `Archive — page ${page}` : 'Recent stories'}
          </h2>
        </div>
        {!isFiltering && blogs.length > 0 && (
          <span className="font-mono text-xs text-paper-muted tabular-nums">
            {totalPages > 1 ? `Page ${page} of ${totalPages}` : `${blogs.length} ${blogs.length === 1 ? 'story' : 'stories'}`}
          </span>
        )}
      </div>

      {blogs.length === 0 ? (
        <EmptyState
          theme="paper"
          className="max-w-xl mx-auto"
          icon={<SearchIcon className="w-[18px] h-[18px]" />}
          title="No matching stories found"
          description="Try another keyword or browse one of our main sections below."
          action={
            <div className="space-y-4">
              <div className="flex flex-wrap justify-center gap-2">
                {['Technology', 'Health', 'Lifestyle', 'Food', 'Education'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      window.location.hash = `#/category/${encodeURIComponent(cat)}`;
                      document.getElementById('articles-section')?.scrollIntoView({ behavior: 'smooth' });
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
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {primaryCards.map((blog, i) => (
              <BlogCard key={`${blog._id || blog.slug || 'blog'}-${i}`} blog={blog} />
            ))}
          </div>

          {digestRows.length > 0 && (
            <div className="mt-12 pt-8 border-t border-paper-ink/12">
              <h3 className="font-mono text-xs text-paper-muted mb-2">More from the archive</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10">
                {digestRows.map((blog, i) => (
                  <BlogCard
                    key={`${blog._id || blog.slug || 'digest'}-${i}`}
                    blog={blog}
                    variant="digest"
                  />
                ))}
              </div>
            </div>
          )}

          {totalPages > 1 && onPageChange && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={onPageChange}
              theme="paper"
              className="mt-12 pt-8 border-t border-paper-ink/10"
            />
          )}
        </>
      )}
    </section>
  );
}
