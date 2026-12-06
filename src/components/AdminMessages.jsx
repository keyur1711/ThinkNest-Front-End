import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { getAllMessages, deleteMessage } from '../services/api';
import AdminLayout from './AdminLayout';
import { InboxIcon } from './Icons';
import {
  Badge,
  Button,
  ConfirmModal,
  EmptyState,
  Notice,
  Pagination,
  SearchInput,
  Toast,
} from './UI';

const PAGE_SIZE = 10;

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: '', tone: 'success' });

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

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        (m.name && m.name.toLowerCase().includes(q)) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.subject && m.subject.toLowerCase().includes(q)) ||
        (m.message && m.message.toLowerCase().includes(q))
    );
  }, [messages, search]);

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedMessages = filteredMessages.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleConfirmDelete = async () => {
    if (!confirmMessage?._id) return;
    setDeleting(true);
    try {
      const res = await deleteMessage(confirmMessage._id);
      if (res?.success) {
        setMessages((prev) => prev.filter((m) => m._id !== confirmMessage._id));
        if (expandedId === confirmMessage._id) setExpandedId(null);
        setToast({ message: 'Message deleted.', tone: 'success' });
        setConfirmMessage(null);
      } else {
        setToast({ message: res?.message || 'Failed to delete message.', tone: 'error' });
      }
    } catch (err) {
      setToast({ message: err?.message || 'Failed to delete message.', tone: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Messages - ThinkNest Admin</title>
      </Helmet>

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
            <Badge variant="neutral" className="font-mono tabular-nums self-start sm:self-auto">
              {filteredMessages.length} {filteredMessages.length === 1 ? 'message' : 'messages'}
            </Badge>
          )}
        </div>

        <div className="mb-5">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by sender, email, or message text"
            ariaLabel="Search messages"
            theme="graphite"
          />
        </div>

        {error && <Notice tone="error" className="mb-4">{error}</Notice>}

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
                [1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-5 py-3.5">
                      <div className="h-4 bg-neutral-100 rounded-[4px] w-3/4" />
                    </td>
                  </tr>
                ))
              ) : pagedMessages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6">
                    <EmptyState
                      theme="graphite"
                      icon={<InboxIcon className="w-[18px] h-[18px]" />}
                      title="No messages found"
                      description={
                        search ? 'No messages match your search.' : 'Visitor messages will appear here.'
                      }
                      action={
                        search && (
                          <Button variant="graphiteSecondary" size="sm" onClick={() => setSearch('')}>
                            Clear search
                          </Button>
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                pagedMessages.map((msg) => (
                  <tr key={msg._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                    <td className="px-5 py-3.5 align-top whitespace-nowrap font-medium text-graphite-ink">
                      {msg.name || '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-graphite-secondary whitespace-nowrap">
                      {msg.email || '—'}
                    </td>
                    <td className="px-5 py-3.5 align-top text-graphite-ink max-w-sm">
                      {msg.subject && (
                        <div className="text-xs font-medium text-graphite-secondary mb-0.5">
                          {msg.subject}
                        </div>
                      )}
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
                      <Button variant="danger" size="sm" onClick={() => setConfirmMessage(msg)}>
                        Delete
                      </Button>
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
            [1, 2, 3].map((i) => (
              <div key={i} className="rounded-[12px] border border-neutral-200 bg-white p-4 space-y-2">
                <div className="h-4 bg-neutral-100 rounded-[4px] w-1/2" />
                <div className="h-3.5 bg-neutral-100 rounded-[4px] w-full" />
              </div>
            ))
          ) : pagedMessages.length === 0 ? (
            <EmptyState
              theme="graphite"
              icon={<InboxIcon className="w-[18px] h-[18px]" />}
              title="No messages found"
              description={search ? 'No messages match your search.' : 'Visitor messages will appear here.'}
            />
          ) : (
            pagedMessages.map((msg) => (
              <div
                key={msg._id}
                className="rounded-[12px] border border-neutral-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-graphite-ink text-sm">{msg.name || '—'}</p>
                    <p className="text-xs text-graphite-muted truncate">{msg.email || '—'}</p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmMessage(msg)}
                    className="shrink-0"
                  >
                    Delete
                  </Button>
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

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
          theme="graphite"
          className="mt-6"
        />
      </div>

      <ConfirmModal
        open={Boolean(confirmMessage)}
        title="Delete message"
        description={`Delete the message from ${confirmMessage?.name || 'this sender'}? This action cannot be undone.`}
        confirmLabel="Delete message"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmMessage(null)}
      />

      <Toast
        message={toast.message}
        tone={toast.tone}
        onClose={() => setToast({ message: '', tone: 'success' })}
      />
    </AdminLayout>
  );
}
