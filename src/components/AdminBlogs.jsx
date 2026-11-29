import { useEffect, useState } from 'react';
import { getBlogs, deleteBlog } from '../services/api';
import AdminLayout from './AdminLayout';
import { PlusIcon } from './Icons';

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const loadBlogs = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getBlogs({ page: 1, limit: 100 });
        if (res?.success && Array.isArray(res?.data)) {
          setBlogs(res.data);
        } else {
          setError(res?.message || 'Failed to load blogs');
        }
      } catch (err) {
        setError(err?.message || 'Failed to load blogs');
      } finally {
        setLoading(false);
      }
    };

    loadBlogs();
  }, []);

  const handleDelete = async (id) => {
    if (!id) return;
    const confirm = window.confirm('Are you sure you want to delete this blog? This cannot be undone.');
    if (!confirm) return;

    setDeletingId(id);
    try {
      const res = await deleteBlog(id);
      if (res?.success) {
        setBlogs((prev) => prev.filter((b) => b._id !== id));
      } else {
        alert(res?.message || 'Failed to delete blog');
      }
    } catch (err) {
      alert(err?.message || 'Failed to delete blog');
    } finally {
      setDeletingId(null);
    }
  };

  const goToCreate = () => {
    window.location.href = '/admin/create-blog';
  };

  const goToEdit = (id) => {
    window.location.href = `/admin/edit-blog/${id}`;
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif font-medium text-2xl sm:text-3xl text-graphite-ink tracking-[-0.02em]">
              Articles
            </h1>
            <p className="mt-1 text-sm text-graphite-secondary">
              Manage all published stories on ThinkNest.
            </p>
          </div>
          <button
            type="button"
            onClick={goToCreate}
            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-[8px] bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 active:scale-[0.98] transition-[background-color,transform] duration-150 shrink-0"
          >
            <PlusIcon className="w-4 h-4" />
            <span>New article</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-[12px] border border-neutral-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Title</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Category</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary whitespace-nowrap">Views</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Created</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-graphite-muted">
                    Loading articles…
                  </td>
                </tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-graphite-muted">
                    No articles found.
                  </td>
                </tr>
              ) : (
                blogs.map((blog) => (
                  <tr key={blog._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                    <td className="px-5 py-3.5 align-middle max-w-xs">
                      <div className="font-medium text-graphite-ink line-clamp-2">{blog.title}</div>
                    </td>
                    <td className="px-5 py-3.5 align-middle text-graphite-secondary whitespace-nowrap">
                      {blog.category || '—'}
                    </td>
                    <td className="px-5 py-3.5 align-middle text-right font-mono text-xs text-graphite-ink tabular-nums whitespace-nowrap">
                      {Number(blog.views ?? 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 align-middle font-mono text-xs text-graphite-muted tabular-nums whitespace-nowrap">
                      {blog.createdAt
                        ? new Date(blog.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => goToEdit(blog._id)}
                          className="h-8 px-2.5 rounded-[6px] border border-neutral-200 text-graphite-ink text-xs font-medium hover:bg-neutral-50 transition-colors duration-150"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(blog._id)}
                          disabled={deletingId === blog._id}
                          className="h-8 px-2.5 rounded-[6px] border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150"
                        >
                          {deletingId === blog._id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
