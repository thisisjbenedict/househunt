'use strict';
/* ============ helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const now = () => Date.now();
const num = v => (v === '' || v == null || isNaN(v)) ? null : Number(v);
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const pick = a => a[Math.floor(Math.random() * a.length)];
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
const localISO = ts => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmtDate = s => { if (!s) return '—'; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

/* ============ constants ============ */
const STATUSES = [
  { id: 'yet', label: 'Yet to see', bg: '#DCE8F7', dot: '#8DB1E3' },
  { id: 'visited', label: 'Visited', bg: '#D6EFE0', dot: '#7FCBA3' },
  { id: 'shortlist', label: 'Shortlisted', bg: '#E7E0F6', dot: '#B09DE0' },
  { id: 'hold', label: 'Hold', bg: '#FBEFC6', dot: '#E8C95A' },
  { id: 'rejected', label: 'Rejected', bg: '#F8DCDC', dot: '#E59A9A' },
];
const ST = Object.fromEntries(STATUSES.map(s => [s.id, s]));
const PALETTE = ['#DCE8F7', '#D6EFE0', '#E7E0F6', '#FBEFC6', '#F8DCDC', '#FCE3D2', '#D7F0F0', '#EBEBEB'];

// [key, label, hint]
const CRIT = [
  ['first', 'First impression'], ['daylight', 'Daylight'], ['ventilation', 'Ventilation'],
  ['rent', 'Rent'], ['distance', 'Distance'], ['ambience', 'Ambience'],
  ['locality', 'Locality', 'road access, daily essentials'], ['amenities', 'Amenities', 'AC, wardrobes…'],
  ['water', 'Water supply'], ['gas', 'Gas connection'], ['power', 'Power backup'], ['ather', 'Ather charging'],
];

const ICONS = {
  home: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>',
  apartment: '<path d="M6 21V4h12v17M3 21h18M9 8h2M13 8h2M9 12h2M13 12h2M9 16h2M13 16h2"/>',
  villa: '<path d="M3 21h18M5 21V11l7-6 7 6v10M9 21v-5h6v5M10 11h4"/>',
  cottage: '<path d="M3 12l9-8 9 8M6 10v11h12V10M16 6V4h2v4M10 21v-5h4v5"/>',
  tower: '<path d="M8 21V3h8v18M5 21h14M11 7h2M11 11h2M11 15h2"/>',
  townhouse: '<path d="M2 21h20M4 21V10l4-4 4 4v11M12 21V10l4-4 4 4v11M7 21v-4h2v4M15 21v-4h2v4"/>',
  door: '<path d="M6 21V4a1 1 0 011-1h10a1 1 0 011 1v17M4 21h16M14.5 12h.01"/>',
  key: '<path d="M8 15a4 4 0 100-8 4 4 0 000 8zM11 12h10M18 12v3M21 12v2"/>',
  bungalow: '<path d="M3 10l9-5 9 5v1H3zM5 11v9h14v-9M9 20v-5h6v5"/>',
  aframe: '<path d="M12 4L4 20h16zM10 20l2-5 2 5"/>',
};
const ICON_KEYS = Object.keys(ICONS);
const svg = (p, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24">${p}</svg>`;
const hico = k => svg(ICONS[k] || ICONS.home);
const UI = {
  compare: '<path d="M4 5h6v14H4zM14 5h6v14h-6z"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
  pin: '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  shuffle: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  sort: '<path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  house: ICONS.home,
};
const ui = k => svg(UI[k]);

/* ============ state ============ */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let S = Object.assign({
  sheetUrl: '', secret: '', colorMode: 'status', view: 'list',
  sort: 'rating', dir: 'desc', filter: 'all', weights: {}, lastSync: 0,
}, load('hh.settings', {}));

function normalize(r) {
  const n = v => (v === '' || v == null || isNaN(v)) ? '' : Number(v);
  return {
    id: String(r.id), name: String(r.name || ''), location: String(r.location || ''),
    distance: n(r.distance), rent: n(r.rent), maintenance: n(r.maintenance),
    type: r.type === 'standalone' ? 'standalone' : 'society',
    contactName: String(r.contactName || ''), phone: String(r.phone || ''), mapLink: String(r.mapLink || ''),
    visitDate: String(r.visitDate || '').slice(0, 10), notes: String(r.notes || ''),
    status: ST[r.status] ? r.status : 'yet', icon: ICONS[r.icon] ? r.icon : pick(ICON_KEYS),
    color: String(r.color || ''),
    ratings: Object.fromEntries(CRIT.map(([k]) => [k, Math.max(0, Math.min(5, Number(r.ratings?.[k]) || 0))])),
    createdAt: Number(r.createdAt) || now(), updatedAt: Number(r.updatedAt) || 0,
    deleted: r.deleted === true || r.deleted === 'TRUE' || r.deleted === 'true',
  };
}
let H = load('hh.houses', []).map(normalize);
const live = () => H.filter(h => !h.deleted);
const byId = id => H.find(h => h.id === id);

let syncState = '';
let cmp = null;            // null | array of selected ids
let sumMonth = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })();
let sumAll = false;

function persist() { store('hh.houses', H); store('hh.settings', S); queueSync(); }
function saveSettings() { store('hh.settings', S); }

/* ============ scoring ============ */
function score(h) {
  let s = 0, w = 0;
  for (const [k] of CRIT) {
    const v = h.ratings[k] || 0; if (!v) continue;
    const wt = S.weights[k] ?? 1; s += v * wt; w += wt;
  }
  return w ? s / w : null;
}
const scoreBg = sc => sc >= 4 ? '#D6EFE0' : sc >= 3 ? '#FBEFC6' : '#F8DCDC';
const scoreBadge = h => { const sc = score(h); return sc == null ? '<span class="badge score none">Not rated</span>' : `<span class="badge score" style="background:${scoreBg(sc)}">★ ${sc.toFixed(1)}</span>`; };
const colorOf = h => (S.colorMode === 'custom' && h.color) ? h.color : ST[h.status].bg;
const totalCost = h => (num(h.rent) || 0) + (num(h.maintenance) || 0);

/* ============ sorting ============ */
const SORTS = {
  rating: { label: 'Rating', val: h => score(h), def: 'desc', dirs: ['Lowest first', 'Highest first'] },
  distance: { label: 'Distance', val: h => num(h.distance), def: 'asc', dirs: ['Nearest first', 'Farthest first'] },
  rent: { label: 'Rent', val: h => num(h.rent), def: 'asc', dirs: ['Cheapest first', 'Costliest first'] },
  newest: { label: 'Date added', val: h => h.createdAt, def: 'desc', dirs: ['Oldest first', 'Newest first'] },
};
function sortText(k, d) {
  const L = { rating: ['Lowest first', 'Highest first'], distance: ['Nearest first', 'Farthest first'], rent: ['Cheapest first', 'Costliest first'], newest: ['Oldest first', 'Newest first'] }[k];
  return d === 'asc' ? L[0] : L[1];
}
function sorted(list) {
  const f = SORTS[S.sort].val, d = S.dir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    const x = f(a), y = f(b);
    if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
    return (x - y) * d;
  });
}

/* ============ sheets (modal stack) ============ */
const stack = []; let ignorePop = 0;
function openSheet(html, cls = '') {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="scrim"></div><div class="sheet ${cls}" role="dialog"><div class="grab"></div><div class="sbody">${html}</div></div>`;
  $('#sheets').appendChild(wrap);
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('in')));
  $('#toast').classList.remove('show');
  stack.push(wrap); history.pushState({ s: 1 }, '');
  document.body.classList.add('modal');
  $('.scrim', wrap).addEventListener('click', () => closeSheet(wrap));
  return wrap;
}
function closeSheet(wrap, fromPop) {
  const i = stack.indexOf(wrap); if (i < 0) return;
  stack.splice(i, 1); wrap.classList.remove('in');
  setTimeout(() => wrap.remove(), 260);
  if (!stack.length) document.body.classList.remove('modal');
  if (!fromPop) { ignorePop++; history.back(); }
}
addEventListener('popstate', () => {
  if (ignorePop) { ignorePop--; return; }
  const top = stack[stack.length - 1]; if (top) closeSheet(top, true);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) closeSheet(stack[stack.length - 1]); });

let toastT;
function toast(msg, actionLabel, fn) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${actionLabel ? `<button>${esc(actionLabel)}</button>` : ''}`;
  if (actionLabel) $('button', t).onclick = () => { fn(); t.classList.remove('show'); };
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), actionLabel ? 5000 : 2200);
}

/* ============ Houses tab ============ */
function card(h) {
  const st = ST[h.status];
  const rent = num(h.rent), mt = num(h.maintenance);
  const money = rent == null && mt == null ? '<span class="money"><small>No rent added</small></span>'
    : `<span class="money">${inr(rent || 0)}${mt ? ` <small>+ ${inr(mt)} maint.</small>` : ''}</span>`;
  const sub = [h.location, num(h.distance) != null ? `${h.distance} km` : '', h.type === 'standalone' ? 'Standalone' : 'Society'].filter(Boolean).join(' · ');
  const picked = cmp && cmp.includes(h.id);
  return `<article class="card" data-id="${h.id}" style="--c:${colorOf(h)}">
    ${cmp ? `<span class="pick ${picked ? 'on' : ''}"></span>` : ''}
    <div class="top"><div class="ico">${hico(h.icon)}</div><div class="ttl"><h3>${esc(h.name)}</h3><p>${esc(sub)}</p></div>${scoreBadge(h)}</div>
    <div class="bot">${money}<span class="badge status"><i style="background:${st.dot}"></i>${st.label}</span></div>
  </article>`;
}
function renderHouses() {
  const el = $('#tab-houses');
  const all = live();
  const list = sorted(all.filter(h => S.filter === 'all' || h.status === S.filter));
  const cnt = id => all.filter(h => h.status === id).length;
  el.innerHTML = `
    <header class="bar"><div><h1>Houses</h1><p class="muted" id="subline"></p></div>
      <div class="acts">
        <button class="ib ${cmp ? 'on' : ''}" data-act="compare" aria-label="Compare">${ui('compare')}</button>
        <button class="ib" data-act="view" aria-label="Switch view">${ui(S.view === 'list' ? 'grid' : 'list')}</button>
      </div></header>
    ${cmp ? `<div class="banner"><span>Pick two houses to compare (${cmp.length}/2)</span><button data-act="compare">Cancel</button></div>` : ''}
    <div class="chips">
      <button class="chip ${S.filter === 'all' ? 'on' : ''}" data-filter="all">All <b>${all.length}</b></button>
      ${STATUSES.map(s => `<button class="chip ${S.filter === s.id ? 'on' : ''}" data-filter="${s.id}"><i style="background:${s.dot}"></i>${s.label} <b>${cnt(s.id)}</b></button>`).join('')}
    </div>
    <div class="sortrow"><button class="pill" data-act="sort">${ui('sort')} ${SORTS[S.sort].label} · ${sortText(S.sort, S.dir)}</button><span class="muted">${list.length} shown</span></div>
    <div class="cards ${S.view}">${list.map(card).join('') || `<div class="empty">${svg(ICONS.home)}<p>${all.length ? 'No houses with this status.' : 'No houses yet.<br>Tap + to add your first one.'}</p></div>`}</div>`;
  updateSubline();
}
function updateSubline() {
  const e = $('#subline'); if (!e) return;
  const n = live().length;
  e.textContent = `${n} saved` + (S.sheetUrl && syncState ? ` · ${syncState}` : '');
}

/* ----- detail sheet ----- */
function detailHTML(h) {
  const st = ST[h.status], total = totalCost(h);
  const mapUrl = safeUrl(h.mapLink) || (h.location ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${h.name} ${h.location}`) : '');
  const tel = h.phone.replace(/[^0-9+]/g, '');
  const dash = v => v == null || v === '' ? '—' : v;
  return `
    <div class="shead"><button class="ib" data-d="close" aria-label="Close">${ui('close')}</button>
      <div class="acts"><button class="ib" data-d="edit" aria-label="Edit">${ui('edit')}</button><button class="ib" data-d="delete" aria-label="Delete">${ui('trash')}</button></div></div>
    <div class="hero" style="--c:${colorOf(h)}"><div class="ico">${hico(h.icon)}</div>
      <div><h2>${esc(h.name)}</h2><p>${esc(h.location || 'No location')}</p></div></div>
    <div class="stchips">${STATUSES.map(s => `<button class="chip ${h.status === s.id ? 'on' : ''}" data-d-status="${s.id}"><i style="background:${s.dot}"></i>${s.label}</button>`).join('')}</div>

    <div class="sec">Details</div>
    <div class="kv">
      <div><span>Rent</span><b>${num(h.rent) != null ? inr(h.rent) : '—'}</b></div>
      <div><span>Maintenance</span><b>${num(h.maintenance) != null ? inr(h.maintenance) : '—'}</b></div>
      <div><span>Total / month</span><b>${total ? inr(total) : '—'}</b></div>
      <div><span>Distance</span><b>${num(h.distance) != null ? h.distance + ' km' : '—'}</b></div>
      <div><span>Type</span><b>${h.type === 'standalone' ? 'Standalone' : 'Society'}</b></div>
      <div><span>Visit date</span><b>${fmtDate(h.visitDate)}</b></div>
      <div><span>Contact</span><b>${esc(dash(h.contactName))}</b></div>
      <div><span>Phone</span><b>${tel ? `<a href="tel:${tel}">${esc(h.phone)}</a>` : '—'}</b></div>
    </div>
    <div class="links">
      ${tel ? `<a class="btn" href="tel:${tel}">${ui('phone')} Call</a>` : ''}
      ${mapUrl ? `<a class="btn" href="${esc(mapUrl)}" target="_blank" rel="noopener">${ui('pin')} Open in Maps</a>` : ''}
    </div>
    ${h.notes ? `<div class="note">${esc(h.notes)}</div>` : ''}

    <div class="sec rhead"><span>Rate this house</span></div>
    <div class="rhead"><span class="muted">Slide to 0 to clear a rating</span><div class="overall" id="ov"></div></div>
    ${CRIT.map(([k, label, hint]) => {
      const v = h.ratings[k] || 0;
      return `<div class="rate"><div class="rl"><span>${label}${hint ? `<em>${hint}</em>` : ''}</span><output>${v || '–'}</output></div>
        <input type="range" min="0" max="5" step="1" value="${v}" data-k="${k}" style="--p:${v * 20}%" aria-label="${label}"></div>`;
    }).join('')}`;
}
function setOverall(wrap, h) {
  const sc = score(h), o = $('#ov', wrap); if (!o) return;
  o.innerHTML = sc == null ? '<small>—</small>' : `${sc.toFixed(1)}<small> / 5</small>`;
}
function openDetail(id) {
  const h = byId(id); if (!h) return;
  const wrap = openSheet('', 'detail'); wrap.dataset.id = id; wrap.dataset.kind = 'detail';
  fillDetail(wrap);
  wrap.addEventListener('input', e => {
    const r = e.target.closest('input[type=range]'); if (!r) return;
    const h = byId(wrap.dataset.id), v = +r.value;
    h.ratings[r.dataset.k] = v;
    r.style.setProperty('--p', v * 20 + '%');
    r.previousElementSibling.querySelector('output').textContent = v || '–';
    setOverall(wrap, h);
  });
  wrap.addEventListener('change', e => {
    if (!e.target.closest('input[type=range]')) return;
    const h = byId(wrap.dataset.id); h.updatedAt = now(); persist(); renderHouses();
  });
  wrap.addEventListener('click', e => {
    const h = byId(wrap.dataset.id);
    const t = e.target.closest('[data-d],[data-d-status]'); if (!t) return;
    if (t.dataset.dStatus) { h.status = t.dataset.dStatus; h.updatedAt = now(); persist(); renderHouses(); fillDetail(wrap); return; }
    const a = t.dataset.d;
    if (a === 'close') closeSheet(wrap);
    if (a === 'edit') openForm(h.id);
    if (a === 'delete') {
      h.deleted = true; h.updatedAt = now(); persist(); renderHouses(); renderSummary(); closeSheet(wrap);
      toast(`Deleted “${h.name}”`, 'Undo', () => { h.deleted = false; h.updatedAt = now(); persist(); renderHouses(); renderSummary(); });
    }
  });
}
function fillDetail(wrap) {
  const h = byId(wrap.dataset.id); const top = wrap.querySelector('.sheet'); const y = top.scrollTop;
  $('.sbody', wrap).innerHTML = detailHTML(h); setOverall(wrap, h); top.scrollTop = y;
}
function refreshDetail(id) { stack.filter(w => w.dataset.kind === 'detail' && w.dataset.id === id).forEach(fillDetail); }

/* ----- add / edit form ----- */
function openForm(id) {
  const h = id ? byId(id) : null;
  const d = h ? { ...h } : { name: '', location: '', distance: '', rent: '', maintenance: '', type: 'society', contactName: '', phone: '', mapLink: '', visitDate: '', notes: '', status: 'yet', icon: pick(ICON_KEYS), color: '' };
  const st = { icon: d.icon, color: d.color, type: d.type, status: d.status };
  const wrap = openSheet(`
    <div class="shead"><h2>${h ? 'Edit house' : 'Add house'}</h2><button class="ib" data-f="close" aria-label="Close">${ui('close')}</button></div>
    <form class="f" autocomplete="off">
      <label>Name<input name="name" required maxlength="80" value="${esc(d.name)}" placeholder="e.g. Green Park 2BHK"></label>
      <label>Location<input name="location" value="${esc(d.location)}" placeholder="Area / street"></label>
      <div class="two">
        <label>Distance (km)<input name="distance" inputmode="decimal" value="${esc(d.distance)}" placeholder="0"></label>
        <label>Visit date<input name="visitDate" type="date" value="${esc(d.visitDate)}"></label>
      </div>
      <div class="two">
        <label>Rent (₹ / month)<input name="rent" inputmode="numeric" value="${esc(d.rent)}" placeholder="0"></label>
        <label>Maintenance (₹)<input name="maintenance" inputmode="numeric" value="${esc(d.maintenance)}" placeholder="0"></label>
      </div>
      <label>Type<div class="seg" data-seg="type"><button type="button" data-v="society" class="${d.type === 'society' ? 'on' : ''}">Society</button><button type="button" data-v="standalone" class="${d.type === 'standalone' ? 'on' : ''}">Standalone</button></div></label>
      <div class="two">
        <label>Contact name<input name="contactName" value="${esc(d.contactName)}"></label>
        <label>Phone<input name="phone" type="tel" inputmode="tel" value="${esc(d.phone)}"></label>
      </div>
      <label>Map link (optional)<input name="mapLink" type="url" inputmode="url" value="${esc(d.mapLink)}" placeholder="https://maps.app.goo.gl/…"></label>
      <label>Status<div class="stchips" data-chips="status">${STATUSES.map(s => `<button type="button" class="chip ${d.status === s.id ? 'on' : ''}" data-v="${s.id}"><i style="background:${s.dot}"></i>${s.label}</button>`).join('')}</div></label>
      <label>Notes<textarea name="notes" placeholder="Anything worth remembering…">${esc(d.notes)}</textarea></label>
      <label><span style="display:flex;justify-content:space-between;align-items:center">Icon <button type="button" class="pill" data-f="shuffle">${ui('shuffle')} Random</button></span>
        <div class="icons" data-icons>${ICON_KEYS.map(k => `<button type="button" data-k="${k}" class="${d.icon === k ? 'on' : ''}">${hico(k)}</button>`).join('')}</div></label>
      <label>Color (used when “Color per house” is on in Settings)
        <div class="swatches" data-sw><button type="button" class="sw ${!d.color ? 'on' : ''}" data-c="" title="Match status">Auto</button>${PALETTE.map(c => `<button type="button" class="sw ${d.color === c ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div></label>
      <div class="foot"><button class="btn dark block" type="submit">${h ? 'Save changes' : 'Add house'}</button></div>
    </form>`, 'tall');
  wrap.dataset.kind = 'form';
  const form = $('form', wrap);
  wrap.addEventListener('click', e => {
    const f = e.target.closest('[data-f]');
    if (f?.dataset.f === 'close') return closeSheet(wrap);
    if (f?.dataset.f === 'shuffle') { st.icon = pick(ICON_KEYS.filter(k => k !== st.icon)); markIcon(); return; }
    const sg = e.target.closest('[data-seg] button'); if (sg) { st.type = sg.dataset.v; $$('[data-seg] button', wrap).forEach(b => b.classList.toggle('on', b === sg)); }
    const ch = e.target.closest('[data-chips] button'); if (ch) { st.status = ch.dataset.v; $$('[data-chips] button', wrap).forEach(b => b.classList.toggle('on', b === ch)); }
    const ic = e.target.closest('[data-icons] button'); if (ic) { st.icon = ic.dataset.k; markIcon(); }
    const sw = e.target.closest('[data-sw] button'); if (sw) { st.color = sw.dataset.c; $$('[data-sw] button', wrap).forEach(b => b.classList.toggle('on', b === sw)); }
  });
  const markIcon = () => $$('[data-icons] button', wrap).forEach(b => b.classList.toggle('on', b.dataset.k === st.icon));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = n => form.elements[n].value.trim();
    const name = v('name'); if (!name) { form.elements.name.focus(); return; }
    const n = x => x === '' || isNaN(x) ? '' : Number(x);
    const data = {
      name, location: v('location'), distance: n(v('distance')), rent: n(v('rent')), maintenance: n(v('maintenance')),
      type: st.type, contactName: v('contactName'), phone: v('phone'), mapLink: v('mapLink'), visitDate: v('visitDate'),
      notes: v('notes'), status: st.status, icon: st.icon, color: st.color, updatedAt: now(),
    };
    if (h) { Object.assign(h, data); }
    else { H.push(normalize({ id: uid(), createdAt: now(), ratings: {}, ...data })); }
    persist(); renderHouses(); renderSummary();
    if (h) refreshDetail(h.id);
    closeSheet(wrap);
    toast(h ? 'Saved' : 'House added');
  });
}

/* ----- sort sheet ----- */
function openSort() {
  const wrap = openSheet(`
    <div class="shead"><h2>Sort by</h2><button class="ib" data-s="close">${ui('close')}</button></div>
    <p class="muted" style="margin:-4px 0 12px">Tap the selected option again to flip the order.</p>
    <div class="stchips" style="flex-direction:column;gap:8px">
    ${Object.keys(SORTS).map(k => `<button class="btn block" data-s="${k}" style="justify-content:space-between;${S.sort === k ? 'border-color:var(--fg)' : ''}"><span>${SORTS[k].label}</span><span class="muted">${S.sort === k ? sortText(k, S.dir) : sortText(k, SORTS[k].def)}</span></button>`).join('')}
    </div>`);
  wrap.addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    if (b.dataset.s === 'close') return closeSheet(wrap);
    const k = b.dataset.s;
    if (S.sort === k) S.dir = S.dir === 'asc' ? 'desc' : 'asc'; else { S.sort = k; S.dir = SORTS[k].def; }
    saveSettings(); renderHouses(); closeSheet(wrap);
  });
}

/* ----- compare drawer ----- */
function openCompare(a, b) {
  const rows = [
    ['Overall', h => score(h), 'high', v => v == null ? '–' : '★ ' + v.toFixed(1)],
    ['Status', h => ST[h.status].label, null, v => v],
    ['Rent', h => num(h.rent), 'low', v => v == null ? '–' : inr(v)],
    ['Maintenance', h => num(h.maintenance), 'low', v => v == null ? '–' : inr(v)],
    ['Total / mo', h => totalCost(h) || null, 'low', v => v == null ? '–' : inr(v)],
    ['Distance', h => num(h.distance), 'low', v => v == null ? '–' : v + ' km'],
    ['Type', h => h.type === 'standalone' ? 'Standalone' : 'Society', null, v => v],
    ['Visited on', h => h.visitDate, null, v => fmtDate(v)],
  ];
  const rrows = CRIT.map(([k, label]) => [label, h => h.ratings[k] || null, 'high', v => v == null ? '–' : v + ' / 5']);
  const cell = (r, h, other) => {
    const v = r[1](h), o = r[1](other); let win = false;
    if (r[2] && v != null && o != null && v !== o) win = r[2] === 'high' ? v > o : v < o;
    return `<div class="v ${win ? 'win' : ''}">${esc(r[3](v))}</div>`;
  };
  const head = h => `<div class="h" style="--c:${colorOf(h)}"><div class="ico">${hico(h.icon)}</div><b>${esc(h.name)}</b></div>`;
  const wrap = openSheet(`
    <div class="shead"><h2>Compare</h2><button class="ib" data-c="close">${ui('close')}</button></div>
    <div class="cmp"><div class="l"></div>${head(a)}${head(b)}
      ${rows.map(r => `<div class="l">${r[0]}</div>${cell(r, a, b)}${cell(r, b, a)}`).join('')}
      <div class="sub">Ratings</div>
      ${rrows.map(r => `<div class="l">${r[0]}</div>${cell(r, a, b)}${cell(r, b, a)}`).join('')}
    </div>
    <p class="muted" style="margin-top:10px">Green marks the better value in each row.</p>`, 'tall');
  wrap.addEventListener('click', e => { if (e.target.closest('[data-c=close]')) closeSheet(wrap); });
}

/* ============ Summary tab ============ */
function renderSummary() {
  const el = $('#tab-summary');
  const all = live();
  const ym = sumMonth.getFullYear() + '-' + String(sumMonth.getMonth() + 1).padStart(2, '0');
  const dkey = h => h.visitDate || localISO(h.createdAt);
  const list = sumAll ? all : all.filter(h => dkey(h).slice(0, 7) === ym);
  const counts = STATUSES.map(s => ({ ...s, n: list.filter(h => h.status === s.id).length }));
  const total = list.length;
  let off = 0;
  const arcs = counts.filter(c => c.n).map(c => {
    const p = c.n / total * 100, el = `<circle cx="21" cy="21" r="15.9155" stroke="${c.dot}" stroke-dasharray="${p} ${100 - p}" stroke-dashoffset="${25 - off}"/>`;
    off += p; return el;
  }).join('');
  const avg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
  const aRent = avg(list.map(h => num(h.rent)).filter(v => v != null));
  const aTotal = avg(list.filter(h => totalCost(h)).map(totalCost));
  const aDist = avg(list.map(h => num(h.distance)).filter(v => v != null));
  const aScore = avg(list.map(score).filter(v => v != null));
  const top = [...list].filter(h => score(h) != null).sort((a, b) => score(b) - score(a)).slice(0, 3);
  el.innerHTML = `
    <header class="bar"><div><h1>Summary</h1><p class="muted">${sumAll ? 'All time' : 'By visit date (or date added)'}</p></div>
      <div class="acts"><button class="chip ${sumAll ? 'on' : ''}" data-act="sum-all">All time</button></div></header>
    ${sumAll ? '' : `<div class="mnav"><button class="ib" data-act="m-prev" aria-label="Previous month">${ui('left')}</button>
      <b>${sumMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</b>
      <button class="ib" data-act="m-next" aria-label="Next month">${ui('right')}</button></div>`}
    <div class="donutbox"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.9155" stroke="var(--soft)"/>${arcs}</svg>
      <div class="donutc"><div><b>${total}</b><br><span>${total === 1 ? 'house' : 'houses'}</span></div></div></div>
    <div class="legend">${counts.map(c => `<div><i style="background:${c.dot}"></i><span>${c.label}</span><b>${c.n}</b><em>${total ? Math.round(c.n / total * 100) : 0}%</em></div>`).join('')}</div>
    ${total ? '' : '<p class="muted" style="text-align:center;margin-top:8px">Nothing in this period.</p>'}
    <div class="sec">Averages</div>
    <div class="stats">
      <div class="stat"><span>Rent</span><b>${aRent == null ? '—' : inr(Math.round(aRent))}</b></div>
      <div class="stat"><span>Total / month</span><b>${aTotal == null ? '—' : inr(Math.round(aTotal))}</b></div>
      <div class="stat"><span>Distance</span><b>${aDist == null ? '—' : aDist.toFixed(1) + ' km'}</b></div>
      <div class="stat"><span>Rating</span><b>${aScore == null ? '—' : '★ ' + aScore.toFixed(1)}</b></div>
    </div>
    ${top.length ? `<div class="sec">Top rated</div>${top.map(h => `<div class="toprow" data-open="${h.id}" style="--c:${colorOf(h)};cursor:pointer"><div class="ico">${hico(h.icon)}</div><div class="ttl"><h3>${esc(h.name)}</h3><p>${esc(h.location)}</p></div>${scoreBadge(h)}</div>`).join('')}` : ''}`;
}

/* ============ Settings tab ============ */
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if ($('#tab-settings.active')) renderSettings(); });
function renderSettings() {
  const el = $('#tab-settings');
  el.innerHTML = `
    <header class="bar"><div><h1>Settings</h1><p class="muted">Stored on this device${S.sheetUrl ? ' + your Google Sheet' : ''}</p></div></header>
    <div style="display:grid;gap:14px">
      <div class="card2"><h3>Google Sheet</h3>
        <p>Paste the Web app URL from your Apps Script deployment (see README) and the secret you set in the script.</p>
        <div class="f"><label>Web app URL<input id="s-url" type="url" inputmode="url" value="${esc(S.sheetUrl)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
        <label>Secret<input id="s-secret" type="password" autocomplete="off" value="${esc(S.secret)}"></label></div>
        <div class="links" style="margin:0"><button class="btn dark" data-act="sync-now">Save &amp; sync now</button></div>
        <p class="status" id="syncStatus">${S.lastSync ? 'Last synced ' + new Date(S.lastSync).toLocaleString('en-IN') : (S.sheetUrl ? 'Not synced yet' : 'Not connected — works offline on this device.')}</p></div>

      <div class="card2"><h3>Display</h3>
        <label class="muted">Card colors<div class="seg" data-seg="colorMode" style="margin-top:6px"><button data-v="status" class="${S.colorMode === 'status' ? 'on' : ''}">By status</button><button data-v="custom" class="${S.colorMode === 'custom' ? 'on' : ''}">Per house</button></div></label>
        <label class="muted">Default view<div class="seg" data-seg="view" style="margin-top:6px"><button data-v="list" class="${S.view === 'list' ? 'on' : ''}">List</button><button data-v="grid" class="${S.view === 'grid' ? 'on' : ''}">Icons</button></div></label></div>

      <div class="card2"><h3>Rating weights</h3>
        <p>How much each criterion counts in the overall score. 1 = normal, 0 = ignore, 3 = very important.</p>
        <div>${CRIT.map(([k, l]) => `<div class="wrow"><span>${l}</span><div class="step"><button data-w="${k}" data-dw="-1" aria-label="Less">−</button><b>${S.weights[k] ?? 1}</b><button data-w="${k}" data-dw="1" aria-label="More">+</button></div></div>`).join('')}</div></div>

      <div class="card2"><h3>Data</h3>
        <div class="links" style="margin:0"><button class="btn" data-act="export">Export backup</button><label class="btn" style="cursor:pointer">Import backup<input id="s-import" type="file" accept="application/json" hidden></label></div>
        ${installEvt ? '<div class="links" style="margin:0"><button class="btn dark" data-act="install">Install app</button></div>' : '<p>To install: browser menu → “Add to Home screen” / “Install app”.</p>'}</div>
    </div>`;
}
function setSync(state, msg, err) {
  syncState = state; updateSubline();
  const s = $('#syncStatus'); if (s) { s.textContent = msg; s.classList.toggle('err', !!err); }
}

/* ============ Google Sheets sync ============ */
let syncTimer = null, syncing = false;
function queueSync() { if (!S.sheetUrl) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, 1500); }
function mergeIn(list) {
  const map = new Map(H.map(h => [h.id, h])); let changed = false;
  for (const r of list || []) {
    if (!r || !r.id) continue; const n = normalize(r), c = map.get(n.id);
    if (!c || n.updatedAt > c.updatedAt) { map.set(n.id, n); changed = true; }
  }
  H = [...map.values()]; return changed;
}
async function sync(manual) {
  if (!S.sheetUrl) return; if (syncing) return; syncing = true;
  setSync('syncing…', 'Syncing…');
  try {
    const res = await fetch(S.sheetUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'sync', secret: S.secret, houses: H }) });
    const j = await res.json();
    if (j.error) throw new Error(j.error);
    mergeIn(j.houses); S.lastSync = now(); store('hh.houses', H); saveSettings();
    setSync('synced', 'Last synced ' + new Date(S.lastSync).toLocaleString('en-IN'));
    renderHouses(); renderSummary();
    if (manual) toast('Synced with Google Sheet');
  } catch (e) {
    const off = !navigator.onLine;
    setSync(off ? 'offline' : 'sync error', off ? 'Offline — changes are saved here and will sync later.' : 'Sync failed: ' + e.message, !off);
    if (manual) toast(off ? 'Offline' : 'Sync failed — check URL and secret');
  } finally { syncing = false; }
}

/* ============ global events ============ */
function switchTab(t) {
  document.body.dataset.tab = t;
  $$('.tab').forEach(s => s.classList.toggle('active', s.id === 'tab-' + t));
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  if (t === 'houses') renderHouses(); if (t === 'summary') renderSummary(); if (t === 'settings') renderSettings();
  scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const tb = e.target.closest('#tabbar button'); if (tb) return switchTab(tb.dataset.tab);
  if (e.target.closest('#fab')) return openForm();
  const f = e.target.closest('[data-filter]'); if (f) { S.filter = f.dataset.filter; saveSettings(); return renderHouses(); }
  const op = e.target.closest('[data-open]'); if (op) return openDetail(op.dataset.open);
  const c = e.target.closest('.card[data-id]');
  if (c && $('#tab-houses').contains(c)) {
    const id = c.dataset.id;
    if (!cmp) return openDetail(id);
    cmp = cmp.includes(id) ? cmp.filter(x => x !== id) : [...cmp, id];
    if (cmp.length === 2) { const [a, b] = cmp.map(byId); cmp = null; renderHouses(); return openCompare(a, b); }
    return renderHouses();
  }
  const w = e.target.closest('[data-w]');
  if (w) { const k = w.dataset.w, v = Math.max(0, Math.min(3, (S.weights[k] ?? 1) + +w.dataset.dw)); S.weights[k] = v; saveSettings(); renderSettings(); renderHouses(); renderSummary(); return; }
  const sg = e.target.closest('#tab-settings [data-seg] button');
  if (sg) { S[sg.parentElement.dataset.seg] = sg.dataset.v; saveSettings(); renderSettings(); renderHouses(); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  switch (a.dataset.act) {
    case 'compare': cmp = cmp ? null : []; renderHouses(); break;
    case 'view': S.view = S.view === 'list' ? 'grid' : 'list'; saveSettings(); renderHouses(); break;
    case 'sort': openSort(); break;
    case 'sum-all': sumAll = !sumAll; renderSummary(); break;
    case 'm-prev': sumMonth = new Date(sumMonth.getFullYear(), sumMonth.getMonth() - 1, 1); renderSummary(); break;
    case 'm-next': sumMonth = new Date(sumMonth.getFullYear(), sumMonth.getMonth() + 1, 1); renderSummary(); break;
    case 'sync-now':
      S.sheetUrl = $('#s-url').value.trim(); S.secret = $('#s-secret').value.trim(); saveSettings();
      if (!safeUrl(S.sheetUrl)) { toast('Enter a valid https:// Web app URL'); break; }
      sync(true); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(H, null, 2)], { type: 'application/json' });
      const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = `househunt-${localISO(now())}.json`; l.click(); URL.revokeObjectURL(l.href); break;
    }
    case 'install': installEvt?.prompt(); installEvt = null; renderSettings(); break;
  }
});
document.addEventListener('change', async e => {
  if (e.target.id !== 's-import') return;
  try {
    const list = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(list)) throw 0;
    const before = H.length; mergeIn(list); persist(); renderHouses(); renderSummary();
    toast(`Imported ${H.length - before} new house(s)`);
  } catch { toast('That file is not a valid backup'); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
addEventListener('online', () => sync());

/* ============ init ============ */
renderHouses(); renderSummary(); renderSettings();
if (S.sheetUrl) sync();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
