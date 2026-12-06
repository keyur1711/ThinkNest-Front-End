import { useEffect, useState } from 'react';
import { ArrowRightIcon, CalendarIcon, ClockIcon, EyeIcon } from './Icons';

const calculateReadingTime = (content) => {
  if (!content) return null;
  const words = String(content).replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

export default function FeaturedBlog({ blog }) {
  const [imageOk, setImageOk] = useState(true);

  useEffect(() => {
    setImageOk(true);
  }, [blog?._id, blog?.slug, blog?.featuredImage]);

  if (!blog) return null;

  const slug = blog?.slug || blog?._id;
  const readingTime = blog?.readingTime || calculateReadingTime(blog?.content);

  return (
    <section className="tn-container pt-10 md:pt-14">
      <div className="tn-label mb-4">
        <span className="tn-rule" />
        <span>Lead story</span>
      </div>

      <a
        href={slug ? `/#/blog/${slug}` : '#'}
        onClick={(e) => {
          e.preventDefault();
          if (slug) {
            window.location.hash = `#/blog/${slug}`;
            window.scrollTo({ top: 0 });
          }
        }}
        className="group block rounded-[16px] overflow-hidden border border-paper-ink/10 bg-white shadow-card hover:border-paper-ink/20 transition-colors duration-150 ease-editorial"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Lead Visual */}
          <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-paper-raised">
            {blog?.featuredImage && imageOk ? (
              <img
                src={blog.featuredImage}
                alt={blog?.title || 'Featured article'}
                className="w-full h-full object-cover transition-transform duration-300 ease-editorial group-hover:scale-[1.02]"
                onError={() => setImageOk(false)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-paper-raised">
                <span className="text-5xl text-paper-muted/40 font-serif font-medium">T</span>
              </div>
            )}
          </div>

          {/* Editorial Summary */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 lg:p-10 bg-white">
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] bg-primary-50 text-primary-700 text-xs font-medium">
                  {blog?.category || 'Editorial'}
                </span>
                {readingTime && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-paper-muted tabular-nums">
                    <ClockIcon className="w-3.5 h-3.5" />
                    {readingTime} min read
                  </span>
                )}
              </div>

              <h2 className="tn-heading text-2xl sm:text-3xl lg:text-[34px] leading-[1.15] group-hover:text-primary-700 transition-colors duration-150 ease-editorial">
                {blog?.title}
              </h2>

              {blog?.description && (
                <p className="mt-4 text-sm sm:text-[15px] text-paper-secondary leading-relaxed line-clamp-3">
                  {blog.description}
                </p>
              )}
            </div>

            <div className="mt-8 pt-5 border-t border-paper-ink/8 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-paper-muted tabular-nums">
                {blog?.createdAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    {new Date(blog.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                )}
                {blog?.views != null && (
                  <span className="inline-flex items-center gap-1.5">
                    <EyeIcon className="w-3.5 h-3.5" />
                    {Number(blog.views).toLocaleString()} views
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-700 shrink-0">
                Read article
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-150 ease-editorial group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </a>
    </section>
  );
}
