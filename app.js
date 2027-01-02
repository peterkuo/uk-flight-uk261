'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'uk-flight-uk261.state.v1';
const SCHEMA_VERSION = 1;
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');
let toastTimer = 0;
let undoSnapshot = null;

function showToast(message, durationMs = 1800, undoAction = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (toastUndo) {
    if (typeof undoAction === 'function') {
      undoSnapshot = undoAction;
      toastUndo.hidden = false;
    } else {
      undoSnapshot = null;
      toastUndo.hidden = true;
    }
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  if (toastUndo) toastUndo.hidden = true;
  undoSnapshot = null;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = undoSnapshot;
    hideToast();
    if (typeof fn === 'function') fn();
  };
}

function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    regime: 'uk261',
    scope: 'depart_covered',
    disruption: 'delay',
    delayBand: '4plus',
    cancelNotice: 'under7',
    cancelReroute: 'full',
    distanceBand: 'long',
    intraUkOrEea: false,
    reason: 'airline',
    passengers: 1,
    fromAirport: '',
    toAirport: '',
    distanceKm: null,
    airline: '',
    flightNumber: '',
    flightDate: '',
    bookingRef: '',
    passengerName: '',
    contact: '',
    route: '',
    scheduledArrival: '',
    actualArrival: ''
  };
}

function sanitizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  if (raw.regime === 'eu261') base.regime = 'eu261';
  if (['depart_covered', 'arrive_covered_carrier', 'arrive_non_covered'].includes(raw.scope)) base.scope = raw.scope;
  if (raw.disruption === 'cancel') base.disruption = 'cancel';
  if (['under3', '3to4', '4plus'].includes(raw.delayBand)) base.delayBand = raw.delayBand;
  if (['under7', '7to13', '14plus'].includes(raw.cancelNotice)) base.cancelNotice = raw.cancelNotice;
  if (['full', 'half', 'exempt'].includes(raw.cancelReroute)) base.cancelReroute = raw.cancelReroute;
  if (['short', 'medium', 'long'].includes(raw.distanceBand)) base.distanceBand = raw.distanceBand;
  if (['airline', 'unknown', 'extraordinary'].includes(raw.reason)) base.reason = raw.reason;
  const pax = Number.parseInt(raw.passengers, 10);
  if (Number.isFinite(pax)) base.passengers = Math.max(1, Math.min(9, pax));
  for (const k of ['fromAirport', 'toAirport', 'airline', 'flightNumber', 'flightDate', 'bookingRef', 'passengerName', 'contact', 'route', 'scheduledArrival', 'actualArrival']) {
    if (typeof raw[k] === 'string') base[k] = raw[k].slice(0, 120);
  }
  const km = Number.isFinite(Number(raw.distanceKm)) ? Number(raw.distanceKm) : NaN;
  if (Number.isFinite(km) && km > 0 && km < 25000) base.distanceKm = Math.round(km);
  if (typeof raw.intraUkOrEea === 'boolean') {
    base.intraUkOrEea = raw.intraUkOrEea;
  } else if (base.fromAirport && base.toAirport) {
    const calc = UK261Engine.haversineKm(base.fromAirport, base.toAirport);
    if (calc) base.intraUkOrEea = calc.intraUkOrEea;
  }
  return base;
}

function loadState() {
  let state = defaultState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) state = sanitizeState(JSON.parse(saved));
  } catch {}
  if (location.hash && location.hash.length > 1) {
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.get('reg') === 'eu261' || params.get('reg') === 'uk261') state.regime = params.get('reg');
    if (['depart_covered', 'arrive_covered_carrier', 'arrive_non_covered'].includes(params.get('scope'))) state.scope = params.get('scope');
    if (['delay', 'cancel'].includes(params.get('type'))) state.disruption = params.get('type');
    if (['under3', '3to4', '4plus'].includes(params.get('delay'))) state.delayBand = params.get('delay');
    if (['under7', '7to13', '14plus'].includes(params.get('notice'))) state.cancelNotice = params.get('notice');
    if (['full', 'half', 'exempt'].includes(params.get('reroute'))) state.cancelReroute = params.get('reroute');
    if (['short', 'medium', 'long'].includes(params.get('band'))) state.distanceBand = params.get('band');
    if (['airline', 'unknown', 'extraordinary'].includes(params.get('reason'))) state.reason = params.get('reason');
    const pax = Number.parseInt(params.get('pax'), 10);
    if (Number.isFinite(pax)) state.passengers = Math.max(1, Math.min(9, pax));
  }
  return state;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

let state = loadState();
window.__uk261State = state;

function initTranslations() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  el('version').textContent = RELEASE + ' · Beta by TaiOne';
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) {
    if (t[node.dataset.text]) node.textContent = t[node.dataset.text];
  }
  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'uk-flight-uk261', v: RELEASE, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function populateDatalists() {
  const airportList = el('airportList');
  const airlineList = el('airlineList');
  if (airportList) {
    const frag = document.createDocumentFragment();
    for (const [code, info] of Object.entries(UK261Engine.AIRPORTS)) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.label = code + ' — ' + info[0];
      frag.appendChild(opt);
    }
    airportList.appendChild(frag);
  }
  if (airlineList) {
    const frag = document.createDocumentFragment();
    for (const name of UK261Engine.AIRLINES) {
      const opt = document.createElement('option');
      opt.value = name;
      frag.appendChild(opt);
    }
    airlineList.appendChild(frag);
  }
}

function syncControlsFromState() {
  for (const btn of document.querySelectorAll('.seg-btn')) {
    const grp = btn.dataset.group;
    const val = btn.dataset.val;
    const isActive = state[grp] === val;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  }
  el('scopeSelect').value = state.scope;
  el('reasonSelect').value = state.reason;
  el('paxValue').textContent = String(state.passengers);
  el('paxMinus').disabled = state.passengers <= 1;
  el('paxPlus').disabled = state.passengers >= 9;

  el('delayGroup').hidden = state.disruption !== 'delay';
  el('cancelGroup').hidden = state.disruption !== 'cancel';
  el('rerouteGroup').hidden = state.disruption !== 'cancel' || state.cancelNotice === '14plus';

  el('fromAirport').value = state.fromAirport;
  el('toAirport').value = state.toAirport;
  el('airlineInput').value = state.airline;
  el('flightInput').value = state.flightNumber;
  el('dateInput').value = state.flightDate;
  el('pnrInput').value = state.bookingRef;
  el('passengerInput').value = state.passengerName;
  el('contactInput').value = state.contact;
  el('routeInput').value = state.route;
  el('schedInput').value = state.scheduledArrival;
  el('actualInput').value = state.actualArrival;

  el('kmReadout').textContent = state.distanceKm ? state.distanceKm.toLocaleString('en-GB') + ' km' : '';
}

function renderLawReviewBanner() {
  const banner = el('lawReviewBanner');
  if (!banner || !UK261Engine?.checkReviewDue) return;
  const notice = UK261Engine.checkReviewDue(new Date());
  if (notice && notice.due) {
    banner.textContent = 'Statutory rules passed review date ' + UK261Engine.LAW_META.reviewDue + '. Calculations stay open — confirm current CAA rates before sending a claim.';
    banner.hidden = false;
  } else {
    banner.textContent = '';
    banner.hidden = true;
  }
}

function render() {
  syncControlsFromState();
  renderLawReviewBanner();
  const unknown = !!(state.fromAirport || state.toAirport) && !UK261Engine.haversineKm(state.fromAirport, state.toAirport);
  for (const id of ['copyBtn', 'downloadTxtBtn', 'shareBtn']) el(id).disabled = unknown;
  if (unknown) {
    state.route = '';
    el('payoutTotal').textContent = '—';
    for (const id of ['payoutSub', 'agencyNote', 'legalBasis', 'letterPreview']) el(id).textContent = '';
    el('statusSummary').textContent = 'Unknown route. Check both airports or clear both and choose a distance band.';
    saveState();
    return;
  }
  const claim = UK261Engine.calculateClaim(state);
  const totalStr = claim.symbol + claim.total.toLocaleString('en-GB');
  const perStr = claim.symbol + claim.perPerson.toLocaleString('en-GB');

  el('payoutTotal').textContent = totalStr;
  el('legalBasis').textContent = claim.legalBasis;
  el('statusSummary').textContent = claim.summary;

  if (claim.eligible) {
    el('payoutEyebrow').textContent = 'Estimated Statutory Entitlement (' + claim.regName + ')';
    el('payoutSub').textContent = state.passengers + (state.passengers === 1 ? ' passenger × ' : ' passengers × ') + perStr +
      (claim.halfApplied ? ' (50% rule)' : '');
    const savedStr = claim.symbol + claim.agencyFeeSaved.toLocaleString('en-GB');
    el('agencyNote').textContent = 'Save ~' + savedStr + ' vs a 35% claim agency — keep 100%.';
    el('agencyNote').classList.remove('muted');
  } else {
    el('payoutEyebrow').textContent = 'Statutory Fixed Payout (' + claim.regName + ')';
    el('payoutSub').textContent = 'Not triggered under Art. 7 fixed compensation';
    el('agencyNote').textContent = 'Check Art. 9 care & assistance receipts (meals/hotel) if delayed 2+ hours.';
    el('agencyNote').classList.add('muted');
  }

  const letter = UK261Engine.buildClaimLetter(claim, state);
  el('letterPreview').textContent = letter;
  saveState();
}

function updateAirportDistance() {
  const from = el('fromAirport').value.trim().toUpperCase();
  const to = el('toAirport').value.trim().toUpperCase();
  state.fromAirport = from;
  state.toAirport = to;
  const calc = UK261Engine.haversineKm(from, to);
  if (calc) {
    state.distanceKm = calc.km;
    state.intraUkOrEea = calc.intraUkOrEea;
    state.distanceBand = calc.band;
    state.route = calc.fromName + ' (' + from + ') to ' + calc.toName + ' (' + to + ')';
  } else {
    state.distanceKm = null;
    state.intraUkOrEea = false;
    state.route = '';
  }
  render();
}

for (const btn of document.querySelectorAll('.seg-btn')) {
  btn.onclick = () => {
    const grp = btn.dataset.group;
    const val = btn.dataset.val;
    state[grp] = val;
    if (grp === 'distanceBand') {
      state.distanceKm = null;
      state.intraUkOrEea = false;
    }
    render();
  };
}

el('scopeSelect').onchange = e => { state.scope = e.target.value; render(); };
el('reasonSelect').onchange = e => { state.reason = e.target.value; render(); };
el('paxMinus').onclick = () => { if (state.passengers > 1) { state.passengers--; render(); } };
el('paxPlus').onclick = () => { if (state.passengers < 9) { state.passengers++; render(); } };

el('fromAirport').oninput = updateAirportDistance;
el('toAirport').oninput = updateAirportDistance;

const textBindings = [
  ['airlineInput', 'airline'],
  ['flightInput', 'flightNumber'],
  ['dateInput', 'flightDate'],
  ['pnrInput', 'bookingRef'],
  ['passengerInput', 'passengerName'],
  ['contactInput', 'contact'],
  ['routeInput', 'route'],
  ['schedInput', 'scheduledArrival'],
  ['actualInput', 'actualArrival']
];
for (const [id, key] of textBindings) {
  el(id).oninput = e => {
    state[key] = e.target.value;
    render();
  };
}

el('exampleBtn').onclick = () => {
  state = sanitizeState({
    regime: 'uk261',
    scope: 'depart_covered',
    disruption: 'delay',
    delayBand: '4plus',
    distanceBand: 'long',
    reason: 'airline',
    passengers: 2,
    fromAirport: 'LHR',
    toAirport: 'JFK',
    distanceKm: 5540,
    intraUkOrEea: false,
    airline: 'British Airways',
    flightNumber: 'BA117',
    flightDate: '2026-10-18',
    bookingRef: 'XK7P9Q',
    passengerName: 'Alex Taylor & Jordan Taylor',
    contact: 'alex.taylor@example.co.uk',
    route: 'London Heathrow (LHR) to New York JFK (JFK)',
    scheduledArrival: '11:10',
    actualArrival: '16:25'
  });
  window.__uk261State = state;
  render();
  showToast('Loaded sample LHR → JFK claim');
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  state = defaultState();
  window.__uk261State = state;
  if (location.protocol !== 'file:' && location.hash) {
    try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  }
  render();
  showToast(messages.en.resetDone, 4000, () => {
    state = sanitizeState(prev);
    window.__uk261State = state;
    render();
  });
};

el('copyBtn').onclick = async () => {
  const text = el('letterPreview').textContent || '';
  if (navigator.clipboard?.writeText || typeof document.execCommand === 'function') {
    try {
      await copyTextWithFallback(text);
      showToast(messages.en.copiedLetter);
      return;
    } catch {}
  }
  try {
    const range = document.createRange();
    range.selectNodeContents(el('letterPreview'));
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    showToast(messages.en.copyFallback, 2600);
  } catch {
    showToast(messages.en.copyFallback, 2600);
  }
};

el('downloadTxtBtn').onclick = () => {
  const text = el('letterPreview').textContent || '';
  const flightSlug = (state.flightNumber || 'claim').replace(/[^A-Za-z0-9_-]/g, '').toUpperCase() || 'CLAIM';
  const dateSlug = (state.flightDate || new Date().toISOString().slice(0, 10)).replace(/[^0-9-]/g, '');
  const filename = 'uk261-claim-' + flightSlug + (dateSlug ? '-' + dateSlug : '') + '.txt';
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Downloaded ' + filename);
};

el('shareBtn').onclick = async () => {
  const claim = UK261Engine.calculateClaim(state);
  const params = new URLSearchParams({
    reg: state.regime,
    scope: state.scope,
    type: state.disruption,
    delay: state.delayBand,
    notice: state.cancelNotice,
    reroute: state.cancelReroute,
    band: state.distanceBand,
    reason: state.reason,
    pax: String(state.passengers)
  });
  const baseUrl = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/uk-flight-uk261/'
    : location.origin + location.pathname;
  const shareUrl = baseUrl + '#' + params.toString();
  const summaryText = claim.regName + ' Estimate: ' + claim.symbol + claim.total.toLocaleString('en-GB') +
    ' (' + state.passengers + (state.passengers === 1 ? ' passenger' : ' passengers') +
    ', ' + claim.legalBasis + ')';

  if (navigator.share) {
    try {
      await navigator.share({ title: 'UK261 Flight Claim Estimate', text: summaryText, url: shareUrl });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const payload = summaryText + '\n' + shareUrl;
  if (navigator.clipboard?.writeText || typeof document.execCommand === 'function') {
    try {
      await copyTextWithFallback(payload);
      showToast(messages.en.sharedEstimate);
      return;
    } catch {}
  }
  showToast(summaryText, 3000);
};

el('help').onclick = () => dialog.showModal();

window.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Something went wrong — press Reset if needed.', 3500);
});
window.addEventListener('unhandledrejection', () => {
  showToast('An action could not complete.', 3000);
});

initTranslations();
populateDatalists();
render();

async function copyTextWithFallback(text) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch (error) {
    const focus = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    try {
      (document.querySelector('dialog:modal') || document.body).append(field);
      field.select();
      if (!document.execCommand('copy')) throw error;
    } finally {
      field.remove();
      focus?.focus({ preventScroll: true });
    }
  }
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await copyTextWithFallback(u); showToast('App link copied.'); } catch { showToast(u, 3000); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
