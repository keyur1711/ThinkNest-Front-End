import { useEffect, useState } from 'react';
import { SearchInput } from './UI';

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

  const editionDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="border-b border-paper-ink/12 bg-paper-bg">
      <div className="tn-container pt-8 pb-6 md:pt-10 md:pb-8">
        {/* Masthead Desk Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-paper-ink/10 font-mono text-xs text-paper-muted tabular-nums">
          <span className="inline-flex items-center gap-2 text-paper-secondary font-sans font-medium">
            <span className="tn-rule" />
            <span>The ThinkNest Journal</span>
          </span>
          <span>{editionDate}</span>
        </div>

        {/* Title & Search Bar */}
        <div className="py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-7">
            <h1 className="tn-heading text-3xl sm:text-4xl lg:text-[46px] leading-[1.08] tracking-[-0.025em]">
              Insights for the modern mind
            </h1>
            <p className="mt-2.5 text-[15px] sm:text-base text-paper-secondary max-w-xl leading-relaxed">
              Long-form essays and practical reporting on technology, health, lifestyle, and food.
            </p>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <SearchInput
                value={query}
                onChange={setQuery}
                onClear={handleClear}
                placeholder="Search articles or topics"
                ariaLabel="Search articles"
                theme="paper"
                className="flex-1"
              />
              <button type="submit" className="tn-btn-primary h-10 px-4 shrink-0">
                Search
              </button>
            </form>
          </div>
        </div>

        {/* Broadsheet Topic Tabs */}
        <div className="pt-4 border-t border-paper-ink/8 flex items-center gap-5 overflow-x-auto scrollbar-hide">
          <button
            type="button"
            onClick={() => handleCategoryClick('')}
            aria-pressed={!category}
            className={`relative pb-2 text-sm whitespace-nowrap transition-colors duration-150 ${
              !category
                ? 'text-paper-ink font-medium'
                : 'text-paper-secondary hover:text-paper-ink'
            }`}
          >
            All stories
            {!category && (
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-primary-600" />
            )}
          </button>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                aria-pressed={active}
                className={`relative pb-2 text-sm whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'text-paper-ink font-medium'
                    : 'text-paper-secondary hover:text-paper-ink'
                }`}
              >
                {cat}
                {active && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-primary-600" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
