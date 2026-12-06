import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { getBlogs, deleteBlog } from '../services/api';
import AdminLayout from './AdminLayout';
import { FileTextIcon, PlusIcon } from './Icons';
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

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [confirmBlog, setConfirmBlog] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ message: '', tone: 'success' });

  useEffect(() => {
    const loadBlogs = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getBlogs({ page: 1, limit: 100, summary: 'true' });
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

  const categories = useMemo(() => {
    const set = new Set(blogs.map((b) => b.category).filter(Boolean));
    return Array.from(set).sort();
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      if (categoryFilter && b.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (b.title && b.title.toLowerCase().includes(q)) ||
        (b.description && b.description.toLowerCase().includes(q)) ||
        (b.category && b.category.toLowerCase().includes(q))
      );
    });
  }, [blogs, search, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedBlogs = filteredBlogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleConfirmDelete = async () => {
    if (!confirmBlog?._id) return;
    setDeleting(true);
    try {
      const res = await deleteBlog(confirmBlog._id);
      if (res?.success) {
        setBlogs((prev) => prev.filter((b) => b._id !== confirmBlog._id));
        setToast({ message: 'Article deleted.', tone: 'success' });
        setConfirmBlog(null);
      } else {
        setToast({ message: res?.message || 'Failed to delete article.', tone: 'error' });
      }
    } catch (err) {
      setToast({ message: err?.message || 'Failed to delete article.', tone: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Articles - ThinkNest Admin</title>
      </Helmet>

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
          <Button
            variant="accent"
            size="md"
            onClick={() => (window.location.href = '/admin/create-blog')}
            className="h-9 shrink-0 self-start sm:self-auto"
          >
            <PlusIcon className="w-4 h-4" />
            <span>New article</span>
          </Button>
        </div>

        {/* Search & Category Filter */}
        <div className="mb-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by title or keyword"
            ariaLabel="Search articles"
            theme="graphite"
            className="flex-1"
          />
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="admin-input sm:w-48 appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20fill=%22none%22%20viewBox=%220%200%2024%2024%22%20stroke=%22%23737373%22%20stroke-width=%221.5%22%3E%3Cpath%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22%20d=%22M6%209l6%206%206-6%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_12px_center] bg-[length:16px_16px] pr-9"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {!loading && (
            <span className="font-mono text-xs text-graphite-muted tabular-nums sm:px-2">
              {filteredBlogs.length} {filteredBlogs.length === 1 ? 'article' : 'articles'}
            </span>
          )}
        </div>

        {error && <Notice tone="error" className="mb-4">{error}</Notice>}

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto rounded-[12px] border border-neutral-200 bg-white">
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
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-5 py-3.5">
                      <div className="h-4 bg-neutral-100 rounded-[4px] w-3/4" />
                    </td>
                  </tr>
                ))
              ) : pagedBlogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6">
                    <EmptyState
                      theme="graphite"
                      icon={<FileTextIcon className="w-[18px] h-[18px]" />}
                      title="No articles found"
                      description={
                        search || categoryFilter
                          ? 'No articles match the current filter.'
                          : 'Publish your first story to get started.'
                      }
                      action={
                        search || categoryFilter ? (
                          <Button
                            variant="graphiteSecondary"
                            size="sm"
                            onClick={() => {
                              setSearch('');
                              setCategoryFilter('');
                            }}
                          >
                            Clear filters
                          </Button>
                        ) : (
                          <Button
                            variant="accent"
                            size="sm"
                            onClick={() => (window.location.href = '/admin/create-blog')}
                          >
                            New article
                          </Button>
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                pagedBlogs.map((blog) => (
                  <tr key={blog._id} className="hover:bg-neutral-50/70 transition-colors duration-150">
                    <td className="px-5 py-3.5 align-middle max-w-xs">
                      <div className="font-medium text-graphite-ink line-clamp-2">{blog.title}</div>
                    </td>
                    <td className="px-5 py-3.5 align-middle whitespace-nowrap">
                      <Badge variant="neutral">{blog.category || '—'}</Badge>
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
                        <Button
                          variant="graphiteSecondary"
                          size="sm"
                          onClick={() => (window.location.href = `/admin/edit-blog/${blog._id}`)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setConfirmBlog(blog)}
                        >
                          Delete
                        </Button>
                      </div>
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
              <div key={i} className="rounded-[12px] border border-neutral-200 bg-white p-4 space-y-2.5">
                <div className="h-4 bg-neutral-100 rounded-[4px] w-3/4" />
                <div className="h-3.5 bg-neutral-100 rounded-[4px] w-1/3" />
              </div>
            ))
          ) : pagedBlogs.length === 0 ? (
            <EmptyState
              theme="graphite"
              icon={<FileTextIcon className="w-[18px] h-[18px]" />}
              title="No articles found"
              description={
                search || categoryFilter
                  ? 'No articles match the current filter.'
                  : 'Publish your first story to get started.'
              }
            />
          ) : (
            pagedBlogs.map((blog) => (
              <div
                key={blog._id}
                className="rounded-[12px] border border-neutral-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-medium text-graphite-ink text-sm line-clamp-2">
                      {blog.title}
                    </h2>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge variant="neutral">{blog.category || '—'}</Badge>
                      <span className="font-mono text-xs text-graphite-muted tabular-nums">
                        {Number(blog.views ?? 0).toLocaleString()} views
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-neutral-100">
                  <span className="font-mono text-xs text-graphite-muted tabular-nums">
                    {blog.createdAt
                      ? new Date(blog.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : '—'}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="graphiteSecondary"
                      size="sm"
                      onClick={() => (window.location.href = `/admin/edit-blog/${blog._id}`)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setConfirmBlog(blog)}
                    >
                      Delete
                    </Button>
                  </div>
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
        open={Boolean(confirmBlog)}
        title="Delete article"
        description={`Are you sure you want to delete "${confirmBlog?.title || 'this article'}"? This action cannot be undone.`}
        confirmLabel="Delete article"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmBlog(null)}
      />

      <Toast
        message={toast.message}
        tone={toast.tone}
        onClose={() => setToast({ message: '', tone: 'success' })}
      />
    </AdminLayout>
  );
}
