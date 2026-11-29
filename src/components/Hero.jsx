import { useEffect, useState } from 'react';
import { CategoryIcon, SearchIcon, XIcon } from './Icons';

const CATEGORIES = ['Technology', 'Health', 'Lifestyle', 'Food', 'Education'];

export default function Hero({ onSearch, search = '', category }) {
  const [query, setQuery] = useState(search);

  useEffect(() => {
    setQuery(search);
  }, [search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query.trim());
    const el = document.getElementById('articles-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleClear = () => {
    setQuery('');
    if (onSearch) onSearch('');
  };

  const handleCategoryClick = (cat) => {
    if (category === cat || !cat) {
      window.location.hash = '#/';
    } else {
      window.location.hash = `#/category/${encodeURIComponent(cat)}`;
    }
    setTimeout(() => {
      const el = document.getElementById('articles-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <section className="border-b border-paper-ink/8 bg-paper-bg">
      <div className="tn-container py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Editorial Masthead */}
          <div className="lg:col-span-7">
            <div className="tn-label mb-4">
              <span className="tn-rule" />
              <span>Independent editorial</span>
            </div>

            <h1 className="tn-heading text-4xl sm:text-5xl lg:text-[56px] leading-[1.05] tracking-[-0.025em]">
              Insights for the modern mind
            </h1>

            <p className="mt-4 text-base sm:text-lg text-paper-secondary max-w-xl leading-relaxed">
              Reported stories and practical essays across technology, health, lifestyle, and food.
            </p>
          </div>

          {/* Search & Topic Filter */}
          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-paper-muted">
                  <SearchIcon className="w-4 h-4" />
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search articles"
                  aria-label="Search articles"
                  className="tn-input h-11 pl-10 pr-9"
                />
                {query && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-paper-muted hover:text-paper-ink transition-colors duration-150"
                    aria-label="Clear search"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button type="submit" className="tn-btn-primary h-11 px-5 shrink-0">
                Search
              </button>
            </form>
          </div>
        </div>

        {/* Category Strip */}
        <div className="mt-8 pt-6 border-t border-paper-ink/8 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCategoryClick('')}
            className={`inline-flex items-center gap-2 h-8 px-3 rounded-[6px] text-[13px] font-medium transition-colors duration-150 ease-editorial ${
              !category
                ? 'bg-paper-ink text-paper-bg'
                : 'bg-paper-card text-paper-secondary border border-paper-ink/10 hover:border-paper-ink/25 hover:text-paper-ink'
            }`}
          >
            All topics
          </button>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`inline-flex items-center gap-2 h-8 px-3 rounded-[6px] text-[13px] font-medium transition-colors duration-150 ease-editorial ${
                  active
                    ? 'bg-paper-ink text-paper-bg'
                    : 'bg-paper-card text-paper-secondary border border-paper-ink/10 hover:border-paper-ink/25 hover:text-paper-ink'
                }`}
              >
                <span className={active ? 'text-paper-bg/80' : 'text-paper-muted'}>
                  <CategoryIcon category={cat} className="w-4 h-4" />
                </span>
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
