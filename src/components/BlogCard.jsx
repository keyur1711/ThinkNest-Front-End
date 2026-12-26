import { useState } from 'react';
import { calculateReadingTime } from '../utils/readingTime';

export default function BlogCard({ blog, className = '' }) {
  const [imageOk, setImageOk] = useState(true);
  const slug = blog?.slug || blog?._id;
  const readingTime = blog?.readingTime || calculateReadingTime(blog?.content);
  const formattedDate = blog?.createdAt
    ? new Date(blog.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  const handleClick = (e) => {
    e.preventDefault();
    if (slug) {
      window.location.hash = `#/blog/${slug}`;
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <article className={`pb-6 border-b border-hairline flex flex-col ${className}`}>
      <a
        href={slug ? `/#/blog/${slug}` : '#'}
        onClick={handleClick}
        className="group flex-1 flex flex-col"
      >
        {/* Thumbnail */}
        <div className="aspect-[16/10] overflow-hidden rounded-[4px] bg-surface mb-3.5">
          {blog?.featuredImage && imageOk ? (
            <img
              src={blog.featuredImage}
              alt={blog?.title || 'Article image'}
              className="w-full h-full object-cover transition-opacity duration-200 group-hover:opacity-90"
              onError={() => setImageOk(false)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-surface border border-hairline">
              <span className="font-serif text-lg text-ink-muted/50">ThinkNest</span>
            </div>
          )}
        </div>

        {/* Category */}
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-accent mb-1.5">
          {blog?.category || 'Editorial'}
        </span>

        {/* Headline */}
        <h3 className="font-serif font-semibold text-[20px] leading-[1.24] text-ink group-hover:text-accent transition-colors duration-150 line-clamp-2">
          {blog?.title}
        </h3>

        {/* 1-line summary */}
        {blog?.description && (
          <p className="mt-2 text-sm text-ink-secondary line-clamp-1">
            {blog.description}
          </p>
        )}

        {/* Time and read-time */}
        <div className="mt-auto pt-3 flex items-center gap-2 text-xs text-ink-muted">
          {formattedDate && <time dateTime={blog.createdAt}>{formattedDate}</time>}
          {formattedDate && readingTime && <span aria-hidden="true">&middot;</span>}
          {readingTime && <span>{readingTime} min read</span>}
        </div>
      </a>
    </article>
  );
}
