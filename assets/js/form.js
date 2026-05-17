/* ============================================================
   S4S COATINGS — FORM.JS
   Contact form validation, error display, submission handling
   Includes WhatsApp pre-fill and email fallback
   ============================================================ */

'use strict';

/* ── Config ── */
const PHONE       = '+919921103277';
const WA_NUMBER   = '919921103277';
const EMAIL_TO    = 's4scoatings@yahoo.com';

/* ── Field validation rules ── */
const RULES = {
  name: {
    required: true,
    minLength: 2,
    label: 'Name',
    message: 'Please enter your full name (min 2 characters)',
  },
  mobile: {
    required: true,
    label: 'Mobile',
    validate: (val) => /^[6-9]\d{9}$/.test(val.replace(/[\s+\-()\u00a0]/g, '')),
    message: 'Enter a valid 10-digit Indian mobile number',
  },
  email: {
    required: false,
    label: 'Email',
    validate: (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    message: 'Enter a valid email address',
  },
  service: {
    required: false,
    label: 'Service',
  },
  location: {
    required: false,
    label: 'Location',
  },
  message: {
    required: false,
    label: 'Message',
  },
};

/* ── Init ── */
export function initForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  _bindFormSubmit(form);
  _bindRealTimeValidation(form);
  _bindWhatsAppQuickSend(form);
}

/* ── Form submission ── */
function _bindFormSubmit(form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = _getFormData(form);
    const errors = _validate(data);

    _clearErrors(form);

    if (errors.length > 0) {
      errors.forEach(err => _showFieldError(form, err.field, err.message));
      /* Scroll to first error */
      const firstErr = form.querySelector('.field-error');
      firstErr?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    await _submitForm(form, data);
  });
}

/* ── Real-time validation on blur ── */
function _bindRealTimeValidation(form) {
  Object.keys(RULES).forEach(fieldName => {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (!input) return;

    input.addEventListener('blur', () => {
      const val = input.value.trim();
      const rule = RULES[fieldName];

      /* Remove existing error for this field */
      _clearFieldError(input);

      /* Only validate if field has content or is required */
      if (!val && !rule.required) return;

      if (rule.required && !val) {
        _showFieldError(form, fieldName, rule.message || `${rule.label} is required`);
        return;
      }
      if (rule.minLength && val.length < rule.minLength) {
        _showFieldError(form, fieldName, rule.message);
        return;
      }
      if (rule.validate && !rule.validate(val)) {
        _showFieldError(form, fieldName, rule.message);
        return;
      }

      /* Show success tick */
      _showFieldSuccess(input);
    });

    /* Clear error on focus/input */
    input.addEventListener('input', () => _clearFieldError(input));
  });
}

/* ── WhatsApp quick-send button ── */
function _bindWhatsAppQuickSend(form) {
  const waBtn = document.getElementById('wa-send-btn');
  if (!waBtn) return;

  waBtn.addEventListener('click', () => {
    const data = _getFormData(form);
    const msg = _buildWhatsAppMessage(data);
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}

/* ── Actual submission ── */
async function _submitForm(form, data) {
  const btn = form.querySelector('button[type="submit"]');
  const origText = btn?.innerHTML;

  /* Loading state */
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span style="display:inline-flex;align-items:center;gap:8px">&#8987; Sending&hellip;</span>';
  }

  try {
    /* 
      TODO: Replace with your actual API endpoint.
      Options:
        1. Formspree:  https://formspree.io/f/YOUR_ID
        2. EmailJS:    https://www.emailjs.com
        3. Your backend: POST /api/contact
    */

    /* Simulate network request (1.2s) */
    await _simulateRequest(data);

    /* On success */
    _showSuccess(form, data);
    form.reset();
    _clearAllErrors(form);

    /* Also open WhatsApp with pre-filled message */
    const msg = _buildWhatsAppMessage(data);
    const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

    /* Delay WA open so user sees success message first */
    setTimeout(() => {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }, 1500);

  } catch (err) {
    _showError(form, 'Something went wrong. Please call us directly at ' + PHONE);
    console.error('[Form] Submission error:', err);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origText;
    }
  }
}

/* ── Data helpers ── */
function _getFormData(form) {
  const fd = new FormData(form);
  return {
    name:     (fd.get('name')     || '').trim(),
    company:  (fd.get('company')  || '').trim(),
    mobile:   (fd.get('mobile')   || '').trim(),
    email:    (fd.get('email')    || '').trim(),
    service:  (fd.get('service')  || '').trim(),
    location: (fd.get('location') || '').trim(),
    message:  (fd.get('message')  || '').trim(),
  };
}

function _validate(data) {
  const errors = [];
  Object.entries(RULES).forEach(([field, rule]) => {
    const val = (data[field] || '').trim();

    if (rule.required && !val) {
      errors.push({ field, message: rule.message || `${rule.label} is required` });
      return;
    }
    if (val && rule.minLength && val.length < rule.minLength) {
      errors.push({ field, message: rule.message });
      return;
    }
    if (val && rule.validate && !rule.validate(val)) {
      errors.push({ field, message: rule.message });
    }
  });
  return errors;
}

function _buildWhatsAppMessage(data) {
  const lines = [
    `*New Enquiry — S4S Coatings Website*`,
    ``,
    `*Name:* ${data.name || '—'}`,
    data.company ? `*Company:* ${data.company}` : null,
    `*Mobile:* ${data.mobile || '—'}`,
    data.email   ? `*Email:* ${data.email}` : null,
    data.service ? `*Service:* ${data.service}` : null,
    data.location? `*Location:* ${data.location}` : null,
    data.message ? `*Details:* ${data.message}` : null,
  ].filter(Boolean).join('\n');

  return lines;
}

/* ── UI feedback ── */
function _showFieldError(form, fieldName, message) {
  const input = form.querySelector(`[name="${fieldName}"]`);
  if (!input) return;

  input.style.borderColor = '#E53E3E';
  input.setAttribute('aria-invalid', 'true');

  /* Remove existing error */
  _clearFieldError(input);

  const errEl = document.createElement('div');
  errEl.className = 'field-error';
  errEl.setAttribute('role', 'alert');
  errEl.style.cssText = 'color:#E53E3E;font-size:11.5px;margin-top:5px;font-weight:500;display:flex;align-items:center;gap:5px';
  errEl.innerHTML = `<span aria-hidden="true">&#9888;</span> ${message}`;
  input.parentNode.appendChild(errEl);
}

function _showFieldSuccess(input) {
  input.style.borderColor = '#38A169';
  input.setAttribute('aria-invalid', 'false');
}

function _clearFieldError(input) {
  if (!input) return;
  input.style.borderColor = '';
  input.removeAttribute('aria-invalid');
  const err = input.parentNode?.querySelector('.field-error');
  err?.remove();
  const ok = input.parentNode?.querySelector('.field-ok');
  ok?.remove();
}

function _clearErrors(form) {
  form.querySelectorAll('.field-error').forEach(el => el.remove());
  form.querySelectorAll('.fgrp input, .fgrp select, .fgrp textarea').forEach(el => {
    el.style.borderColor = '';
    el.removeAttribute('aria-invalid');
  });
}

function _clearAllErrors(form) {
  _clearErrors(form);
  form.querySelectorAll('.form-success, .form-error').forEach(el => el.remove());
}

function _showSuccess(form, data) {
  _removeMessages(form);
  const el = document.createElement('div');
  el.className = 'form-success';
  el.setAttribute('role', 'status');
  el.style.cssText = `
    background:#F0FFF4; border:1.5px solid #68D391; border-radius:6px;
    padding:18px 20px; margin-top:16px;
    color:#276749; font-size:14px; font-weight:500;
    display:flex; align-items:flex-start; gap:12px;
  `;
  el.innerHTML = `
    <span style="font-size:22px;flex-shrink:0">&#10003;</span>
    <div>
      <div style="font-weight:700;margin-bottom:4px">Thank you, ${data.name || 'there'}!</div>
      <div style="font-weight:400;color:#276749cc">We've received your enquiry and will contact you within 24 hours. Opening WhatsApp for you&hellip;</div>
    </div>
  `;
  form.appendChild(el);
  setTimeout(() => el.remove(), 7000);
}

function _showError(form, message) {
  _removeMessages(form);
  const el = document.createElement('div');
  el.className = 'form-error';
  el.setAttribute('role', 'alert');
  el.style.cssText = `
    background:#FFF5F5; border:1.5px solid #FC8181; border-radius:6px;
    padding:16px 20px; margin-top:16px;
    color:#C53030; font-size:14px; font-weight:500;
    display:flex; align-items:center; gap:10px;
  `;
  el.innerHTML = `<span>&#9888;</span> ${message}`;
  form.appendChild(el);
}

function _removeMessages(form) {
  form.querySelectorAll('.form-success, .form-error').forEach(el => el.remove());
}

/* ── Simulate API call (replace in production) ── */
function _simulateRequest(data) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      /* Simulate 95% success rate */
      Math.random() < 0.95 ? resolve(data) : reject(new Error('Simulated failure'));
    }, 1200);
  });
}
