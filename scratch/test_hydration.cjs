const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  console.log('Navigating to http://localhost:5173/...');
  const start = Date.now();
  await page.goto('http://localhost:5173/');
  
  try {
    // Wait for posters to be loaded on window
    await page.waitForFunction(() => typeof window.posters !== 'undefined' && window.posters.length > 0, { timeout: 15000 });
    const postersTime = Date.now() - start;
    console.log(`[SUCCESS] Posters loaded in: ${postersTime}ms`);
  } catch (err) {
    console.error('[ERROR] Timeout waiting for posters:', err.message);
  }
  
  await browser.close();
})();
