/* ============================================================
   S4S COATINGS — SLIDER.JS
   Hero image slider with auto-play, touch swipe,
   keyboard navigation, and pause-on-hover
   ============================================================ */

'use strict';

/* ── Config ── */
const CONFIG = {
  autoplayDelay: 5500,     /* ms between slides */
  transitionDuration: 1200,/* ms — must match CSS transition */
  pauseOnHover: true,
  enableKeyboard: true,
  enableTouch: true,
  enableDots: true,
};

/* ── State ── */
let slides       = [];
let dots         = [];
let current      = 0;
let timer        = null;
let isAnimating  = false;
let isPaused     = false;
let touchStartX  = 0;
let touchStartY  = 0;

/* ── Init ── */
export function initSlider() {
  slides = Array.from(document.querySelectorAll('.hero-slide'));
  dots   = Array.from(document.querySelectorAll('.dot'));

  if (slides.length === 0) return;

  /* Make sure first slide is active */
  slides[0].classList.add('active');
  dots[0]?.classList.add('active');

  /* Expose goSlide globally for inline onclick="goSlide(n)" in HTML */
  window.goSlide = goToSlide;

  _bindDots();
  _bindTouch();
  _bindKeyboard();
  _bindHover();
  _startAutoplay();
}

/* ── Navigation ── */

/**
 * Go to a specific slide index
 * @param {number} n
 */
export function goToSlide(n) {
  if (isAnimating) return;
  if (slides.length <= 1) return;

  const next = ((n % slides.length) + slides.length) % slides.length;
  if (next === current) return;

  isAnimating = true;

  /* Update slides */
  slides[current].classList.remove('active');
  dots[current]?.classList.remove('active');
  dots[current]?.setAttribute('aria-selected', 'false');

  current = next;

  slides[current].classList.add('active');
  dots[current]?.classList.add('active');
  dots[current]?.setAttribute('aria-selected', 'true');

  /* Reset animation lock after transition */
  setTimeout(() => { isAnimating = false; }, CONFIG.transitionDuration);

  /* Reset autoplay timer */
  _resetAutoplay();
}

/** Go to next slide */
export function nextSlide() {
  goToSlide(current + 1);
}

/** Go to previous slide */
export function prevSlide() {
  goToSlide(current - 1);
}

/** Get current slide index */
export function getCurrentSlide() {
  return current;
}

/** Pause autoplay */
export function pauseSlider() {
  isPaused = true;
  clearInterval(timer);
}

/** Resume autoplay */
export function resumeSlider() {
  isPaused = false;
  _startAutoplay();
}

/* ── Private ── */

function _startAutoplay() {
  clearInterval(timer);
  if (slides.length <= 1) return;
  timer = setInterval(nextSlide, CONFIG.autoplayDelay);
}

function _resetAutoplay() {
  if (isPaused) return;
  clearInterval(timer);
  timer = setInterval(nextSlide, CONFIG.autoplayDelay);
}

function _bindDots() {
  if (!CONFIG.enableDots) return;
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goToSlide(i));
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dot.style.cursor = 'pointer';
  });
}

function _bindTouch() {
  if (!CONFIG.enableTouch) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;

  hero.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  hero.addEventListener('touchend', e => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    const dy = Math.abs(touchStartY - e.changedTouches[0].clientY);

    /* Only swipe horizontally (not vertical scroll) */
    if (Math.abs(dx) > 50 && Math.abs(dx) > dy) {
      dx > 0 ? nextSlide() : prevSlide();
    }
  }, { passive: true });
}

function _bindKeyboard() {
  if (!CONFIG.enableKeyboard) return;
  document.addEventListener('keydown', e => {
    /* Only when hero is in view */
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft')  prevSlide();
  });
}

function _bindHover() {
  if (!CONFIG.pauseOnHover) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;

  hero.addEventListener('mouseenter', pauseSlider);
  hero.addEventListener('mouseleave', resumeSlider);
}
