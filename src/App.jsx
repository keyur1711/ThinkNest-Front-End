import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { getBlogs } from './services/api';
import { AnimatePresence, motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import ClickSpark from './components/reactbits/ClickSpark';
import MouseGlow from './components/reactbits/MouseGlow';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeaturedBlog from './components/FeaturedBlog';
import LatestBlogs from './components/LatestBlogs';
import TrendingBlogs from './components/TrendingBlogs';
import Newsletter from './components/Newsletter';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import TopicMarquee from './components/TopicMarquee';
import WhyThinkNest from './components/WhyThinkNest';
import Testimonials from './components/Testimonials';
import Divider from './components/Divider';
import CategoryGrid from './components/CategoryGrid';
import Statistics from './components/Statistics';
import AuthorHighlight from './components/AuthorHighlight';

// Code-split heavy routes for instant landing page load & production optimization
const BlogDetailsPage = lazy(() => import('./components/BlogDetailsPage'));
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
      <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4" />
      <p className="text-sm font-medium text-neutral-500">Loading ThinkNest...</p>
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

    const parseHash = () => {
      const hash = window.location.hash || '#/';
      const blogMatch = hash.match(/^#\/blog\/(.+)$/);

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
      if (hash === '#/admin/login') {
        // Already logged in → go straight to dashboard
        if (getToken()) {
          window.location.replace('/admin/dashboard');
          return;
        }
        setRoute({ name: 'adminLogin' });
        return;
      }
      if (blogMatch) {
        const slug = decodeURIComponent(blogMatch[1]);
        setRoute({ name: 'blog', slug });
        return;
      }
      const categoryMatch = hash.match(/^#\/category\/(.+)$/);
      if (categoryMatch) {
        setCategory(decodeURIComponent(categoryMatch[1]));
        setRoute({ name: 'home' });
        return;
      }
      setCategory('');
      setRoute({ name: 'home' });
    };

    parseHash();
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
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

  const handleSelectTopic = (topic) => {
    setSearch(topic);
    const el = document.getElementById('articles-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const displayBlogs = useMemo(() => {
    if (blogs.length === 0) return [];
    if (blogs.length >= 12 || search || category) return blogs;
    // Duplicate mock data only for empty homepage state when no search/category filter is active
    const repeated = [];
    while (repeated.length < 13) {
      repeated.push(...blogs);
    }
    return repeated.slice(0, 13);
  }, [blogs, search, category]);

  const featured = (!search && !category) ? (displayBlogs[0] || null) : null;
  const latest = (search || category) ? blogs : displayBlogs.slice(featured ? 1 : 0, 13);
  const latestForTrending = blogs;

  return (
    <div className="min-h-screen flex flex-col bg-white relative">
      <ClickSpark sparkColor="#16a34a" sparkCount={9} sparkRadius={26} duration={420} />
      {route.name !== 'blog' && (
        <Helmet>
          <title>ThinkNest - Think Better. Live Smarter</title>
          <meta
            name="description"
            content="Discover blogs about health, technology, lifestyle and food."
          />
          <meta
            name="keywords"
            content="ThinkNest, health, technology, lifestyle, food, productivity, education, blogs"
          />
        </Helmet>
      )}
      {!route.name.startsWith('admin') && <Navbar category={category} />}
      <AnimatePresence mode="wait">
        <motion.div
          key={
            route.name === 'blog'
              ? `blog:${route.slug}`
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
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <Suspense fallback={<PageLoadingFallback />}>
            {route.name === 'blog' ? (
              <BlogDetailsPage
                slug={route.slug}
                onBack={() => {
                  window.location.hash = '#/';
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
            ) : route.name === 'adminComments' ? (
              <AdminComments />
            ) : route.name === 'adminSubscribers' ? (
              <AdminSubscribers />
            ) : route.name === 'adminMessages' ? (
              <AdminMessages />
            ) : (
              <>
                <MouseGlow size={550} glowColor="rgba(34, 197, 94, 0.08)" glowSecondary="rgba(16, 185, 129, 0.03)" />
                <Hero onSearch={setSearch} category={category} />
                {error && (
                  <div className="tn-container py-4 w-full">
                    <p className="text-red-600 bg-red-50 rounded-xl px-4 py-3 text-sm border border-red-100">
                      {error}
                    </p>
                  </div>
                )}
                {featured && <FeaturedBlog blog={featured} />}
                <CategoryGrid />
                <Divider />
                <LatestBlogs
                  blogs={latest}
                  loading={loading}
                  search={search}
                  category={category}
                  onResetFilters={handleResetFilters}
                />
                <Statistics />
                <Divider />
                <TrendingBlogs />
                <TopicMarquee onSelectTopic={handleSelectTopic} />
                <AuthorHighlight />
                <WhyThinkNest />
                <Testimonials />
                <Newsletter />
                <Divider />
                <ContactSection />
              </>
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
