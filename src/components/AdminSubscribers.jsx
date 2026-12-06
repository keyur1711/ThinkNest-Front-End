import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { getAllSubscribers, deleteSubscriber } from '../services/api';
import AdminLayout from './AdminLayout';
import { UsersIcon } from './Icons';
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

export default function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmSubscriber, setConfirmSubscriber] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: '', tone: 'success' });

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

  const filteredSubscribers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email && s.email.toLowerCase().includes(q));
  }, [subscribers, search]);

  const totalPages = Math.max(1, Math.ceil(filteredSubscribers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedSubscribers = filteredSubscribers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleConfirmDelete = async () => {
    if (!confirmSubscriber?._id) return;
    setDeleting(true);
    try {
      const res = await deleteSubscriber(confirmSubscriber._id);
      if (res?.success) {
        setSubscribers((prev) => prev.filter((s) => s._id !== confirmSubscriber._id));
        setToast({ message: 'Subscriber removed.', tone: 'success' });
        setConfirmSubscriber(null);
      } else {
        setToast({ message: res?.message || 'Failed to remove subscriber.', tone: 'error' });
      }
    } catch (err) {
      setToast({ message: err?.message || 'Failed to remove subscriber.', tone: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Subscribers - ThinkNest Admin</title>
      </Helmet>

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
            <Badge variant="neutral" className="font-mono tabular-nums self-start sm:self-auto">
              {filteredSubscribers.length} {filteredSubscribers.length === 1 ? 'subscriber' : 'subscribers'}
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
            placeholder="Search by email address"
            ariaLabel="Search subscribers"
            theme="graphite"
          />
        </div>

        {error && <Notice tone="error" className="mb-4">{error}</Notice>}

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
                [1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan={4} className="px-5 py-3.5">
                      <div className="h-4 bg-neutral-100 rounded-[4px] w-1/2" />
                    </td>
                  </tr>
                ))
              ) : pagedSubscribers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6">
                    <EmptyState
                      theme="graphite"
                      icon={<UsersIcon className="w-[18px] h-[18px]" />}
                      title="No subscribers found"
                      description={
                        search ? 'No subscribers match your search.' : 'Newsletter subscribers will appear here.'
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
                pagedSubscribers.map((sub, idx) => (
                  <tr key={sub._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                    <td className="px-5 py-3.5 font-mono text-xs text-graphite-muted tabular-nums">
                      {(currentPage - 1) * PAGE_SIZE + idx + 1}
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
                      <Button variant="danger" size="sm" onClick={() => setConfirmSubscriber(sub)}>
                        Remove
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
                <div className="h-4 bg-neutral-100 rounded-[4px] w-2/3" />
                <div className="h-3 bg-neutral-100 rounded-[4px] w-1/3" />
              </div>
            ))
          ) : pagedSubscribers.length === 0 ? (
            <EmptyState
              theme="graphite"
              icon={<UsersIcon className="w-[18px] h-[18px]" />}
              title="No subscribers found"
              description={search ? 'No subscribers match your search.' : 'Newsletter subscribers will appear here.'}
            />
          ) : (
            pagedSubscribers.map((sub) => (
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
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmSubscriber(sub)}
                  className="shrink-0"
                >
                  Remove
                </Button>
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
        open={Boolean(confirmSubscriber)}
        title="Remove subscriber"
        description={`Remove ${confirmSubscriber?.email || 'this email'} from the newsletter list?`}
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmSubscriber(null)}
      />

      <Toast
        message={toast.message}
        tone={toast.tone}
        onClose={() => setToast({ message: '', tone: 'success' })}
      />
    </AdminLayout>
  );
}
