/*
 * form.js — Contact form: sends the enquiry by email to info@trackandfields.in
 * Delivery: FormSubmit (https://formsubmit.co) — static-site friendly, no server needed.
 * NOTE: the very first submission triggers a one-time activation email to info@trackandfields.in;
 *       click "Activate" in it and all later enquiries arrive directly.
 */
const ENQUIRY_TO = 'info@trackandfields.in';
// reCAPTCHA v3 SITE key (public by design). The SECRET key must never be placed in this file.
const RECAPTCHA_SITE_KEY = '6LeaDT8uAAAAAGTEpBpjXAVtc0LIpoMpHyCsyQny';

// Load reCAPTCHA only on pages that have the enquiry form
(function loadRecaptcha() {
  const btn = document.getElementById('submitEnquiryBtn');
  if (!btn) return;
  const sc = document.createElement('script');
  sc.src = 'https://www.google.com/recaptcha/api.js?render=' + RECAPTCHA_SITE_KEY;
  sc.async = true;
  document.head.appendChild(sc);
  // required disclosure because the floating badge is hidden by the site CSS
  const note = document.createElement('p');
  note.className = 'form-status';
  note.style.cssText = 'font-size:11px;color:#888;letter-spacing:.3px;font-family:Barlow,sans-serif';
  note.innerHTML = 'Protected by reCAPTCHA. Google <a href="https://policies.google.com/privacy" target="_blank" rel="noopener" style="color:#4a90d9">Privacy</a> &amp; <a href="https://policies.google.com/terms" target="_blank" rel="noopener" style="color:#4a90d9">Terms</a> apply.';
  btn.insertAdjacentElement('afterend', note);
})();

async function getCaptchaToken() {
  try {
    if (!window.grecaptcha) return '';
    await new Promise(res => grecaptcha.ready(res));
    return await grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'enquiry' });
  } catch (e) { return ''; }
}

async function submitEnquiry(e) {
  if (e) e.preventDefault();
  const btn   = document.getElementById('submitEnquiryBtn');
  const errEl = document.getElementById('form-error');
  const val = id => (document.getElementById(id) ? document.getElementById(id).value.trim() : '');
  const show = (msg, ok) => {
    errEl.textContent = msg;
    errEl.style.display = 'block';
    errEl.style.color = ok ? '#2e9e5b' : '#e74c3c';
  };
  errEl.style.display = 'none';

  const fname = val('f-fname'), lname = val('f-lname'), email = val('f-email'),
        phone = val('f-phone'), type = val('f-type'), brief = val('f-brief');

  // honeypot — bots fill hidden fields
  if (val('f-website')) return;

  if (!fname || !email || !phone || !type || !brief) {
    show('PLEASE FILL IN ALL REQUIRED FIELDS.'); return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    show('PLEASE ENTER A VALID EMAIL ADDRESS.'); return;
  }
  if (!/^[+\d][\d\s\-()]{6,}$/.test(phone)) {
    show('PLEASE ENTER A VALID PHONE NUMBER.'); return;
  }

  const original = btn.textContent;
  btn.textContent = 'Sending...';
  btn.classList.add('loading');
  btn.disabled = true;

  try {
    const captcha = await getCaptchaToken();
    const res = await fetch('https://formsubmit.co/ajax/' + ENQUIRY_TO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        _subject: `New Project Enquiry: ${type} — ${fname} ${lname}`.trim(),
        _template: 'table',
        _replyto: email,
        Name: `${fname} ${lname}`.trim(),
        Email: email,
        Phone: phone,
        'Project Type': type,
        'Project Brief': brief,
        'Sent from': location.href,
        'g-recaptcha-response': captcha
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === 'false' || data.success === false) throw new Error(data.message || 'send failed');

    show('THANK YOU! YOUR ENQUIRY HAS BEEN SENT. WE WILL GET BACK TO YOU WITHIN 24 HOURS.', true);
    ['f-fname','f-lname','f-email','f-phone','f-type','f-brief'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'enquiry_form' });
  } catch (err) {
    // Fallback so the lead is never lost: open the visitor's email app addressed to info@
    show('COULD NOT SEND ONLINE. OPENING YOUR EMAIL APP — OR WRITE TO ' + ENQUIRY_TO.toUpperCase());
    const body = `Name: ${fname} ${lname}\nEmail: ${email}\nPhone: ${phone}\nProject Type: ${type}\n\nProject Brief:\n${brief}`;
    window.location.href = `mailto:${ENQUIRY_TO}?subject=${encodeURIComponent('New Project Enquiry: ' + type)}&body=${encodeURIComponent(body)}`;
  } finally {
    btn.textContent = original;
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}
// backwards-compatible name
window.openGmailEnquiry = submitEnquiry;
