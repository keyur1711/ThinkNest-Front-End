import { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { createBlog, getBlogById, updateBlog, uploadContentImage } from '../services/api';
import AdminLayout from './AdminLayout';
import { ChevronLeftIcon, ImageIcon, XIcon } from './Icons';
import { Button, Notice, Toast } from './UI';

const CATEGORIES = [
  'Technology',
  'Health',
  'Lifestyle',
  'Food',
  'Productivity',
  'Education',
  'Travel',
  'Finance',
];

export default function AdminCreateBlog({ editId = null }) {
  const isEdit = Boolean(editId);
  const [form, setForm] = useState({
    title: '',
    description: '',
    content: '',
    category: '',
  });
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [initialLoading, setInitialLoading] = useState(isEdit);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState({ message: '', tone: 'error' });
  const fileRef = useRef(null);
  const quillRef = useRef(null);

  useEffect(() => {
    if (!editId) return;
    let alive = true;
    setInitialLoading(true);
    getBlogById(editId)
      .then((res) => {
        if (!alive) return;
        const found = res?.success && res?.data ? res.data : null;
        if (found) {
          setForm({
            title: found.title || '',
            description: found.description || '',
            content: found.content || '',
            category: found.category || '',
          });
          setTags(Array.isArray(found.tags) ? found.tags : []);
          setImagePreview(found.featuredImage || null);
        } else {
          setStatus('error');
          setMessage('Article not found.');
        }
      })
      .catch((err) => {
        if (!alive) return;
        setStatus('error');
        setMessage(err?.message || 'Failed to load article.');
      })
      .finally(() => alive && setInitialLoading(false));
    return () => {
      alive = false;
    };
  }, [editId]);

  const imageHandler = useCallback(() => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const res = await uploadContentImage(file);
        if (res?.success && res.url) {
          const editor = quillRef.current?.getEditor();
          if (editor) {
            const range = editor.getSelection(true);
            editor.insertEmbed(range.index, 'image', res.url);
            editor.setSelection(range.index + 1);
          }
        } else {
          setToast({ message: res?.message || 'Failed to upload image.', tone: 'error' });
        }
      } catch {
        setToast({ message: 'Image upload failed. Please try again.', tone: 'error' });
      }
    };
  }, []);

  const quillModules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ color: [] }, { background: [] }],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['blockquote', 'code-block'],
          ['link', 'image'],
          [{ align: [] }],
          ['clean'],
        ],
        handlers: {
          image: imageHandler,
        },
      },
    }),
    [imageHandler]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addTag = () => {
    const tag = tagInput.trim().replace(/,$/, '');
    if (tag && !tags.includes(tag)) {
      setTags((prev) => [...prev, tag]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    }
  };

  const removeTag = (tag) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');

    const strippedContent = form.content.replace(/<(.|\n)*?>/g, '').trim();
    if (!form.title.trim() || !strippedContent || !form.category) {
      setStatus('error');
      setMessage('Title, content, and category are required.');
      return;
    }

    try {
      if (isEdit) {
        let featuredImageUrl = imagePreview || '';
        if (image) {
          const uploadRes = await uploadContentImage(image);
          if (!uploadRes?.success || !uploadRes?.url) {
            setStatus('error');
            setMessage(uploadRes?.message || 'Failed to upload featured image.');
            return;
          }
          featuredImageUrl = uploadRes.url;
        }

        const res = await updateBlog(editId, {
          title: form.title.trim(),
          description: form.description.trim(),
          content: form.content,
          category: form.category,
          tags,
          featuredImage: featuredImageUrl,
        });

        if (res?.success) {
          setStatus('success');
          setMessage('Article updated. Redirecting…');
          setTimeout(() => {
            window.location.href = '/admin/blogs';
          }, 1000);
        } else {
          setStatus('error');
          setMessage(res?.message || 'Failed to update article.');
        }
        return;
      }

      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('content', form.content);
      formData.append('category', form.category);
      tags.forEach((tag) => formData.append('tags', tag));
      if (image) formData.append('featuredImage', image);

      const res = await createBlog(formData);

      if (res?.success) {
        setStatus('success');
        setMessage('Article published. Redirecting…');
        setTimeout(() => {
          window.location.href = '/admin/blogs';
        }, 1200);
      } else {
        setStatus('error');
        setMessage(res?.message || 'Failed to publish article.');
      }
    } catch (err) {
      setStatus('error');
      setMessage(err?.message || 'An unexpected error occurred.');
    }
  };

  const isLoading = status === 'loading';

  return (
    <AdminLayout>
      <Helmet>
        <title>{isEdit ? 'Edit Article' : 'New Article'} - ThinkNest Admin</title>
      </Helmet>

      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => (window.location.href = '/admin/blogs')}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-graphite-secondary hover:text-graphite-ink transition-colors duration-150"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            <span>Back to articles</span>
          </button>
          <h1 className="font-serif font-medium text-2xl sm:text-3xl text-graphite-ink tracking-[-0.02em]">
            {isEdit ? 'Edit article' : 'New article'}
          </h1>
          <p className="mt-1 text-sm text-graphite-secondary">
            {isEdit
              ? 'Update the headline, body, category, or media for this story.'
              : 'Compose and publish a story to ThinkNest.'}
          </p>
        </div>

        {initialLoading ? (
          <div className="bg-white rounded-[12px] border border-neutral-200 p-6 sm:p-8 space-y-5">
            <div className="h-10 bg-neutral-100 rounded-[8px]" />
            <div className="h-24 bg-neutral-100 rounded-[8px]" />
            <div className="h-64 bg-neutral-100 rounded-[8px]" />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[12px] border border-neutral-200 p-6 sm:p-8 space-y-6"
          >
            {status === 'error' && <Notice tone="error">{message}</Notice>}
            {status === 'success' && <Notice tone="success">{message}</Notice>}

            <div className="space-y-1.5">
              <label htmlFor="blog-title" className="block text-xs font-medium text-graphite-ink">
                Title <span className="text-red-600">*</span>
              </label>
              <input
                id="blog-title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="Enter article title"
                className="admin-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="blog-description" className="block text-xs font-medium text-graphite-ink">
                Excerpt
              </label>
              <textarea
                id="blog-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="Brief summary for cards and search previews"
                rows={3}
                className="admin-textarea"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-graphite-ink">
                Content <span className="text-red-600">*</span>
              </label>
              <div
                className={`quill-wrapper rounded-[8px] border border-neutral-200 overflow-hidden transition-[border-color,box-shadow] duration-150 focus-within:ring-2 focus-within:ring-primary-600/15 focus-within:border-primary-600 ${
                  isLoading ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  value={form.content}
                  onChange={(value) => setForm((prev) => ({ ...prev, content: value }))}
                  modules={quillModules}
                  placeholder="Write your article here…"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="blog-category" className="block text-xs font-medium text-graphite-ink">
                  Category <span className="text-red-600">*</span>
                </label>
                <select
                  id="blog-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="admin-input appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20fill=%22none%22%20viewBox=%220%200%2024%2024%22%20stroke=%22%23737373%22%20stroke-width=%221.5%22%3E%3Cpath%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22%20d=%22M6%209l6%206%206-6%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_12px_center] bg-[length:16px_16px] pr-9"
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="blog-tags" className="block text-xs font-medium text-graphite-ink">
                  Tags
                </label>
                <div
                  className={`flex flex-wrap items-center gap-1.5 min-h-[40px] rounded-[8px] border border-neutral-200 px-3 py-1.5 bg-white transition-[border-color,box-shadow] duration-150 focus-within:ring-2 focus-within:ring-primary-600/15 focus-within:border-primary-600 ${
                    isLoading ? 'opacity-60 cursor-not-allowed' : ''
                  }`}
                >
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-[4px] bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        disabled={isLoading}
                        className="text-primary-700 hover:text-primary-900 disabled:cursor-not-allowed"
                        aria-label={`Remove tag ${tag}`}
                      >
                        <XIcon className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    id="blog-tags"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={addTag}
                    disabled={isLoading}
                    placeholder={tags.length === 0 ? 'Press Enter to add tag' : 'Add tag'}
                    className="flex-1 min-w-[100px] border-none outline-none text-sm text-graphite-ink placeholder-graphite-muted bg-transparent disabled:cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-graphite-ink">Featured image</label>
              <div
                className={`relative rounded-[8px] border border-dashed transition-colors duration-150 ${
                  imagePreview
                    ? 'border-primary-400 bg-primary-50/30'
                    : 'border-neutral-300 bg-neutral-50 hover:border-neutral-400'
                } ${isLoading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                onClick={() => !isLoading && fileRef.current?.click()}
              >
                {imagePreview ? (
                  <div className="p-3">
                    <img
                      src={imagePreview}
                      alt="Featured preview"
                      className="max-h-56 w-full object-cover rounded-[6px]"
                    />
                    {image?.name && (
                      <p className="mt-2 text-center font-mono text-xs text-graphite-muted truncate">
                        {image.name}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 py-8">
                    <span className="w-9 h-9 rounded-[8px] bg-white border border-neutral-200 flex items-center justify-center text-graphite-muted">
                      <ImageIcon className="w-[18px] h-[18px]" />
                    </span>
                    <p className="text-sm text-graphite-secondary">
                      <span className="font-medium text-primary-700">Choose a file</span> to upload
                    </p>
                    <p className="font-mono text-xs text-graphite-muted">PNG, JPG, WEBP up to 5 MB</p>
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={isLoading}
                  className="hidden"
                />
              </div>
              {imagePreview && (
                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    setImagePreview(null);
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                  disabled={isLoading}
                  className="text-xs font-medium text-red-600 hover:text-red-700 transition-colors duration-150 disabled:cursor-not-allowed"
                >
                  Remove image
                </button>
              )}
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3 border-t border-neutral-100">
              <Button
                type="submit"
                variant="accent"
                size="md"
                disabled={isLoading || status === 'success'}
                className="w-full sm:w-auto px-6"
              >
                {isLoading
                  ? isEdit
                    ? 'Saving…'
                    : 'Publishing…'
                  : isEdit
                  ? 'Save changes'
                  : 'Publish article'}
              </Button>
              <Button
                variant="graphiteSecondary"
                size="md"
                onClick={() => (window.location.href = '/admin/blogs')}
                disabled={isLoading}
                className="w-full sm:w-auto px-5"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>

      <Toast
        message={toast.message}
        tone={toast.tone}
        onClose={() => setToast({ message: '', tone: 'error' })}
      />
    </AdminLayout>
  );
}
