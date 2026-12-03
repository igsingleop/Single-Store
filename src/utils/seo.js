/**
 * SEO Utilities for dynamic meta tag updates
 */

export function updatePageMeta({ title, description, canonical, ogImage, jsonLD }) {
  // Update title
  if (title) {
    document.title = title;
  }

  // Update or create meta description
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription && description) {
    metaDescription.setAttribute('content', description);
  } else if (description) {
    const meta = document.createElement('meta');
    meta.name = 'description';
    meta.content = description;
    document.head.appendChild(meta);
  }

  // Update canonical
  const canonicalLink = document.querySelector('link[rel="canonical"]');
  if (canonicalLink && canonical) {
    canonicalLink.setAttribute('href', canonical);
  } else if (canonical) {
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = canonical;
    document.head.appendChild(link);
  }

  // Update OG tags
  const updateOGTag = (property, content) => {
    if (!content) return;
    let tag = document.querySelector(`meta[property="${property}"]`);
    if (tag) {
      tag.setAttribute('content', content);
    } else {
      tag = document.createElement('meta');
      tag.setAttribute('property', property);
      tag.setAttribute('content', content);
      document.head.appendChild(tag);
    }
  };

  updateOGTag('og:title', title);
  updateOGTag('og:description', description);
  updateOGTag('og:url', canonical);
  if (ogImage) {
    updateOGTag('og:image', ogImage);
  }

  // Update Twitter tags
  const updateTwitterTag = (property, content) => {
    if (!content) return;
    let tag = document.querySelector(`meta[property="${property}"]`);
    if (tag) {
      tag.setAttribute('content', content);
    }
  };

  updateTwitterTag('twitter:title', title);
  updateTwitterTag('twitter:description', description);

  // Add JSON-LD if provided
  if (jsonLD) {
    // Remove existing product schema if any
    const existing = document.querySelector('script[type="application/ld+json"][data-dynamic]');
    if (existing) {
      existing.remove();
    }

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-dynamic', 'true');
    script.textContent = JSON.stringify(jsonLD);
    document.head.appendChild(script);
  }
}

export function getPageMeta(view, posterId = null, category = null, posters = []) {
  let title = 'The Single Store | Premium Wall Posters Online India';
  let description = 'Shop premium custom wall posters, aesthetic collage kits, anime art, and exclusive Tamil wall posters at The Single Store. Premium room decor prints in India.';
  let canonical = 'https://thesinglestore.xyz';
  let ogImage = 'https://thesinglestore.xyz/og-image-share.jpg';
  let jsonLD = null;

  if (view === 'home') {
    canonical = 'https://thesinglestore.xyz';
  } else if (view === 'shop') {
    title = 'Shop Wall Posters | The Single Store';
    description = 'Browse our complete collection of premium wall posters including Tamil culture, anime, Bollywood, sports, and aesthetic designs. High-quality 300gsm prints.';
    canonical = 'https://thesinglestore.xyz/shop';
  } else if (view === 'wishlist') {
    title = 'My Wishlist | The Single Store';
    description = 'View and manage your favorite wall posters. Save your preferred designs and shop later.';
    canonical = 'https://thesinglestore.xyz/wishlist';
  } else if (view === 'checkout') {
    title = 'Checkout | The Single Store';
    description = 'Complete your order securely. Free shipping across India on all poster orders.';
    canonical = 'https://thesinglestore.xyz/checkout';
  } else if (view === 'faq') {
    title = 'Help & FAQ | The Single Store';
    description = 'Get answers to frequently asked questions about ordering, shipping, returns, and our premium wall posters.';
    canonical = 'https://thesinglestore.xyz/faq';
  } else if (view === 'account') {
    title = 'My Account | The Single Store';
    description = 'Manage your orders, track shipments, and view your purchase history at The Single Store.';
    canonical = 'https://thesinglestore.xyz/account';
  }

  // Product page
  if (posterId && posters.length > 0) {
    const poster = posters.find(p => String(p.id) === String(posterId));
    if (poster) {
      title = `${poster.title} | The Single Store`;
      description = poster.description || `Buy ${poster.title} premium wall poster online. High-quality 300gsm print, available in multiple sizes. ${poster.category ? `Category: ${poster.category}.` : ''} Free shipping across India.`;
      canonical = `https://thesinglestore.xyz/product/${posterId}`;
      
      if (poster.image) {
        ogImage = poster.image.startsWith('http') ? poster.image : `https://thesinglestore.xyz${poster.image}`;
      }

      // Product JSON-LD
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
  }

  // Category page
  if (category && category !== 'All') {
    title = `${category} Posters | The Single Store`;
    description = `Shop premium ${category} wall posters online. High-quality 300gsm prints with free shipping across India. Browse our curated collection of ${category} designs.`;
    canonical = `https://thesinglestore.xyz/category/${encodeURIComponent(category)}`;
  }

  return { title, description, canonical, ogImage, jsonLD };
}
