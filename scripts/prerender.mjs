import fs from 'node:fs/promises';
import path from 'node:path';

function stripTrailingSlash(url) {
  return String(url || '').replace(/\/+$/, '');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function xmlEscape(s) {
  if (!s) return '';
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function cleanExcerpt(content, limit = 160) {
  if (!content) return 'Discover thoughtful stories on technology, health, and lifestyle on ThinkNest.';
  const stripped = String(content)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (stripped.length <= limit) return stripped;
  return stripped.slice(0, limit).trim() + '...';
}

async function fetchAllBlogs(apiBaseUrl) {
  const limit = 100;
  let page = 1;
  let totalPages = 1;
  const all = [];

  try {
    while (page <= totalPages) {
      const url = `${apiBaseUrl}/api/blogs?limit=${limit}&page=${page}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (!res.ok) break;
      const json = await res.json();
      if (!json?.success || !Array.isArray(json?.data)) break;

      all.push(...json.data);
      totalPages = Number(json.totalPages || 1);
      page += 1;
      if (json.data.length === 0) break;
    }
  } catch (err) {
    console.warn(`[prerender] Could not fetch live blogs (${err.message}). Using fallback.`);
  }

  return all;
}

async function ensureDir(dirPath) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch {}
}

async function main() {
  const rootDir = process.cwd();
  const distDir = path.resolve(rootDir, 'dist');
  const publicDir = path.resolve(rootDir, 'public');
  const indexHtmlPath = path.resolve(distDir, 'index.html');

  let baseHtml = '';
  try {
    baseHtml = await fs.readFile(indexHtmlPath, 'utf8');
  } catch {
    console.warn('[prerender] dist/index.html not found. Run vite build first.');
    return;
  }

  const siteUrl = stripTrailingSlash(
    process.env.SITE_URL || 'https://think-nest-front-end.vercel.app'
  );
  const apiBaseUrl = stripTrailingSlash(
    process.env.SITEMAP_API_URL || process.env.VITE_API_URL || 'https://thinknest-4lep.onrender.com'
  );

  console.log(`[prerender] Site URL: ${siteUrl}`);
  console.log(`[prerender] Fetching published blogs from ${apiBaseUrl}...`);

  let blogs = await fetchAllBlogs(apiBaseUrl);

  // If no blogs returned (e.g. offline build), provide a sample structure so prerender never fails
  if (!blogs || blogs.length === 0) {
    blogs = [
      {
        slug: 'how-artificial-intelligence-is-changing-the-way-we-work-learn-and-create',
        title: 'How Artificial Intelligence is Changing the Way We Work, Learn, and Create',
        description: 'Explore the profound ways artificial intelligence is reshaping modern productivity, creative workflows, and digital education in 2026.',
        category: 'Technology',
        author: 'ThinkNest Editorial Team',
        createdAt: new Date().toISOString(),
        content: '<p>Artificial intelligence is no longer just a futuristic concept; it has become an integral companion in our daily work and creative endeavors...</p>',
      },
    ];
  }

  console.log(`[prerender] Processing ${blogs.length} published blog posts...`);

  const now = new Date().toISOString();

  // 1. Generate Sitemap XML
  const sitemapUrls = [
    { loc: `${siteUrl}/`, lastmod: now, priority: '1.0' },
    { loc: `${siteUrl}/about`, lastmod: now, priority: '0.8' },
    { loc: `${siteUrl}/contact`, lastmod: now, priority: '0.7' },
    { loc: `${siteUrl}/privacy-policy`, lastmod: now, priority: '0.5' },
    ...blogs.map((b) => ({
      loc: `${siteUrl}/blog/${encodeURIComponent(b.slug || b._id)}`,
      lastmod: b.updatedAt || b.createdAt || now,
      priority: '0.9',
    })),
  ];

  const sitemapXml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sitemapUrls
      .map(
        (u) =>
          `  <url>\n` +
          `    <loc>${xmlEscape(u.loc)}</loc>\n` +
          `    <lastmod>${xmlEscape(new Date(u.lastmod).toISOString())}</lastmod>\n` +
          `    <priority>${xmlEscape(u.priority)}</priority>\n` +
          `  </url>\n`
      )
      .join('') +
    `</urlset>\n`;

  await fs.writeFile(path.resolve(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`[prerender] Generated sitemap.xml with ${sitemapUrls.length} routes.`);

  // 2. Generate robots.txt
  const robotsTxt =
    `User-agent: *\n` +
    `Allow: /\n` +
    `Disallow: /admin/\n` +
    `Disallow: /#/admin/\n\n` +
    `Sitemap: ${siteUrl}/sitemap.xml\n`;

  await fs.writeFile(path.resolve(publicDir, 'robots.txt'), robotsTxt, 'utf8');
  await fs.writeFile(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf8');
  console.log(`[prerender] Generated robots.txt pointing to ${siteUrl}/sitemap.xml.`);

  // Helper to inject meta tags and prerendered body into baseHtml
  function createPrerenderedPage({ title, description, canonicalUrl, ogType = 'website', ogImage, jsonLd, bodyContent }) {
    let html = baseHtml;

    // Replace Title
    html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

    // Build head additions
    const headAdditions = [
      `<meta name="description" content="${escapeHtml(description)}" />`,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
      `<meta property="og:site_name" content="ThinkNest" />`,
      `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
      `<meta property="og:title" content="${escapeHtml(title)}" />`,
      `<meta property="og:description" content="${escapeHtml(description)}" />`,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
      ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}" />` : '',
      `<meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}" />`,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
      ogImage ? `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />` : '',
      jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : '',
    ]
      .filter(Boolean)
      .join('\n    ');

    // Inject before </head>
    html = html.replace('</head>', `    ${headAdditions}\n  </head>`);

    // Inject initial readable HTML inside <div id="root">
    if (bodyContent) {
      html = html.replace(
        '<div id="root"></div>',
        `<div id="root">${bodyContent}</div>`
      );
    }

    return html;
  }

  // 3. Prerender Blog Posts
  for (const blog of blogs) {
    const slug = blog.slug || blog._id;
    if (!slug) continue;

    const blogUrl = `${siteUrl}/blog/${encodeURIComponent(slug)}`;
    const excerpt = cleanExcerpt(blog.description || blog.content);
    const postTitle = `${blog.title} | ThinkNest`;
    const authorName = blog.author || 'ThinkNest Editorial Team';
    const publishDate = blog.createdAt || now;
    const modifiedDate = blog.updatedAt || publishDate;
    const featuredImg = blog.featuredImage || `${siteUrl}/favicon.ico`;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: blog.title,
      description: excerpt,
      image: blog.featuredImage ? [blog.featuredImage] : undefined,
      datePublished: publishDate,
      dateModified: modifiedDate,
      author: {
        '@type': 'Person',
        name: authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: 'ThinkNest',
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/favicon.ico`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': blogUrl,
      },
    };

    const readableBody = `
      <article style="max-width: 820px; margin: 0 auto; padding: 2.5rem 1.25rem; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <header style="margin-bottom: 2rem;">
          <span style="display: inline-block; padding: 0.25rem 0.75rem; border-radius: 9999px; background: #ecfdf5; color: #15803d; font-size: 0.8rem; font-weight: 700; border: 1px solid #bbf7d0; text-transform: uppercase;">
            ${escapeHtml(blog.category || 'Insights')}
          </span>
          <h1 style="font-size: 2.5rem; font-weight: 800; line-height: 1.2; color: #111827; margin: 0.75rem 0 1rem;">
            ${escapeHtml(blog.title)}
          </h1>
          <div style="display: flex; align-items: center; gap: 0.75rem; color: #6b7280; font-size: 0.875rem;">
            <span>By <strong>${escapeHtml(authorName)}</strong></span>
            <span>&bull;</span>
            <time datetime="${publishDate}">${new Date(publishDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time>
          </div>
        </header>
        ${
          blog.featuredImage
            ? `<div style="margin-bottom: 2rem; border-radius: 1rem; overflow: hidden;"><img src="${escapeHtml(blog.featuredImage)}" alt="${escapeHtml(blog.title)}" style="width: 100%; height: auto; max-height: 480px; object-fit: cover;" /></div>`
            : ''
        }
        <div style="font-size: 1.125rem; line-height: 1.8; color: #374151;">
          ${blog.content || `<p>${escapeHtml(excerpt)}</p>`}
        </div>
      </article>
    `;

    const prerenderedHtml = createPrerenderedPage({
      title: postTitle,
      description: excerpt,
      canonicalUrl: blogUrl,
      ogType: 'article',
      ogImage: featuredImg,
      jsonLd,
      bodyContent: readableBody,
    });

    const blogDir = path.resolve(distDir, 'blog', slug);
    await ensureDir(blogDir);
    await fs.writeFile(path.resolve(blogDir, 'index.html'), prerenderedHtml, 'utf8');
  }
  console.log(`[prerender] Prerendered ${blogs.length} blog posts into dist/blog/:slug/index.html.`);

  // 4. Prerender About Page
  const aboutHtml = createPrerenderedPage({
    title: 'About ThinkNest - Editorial Mission & Insights for the Modern Mind',
    description: 'Learn about ThinkNest, our editorial mission, and how we craft thoughtful, expert-guided stories on technology, health, and productivity.',
    canonicalUrl: `${siteUrl}/about`,
    ogType: 'website',
    ogImage: `${siteUrl}/favicon.ico`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About ThinkNest',
      url: `${siteUrl}/about`,
      description: 'ThinkNest editorial mission and company story.',
    },
    bodyContent: `
      <main style="max-width: 820px; margin: 0 auto; padding: 3rem 1.25rem; font-family: sans-serif;">
        <h1 style="font-size: 2.75rem; font-weight: 800; color: #111827;">About ThinkNest</h1>
        <p style="font-size: 1.25rem; color: #4b5563; line-height: 1.6;">Empowering curious minds to think better and live smarter through deep, research-backed stories on technology, health, and productivity.</p>
      </main>
    `,
  });
  const aboutDir = path.resolve(distDir, 'about');
  await ensureDir(aboutDir);
  await fs.writeFile(path.resolve(aboutDir, 'index.html'), aboutHtml, 'utf8');

  // 5. Prerender Contact Page
  const contactHtml = createPrerenderedPage({
    title: 'Contact Us - ThinkNest Editorial & Reader Support',
    description: 'Get in touch with the ThinkNest editorial team. Submit story ideas, inquiries, feedback, or partnership proposals.',
    canonicalUrl: `${siteUrl}/contact`,
    ogType: 'website',
    ogImage: `${siteUrl}/favicon.ico`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Contact ThinkNest',
      url: `${siteUrl}/contact`,
    },
    bodyContent: `
      <main style="max-width: 820px; margin: 0 auto; padding: 3rem 1.25rem; font-family: sans-serif;">
        <h1 style="font-size: 2.75rem; font-weight: 800; color: #111827;">Contact ThinkNest</h1>
        <p style="font-size: 1.25rem; color: #4b5563; line-height: 1.6;">Reach our editorial desk at editorial@thinknest.com for story pitches, feedback, and reader letters.</p>
      </main>
    `,
  });
  const contactDir = path.resolve(distDir, 'contact');
  await ensureDir(contactDir);
  await fs.writeFile(path.resolve(contactDir, 'index.html'), contactHtml, 'utf8');

  // 6. Prerender Privacy Policy Page
  const privacyHtml = createPrerenderedPage({
    title: 'Privacy Policy - ThinkNest',
    description: 'Privacy Policy for ThinkNest regarding reader data, cookies, analytics, and third-party advertising in accordance with GDPR, CCPA, and Google AdSense guidelines.',
    canonicalUrl: `${siteUrl}/privacy-policy`,
    ogType: 'website',
    ogImage: `${siteUrl}/favicon.ico`,
    bodyContent: `
      <main style="max-width: 820px; margin: 0 auto; padding: 3rem 1.25rem; font-family: sans-serif;">
        <h1 style="font-size: 2.75rem; font-weight: 800; color: #111827;">Privacy Policy</h1>
        <p style="font-size: 1.125rem; color: #4b5563; line-height: 1.6;">ThinkNest respects your privacy. Learn how we collect, use, and protect reader information.</p>
      </main>
    `,
  });
  const privacyDir = path.resolve(distDir, 'privacy-policy');
  await ensureDir(privacyDir);
  await fs.writeFile(path.resolve(privacyDir, 'index.html'), privacyHtml, 'utf8');

  // 7. Update Home Page dist/index.html with Rich Meta
  const homeHtml = createPrerenderedPage({
    title: 'ThinkNest - Insights for the Modern Mind | Tech, Health & Lifestyle',
    description: 'Discover expertly crafted stories on technology, health, and lifestyle to help curious minds think deeper and live smarter.',
    canonicalUrl: `${siteUrl}/`,
    ogType: 'website',
    ogImage: `${siteUrl}/favicon.ico`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'ThinkNest',
      url: `${siteUrl}/`,
      description: 'Expertly crafted stories on technology, health, and productivity.',
    },
    bodyContent: `
      <div style="max-width: 1000px; margin: 0 auto; padding: 4rem 1.5rem; text-align: center; font-family: sans-serif;">
        <h1 style="font-size: 3rem; font-weight: 800; color: #111827; line-height: 1.1;">Insights for the Modern Mind.</h1>
        <p style="font-size: 1.25rem; color: #4b5563; margin-top: 1rem; max-width: 600px; margin-left: auto; margin-right: auto;">
          Expertly crafted stories on technology, health, and productivity to help you live smarter.
        </p>
      </div>
    `,
  });
  await fs.writeFile(indexHtmlPath, homeHtml, 'utf8');

  console.log('[prerender] Complete! Prerendered static pages and social preview tags ready for deployment.');
}

main().catch((err) => {
  console.error('[prerender] Unexpected error:', err);
  process.exit(1);
});
