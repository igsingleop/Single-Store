const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PORT = 4321;
const DIST_DIR = path.join(__dirname, 'dist');

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

// Helper function to inject page-specific metadata
function injectPageMetadata(html, pagePath, posters) {
  let title = 'The Single Store | Premium Wall Posters Online India';
  let description = 'Shop premium custom wall posters, aesthetic collage kits, anime art, and exclusive Tamil wall posters at The Single Store. Premium room decor prints in India.';
  let canonical = `https://thesinglestore.xyz${pagePath === '/' ? '' : pagePath}`;
  let ogImage = 'https://thesinglestore.xyz/og-image-share.jpg';
  let jsonLD = null;

  if (pagePath === '/') {
    title = 'The Single Store | Premium Wall Posters Online India';
    description = 'Shop premium custom wall posters, aesthetic collage kits, anime art, and exclusive Tamil wall posters. Free shipping across India. 300gsm premium quality prints.';
  } else if (pagePath === '/shop') {
    title = 'Shop Wall Posters | The Single Store';
    description = 'Browse our complete collection of premium wall posters including Tamil culture, anime, Bollywood, sports, and aesthetic designs. High-quality 300gsm prints.';
  } else if (pagePath === '/wishlist') {
    title = 'My Wishlist | The Single Store';
    description = 'View and manage your favorite wall posters. Save your preferred designs and shop later.';
  } else if (pagePath === '/checkout') {
    title = 'Checkout | The Single Store';
    description = 'Complete your order securely. Free shipping across India on all poster orders.';
  } else if (pagePath === '/faq') {
    title = 'Help & FAQ | The Single Store';
    description = 'Get answers to frequently asked questions about ordering, shipping, returns, and our premium wall posters.';
  } else if (pagePath === '/account') {
    title = 'My Account | The Single Store';
    description = 'Manage your orders, track shipments, and view your purchase history at The Single Store.';
  } else if (pagePath.startsWith('/product/')) {
    const posterId = pagePath.split('/')[2];
    const poster = posters.find(p => String(p.id) === String(posterId));
    if (poster) {
      title = `${poster.title} | The Single Store`;
      description = `${poster.description || `Buy ${poster.title} premium wall poster online. High-quality 300gsm print, available in multiple sizes. ${poster.category ? `Category: ${poster.category}.` : ''} Free shipping across India.`}`;
      if (poster.image) {
        ogImage = poster.image.startsWith('http') ? poster.image : `https://thesinglestore.xyz${poster.image}`;
      }
      
      // Add Product JSON-LD
      const price = poster.discountPrice || poster.price || '99';
      jsonLD = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": poster.title,
        "description": description,
        "image": ogImage,
        "brand": {
          "@type": "Brand",
          "name": "The Single Store"
        },
        "offers": {
          "@type": "Offer",
          "url": canonical,
          "priceCurrency": "INR",
          "price": price,
          "availability": "https://schema.org/InStock",
          "seller": {
            "@type": "Organization",
            "name": "The Single Store"
          }
        }
      };
    }
  } else if (pagePath.startsWith('/category/')) {
    const category = decodeURIComponent(pagePath.split('/')[2]);
    title = `${category} Posters | The Single Store`;
    description = `Shop premium ${category} wall posters online. High-quality 300gsm prints with free shipping across India. Browse our curated collection of ${category} designs.`;
  }

  // Replace title
  html = html.replace(
    /<title>.*?<\/title>/,
    `<title>${title}</title>`
  );

  // Replace or add meta description
  if (html.includes('<meta name="description"')) {
    html = html.replace(
      /<meta name="description"[^>]*content="[^"]*"/,
      `<meta name="description" content="${description}"`
    );
  } else {
    html = html.replace(
      '</head>',
      `  <meta name="description" content="${description}">\n</head>`
    );
  }

  // Replace canonical
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(
      /<link rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${canonical}" />`
    );
  } else {
    html = html.replace(
      '</head>',
      `  <link rel="canonical" href="${canonical}" />\n</head>`
    );
  }

  // Update OG tags
  html = html.replace(
    /<meta property="og:title"[^>]*>/,
    `<meta property="og:title" content="${title}" />`
  );
  html = html.replace(
    /<meta property="og:description"[^>]*>/,
    `<meta property="og:description" content="${description}" />`
  );
  html = html.replace(
    /<meta property="og:url"[^>]*>/,
    `<meta property="og:url" content="${canonical}" />`
  );
  html = html.replace(
    /<meta property="og:image"[^>]*>/,
    `<meta property="og:image" content="${ogImage}" />`
  );

  // Update Twitter tags
  html = html.replace(
    /<meta property="twitter:title"[^>]*>/,
    `<meta property="twitter:title" content="${title}" />`
  );
  html = html.replace(
    /<meta property="twitter:description"[^>]*>/,
    `<meta property="twitter:description" content="${description}" />`
  );

  // Add Product JSON-LD if exists
  if (jsonLD) {
    const jsonLDScript = `\n  <script type="application/ld+json">\n  ${JSON.stringify(jsonLD, null, 2)}\n  </script>`;
    html = html.replace('</head>', `${jsonLDScript}\n</head>`);
  }

  return html;
}


// 1. A simple, self-contained HTTP static server with SPA fallback
function startServer(port, dir) {
  const server = http.createServer((req, res) => {
    const cleanUrl = req.url.split('?')[0];
    let filePath = path.join(dir, cleanUrl);
    
    // Check if the path points to a directory, load index.html if so
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    
    // Fallback to index.html at root (standard SPA fallback behavior)
    if (!fs.existsSync(filePath)) {
      filePath = path.join(dir, 'index.html');
    }

    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`Internal Server Error: ${err.code}`);
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(port, () => {
      console.log(`Prerendering helper server started at http://localhost:${port}`);
      resolve(server);
    });
  });
}

// 2. Pre-rendering execution flow
async function run() {
  if (process.env.VERCEL) {
    console.log('Vercel environment detected. Skipping prerendering build step.');
    process.exit(0);
  }

  if (!fs.existsSync(DIST_DIR)) {
    console.error('Error: "dist" folder not found. Make sure to run "vite build" first!');
    process.exit(1);
  }

  // Start temporary local HTTP server
  const server = await startServer(PORT, DIST_DIR);

  console.log('Launching headless browser...');
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    // Visit home page to fetch dynamic catalog structure from Firebase
    console.log('Navigating to homepage to retrieve catalog data...');
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });

    // Wait for posters list to be loaded into client state
    console.log('Waiting for product data hydration...');
    await page.waitForFunction(() => typeof window.posters !== 'undefined' && window.posters.length > 0, { timeout: 15000 });

    // Extract dynamic posters catalog
    const posters = await page.evaluate(() => window.posters);
    console.log(`Found ${posters.length} posters in database.`);

    const categories = Array.from(new Set(posters.map(p => p.category).filter(Boolean)));
    console.log(`Found categories: ${categories.join(', ')}`);

    // Define all static and dynamic paths to crawl/prerender
    const paths = [
      '/',
      '/shop',
      '/wishlist',
      '/checkout',
      '/login',
      '/account',
      '/faq'
    ];

    posters.forEach(p => {
      paths.push(`/product/${p.id}`);
    });

    categories.forEach(c => {
      paths.push(`/category/${encodeURIComponent(c)}`);
    });

    // Crawl each path and dump HTML payload
    for (const p of paths) {
      console.log(`Crawl and Render: ${p}`);
      const targetUrl = `http://localhost:${PORT}${p}`;
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });

      // Wait for database hydration on every page to ensure dynamic components render
      await page.waitForFunction(() => typeof window.posters !== 'undefined' && window.posters.length > 0, { timeout: 8000 }).catch(() => console.log(`Timeout waiting for data on ${p}`));

      // Selector load safeguards with shorter timeouts
      if (p === '/') {
        await page.waitForSelector('main', { state: 'attached', timeout: 3000 }).catch(() => {});
      } else if (p.startsWith('/product/')) {
        await page.waitForSelector('[aria-label="Close details"]', { state: 'attached', timeout: 3000 }).catch(() => {});
      } else if (p === '/shop' || p.startsWith('/category/')) {
        await page.waitForSelector('h2', { state: 'attached', timeout: 3000 }).catch(() => {});
      }

      // Read finalized page DOM
      let html = await page.content();

      // Inject page-specific meta tags and JSON-LD
      html = injectPageMetadata(html, p, posters);

      // Write output files structure
      let outputDir = DIST_DIR;
      let outputFilename = 'index.html';
      
      if (p !== '/') {
        // Decode path component to handle url-encoded categories (e.g. %20 space character)
        const decodedPath = decodeURIComponent(p);
        outputDir = path.join(DIST_DIR, decodedPath);
      }
      
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(path.join(outputDir, outputFilename), html, 'utf-8');
    }

    // 3. Generate sitemap.xml dynamically with indexable paths
    console.log('Generating dynamic sitemap.xml...');
    const sitemapUrls = paths.map(p => {
      let priority = '0.5';
      let changefreq = 'weekly';
      
      if (p === '/') {
        priority = '1.0';
        changefreq = 'daily';
      } else if (p === '/shop') {
        priority = '0.9';
        changefreq = 'daily';
      } else if (p.startsWith('/product/')) {
        priority = '0.8';
        changefreq = 'weekly';
      } else if (p.startsWith('/category/')) {
        priority = '0.7';
        changefreq = 'weekly';
      }
      
      // Keep sitemap links clean (no trailing slash, matching standard route formats)
      const loc = `https://thesinglestore.xyz${p === '/' ? '' : p}`;
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
    });

    const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.join('\n')}
</urlset>
`;

    // Save sitemap both in build output and repo source
    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapContent, 'utf-8');
    fs.writeFileSync(path.join(__dirname, 'public', 'sitemap.xml'), sitemapContent, 'utf-8');
    console.log('Sitemap successfully written to dist/sitemap.xml and public/sitemap.xml');

  } catch (error) {
    console.error('Prerendering failed with error:', error);
  } finally {
    await browser.close();
    server.close();
    console.log('Helper server shut down. Prerendering lifecycle complete.');
  }
}

run();
