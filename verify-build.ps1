# The Single Store - Build Verification Script

Write-Host "The Single Store - Build Verification" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check dist folder
if (Test-Path "dist") {
    Write-Host "[OK] Build output exists" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Build output missing" -ForegroundColor Red
    exit 1
}

# Check files
Write-Host ""
Write-Host "Checking files..." -ForegroundColor Yellow

$files = @("dist\index.html", "public\robots.txt", "public\sitemap.xml", "public\og-image-share.jpg")
foreach ($f in $files) {
    if (Test-Path $f) {
        Write-Host "[OK] $f" -ForegroundColor Green
    } else {
        Write-Host "[MISS] $f" -ForegroundColor Red
    }
}

# Check index.html
Write-Host ""
Write-Host "Validating content..." -ForegroundColor Yellow
$content = Get-Content "dist\index.html" -Raw

$checks = @{
    "No India's No. 1" = -not ($content -match "India's No\. 1")
    "No meta keywords" = -not ($content -match 'name="keywords"')
    "New OG image" = $content -match "og-image-share"
    "Organization schema" = $content -match "Organization"
    "Brand name" = $content -match "The Single Store"
}

foreach ($check in $checks.GetEnumerator()) {
    if ($check.Value) {
        Write-Host "[OK] $($check.Key)" -ForegroundColor Green
    } else {
        Write-Host "[FAIL] $($check.Key)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Verification complete!" -ForegroundColor Cyan
