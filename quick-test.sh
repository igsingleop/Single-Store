#!/bin/bash
# Quick validation script for The Single Store

echo "🧪 The Single Store - Quick Validation Script"
echo "=============================================="
echo ""

# Check if dist folder exists
if [ -d "dist" ]; then
    echo "✅ Build output (dist/) exists"
else
    echo "❌ Build output missing. Run: npm run build"
    exit 1
fi

# Check critical files
echo ""
echo "📁 Checking critical files..."

files=(
    "dist/index.html"
    "public/robots.txt"
    "public/sitemap.xml"
    "public/og-image-share.jpg"
    "public/og-image.png"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file missing"
    fi
done

# Check index.html content
echo ""
echo "🔍 Validating index.html content..."

if grep -q "India's No. 1" dist/index.html; then
    echo "  ❌ 'India's No. 1' found in title (should be removed)"
else
    echo "  ✅ No unverifiable claims in title"
fi

if grep -q 'meta name="keywords"' dist/index.html; then
    echo "  ❌ Meta keywords tag found (should be removed)"
else
    echo "  ✅ Meta keywords tag removed"
fi

if grep -q "og-image-share.jpg" dist/index.html; then
    echo "  ✅ New OG image (1200x630) referenced"
else
    echo "  ❌ New OG image not found"
fi

if grep -q '"@type": "Organization"' dist/index.html; then
    echo "  ✅ Organization JSON-LD present"
else
    echo "  ❌ Organization JSON-LD missing"
fi

if grep -q "The Single Store" dist/index.html; then
    echo "  ✅ Brand name present"
else
    echo "  ❌ Brand name missing"
fi

# Check robots.txt
echo ""
echo "🤖 Checking robots.txt..."
if grep -q "Sitemap: https://thesinglestore.xyz/sitemap.xml" public/robots.txt; then
    echo "  ✅ Sitemap reference in robots.txt"
else
    echo "  ❌ Sitemap not referenced in robots.txt"
fi

# Check sitemap.xml
echo ""
echo "🗺️  Checking sitemap.xml..."
if [ -f "public/sitemap.xml" ]; then
    product_count=$(grep -c "/product/" public/sitemap.xml)
    category_count=$(grep -c "/category/" public/sitemap.xml)
    echo "  ✅ Sitemap exists"
    echo "  📊 Products: $product_count"
    echo "  📊 Categories: $category_count"
else
    echo "  ❌ Sitemap missing"
fi

# Check image dimensions
echo ""
echo "🖼️  Checking OG image..."
if command -v identify &> /dev/null; then
    if [ -f "public/og-image-share.jpg" ]; then
        dimensions=$(identify -format "%wx%h" public/og-image-share.jpg)
        if [ "$dimensions" = "1200x630" ]; then
            echo "  ✅ OG image dimensions correct (1200x630)"
        else
            echo "  ⚠️  OG image dimensions: $dimensions (expected 1200x630)"
        fi
    fi
else
    echo "  ⚠️  ImageMagick not installed (can't verify dimensions)"
fi

echo ""
echo "=============================================="
echo "✨ Validation complete!"
echo ""
echo "Next steps:"
echo "1. Run: npm run preview"
echo "2. Visit: http://localhost:4173"
echo "3. Test manually using DEPLOYMENT_CHECKLIST.md"
echo ""
