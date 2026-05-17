/* ============================================================
   S4S COATINGS — GALLERY.JS
   Gallery lightbox: click to open, prev/next, keyboard,
   touch swipe, captions, lazy loading
   ============================================================ */

'use strict';

/* ── State ── */
let images    = [];  /* Array of { src, alt, caption } */
let index     = 0;
let lightbox  = null;
let lbImg     = null;
let lbCap     = null;
let lbCount   = null;
let isOpen    = false;
let touchStartX = 0;

/* ── Init ── */
export function initGallery() {
  const items = document.querySelectorAll('.gal-item');
  if (!items.length) return;

  /* Collect image data */
  items.forEach((item, i) => {
    const img = item.querySelector('img');
    const cap = item.querySelector('.gal-cap');
    if (!img) return;

    images.push({
      src:     img.src,
      alt:     img.alt || `Gallery image ${i + 1}`,
      caption: cap?.textContent?.trim() || '',
    });

    /* Make item clickable */
    item.style.cursor = 'zoom-in';
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', `View: ${cap?.textContent || img.alt || 'image'}`);

    item.addEventListener('click', () => open(i));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(i);
      }
    });
  });

  _buildLightbox();
  _bindKeyboard();
}

/* ── Public API ── */

/**
 * Open lightbox at index n
 * @param {number} n
 */
export function open(n) {
  if (!lightbox || images.length === 0) return;
  index = _clamp(n, 0, images.length - 1);
  _render();
  lightbox.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  isOpen = true;
  /* Focus trap */
  setTimeout(() => lightbox.querySelector('#lb-close')?.focus(), 100);
}

/** Close lightbox */
export function close() {
  if (!lightbox) return;
  lightbox.style.display = 'none';
  document.body.style.overflow = '';
  isOpen = false;
}

/** Go to next image */
export function next() {
  index = (index + 1) % images.length;
  _render();
}

/** Go to previous image */
export function prev() {
  index = (index - 1 + images.length) % images.length;
  _render();
}

/* ── Private ── */

function _render() {
  if (!lbImg || !images[index]) return;

  /* Fade out */
  lbImg.style.opacity = '0';

  setTimeout(() => {
    lbImg.src = images[index].src;
    lbImg.alt = images[index].alt;
    if (lbCap) lbCap.textContent = images[index].caption;
    if (lbCount) lbCount.textContent = `${index + 1} / ${images.length}`;

    /* Fade in */
    lbImg.style.opacity = '1';
  }, 150);

  /* Update nav arrows visibility */
  const prevBtn = lightbox.querySelector('#lb-prev');
  const nextBtn = lightbox.querySelector('#lb-next');
  if (prevBtn) prevBtn.style.opacity = images.length > 1 ? '1' : '0';
  if (nextBtn) nextBtn.style.opacity = images.length > 1 ? '1' : '0';
}

function _buildLightbox() {
  lightbox = document.createElement('div');
  lightbox.id = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Image lightbox');
  lightbox.style.cssText = `
    display:none; position:fixed; inset:0; z-index:1100;
    background:rgba(0,0,0,0.94); align-items:center; justify-content:center;
    flex-direction:column;
  `;

  lightbox.innerHTML = `
    <!-- Close -->
    <button id="lb-close" aria-label="Close lightbox"
      style="position:absolute;top:16px;right:20px;color:white;font-size:34px;
             background:rgba(255,255,255,0.1);border:none;cursor:pointer;
             width:44px;height:44px;border-radius:50%;display:flex;
             align-items:center;justify-content:center;transition:background .2s;
             z-index:2;font-family:sans-serif;line-height:1;">
      &times;
    </button>

    <!-- Counter -->
    <div id="lb-count"
      style="position:absolute;top:20px;left:24px;color:rgba(255,255,255,0.6);
             font-size:13px;font-weight:500;font-family:'DM Sans',sans-serif;z-index:2;">
      1 / ${images.length}
    </div>

    <!-- Prev -->
    <button id="lb-prev" aria-label="Previous image"
      style="position:absolute;left:14px;top:50%;transform:translateY(-50%);
             color:white;font-size:28px;background:rgba(255,255,255,0.12);
             border:none;cursor:pointer;width:48px;height:48px;border-radius:50%;
             display:flex;align-items:center;justify-content:center;
             transition:background .2s;z-index:2;">
      &#10094;
    </button>

    <!-- Image -->
    <img id="lb-img"
      style="max-width:92vw;max-height:82vh;object-fit:contain;border-radius:4px;
             transition:opacity .15s ease;pointer-events:none;user-select:none;"
      src="" alt="Gallery"/>

    <!-- Next -->
    <button id="lb-next" aria-label="Next image"
      style="position:absolute;right:14px;top:50%;transform:translateY(-50%);
             color:white;font-size:28px;background:rgba(255,255,255,0.12);
             border:none;cursor:pointer;width:48px;height:48px;border-radius:50%;
             display:flex;align-items:center;justify-content:center;
             transition:background .2s;z-index:2;">
      &#10095;
    </button>

    <!-- Caption -->
    <div id="lb-cap"
      style="position:absolute;bottom:20px;left:0;right:0;text-align:center;
             color:rgba(255,255,255,0.75);font-size:14px;font-weight:500;
             font-family:'DM Sans',sans-serif;padding:0 60px;z-index:2;">
    </div>

    <!-- Dot indicators -->
    <div id="lb-dots"
      style="position:absolute;bottom:52px;left:0;right:0;display:flex;
             justify-content:center;gap:6px;z-index:2;">
      ${images.map((_, i) =>
        `<div class="lb-dot" data-i="${i}"
          style="width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,${i === 0 ? '0.9' : '0.35'});
                 cursor:pointer;transition:background .2s;"></div>`
      ).join('')}
    </div>
  `;

  document.body.appendChild(lightbox);

  lbImg   = lightbox.querySelector('#lb-img');
  lbCap   = lightbox.querySelector('#lb-cap');
  lbCount = lightbox.querySelector('#lb-count');

  /* Button events */
  lightbox.querySelector('#lb-close').addEventListener('click', close);
  lightbox.querySelector('#lb-prev').addEventListener('click', e => { e.stopPropagation(); prev(); _updateDots(); });
  lightbox.querySelector('#lb-next').addEventListener('click', e => { e.stopPropagation(); next(); _updateDots(); });

  /* Dot clicks */
  lightbox.querySelectorAll('.lb-dot').forEach(dot => {
    dot.addEventListener('click', e => {
      e.stopPropagation();
      index = parseInt(dot.dataset.i);
      _render();
      _updateDots();
    });
  });

  /* Click backdrop to close */
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) close();
  });

  /* Touch swipe inside lightbox */
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener('touchend', e => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 50) {
      dx > 0 ? next() : prev();
      _updateDots();
    }
  }, { passive: true });

  /* Hover effect on buttons */
  ['#lb-close','#lb-prev','#lb-next'].forEach(sel => {
    const btn = lightbox.querySelector(sel);
    if (!btn) return;
    btn.addEventListener('mouseenter', () => btn.style.background = 'rgba(255,255,255,0.25)');
    btn.addEventListener('mouseleave', () => btn.style.background = 'rgba(255,255,255,0.12)');
  });
}

function _bindKeyboard() {
  document.addEventListener('keydown', e => {
    if (!isOpen) return;
    switch (e.key) {
      case 'Escape':     close(); break;
      case 'ArrowLeft':  prev(); _updateDots(); break;
      case 'ArrowRight': next(); _updateDots(); break;
    }
  });
}

function _updateDots() {
  const dotEls = lightbox?.querySelectorAll('.lb-dot');
  dotEls?.forEach((d, i) => {
    d.style.background = i === index
      ? 'rgba(255,255,255,0.9)'
      : 'rgba(255,255,255,0.35)';
  });
}

function _clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}
