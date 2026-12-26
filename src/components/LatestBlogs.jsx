import { Fragment } from 'react';
import BlogCard from './BlogCard';
import AdSlot from './AdSlot';
import { SearchIcon, XIcon } from './Icons';
import { EmptyState, Pagination } from './UI';

export default function LatestBlogs({
  blogs = [],
  loading = false,
  search = '',
  category = '',
  sort = '',
  onSortChange,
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
      <section id="articles-section" className="scroll-mt-16" aria-busy="true" aria-label="Loading stories">
        <div className="flex items-center justify-between pb-3 mb-6 border-b border-hairline">
          <h2 className="tn-label">Latest</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="pb-6 border-b border-hairline">
              <div className="aspect-[16/10] bg-surface rounded-[4px] mb-3.5" />
              <div className="h-3 bg-surface rounded-[4px] w-16 mb-2" />
              <div className="h-5 bg-surface rounded-[4px] w-4/5 mb-2" />
              <div className="h-4 bg-surface rounded-[4px] w-2/3" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!isFiltering && blogs.length === 0 && hasFeatured && page === 1 && !sort) {
    return null;
  }

  return (
    <section id="articles-section" className="scroll-mt-16">
      {/* Active Search / Category Bar */}
      {isFiltering && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-hairline">
          <div className="text-sm text-ink">
            {search && category ? (
              <>
                Results for &ldquo;<strong>{search}</strong>&rdquo; in <strong className="text-accent">{category}</strong>
              </>
            ) : search ? (
              <>
                Search results for &ldquo;<strong>{search}</strong>&rdquo;
              </>
            ) : (
              <>
                Category: <strong className="text-accent">{category}</strong>
              </>
            )}
            <span className="ml-2 font-mono text-xs text-ink-muted tabular-nums">
              ({total || blogs.length})
            </span>
          </div>

          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-medium text-accent hover:text-accent-hover transition-colors"
            >
              <XIcon className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      )}

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-6 border-b border-hairline">
        <h2 className="tn-label text-ink">
          {category ? category : sort === 'views' ? 'Most viewed' : page > 1 ? `Archive — Page ${page}` : 'Latest'}
        </h2>

        {onSortChange && (
          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => onSortChange('')}
              className={`min-h-[44px] px-1 transition-colors ${
                !sort ? 'text-accent font-semibold' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Newest
            </button>
            <button
              type="button"
              onClick={() => onSortChange('views')}
              className={`min-h-[44px] px-1 transition-colors ${
                sort === 'views' ? 'text-accent font-semibold' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Most viewed
            </button>
          </div>
        )}
      </div>

      {blogs.length === 0 ? (
        <EmptyState
          theme="paper"
          icon={<SearchIcon className="w-[18px] h-[18px]" />}
          title="No matching stories found"
          description="Try another keyword or browse one of our main sections."
          action={
            onResetFilters ? (
              <button type="button" onClick={onResetFilters} className="tn-btn-secondary">
                Show all stories
              </button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
            {blogs.map((blog, i) => {
              const idx = i + 1;
              const showHomeAd = !isFiltering && (idx === 6 || idx === 12);
              const showArchiveAd = isFiltering && (idx === 4 || idx === 8);
              const adId = isFiltering ? `archive-feed-${idx}` : `home-feed-${idx}`;

              return (
                <Fragment key={`${blog._id || blog.slug || 'blog'}-${i}`}>
                  <BlogCard blog={blog} />
                  {(showHomeAd || showArchiveAd) && (
                    <div className="sm:col-span-2 py-6 border-b border-hairline">
                      <AdSlot id={adId} size="leaderboard" />
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>

          {totalPages > 1 && onPageChange && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={onPageChange}
              theme="paper"
              className="mt-8"
            />
          )}
        </>
      )}
    </section>
  );
}
