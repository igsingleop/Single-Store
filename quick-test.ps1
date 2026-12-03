# Quick validation script for The Single Store (PowerShell)

Write-Host "🧪 The Single Store - Quick Validation Script" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

# Check if dist folder exists
if (Test-Path "dist") {
    Write-Host "✅ Build output (dist/) exists" -ForegroundColor Green
} else {
    Write-Host "❌ Build output missing. Run: npm run build" -ForegroundColor Red
    exit 1
}

# Check critical files
Write-Host ""
Write-Host "📁 Checking critical files..." -ForegroundColor Yellow

$files = @(
    "dist\index.html",
    "public\robots.txt",
    "public\sitemap.xml",
    "public\og-image-share.jpg",
    "public\og-image.png"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "  ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $file missing" -ForegroundColor Red
    }
}

# Check index.html content
Write-Host ""
Write-Host "🔍 Validating index.html content..." -ForegroundColor Yellow

$indexContent = Get-Content "dist\index.html" -Raw

if ($indexContent -match "India's No\. 1") {
    Write-Host "  ❌ 'India's No. 1' found in title (should be removed)" -ForegroundColor Red
} else {
    Write-Host "  ✅ No unverifiable claims in title" -ForegroundColor Green
}

if ($indexContent -match 'meta name="keywords"') {
    Write-Host "  ❌ Meta keywords tag found (should be removed)" -ForegroundColor Red
} else {
    Write-Host "  ✅ Meta keywords tag removed" -ForegroundColor Green
}

if ($indexContent -match "og-image-share\.jpg") {
    Write-Host "  ✅ New OG image (1200x630) referenced" -ForegroundColor Green
} else {
    Write-Host "  ❌ New OG image not found" -ForegroundColor Red
}

if ($indexContent -match '@type.*Organization') {
    Write-Host "  ✅ Organization JSON-LD present" -ForegroundColor Green
} else {
    Write-Host "  ❌ Organization JSON-LD missing" -ForegroundColor Red
}

if ($indexContent -match "The Single Store") {
    Write-Host "  ✅ Brand name present" -ForegroundColor Green
} else {
    Write-Host "  ❌ Brand name missing" -ForegroundColor Red
}

# Check robots.txt
Write-Host ""
Write-Host "🤖 Checking robots.txt..." -ForegroundColor Yellow
$robotsContent = Get-Content "public\robots.txt" -Raw
if ($robotsContent -match "Sitemap: https://thesinglestore\.xyz/sitemap\.xml") {
    Write-Host "  ✅ Sitemap reference in robots.txt" -ForegroundColor Green
} else {
    Write-Host "  ❌ Sitemap not referenced in robots.txt" -ForegroundColor Red
}

# Check sitemap.xml
Write-Host ""
Write-Host "🗺️  Checking sitemap.xml..." -ForegroundColor Yellow
if (Test-Path "public\sitemap.xml") {
    $sitemapContent = Get-Content "public\sitemap.xml" -Raw
    $productCount = ([regex]::Matches($sitemapContent, "/product/")).Count
    $categoryCount = ([regex]::Matches($sitemapContent, "/category/")).Count
    Write-Host "  ✅ Sitemap exists" -ForegroundColor Green
    Write-Host "  📊 Products: $productCount" -ForegroundColor Cyan
    Write-Host "  📊 Categories: $categoryCount" -ForegroundColor Cyan
} else {
    Write-Host "  ❌ Sitemap missing" -ForegroundColor Red
}

# Check image exists
Write-Host ""
Write-Host "🖼️  Checking OG image..." -ForegroundColor Yellow
if (Test-Path "public\og-image-share.jpg") {
    $imageInfo = Get-Item "public\og-image-share.jpg"
    $sizeKB = [math]::Round($imageInfo.Length / 1KB, 2)
    Write-Host "  ✅ OG image exists ($sizeKB KB)" -ForegroundColor Green
    Write-Host "  ℹ️  Verify dimensions are 1200x630 manually" -ForegroundColor Cyan
} else {
    Write-Host "  ❌ OG image missing" -ForegroundColor Red
}

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "✨ Validation complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Run: npm run preview" -ForegroundColor White
Write-Host "2. Visit: http://localhost:4173" -ForegroundColor White
Write-Host "3. Test manually using DEPLOYMENT_CHECKLIST.md" -ForegroundColor White
Write-Host ""
