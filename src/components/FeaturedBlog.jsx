import { useEffect, useState } from 'react';
import { calculateReadingTime } from '../utils/readingTime';

export default function FeaturedBlog({ blog }) {
  const [imageOk, setImageOk] = useState(true);

  useEffect(() => {
    setImageOk(true);
  }, [blog?._id, blog?.slug, blog?.featuredImage]);

  if (!blog) return null;

  const slug = blog?.slug || blog?._id;
  const readingTime = blog?.readingTime || calculateReadingTime(blog?.content);
  const formattedDate = blog?.createdAt
    ? new Date(blog.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const handleOpen = (e) => {
    e.preventDefault();
    if (slug) {
      window.location.hash = `#/blog/${slug}`;
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <section className="pb-8 mb-8 border-b border-hairline">
      <a
        href={slug ? `/#/blog/${slug}` : '#'}
        onClick={handleOpen}
        className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
      >
        {/* Lead Photograph */}
        <div className="lg:col-span-7 aspect-[16/9] overflow-hidden rounded-[4px] bg-surface">
          {blog?.featuredImage && imageOk ? (
            <img
              src={blog.featuredImage}
              alt={blog?.title || 'Featured story'}
              className="w-full h-full object-cover transition-opacity duration-200 group-hover:opacity-90"
              onError={() => setImageOk(false)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-surface border border-hairline">
              <span className="font-serif text-4xl text-ink-muted/40">ThinkNest</span>
            </div>
          )}
        </div>

        {/* Lead Story Details */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="mb-3">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-accent">
              {blog?.category || 'Featured'}
            </span>
          </div>

          <h1 className="tn-heading text-[28px] sm:text-[34px] lg:text-[38px] leading-[1.12] group-hover:text-accent transition-colors duration-150">
            {blog?.title}
          </h1>

          {blog?.description && (
            <p className="mt-3.5 text-base text-ink-secondary leading-relaxed line-clamp-3">
              {blog.description}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            <span className="font-medium text-ink">
              {blog?.author || 'ThinkNest Editorial'}
            </span>
            {formattedDate && (
              <>
                <span aria-hidden="true">&middot;</span>
                <time dateTime={blog.createdAt}>{formattedDate}</time>
              </>
            )}
            {readingTime && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span>{readingTime} min read</span>
              </>
            )}
          </div>
        </div>
      </a>
    </section>
  );
}
