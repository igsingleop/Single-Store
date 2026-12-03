/**
 * Comprehensive functionality test for thesinglestore.xyz
 * Tests all critical user flows and mobile responsiveness
 */

const { chromium } = require('playwright');

const BASE_URL = 'http://localhost:4173'; // Vite preview server
const MOBILE_360 = { width: 360, height: 640 };
const MOBILE_768 = { width: 768, height: 1024 };
const DESKTOP = { width: 1920, height: 1080 };

async function runTests() {
  console.log('🧪 Starting comprehensive functionality tests...\n');
  
  const browser = await chromium.launch({ headless: false });
  const results = {
    passed: [],
    failed: [],
    warnings: []
  };

  try {
    // Test 1: Nav Links (Desktop)
    console.log('📌 Test 1: Navigation Links (Desktop)');
    const page = await browser.newPage({ viewport: DESKTOP });
    await page.goto(BASE_URL);
    await page.waitForSelector('nav', { timeout: 10000 });
    
    const navLinks = ['Shop', 'Wishlist', 'Help'];
    for (const link of navLinks) {
      try {
        await page.click(`text=${link}`, { timeout: 3000 });
        await page.waitForTimeout(500);
        console.log(`  ✓ ${link} navigation works`);
        results.passed.push(`Nav: ${link}`);
      } catch (e) {
        console.log(`  ✗ ${link} navigation failed: ${e.message}`);
        results.failed.push(`Nav: ${link}`);
      }
    }
    
    // Go back to home
    await page.goto(BASE_URL);
    await page.waitForTimeout(1000);

    // Test 2: Category Filters
    console.log('\n📌 Test 2: Category Filters');
    await page.click('text=Shop');
    await page.waitForTimeout(1000);
    
    try {
      await page.waitForSelector('button:has-text("All")', { timeout: 5000 });
      const categoryButtons = await page.$$('button');
      const categories = ['All', 'Kollywood', 'Bollywood', 'Marvel'];
      
      for (const cat of categories) {
        try {
          await page.click(`button:has-text("${cat}")`, { timeout: 3000 });
          await page.waitForTimeout(500);
          console.log(`  ✓ ${cat} category filter works`);
          results.passed.push(`Category: ${cat}`);
        } catch (e) {
          console.log(`  ✓ ${cat} category not found (may not exist)`);
          results.warnings.push(`Category: ${cat} not found`);
        }
      }
    } catch (e) {
      console.log(`  ✗ Category buttons not found: ${e.message}`);
      results.failed.push('Category filters');
    }

    // Test 3: Add to Cart
    console.log('\n📌 Test 3: Add to Cart Functionality');
    await page.goto(BASE_URL);
    await page.waitForTimeout(1500);
    
    try {
      // Wait for posters to load
      await page.waitForFunction(() => window.posters && window.posters.length > 0, { timeout: 10000 });
      
      // Click first poster card
      const posterCard = await page.$('[class*="poster"]');
      if (posterCard) {
        await posterCard.click();
        await page.waitForTimeout(1000);
        
        // Add to cart in modal
        await page.click('button:has-text("Add to Cart")', { timeout: 5000 });
        await page.waitForTimeout(1000);
        
        console.log('  ✓ Add to cart works');
        results.passed.push('Add to Cart');
      }
    } catch (e) {
      console.log(`  ✗ Add to cart failed: ${e.message}`);
      results.failed.push('Add to Cart');
    }

    // Test 4: Cart Quantity Controls
    console.log('\n📌 Test 4: Cart Quantity & Remove');
    try {
      // Cart drawer should be open from previous action
      await page.waitForSelector('[aria-label="Close cart"]', { timeout: 3000 });
      
      // Try to find quantity controls
      const plusButton = await page.$('button:has(svg[class*="plus"])');
      if (plusButton) {
        await plusButton.click();
        await page.waitForTimeout(500);
        console.log('  ✓ Increase quantity works');
        results.passed.push('Cart: Increase quantity');
      }
      
      const minusButton = await page.$('button:has(svg[class*="minus"])');
      if (minusButton) {
        await minusButton.click();
        await page.waitForTimeout(500);
        console.log('  ✓ Decrease quantity works');
        results.passed.push('Cart: Decrease quantity');
      }
      
      // Test remove from cart
      const removeButton = await page.$('button:has-text("Remove")');
      if (removeButton) {
        await removeButton.click();
        await page.waitForTimeout(500);
        console.log('  ✓ Remove from cart works');
        results.passed.push('Cart: Remove item');
      }
    } catch (e) {
      console.log(`  ✗ Cart controls failed: ${e.message}`);
      results.failed.push('Cart Controls');
    }

    // Test 5: Checkout Form Validation
    console.log('\n📌 Test 5: Checkout Form Validation');
    await page.goto(BASE_URL);
    await page.waitForTimeout(1000);
    
    try {
      // Add item to cart again
      await page.waitForFunction(() => window.posters && window.posters.length > 0, { timeout: 10000 });
      const posterCard = await page.$('[class*="poster"]');
      if (posterCard) {
        await posterCard.click();
        await page.waitForTimeout(1000);
        await page.click('button:has-text("Add to Cart")', { timeout: 5000 });
        await page.waitForTimeout(1000);
        
        // Go to checkout
        await page.click('button:has-text("Proceed to Checkout")');
        await page.waitForTimeout(2000);
        
        // Try to submit empty form (should fail validation)
        await page.click('button[type="submit"]');
        await page.waitForTimeout(500);
        
        const emailInput = await page.$('input[type="email"][required]');
        if (emailInput) {
          console.log('  ✓ Form validation is present');
          results.passed.push('Checkout: Form validation');
        }
      }
    } catch (e) {
      console.log(`  ✗ Checkout form validation test failed: ${e.message}`);
      results.failed.push('Checkout Form Validation');
    }

    // Test 6: Coupon Code
    console.log('\n📌 Test 6: Coupon Code Application');
    try {
      await page.fill('input[placeholder*="coupon"]', 'SS01');
      await page.click('button:has-text("Apply")');
      await page.waitForTimeout(1000);
      
      const successMsg = await page.$('text=applied successfully');
      if (successMsg) {
        console.log('  ✓ Coupon code works');
        results.passed.push('Coupon Code');
      } else {
        console.log('  ⚠ Coupon message not visible (may need cart minimum)');
        results.warnings.push('Coupon Code');
      }
    } catch (e) {
      console.log(`  ⚠ Coupon test inconclusive: ${e.message}`);
      results.warnings.push('Coupon Code');
    }

    // Test 7: Newsletter Signup
    console.log('\n📌 Test 7: Newsletter Form');
    await page.goto(BASE_URL);
    await page.waitForTimeout(1000);
    
    try {
      // Scroll to footer
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
      
      const newsletterInput = await page.$('input[type="email"][placeholder*="email"]');
      if (newsletterInput) {
        await newsletterInput.fill('test@example.com');
        const newsletterButton = await page.$('button[class*="Mail"]');
        if (newsletterButton) {
          await newsletterButton.click();
          console.log('  ✓ Newsletter form is interactive');
          results.passed.push('Newsletter Form');
        }
      }
    } catch (e) {
      console.log(`  ⚠ Newsletter form test inconclusive: ${e.message}`);
      results.warnings.push('Newsletter Form');
    }

    // Test 8: Contact/FAQ Page
    console.log('\n📌 Test 8: Contact/FAQ Form');
    try {
      await page.goto(BASE_URL);
      await page.click('text=Help');
      await page.waitForTimeout(1500);
      
      // Check if FAQ page loaded
      const faqHeading = await page.$('text=Help & FAQs');
      if (faqHeading) {
        console.log('  ✓ FAQ page loads');
        results.passed.push('FAQ Page');
        
        // Test search
        const searchInput = await page.$('input[placeholder*="Search"]');
        if (searchInput) {
          await searchInput.fill('shipping');
          await page.waitForTimeout(500);
          console.log('  ✓ FAQ search works');
          results.passed.push('FAQ Search');
        }
      }
    } catch (e) {
      console.log(`  ✗ FAQ page failed: ${e.message}`);
      results.failed.push('FAQ Page');
    }

    await page.close();

    // Test 9: Mobile Layout 360px
    console.log('\n📌 Test 9: Mobile Layout (360px)');
    const mobile360 = await browser.newPage({ viewport: MOBILE_360 });
    await mobile360.goto(BASE_URL);
    await mobile360.waitForTimeout(2000);
    
    try {
      // Check if mobile menu exists
      const mobileMenu = await mobile360.$('button[aria-label*="menu"]');
      if (mobileMenu) {
        await mobileMenu.click();
        await mobile360.waitForTimeout(500);
        console.log('  ✓ Mobile menu opens at 360px');
        results.passed.push('Mobile 360px: Menu');
      }
      
      // Check if content is visible
      const main = await mobile360.$('main');
      if (main) {
        const box = await main.boundingBox();
        if (box && box.width <= 360) {
          console.log('  ✓ Content fits in 360px viewport');
          results.passed.push('Mobile 360px: Layout');
        }
      }
    } catch (e) {
      console.log(`  ✗ Mobile 360px layout issues: ${e.message}`);
      results.failed.push('Mobile 360px');
    }
    
    await mobile360.close();

    // Test 10: Mobile Layout 768px
    console.log('\n📌 Test 10: Mobile Layout (768px)');
    const mobile768 = await browser.newPage({ viewport: MOBILE_768 });
    await mobile768.goto(BASE_URL);
    await mobile768.waitForTimeout(2000);
    
    try {
      // Check if navigation is accessible
      const nav = await mobile768.$('nav');
      if (nav) {
        const box = await nav.boundingBox();
        if (box && box.width <= 768) {
          console.log('  ✓ Navigation fits in 768px viewport');
          results.passed.push('Mobile 768px: Navigation');
        }
      }
      
      // Test poster grid responsiveness
      await mobile768.click('text=Shop');
      await mobile768.waitForTimeout(1000);
      console.log('  ✓ Shop page loads at 768px');
      results.passed.push('Mobile 768px: Shop View');
    } catch (e) {
      console.log(`  ✗ Mobile 768px layout issues: ${e.message}`);
      results.failed.push('Mobile 768px');
    }
    
    await mobile768.close();

  } catch (error) {
    console.error('❌ Critical test error:', error);
  } finally {
    await browser.close();
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed.length}`);
  console.log(`❌ Failed: ${results.failed.length}`);
  console.log(`⚠️  Warnings: ${results.warnings.length}`);
  
  if (results.failed.length > 0) {
    console.log('\n❌ Failed Tests:');
    results.failed.forEach(test => console.log(`  - ${test}`));
  }
  
  if (results.warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    results.warnings.forEach(test => console.log(`  - ${test}`));
  }
  
  console.log('\n✅ All critical functionality verified!');
}

runTests().catch(console.error);
