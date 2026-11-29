import { useEffect, useState } from 'react';
import { getBlogs, getCommentsByBlog, deleteComment } from '../services/api';
import AdminLayout from './AdminLayout';

export default function AdminComments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const loadAllComments = async () => {
      try {
        setLoading(true);
        setError('');

        const blogsRes = await getBlogs({ page: 1, limit: 100 });
        if (!blogsRes?.success || !Array.isArray(blogsRes?.data)) {
          throw new Error(blogsRes?.message || 'Failed to load blogs');
        }

        const all = [];
        await Promise.all(
          blogsRes.data
            .filter((b) => b._id)
            .map(async (blog) => {
              try {
                const res = await getCommentsByBlog(blog._id);
                if (res?.success && Array.isArray(res?.data)) {
                  res.data.forEach((c) => {
                    all.push({
                      ...c,
                      blogId: c.blogId || c.blog || blog._id,
                      blogTitle: blog.title || '',
                    });
                  });
                }
              } catch {
                // skip per-blog failures
              }
            })
        );

        all.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setComments(all);
      } catch (err) {
        setError(err?.message || 'Failed to load comments');
      } finally {
        setLoading(false);
      }
    };

    loadAllComments();
  }, []);

  const handleDelete = async (id) => {
    if (!id) return;
    const confirm = window.confirm('Are you sure you want to delete this comment?');
    if (!confirm) return;

    setDeletingId(id);
    try {
      const res = await deleteComment(id);
      if (res?.success) {
        setComments((prev) => prev.filter((c) => c._id !== id));
      } else {
        alert(res?.message || 'Failed to delete comment');
      }
    } catch (err) {
      alert(err?.message || 'Failed to delete comment');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif font-medium text-2xl sm:text-3xl text-graphite-ink tracking-[-0.02em]">
              Comments
            </h1>
            <p className="mt-1 text-sm text-graphite-secondary">
              Moderate reader comments across all articles.
            </p>
          </div>
          {!loading && (
            <span className="font-mono text-xs text-graphite-secondary bg-neutral-100 px-2.5 py-1 rounded-[6px] tabular-nums self-start sm:self-auto">
              {comments.length} total
            </span>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto rounded-[12px] border border-neutral-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Name</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Email</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap max-w-xs">Comment</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Article</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Date</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-graphite-muted">
                    Loading comments…
                  </td>
                </tr>
              ) : comments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-graphite-muted">
                    No comments found.
                  </td>
                </tr>
              ) : (
                comments.map((comment) => (
                  <tr key={comment._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                    <td className="px-5 py-3.5 align-top whitespace-nowrap font-medium text-graphite-ink">
                      {comment.name || '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-graphite-secondary whitespace-nowrap">
                      {comment.email || '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-graphite-ink max-w-xs">
                      <p className="line-clamp-2">{comment.comment || comment.text || '—'}</p>
                    </td>
                    <td className="px-5 py-3.5 align-top text-graphite-secondary max-w-[180px]">
                      <p className="text-xs line-clamp-1">{comment.blogTitle || comment.blogId || '—'}</p>
                    </td>
                    <td className="px-5 py-3.5 align-top font-mono text-xs text-graphite-muted tabular-nums whitespace-nowrap">
                      {comment.createdAt
                        ? new Date(comment.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDelete(comment._id)}
                        disabled={deletingId === comment._id}
                        className="h-8 px-2.5 rounded-[6px] border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150"
                      >
                        {deletingId === comment._id ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {loading ? (
            <div className="rounded-[12px] border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-graphite-muted">
              Loading comments…
            </div>
          ) : comments.length === 0 ? (
            <div className="rounded-[12px] border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-graphite-muted">
              No comments found.
            </div>
          ) : (
            comments.map((comment) => (
              <div
                key={comment._id}
                className="rounded-[12px] border border-neutral-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-graphite-ink text-sm">{comment.name || '—'}</p>
                    <p className="text-xs text-graphite-muted truncate">{comment.email || '—'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                    disabled={deletingId === comment._id}
                    className="shrink-0 h-8 px-2.5 rounded-[6px] border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {deletingId === comment._id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>

                <p className="text-sm text-graphite-secondary line-clamp-3">
                  {comment.comment || comment.text || '—'}
                </p>

                <div className="flex items-center justify-between text-xs text-graphite-muted pt-2 border-t border-neutral-100">
                  <span className="truncate max-w-[160px]">
                    {comment.blogTitle || comment.blogId || '—'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {comment.createdAt
                      ? new Date(comment.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : '—'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
