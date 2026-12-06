import { useState } from 'react';

const calculateReadingTime = (content) => {
  if (!content) return null;
  const words = String(content).replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

export default function BlogCard({ blog, className = '' }) {
  const [imageOk, setImageOk] = useState(true);
  const slug = blog?.slug || blog?._id;
  const readingTime = blog?.readingTime || calculateReadingTime(blog?.content);

  const handleClick = (e) => {
    e.preventDefault();
    if (slug) {
      window.location.hash = `#/blog/${slug}`;
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <article
      className={`group flex flex-col rounded-[12px] border border-paper-ink/10 bg-white overflow-hidden transition-[border-color] duration-150 ease-editorial hover:border-paper-ink/25 ${className}`}
    >
      <a href={slug ? `/#/blog/${slug}` : '#'} onClick={handleClick} className="flex-1 flex flex-col">
        {/* Image */}
        <div className="relative aspect-[16/10] overflow-hidden bg-paper-raised">
          {blog?.featuredImage && imageOk ? (
            <img
              src={blog.featuredImage}
              alt={blog?.title || 'Article image'}
              className="w-full h-full object-cover transition-transform duration-300 ease-editorial group-hover:scale-[1.02]"
              onError={() => setImageOk(false)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-paper-raised">
              <span className="text-3xl text-paper-muted/40 font-serif font-medium">T</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-primary-50 text-primary-700 text-xs font-medium">
                {blog?.category || 'Editorial'}
              </span>
              {readingTime && (
                <span className="font-mono text-xs text-paper-muted tabular-nums">
                  {readingTime} min
                </span>
              )}
            </div>

            <h3 className="font-serif font-medium text-lg text-paper-ink group-hover:text-primary-700 transition-colors duration-150 ease-editorial leading-snug line-clamp-2">
              {blog?.title}
            </h3>

            {blog?.description && (
              <p className="mt-2 text-sm text-paper-secondary leading-relaxed line-clamp-2">
                {blog.description}
              </p>
            )}
          </div>

          {/* Author & Meta */}
          <div className="mt-5 pt-3.5 border-t border-paper-ink/8 flex items-center justify-between gap-2 text-xs text-paper-muted">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-full bg-paper-raised border border-paper-ink/10 flex items-center justify-center text-paper-ink text-[11px] font-medium shrink-0">
                {(blog?.author || 'T').charAt(0).toUpperCase()}
              </span>
              <span className="font-medium text-paper-secondary truncate">
                {blog?.author || 'ThinkNest'}
              </span>
            </div>

            {blog?.createdAt && (
              <span className="font-mono text-xs text-paper-muted tabular-nums shrink-0">
                {new Date(blog.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            )}
          </div>
        </div>
      </a>
    </article>
  );
}
