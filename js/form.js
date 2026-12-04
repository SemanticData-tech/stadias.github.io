/*
 * form.js — Enquiry form
 * On "Submit Enquiry": validates, then opens a pre-filled email to info@trackandfields.in
 *   - desktop: Gmail compose in a NEW tab
 *   - phone/tablet: the device's mail app (Gmail app etc.)
 * Optional "Request a call back" adds CALL BACK REQUEST + preferred time to the email.
 */
const ENQUIRY_TO = 'info@trackandfields.in';
const $ = id => document.getElementById(id);
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(pointer:coarse)').matches && innerWidth < 900);

(function init() {
  if (!$('submitEnquiryBtn')) return;
  const ph = $('f-phone');
  if (ph) { ph.setAttribute('inputmode', 'tel'); ph.setAttribute('maxlength', '16'); ph.setAttribute('autocomplete', 'tel'); }
  const em = $('f-email'); if (em) { em.setAttribute('autocomplete', 'email'); em.setAttribute('inputmode', 'email'); }
  ['f-fname','f-email','f-phone','f-type','f-brief'].forEach(id => { const el = $(id); if (el) el.addEventListener('input', () => clearInvalid(el)); });
  const cb = $('f-callback'), ct = $('f-calltime');
  if (cb && ct) cb.addEventListener('change', () => { ct.style.display = cb.checked ? 'block' : 'none'; });
})();

/* ---------- validation ---------- */
function markInvalid(el) { if (el) { el.style.borderColor = '#e74c3c'; el.setAttribute('aria-invalid', 'true'); } }
function clearInvalid(el) { if (el) { el.style.borderColor = ''; el.removeAttribute('aria-invalid'); } }
const BAD_DOMAINS = /^(test|example|asdf|abc|xyz|aaa|a|b|c)\./i;
function validEmail(v) {
  if (!/^[A-Za-z0-9._%+\-]+@([A-Za-z0-9](?:[A-Za-z0-9\-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/.test(v)) return false;
  return !BAD_DOMAINS.test(v.split('@')[1]) && !/\.\./.test(v);
}
function normalizePhone(v) {
  const hasPlus = v.trim().startsWith('+');
  let d = v.replace(/\D/g, '');
  if (hasPlus && !d.startsWith('91')) return d.length >= 8 && d.length <= 15 ? '+' + d : null;
  if (d.startsWith('0091')) d = d.slice(4);
  else if (d.startsWith('91') && d.length === 12) d = d.slice(2);
  else if (d.startsWith('0') && d.length === 11) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? '+91' + d : null;
}
function showMsg(msg, ok) {
  const e = $('form-error'); e.textContent = msg; e.style.display = 'block'; e.style.color = ok ? '#2e9e5b' : '#e74c3c';
}

/* ---------- email draft ---------- */
function buildDraft(d) {
  const subject = (d.callback ? 'CALL BACK REQUEST – ' : '') + 'New Project Enquiry: ' + d.type + ' — ' + d.name;
  const body =
    `Hello Track & Field Infra Team,\n\nI would like to enquire about a sports infrastructure project.\n\n` +
    `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\nProject Type: ${d.type}\n` +
    (d.callback ? `\n>> CALL BACK REQUESTED — preferred time: ${d.calltime}\n` : '') +
    `\nProject Brief:\n${d.brief}\n\nPlease get in touch at your earliest convenience.\n\nRegards,\n${d.name}`;
  const url = isMobile()
    ? `mailto:${ENQUIRY_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : `https://mail.google.com/mail/?view=cm&fs=1&to=${ENQUIRY_TO}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return url;
}

function showReady(d, url) {
  const form = $('submitEnquiryBtn').closest('.contact-form');
  const kids = Array.from(form.children);
  kids.forEach(k => { k.dataset.hid = k.style.display || ''; k.style.display = 'none'; });
  const box = document.createElement('div');
  box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
  box.style.cssText = 'text-align:center;padding:40px 24px;border:1px solid rgba(46,158,91,.35);background:rgba(46,158,91,.05)';
  const safe = d.first.replace(/[<>&"']/g, '');
  const app = isMobile() ? 'your email app' : 'Gmail';
  const typ = d.type.replace(/[<>&"']/g, '');
  box.style.textAlign = 'left';
  box.innerHTML =
    '<div style="width:56px;height:56px;margin:0 auto 20px;border-radius:50%;background:#2e9e5b;color:#fff;font-size:30px;line-height:56px;text-align:center">&#10003;</div>' +
    `<p style="font-size:17px;line-height:1.7;color:#232526;margin-bottom:12px"><strong>Dear ${safe},</strong></p>` +
    `<p style="font-size:16px;line-height:1.7;color:#444;margin-bottom:12px">Thank you for contacting Track &amp; Field Infra Pvt. Ltd. We have received your enquiry for &ldquo;${typ}&rdquo; and one of our executives will be in touch with you shortly.` +
    (d.callback ? ` We will call you back (${d.calltime.replace(/[<>&"']/g,'')}).` : '') + '</p>' +
    `<p style="font-size:15px;line-height:1.7;color:#232526;background:#fff;border-left:3px solid #D96A6A;padding:12px 16px;margin-bottom:12px"><strong>One last step:</strong> your enquiry is ready in ${app} &mdash; please press <strong>Send</strong> to complete it. ` +
    `<a href="${url}" ${isMobile() ? '' : 'target="_blank" rel="noopener"'} style="color:#D96A6A">Email didn&rsquo;t open? Click here.</a></p>` +
    '<p style="font-size:15px;line-height:1.7;color:#444;margin-bottom:12px">Need us sooner? Call Lucknow/Delhi NCR: <a href="tel:+919369412993" style="color:#D96A6A">+91 93694 12993</a> or Bangalore: <a href="tel:+919980696303" style="color:#D96A6A">+91 99806 96303</a>.</p>' +
    '<p style="font-size:15px;line-height:1.7;color:#444;margin-bottom:20px">Warm regards,<br><strong>Team Track &amp; Field Infra</strong></p>' +
    '<button type="button" id="enquiryAgain" style="background:none;border:1px solid #232526;padding:12px 24px;font-family:\'Barlow Condensed\',sans-serif;letter-spacing:2px;text-transform:uppercase;cursor:pointer">Send another enquiry</button>';
  form.appendChild(box);
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('enquiryAgain').addEventListener('click', () => { box.remove(); kids.forEach(k => { k.style.display = k.dataset.hid; }); });
}

/* ---------- submit (synchronous so browsers allow the new tab) ---------- */
function submitEnquiry(e) {
  if (e) e.preventDefault();
  $('form-error').style.display = 'none';
  const v = id => ($(id) ? $(id).value.trim() : '');
  if (v('f-website')) return;                                   // honeypot

  const fname = v('f-fname'), email = v('f-email'), phoneRaw = v('f-phone'), type = v('f-type'), brief = v('f-brief');
  ['f-fname','f-email','f-phone','f-type','f-brief'].forEach(id => clearInvalid($(id)));

  if (fname.length < 2) { markInvalid($('f-fname')); showMsg('PLEASE ENTER YOUR NAME.'); $('f-fname').focus(); return; }
  if (!validEmail(email)) { markInvalid($('f-email')); showMsg('PLEASE ENTER A VALID EMAIL ADDRESS, E.G. NAME@COMPANY.COM.'); $('f-email').focus(); return; }
  const phone = normalizePhone(phoneRaw);
  if (!phone) { markInvalid($('f-phone')); showMsg('PLEASE ENTER A VALID 10-DIGIT MOBILE NUMBER.'); $('f-phone').focus(); return; }
  if (!type) { markInvalid($('f-type')); showMsg('PLEASE SELECT A PROJECT TYPE.'); $('f-type').focus(); return; }
  if (brief.length < 10) { markInvalid($('f-brief')); showMsg('PLEASE TELL US A LITTLE ABOUT YOUR PROJECT (AT LEAST 10 CHARACTERS).'); $('f-brief').focus(); return; }

  const d = { first: fname.split(/\s+/)[0], name: fname, email, phone, type, brief,
              callback: !!($('f-callback') && $('f-callback').checked), calltime: v('f-calltime') || 'Anytime' };
  const url = buildDraft(d);

  if (isMobile()) {
    location.href = url;                                        // mail app chooser (Gmail app, etc.)
  } else {
    const w = window.open(url, '_blank');                       // ONE new tab with Gmail compose
    if (w) { try { w.opener = null; } catch (_) {} }
    // if the browser blocked the popup, the confirmation below still shows a "click here" link
    // — we never navigate this page away, so the confirmation is always visible.
  }
  showReady(d, url);
  if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'enquiry_form', callback: d.callback });
  ['f-fname','f-email','f-phone','f-type','f-brief'].forEach(id => { if ($(id)) $(id).value = ''; });
  if ($('f-callback')) { $('f-callback').checked = false; if ($('f-calltime')) $('f-calltime').style.display = 'none'; }
}
window.openGmailEnquiry = submitEnquiry;
