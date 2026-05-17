#!/usr/bin/env bash
# ============================================================
#  S4S COATINGS — BUILD SCRIPT
#  Concatenates & minifies CSS/JS, copies assets to dist/
#  Usage: chmod +x build.sh && ./build.sh
# ============================================================

set -euo pipefail

# ── Config ──
PROJECT="S4S Coatings Website"
VERSION="1.0.0"
SRC_DIR="."
DIST_DIR="dist"
ASSETS_DIR="assets"

# ── Colors for output ──
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║  ${PROJECT} v${VERSION}  ║${NC}"
echo -e "${CYAN}║  Build Script                            ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════╝${NC}"
echo ""

# ── Step 1: Clean dist ──
echo -e "${YELLOW}[1/7]${NC} Cleaning dist directory..."
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/assets/css"
mkdir -p "$DIST_DIR/assets/js"
mkdir -p "$DIST_DIR/assets/images"
mkdir -p "$DIST_DIR/assets/icons"
echo -e "      ${GREEN}✓${NC} dist/ cleaned and scaffolded"

# ── Step 2: Run tests ──
echo -e "${YELLOW}[2/7]${NC} Running automated tests..."
if command -v node &> /dev/null; then
    if node assets/tests/robot_tests.js 2>&1 | tail -3 | grep -q "All tests passed"; then
        echo -e "      ${GREEN}✓${NC} All tests passed"
    else
        echo -e "      ${RED}✗${NC} Tests failed — aborting build"
        node assets/tests/robot_tests.js
        exit 1
    fi
else
    echo -e "      ${YELLOW}⚠${NC}  Node.js not found — skipping tests"
fi

# ── Step 3: Concatenate & minify CSS ──
echo -e "${YELLOW}[3/7]${NC} Building CSS bundle..."

CSS_ORDER=(
    "assets/css/variables.css"
    "assets/css/base.css"
    "assets/css/animations.css"
    "assets/css/components.css"
    "assets/css/responsive.css"
)

BUNDLE_CSS="$DIST_DIR/assets/css/bundle.css"
RAW_CSS="$DIST_DIR/assets/css/bundle.raw.css"

# Concatenate
cat "${CSS_ORDER[@]}" > "$RAW_CSS"

# Simple minification (remove comments and excess whitespace)
if command -v node &> /dev/null; then
    node -e "
const fs = require('fs');
let css = fs.readFileSync('$RAW_CSS', 'utf8');
// Remove block comments
css = css.replace(/\/\*[\s\S]*?\*\//g, '');
// Remove line comments
css = css.replace(/\/\/[^\n]*/g, '');
// Remove excess whitespace
css = css.replace(/\s+/g, ' ');
// Remove spaces around special chars
css = css.replace(/\s*([{}:;,>~+])\s*/g, '\$1');
// Remove trailing semicolons before }
css = css.replace(/;}/g, '}');
css = css.trim();
fs.writeFileSync('$BUNDLE_CSS', css);
console.log('CSS minified: ' + Math.round(fs.statSync('$RAW_CSS').size/1024) + 'KB → ' + Math.round(fs.statSync('$BUNDLE_CSS').size/1024) + 'KB');
"
else
    # Fallback: just copy concatenated
    cp "$RAW_CSS" "$BUNDLE_CSS"
fi

rm -f "$RAW_CSS"
echo -e "      ${GREEN}✓${NC} CSS bundle created: dist/assets/css/bundle.css"

# Copy main.css with updated import for dist
cat > "$DIST_DIR/assets/css/main.css" << 'MAINCSS'
/* S4S Coatings — Production CSS */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
@import './bundle.css';
MAINCSS

# ── Step 4: Concatenate & minify JS ──
echo -e "${YELLOW}[4/7]${NC} Building JS bundle..."

JS_BUNDLE="$DIST_DIR/assets/js/main.js"
JS_RAW="$DIST_DIR/assets/js/main.raw.js"

cp "assets/js/main.js" "$JS_RAW"

if command -v node &> /dev/null; then
    node -e "
const fs = require('fs');
let js = fs.readFileSync('$JS_RAW', 'utf8');
// Remove block comments (preserve copyright)
js = js.replace(/\/\*(?!\!)([\s\S]*?)\*\//g, '');
// Remove line comments
js = js.replace(/\/\/[^\n]*/g, '');
// Remove excess newlines and leading whitespace
js = js.replace(/\n\s*\n/g, '\n').trim();
fs.writeFileSync('$JS_BUNDLE', js);
const orig = fs.statSync('$JS_RAW').size;
const mini = fs.statSync('$JS_BUNDLE').size;
console.log('JS minified: ' + Math.round(orig/1024) + 'KB → ' + Math.round(mini/1024) + 'KB');
"
else
    cp "$JS_RAW" "$JS_BUNDLE"
fi

rm -f "$JS_RAW"
echo -e "      ${GREEN}✓${NC} JS bundle created: dist/assets/js/main.js"

# ── Step 5: Copy and update index.html ──
echo -e "${YELLOW}[5/7]${NC} Processing index.html..."

if [ -f "index.html" ]; then
    # Copy and update asset paths for production
    sed \
        -e 's|assets/css/main.css|assets/css/main.css|g' \
        -e 's|assets/js/main.js|assets/js/main.js|g' \
        "index.html" > "$DIST_DIR/index.html"
    echo -e "      ${GREEN}✓${NC} index.html processed"
else
    echo -e "      ${YELLOW}⚠${NC}  index.html not found in root — skipping"
fi

# ── Step 6: Copy static assets ──
echo -e "${YELLOW}[6/7]${NC} Copying static assets..."

# Icons
if [ -d "assets/icons" ]; then
    cp -r assets/icons/. "$DIST_DIR/assets/icons/"
    ICON_COUNT=$(ls "$DIST_DIR/assets/icons/" | wc -l)
    echo -e "      ${GREEN}✓${NC} $ICON_COUNT icons copied"
fi

# Images
if [ -d "assets/images" ]; then
    cp -r assets/images/. "$DIST_DIR/assets/images/"
    IMG_COUNT=$(ls "$DIST_DIR/assets/images/" | wc -l)
    echo -e "      ${GREEN}✓${NC} $IMG_COUNT images copied"
fi

# Manifest & README
cp manifest.json "$DIST_DIR/manifest.json"
cp README.md     "$DIST_DIR/README.md" 2>/dev/null || true
echo -e "      ${GREEN}✓${NC} manifest.json copied"

# ── Step 7: Report ──
echo -e "${YELLOW}[7/7]${NC} Build summary..."
echo ""

DIST_SIZE=$(du -sh "$DIST_DIR" 2>/dev/null | cut -f1)
HTML_SIZE=$(wc -c < "$DIST_DIR/index.html" 2>/dev/null || echo "N/A")
CSS_SIZE=$(wc -c < "$DIST_DIR/assets/css/bundle.css" 2>/dev/null || echo "N/A")
JS_SIZE=$(wc -c < "$DIST_DIR/assets/js/main.js" 2>/dev/null || echo "N/A")

echo -e "${CYAN}  ┌─────────────────────────────────────┐${NC}"
echo -e "${CYAN}  │  Build Output: dist/                │${NC}"
echo -e "${CYAN}  ├─────────────────────────────────────┤${NC}"
printf "${CYAN}  │${NC}  %-20s %10s    ${CYAN}│${NC}\n" "Total size:" "${DIST_SIZE}"
printf "${CYAN}  │${NC}  %-20s %10s    ${CYAN}│${NC}\n" "index.html:" "${HTML_SIZE} bytes"
printf "${CYAN}  │${NC}  %-20s %10s    ${CYAN}│${NC}\n" "bundle.css:" "${CSS_SIZE} bytes"
printf "${CYAN}  │${NC}  %-20s %10s    ${CYAN}│${NC}\n" "main.js:" "${JS_SIZE} bytes"
echo -e "${CYAN}  └─────────────────────────────────────┘${NC}"

echo ""
echo -e "${GREEN}  ✅ Build complete!${NC} Output → ${CYAN}dist/${NC}"
echo ""
echo -e "  Deploy the ${CYAN}dist/${NC} folder to your web server."
echo ""
