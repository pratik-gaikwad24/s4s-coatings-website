# S4S Coatings — Official Website

> **Shaping the future of construction chemicals**

[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](LICENSE)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PWA Ready](https://img.shields.io/badge/PWA-Ready-5A0FC8)

---

## About

Official website for **S4S Coatings**, one of India's leading construction chemical companies.  
Specialising in Epoxy, PU, EPU, ESD flooring, wall coatings, waterproofing, and anti-corrosive systems.

**Director:** Mr. Rahul Parse  
**Contact:** +91 9921103277 | s4scoatings@yahoo.com  
**Website:** [www.S4scoatings.com](http://www.S4scoatings.com)  
**Address:** Saptshrungi Niwas, Near Thergoan, Padwal Nagar, Pimpri-Chinchwad, Maharashtra 411033  
**GST:** 27EFZPP5788E1ZC

---

## Features

- ✅ Fully responsive — mobile, tablet, desktop
- ✅ PWA-ready with `manifest.json`
- ✅ Auto-rotating hero image slider with touch/swipe support
- ✅ Floating WhatsApp & Call buttons (right side)
- ✅ Scroll-reveal animations (IntersectionObserver)
- ✅ Gallery with lightbox viewer
- ✅ Contact form with client-side validation
- ✅ Mobile hamburger menu
- ✅ Back-to-top button
- ✅ SEO meta tags & Open Graph
- ✅ No external JS dependencies — vanilla JS only

---

## Project Structure

```
s4s_coatings/
├── index.html                  ← Main HTML entry point
├── manifest.json               ← PWA manifest
├── build.sh                    ← Build & minification script
├── README.md                   ← This file
└── assets/
    ├── css/
    │   ├── variables.css       ← CSS custom properties / design tokens
    │   ├── base.css            ← Reset + global base styles
    │   ├── animations.css      ← Keyframes + scroll-reveal classes
    │   ├── components.css      ← All UI components (nav, cards, buttons…)
    │   ├── responsive.css      ← Media queries (1200 → 480px)
    │   └── main.css            ← Entry point — imports all other CSS
    ├── js/
    │   └── main.js             ← All JavaScript (slider, menu, forms…)
    ├── images/
    │   ├── logo.webp
    │   ├── logo-optimized.webp
    │   ├── logo2.webp
    │   ├── logo2-optimized.webp
    │   ├── unnamed.webp
    │   └── unnamed1.webp
    ├── icons/
    │   ├── favicon.ico
    │   ├── icon-192x192-0.png  ← PWA icon (orange bg)
    │   ├── icon-192x192-1.png  ← PWA icon (navy bg, maskable)
    │   ├── icon-192x192-2.png  ← PWA icon (white bg)
    │   ├── icon-192x192-3.png  ← PWA icon (red bg)
    │   ├── icon-192x192-4.png  ← PWA icon (green bg)
    │   ├── icon-192x192-5.png  ← PWA icon (blue bg)
    │   ├── icon-512x512-0.png  ← Large PWA icon
    │   ├── icon-512x512-1.png  ← Large maskable
    │   ├── icon-512x512-2.png
    │   ├── icon-512x512-3.png
    │   ├── icon-512x512-4.png
    │   └── icon-512x512-5.png
    └── tests/
        └── robot_tests.js      ← Automated test suite (Node.js)
```

---

## Installation

### Option 1 — Direct Open (no build needed)

```bash
# Just open index.html in your browser
open index.html
# or
start index.html   # Windows
```

### Option 2 — Local Development Server

```bash
# Using Python
python3 -m http.server 8080
# Visit: http://localhost:8080

# Using Node.js (npx)
npx serve .
# Visit: http://localhost:3000

# Using VS Code Live Server extension
# Right-click index.html → Open with Live Server
```

### Option 3 — Build & Minify

```bash
chmod +x build.sh
./build.sh
```

---

## Running Tests

```bash
# Install Node.js if not already installed
node --version

# Run the automated test suite
node assets/tests/robot_tests.js
```

Expected output:
```
📋 Suite 1: Company Data
  ✅ PASS: Company name is S4S Coatings
  ✅ PASS: Phone number format is valid
  ...

🎉 All tests passed!
```

---

## Customisation

### Brand Colors
Edit `assets/css/variables.css`:
```css
:root {
  --orange: #E87722;   /* Primary brand color */
  --navy:   #1B2A4A;   /* Secondary / dark */
}
```

### WhatsApp Number
In `index.html`, update:
```html
<a href="https://wa.me/919921103277" ...>
```
Replace `919921103277` with `91` + your 10-digit mobile number.

### Phone Number
```html
<a href="tel:+919921103277" ...>
```

### Hero Images
Replace the `background-image` URLs on `.hero-slide` elements in `index.html` with your actual image paths:
```html
<div class="hero-slide active" style="background-image:url('assets/images/your-photo.jpg')"></div>
```

### Adding New Services
In the `#services` section of `index.html`, copy an existing `.svc-card` block and update the content.

---

## Browser Support

| Browser        | Version | Status |
|----------------|---------|--------|
| Chrome         | 90+     | ✅ Full |
| Firefox        | 88+     | ✅ Full |
| Safari         | 14+     | ✅ Full |
| Edge           | 90+     | ✅ Full |
| Samsung Browser| 14+     | ✅ Full |
| IE 11          | —       | ❌ Not supported |

---

## Performance

- No external JS framework dependencies
- CSS custom properties for theming
- Images lazy-loaded via browser defaults
- IntersectionObserver for scroll animations (GPU-friendly)
- `backdrop-filter` for frosted glass nav

---

## Deployment

### Shared Hosting (cPanel / FTP)
Upload all files maintaining the folder structure to `public_html/`.

### Netlify (Drag & Drop)
Drag the entire `s4s_coatings/` folder to [netlify.com/drop](https://app.netlify.com/drop).

### GitHub Pages
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USER/s4s-coatings.git
git push -u origin main
# Enable Pages in repo Settings → Pages → Deploy from branch: main
```

---

## License

MIT © 2025 S4S Coatings. All rights reserved.
