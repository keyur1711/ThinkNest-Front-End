import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { getAllComments, deleteComment } from '../services/api';
import AdminLayout from './AdminLayout';
import { MessageSquareIcon } from './Icons';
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

export default function AdminComments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmComment, setConfirmComment] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: '', tone: 'success' });

  useEffect(() => {
    const loadAllComments = async () => {
      try {
        setLoading(true);
        setError('');

        const res = await getAllComments();
        if (!res?.success || !Array.isArray(res?.data)) {
          throw new Error(res?.message || 'Failed to load comments');
        }
        setComments(res.data);
      } catch (err) {
        setError(err?.message || 'Failed to load comments');
      } finally {
        setLoading(false);
      }
    };

    loadAllComments();
  }, []);

  const filteredComments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return comments;
    return comments.filter(
      (c) =>
        (c.name && c.name.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.comment && c.comment.toLowerCase().includes(q)) ||
        (c.blogTitle && c.blogTitle.toLowerCase().includes(q))
    );
  }, [comments, search]);

  const totalPages = Math.max(1, Math.ceil(filteredComments.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedComments = filteredComments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleConfirmDelete = async () => {
    if (!confirmComment?._id) return;
    setDeleting(true);
    try {
      const res = await deleteComment(confirmComment._id);
      if (res?.success) {
        setComments((prev) => prev.filter((c) => c._id !== confirmComment._id));
        setToast({ message: 'Comment deleted.', tone: 'success' });
        setConfirmComment(null);
      } else {
        setToast({ message: res?.message || 'Failed to delete comment.', tone: 'error' });
      }
    } catch (err) {
      setToast({ message: err?.message || 'Failed to delete comment.', tone: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Comments - ThinkNest Admin</title>
      </Helmet>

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
            <Badge variant="neutral" className="font-mono tabular-nums self-start sm:self-auto">
              {filteredComments.length} {filteredComments.length === 1 ? 'comment' : 'comments'}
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
            placeholder="Search by reader, email, comment, or article"
            ariaLabel="Search comments"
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
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap max-w-xs">Comment</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Article</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-graphite-secondary whitespace-nowrap">Date</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-graphite-secondary whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-5 py-3.5">
                      <div className="h-4 bg-neutral-100 rounded-[4px] w-3/4" />
                    </td>
                  </tr>
                ))
              ) : pagedComments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6">
                    <EmptyState
                      theme="graphite"
                      icon={<MessageSquareIcon className="w-[18px] h-[18px]" />}
                      title="No comments found"
                      description={
                        search ? 'No comments match your search.' : 'Reader comments will appear here.'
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
                pagedComments.map((comment) => (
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
                      <Button variant="danger" size="sm" onClick={() => setConfirmComment(comment)}>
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
          ) : pagedComments.length === 0 ? (
            <EmptyState
              theme="graphite"
              icon={<MessageSquareIcon className="w-[18px] h-[18px]" />}
              title="No comments found"
              description={search ? 'No comments match your search.' : 'Reader comments will appear here.'}
            />
          ) : (
            pagedComments.map((comment) => (
              <div
                key={comment._id}
                className="rounded-[12px] border border-neutral-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-graphite-ink text-sm">{comment.name || '—'}</p>
                    <p className="text-xs text-graphite-muted truncate">{comment.email || '—'}</p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setConfirmComment(comment)}
                    className="shrink-0"
                  >
                    Delete
                  </Button>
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

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
          theme="graphite"
          className="mt-6"
        />
      </div>

      <ConfirmModal
        open={Boolean(confirmComment)}
        title="Delete comment"
        description={`Delete the comment by ${confirmComment?.name || 'this reader'}? This action cannot be undone.`}
        confirmLabel="Delete comment"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmComment(null)}
      />

      <Toast
        message={toast.message}
        tone={toast.tone}
        onClose={() => setToast({ message: '', tone: 'success' })}
      />
    </AdminLayout>
  );
}
