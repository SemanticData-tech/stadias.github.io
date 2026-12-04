/*
 * form.js — Contact form: sends the enquiry by email to info@trackandfields.in
 * Delivery: FormSubmit (https://formsubmit.co) — static-site friendly, no server needed.
 * NOTE: the very first submission triggers a one-time activation email to info@trackandfields.in;
 *       click "Activate" in it and all later enquiries arrive directly.
 */
const ENQUIRY_TO = 'info@trackandfields.in';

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
        'Sent from': location.href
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
