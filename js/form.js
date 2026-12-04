/*
 * form.js — Enquiry form + gated brochure download
 *
 * Enquiry: validates, then opens a pre-filled email to info@trackandfields.in
 *   (desktop: Gmail compose in ONE new tab · phone: the device's mail app).
 * Brochure: every "Download Brochure" link opens a short form first (name, email,
 *   phone, state). After it is filled, an email draft opens (so the lead reaches
 *   info@trackandfields.in) and the PDF download is unlocked.
 */
const ENQUIRY_TO = 'info@trackandfields.in';
const NORTH_PHONE = { tel: '+919369412993', txt: '+91 93694 12993', label: 'Lucknow/Delhi NCR' };
const SOUTH_PHONE = { tel: '+919980696303', txt: '+91 99806 96303', label: 'Bangalore' };
const SOUTH_STATES = ['Karnataka', 'Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Telangana', 'Puducherry'];
const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const UTS = ['Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi (NCR)','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];

const $ = id => document.getElementById(id);
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(pointer:coarse)').matches && innerWidth < 900);
const esc = t => String(t).replace(/[<>&"']/g, '');
const phoneFor = state => (SOUTH_STATES.includes(state) ? SOUTH_PHONE : NORTH_PHONE);

/* ---------- shared validation ---------- */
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
function composeUrl(subject, body) {
  return isMobile()
    ? `mailto:${ENQUIRY_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : `https://mail.google.com/mail/?view=cm&fs=1&to=${ENQUIRY_TO}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
function openDraft(url) {            // exactly ONE window/tab
  if (isMobile()) { location.href = url; return; }
  const w = window.open(url, '_blank');
  if (w) { try { w.opener = null; } catch (_) {} }
}

/* =====================================================================
   1. ENQUIRY FORM
   ===================================================================== */
(function initEnquiry() {
  if (!$('submitEnquiryBtn')) return;
  const ph = $('f-phone');
  if (ph) { ph.setAttribute('inputmode', 'tel'); ph.setAttribute('maxlength', '16'); ph.setAttribute('autocomplete', 'tel'); }
  const em = $('f-email'); if (em) { em.setAttribute('autocomplete', 'email'); em.setAttribute('inputmode', 'email'); }
  ['f-fname','f-email','f-phone','f-state','f-type','f-brief'].forEach(id => { const el = $(id); if (el) el.addEventListener('input', () => clearInvalid(el)); });
  const cb = $('f-callback'), ct = $('f-calltime');
  if (cb && ct) cb.addEventListener('change', () => { ct.style.display = cb.checked ? 'block' : 'none'; });
})();

function showMsg(msg) {
  const e = $('form-error'); e.textContent = msg; e.style.display = 'block'; e.style.color = '#e74c3c';
}

function showReady(d, url) {
  const form = $('submitEnquiryBtn').closest('.contact-form');
  const kids = Array.from(form.children);
  kids.forEach(k => { k.dataset.hid = k.style.display || ''; k.style.display = 'none'; });
  const box = document.createElement('div');
  box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
  box.style.cssText = 'padding:32px 24px;border:1px solid rgba(46,158,91,.35);background:rgba(46,158,91,.05);text-align:left';
  const app = isMobile() ? 'your email app' : 'Gmail';
  const ph = phoneFor(d.state);
  box.innerHTML =
    '<div style="width:56px;height:56px;margin:0 auto 20px;border-radius:50%;background:#2e9e5b;color:#fff;font-size:30px;line-height:56px;text-align:center">&#10003;</div>' +
    `<p style="font-size:17px;line-height:1.7;color:#232526;margin-bottom:12px"><strong>Dear ${esc(d.first)},</strong></p>` +
    `<p style="font-size:16px;line-height:1.7;color:#444;margin-bottom:12px">Thank you for contacting Track &amp; Field Infra Pvt. Ltd. We have received your enquiry for &ldquo;${esc(d.type)}&rdquo; and one of our executives will be in touch with you shortly.` +
    (d.callback ? ` We will call you back (${esc(d.calltime)}).` : '') + '</p>' +
    `<p style="font-size:15px;line-height:1.7;color:#232526;background:#fff;border-left:3px solid #D96A6A;padding:12px 16px;margin-bottom:12px"><strong>One last step:</strong> your enquiry is ready in ${app} &mdash; please press <strong>Send</strong> to complete it. ` +
    `<a href="${url}" ${isMobile() ? '' : 'target="_blank" rel="noopener"'} style="color:#D96A6A">Email didn&rsquo;t open? Click here.</a></p>` +
    `<p style="font-size:15px;line-height:1.7;color:#444;margin-bottom:12px">Need us sooner? Call ${ph.label}: <a href="tel:${ph.tel}" style="color:#D96A6A">${ph.txt}</a>.</p>` +
    '<p style="font-size:15px;line-height:1.7;color:#444;margin-bottom:20px">Warm regards,<br><strong>Team Track &amp; Field Infra</strong></p>' +
    '<button type="button" id="enquiryAgain" style="background:none;border:1px solid #232526;padding:12px 24px;font-family:\'Barlow Condensed\',sans-serif;letter-spacing:2px;text-transform:uppercase;cursor:pointer">Send another enquiry</button>';
  form.appendChild(box);
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('enquiryAgain').addEventListener('click', () => { box.remove(); kids.forEach(k => { k.style.display = k.dataset.hid; }); });
}

function submitEnquiry(e) {          // synchronous so browsers allow the new tab
  if (e) e.preventDefault();
  $('form-error').style.display = 'none';
  const v = id => ($(id) ? $(id).value.trim() : '');
  if (v('f-website')) return;                                   // honeypot

  const fname = v('f-fname'), email = v('f-email'), phoneRaw = v('f-phone'), state = v('f-state'), type = v('f-type'), brief = v('f-brief');
  ['f-fname','f-email','f-phone','f-state','f-type','f-brief'].forEach(id => clearInvalid($(id)));

  if (fname.length < 2) { markInvalid($('f-fname')); showMsg('PLEASE ENTER YOUR NAME.'); $('f-fname').focus(); return; }
  if (!validEmail(email)) { markInvalid($('f-email')); showMsg('PLEASE ENTER A VALID EMAIL ADDRESS, E.G. NAME@COMPANY.COM.'); $('f-email').focus(); return; }
  const phone = normalizePhone(phoneRaw);
  if (!phone) { markInvalid($('f-phone')); showMsg('PLEASE ENTER A VALID 10-DIGIT MOBILE NUMBER.'); $('f-phone').focus(); return; }
  if (!state) { markInvalid($('f-state')); showMsg('PLEASE SELECT YOUR STATE / LOCATION.'); $('f-state').focus(); return; }
  if (!type) { markInvalid($('f-type')); showMsg('PLEASE SELECT A PROJECT TYPE.'); $('f-type').focus(); return; }
  if (brief.length < 10) { markInvalid($('f-brief')); showMsg('PLEASE TELL US A LITTLE ABOUT YOUR PROJECT (AT LEAST 10 CHARACTERS).'); $('f-brief').focus(); return; }

  const d = { first: fname.split(/\s+/)[0], name: fname, email, phone, state, type, brief,
              callback: !!($('f-callback') && $('f-callback').checked), calltime: v('f-calltime') || 'Anytime' };
  const subject = (d.callback ? 'CALL BACK REQUEST – ' : '') + `New Project Enquiry: ${type} — ${d.name} (${state})`;
  const body =
    `Hello Track & Field Infra Team,\n\nI would like to enquire about a sports infrastructure project.\n\n` +
    `Name: ${d.name}\nEmail: ${email}\nPhone: ${phone}\nLocation: ${state}\nProject Type: ${type}\n` +
    (d.callback ? `\n>> CALL BACK REQUESTED — preferred time: ${d.calltime}\n` : '') +
    `\nProject Brief:\n${brief}\n\nPlease get in touch at your earliest convenience.\n\nRegards,\n${d.name}`;
  const url = composeUrl(subject, body);

  openDraft(url);
  showReady(d, url);
  if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'enquiry_form', callback: d.callback });
  ['f-fname','f-email','f-phone','f-state','f-type','f-brief'].forEach(id => { if ($(id)) $(id).value = ''; });
  if ($('f-callback')) { $('f-callback').checked = false; if ($('f-calltime')) $('f-calltime').style.display = 'none'; }
}
window.openGmailEnquiry = submitEnquiry;

/* =====================================================================
   2. GATED BROCHURE DOWNLOAD
   ===================================================================== */
(function initBrochure() {
  const links = document.querySelectorAll('a[data-brochure]');
  if (!links.length) return;

  // site root, derived from where this script was loaded (works on any page depth / local preview)
  const me = document.querySelector('script[src$="js/form.js"]');
  const root = me ? me.src.replace(/js\/form\.js.*$/, '') : '/';
  const PDF = root + 'assets/TNF_Brochure_02.pdf';

  const css = document.createElement('style');
  css.textContent = `
  .bro-ov{position:fixed;inset:0;z-index:20000;background:rgba(20,22,23,.72);display:none;align-items:flex-start;justify-content:center;overflow-y:auto;padding:16px;box-sizing:border-box}
  .bro-ov.open{display:flex}
  .bro-box{background:#FDFDFD;width:100%;max-width:460px;margin:auto;padding:28px 24px 24px;position:relative;box-sizing:border-box;border-top:3px solid #D96A6A;font-family:'Barlow',sans-serif;color:#232526}
  .bro-x{position:absolute;top:8px;right:12px;background:none;border:0;font-size:30px;line-height:1;cursor:pointer;color:#232526;padding:4px 8px}
  .bro-box h2{font-family:'Bebas Neue',sans-serif;font-size:32px;letter-spacing:1px;margin:0 28px 6px 0;font-weight:400}
  .bro-box p.sub{font-size:14px;line-height:1.6;color:#555;margin:0 0 16px}
  .bro-box label{display:block;font-family:'Barlow Condensed',sans-serif;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#666;margin:12px 0 6px}
  .bro-box input,.bro-box select{width:100%;box-sizing:border-box;padding:13px 14px;border:1px solid rgba(35,37,38,.2);background:#fff;font-size:15px;font-family:'Barlow',sans-serif;color:#232526;border-radius:0;height:auto}
  .bro-box input:focus,.bro-box select:focus{outline:2px solid #D96A6A;outline-offset:0}
  .bro-err{display:none;color:#e74c3c;font-family:'Barlow Condensed',sans-serif;letter-spacing:1px;font-size:13px;margin-top:12px;text-transform:uppercase}
  .bro-btn{display:block;width:100%;margin-top:18px;padding:16px;background:#D96A6A;color:#fff;border:0;font-family:'Barlow Condensed',sans-serif;font-weight:700;letter-spacing:3px;text-transform:uppercase;font-size:14px;cursor:pointer;text-align:center;text-decoration:none;box-sizing:border-box}
  .bro-btn:hover{background:#C05050}
  .bro-note{font-size:12px;color:#777;margin-top:12px;line-height:1.5}
  `;
  document.head.appendChild(css);

  const stateOpts = '<option value="">Select State / UT</option><optgroup label="States">' + STATES.map(s => `<option>${s}</option>`).join('') +
                    '</optgroup><optgroup label="Union Territories">' + UTS.map(s => `<option>${s}</option>`).join('') + '</optgroup>';
  const ov = document.createElement('div');
  ov.className = 'bro-ov';
  ov.innerHTML = `
  <div class="bro-box" role="dialog" aria-modal="true" aria-labelledby="broTitle">
    <button type="button" class="bro-x" aria-label="Close">&times;</button>
    <div id="broForm">
      <h2 id="broTitle">Download our brochure</h2>
      <p class="sub">Tell us a little about you and the brochure will be unlocked right away.</p>
      <label for="bro-name">Your Name</label><input id="bro-name" type="text" autocomplete="name" placeholder="Your full name">
      <label for="bro-email">Email Address</label><input id="bro-email" type="email" autocomplete="email" inputmode="email" placeholder="name@company.com">
      <label for="bro-phone">Phone Number</label><input id="bro-phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="16" placeholder="10-digit mobile number">
      <label for="bro-state">State / Location</label><select id="bro-state">${stateOpts}</select>
      <input type="text" id="bro-website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0;height:0;width:0">
      <div class="bro-err" id="broErr" role="alert"></div>
      <button type="button" class="bro-btn" id="broSubmit">Submit &amp; Download &rarr;</button>
      <p class="bro-note">An email draft to our team will open so we can follow up with you. Please press <strong>Send</strong> in it.</p>
    </div>
    <div id="broDone" style="display:none"></div>
  </div>`;
  document.body.appendChild(ov);

  const q = s => ov.querySelector(s);
  let lastFocus = null;
  function open(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    q('#broForm').style.display = 'block'; q('#broDone').style.display = 'none';
    ov.classList.add('open'); document.body.style.overflow = 'hidden';
    if (typeof closeMobileNav === 'function') { try { closeMobileNav(); } catch (_) {} }
    setTimeout(() => q('#bro-name').focus(), 50);
  }
  function close() {
    ov.classList.remove('open'); document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  links.forEach(a => a.addEventListener('click', open));
  q('.bro-x').addEventListener('click', close);
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('open')) close(); });
  ['bro-name','bro-email','bro-phone','bro-state'].forEach(id => q('#' + id).addEventListener('input', () => clearInvalid(q('#' + id))));

  function err(msg, id) { const e = q('#broErr'); e.textContent = msg; e.style.display = 'block'; if (id) { markInvalid(q('#' + id)); q('#' + id).focus(); } }

  q('#broSubmit').addEventListener('click', () => {          // synchronous → new tab allowed
    q('#broErr').style.display = 'none';
    if (q('#bro-website').value) return;                    // honeypot
    const name = q('#bro-name').value.trim(), email = q('#bro-email').value.trim(),
          phone = normalizePhone(q('#bro-phone').value.trim()), state = q('#bro-state').value;
    ['bro-name','bro-email','bro-phone','bro-state'].forEach(id => clearInvalid(q('#' + id)));
    if (name.length < 2) return err('PLEASE ENTER YOUR NAME.', 'bro-name');
    if (!validEmail(email)) return err('PLEASE ENTER A VALID EMAIL ADDRESS.', 'bro-email');
    if (!phone) return err('PLEASE ENTER A VALID 10-DIGIT MOBILE NUMBER.', 'bro-phone');
    if (!state) return err('PLEASE SELECT YOUR STATE / LOCATION.', 'bro-state');

    const subject = `Brochure Download Request — ${name} (${state})`;
    const body = `Hello Track & Field Infra Team,\n\nI have downloaded the company brochure. Please follow up with me.\n\n` +
                 `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nLocation: ${state}\n\nRegards,\n${name}`;
    const url = composeUrl(subject, body);
    openDraft(url);

    const ph = phoneFor(state);
    q('#broForm').style.display = 'none';
    const done = q('#broDone'); done.style.display = 'block';
    done.innerHTML =
      `<h2>Thank you, ${esc(name.split(/\s+/)[0])}!</h2>` +
      '<p class="sub">Your brochure is unlocked. If the download did not start, use the button below.</p>' +
      `<a class="bro-btn" id="broDl" href="${PDF}" download="TNF_Brochure_02.pdf">Download Brochure (PDF) &darr;</a>` +
      `<p class="bro-note"><strong>One last step:</strong> please press <strong>Send</strong> in the email that opened so our team can reach you. ` +
      `<a href="${url}" ${isMobile() ? '' : 'target="_blank" rel="noopener"'} style="color:#D96A6A">Didn&rsquo;t open? Click here.</a></p>` +
      `<p class="bro-note">Questions? Call ${ph.label}: <a href="tel:${ph.tel}" style="color:#D96A6A">${ph.txt}</a></p>`;
    if (typeof gtag === 'function') gtag('event', 'generate_lead', { event_category: 'brochure_download', state });
    setTimeout(() => { const a = q('#broDl'); if (a) a.click(); }, 400);
  });
})();
