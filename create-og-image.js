/**
 * Script to create a 1200x630 OG image for social media sharing
 * This creates an HTML canvas-based image showing actual poster designs
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1200px;
      height: 630px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      overflow: hidden;
    }
    .container {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px;
      position: relative;
    }
    .posters-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 40px;
      opacity: 0.9;
    }
    .poster-card {
      width: 180px;
      height: 240px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
      color: #333;
      text-align: center;
      padding: 20px;
      position: relative;
      overflow: hidden;
    }
    .poster-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      opacity: 0.1;
    }
    .poster-1::before { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    .poster-2::before { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
    .poster-3::before { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
    .poster-4::before { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
    .poster-text {
      position: relative;
      z-index: 1;
      font-size: 16px;
      line-height: 1.4;
    }
    .brand {
      text-align: center;
      color: white;
    }
    .brand-name {
      font-size: 72px;
      font-weight: 900;
      margin-bottom: 10px;
      text-shadow: 0 4px 20px rgba(0,0,0,0.3);
      letter-spacing: -1px;
    }
    .brand-tagline {
      font-size: 32px;
      font-weight: 400;
      opacity: 0.95;
      text-shadow: 0 2px 10px rgba(0,0,0,0.2);
    }
    .decorative {
      position: absolute;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      opacity: 0.1;
      background: white;
    }
    .dec-1 { top: -200px; left: -200px; }
    .dec-2 { bottom: -200px; right: -200px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="decorative dec-1"></div>
    <div class="decorative dec-2"></div>
    <div class="posters-grid">
      <div class="poster-card poster-1">
        <div class="poster-text">Tamil<br>Culture</div>
      </div>
      <div class="poster-card poster-2">
        <div class="poster-text">Aesthetic<br>Designs</div>
      </div>
      <div class="poster-card poster-3">
        <div class="poster-text">Anime<br>Art</div>
      </div>
      <div class="poster-card poster-4">
        <div class="poster-text">Sports &<br>Gaming</div>
      </div>
    </div>
    <div class="brand">
      <div class="brand-name">The Single Store</div>
      <div class="brand-tagline">Premium & Affordable Wall Posters</div>
    </div>
  </div>
</body>
</html>
`;

async function createOGImage() {
  console.log('Launching browser to create OG image...');
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 }
  });

  await page.setContent(htmlContent);
  
  const screenshot = await page.screenshot({
    type: 'jpeg',
    quality: 90
  });

  const outputPath = path.join(__dirname, 'public', 'og-image-share.jpg');
  fs.writeFileSync(outputPath, screenshot);
  
  console.log(`✓ OG image created at: ${outputPath}`);
  console.log(`  Size: 1200x630px`);
  console.log(`  Format: JPEG`);

  await browser.close();
}

createOGImage().catch(console.error);
