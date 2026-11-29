import { ArrowRightIcon, CategoryIcon } from './Icons';

const categories = [
  {
    name: 'Technology',
    description: 'Software, artificial intelligence, and digital tools.',
  },
  {
    name: 'Health',
    description: 'Evidence-based wellness, nutrition, and longevity.',
  },
  {
    name: 'Lifestyle',
    description: 'Focused work, habits, and intentional living.',
  },
  {
    name: 'Food',
    description: 'Seasonal cooking, recipes, and culinary craft.',
  },
];

export default function CategoryGrid() {
  const handleClick = (name) => {
    window.location.hash = `#/category/${encodeURIComponent(name)}`;
    setTimeout(() => {
      const el = document.getElementById('articles-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <section className="tn-container pt-12 md:pt-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="tn-label mb-2">
            <span className="tn-rule" />
            <span>Sections</span>
          </div>
          <h2 className="tn-heading text-2xl sm:text-3xl">Browse by topic</h2>
        </div>
        <p className="text-sm text-paper-secondary max-w-md">
          Explore reporting and guides organized by subject.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <button
            key={cat.name}
            type="button"
            onClick={() => handleClick(cat.name)}
            className="group text-left p-5 rounded-[12px] bg-paper-card border border-paper-ink/10 hover:border-paper-ink/25 hover:bg-white transition-[border-color,background-color] duration-150 ease-editorial flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 rounded-[8px] bg-paper-raised flex items-center justify-center text-paper-secondary group-hover:text-primary-700 transition-colors duration-150 mb-4">
                <CategoryIcon category={cat.name} className="w-[18px] h-[18px]" />
              </div>
              <h3 className="font-serif font-medium text-lg text-paper-ink mb-1.5">
                {cat.name}
              </h3>
              <p className="text-sm text-paper-secondary leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-paper-ink/8 flex items-center justify-between text-[13px] font-medium text-primary-700">
              <span>Read {cat.name.toLowerCase()}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 ease-editorial group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
