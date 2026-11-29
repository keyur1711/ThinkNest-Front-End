import { useEffect, useState } from 'react';
import { getAllSubscribers, deleteSubscriber } from '../services/api';
import AdminLayout from './AdminLayout';

export default function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getAllSubscribers();
        if (res?.success && Array.isArray(res?.data)) {
          setSubscribers(res.data);
        } else {
          setError(res?.message || 'Failed to load subscribers');
        }
      } catch (err) {
        setError(err?.message || 'Failed to load subscribers');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleDelete = async (id) => {
    if (!id) return;
    const confirm = window.confirm('Are you sure you want to remove this subscriber?');
    if (!confirm) return;

    setDeletingId(id);
    try {
      const res = await deleteSubscriber(id);
      if (res?.success) {
        setSubscribers((prev) => prev.filter((s) => s._id !== id));
      } else {
        alert(res?.message || 'Failed to delete subscriber');
      }
    } catch (err) {
      alert(err?.message || 'Failed to delete subscriber');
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
              Subscribers
            </h1>
            <p className="mt-1 text-sm text-graphite-secondary">
              Manage newsletter email subscribers.
            </p>
          </div>
          {!loading && (
            <span className="font-mono text-xs text-graphite-secondary bg-neutral-100 px-2.5 py-1 rounded-[6px] tabular-nums self-start sm:self-auto">
              {subscribers.length} total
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
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary w-16">#</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary">Email</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary">Subscribed on</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-graphite-muted">
                    Loading subscribers…
                  </td>
                </tr>
              ) : subscribers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-graphite-muted">
                    No subscribers found.
                  </td>
                </tr>
              ) : (
                subscribers.map((sub, idx) => (
                  <tr key={sub._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                    <td className="px-5 py-3.5 font-mono text-xs text-graphite-muted tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-graphite-ink">{sub.email}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-graphite-muted tabular-nums whitespace-nowrap">
                      {sub.createdAt
                        ? new Date(sub.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(sub._id)}
                        disabled={deletingId === sub._id}
                        className="h-8 px-2.5 rounded-[6px] border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150"
                      >
                        {deletingId === sub._id ? 'Deleting…' : 'Delete'}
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
              Loading subscribers…
            </div>
          ) : subscribers.length === 0 ? (
            <div className="rounded-[12px] border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-graphite-muted">
              No subscribers found.
            </div>
          ) : (
            subscribers.map((sub) => (
              <div
                key={sub._id}
                className="rounded-[12px] border border-neutral-200 bg-white p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-graphite-ink text-sm truncate">{sub.email}</p>
                  <p className="font-mono text-xs text-graphite-muted tabular-nums mt-0.5">
                    {sub.createdAt
                      ? new Date(sub.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : '—'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(sub._id)}
                  disabled={deletingId === sub._id}
                  className="shrink-0 h-8 px-2.5 rounded-[6px] border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {deletingId === sub._id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
