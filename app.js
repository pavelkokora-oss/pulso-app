{
const D = window.PULSO_DATA, A = window.PULSO_ART;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ui = A.ui, uif = A.uif;

/* ---------- persistence ---------- */
const KEY = 'pulso.v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const saved = load();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ me: S.me, favs: S.favs, accounts: S.accounts, locBanner: S.locBanner, prefs: S.prefs, onbDone: S.onbDone, notes: S.notes })); } catch {} };

/* ---------- state ---------- */
const emptyF = () => ({ cats: [], onsite: false, online: false, instant: false, free: false, area: null });
const S = {
  tab: 'home', stack: [], sheet: null,
  locBanner: saved.locBanner !== false, venuesView: 'map',
  q: '', f: emptyF(), tf: null, favOnly: false,
  day: 0, tmin: 300, tmax: 1380,
  seg: 'venue', more: {}, catQ: '', mapSel: null, mapMoved: false,
  dur: 'monthly', plan: 'Classic', promo: false, pwShow: false,
  draft: { start: '', title: 'Mr', first: '', last: '', email: '', tax: '', news: false, terms: false },
  errs: {}, login: { email: '', err: '' },
  me: saved.me || null, favs: saved.favs || [], accounts: saved.accounts || {},
  prefs: saved.prefs || null, onbDone: !!saved.onbDone, notes: saved.notes || [], onb: saved.onbDone ? null : { step: 0 }, chat: [],
};
const MAP_FULL = { x: 0, y: 0, w: 1000, h: 903 };
let MV = { x: 120, y: 100, w: 680, h: 760 };

/* ---------- dates ---------- */
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayLabel = i => i === 0 ? 'Today' : `${DOW[addDays(today0(), i).getDay()]} ${addDays(today0(), i).getDate()}`;
const longDate = d => `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
const dmy = d => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toHM = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening'; };
const thisMonth = s => { const d = parseYmd(s), t = new Date(); return d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear(); };

/* ---------- helpers ---------- */
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return h >>> 0; };
const takenOf = (key, spots) => { const r = (hash(key) % 1000) / 1000; return r > .9 ? spots : Math.floor(spots * r * .9); };
const V = id => D.venues.find(v => v.id === id);
const distM = v => { const R = 6371000, r = x => x * Math.PI / 180, c = D.CENTER;
  const a = Math.sin(r(v.lat - c.lat) / 2) ** 2 + Math.cos(r(c.lat)) * Math.cos(r(v.lat)) * Math.sin(r(v.lng - c.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a)); };
const distTxt = v => { const m = distM(v); return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`; };
const kfmt = n => n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n);
const stars = (r, n, big) => `<span class="stars${big ? ' big' : ''}"><b>${r.toFixed(1).replace('.', ',')}</b>${'<i>★</i>'.repeat(5)}<em>(${kfmt(n)})</em></span>`;
const isFav = id => S.favs.includes(id);
const eur = (n, cents) => cents ? `${n.toFixed(2).replace('.', ',')} €` : `${n} €`;
const plan = id => D.plans.find(p => p.id === id);
const dur = id => D.durations.find(d => d.id === id);

/* ---------- classes ---------- */
function openOn(v, d) {
  const dw = d.getDay(), h = v.hours;
  if (/Daily|weather/.test(h)) return true;
  if (dw === 0) return /Sun/.test(h);
  if (dw === 6) return /Sat/.test(h);
  return true;
}
function classesOn(i, venue) {
  const d = addDays(today0(), i), date = ymd(d), out = [];
  for (const v of venue ? [venue] : D.venues) {
    if (!v.classes || !openOn(v, d)) continue;
    for (const c of v.classes) {
      if (c.weekends && ![0, 5, 6].includes(d.getDay())) continue;
      for (const t of c.times) {
        const start = toMin(t);
        if (i === 0 && start <= nowMin()) continue;
        if ([0, 6].includes(d.getDay()) && (start < 540 || start > 840) && !/Daily|weather/.test(v.hours)) continue;
        const key = `${v.id}|${date}|${t}|${c.name}`;
        const booked = !!S.me?.bookings?.some(b => b.key === key);
        const taken = takenOf(key, c.spots);
        const left = Math.max(0, c.spots - taken - (booked ? 1 : 0));
        out.push({ key, v, c, date, d, t, start, end: start + c.dur, left, booked, type: 'class' });
      }
    }
  }
  return out.sort((a, b) => a.start - b.start || a.v.name.localeCompare(b.v.name));
}
function freeOn(i, v) { const d = addDays(today0(), i); return (v.free && openOn(v, d)) ? v.free.map(f => ({ key: `${v.id}|${ymd(d)}|free|${f.name}`, v, c: { name: f.name, cat: f.cat, dur: 0 }, date: ymd(d), d, type: 'free' })) : []; }
function findItem(key) {
  const [vid, date, t, name] = key.split('|'), v = V(vid), i = Math.round((parseYmd(date) - today0()) / 864e5);
  if (t === 'free') { const f = (v.free || []).find(x => x.name === name); return f && { key, v, c: { name: f.name, cat: f.cat, dur: 0 }, date, d: parseYmd(date), type: 'free' }; }
  const c = v.classes.find(x => x.name === name); if (!c) return null;
  const booked = !!S.me?.bookings?.some(b => b.key === key), taken = takenOf(key, c.spots);
  return { key, v, c, date, d: parseYmd(date), t, start: toMin(t), end: toMin(t) + c.dur, left: Math.max(0, c.spots - taken - (booked ? 1 : 0)), booked, type: 'class', past: i < 0 };
}

/* ---------- filtering ---------- */
function venueMatch(v, f = S.f, cls) {
  const q = S.q.trim().toLowerCase();
  if (!cls && S.forYou && S.prefs && window.PULSO_PREF && !window.PULSO_PREF.venue(v)) return false;
  if (S.visitedOnly && !visitedSet().has(v.id)) return false;
  if (q && !(`${v.name} ${v.cats.join(' ')} ${v.district}`.toLowerCase().includes(q))) return false;
  if (f.cats.length && !v.cats.some(c => f.cats.includes(c))) return false;
  if (f.online && !f.onsite) return false;
  if (f.instant && !v.instant) return false;
  if (f.free && !v.free) return false;
  if (S.favOnly && !isFav(v.id)) return false;
  if (f.area) { const a = f.area; if (v.lat < a.s || v.lat > a.n || v.lng < a.w || v.lng > a.e) return false; }
  return true;
}
const venuesList = () => D.venues.filter(v => venueMatch(v)).sort((a, b) => distM(a) - distM(b));
function classList() {
  const q = S.q.trim().toLowerCase();
  return classesOn(S.day).filter(x => {
    if (x.start < S.tmin || x.start > S.tmax) return false;
    const f = { ...S.f, cats: [] };
    if (S.forYou && S.prefs && window.PULSO_PREF && !window.PULSO_PREF.cls(x)) return false;
    if (!venueMatch(x.v, f, true) && !(q && x.c.name.toLowerCase().includes(q))) return false;
    if (S.f.cats.length && !S.f.cats.includes(x.c.cat) && !x.v.cats.some(c => S.f.cats.includes(c))) return false;
    return true;
  });
}
const filtersActive = () => { const f = S.f; return f.cats.length || f.onsite || f.online || f.instant || f.free || f.area; };

/* ---------- membership rules ---------- */
function usage(vid) {
  const all = [...(S.me?.bookings || []), ...(S.me?.checkins || [])].filter(x => thisMonth(x.date) && !x.free);
  return { total: all.length, venue: all.filter(x => x.vid === vid).length };
}
function canUse(v) {
  if (!S.me) return { ok: false, why: 'login' };
  if (giftLeft()) return { ok: true, gift: true };
  if (S.me.trial) return { ok: false, why: 'trial' };
  const lim = v.limits[S.me.plan];
  if (lim == null) return { ok: false, why: 'plan' };
  const u = usage(v.id), p = plan(S.me.plan);
  if (u.venue >= lim) return { ok: false, why: 'venue', lim };
  if (u.total >= p.checkins) return { ok: false, why: 'total' };
  return { ok: true };
}

const giftLeft = () => !!S.me && (!S.me.giftUsed || (S.me.bonus || 0) > 0);
function useGift(entry) { if (!S.me.giftUsed) { S.me.giftUsed = true; entry.free = 'first'; } else { S.me.bonus = (S.me.bonus || 0) - 1; entry.free = 'bonus'; } }
function returnGift(entry) { if (entry?.free === 'first') S.me.giftUsed = false; else if (entry?.free === 'bonus') S.me.bonus = (S.me.bonus || 0) + 1; }
const saveMe = () => { S.accounts[S.me.email] = S.me; persist(); };
/* ---------- reusable bits ---------- */
const heart = (id, cls = '') => `<button class="fav ${cls}${isFav(id) ? ' on' : ''}" data-a="fav" data-id="${id}" aria-label="Save">${ui('heart', 20)}</button>`;
const cardSm = v => `<article class="vc" data-a="venue" data-id="${v.id}"><div class="ph">${A.cover(v.art, hash(v.id) % 3)}${v.plus ? '<span class="plus">Plus</span>' : ''}</div><h3>${esc(v.name)}</h3><p class="mut">${v.cats.slice(0, 3).join(' · ')}</p>${stars(v.rating, v.reviews)}<p class="mut">${esc(v.district)} · ${distTxt(v)}</p></article>`;
const visitedSet = () => ((window.PULSO_ALLOW ? window.PULSO_ALLOW('visited') : true) && window.PULSO_VISITED) ? window.PULSO_VISITED() : new Set();
const visTag = id => visitedSet().has(id) ? `<span class="vis-t">${ui('check', 12)} Visited</span>` : '';
const cardLg = v => `<article class="vl" data-a="venue" data-id="${v.id}"><div class="ph">${A.cover(v.art, hash(v.id) % 3)}${heart(v.id, 'ov')}${v.plus ? '<span class="plus">Plus</span>' : ''}</div><div class="vb"><div class="row"><h3>${esc(v.name)}</h3><span class="mut">${distTxt(v)}</span></div><p class="mut">${v.cats.slice(0, 3).join(' · ')}</p>${stars(v.rating, v.reviews, true)}${visTag(v.id)}</div></article>`;
const classRow = x => `<article class="cr" data-a="item" data-key="${esc(x.key)}"><div class="th">${A.cover(x.v.art, hash(x.c.name) % 3)}</div><div><h3>${esc(x.c.name)}</h3><p>${x.type === 'free' ? 'All day' : `${toHM(x.start)}–${toHM(x.end)}`}</p>${x.v && S.tab === 'classes' && !S.stack.length ? `<p class="mut">${x.v.instant ? `<span class="bolt">${ui('bolt', 13)}</span>` : ''}${esc(x.v.name)} – ${distTxt(x.v)}</p>` : ''}<p class="mut">${ui('tag', 13)} ${esc(x.c.cat)}</p>${S.tab === 'classes' && !S.stack.length ? visTag(x.v.id) : ''}${x.type === 'class' ? `<p class="${x.booked ? 'ok' : x.left ? 'mut' : 'warn'}">${x.booked ? '✓ Booked' : x.left ? `${x.left}/${x.c.spots} spots left` : 'Full'}</p>` : ''}</div></article>`;
const empty = (title, text, btn = 'Reset filters', act = 'resetf') => `<div class="empty">${A.ILL.search}<h2>${title}</h2><p>${text}</p><button class="btn" data-a="${act}">${btn}</button></div>`;
const toggle = (id, on, label, sub) => `<label class="tg"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><input type="checkbox" id="${id}" data-tf="${id.replace('tf-', '')}" ${on ? 'checked' : ''}><i></i></label>`;
const dayStrip = (sel, act) => `<div class="days scroll">${[0, 1, 2, 3, 4, 5, 6].map(i => `<button class="${i === sel ? 'on' : ''}" data-a="${act}" data-i="${i}">${dayLabel(i)}</button>`).join('')}</div>`;
const backBar = (title, act = 'back', right = '') => `<header class="bar"><button class="ib" data-a="${act}" aria-label="Back">${ui('back')}</button><h1>${title}</h1><div class="rt">${right}</div></header>`;
const chipBar = ctx => {
  const f = S.f;
  return `<div class="chips scroll">
    <button class="chip fyc${S.forYou && S.prefs ? ' on' : ''}" data-a="foryou">${ui('spark', 15)} For you</button>
    ${visitedSet().size ? `<button class="chip fyc${S.visitedOnly ? ' on' : ''}" data-a="visitedonly">${ui('check', 15)} Visited</button>` : ''}
    <button class="chip ic${filtersActive() ? ' on' : ''}" data-a="filters" data-ctx="${ctx}" aria-label="Filters">${ui('sliders', 18)}</button>
    <button class="chip ic${S.favOnly ? ' on' : ''}" data-a="favonly" aria-label="Favourites">${ui('heart', 18)}</button>
    ${f.area ? `<button class="chip on" data-a="clrarea">Map area ${ui('close', 14)}</button>` : ''}
    <button class="chip${f.cats.length ? ' on' : ''}" data-a="cats" data-from="chip">${f.cats.length ? `Categories · ${f.cats.length}` : 'Categories'} ${ui('down', 14)}</button>
    <button class="chip${f.onsite || f.online ? ' on' : ''}" data-a="workout">Workout Type ${ui('down', 14)}</button></div>`;
};
const searchBox = () => `<label class="search">${ui('search', 18)}<input id="q" type="search" placeholder="Venues, classes & categories" value="${esc(S.q)}" data-in="q" autocomplete="off"></label>`;

/* ---------- map ---------- */
const LNG0 = 2.110, LNG1 = 2.222, LAT0 = 41.428, LAT1 = 41.352;
const px = (lng, lat) => [((lng - LNG0) / (LNG1 - LNG0)) * 1000, ((LAT0 - lat) / (LAT0 - LAT1)) * 903];
const unpx = (x, y) => [LNG0 + x / 1000 * (LNG1 - LNG0), LAT0 - y / 903 * (LAT0 - LAT1)];
const path = (pts, close) => pts.map(([lng, lat], i) => `${i ? 'L' : 'M'}${px(lng, lat).map(n => n.toFixed(1)).join(' ')}`).join('') + (close ? 'Z' : '');
const GEO = {
  sea: [[2.172, 41.352], [2.170, 41.362], [2.176, 41.370], [2.180, 41.374], [2.186, 41.374], [2.190, 41.376], [2.193, 41.381], [2.198, 41.386], [2.205, 41.392], [2.212, 41.398], [2.218, 41.404], [2.222, 41.407], [2.222, 41.352]],
  parks: [
    [[2.146, 41.366], [2.150, 41.372], [2.158, 41.374], [2.166, 41.372], [2.170, 41.366], [2.166, 41.359], [2.156, 41.357], [2.148, 41.360]],
    [[2.183, 41.389], [2.190, 41.392], [2.193, 41.388], [2.187, 41.384]],
    [[2.110, 41.428], [2.110, 41.405], [2.118, 41.410], [2.128, 41.418], [2.140, 41.424], [2.150, 41.428]],
    [[2.149, 41.414], [2.153, 41.417], [2.157, 41.414], [2.153, 41.411]],
    [[2.160, 41.419], [2.166, 41.422], [2.171, 41.418], [2.165, 41.415]]],
  eixample: [[2.143, 41.385], [2.158, 41.376], [2.172, 41.385], [2.187, 41.389], [2.195, 41.398], [2.187, 41.405], [2.172, 41.402], [2.158, 41.400], [2.145, 41.393]],
  roads: [
    [[2.110, 41.383], [2.125, 41.386], [2.143, 41.392], [2.160, 41.396], [2.172, 41.399], [2.187, 41.403], [2.200, 41.406], [2.216, 41.410], [2.222, 41.412]],
    [[2.110, 41.365], [2.135, 41.372], [2.149, 41.375], [2.164, 41.386], [2.175, 41.395], [2.187, 41.403], [2.205, 41.414], [2.222, 41.424]],
    [[2.149, 41.375], [2.163, 41.375], [2.177, 41.376]],
    [[2.187, 41.403], [2.188, 41.415], [2.190, 41.428]],
    [[2.110, 41.396], [2.125, 41.405], [2.140, 41.414], [2.160, 41.422], [2.180, 41.428]],
    [[2.177, 41.376], [2.170, 41.387], [2.163, 41.395], [2.157, 41.401], [2.152, 41.410]],
    [[2.137, 41.360], [2.150, 41.355], [2.165, 41.355]]],
  labels: [['Eixample', 2.166, 41.3915], ['Gràcia', 2.1545, 41.4065], ['Sant Martí', 2.2045, 41.4025], ['Sants', 2.1355, 41.3725], ['Les Corts', 2.1265, 41.3885], ['Sarrià', 2.1215, 41.4045], ['Ciutat Vella', 2.1745, 41.3815], ['Montjuïc', 2.157, 41.3655], ['Poblenou', 2.1985, 41.3955], ['Horta', 2.168, 41.4245]],
};
function mapSVG({ vb, pins = [], sel = null, cls = '', you = true }) {
  const P = GEO;
  const lbl = P.labels.map(([t, lng, lat]) => { const [x, y] = px(lng, lat); return `<text x="${x}" y="${y}" class="ml">${t}</text>`; }).join('');
  const [bx, by] = px(2.178, 41.3935);
  const [sx, sy] = px(2.207, 41.372);
  const pinS = Math.max(0.6, vb.w / 520);
  const pinsH = pins.map(v => { const [x, y] = px(v.lng, v.lat), on = v.id === sel;
    return `<g class="pin${on ? ' on' : ''}" data-a="pin" data-id="${v.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(on ? 1.3 : 1) * pinS})"><path d="M0 0c-9-11-15-17-15-25a15 15 0 0 1 30 0c0 8-6 14-15 25z"/><g transform="translate(-8 -33) scale(.67)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${A.icon(v.art).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></g>`; }).join('');
  const [ux, uy] = px(D.CENTER.lng, D.CENTER.lat);
  return `<svg class="map ${cls}" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map of Barcelona">
    <defs><pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h14v14" fill="none" stroke="var(--m-street)" stroke-width="1.2"/></pattern></defs>
    <rect x="-500" y="-500" width="2000" height="1900" class="m-land"/>
    <path d="${path(P.eixample, 1)}" fill="url(#grid)"/>
    ${P.parks.map(p => `<path d="${path(p, 1)}" class="m-park"/>`).join('')}
    <path d="${path(P.sea, 1)}L1500 1400L1500 -500Z" class="m-sea" transform="translate(0 0)"/>
    ${P.roads.map(r => `<path d="${path(r)}" class="m-road"/>`).join('')}
    ${lbl}<text x="${bx}" y="${by}" class="mbig">Barcelona</text><text x="${sx}" y="${sy}" class="ml sea-l">Mar Mediterrània</text>
    ${you ? `<circle cx="${ux}" cy="${uy}" r="${18 * pinS}" class="you-h"/><circle cx="${ux}" cy="${uy}" r="${7 * pinS}" class="you"/>` : ''}
    ${pinsH}</svg>`;
}
const inView = v => { const [x, y] = px(v.lng, v.lat); return x >= MV.x && x <= MV.x + MV.w && y >= MV.y && y <= MV.y + MV.h; };

/* ---------- views ---------- */
const VIEWS = {
  home() {
    const tr = D.venues.filter(v => v.trending).sort((a, b) => distM(a) - distM(b));
    const soon = classesOn(0).slice(0, 8);
    const soonList = soon.length ? soon : classesOn(1).slice(0, 8);
    return `<header class="top"><h1>${greeting()}${S.me ? `, ${esc(S.me.first)}` : ''}</h1><span class="logo">${logo()}</span></header>
    ${S.locBanner ? `<div class="banner"><span class="bi">${ui('nav', 18)}</span><div><b>Enable Location Permissions</b><p>Get personalized recommendations for venues and classes near you.</p><button class="lnk" data-a="shareloc">Share My Location</button></div><button class="ib sm" data-a="hidebanner" aria-label="Dismiss">${ui('close', 18)}</button></div>` : ''}
    <section class="sec"><div class="sh"><h2>Trending in Barcelona</h2><button class="ib sm" data-a="toast" data-t="Most booked venues near you this week" aria-label="Info">${ui('info', 18)}</button></div><div class="hs scroll">${tr.map(cardSm).join('')}</div></section>
    <section class="sec"><div class="sh"><h2>${soon.length ? 'Starting soon' : 'Tomorrow'}</h2><button class="lnk" data-a="tab" data-tab="classes">See all</button></div><div class="hs scroll">${soonList.map(x => `<article class="cs" data-a="item" data-key="${esc(x.key)}"><div class="ph">${A.cover(x.v.art, hash(x.c.name) % 3)}<span class="time">${toHM(x.start)}</span></div><h3>${esc(x.c.name)}</h3><p class="mut">${esc(x.v.name)}</p><p class="mut">${x.left ? `${x.left} spots left` : 'Full'} · ${distTxt(x.v)}</p></article>`).join('')}</div></section>
    ${S.me ? '' : `<section class="sec"><button class="promo" data-a="plans"><span><small>Memberships in Barcelona</small><b>One membership. Hundreds of venues.</b><em>From 24 € / month</em></span>${ui('chev')}</button></section>`}
    <section class="sec"><div class="sh"><h2>Wellness & recovery</h2></div><div class="hs scroll">${D.venues.filter(v => v.cats.some(c => ['Spa', 'Sauna', 'Massage', 'Recovery', 'Cryotherapy', 'Yoga'].includes(c))).map(cardSm).join('')}</div></section>`;
  },
  venues() {
    const m = S.venuesView === 'map';
    const seg = `<div class="vseg"><button class="${m ? '' : 'on'}" data-a="vview" data-v="list">${ui('list', 16)} List</button><button class="${m ? 'on' : ''}" data-a="vview" data-v="map">${ui('map', 16)} Map</button></div>`;
    const top = `<div class="stick">${searchBox()}${chipBar('venues')}${seg}</div>`;
    if (m) return top + `<div id="results" class="mapwrap">${RESULTS.venuesMap()}</div>`;
    return top + `<div id="results">${RESULTS.venues()}</div>`;
  },
  classes() {
    return `<div class="stick">${searchBox()}${chipBar('classes')}
      <div class="range"><span id="tmin">${toHM(S.tmin)}</span><div class="dual"><div class="trk"><i id="tfill"></i></div><input type="range" id="rmin" min="300" max="1380" step="15" value="${S.tmin}" aria-label="Earliest start"><input type="range" id="rmax" min="300" max="1380" step="15" value="${S.tmax}" aria-label="Latest start"></div><span id="tmax">${toHM(S.tmax)}</span></div>
      ${dayStrip(S.day, 'day')}</div><div id="results">${RESULTS.classes()}</div>`;
  },
  checkin() {
    if (!S.me) return `<div class="gate">${A.ILL.login}<h2>You have to log in</h2><p>Get access to hundreds of sports venues and wellness facilities in your city with just one membership.</p><button class="btn" data-a="login">Log in</button><button class="btn ghost" data-a="plans">See memberships</button></div>`;
    const p = plan(S.me.plan) || { id: 'Free trial', checkins: 2 }, u = usage(null), up = (S.me.bookings || []).filter(b => b.date >= ymd(today0())).sort((a, b) => (a.date + a.t).localeCompare(b.date + b.t));
    const hist = (S.me.checkins || []).filter(c => thisMonth(c.date)).slice().reverse();
    return `<header class="top"><h1>Check-in</h1></header>
      <section class="qrcard"><div class="qr">${qr(S.me.email)}</div><div><b>${esc(S.me.first)} ${esc(S.me.last)}</b><p class="mut">${p.id} · ${S.me.trial ? 'since' : 'member since'} ${dmy(parseYmd(S.me.start))}</p><p class="mut">Show this code at the reception, or scan the venue's code.</p></div></section>
      <section class="sec"><div class="sh"><h2>This month</h2><span class="mut">${u.total} / ${p.checkins} check-ins</span></div><div class="meter"><i style="width:${Math.min(100, u.total / p.checkins * 100)}%"></i></div></section>
      <section class="sec"><div class="sh"><h2>Upcoming</h2></div>${up.length ? up.map(b => { const x = findItem(b.key); return x ? classRow(x) : ''; }).join('') : `<p class="mut pad">No bookings yet. <button class="lnk" data-a="tab" data-tab="classes">Find a class</button></p>`}</section>
      <section class="sec"><div class="sh"><h2>Visits</h2></div>${hist.length ? hist.map(c => { const v = V(c.vid); return `<div class="hrow" data-a="venue" data-id="${v.id}"><span class="hi">${A.icon(v.art, 18)}</span><span><b>${esc(v.name)}</b><small>${longDate(parseYmd(c.date))} · ${esc(c.name)}</small></span></div>`; }).join('') : '<p class="mut pad">No visits this month yet.</p>'}</section>`;
  },
  profile() {
    if (!S.me) return `<div class="gate">${A.ILL.profile}<h2>Let's get active together!</h2><p>Log in to manage your membership profile and easily book your favourite classes and workouts.</p><button class="btn" data-a="login">Log in</button><button class="btn ghost" data-a="plans">Become a member</button></div>`;
    const p = plan(S.me.plan), d = dur(S.me.dur), renew = addDays(parseYmd(S.me.start), 0); renew.setMonth(renew.getMonth() + 1);
    while (renew < today0()) renew.setMonth(renew.getMonth() + 1);
    return `<header class="top"><h1>Profile</h1></header>
      <section class="me"><span class="av">${esc((S.me.first[0] || '') + (S.me.last[0] || ''))}</span><div><b>${esc(S.me.first)} ${esc(S.me.last)}</b><p class="mut">${esc(S.me.email)}</p></div></section>
      <section class="mcard"><small>Your membership</small><b>${p.id}</b><p>${d.label} · ${eur(p.price[S.me.dur])} / month</p><p>${p.checkins} check-ins per month${p.plus ? ` · ${p.plus} Plus` : ''}</p><p class="ren">Renews on ${dmy(renew)}</p></section>
      <nav class="menu">
        <button data-a="favlist">${ui('heart', 20)}<span>Favourites</span><em>${S.favs.length}</em>${ui('chev', 18)}</button>
        <button data-a="tab" data-tab="checkin">${ui('qr', 20)}<span>Bookings & check-ins</span><em>${usage(null).total}</em>${ui('chev', 18)}</button>
        <button data-a="plans">${ui('tag', 20)}<span>Memberships & prices</span>${ui('chev', 18)}</button>
        <button data-a="toast" data-t="Corporate offers: enter your work email on any venue page">${ui('brief', 20)}<span>Corporate plan</span>${ui('chev', 18)}</button>
        <button data-a="logout">${ui('logout', 20)}<span>Log out</span></button></nav>
      <p class="mut pad small">Pulso demo · data is stored only on this device. <button class="lnk" data-a="wipe">Delete demo account</button></p>`;
  },
  venue({ id }) {
    const v = V(id), cls = v.classes ? v.classes.reduce((n, c) => n + c.times.length, 0) * 5 : 0;
    const seg = S.seg, lim = v.limits;
    const btnLbl = v.free && v.classes ? 'Schedule' : v.free ? 'Free Training' : v.classes ? 'Classes' : '';
    const [vx, vy] = px(v.lng, v.lat);
    const can = S.me && v.free ? canUse(v) : null;
    const checkedToday = S.me?.checkins?.some(c => c.vid === v.id && c.date === ymd(today0()));
    return `<div class="gal-wrap"><div class="gal scroll" id="gal">${[0, 1, 2].map(i => `<div class="gi">${A.cover(v.art, (hash(v.id) + i) % 3)}</div>`).join('')}</div>
      <button class="ib fl l" data-a="back" aria-label="Back">${ui('back')}</button><div class="fl r"><button class="ib" data-a="share" aria-label="Share">${ui('share', 20)}</button>${heart(v.id, 'ib')}</div><span class="cnt" id="gcnt">1/3</span></div>
      <div class="pg">
      <h1 class="ttl">${esc(v.name)}</h1>${stars(v.rating, v.reviews, true)}
      ${v.plus ? '<p class="plusnote">Plus venue · available on Premium and Max</p>' : ''}
      <section class="blk"><h2>About This Venue</h2><p class="${S.more.about ? '' : 'clamp'}">${esc(v.about)}</p><button class="lnk" data-a="more" data-k="about">${S.more.about ? 'Read Less' : 'Read More'}</button></section>
      <section class="blk"><h2>More Information</h2><p class="ir">${uif('pin', 20)} ${esc(v.addr)}</p><p class="ir">${ui('clock', 18)} ${esc(v.hours)}</p></section>
      <section class="blk"><h2>Available activities</h2><div class="tags">${v.cats.map(c => `<span>${c}</span>`).join('')}</div></section>
      <section class="blk"><h2>Important Info</h2><p>${esc(v.info)}</p></section>
      <section class="blk"><h2>Visit Limits</h2><div class="seg"><button class="${seg === 'venue' ? 'on' : ''}" data-a="seg" data-s="venue">This Venue</button><button class="${seg === 'group' ? 'on' : ''}" data-a="seg" data-s="group">Partner Group</button></div>
        <div class="lims">${D.plans.map(p => { const n = lim[p.id]; const val = n == null ? 'not available' : `${seg === 'group' ? n + (n < 8 ? 2 : 4) : n} / month`; return `<div class="${n == null ? 'na' : ''}${S.me?.plan === p.id ? ' mine' : ''}"><span>${p.id}${S.me?.plan === p.id ? ' · yours' : ''}</span><span>${val}</span></div>`; }).join('')}</div>
        <p class="note">${ui('info', 14)} ${seg === 'group' ? 'Limit shared across all locations of this partner.' : 'Additional check-in limits may apply for certain classes or activities.'}</p>
        <button class="corp" data-a="corp">${ui('brief', 20)}<span><b>Corporate plan</b><u>Enter your work email</u> to see your company specific offer.</span></button></section>
      <section class="blk"><h2>Location</h2><div class="mini">${mapSVG({ vb: { x: vx - 200, y: vy - 120, w: 400, h: 240 }, pins: [v], you: true })}</div><p>${esc(v.addr)}, ${v.zip}, ${esc(v.district)}</p><p class="mut">${distTxt(v)} away</p></section>
      </div>
      <footer class="act">${S.me && v.free && !checkedToday ? `<span>${can.ok ? 'Free training available today' : esc(whyTxt(can))}</span><button class="btn" data-a="checkin" data-id="${v.id}" ${can.ok ? '' : 'disabled'}>Check in</button>` : checkedToday ? `<span class="ok">✓ Checked in today</span><button class="btn ghost" data-a="sched" data-id="${v.id}">${btnLbl}</button>` : `<span>${v.classes ? `${cls}+ classes this week` : 'This venue does not offer classes'}</span>${btnLbl ? `<button class="btn" data-a="sched" data-id="${v.id}">${btnLbl}</button>` : ''}`}</footer>`;
  },
  item({ key }) {
    const x = findItem(key); if (!x) return backBar('Not found');
    const v = x.v, can = canUse(v), isToday = x.date === ymd(today0());
    let foot;
    if (!S.me) foot = `<p class="fc">Your membership is inactive or you need to log in.</p>${x.type === 'class' && x.left && (window.PULSO_ALLOW ? window.PULSO_ALLOW('gift') : true) ? `<button class="btn wide gift" data-a="trial" data-key="${esc(key)}">${ui('gift', 18)} Book your first class free</button>` : ''}<button class="btn ${x.type === 'class' && x.left && (window.PULSO_ALLOW ? window.PULSO_ALLOW('gift') : true) ? 'ghost ' : ''}wide" data-a="login">Log in</button>`;
    else if (x.type === 'class' && x.booked) foot = `<p class="fc ok">✓ You're booked · ${longDate(x.d)}, ${toHM(x.start)}</p><button class="btn ghost wide" data-a="cancel" data-key="${esc(key)}">Cancel booking</button>`;
    else if (x.type === 'free' && S.me.checkins?.some(c => c.vid === v.id && c.date === x.date)) foot = `<p class="fc ok">✓ Checked in today</p>`;
    else if (!can.ok) foot = `<p class="fc">${esc(whyTxt(can))}</p>${can.why === 'plan' || can.why === 'trial' ? `<button class="btn wide" data-a="plans">${can.why === 'trial' ? 'Choose a membership' : 'Upgrade membership'}</button>` : ''}`;
    else if (x.type === 'class' && can.gift) foot = x.left ? `<p class="fc gift-t">${ui('gift', 16)} ${!S.me.giftUsed ? 'Your first class is on us' : 'Uses a free class you earned'} · no check-in used</p><button class="btn wide" data-a="book" data-key="${esc(key)}">Book for free</button>` : `<p class="fc warn">This class is full.</p>`;
    else if (x.type === 'class') foot = x.left ? `<p class="fc">${x.left} of ${x.c.spots} spots left · counts as 1 check-in</p><button class="btn wide" data-a="book" data-key="${esc(key)}">Book</button>` : `<p class="fc warn">This class is full.</p>`;
    else foot = isToday ? `<p class="fc">No booking needed · counts as 1 check-in</p><button class="btn wide" data-a="checkin" data-id="${v.id}" data-name="${esc(x.c.name)}">Check in</button>` : `<p class="fc">Free training is open all day. Check in on the day you visit.</p>`;
    return `<div class="gal-wrap one"><div class="gi">${A.cover(v.art, hash(x.c.name) % 3)}</div><button class="ib fl l" data-a="back" aria-label="Back">${ui('back')}</button><div class="fl r"><button class="ib" data-a="share" aria-label="Share">${ui('share', 20)}</button></div></div>
      <div class="pg"><p class="when">${ui('cal', 18)} ${longDate(x.d)} <span>${ui('clock', 18)} ${x.type === 'free' ? 'All day' : `${toHM(x.start)}–${toHM(x.end)}`}</span></p>
      <h1 class="ttl">${esc(x.c.name)}</h1>
      <section class="blk"><div class="sh"><h2>Venue Details</h2><button class="lnk" data-a="venue" data-id="${v.id}">View More</button></div>
        <div class="vd" data-a="venue" data-id="${v.id}"><div class="th">${A.cover(v.art, 0)}</div><div><b>${esc(v.name)}</b><p>${esc(v.addr)}, ${v.zip}, ${esc(v.district)}</p></div></div>
        <p class="ir">${ui('clock', 18)} ${esc(v.hours)}</p>${stars(v.rating, v.reviews, true)}</section>
      <section class="blk"><h2>Important Info</h2><p>${esc(v.info)}</p></section>
      ${x.type === 'class' ? `<section class="blk"><h2>Good to know</h2><div class="kv"><span>Cancellation period</span><span>1 hrs</span></div><div class="kv"><span>Category</span><span>${esc(x.c.cat)}</span></div><div class="kv"><span>Duration</span><span>${x.c.dur} min</span></div></section>` : ''}
      <section class="blk"><h2>Visit Limits</h2><div class="lims">${D.plans.map(p => { const n = v.limits[p.id]; return `<div class="${n == null ? 'na' : ''}${S.me?.plan === p.id ? ' mine' : ''}"><span>${p.id}</span><span>${n == null ? 'not available' : n + ' / month'}</span></div>`; }).join('')}</div><p class="note">${ui('info', 14)} Additional check-in limits may apply for certain classes or activities.</p></section></div>
      <footer class="act col">${foot}</footer>`;
  },
  plans() {
    const d = dur(S.dur);
    return `${backBar('Memberships')}<div class="pg">
      <p class="city">Sign up in <b>Barcelona</b></p>
      <div class="seg big">${D.durations.map(x => `<button class="${x.id === S.dur ? 'on' : ''}" data-a="dur" data-d="${x.id}">${x.label}</button>`).join('')}</div><p class="dtag">${d.tag}</p>
      ${D.plans.map(p => `<article class="plan${p.popular ? ' pop' : ''}${S.me?.plan === p.id ? ' cur' : ''}">${p.popular ? '<small class="ptag">Most popular</small>' : ''}<h2>${p.id}</h2>
        <p class="price"><b>${eur(p.price[S.dur])}</b><span>/ month<br>billed monthly</span></p>${S.dur !== 'monthly' ? `<p class="save">Save ${p.save[S.dur]}€</p>` : ''}
        <p class="ck">${p.checkins} check-ins*</p>
        ${S.me?.plan === p.id ? '<button class="btn ghost wide" disabled>Your current plan</button>' : `<button class="btn wide" data-a="pickplan" data-p="${p.id}">${S.me ? `Switch to ${p.id}` : `Sign up with ${p.id}`}</button>`}
        <ul><li>${ui('check', 16)} ${p.venues} partner venues</li><li>${ui('check', 16)} Up to ${p.online} live online class check-ins</li><li>${ui('check', 16)} Unlimited video on demand</li>${p.plus ? `<li class="pl">${ui('star', 16)} Up to ${p.plus} Plus check-ins for activities like EMS, padel or cryo – including ${p.massages} massage${p.massages > 1 ? 's' : ''}</li>` : ''}</ul></article>`).join('')}
      <section class="terms"><h3>${d.label} membership terms</h3><ul>${d.terms.map(t => `<li>${t}</li>`).join('')}</ul>${S.dur !== 'monthly' ? `<p class="mut">Your ${d.label.toLowerCase()} membership converts to a monthly membership after it expires.</p>` : ''}<p class="mut small">*All prices include VAT. At partner venues you can check in daily, 4x or 8x per calendar month. Multiple check-ins at the same venue on the same day aren't allowed.</p></section>
      <button class="corp" data-a="corp">${ui('brief', 20)}<span><b>Employee discount</b>Unlock your company's special price for Pulso.</span></button>
      <section class="faq"><h2>Your questions answered</h2>${D.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section></div>`;
  },
  signup() {
    const p = plan(S.plan), d = dur(S.dur), dr = S.draft, e = S.errs;
    const start = dr.start || ymd(today0()), renew = parseYmd(start); renew.setMonth(renew.getMonth() + 1);
    const field = (k, label, type = 'text', ac = '') => `<label class="fld${e[k] ? ' err' : ''}"><span>${label}</span><input id="su-${k}" type="${type}" value="${esc(dr[k])}" data-draft="${k}" ${ac ? `autocomplete="${ac}"` : ''}>${e[k] ? `<em>${e[k]}</em>` : ''}</label>`;
    return `${backBar('Sign up')}<div class="pg">${steps(2)}
      <h1 class="ttl">Sign up in Barcelona</h1>
      <label class="fld"><span>Membership start date</span><input id="su-start" type="date" value="${start}" min="${ymd(today0())}" max="${ymd(addDays(today0(), 30))}" data-draft="start"></label>
      <fieldset class="radios"><legend>Title*</legend>${['Mr', 'Ms', 'Diverse'].map(t => `<label><input type="radio" name="title" id="su-t-${t}" value="${t}" data-draft="title" ${dr.title === t ? 'checked' : ''}><i></i>${t}</label>`).join('')}</fieldset>
      <div class="two">${field('first', 'First name*', 'text', 'given-name')}${field('last', 'Last name*', 'text', 'family-name')}</div>
      ${field('email', 'Email*', 'email', 'email')}
      <label class="fld${e.pw ? ' err' : ''}"><span>Password*</span><div class="pw"><input id="su-pw" type="${S.pwShow ? 'text' : 'password'}" autocomplete="new-password" minlength="8"><button class="ib sm" data-a="pwshow" aria-label="Show password">${ui('eye', 18)}</button></div>${e.pw ? `<em>${e.pw}</em>` : '<small>At least 8 characters</small>'}</label>
      ${field('tax', 'Tax number (optional)')}
      <section class="sum"><h3>Summary</h3><b>${p.id}</b><p>${d.label} membership</p><ul><li>${p.venues} partner venues</li><li>${p.checkins} check-ins</li>${d.terms.slice(0, 2).map(t => `<li>${t}</li>`).join('')}</ul>
        ${S.promo ? `<div class="promo-in"><input id="su-promo" placeholder="Promo or referral code"><button class="btn sm" data-a="promo">Apply</button></div>` : `<button class="lnk" data-a="promoopen">Add promo or referral code</button>`}
        <div class="kv"><span>${p.id} ${d.label} Membership<br><small class="mut">Renews on ${dmy(renew)}</small></span><span>${eur(p.price[S.dur], 1)} / month*</span></div>
        <div class="kv tot"><span>Due today</span><span>${eur(p.price[S.dur], 1)}</span></div><button class="lnk" data-a="plans">Change membership</button></section>
      <label class="cb"><input type="checkbox" id="su-news" data-draft="news" ${dr.news ? 'checked' : ''}><i></i><span>I want to be updated via email about new products, offers and services by Pulso and its partners.</span></label>
      <label class="cb${e.terms ? ' err' : ''}"><input type="checkbox" id="su-terms" data-draft="terms" ${dr.terms ? 'checked' : ''}><i></i><span>I have read and agree to the Terms and Conditions and the Privacy Policy.*</span></label>
      <button class="btn wide" data-a="tosummary">Continue to payment</button></div>`;
  },
  payment() {
    const p = plan(S.plan), d = dur(S.dur);
    return `${backBar('Payment')}<div class="pg">${steps(3)}
      <h1 class="ttl">Payment</h1>
      <section class="sum"><b>${p.id} · ${d.label}</b><p>${esc(S.draft.first)} ${esc(S.draft.last)} · ${esc(S.draft.email)}</p><p>Starts ${dmy(parseYmd(S.draft.start || ymd(today0())))}</p><div class="kv tot"><span>Due today</span><span>${eur(p.price[S.dur], 1)}</span></div></section>
      <fieldset class="paym"><legend>Payment method</legend>${['Card', 'PayPal', 'Apple Pay', 'SEPA direct debit'].map((m, i) => `<label><input type="radio" name="pm" id="pm-${i}" ${i === 0 ? 'checked' : ''}><i></i>${m}</label>`).join('')}</fieldset>
      <div class="demo">${ui('info', 18)}<p>This is a demo. No payment is taken and no card details are collected — the button below just activates the membership on this device.</p></div>
      <button class="btn wide" data-a="pay">Pay ${eur(p.price[S.dur], 1)} (demo)</button></div>`;
  },
  welcome() {
    const p = plan(S.me.plan);
    return `<div class="gate"><span class="okc">${ui('check', 44)}</span><h2>Welcome to Pulso, ${esc(S.me.first)}!</h2><p>Your ${p.id} membership is active from ${dmy(parseYmd(S.me.start))}. ${p.checkins} check-ins per month across Barcelona.</p><button class="btn" data-a="done" data-tab="classes">Find a class</button><button class="btn ghost" data-a="done" data-tab="venues">Explore venues</button></div>`;
  },
};
const whyTxt = c => ({ login: 'Log in to book', plan: 'Not included in your membership', venue: `Monthly limit at this venue reached (${c.lim})`, total: 'All check-ins for this month are used', trial: 'Your free classes are used. Pick a membership to keep going' }[c.why] || '');
const steps = n => `<ol class="steps">${['Select membership', 'Sign up', 'Payment'].map((t, i) => `<li class="${i + 1 < n ? 'done' : i + 1 === n ? 'on' : ''}"><i>${i + 1 < n ? ui('check', 12) : i + 1}</i>${t}</li>`).join('')}</ol>`;
const logo = () => `<svg viewBox="0 0 88 24" height="22" aria-label="Pulso"><path d="M2 13h5l3-8 5 15 3-7h4" fill="none" stroke="#4c9dff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><text x="27" y="18" font-weight="800" font-size="17" fill="currentColor" font-family="Manrope,system-ui,sans-serif">pulso</text></svg>`;
function qr(seed) {
  let h = hash(seed || 'pulso'), cells = '';
  const n = 21, on = (x, y) => { const f = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7; return f(0, 0) || f(n - 7, 0) || f(0, n - 7); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (on(x, y)) { const lx = x % (n - 7) === x ? x : x - (n - 7), ly = y % (n - 7) === y ? y : y - (n - 7); const ring = Math.max(Math.abs(lx - 3), Math.abs(ly - 3)); if (ring === 3 || ring <= 1) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; continue; }
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; if (h % 2) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg viewBox="-1 -1 23 23" shape-rendering="crispEdges"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#15171a">${cells}</g></svg>`;
}

const RESULTS = {
  venues() {
    const l = venuesList();
    if (!l.length) return empty('No results', 'Try adjusting your search or your filters in order to find what you\'re looking for.');
    return `<p class="cnt-l mut">${l.length} venue${l.length > 1 ? 's' : ''}${S.favOnly ? ' in favourites' : ''}${S.forYou && S.prefs ? ' picked for you' : ''}${S.visitedOnly ? ' you\'ve been to' : ''}</p>${l.map(cardLg).join('')}<div class="spacer"></div>`;
  },
  venuesMap() {
    const l = D.venues.filter(v => venueMatch(v, { ...S.f, area: null }));
    const vis = l.filter(inView), sel = S.mapSel && V(S.mapSel);
    return `${mapSVG({ vb: MV, pins: l, sel: S.mapSel, cls: 'big' })}
      <div class="mctl"><button class="ib" data-a="zoom" data-z="0.7" aria-label="Zoom in">${ui('plus', 20)}</button><button class="ib" data-a="zoom" data-z="1.4" aria-label="Zoom out">${ui('minus', 20)}</button><button class="ib" data-a="recenter" aria-label="Center on me">${ui('nav', 18)}</button></div>
      ${S.mapMoved ? `<button class="pill top" data-a="area">Search this area</button>` : ''}
      <div class="msheet"><i class="grab"></i>${sel ? `<div class="msel" data-a="venue" data-id="${sel.id}"><div class="th">${A.cover(sel.art, 0)}</div><div><b>${esc(sel.name)}</b><p class="mut">${sel.cats.slice(0, 3).join(' · ')}</p>${stars(sel.rating, sel.reviews)}<p class="mut">${distTxt(sel)}</p></div></div>` : `<b>${vis.length} venue${vis.length === 1 ? '' : 's'}</b>`}</div>`;
  },
  classes() {
    const l = classList();
    if (!l.length) return empty('No classes found', 'Consider selecting a different day or adjusting the start time slider. You can also change your filters.', 'Reset filters');
    return `<p class="cnt-l mut">${l.length} class${l.length > 1 ? 'es' : ''} · ${S.day === 0 ? 'today' : longDate(addDays(today0(), S.day))}</p>${l.map(classRow).join('')}<div class="spacer"></div>`;
  },
};

/* ---------- sheets ---------- */
const SHEETS = {
  filters({ ctx }) {
    const t = S.tf;
    return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Filters</h1><div class="rt"></div></header><div class="pg">
      <h2 class="fh">Location</h2><button class="frow" data-a="locsheet"><span>${t.area ? 'Map area' : 'Around you'}</span>${ui('chev', 18)}</button>
      <h2 class="fh">Categories</h2><button class="frow" data-a="cats" data-from="filters"><span>${t.cats.length ? `${t.cats.length} categor${t.cats.length > 1 ? 'ies' : 'y'} selected` : 'No category selected'}</span>${ui('chev', 18)}</button>
      <h2 class="fh">Workout Type</h2>${toggle('tf-onsite', t.onsite, 'On-site', 'Show up in person. Do a workout or take a class with other members at the venue.')}${toggle('tf-online', t.online, 'Live Online', 'Enjoy your class in the comfort of your own home. You\'ll just need a device, an internet connection and a space to work out.')}
      <h2 class="fh">More Options</h2>${toggle('tf-instant', t.instant, 'Venues offering instant booking')}${ctx === 'venues' ? toggle('tf-free', t.free, 'Venues offering free training') : ''}</div>
      ${sheetFoot()}`;
  },
  cats({ from }) {
    const q = S.catQ.toLowerCase(), t = S.tf, chip = c => `<button class="chip${t.cats.includes(c) ? ' on' : ''}" data-a="cat" data-c="${c}">${c}</button>`;
    const all = D.ALL.filter(c => c.toLowerCase().includes(q));
    return `<header class="bar">${from === 'filters' ? `<button class="ib txt" data-a="catsback">${ui('back')} Filters</button>` : `<button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button>`}<h1>Categories</h1><div class="rt"><button class="lnk" data-a="catall">${t.cats.length === D.ALL.length ? 'Clear' : 'Select All'}</button></div></header>
      <div class="pg"><label class="search">${ui('search', 18)}<input id="catq" type="search" placeholder="Search" value="${esc(S.catQ)}" data-in="catq"></label>
      <div id="catres">${q ? '' : `<h2 class="fh">Popular</h2><div class="chipw">${D.POPULAR.map(chip).join('')}</div>`}<h2 class="fh">All categories</h2><div class="chipw">${all.map(chip).join('') || '<p class="mut">No category matches.</p>'}</div></div></div>
      ${from === 'filters' ? `<footer class="sf"><button class="lnk" data-a="catreset">Reset All</button><button class="btn" data-a="catsback">Done</button></footer>` : sheetFoot()}`;
  },
  workout() {
    const t = S.tf;
    return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Workout Type</h1><div class="rt"></div></header><div class="pg">${toggle('tf-onsite', t.onsite, 'On-site', 'Show up in person. Do a workout or take a class with other members at the venue.')}${toggle('tf-online', t.online, 'Live Online', 'Enjoy your class in the comfort of your own home.')}</div>${sheetFoot()}`;
  },
  loc() {
    return `<header class="bar"><button class="ib txt" data-a="locback">${ui('back')} Filters</button><h1>Location</h1><div class="rt"></div></header><div class="pg">
      <div class="locs"><button class="${!S.tf.area ? 'on' : ''}" data-a="setloc" data-l="around"><span>${ui('nav', 20)}</span>Around You</button>${S.f.area || S.tf.area ? `<button class="${S.tf.area ? 'on' : ''}" data-a="setloc" data-l="area"><span>${ui('map', 20)}</span>Map area</button>` : `<button data-a="setloc" data-l="map"><span>${ui('map', 20)}</span>Pick on map</button>`}</div>
      <p class="mut">Demo location: Eixample, Barcelona.</p></div>`;
  },
  login() {
    return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Log in</h1><div class="rt"></div></header><div class="pg login">
      <span class="logo big">${logo()}</span>
      <label class="fld${S.login.err ? ' err' : ''}"><span>Email address</span><input id="li-email" type="email" placeholder="you@email.com" value="${esc(S.login.email)}" data-login="email" autocomplete="email"></label>
      <label class="fld"><span>Password</span><div class="pw"><input id="li-pw" type="${S.pwShow ? 'text' : 'password'}" placeholder="••••••" autocomplete="current-password"><button class="ib sm" data-a="pwshow" aria-label="Show password">${ui('eye', 18)}</button></div></label>
      ${S.login.err ? `<p class="errt">${esc(S.login.err)}</p>` : ''}
      <button class="btn wide" data-a="dologin">Log in</button><button class="lnk c" data-a="toast" data-t="Demo: password reset is not available">Forgot Password?</button>
      <div class="or"><span>New to Pulso?</span></div><button class="btn ghost wide" data-a="plans">See memberships</button></div>`;
  },
  sched({ id }) {
    const v = V(id), i = S.schedDay || 0, fr = freeOn(i, v), cl = classesOn(i, v);
    return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>${esc(v.name)}</h1><div class="rt"></div></header>
      ${dayStrip(i, 'sday')}<div class="pg">
      ${fr.length ? `<h2 class="fh">Free Training</h2>${fr.map(classRow).join('')}` : ''}
      ${v.classes ? `<h2 class="fh">Classes</h2>${cl.length ? cl.map(classRow).join('') : '<p class="mut">No more classes on this day.</p>'}` : ''}
      ${!fr.length && !cl.length && !v.classes ? '<p class="mut">Closed on this day.</p>' : ''}</div>`;
  },
  corp() {
    return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Corporate plan</h1><div class="rt"></div></header><div class="pg">
      <p>Many companies in Barcelona pay part of the membership. Enter your work email to see if yours does.</p>
      <label class="fld"><span>Work email</span><input id="corp-email" type="email" placeholder="name@company.com"></label>
      <p id="corp-res" class="mut"></p><button class="btn wide" data-a="corpcheck">Check my company</button></div>`;
  },
};
const sheetFoot = () => { const changed = JSON.stringify(S.tf) !== JSON.stringify(S.f); return `<footer class="sf"><button class="lnk" data-a="reset">Reset All</button><button class="btn" data-a="confirm" ${changed ? '' : 'disabled'}>Confirm</button></footer>`; };

/* ---------- render ---------- */
const scrollPos = {};
let curKey = '';
const keyOf = t => t.v + (t.id || t.key || '');
function topView() { return S.stack.at(-1) || { v: S.tab }; }
function render() {
  const scr = $('#scr');
  if (curKey) scrollPos[curKey] = scr.scrollTop;
  const t = S.onb ? { v: 'onb' } : topView();
  const k = keyOf(t);
  scr.className = 'scr v-' + t.v + (S.stack.length || S.onb ? ' deep' : '');
  scr.innerHTML = VIEWS[t.v](t);
  scr.scrollTop = scrollPos[k] || 0;
  curKey = k;
  $('#tabs').hidden = !!S.stack.length || !!S.onb;
  const TB = [['home', 'home', 'Home'], ['venues', 'pin', 'Venues'], ['classes', 'classes', 'Classes'], ['agent', 'spark', 'Agent'], ['checkin', 'qr', 'Check-in'], ['profile', 'user', 'Profile']].filter(x => x[0] !== 'agent' || (window.PULSO_ALLOW ? window.PULSO_ALLOW('agent') : true));
  $('#tabs').style.gridTemplateColumns = `repeat(${TB.length},1fr)`;
  $('#tabs').innerHTML = TB
    .map(([id, ic, l]) => `<button class="${S.tab === id ? 'on' : ''}" data-a="tab" data-tab="${id}">${uif(ic, 24)}<span>${l}</span></button>`).join('');
  renderSheet();
  afterRender();
  HOOKS.after.forEach(f => f(t));
}
function renderSheet() {
  const sh = $('#sheet');
  if (!S.sheet) { sh.classList.remove('open'); sh.innerHTML = ''; return; }
  sh.innerHTML = `<div class="sheet-in">${SHEETS[S.sheet.v](S.sheet)}</div>`;
  sh.classList.add('open');
}
function refresh() { const r = $('#results'); const t = topView(); if (!r) return render(); r.innerHTML = t.v === 'venues' ? (S.venuesView === 'map' ? RESULTS.venuesMap() : RESULTS.venues()) : RESULTS.classes(); afterRender(); }
function afterRender() {
  const g = $('#gal'); if (g) g.onscroll = () => { const i = Math.round(g.scrollLeft / g.clientWidth); $('#gcnt').textContent = `${i + 1}/3`; };
  const a = $('#rmin'), b = $('#rmax');
  if (a) { const upd = () => { $('#tfill').style.left = ((S.tmin - 300) / 1080 * 100) + '%'; $('#tfill').style.right = (100 - (S.tmax - 300) / 1080 * 100) + '%'; $('#tmin').textContent = toHM(S.tmin); $('#tmax').textContent = toHM(S.tmax); };
    a.oninput = () => { S.tmin = Math.min(+a.value, S.tmax - 60); a.value = S.tmin; upd(); $('#results').innerHTML = RESULTS.classes(); };
    b.oninput = () => { S.tmax = Math.max(+b.value, S.tmin + 60); b.value = S.tmax; upd(); $('#results').innerHTML = RESULTS.classes(); }; upd(); }
  const m = $('.map.big'); if (m) bindMap(m);
}
function bindMap(svg) {
  const pts = new Map(); let start = null, moved = false;
  const scale = () => MV.w / svg.clientWidth;
  svg.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); start = { mv: { ...MV }, pts: new Map(pts) }; moved = false; };
  svg.onpointermove = e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    const s0 = [...start.pts.values()], s1 = [...pts.values()];
    if (s1.length === 1 && s0.length === 1) { const dx = s1[0][0] - s0[0][0], dy = s1[0][1] - s0[0][1]; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; MV.x = start.mv.x - dx * scale(); MV.y = start.mv.y - dy * scale(); }
    else if (s1.length >= 2 && s0.length >= 2) { const d = (p) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); const r = d(s0) / d(s1); moved = true; zoomTo(start.mv, r); }
    if (moved) { try { svg.setPointerCapture(e.pointerId); } catch {} svg.setAttribute('viewBox', `${MV.x} ${MV.y} ${MV.w} ${MV.h}`); }
  };
  const up = e => { pts.delete(e.pointerId); if (moved) { S.mapMoved = true; clampMV(); const keep = S.mapSel; S.mapSel = keep; refresh(); } start = { mv: { ...MV }, pts: new Map(pts) }; };
  svg.onpointerup = up; svg.onpointercancel = up;
  svg.onwheel = e => { e.preventDefault(); zoomTo({ ...MV }, e.deltaY > 0 ? 1.15 : 0.87); svg.setAttribute('viewBox', `${MV.x} ${MV.y} ${MV.w} ${MV.h}`); clearTimeout(bindMap.t); bindMap.t = setTimeout(() => { S.mapMoved = true; refresh(); }, 250); };
}
function zoomTo(from, r) { const w = Math.min(1000, Math.max(120, from.w * r)), h = from.h * (w / from.w); MV = { x: from.x + (from.w - w) / 2, y: from.y + (from.h - h) / 2, w, h }; }
function clampMV() { MV.x = Math.max(-200, Math.min(1000 - MV.w + 200, MV.x)); MV.y = Math.max(-200, Math.min(903 - MV.h + 200, MV.y)); }

/* ---------- navigation ---------- */
const push = t => { scrollPos[keyOf(t)] = 0; S.stack.push(t); S.sheet = null; S.more = {}; render(); };
const back = () => { S.stack.pop(); render(); };
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }
const openSheet = s => { S.sheet = s; renderSheet(); };

/* ---------- actions ---------- */
const ACT = {
  tab: e => { S.tab = e.dataset.tab; S.stack = []; S.sheet = null; render(); },
  venue: e => push({ v: 'venue', id: e.dataset.id }),
  item: e => { S.sheet = null; push({ v: 'item', key: e.dataset.key }); },
  back,
  fav: e => { const id = e.dataset.id; S.favs = isFav(id) ? S.favs.filter(x => x !== id) : [...S.favs, id]; persist(); e.classList.toggle('on', isFav(id)); toast(isFav(id) ? 'Saved to favourites' : 'Removed from favourites'); if (S.favOnly) refresh(); },
  favonly: () => { S.favOnly = !S.favOnly; render(); },
  favlist: () => { S.favOnly = true; S.tab = 'venues'; S.stack = []; S.venuesView = 'list'; render(); },
  hidebanner: () => { S.locBanner = false; persist(); render(); },
  shareloc: () => { S.locBanner = false; persist(); render(); toast('Using demo location: Eixample, Barcelona'); },
  toast: e => toast(e.dataset.t),
  more: e => { S.more[e.dataset.k] = !S.more[e.dataset.k]; render(); },
  seg: e => { S.seg = e.dataset.s; render(); },
  share: () => { const u = location.href; try { navigator.clipboard.writeText(u).then(() => toast('Link copied'), () => toast('Copy the link from the address bar')); } catch { toast('Copy the link from the address bar'); } },
  vview: e => { S.venuesView = e.dataset.v; S.mapSel = null; render(); },
  pin: e => { S.mapSel = S.mapSel === e.dataset.id ? null : e.dataset.id; refresh(); },
  zoom: e => { zoomTo({ ...MV }, +e.dataset.z); clampMV(); S.mapMoved = true; refresh(); },
  recenter: () => { const [x, y] = px(D.CENTER.lng, D.CENTER.lat); MV = { x: x - 280, y: y - 310, w: 560, h: 620 }; S.mapMoved = true; refresh(); },
  area: () => { const svg = $('.map.big'), r = svg.clientWidth / svg.clientHeight; let { x, y, w, h } = MV; const vr = w / h; if (r > vr) { const nh = w / r; y += (h - nh) / 2; h = nh; } else { const nw = h * r; x += (w - nw) / 2; w = nw; }
    const [wl, nt] = unpx(x, y), [el, sb] = unpx(x + w, y + h); S.f.area = { w: wl, e: el, n: nt, s: sb }; S.mapMoved = false; S.venuesView = 'list'; render(); toast('Showing venues in this map area'); },
  clrarea: () => { S.f.area = null; render(); },
  visitedonly: () => { S.visitedOnly = !S.visitedOnly; render(); },
  foryou: () => { if (!S.prefs) return ACT.prefs(); S.forYou = !S.forYou; render(); },
  resetf: () => { S.f = emptyF(); S.q = ''; S.favOnly = false; S.forYou = false; S.visitedOnly = false; S.tmin = 300; S.tmax = 1380; render(); },
  day: e => { S.day = +e.dataset.i; render(); },
  filters: e => { S.tf = JSON.parse(JSON.stringify(S.f)); openSheet({ v: 'filters', ctx: e.dataset.ctx }); },
  cats: e => { if (e.dataset.from !== 'filters') S.tf = JSON.parse(JSON.stringify(S.f)); S.catQ = ''; openSheet({ v: 'cats', from: e.dataset.from, ctx: S.sheet?.ctx || S.tab }); },
  catsback: () => openSheet({ v: 'filters', ctx: S.sheet.ctx }),
  workout: () => { S.tf = JSON.parse(JSON.stringify(S.f)); openSheet({ v: 'workout' }); },
  cat: e => { const c = e.dataset.c, t = S.tf; t.cats = t.cats.includes(c) ? t.cats.filter(x => x !== c) : [...t.cats, c]; renderSheet(); },
  catall: () => { S.tf.cats = S.tf.cats.length === D.ALL.length ? [] : [...D.ALL]; renderSheet(); },
  catreset: () => { S.tf.cats = []; renderSheet(); },
  locsheet: () => openSheet({ v: 'loc', ctx: S.sheet.ctx }),
  locback: () => openSheet({ v: 'filters', ctx: S.sheet.ctx }),
  setloc: e => { const l = e.dataset.l; if (l === 'map') { S.sheet = null; S.tab = 'venues'; S.stack = []; S.venuesView = 'map'; render(); toast('Move the map, then tap “Search this area”'); return; } S.tf.area = l === 'area' ? (S.f.area || S.tf.area) : null; openSheet({ v: 'filters', ctx: S.sheet.ctx }); },
  reset: () => { S.tf = emptyF(); renderSheet(); },
  confirm: () => { S.f = S.tf; S.sheet = null; render(); },
  closesheet: () => { S.sheet = null; S.pwShow = false; renderSheet(); },
  sched: e => { S.schedDay = 0; openSheet({ v: 'sched', id: e.dataset.id }); },
  sday: e => { S.schedDay = +e.dataset.i; renderSheet(); },
  corp: () => openSheet({ v: 'corp' }),
  corpcheck: () => { const v = $('#corp-email').value.trim(); const ok = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v); $('#corp-res').textContent = !ok ? 'Please enter a valid work email.' : /gmail|hotmail|yahoo|outlook|icloud/i.test(v) ? 'This looks like a personal email. Use your work address.' : `No company offer found for ${v.split('@')[1]} yet (demo). Ask your HR team about Pulso.`; },
  login: () => { S.login = { email: S.login.email, err: '' }; S.pwShow = false; openSheet({ v: 'login' }); },
  pwshow: () => { S.pwShow = !S.pwShow; const i = $('#su-pw') || $('#li-pw'); if (i) i.type = S.pwShow ? 'text' : 'password'; },
  dologin: () => { const em = $('#li-email').value.trim().toLowerCase(), pw = $('#li-pw').value; S.login.email = em;
    if (!em || !pw) { S.login.err = 'Enter your email and password.'; return renderSheet(); }
    const acc = S.accounts[em]; if (!acc) { S.login.err = 'No Pulso account with this email on this device. Choose a membership to sign up.'; return renderSheet(); }
    S.me = acc; persist(); S.sheet = null; render(); toast(`Welcome back, ${acc.first}`); },
  logout: () => { S.me = null; persist(); render(); toast('Logged out'); },
  wipe: () => { if (S.me) delete S.accounts[S.me.email]; S.me = null; persist(); render(); toast('Demo account deleted'); },
  plans: () => { S.sheet = null; push({ v: 'plans' }); },
  dur: e => { S.dur = e.dataset.d; render(); },
  pickplan: e => { S.plan = e.dataset.p; if (S.me?.trial) { Object.assign(S.draft, { first: S.me.first, last: S.me.last || '', email: S.me.email, terms: true }); push({ v: 'payment' }); return; } if (S.me) { S.me.plan = S.plan; S.me.dur = S.dur; S.accounts[S.me.email] = S.me; persist(); S.stack.pop(); render(); toast(`Switched to ${S.plan}`); return; } S.errs = {}; push({ v: 'signup' }); },
  promoopen: () => { S.promo = true; render(); },
  promo: () => toast('Promo codes are not active in the demo'),
  tosummary: () => {
    const d = S.draft, e = {}, pw = $('#su-pw').value;
    if (!d.first.trim()) e.first = 'Required'; if (!d.last.trim()) e.last = 'Required';
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(d.email.trim())) e.email = 'Enter a valid email';
    if (pw.length < 8) e.pw = 'At least 8 characters'; if (!d.terms) e.terms = 1;
    S.errs = e; if (Object.keys(e).length) { render(); toast('Please check the highlighted fields'); return; }
    push({ v: 'payment' });
  },
  pay: () => { const d = S.draft, em = d.email.trim().toLowerCase();
    const prev = S.accounts[em] || {};
    S.me = { ...prev, first: d.first.trim(), last: d.last.trim(), email: em, title: d.title, plan: S.plan, dur: S.dur, start: d.start || ymd(today0()), trial: false, bookings: prev.bookings || [], checkins: prev.checkins || [] };
    S.accounts[em] = S.me; persist(); S.draft = { start: '', title: 'Mr', first: '', last: '', email: '', tax: '', news: false, terms: false };
    S.stack = [{ v: 'welcome' }]; render(); },
  done: e => { S.tab = e.dataset.tab; S.stack = []; render(); },
  book: e => { const x = findItem(e.dataset.key), c = canUse(x.v); if (!c.ok) return toast(whyTxt(c));
    const b = { key: x.key, vid: x.v.id, date: x.date, t: x.t, name: x.c.name, cat: x.c.cat }; if (c.gift) useGift(b);
    S.me.bookings.push(b); saveMe(); render(); toast(b.free ? `Booked for free: ${x.c.name}, ${toHM(x.start)}` : `Booked: ${x.c.name}, ${toHM(x.start)}`); HOOKS.booked.forEach(f => f(b)); },
  cancel: e => { returnGift(S.me.bookings.find(b => b.key === e.dataset.key)); S.me.bookings = S.me.bookings.filter(b => b.key !== e.dataset.key); saveMe(); render(); toast('Booking cancelled'); },
  checkin: e => { const v = V(e.dataset.id), c = canUse(v); if (!c.ok) return toast(whyTxt(c));
    if (S.me.checkins.some(x => x.vid === v.id && x.date === ymd(today0()))) return toast('Already checked in here today');
    const ci = { vid: v.id, date: ymd(today0()), t: toHM(nowMin()), name: e.dataset.name || (v.free?.[0]?.name || 'Visit'), cat: v.cats[0] }; if (c.gift) useGift(ci);
    S.me.checkins.push(ci); saveMe(); S.sheet = null; render(); toast(`Checked in at ${v.name}`); HOOKS.attended.forEach(f => f(ci)); },
};

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.closest('.map.big') && el.dataset.a === 'pin') { /* pin tap */ }
  const a = ACT[el.dataset.a]; if (!a) return;
  if (el.tagName === 'BUTTON' || el.dataset.a) e.preventDefault();
  if (el.matches('.fav')) e.stopPropagation();
  a(el, e);
}, true);
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.in === 'q') { S.q = t.value; refresh(); }
  else if (t.dataset.in === 'catq') { S.catQ = t.value; const sh = $('#sheet .sheet-in'); const pos = t.selectionStart; renderSheet(); const n = $('#catq'); n.focus(); n.setSelectionRange(pos, pos); }
  else if (t.dataset.draft) { S.draft[t.dataset.draft] = t.type === 'checkbox' ? t.checked : t.value; if (t.type === 'radio' || t.type === 'checkbox' || t.type === 'date') { if (t.dataset.draft === 'start') render(); } }
  else if (t.dataset.login) S.login[t.dataset.login] = t.value;
  else if (t.dataset.tf) { S.tf[t.dataset.tf] = t.checked; const f = $('#sheet .sf'); if (f) f.outerHTML = sheetFoot(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (S.sheet) ACT.closesheet(); else if (S.stack.length) back(); } if (e.key === 'Enter' && e.target.id === 'li-pw') ACT.dologin(); });

/* ---------- feature modules ---------- */
const HOOKS = { after: [], booked: [], attended: [] };
const API = { S, D, A, VIEWS, SHEETS, ACT, RESULTS, HOOKS, esc, ui, uif, render, renderSheet, refresh, push, back, toast, openSheet, persist, saveMe,
  classesOn, freeOn, findItem, canUse, usage, plan, dur, V, distM, distTxt, stars, hash, toHM, toMin, nowMin, longDate, dayLabel, addDays, today0, ymd, parseYmd, dmy, thisMonth,
  greeting, logo, cardSm, classRow, heart, giftLeft, whyTxt, eur, isFav, dayStrip, backBar, empty, useGift, returnGift };
window.PULSO_FEATURES?.(API);
window.PULSO_GROWTH?.(API);
window.PULSO_VERSIONS?.(API);
/* ---------- boot ---------- */
const hot = window.claude?.hot;
const snap = () => ({ tab: S.tab, stack: S.stack, sheet: S.sheet, f: S.f, tf: S.tf, q: S.q, day: S.day, tmin: S.tmin, tmax: S.tmax, venuesView: S.venuesView, dur: S.dur, plan: S.plan, draft: S.draft, favOnly: S.favOnly, schedDay: S.schedDay, onb: S.onb, chat: S.chat, MV });
function start(d) {
  if (d && d.tab) { Object.assign(S, { ...d, MV: undefined }); if (d.MV) MV = d.MV; }
  render();
  hot?.snapshot?.(snap);
}
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
