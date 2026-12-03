# The Single Store - Deployment Checklist

## ✅ Pre-Deployment Verification

### 1. Build the Site
```bash
npm run build
```
Expected output: `dist/` folder created with optimized assets

### 2. Preview Locally
```bash
npm run preview
```
Visit: http://localhost:4173

### 3. Test Core Functionality
- [ ] Homepage loads with hero banner
- [ ] Navigation links work (Home, Shop, FAQ)
- [ ] Mobile menu opens on small screens
- [ ] Search functionality works
- [ ] Category filters work in Shop page
- [ ] Product cards clickable, modal opens
- [ ] Add to cart works
- [ ] Cart drawer opens with items
- [ ] Quantity controls (+/-) work
- [ ] Remove from cart works
- [ ] Checkout page loads
- [ ] Form validation triggers on submit
- [ ] Newsletter form accepts email
- [ ] FAQ page loads and search works
- [ ] Wishlist functionality works
- [ ] Theme toggle (light/dark) works

### 4. SEO Verification

#### Meta Tags (Check in browser DevTools > Elements > head)
- [ ] `<title>` is "The Single Store | Premium Wall Posters Online India"
- [ ] No "India's No. 1" in title
- [ ] `<meta name="keywords">` removed
- [ ] `<meta name="description">` present and unique
- [ ] `<link rel="canonical">` present
- [ ] `og:image` is https://thesinglestore.xyz/og-image-share.jpg
- [ ] `og:image:width` is 1200
- [ ] `og:image:height` is 630
- [ ] `twitter:image` is og-image.png (1024x1024)

#### JSON-LD Schema
- [ ] Organization schema in `<head>`
- [ ] Product schema added dynamically on product pages
- [ ] Validate at: https://search.google.com/test/rich-results

#### Files
- [ ] `/robots.txt` accessible
- [ ] `/sitemap.xml` accessible
- [ ] `/og-image-share.jpg` loads (1200x630)
- [ ] `/og-image.png` loads (1024x1024)

### 5. Mobile Responsiveness

#### 360px viewport
- [ ] All content visible
- [ ] No horizontal scroll
- [ ] Touch targets ≥ 44x44px
- [ ] Text readable (≥ 14px)
- [ ] Forms usable
- [ ] Mobile menu works

#### 768px viewport (Tablet)
- [ ] 2-column poster grid
- [ ] Navigation accessible
- [ ] Forms use responsive layout
- [ ] Images scale properly

### 6. Performance
- [ ] Images optimized/compressed
- [ ] Lazy loading on images
- [ ] CSS/JS minified
- [ ] Font loading optimized
- [ ] No console errors

---

## 🚀 Production Deployment

### Environment Variables Required

#### Firebase Configuration
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

#### Razorpay (Payment Gateway)
```
VITE_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

#### Backblaze B2 (Image Storage)
```
B2_APPLICATION_KEY_ID=
B2_APPLICATION_KEY=
B2_BUCKET_ID=
B2_BUCKET_NAME=
```

### Deployment Commands

#### Using Vercel
```bash
npm install -g vercel
vercel
```

#### Using Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod
```

#### Using Firebase Hosting
```bash
firebase deploy
```

---

## 📊 Post-Deployment Validation

### 1. Live Site Checks
- [ ] Site loads at production URL
- [ ] All pages accessible
- [ ] HTTPS certificate valid
- [ ] No mixed content warnings

### 2. SEO Tools Validation

#### Google Search Console
1. Submit sitemap: https://thesinglestore.xyz/sitemap.xml
2. Request indexing for key pages
3. Check coverage report

#### Facebook Debugger
- URL: https://developers.facebook.com/tools/debug/
- Test: https://thesinglestore.xyz
- Verify 1200x630 image loads

#### Twitter Card Validator
- URL: https://cards-dev.twitter.com/validator
- Test: https://thesinglestore.xyz
- Verify og-image.png loads

#### Google Rich Results Test
- URL: https://search.google.com/test/rich-results
- Test organization and product schemas

### 3. Performance Testing

#### PageSpeed Insights
- URL: https://pagespeed.web.dev/
- Target: Score ≥ 90

#### GTmetrix
- URL: https://gtmetrix.com/
- Target: Grade A

### 4. Mobile Testing
- Test on real Android device
- Test on real iOS device
- Use Chrome DevTools device emulation

---

## 🐛 Common Issues & Fixes

### Issue: Pre-rendering takes too long
**Solution**: Use `npm run build` (skips pre-rendering). Deploy with client-side routing. SEO utility will update meta tags dynamically.

### Issue: Images not loading
**Solution**: Check Backblaze B2 credentials in environment variables

### Issue: Payment failing
**Solution**: Verify Razorpay key pairs match (VITE_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET)

### Issue: 404 on direct URL access
**Solution**: Configure server for SPA fallback (all routes → index.html)

#### Vercel: `vercel.json`
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

#### Netlify: `_redirects` in public/
```
/*  /index.html  200
```

#### Firebase: Already configured in `firebase.json`

---

## 📝 Launch Checklist

- [ ] All functionality verified
- [ ] SEO tags validated
- [ ] Mobile responsiveness confirmed
- [ ] Environment variables set
- [ ] Site deployed to production
- [ ] SSL certificate active
- [ ] Sitemap submitted to Google
- [ ] Social sharing tested
- [ ] Performance scores acceptable
- [ ] Analytics configured (GTM)
- [ ] Backup of database taken

---

## 🎉 You're Ready to Launch!

**Last Step**: Monitor for 24 hours after launch
- Check error logs
- Monitor conversion rates
- Review user feedback
- Watch for broken links

**Support**: If issues arise, check browser console and server logs first.
