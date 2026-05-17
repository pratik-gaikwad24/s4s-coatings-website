/* ============================================================
   S4S COATINGS — UTILS.JS
   Shared utility functions used across all JS modules
   ============================================================ */

'use strict';

/* ── DOM Helpers ── */

/**
 * Shorthand querySelector
 * @param {string} selector
 * @param {Element} [ctx=document]
 * @returns {Element|null}
 */
export function $(selector, ctx = document) {
  return ctx.querySelector(selector);
}

/**
 * Shorthand querySelectorAll → Array
 * @param {string} selector
 * @param {Element} [ctx=document]
 * @returns {Element[]}
 */
export function $$(selector, ctx = document) {
  return Array.from(ctx.querySelectorAll(selector));
}

/**
 * Create an element with optional attributes & children
 * @param {string} tag
 * @param {Object} [attrs={}]
 * @param {string|Element|Array} [children]
 * @returns {Element}
 */
export function createElement(tag, attrs = {}, children = null) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'style' && typeof v === 'object') {
      Object.assign(el.style, v);
    } else if (k === 'class') {
      el.className = v;
    } else {
      el.setAttribute(k, v);
    }
  });
  if (children) {
    if (Array.isArray(children)) {
      children.forEach(c => el.append(c));
    } else {
      el.append(children);
    }
  }
  return el;
}

/* ── Event Helpers ── */

/**
 * Add event listener with optional once flag
 * @param {Element|Window|Document} el
 * @param {string} event
 * @param {Function} handler
 * @param {Object} [opts={}]
 */
export function on(el, event, handler, opts = {}) {
  if (!el) return;
  el.addEventListener(event, handler, { passive: true, ...opts });
}

/**
 * Debounce a function
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Throttle a function
 * @param {Function} fn
 * @param {number} limit
 * @returns {Function}
 */
export function throttle(fn, limit = 100) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/* ── Animation / Timing ── */

/**
 * Wait for n milliseconds (Promise)
 * @param {number} ms
 * @returns {Promise<void>}
 */
export function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Run fn on next animation frame
 * @param {Function} fn
 */
export function raf(fn) {
  requestAnimationFrame(fn);
}

/* ── Scroll Helpers ── */

/**
 * Smooth scroll to an element, offset by nav height
 * @param {Element|string} target - Element or CSS selector
 * @param {number} [extraOffset=12]
 */
export function scrollTo(target, extraOffset = 12) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const navH = document.querySelector('nav')?.offsetHeight || 76;
  const top = el.getBoundingClientRect().top + window.scrollY - navH - extraOffset;
  window.scrollTo({ top, behavior: 'smooth' });
}

/**
 * Get current scroll percentage (0–100)
 * @returns {number}
 */
export function scrollPercent() {
  const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
  return Math.round((scrollTop / (scrollHeight - clientHeight)) * 100);
}

/* ── String Helpers ── */

/**
 * Truncate text to n chars with ellipsis
 * @param {string} str
 * @param {number} n
 * @returns {string}
 */
export function truncate(str, n = 100) {
  return str.length > n ? str.slice(0, n).trimEnd() + '…' : str;
}

/**
 * Slugify a string (for IDs, anchors)
 * @param {string} str
 * @returns {string}
 */
export function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* ── Validation ── */

/**
 * Validate an Indian mobile number (10 digits starting with 6-9)
 * @param {string} num
 * @returns {boolean}
 */
export function isValidMobile(num) {
  const clean = num.replace(/[\s+\-()]/g, '');
  return /^[6-9]\d{9}$/.test(clean);
}

/**
 * Validate an email address
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ── Storage Helpers ── */

/**
 * Safe localStorage get (returns null on error)
 * @param {string} key
 * @returns {any}
 */
export function storageGet(key) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}

/**
 * Safe localStorage set
 * @param {string} key
 * @param {any} value
 */
export function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exceeded — silently fail */
  }
}

/* ── Analytics stub ── */

/**
 * Fire an analytics event (stubbed — connect to GA4 / GTM)
 * @param {string} eventName
 * @param {Object} [params={}]
 */
export function track(eventName, params = {}) {
  if (typeof gtag !== 'undefined') {
    gtag('event', eventName, params);
  }
  /* Dev log — comment out in production */
  /* console.log('[track]', eventName, params); */
}

/* ── Device Detection ── */

/** @returns {boolean} */
export const isMobile = () => window.innerWidth <= 640;

/** @returns {boolean} */
export const isTablet = () => window.innerWidth > 640 && window.innerWidth <= 1024;

/** @returns {boolean} */
export const isDesktop = () => window.innerWidth > 1024;

/** @returns {boolean} */
export const isTouchDevice = () =>
  'ontouchstart' in window || navigator.maxTouchPoints > 0;

/* ── CSS Class Helpers ── */

/**
 * Toggle a class on/off after a delay
 * @param {Element} el
 * @param {string} cls
 * @param {number} [delay=0]
 */
export function addClassTemp(el, cls, delay = 2000) {
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), delay);
}

/* ── Number Helpers ── */

/**
 * Clamp a number between min and max
 * @param {number} val
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

/**
 * Map a value from one range to another
 * @param {number} val
 * @param {number} inMin
 * @param {number} inMax
 * @param {number} outMin
 * @param {number} outMax
 * @returns {number}
 */
export function mapRange(val, inMin, inMax, outMin, outMax) {
  return outMin + ((val - inMin) / (inMax - inMin)) * (outMax - outMin);
}
