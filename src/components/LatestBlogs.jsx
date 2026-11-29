import BlogCard from './BlogCard';
import { motion } from 'framer-motion';

export default function LatestBlogs({ blogs = [], loading = false, search = '', category = '', onResetFilters }) {
  if (loading) {
    return (
      <section id="articles-section" className="tn-container tn-section scroll-mt-20">
        <div className="tn-label mb-2">Latest Articles</div>
        <p className="text-neutral-400 text-sm mb-10">Fresh stories and ideas, just for you</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-2xl bg-white border border-neutral-100 overflow-hidden shadow-card">
              <div className="aspect-[16/10] bg-neutral-100 animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-5 bg-neutral-100 rounded-lg w-3/4 animate-pulse" />
                <div className="h-4 bg-neutral-50 rounded-lg w-full animate-pulse" />
                <div className="h-4 bg-neutral-50 rounded-lg w-1/2 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const isFiltering = Boolean(search || category);

  return (
    <section id="articles-section" className="relative scroll-mt-20">
      <div className="absolute inset-0 bg-gradient-to-b from-amber-50/40 via-orange-50/20 to-transparent pointer-events-none" />
      <div className="relative tn-container tn-section">
        {/* Active Filter Banner */}
        {isFiltering && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center justify-between gap-3 mb-8 p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl shadow-sm"
          >
            <div className="flex items-center gap-2.5 text-sm text-neutral-800">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-600 text-white text-xs">
                🔍
              </span>
              <div>
                <span className="font-medium">
                  {search && category ? (
                    <>Searching for &ldquo;<strong className="text-emerald-800">{search}</strong>&rdquo; in <strong className="text-emerald-800">{category}</strong></>
                  ) : search ? (
                    <>Results for &ldquo;<strong className="text-emerald-800">{search}</strong>&rdquo;</>
                  ) : (
                    <>Filtered by category: <strong className="text-emerald-800">{category}</strong></>
                  )}
                </span>
                <span className="ml-2 text-xs text-neutral-500 font-normal">
                  ({blogs.length} {blogs.length === 1 ? 'article found' : 'articles found'})
                </span>
              </div>
            </div>
            {onResetFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 hover:text-neutral-900 border border-neutral-200/90 shadow-sm transition-all"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear filter
              </button>
            )}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <div className="tn-label mb-2">Latest Articles</div>
          <p className="text-neutral-500 text-sm mb-10">Fresh stories and ideas, just for you</p>
        </motion.div>

        {blogs.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white/80 border border-neutral-200/80 rounded-3xl shadow-sm max-w-xl mx-auto my-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-100/70 text-primary-700 flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner">
              🔎
            </div>
            <h3 className="text-xl font-serif font-bold text-neutral-900 mb-2">No matching stories found</h3>
            <p className="text-sm text-neutral-600 mb-6 max-w-md mx-auto">
              We couldn&apos;t find any articles matching your search. Try searching with different keywords or explore one of our popular categories below.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {['Technology', 'Health', 'Lifestyle', 'Food', 'Education'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    window.location.hash = `#/category/${encodeURIComponent(cat)}`;
                    const el = document.getElementById('articles-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-neutral-200 text-xs font-medium text-neutral-700 hover:border-primary-400 hover:text-primary-700 hover:bg-primary-50/50 shadow-sm transition"
                >
                  {cat}
                </button>
              ))}
            </div>
            {onResetFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-2 text-xs font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-4"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {blogs.map((blog, i) => (
              <BlogCard key={`${blog._id || blog.slug || 'blog'}-${i}`} blog={blog} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
