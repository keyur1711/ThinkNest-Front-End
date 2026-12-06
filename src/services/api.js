/**
 * ThinkNest API service – uses VITE_API_URL or deployed Render backend.
 * Includes short TTL in-memory caching & in-flight deduplication for fast navigation.
 */
import API_BASE_URL from '../config/api';

const base = (path) => `${API_BASE_URL}${path}`;

const CACHE_TTL_MS = 30000;
const responseCache = new Map();
const inflightRequests = new Map();

const getToken = () => {
  try {
    return localStorage.getItem('thinknest_admin_token');
  } catch {
    return null;
  }
};

export const invalidateApiCache = () => {
  responseCache.clear();
};

function cachedGet(url, { ttl = CACHE_TTL_MS, auth = false } = {}) {
  const token = auth ? getToken() : null;
  const cacheKey = `${url}::${token || ''}`;

  if (ttl > 0) {
    const cached = responseCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < ttl) {
      return Promise.resolve(cached.data);
    }
  }

  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey);
  }

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const promise = fetch(url, { headers })
    .then((r) => r.json())
    .then((data) => {
      if (ttl > 0 && data?.success) {
        responseCache.set(cacheKey, { data, ts: Date.now() });
      }
      return data;
    })
    .finally(() => {
      inflightRequests.delete(cacheKey);
    });

  inflightRequests.set(cacheKey, promise);
  return promise;
}

// ——— Blogs ———
export const getBlogs = (params = {}) => {
  const searchParams = new URLSearchParams(params).toString();
  const url = searchParams ? `${base('/api/blogs')}?${searchParams}` : base('/api/blogs');
  return cachedGet(url, { ttl: CACHE_TTL_MS });
};

export const getBlogBySlug = (slug) =>
  cachedGet(base(`/api/blogs/${encodeURIComponent(slug)}`), { ttl: 0, auth: true });

export const getBlogById = async (id) => {
  const token = getToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    const res = await fetch(base(`/api/blogs/id/${encodeURIComponent(id)}`), { headers });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fallback below for older servers without /id/:id
  }
  const listRes = await getBlogs({ page: 1, limit: 100 });
  if (listRes?.success && Array.isArray(listRes?.data)) {
    const found = listRes.data.find((b) => b._id === id);
    if (found) return { success: true, data: found };
  }
  return { success: false, message: 'Blog not found' };
};

// ——— Comments ———
export const getCommentsByBlog = (blogId) =>
  cachedGet(base(`/api/comments/${encodeURIComponent(blogId)}`), { ttl: CACHE_TTL_MS });

export const getAllComments = async () => {
  const token = getToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    const res = await fetch(base('/api/comments'), { headers });
    if (res.ok) {
      const json = await res.json();
      if (json?.success && Array.isArray(json?.data)) {
        return json;
      }
    }
  } catch {
    // Fallback below if /api/comments GET isn't available on remote server
  }

  const blogsRes = await getBlogs({ page: 1, limit: 100, summary: 'true' });
  if (!blogsRes?.success || !Array.isArray(blogsRes?.data)) {
    return { success: false, message: blogsRes?.message || 'Failed to load blogs' };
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
          // ignore per-blog failures
        }
      })
  );
  all.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return { success: true, count: all.length, data: all };
};

export const addComment = (data) =>
  fetch(base('/api/comments'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
    .then((r) => r.json())
    .then((res) => {
      if (res?.success) invalidateApiCache();
      return res;
    });

export const deleteComment = (id) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base(`/api/comments/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers,
  }).then(async (r) => {
    if (!r.ok) {
      return { success: false, message: `Server responded with ${r.status}` };
    }
    const text = await r.text();
    try {
      const json = JSON.parse(text);
      if (json?.success) invalidateApiCache();
      return json;
    } catch {
      return { success: false, message: 'Delete endpoint not available on server' };
    }
  });
};

// ——— Subscribe ———
export const subscribe = (email) =>
  fetch(base('/api/subscribe'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  }).then((r) => r.json());

export const getAllSubscribers = () => {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base('/api/subscribe'), { headers }).then((r) => r.json());
};

export const deleteSubscriber = (id) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base(`/api/subscribe/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers,
  }).then(async (r) => {
    if (!r.ok) {
      return { success: false, message: `Server responded with ${r.status}` };
    }
    const text = await r.text();
    try {
      return JSON.parse(text);
    } catch {
      return { success: false, message: 'Delete endpoint not available on server' };
    }
  });
};

// ——— Contact ———
export const sendContact = (data) =>
  fetch(base('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then((r) => r.json());

export const getAllMessages = () => {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base('/api/contact'), { headers }).then((r) => r.json());
};

export const deleteMessage = (id) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base(`/api/contact/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers,
  }).then(async (r) => {
    if (!r.ok) {
      return { success: false, message: `Server responded with ${r.status}` };
    }
    const text = await r.text();
    try {
      return JSON.parse(text);
    } catch {
      return { success: false, message: 'Delete endpoint not available on server' };
    }
  });
};

// ——— Upload ———
export const uploadContentImage = (file) => {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const formData = new FormData();
  formData.append('image', file);

  return fetch(base('/api/upload/image'), {
    method: 'POST',
    headers,
    body: formData,
  }).then((r) => r.json());
};

// ——— Admin ———
export const adminLogin = (credentials) =>
  fetch(base('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  }).then((r) => r.json());

export const createBlog = (formData) => {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base('/api/blogs'), {
    method: 'POST',
    headers,
    body: formData,
  })
    .then((r) => r.json())
    .then((res) => {
      if (res?.success) invalidateApiCache();
      return res;
    });
};

export const updateBlog = (id, data) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base(`/api/blogs/${encodeURIComponent(id)}`), {
    method: 'PUT',
    headers,
    body: JSON.stringify(data),
  })
    .then((r) => r.json())
    .then((res) => {
      if (res?.success) invalidateApiCache();
      return res;
    });
};

export const deleteBlog = (id) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(base(`/api/blogs/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers,
  })
    .then((r) => r.json())
    .then((res) => {
      if (res?.success) invalidateApiCache();
      return res;
    });
};
