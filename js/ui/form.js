/**
 * Kontaktformular mit Live-Validierung.
 * Mit gesetzter Formspree-ID wird die Nachricht per fetch gesendet,
 * sonst wird sie in die Zwischenablage kopiert und LinkedIn geöffnet.
 */
import { CONFIG } from '../config.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const RULES = {
  name: (value) => (value.trim().length >= 2 ? '' : 'Bitte gib deinen Namen ein (mindestens 2 Zeichen).'),
  email: (value) => (EMAIL_PATTERN.test(value.trim()) ? '' : 'Bitte gib eine gültige E-Mail-Adresse ein.'),
  message: (value) => (value.trim().length >= 20 ? '' : `Die Nachricht ist zu kurz (${value.trim().length}/20 Zeichen).`),
};

function validateField(field) {
  const rule = RULES[field.name];
  if (!rule) return true;
  const error = rule(field.value);
  const output = document.getElementById(`${field.id}-error`);
  field.setAttribute('aria-invalid', String(Boolean(error)));
  if (output) output.textContent = error;
  return !error;
}

async function sendToFormspree(data) {
  const response = await fetch(`https://formspree.io/f/${CONFIG.formspreeId}`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: data,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}

async function handOverToLinkedIn(data) {
  const text = `${data.get('message')}\n\n– ${data.get('name')} (${data.get('email')})`;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    /* Zwischenablage nicht verfügbar – Nachricht bleibt im Formular stehen. */
  }
  window.open(CONFIG.linkedinUrl, '_blank', 'noopener');
}

export function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('[type="submit"]');
  const fields = [...form.querySelectorAll('input, textarea')].filter((f) => RULES[f.name]);
  const touched = new Set();

  if (!CONFIG.formspreeId) {
    submit.textContent = 'Nachricht kopieren & LinkedIn öffnen';
    form.querySelector('[data-form-hint]').hidden = false;
  }

  fields.forEach((field) => {
    field.addEventListener('blur', () => {
      touched.add(field.name);
      validateField(field);
    });
    field.addEventListener('input', () => {
      if (touched.has(field.name)) validateField(field);
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    fields.forEach((f) => touched.add(f.name));
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      fields.find((f) => f.getAttribute('aria-invalid') === 'true')?.focus();
      status.textContent = 'Bitte korrigiere die markierten Felder.';
      status.dataset.state = 'error';
      return;
    }

    const data = new FormData(form);
    if (data.get('website')) return; // Honeypot gegen Spam-Bots

    submit.disabled = true;
    status.dataset.state = '';
    status.textContent = 'Wird gesendet …';

    try {
      if (CONFIG.formspreeId) {
        await sendToFormspree(data);
        form.reset();
        touched.clear();
        status.textContent = 'Danke! Deine Nachricht ist angekommen.';
      } else {
        await handOverToLinkedIn(data);
        status.textContent = 'Deine Nachricht ist in der Zwischenablage. Füge sie auf LinkedIn in eine Nachricht an mich ein.';
      }
      status.dataset.state = 'success';
    } catch (error) {
      status.textContent = 'Senden fehlgeschlagen. Bitte versuche es später noch einmal.';
      status.dataset.state = 'error';
      console.error('Kontaktformular:', error);
    } finally {
      submit.disabled = false;
    }
  });
}
