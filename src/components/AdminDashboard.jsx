import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { getAllComments, getAllMessages, getAllSubscribers, getBlogs } from '../services/api';
import AdminLayout from './AdminLayout';
import { PlusIcon } from './Icons';
import { Badge, Notice } from './UI';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBlogs: 0,
    totalViews: 0,
    totalComments: 0,
    totalSubscribers: null,
    totalMessages: null,
  });
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        setError('');

        const [blogsResult, commentsResult, subsResult, msgsResult] = await Promise.allSettled([
          getBlogs({ page: 1, limit: 100, summary: 'true' }),
          getAllComments(),
          getAllSubscribers(),
          getAllMessages(),
        ]);

        if (blogsResult.status !== 'fulfilled' || !blogsResult.value?.success || !Array.isArray(blogsResult.value?.data)) {
          throw new Error(
            (blogsResult.status === 'fulfilled' && blogsResult.value?.message) || 'Failed to load blogs'
          );
        }

        const blogs = blogsResult.value.data;
        const totalBlogs = typeof blogsResult.value.total === 'number' ? blogsResult.value.total : blogs.length;
        const totalViews = blogs.reduce((sum, b) => sum + (b.views || 0), 0);

        const totalComments =
          commentsResult.status === 'fulfilled' && commentsResult.value?.success && Array.isArray(commentsResult.value?.data)
            ? commentsResult.value.data.length
            : 0;

        const totalSubscribers =
          subsResult.status === 'fulfilled' && subsResult.value?.success && Array.isArray(subsResult.value?.data)
            ? subsResult.value.data.length
            : null;

        const totalMessages =
          msgsResult.status === 'fulfilled' && msgsResult.value?.success && Array.isArray(msgsResult.value?.data)
            ? msgsResult.value.data.length
            : null;

        setStats({
          totalBlogs,
          totalViews,
          totalComments,
          totalSubscribers,
          totalMessages,
        });
        setRecentBlogs(blogs.slice(0, 6));
      } catch (err) {
        setError(err?.message || 'Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const cards = [
    { key: 'totalBlogs', label: 'Published articles', value: stats.totalBlogs },
    { key: 'totalViews', label: 'Total article views', value: stats.totalViews },
    { key: 'totalComments', label: 'Reader comments', value: stats.totalComments },
    { key: 'totalSubscribers', label: 'Newsletter subscribers', value: stats.totalSubscribers },
    { key: 'totalMessages', label: 'Contact messages', value: stats.totalMessages },
  ].filter((c) => loading || c.value !== null);

  return (
    <AdminLayout>
      <Helmet>
        <title>Dashboard - ThinkNest Admin</title>
      </Helmet>

      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-serif font-medium text-2xl sm:text-3xl text-graphite-ink tracking-[-0.02em]">
              Overview
            </h1>
            <p className="mt-1 text-sm text-graphite-secondary">
              Live publication metrics from ThinkNest.
            </p>
          </div>

          <a
            href="/admin/create-blog"
            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-[8px] bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors duration-150 shrink-0"
          >
            <PlusIcon className="w-4 h-4" />
            <span>New article</span>
          </a>
        </div>

        {error && <Notice tone="error">{error}</Notice>}

        {/* Compact Stat Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {cards.map((card) => (
            <div
              key={card.key}
              className="rounded-[12px] bg-white border border-neutral-200 p-5 flex flex-col justify-between"
            >
              <span className="text-xs font-medium text-graphite-secondary">
                {card.label}
              </span>
              <span className="mt-3 font-serif font-medium text-3xl text-graphite-ink tabular-nums leading-none">
                {loading ? '—' : Number(card.value).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {/* Recent Articles Table */}
        <div className="rounded-[12px] border border-neutral-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
            <h2 className="text-sm font-medium text-graphite-ink">Recent articles</h2>
            <a
              href="/admin/blogs"
              className="text-xs font-medium text-primary-700 hover:text-primary-800 transition-colors duration-150"
            >
              Manage all
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary">Title</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary">Category</th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary">Views</th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary">Published</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {loading ? (
                  [1, 2, 3, 4].map((i) => (
                    <tr key={i}>
                      <td colSpan={4} className="px-5 py-3.5">
                        <div className="h-4 bg-neutral-100 rounded-[4px] w-2/3" />
                      </td>
                    </tr>
                  ))
                ) : recentBlogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-sm text-graphite-muted">
                      No articles published yet.
                    </td>
                  </tr>
                ) : (
                  recentBlogs.map((blog) => (
                    <tr key={blog._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                      <td className="px-5 py-3.5 font-medium text-graphite-ink max-w-md">
                        <a
                          href={`/admin/edit-blog/${blog._id}`}
                          className="line-clamp-1 hover:text-primary-700 transition-colors duration-150"
                        >
                          {blog.title}
                        </a>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <Badge variant="neutral">{blog.category || '—'}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-graphite-ink tabular-nums whitespace-nowrap">
                        {Number(blog.views ?? 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-graphite-muted tabular-nums whitespace-nowrap">
                        {blog.createdAt
                          ? new Date(blog.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
