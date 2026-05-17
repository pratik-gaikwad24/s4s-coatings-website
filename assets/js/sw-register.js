/* ============================================================
   S4S COATINGS — SW-REGISTER.JS
   Registers the service worker + handles updates
   Include this in <head> or before </body>
   ============================================================ */

'use strict';

(function registerServiceWorker() {
  /* Only register in supported browsers and on HTTPS (or localhost) */
  if (!('serviceWorker' in navigator)) {
    console.log('[SW-Register] Service workers not supported');
    return;
  }

  const isLocalhost = ['localhost', '127.0.0.1', '::1'].includes(location.hostname);
  const isHttps     = location.protocol === 'https:';

  if (!isHttps && !isLocalhost) {
    console.log('[SW-Register] Service workers require HTTPS');
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(registration => {
        console.log('[SW-Register] Registered, scope:', registration.scope);

        /* Check for updates every 60 minutes */
        setInterval(() => {
          registration.update();
        }, 60 * 60 * 1000);

        /* Detect new SW waiting */
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              /* New content available — show update banner */
              _showUpdateBanner(registration);
            }
          });
        });
      })
      .catch(err => {
        console.error('[SW-Register] Registration failed:', err);
      });

    /* Reload when new SW takes control */
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  });
})();

/**
 * Show a non-intrusive "Update available" toast
 * @param {ServiceWorkerRegistration} registration
 */
function _showUpdateBanner(registration) {
  /* Don't show if already visible */
  if (document.getElementById('sw-update-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'sw-update-banner';
  banner.setAttribute('role', 'status');
  banner.style.cssText = `
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1200;
    background: #1B2A4A;
    color: white;
    padding: 14px 20px;
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 14px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    max-width: min(420px, 92vw);
    animation: slideUpFade .35s ease forwards;
  `;

  banner.innerHTML = `
    <span>&#9888; A new version of S4S Coatings is available.</span>
    <button id="sw-update-btn"
      style="background:#E87722;color:white;border:none;cursor:pointer;
             padding:8px 16px;border-radius:4px;font-size:13px;font-weight:600;
             font-family:'DM Sans',sans-serif;white-space:nowrap;flex-shrink:0;">
      Update now
    </button>
    <button id="sw-dismiss-btn"
      aria-label="Dismiss"
      style="background:rgba(255,255,255,0.15);color:white;border:none;cursor:pointer;
             width:28px;height:28px;border-radius:50%;font-size:16px;flex-shrink:0;
             display:flex;align-items:center;justify-content:center;">
      &times;
    </button>
  `;

  document.body.appendChild(banner);

  /* Update button → skip waiting */
  document.getElementById('sw-update-btn')?.addEventListener('click', () => {
    registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    banner.remove();
  });

  /* Dismiss button */
  document.getElementById('sw-dismiss-btn')?.addEventListener('click', () => {
    banner.style.animation = 'none';
    banner.style.opacity = '0';
    setTimeout(() => banner.remove(), 300);
  });

  /* Auto-dismiss after 12 seconds */
  setTimeout(() => banner?.remove(), 12000);
}
