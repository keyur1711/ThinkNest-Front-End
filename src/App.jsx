import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { getBlogs } from './services/api';
import { AnimatePresence, motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeaturedBlog from './components/FeaturedBlog';
import CategoryGrid from './components/CategoryGrid';
import LatestBlogs from './components/LatestBlogs';
import TrendingBlogs from './components/TrendingBlogs';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

const BlogDetailsPage = lazy(() => import('./components/BlogDetailsPage'));
const AboutPage = lazy(() => import('./components/AboutPage'));
const ContactPage = lazy(() => import('./components/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./components/PrivacyPolicyPage'));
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
      <div className="w-8 h-8 border-2 border-paper-ink/15 border-t-primary-600 rounded-full animate-spin mb-3" />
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
      if (hash === '#/admin/login' || path === '/admin/login') {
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

      const blogMatch = hash.match(/^#\/blog\/(.+)$/) || path.match(/^\/blog\/(.+)$/);
      if (blogMatch) {
        const slug = decodeURIComponent(blogMatch[1].replace(/\/$/, ''));
        setRoute({ name: 'blog', slug });
        return;
      }

      const categoryMatch = hash.match(/^#\/category\/(.+)$/) || path.match(/^\/category\/(.+)$/);
      if (categoryMatch) {
        setCategory(decodeURIComponent(categoryMatch[1].replace(/\/$/, '')));
        setRoute({ name: 'home' });
        return;
      }

      setCategory('');
      setRoute({ name: 'home' });
    };

    parseRoute();
    window.addEventListener('hashchange', parseRoute);
    window.addEventListener('popstate', parseRoute);
    return () => {
      window.removeEventListener('hashchange', parseRoute);
      window.removeEventListener('popstate', parseRoute);
    };
  }, []);

  const params = useMemo(() => {
    const p = { page: 1, limit: 20 };
    if (search) p.search = search;
    if (category) p.category = category;
    return p;
  }, [search, category]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getBlogs(params)
      .then((res) => {
        if (res.success && res.data) setBlogs(res.data);
        else setError(res.message || 'Failed to load');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [params]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    window.location.hash = '#/';
  };

  const featured = (!search && !category && blogs.length > 0) ? blogs[0] : null;
  const latest = (search || category) ? blogs : blogs.slice(featured ? 1 : 0);

  return (
    <div className="min-h-screen flex flex-col bg-paper-bg text-paper-ink">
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
      {!route.name.startsWith('admin') && <Navbar category={category} currentRoute={route.name} />}
      <AnimatePresence mode="wait">
        <motion.div
          key={
            route.name === 'blog'
              ? `blog:${route.slug}`
              : route.name === 'about'
              ? 'about'
              : route.name === 'contact'
              ? 'contact'
              : route.name === 'privacyPolicy'
              ? 'privacyPolicy'
              : route.name === 'adminLogin'
              ? 'adminLogin'
              : route.name === 'adminDashboard'
              ? 'adminDashboard'
              : route.name === 'adminBlogs'
              ? 'adminBlogs'
              : route.name === 'adminCreateBlog'
              ? 'adminCreateBlog'
              : route.name === 'adminComments'
              ? 'adminComments'
              : route.name === 'adminSubscribers'
              ? 'adminSubscribers'
              : route.name === 'adminMessages'
              ? 'adminMessages'
              : 'home'
          }
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 flex flex-col"
        >
          <Suspense fallback={<PageLoadingFallback />}>
            {route.name === 'blog' ? (
              <BlogDetailsPage
                slug={route.slug}
                onBack={() => {
                  window.location.hash = '#/';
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
            ) : route.name === 'adminLogin' ? (
              <AdminLogin />
            ) : route.name === 'adminDashboard' ? (
              <AdminDashboard />
            ) : route.name === 'adminBlogs' ? (
              <AdminBlogs />
            ) : route.name === 'adminCreateBlog' ? (
              <AdminCreateBlog />
            ) : route.name === 'adminComments' ? (
              <AdminComments />
            ) : route.name === 'adminSubscribers' ? (
              <AdminSubscribers />
            ) : route.name === 'adminMessages' ? (
              <AdminMessages />
            ) : (
              <main>
                <Hero onSearch={setSearch} search={search} category={category} />
                {error && (
                  <div className="tn-container pt-6">
                    <p className="text-red-700 bg-red-50 rounded-[8px] px-4 py-3 text-sm border border-red-200">
                      {error}
                    </p>
                  </div>
                )}
                {featured && <FeaturedBlog blog={featured} />}
                <CategoryGrid />
                <LatestBlogs
                  blogs={latest}
                  loading={loading}
                  search={search}
                  category={category}
                  hasFeatured={Boolean(featured)}
                  onResetFilters={handleResetFilters}
                />
                <TrendingBlogs />
                <Newsletter />
              </main>
            )}
          </Suspense>
        </motion.div>
      </AnimatePresence>
      {!route.name.startsWith('admin') && <Footer />}
      {!route.name.startsWith('admin') && <ScrollToTop />}
    </div>
  );
}

export default App;
