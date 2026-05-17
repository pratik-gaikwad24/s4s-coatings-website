/* ============================================================
   S4S COATINGS — MAIN JS
   Hero slider, scroll reveal, mobile menu, floating buttons,
   form validation, smooth scroll, active nav tracking
   ============================================================ */

'use strict';

/* ── DOM Ready ── */
document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
  initScrollReveal();
  initMobileMenu();
  initSmoothScroll();
  initActiveNav();
  initFloatButtons();
  initContactForm();
  initGalleryLightbox();
  initServiceCardHover();
});

/* ============================================================
   HERO SLIDER
   ============================================================ */
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots   = document.querySelectorAll('.dot');
  if (!slides.length) return;

  let current = 0;
  let timer;
  let isAnimating = false;

  function goSlide(n) {
    if (isAnimating || n === current) return;
    isAnimating = true;

    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');

    current = (n + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current]?.classList.add('active');

    setTimeout(() => { isAnimating = false; }, 1200);

    resetTimer();
  }

  function nextSlide() { goSlide(current + 1); }
  function prevSlide() { goSlide(current - 1); }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(nextSlide, 5500);
  }

  /* Expose goSlide globally for inline onclick dots */
  window.goSlide = goSlide;

  /* Touch/swipe support */
  const hero = document.querySelector('.hero');
  if (hero) {
    let touchStartX = 0;
    hero.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
    }, { passive: true });
  }

  /* Pause on hover */
  hero?.addEventListener('mouseenter', () => clearInterval(timer));
  hero?.addEventListener('mouseleave', resetTimer);

  resetTimer();
}

/* ============================================================
   SCROLL REVEAL  (IntersectionObserver)
   ============================================================ */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal, .rc');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); /* fire once */
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}

/* ============================================================
   MOBILE MENU
   ============================================================ */
function initMobileMenu() {
  const hamburger  = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const closeBtn   = document.querySelector('.mobile-menu-close');
  const overlay    = mobileMenu;

  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', closeMenu);

  /* Close when clicking overlay (not the panel) */
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeMenu();
  });

  /* Close on mobile nav link click */
  document.querySelectorAll('.mobile-nav-links a, .mobile-cta').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ============================================================
   SMOOTH SCROLL for anchor links
   ============================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navH = document.querySelector('nav')?.offsetHeight || 76;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH - 12;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   ACTIVE NAV LINK on scroll
   ============================================================ */
function initActiveNav() {
  const sections  = document.querySelectorAll('section[id], div[id]');
  const navLinks  = document.querySelectorAll('.nav-links > li > a');
  const navH      = 80;

  function updateActive() {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - navH - 40) {
        current = sec.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
}

/* ============================================================
   FLOATING BUTTONS — WhatsApp + Call
   ============================================================ */
function initFloatButtons() {
  const wa   = document.querySelector('.float-btn.whatsapp');
  const call = document.querySelector('.float-btn.call');

  /* Track click events (analytics hook) */
  wa?.addEventListener('click', () => {
    trackEvent('float_whatsapp_click');
  });
  call?.addEventListener('click', () => {
    trackEvent('float_call_click');
  });

  /* Show/hide on scroll (optional UX) */
  const container = document.querySelector('.float-container');
  if (!container) return;

  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    /* Always visible after scrolling 300px */
    container.style.opacity = y > 300 ? '1' : '0.75';
    lastY = y;
  }, { passive: true });
}

/* ============================================================
   CONTACT FORM VALIDATION
   ============================================================ */
function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const fields = {
    name:    form.querySelector('[name="name"]'),
    mobile:  form.querySelector('[name="mobile"]'),
    service: form.querySelector('[name="service"]'),
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let valid = true;

    /* Clear previous errors */
    form.querySelectorAll('.field-error').forEach(el => el.remove());
    form.querySelectorAll('.fgrp input, .fgrp select, .fgrp textarea').forEach(el => {
      el.style.borderColor = '';
    });

    /* Validate name */
    if (!fields.name?.value.trim()) {
      showError(fields.name, 'Name is required');
      valid = false;
    }

    /* Validate mobile */
    const mobile = fields.mobile?.value.trim();
    if (!mobile || !/^[6-9]\d{9}$/.test(mobile.replace(/[\s+\-]/g, ''))) {
      showError(fields.mobile, 'Enter a valid 10-digit mobile number');
      valid = false;
    }

    if (valid) {
      submitForm(form);
    }
  });

  function showError(input, msg) {
    if (!input) return;
    input.style.borderColor = '#E53E3E';
    const err = document.createElement('div');
    err.className = 'field-error';
    err.style.cssText = 'color:#E53E3E;font-size:11px;margin-top:4px;font-weight:500;';
    err.textContent = msg;
    input.parentNode.appendChild(err);
  }

  function submitForm(form) {
    const btn = form.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Sending…';
    }

    /* Simulate success (replace with actual API call) */
    setTimeout(() => {
      showSuccessMessage(form);
      form.reset();
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Send Enquiry →';
      }
    }, 1200);
  }

  function showSuccessMessage(form) {
    const existing = document.querySelector('.form-success');
    if (existing) existing.remove();

    const msg = document.createElement('div');
    msg.className = 'form-success';
    msg.style.cssText = `
      background:#F0FFF4; border:1px solid #68D391; border-radius:6px;
      padding:16px 20px; margin-top:16px;
      color:#276749; font-size:14px; font-weight:500;
    `;
    msg.innerHTML = '&#10003; Thank you! We\'ll contact you within 24 hours.';
    form.appendChild(msg);

    setTimeout(() => msg.remove(), 5000);
  }
}

/* ============================================================
   GALLERY LIGHTBOX (simple)
   ============================================================ */
function initGalleryLightbox() {
  const items = document.querySelectorAll('.gal-item');
  if (!items.length) return;

  /* Create lightbox */
  const lb = document.createElement('div');
  lb.id = 'lightbox';
  lb.style.cssText = `
    display:none; position:fixed; inset:0; z-index:1100;
    background:rgba(0,0,0,0.92); align-items:center; justify-content:center;
    cursor:zoom-out;
  `;
  lb.innerHTML = `
    <button id="lb-close" style="position:absolute;top:20px;right:24px;color:white;font-size:32px;background:none;border:none;cursor:pointer;line-height:1;">&times;</button>
    <button id="lb-prev" style="position:absolute;left:20px;top:50%;transform:translateY(-50%);color:white;font-size:36px;background:none;border:none;cursor:pointer;">&#10094;</button>
    <button id="lb-next" style="position:absolute;right:20px;top:50%;transform:translateY(-50%);color:white;font-size:36px;background:none;border:none;cursor:pointer;">&#10095;</button>
    <img id="lb-img" style="max-width:90vw;max-height:88vh;object-fit:contain;border-radius:4px;pointer-events:none;" src="" alt="Gallery"/>
    <div id="lb-cap" style="position:absolute;bottom:20px;left:0;right:0;text-align:center;color:rgba(255,255,255,0.75);font-size:14px;font-weight:500;"></div>
  `;
  document.body.appendChild(lb);

  const lbImg  = lb.querySelector('#lb-img');
  const lbCap  = lb.querySelector('#lb-cap');
  let lbIndex  = 0;
  const images = [];

  items.forEach((item, i) => {
    const img = item.querySelector('img');
    const cap = item.querySelector('.gal-cap');
    if (img) images.push({ src: img.src, cap: cap?.textContent || '' });

    item.addEventListener('click', () => openLightbox(i));
  });

  function openLightbox(i) {
    lbIndex = i;
    lbImg.src = images[i].src;
    lbCap.textContent = images[i].cap;
    lb.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lb.style.display = 'none';
    document.body.style.overflow = '';
  }

  lb.querySelector('#lb-close').addEventListener('click', closeLightbox);
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });

  lb.querySelector('#lb-prev').addEventListener('click', e => {
    e.stopPropagation();
    lbIndex = (lbIndex - 1 + images.length) % images.length;
    lbImg.src = images[lbIndex].src;
    lbCap.textContent = images[lbIndex].cap;
  });

  lb.querySelector('#lb-next').addEventListener('click', e => {
    e.stopPropagation();
    lbIndex = (lbIndex + 1) % images.length;
    lbImg.src = images[lbIndex].src;
    lbCap.textContent = images[lbIndex].cap;
  });

  document.addEventListener('keydown', e => {
    if (lb.style.display !== 'flex') return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft')  lb.querySelector('#lb-prev').click();
    if (e.key === 'ArrowRight') lb.querySelector('#lb-next').click();
  });
}

/* ============================================================
   SERVICE CARD HOVER EFFECTS
   ============================================================ */
function initServiceCardHover() {
  document.querySelectorAll('.svc-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.querySelector('.svc-link')?.classList.add('active');
    });
    card.addEventListener('mouseleave', () => {
      card.querySelector('.svc-link')?.classList.remove('active');
    });
  });
}

/* ============================================================
   UTILITY — Analytics event (stub, connect to GA/GTM)
   ============================================================ */
function trackEvent(eventName, params = {}) {
  if (typeof gtag !== 'undefined') {
    gtag('event', eventName, params);
  }
  /* console.log('Track:', eventName, params); */
}

/* ============================================================
   BACK TO TOP (auto-inject)
   ============================================================ */
(function () {
  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.title = 'Back to top';
  btn.innerHTML = '&#8679;';
  btn.style.cssText = `
    position:fixed; bottom:100px; right:22px; z-index:998;
    width:40px; height:40px; border-radius:50%;
    background:var(--navy); color:white;
    font-size:20px; border:none; cursor:pointer;
    opacity:0; transition:opacity 0.3s, transform 0.3s;
    transform:translateY(10px);
    display:flex; align-items:center; justify-content:center;
    box-shadow:0 4px 14px rgba(0,0,0,0.2);
  `;
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    const visible = window.scrollY > 500;
    btn.style.opacity = visible ? '1' : '0';
    btn.style.transform = visible ? 'translateY(0)' : 'translateY(10px)';
    btn.style.pointerEvents = visible ? 'auto' : 'none';
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
