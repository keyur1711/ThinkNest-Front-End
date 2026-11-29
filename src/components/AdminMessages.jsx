import { useEffect, useState } from 'react';
import { getAllMessages, deleteMessage } from '../services/api';
import AdminLayout from './AdminLayout';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getAllMessages();
        if (res?.success && Array.isArray(res?.data)) {
          setMessages(res.data);
        } else {
          setError(res?.message || 'Failed to load messages');
        }
      } catch (err) {
        setError(err?.message || 'Failed to load messages');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleDelete = async (id) => {
    if (!id) return;
    const confirm = window.confirm('Are you sure you want to delete this message?');
    if (!confirm) return;

    setDeletingId(id);
    try {
      const res = await deleteMessage(id);
      if (res?.success) {
        setMessages((prev) => prev.filter((m) => m._id !== id));
        if (expandedId === id) setExpandedId(null);
      } else {
        alert(res?.message || 'Failed to delete message');
      }
    } catch (err) {
      alert(err?.message || 'Failed to delete message');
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
              Messages
            </h1>
            <p className="mt-1 text-sm text-graphite-secondary">
              Contact form submissions from readers.
            </p>
          </div>
          {!loading && (
            <span className="font-mono text-xs text-graphite-secondary bg-neutral-100 px-2.5 py-1 rounded-[6px] tabular-nums self-start sm:self-auto">
              {messages.length} total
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
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary">Message</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Date</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-graphite-muted">
                    Loading messages…
                  </td>
                </tr>
              ) : messages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-graphite-muted">
                    No messages found.
                  </td>
                </tr>
              ) : (
                messages.map((msg) => (
                  <tr key={msg._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                    <td className="px-5 py-3.5 align-top whitespace-nowrap font-medium text-graphite-ink">
                      {msg.name || '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-graphite-secondary whitespace-nowrap">
                      {msg.email || '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-graphite-ink max-w-sm">
                      <button
                        type="button"
                        className={`text-left ${expandedId === msg._id ? '' : 'line-clamp-2'}`}
                        onClick={() => setExpandedId(expandedId === msg._id ? null : msg._id)}
                        title="Click to expand or collapse"
                      >
                        {msg.message || '—'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 align-top font-mono text-xs text-graphite-muted tabular-nums whitespace-nowrap">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDelete(msg._id)}
                        disabled={deletingId === msg._id}
                        className="h-8 px-2.5 rounded-[6px] border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150"
                      >
                        {deletingId === msg._id ? 'Deleting…' : 'Delete'}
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
              Loading messages…
            </div>
          ) : messages.length === 0 ? (
            <div className="rounded-[12px] border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-graphite-muted">
              No messages found.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className="rounded-[12px] border border-neutral-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-graphite-ink text-sm">{msg.name || '—'}</p>
                    <p className="text-xs text-graphite-muted truncate">{msg.email || '—'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg._id)}
                    disabled={deletingId === msg._id}
                    className="shrink-0 h-8 px-2.5 rounded-[6px] border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {deletingId === msg._id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>

                <button
                  type="button"
                  className={`text-left text-sm text-graphite-secondary ${
                    expandedId === msg._id ? '' : 'line-clamp-3'
                  }`}
                  onClick={() => setExpandedId(expandedId === msg._id ? null : msg._id)}
                >
                  {msg.message || '—'}
                </button>

                <p className="font-mono text-xs text-graphite-muted tabular-nums pt-2 border-t border-neutral-100">
                  {msg.createdAt
                    ? new Date(msg.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '—'}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
