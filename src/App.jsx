import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { getBlogs } from './services/api';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import Navbar from './components/Navbar';
import FeaturedBlog from './components/FeaturedBlog';
import LatestBlogs from './components/LatestBlogs';
import TrendingBlogs from './components/TrendingBlogs';
import AdSlot from './components/AdSlot';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

const BlogDetailsPage = lazy(() => import('./components/BlogDetailsPage'));
const AboutPage = lazy(() => import('./components/AboutPage'));
const ContactPage = lazy(() => import('./components/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./components/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./components/TermsPage'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));
const AdminLogin = lazy(() => import('./components/AdminLogin'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const AdminBlogs = lazy(() => import('./components/AdminBlogs'));
const AdminCreateBlog = lazy(() => import('./components/AdminCreateBlog'));
const AdminComments = lazy(() => import('./components/AdminComments'));
const AdminSubscribers = lazy(() => import('./components/AdminSubscribers'));
const AdminMessages = lazy(() => import('./components/AdminMessages'));

function PageLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
      <div className="w-7 h-7 border-2 border-paper-ink/15 border-t-primary-600 rounded-full animate-spin mb-3" />
      <p className="text-sm text-paper-muted">Loading ThinkNest</p>
    </div>
  );
}

function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [route, setRoute] = useState({ name: 'home' });

  useEffect(() => {
    const getToken = () => {
      try {
        return localStorage.getItem('thinknest_admin_token');
      } catch {
        return null;
      }
    };

    const requireAuth = () => {
      if (!getToken()) {
        window.location.replace('/#/admin/login');
        return false;
      }
      return true;
    };

    const parseRoute = () => {
      const hash = window.location.hash || '';
      const path = window.location.pathname || '/';

      if (path.startsWith('/admin/dashboard')) {
        if (!requireAuth()) return;
        setRoute({ name: 'adminDashboard' });
        return;
      }
      if (path.startsWith('/admin/create-blog')) {
        if (!requireAuth()) return;
        setRoute({ name: 'adminCreateBlog' });
        return;
      }
      const editMatch = path.match(/^\/admin\/edit-blog\/([^/]+)\/?$/);
      if (editMatch) {
        if (!requireAuth()) return;
        setRoute({ name: 'adminEditBlog', id: decodeURIComponent(editMatch[1]) });
        return;
      }
      if (path.startsWith('/admin/comments')) {
        if (!requireAuth()) return;
        setRoute({ name: 'adminComments' });
        return;
      }
      if (path.startsWith('/admin/subscribers')) {
        if (!requireAuth()) return;
        setRoute({ name: 'adminSubscribers' });
        return;
      }
      if (path.startsWith('/admin/messages')) {
        if (!requireAuth()) return;
        setRoute({ name: 'adminMessages' });
        return;
      }
      if (path.startsWith('/admin/blogs')) {
        if (!requireAuth()) return;
        setRoute({ name: 'adminBlogs' });
        return;
      }
      if (hash === '#/admin/login' || path === '/admin/login' || path === '/admin/login/') {
        if (getToken()) {
          window.location.replace('/admin/dashboard');
          return;
        }
        setRoute({ name: 'adminLogin' });
        return;
      }

      if (hash === '#/about' || path === '/about' || path === '/about/') {
        setRoute({ name: 'about' });
        return;
      }

      if (hash === '#/contact' || path === '/contact' || path === '/contact/') {
        setRoute({ name: 'contact' });
        return;
      }

      if (hash === '#/privacy-policy' || path === '/privacy-policy' || path === '/privacy-policy/') {
        setRoute({ name: 'privacyPolicy' });
        return;
      }

      if (hash === '#/terms' || path === '/terms' || path === '/terms/') {
        setRoute({ name: 'terms' });
        return;
      }

      const blogMatch = hash.match(/^#\/blog\/(.+)$/) || path.match(/^\/blog\/(.+)$/);
      if (blogMatch) {
        const slug = decodeURIComponent(blogMatch[1].replace(/\/$/, ''));
        setRoute({ name: 'blog', slug });
        return;
      }

      const categoryMatch = hash.match(/^#\/category\/(.+)$/) || path.match(/^\/category\/(.+)$/);
      if (categoryMatch) {
        setCategory(decodeURIComponent(categoryMatch[1].replace(/\/$/, '')));
        setPage(1);
        setRoute({ name: 'home' });
        return;
      }

      const isHomeHash = hash === '' || hash === '#' || hash === '#/' || hash.startsWith('#/?');
      const isHomePath = path === '/' || path === '/index.html';

      if (isHomeHash && isHomePath) {
        if (hash.startsWith('#/?')) {
          const qs = new URLSearchParams(hash.slice(2));
          const searchParam = qs.get('search') || '';
          if (searchParam) setSearch(searchParam);
        }
        setCategory('');
        setPage(1);
        setRoute({ name: 'home' });
        return;
      }

      setRoute({ name: 'notFound' });
    };

    parseRoute();
    window.addEventListener('hashchange', parseRoute);
    window.addEventListener('popstate', parseRoute);
    return () => {
      window.removeEventListener('hashchange', parseRoute);
      window.removeEventListener('popstate', parseRoute);
    };
  }, []);

  const handleSearchChange = (nextSearch) => {
    setSearch(nextSearch);
    setPage(1);
  };

  const handleSortChange = (nextSort) => {
    setSort(nextSort);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    document.getElementById('articles-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const params = useMemo(() => {
    const p = { page, limit: 13, summary: 'true' };
    if (search) p.search = search;
    if (category) p.category = category;
    if (sort) p.sort = sort;
    return p;
  }, [page, search, category, sort]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getBlogs(params)
      .then((res) => {
        if (res.success && res.data) {
          setBlogs(res.data);
          setTotal(typeof res.total === 'number' ? res.total : res.data.length);
          setTotalPages(typeof res.totalPages === 'number' ? res.totalPages : 1);
        } else {
          setError(res.message || 'Failed to load');
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [params]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    setSort('');
    setPage(1);
    window.location.hash = '#/';
  };

  const featured = !search && !category && !sort && page === 1 && blogs.length > 0 ? blogs[0] : null;
  const latest = search || category || sort || page > 1 ? blogs : blogs.slice(featured ? 1 : 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-[6px] focus:bg-ink focus:text-canvas focus:text-sm focus:font-medium"
        >
          Skip to main content
        </a>

        {route.name === 'home' && (
          <Helmet>
            <title>ThinkNest - Insights for the Modern Mind | Tech, Health &amp; Lifestyle</title>
            <meta
              name="description"
              content="Discover thoughtful stories on technology, health, lifestyle, and food to help curious minds think deeper and live smarter."
            />
            <meta
              name="keywords"
              content="ThinkNest, health, technology, lifestyle, food, productivity, education, blogs"
            />
            <link rel="canonical" href="https://think-nest-front-end.vercel.app/" />
            <meta property="og:type" content="website" />
            <meta property="og:title" content="ThinkNest - Insights for the Modern Mind" />
            <meta property="og:description" content="Discover thoughtful stories on technology, health, and lifestyle to help curious minds think deeper and live smarter." />
            <meta property="og:url" content="https://think-nest-front-end.vercel.app/" />
            <meta property="og:site_name" content="ThinkNest" />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content="ThinkNest - Insights for the Modern Mind" />
            <meta name="twitter:description" content="Discover thoughtful stories on technology, health, and lifestyle to help curious minds think deeper and live smarter." />
            <script type="application/ld+json">
              {JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: 'ThinkNest',
                url: 'https://think-nest-front-end.vercel.app/',
                description: 'Thoughtful stories on technology, health, and productivity.',
                potentialAction: {
                  '@type': 'SearchAction',
                  target: 'https://think-nest-front-end.vercel.app/#/?search={search_term_string}',
                  'query-input': 'required name=search_term_string',
                },
              })}
            </script>
          </Helmet>
        )}
        {!route.name.startsWith('admin') && (
          <Navbar
            category={category}
            currentRoute={route.name}
            onSearch={handleSearchChange}
            search={search}
          />
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={
              route.name === 'blog'
                ? `blog:${route.slug}`
                : route.name === 'adminEditBlog'
                  ? `adminEditBlog:${route.id}`
                  : route.name
            }
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col"
          >
            <Suspense fallback={<PageLoadingFallback />}>
              {route.name === 'blog' ? (
                <BlogDetailsPage
                  slug={route.slug}
                  onBack={() => {
                    window.location.hash = '#/';
                  }}
                  onSelectTag={(tag) => {
                    setCategory('');
                    setSearch(tag);
                    setPage(1);
                    window.location.hash = '#/';
                    setTimeout(() => {
                      document.getElementById('articles-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 120);
                  }}
                />
              ) : route.name === 'about' ? (
                <AboutPage
                  onBack={() => {
                    window.location.hash = '#/';
                  }}
                />
              ) : route.name === 'contact' ? (
                <ContactPage />
              ) : route.name === 'privacyPolicy' ? (
                <PrivacyPolicyPage />
              ) : route.name === 'terms' ? (
                <TermsPage />
              ) : route.name === 'notFound' ? (
                <NotFoundPage
                  onHome={() => {
                    window.history.replaceState(null, '', '/#/');
                    setRoute({ name: 'home' });
                  }}
                />
              ) : route.name === 'adminLogin' ? (
                <AdminLogin />
              ) : route.name === 'adminDashboard' ? (
                <AdminDashboard />
              ) : route.name === 'adminBlogs' ? (
                <AdminBlogs />
              ) : route.name === 'adminCreateBlog' ? (
                <AdminCreateBlog />
              ) : route.name === 'adminEditBlog' ? (
                <AdminCreateBlog editId={route.id} />
              ) : route.name === 'adminComments' ? (
                <AdminComments />
              ) : route.name === 'adminSubscribers' ? (
                <AdminSubscribers />
              ) : route.name === 'adminMessages' ? (
                <AdminMessages />
              ) : (
                <main id="main-content" className="tn-container py-8 md:py-10">
                  {error && (
                    <div className="mb-6">
                      <p className="text-accent bg-surface rounded-[6px] px-4 py-3 text-sm border border-hairline">
                        {error}
                      </p>
                    </div>
                  )}
                  {featured && <FeaturedBlog blog={featured} />}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                    <div className="lg:col-span-8">
                      <LatestBlogs
                        blogs={latest}
                        loading={loading}
                        search={search}
                        category={category}
                        sort={sort}
                        onSortChange={handleSortChange}
                        hasFeatured={Boolean(featured)}
                        page={page}
                        totalPages={totalPages}
                        total={total}
                        onPageChange={handlePageChange}
                        onResetFilters={handleResetFilters}
                      />
                    </div>
                    <div className="lg:col-span-4 lg:border-l lg:border-hairline lg:pl-8">
                      <TrendingBlogs />
                      <AdSlot
                        id="home-sidebar-rect"
                        size="rect"
                        className="mt-8 pt-6 border-t border-hairline"
                      />
                    </div>
                  </div>
                  <Newsletter />
                  <AdSlot
                    id={search || category ? 'archive-pre-footer' : 'home-pre-footer'}
                    size="leaderboard"
                    className="mt-12"
                  />
                </main>
              )}
            </Suspense>
          </motion.div>
        </AnimatePresence>
        {!route.name.startsWith('admin') && <Footer />}
        {!route.name.startsWith('admin') && <ScrollToTop />}
      </div>
    </MotionConfig>
  );
}

export default App;
