// Pulso — demo versions.
// V1: Pavel's shortlist per funnel step (paid members, no free trial).
// V2: strictly the two goals of the role (own activation, own membership management).
// Full: everything prototyped (growth.js + features.js as they were).
window.PULSO_VERSIONS = api => {
const { S, ACT, SHEETS, VIEWS, HOOKS, esc, ui, render, renderSheet, push, toast, openSheet, saveMe, classesOn, findItem, usage, plan, dur, V, distTxt, hash, toHM, today0, ymd, parseYmd, dmy, eur, addDays, F, G } = api;
const $ = s => document.querySelector(s);
const timers = () => api.timers || (api.timers = []);
const later = (fn, ms) => timers().push(setTimeout(fn, ms));

/* ================= which feature is on in which version ================= */
const ALL = ['gift', 'streak', 'loyalty', 'visited', 'agent', 'winback', 'renewal', 'upsellHome', 'fit', 'checklist', 'fmReward', 'habit', 'ref', 'expect', 'resched', 'because', 'month', 'outHome', 'upProfile', 'support', 'pushSeries', 'reminders'];
const ALLOW = {
  full: new Set(ALL.filter(k => !['month', 'outHome', 'upProfile', 'mgButtons', 'gift', 'streak', 'checklist', 'fmReward'].includes(k))),
  v1: new Set(['expect', 'visited', 'renewal', 'because', 'month', 'outHome', 'upProfile', 'support', 'pushSeries', 'reminders']),
  v2: new Set(['renewal', 'fit', 'checklist', 'habit', 'expect', 'resched', 'reminders']),
};
const on = k => (ALLOW[S.ver] || ALLOW.full).has(k);
window.PULSO_ALLOW = on;
let stored = null; try { stored = localStorage.getItem('pulso.ver'); } catch {}
const hadHash = /demo=/.test(location.hash);
S.ver = ALLOW[stored] ? stored : 'v1';

const member = () => G.member();
// demo member was renamed Alex → Dima; fix saved states from earlier visits
if (S.me && S.me.first === 'Alex' && S.me.last === 'Demo') { S.me.first = 'Dima'; S.me.email = 'dima@demo.test'; saveMe(); }
const monthVisits = () => { const m = ymd(today0()).slice(0, 7); return F.attended().filter(x => x.date.slice(0, 7) === m).length; };
const monthName = () => today0().toLocaleString('en', { month: 'long' });
const left = () => { if (!member()) return null; return Math.max(0, plan(S.me.plan).checkins - usage(null).total); };

/* ================= mobile pushes, shown on a lock screen ================= */
// Nothing is sent automatically: each push is opened on purpose from the cabinet (or the DEMO sheet).
const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const nowM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
function ensureBooking() {
  let b = F.upcoming()[0];
  if (!b && S.me) { const r = F.recs(15).find(x => api.canUse(x.v).ok); if (r) { S.me.bookings.push({ key: r.key, vid: r.v.id, date: r.date, t: r.t, name: r.c.name, cat: r.c.cat }); saveMe(); render(); b = F.upcoming()[0]; } }
  return b && findItem(b.key);
}
const nm = () => S.me ? S.me.first : 'there';
const lastV = () => F.attended().at(-1);
const nextLike = (L, sameVenue) => { if (!L) return null; for (let i = 0; i < 7; i++) { const x = classesOn(i).find(y => y.type === 'class' && y.left && (sameVenue ? y.v.id === L.vid : y.c.cat === L.cat && y.v.id !== L.vid) && !y.booked); if (x) return x; } return null; };
const PUSHES = {
  d1: () => { const rs = F.recs(2); return { when: 'Day 1 after install', title: `${nm()}, we picked classes for you`, body: rs.length ? `${rs.map(x => `${x.c.name} ${F.dayWord(x.d)} ${toHM(x.start)}`).join(' or ')} — based on your answers. ${left() ?? 10} check-ins to use.` : `${left() ?? 10} check-ins to use — start with one class.`, tab: 'home' }; },
  d3: () => { const r = F.recs(1)[0]; return { when: 'Day 3', title: '1,000+ activities in Barcelona are waiting', body: `Already included in what you pay. Top pick for you: ${r ? `${r.c.name} at ${r.v.name}, ${distTxt(r.v)} away` : 'see Home'}.`, ...(r ? { key: r.key } : { tab: 'home' }) }; },
  d7: () => { const r = F.recs(3)[1] || F.recs(1)[0], sl = r && F.slotOf(r.start); return r && { when: 'Day 7', title: 'Your first class is one tap away', body: `${r.c.name} at ${r.v.name}, ${F.dayWord(r.d)} ${toHM(r.start)}${sl ? ` — fits your ${sl.label.toLowerCase()} routine` : ''}.`, key: r.key }; },
  d14: () => { const r = F.recs(4)[2] || F.recs(1)[0], n = left() ?? 10; return r && { when: 'Day 14', title: `${n} check-ins left${member() ? ` until ${dmy(G.renewInfo().date)}` : ' this month'}`, body: `They don't roll over. ${r.c.name} ${F.dayWord(r.d)} at ${toHM(r.start)} is ${distTxt(r.v)} away.`, key: r.key }; },
  d30: () => ({ when: 'Day 30', title: 'Need a hand getting started?', body: 'Tell us what you\'re looking for and we\'ll find it for you. Tap to chat with support.', a: on('support') ? 'support' : null, tab: 'home' }),
  h3: () => { const x = ensureBooking(); return x && { when: '3 hours before', at: x.start - 180, d: x.d, title: `${G.cap(F.dayWord(x.d))} at ${toHM(x.start)}: ${x.c.name}`, body: `${x.v.name} · ${distTxt(x.v)} away. Can't make it? ${on('resched') ? 'Reschedule or cancel' : 'Cancel'} for free until 1 hour before.`, key: x.key }; },
  h1: () => { const x = ensureBooking(); return x && { when: '1 hour before', at: x.start - 60, d: x.d, title: `In 1 hour: ${x.c.name}`, body: 'Leave in about 20 minutes. Your check-in code is ready in the app — show it at reception.', key: x.key }; },
  second: () => { const L = lastV(), booked = new Set(F.upcoming().map(b => b.key)), rs = F.recs(20).filter(x => !booked.has(x.key)), r = nextLike(L) || (L && rs.find(x => x.c.cat === L.cat)) || rs[0], sl = r && F.slotOf(r.start);
    return r && { when: 'Day 1 after the first class', title: `Ready for round two, ${nm()}?`, body: `${r.c.cat === L?.cat ? `More ${L.cat.toLowerCase()} like ${L.name}: ` : 'Picked for your interests: '}${r.c.name} at ${r.v.name}, ${F.dayWord(r.d)} ${toHM(r.start)}${sl ? ` — right in your ${sl.label.toLowerCase()} slot` : ''}.`, key: r.key }; },
  s3: () => { const L = lastV(), v = L && V(L.vid), r = nextLike(L, true) || F.recs(1)[0]; return r && { when: 'Day 3 after the first class', title: v ? `${L.name} at ${v.name} again?` : 'Back for more?', body: `Next one: ${r.c.name} ${F.dayWord(r.d)} at ${toHM(r.start)}. You already know the place and the way there.`, key: r.key }; },
  s7: () => { const L = lastV(), r = F.recs(3)[1] || F.recs(1)[0]; return r && { when: 'Day 7', title: `Keep your body in the loop, ${nm()}`, body: `A week since ${L ? L.name : 'your first class'}. ${r.c.name} at ${r.v.name} ${F.dayWord(r.d)} ${toHM(r.start)} — ${distTxt(r.v)} away, picked for you.`, key: r.key }; },
  s14: () => { const rs = F.recs(3); return { when: 'Day 14', title: `${left() ?? 9} check-ins left — 3 picks for you`, body: rs.length ? rs.map(x => `${x.c.name} ${F.dayWord(x.d)} ${toHM(x.start)}`).join(' · ') : 'They don\'t roll over — pick something this week.', tab: 'home' }; },
  s30: () => { const L = lastV(), r = F.recs(8).find(x => L && x.c.cat !== L.cat) || F.recs(1)[0]; return r && { when: 'Day 30', title: `${L ? L.cat : 'That'} was a good start, ${nm()}`, body: `People who like ${L ? L.cat.toLowerCase() : 'it'} also love ${r.c.cat.toLowerCase()}: ${r.c.name} ${F.dayWord(r.d)} at ${toHM(r.start)}. Or tap to ask us for ideas.`, key: r.key }; },
  comeback: () => { const r = F.recs(1)[0]; return r && { when: '10 days without a visit', title: 'We saved you a spot', body: `${r.c.name} ${F.dayWord(r.d)} at ${toHM(r.start)} · ${r.left} spots left · ${distTxt(r.v)} away.`, key: r.key }; },
};
let LOCK = [];
function showLock(ids, caption) {
  if (!S.me && G.VERS[S.ver]) G.setScenario(G.VERS[S.ver].start);
  LOCK = ids.map(id => PUSHES[id]?.()).filter(Boolean); G.lastLock = LOCK; if (!LOCK.length) return;
  showLockList(LOCK, caption);
  G.track('push_shown', { ids: ids.join(',') });
}
function showLockList(list, caption) {
  LOCK = list;
  LOCK.forEach(n => { S.notes.unshift({ id: Date.now() + Math.random() + '', at: Date.now(), read: false, title: n.title, body: n.body, key: n.key, tab: n.tab, a: n.a }); }); S.notes = S.notes.slice(0, 30); api.persist();
  const at = LOCK[0].at ?? nowM(), day = LOCK[0].d || new Date();
  $('#lock')?.remove();
  $('#app').insertAdjacentHTML('beforeend', `<div id="lock" class="lock"><div class="lk-demo">Mobile push · ${esc(caption || LOCK[0].when)}</div>
    <div class="lk-top"><small>${day.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</small><b>${hm(at)}</b></div>
    <div class="lk-list">${LOCK.map((n, i) => `<button class="lk-n" data-a="lockopen" data-i="${i}"><span class="pi">${api.uif('spark', 16)}</span><span class="pt"><span class="pr"><b>PULSO</b><small>${LOCK.length > 1 ? esc(n.when) : 'now'}</small></span><strong>${esc(n.title)}</strong><em>${esc(n.body)}</em></span></button>`).join('')}</div>
    <button class="lk-x" data-a="lockclose">Tap a notification to open the app · close</button></div>`);
}
ACT.lockclose = () => $('#lock')?.remove();
ACT.lockone = e => { const n = (G.lastLock || [])[+e.dataset.i]; if (!n) return; const keep = G.lastLock; showLockList([n], n.when); G.lastLock = keep; };
ACT.cabpush = e => {
  const x = (G.VERS[S.ver] || G.VERS.full).scen.find(y => y.id === e.dataset.id); if (!x) return;
  if (S.scenId !== x.base) { S._quiet = true; try { G.setScenario(x.base); } finally { S._quiet = false; } G.noCelebrate(); $('#fx')?.classList.remove('show'); timers().splice(0).forEach(clearTimeout); }
  S.sheet = null; S.cabPush = x.id; render(); showLock(x.push, x.push.length > 1 ? (x.push[0] === 'second' ? 'only until the second class is booked' : 'sent only while nothing is booked yet') : x.t);
};
ACT.lockopen = e => { const n = LOCK[+e.dataset.i]; $('#lock')?.remove(); if (!n) return; G.track('push_opened', { title: n.title }); S.sheet = null;
  if (n.a === 'support') return ACT.support(); if (n.key && findItem(n.key)) { S.stack = []; push({ v: 'item', key: n.key }); } else { S.tab = n.tab || 'home'; S.stack = []; render(); } };
const pushSeries = () => showLock(['d1', 'd3', 'd7', 'd14', 'd30'], 'only while nothing is booked yet');
const reminders = () => showLock(['h3', 'h1'], 'reminders before the class');
const secondPush = () => showLock(['second']);
const prevOpen = ACT.openpush;
ACT.openpush = e => { const n = S.notes.find(x => x.id === e.dataset.id); if (n?.a === 'support') { $('#push')?.classList.remove('show'); n.read = true; S.sheet = null; return ACT.support(); } prevOpen(e); };

/* ================= celebration and welcome, per version ================= */
function legendText(mv) {
  const n = S.me ? esc(S.me.first) : '';
  const T = mv <= 1 ? ['You crushed it' + (n ? ', ' + n : '') + '!', 'First class done — that\'s the hardest one. Keep your body in great shape.']
    : mv === 2 ? ['Two for two' + (n ? ', ' + n : '') + '!', 'Second class done — this is how a habit starts. Same time next week?']
    : mv < 5 ? [mv + ' visits this month!', 'You\'re building a real routine. Keep the streak going.']
    : ['Unstoppable' + (n ? ', ' + n : '') + '!', mv + ' visits this month — your body thanks you.'];
  return `<h2>${T[0]}</h2><p>${T[1]}</p>`;
}
function legend(first) {
  const fx = $('#fx'); if (!fx) return;
  const mv = monthVisits(), l = left();
  const conf = Array.from({ length: 36 }, (_, k) => `<i style="--x:${(hash('c' + k) % 100)}%;--d:${(hash('d' + k) % 900) / 1000 + .6}s;--c:${['#0066d3', '#83bef1', '#ffd54a', '#ff7a2e', '#ffffff'][k % 5]};--r:${hash('r' + k) % 360}deg"></i>`).join('');
  fx.innerHTML = `<div class="conf">${conf}</div><div class="cel"><div class="cel-f">${F.flame(84)}</div>
    ${legendText(mv)}
    ${mv <= 1 ? `<div class="cel-fl"><div class="flm-mini big">${Array.from({ length: 4 }, (_, i) => `<i class="${i < 1 ? 'on' : ''}">${i < 1 ? F.flame(14) : ''}</i>`).join('')}<em>${ui('gift', 16)}</em></div><p><b>Every 5 visits in a row = 1 free class.</b> One down, four to go. Visit at least once a week to keep the flame going.</p></div>` : ''}
    <div class="cel-r"><span><b>${mv}</b><small>visit${mv === 1 ? '' : 's'} in ${monthName()}</small></span>${l != null ? `<span><b>${l}</b><small>check-ins left</small></span>` : ''}</div>
    <button class="btn wide" data-a="celnext">Book my next class</button><button class="lnk c" data-a="celclose">Later</button></div>`;
  fx.classList.add('show');
}
api.hook = (name, arg) => {
  if (S.ver === 'full') return false;
  if (name === 'celebrate') {
    if (S.ver === 'v1') { if (monthVisits() <= 1) legend(arg); } else toast('First visit done ✓');
    return true;
  }
  return false;
};

/* ================= home: visits this month, "because you went", used-up upgrade ================= */
function monthCard() {
  if (!on('month') || !S.me) return '';
  const mv = monthVisits(); if (mv !== 1) return ''; // only after the very first class; later visits show just the 🔥 counter
  // the card is the moment right after a visit: other scenarios start with it already seen (flame only)
  if (S._mcBase !== S.scenId) { S._mcBase = S.scenId; if (!/after1$/.test(S.scenId || '')) { S.me.mcSeen = mv; saveMe(); } }
  // shown once per new visit count; after a reload only the flame in the header stays
  if (S._mcShow !== mv) { if (S.me.mcSeen === mv) return ''; S.me.mcSeen = mv; S._mcShow = mv; saveMe(); }
  const l = left(), p = member() ? plan(S.me.plan) : null;
  return `<section class="v1m"><div class="v1m-f">${F.flame(34)}<b>${mv}</b></div><div><b>${mv} visit${mv === 1 ? '' : 's'} in ${monthName()} — you're on a roll!</b><p class="mut">${l != null ? `Keep it up: ${l} of ${p.checkins} check-ins left this month.` : 'Keep it up — your body will thank you.'}</p>${p ? `<div class="meter sm"><i style="width:${Math.min(100, (p.checkins - l) / p.checkins * 100)}%"></i></div>` : ''}</div><p class="demo-n">Demo · shows once after a new visit. <button class="lnk" data-a="demoreload">Refresh the page</button> — only the 🔥 counter at the top right stays.</p></section>`;
}
ACT.demoreload = () => location.reload();
function becauseHTML() {
  if (!on('because') || !S.me) return '';
  const last = F.attended().at(-1); if (!last) return '';
  const v = V(last.vid), now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
  const seen = new Set(F.upcoming().map(b => b.key)), same = [], like = [];
  for (let i = 0; i < 7; i++) for (const y of classesOn(i)) {
    if ((i === 0 && y.start <= nowMin) || seen.has(y.key) || !y.left) continue;
    if (y.v.id === last.vid) { same.push({ ...y, why: [`At ${y.v.name} again`] }); seen.add(y.key); }
    else if (y.c.cat === last.cat) { like.push({ ...y, why: [`Like ${last.name}`] }); seen.add(y.key); }
  }
  const out = [...same.slice(0, 3), ...like].slice(0, 8);
  if (!out.length) return '';
  return `<section class="sec bec"><div class="sh"><h2>Because you went to ${esc(v?.name || last.name)}</h2></div><div class="hs scroll">${out.map(F.fyCard).join('')}</div></section>`;
}
function outCard() {
  if (!on('outHome') || !member() || S.me.cancelAt) return '';
  const p = plan(S.me.plan), u = usage(null).total, hi = G.nextPlan(p.id);
  if (u < p.checkins || !hi) return '';
  return `<section class="fit up home out-c"><div class="fit-i">${ui('bolt', 22)}</div><div><b>You've used all ${p.checkins} check-ins this month</b><p>Don't hold back: ${hi.id} gives you ${hi.checkins} check-ins${hi.plus ? ` + ${hi.plus} Plus visits` : ''} for +${eur(hi.price[S.me.dur] - p.price[S.me.dur])}/month, starting today. Or wait until ${dmy(G.renewInfo().date)}, when yours reset.</p><button class="btn sm" data-a="planto" data-p="${hi.id}" data-src="used_up">Upgrade to ${hi.id}</button></div></section>`;
}
const prevHome = VIEWS.home;
VIEWS.home = t => {
  const h = prevHome(t), block = outCard() + monthCard() + becauseHTML();
  const anchor = '<section class="sec fy"><div class="sh"><h2>For you</h2>';
  return block && h.includes(anchor) ? h.replace(anchor, block + anchor) : h;
};

/* ================= profile: pause / change / cancel, upgrade when running out, support ================= */
const prevProfile = VIEWS.profile;
VIEWS.profile = t => {
  let h = prevProfile(t);
  if (member()) {
    const me = S.me;
    // V1/V2: the membership card is information only; managing lives in the Manage membership row below
    if (S.ver !== 'full') h = h.replace(/(<section class="mcard2">[\s\S]*?)<button class="btn ghost sm" data-a="manage">Manage membership<\/button>(<\/section>)/, '$1$2');
    if (on('upProfile') && G.fit().kind === 'up') h = h.replace(/(<section class="mcard2">[\s\S]*?<\/section>)/, `$1${G.fitCard()}`);
  }
  if (on('month') && S.me && F.attended().length) { const r = inRow(), next = r < 5 ? 5 : r < 10 ? 10 : 0;
    h = h.replace('<nav class="menu">', `<button class="flm-p" data-a="flamesheet">${F.flame(28)}<span><b>${r} in a row</b><small>${r && r % 5 === 0 ? '🎁 Free class earned' : next ? `${next - r} more to a free class` : 'Free classes earned'}</small></span><span class="flm-mini">${Array.from({ length: 5 }, (_, i) => i < 4 ? `<i class="${i < (r && r % 5 === 0 ? 4 : r % 5) ? 'on' : ''}"></i>` : `<em class="${r && r % 5 === 0 ? 'on' : ''}">${ui('gift', 14)}</em>`).join('')}</span>${ui('chev', 18)}</button><nav class="menu">`); }
  if (on('support')) h = h.replace('<nav class="menu">', `<nav class="menu"><button data-a="support">${ui('info', 20)}<span>Help & support</span><em>AI · 24/7</em>${ui('chev', 18)}</button>`);
  return h;
};
const prevCancel = VIEWS.cancel;
VIEWS.cancel = t => { const h = prevCancel(t); return on('support') ? h.replace('<button class="lnk c" data-a="cxkeep">Keep my membership</button></footer>', '<button class="lnk c" data-a="cxkeep">Keep my membership</button><button class="lnk c" data-a="support">Something went wrong? Chat with support</button></footer>') : h; };

/* ================= customer support ================= */
const TOPICS = [
  { id: 'find', t: 'Help me find a class', a: () => 'Sure! Tell me what you feel like — e.g. “yoga tonight”, “something relaxing near me” or “HIIT tomorrow morning”. Or pick one:', find: true },
  { id: 'checkin', t: 'My check-in didn\'t work', a: () => { const l = F.attended().at(-1) || F.upcoming()[0], v = l && V(l.vid); return `Sorry about that${S.me ? `, ${S.me.first}` : ''}! ${v ? `I can see your booking at ${v.name} on ${dmy(parseYmd(l.date))}. ` : ''}I've marked the visit as checked in, so no no-show fee will apply.`; } },
  { id: 'fee', t: 'I was charged a no-show fee', a: () => 'I\'ve checked it: it\'s your first missed class, so I\'ve waived the fee. The refund shows up in 3–5 days. Tip: you can cancel for free until 1 hour before a class.' },
  { id: 'bill', t: 'A question about a payment', a: () => member() ? `Your next payment is ${eur(G.priceNow())} on ${dmy(G.renewInfo().date)} for ${S.me.plan} (${dur(S.me.dur).label.toLowerCase()}). I've sent your last invoice to your email.` : 'Happy to help — which payment is it about?' },
  { id: 'plan', t: 'Pause, change or cancel my plan', a: () => 'You can do all three yourself in a minute — pick one below. If anything doesn\'t work, I\'m right here.', go: true },
  { id: 'venue', t: 'A problem at a venue', a: () => 'Sorry to hear that. Tell me what happened and at which venue — I\'ll pass it on and get back to you here today.' },
];
// the agent also finds classes: category / time-of-day / day words → up to 3 picks
const CATW = { yoga: 'Yoga', pilates: 'Pilates', barre: 'Barre', hiit: 'HIIT', box: 'Boxing', boxing: 'Boxing', swim: 'Swimming', swimming: 'Swimming', cycl: 'Cycling', spin: 'Cycling', spa: 'Spa', sauna: 'Sauna', massage: 'Massage', dance: 'Dance', climb: 'Climbing', run: 'Running', strength: 'Strength', crossfit: 'CrossFit', gym: 'Fitness', relax: ['Yoga', 'Spa', 'Sauna', 'Massage'] };
const FINDW = /\b(find|looking|look for|search|recommend|suggest|want|class|classes|tonight|tomorrow|morning|evening|near)\b/i;
function findClasses(q) {
  q = q.toLowerCase(); const cats = new Set(); Object.entries(CATW).forEach(([k, v]) => { if (q.includes(k)) [].concat(v).forEach(c => cats.add(c.toLowerCase())); });
  const days = /tomorrow/.test(q) ? [1] : /week|weekend/.test(q) ? [0, 1, 2, 3, 4, 5, 6] : [0, 1];
  const [t0, t1] = /morning/.test(q) ? [0, 720] : /lunch|noon/.test(q) ? [690, 870] : /evening|tonight|after work/.test(q) ? [1020, 1440] : [0, 1440];
  const near = /near|close/.test(q), out = [];
  for (const i of days) for (const x of classesOn(i)) { if (x.type !== 'class' || !x.left || x.booked) continue; if (cats.size && !cats.has(x.c.cat.toLowerCase())) continue; if (x.start < t0 || x.start > t1) continue; if (i === 0 && x.start < nowM()) continue; out.push(x); }
  const km = v => { const t = distTxt(v); return t.includes('km') ? parseFloat(t.replace(',', '.')) : parseFloat(t) / 1000; };
  if (near) out.sort((a, b) => km(a.v) - km(b.v));
  const seen = new Set(); return out.filter(x => !seen.has(x.c.name + x.v.id) && seen.add(x.c.name + x.v.id)).slice(0, 3);
}
const pickRow = key => { const x = findItem(key); return x ? `<button class="sup-pick" data-a="item" data-key="${esc(key)}"><b>${esc(x.c.name)}</b><small>${esc(x.v.name)} · ${G.cap(F.dayWord(x.d))} ${toHM(x.start)} · ${distTxt(x.v)}</small>${ui('chev', 16)}</button>` : ''; };
const supMsg = m => m.sys ? `<div class="msg-sys${m.demo ? ' dm' : ''}">${esc(m.sys)}</div>` : m.from === 'me' ? `<div class="msg mine"><p>${esc(m.text)}</p></div>` : m.typing ? `<div class="msg bot"><p class="typing"><i></i><i></i><i></i></p></div>`
  : `<div class="msg bot">${m.who ? `<small class="msg-who">${m.who}</small>` : ''}<p>${esc(m.text)}</p>${m.picks ? `<div class="sup-picks">${m.picks.map(pickRow).join('')}</div>` : ''}${m.find ? `<div class="agc">${['Yoga tonight', 'Something relaxing', 'HIIT tomorrow morning'].map(q => `<button class="chip" data-a="supfind" data-q="${q}">${q}</button>`).join('')}</div>` : ''}${m.go && member() ? `<div class="agc"><button class="chip" data-a="supgo" data-g="pause">Pause</button><button class="chip" data-a="supgo" data-g="plan">Change plan</button><button class="chip" data-a="supgo" data-g="cancel">Cancel</button></div>` : ''}</div>`;
// flame: visits in a row (no week off) → free class at 5 and 10
const inRow = () => {
  const d = F.attended().map(a => parseYmd(a.date)).sort((a, b) => a - b); if (!d.length) return 0;
  if ((today0() - d.at(-1)) / 864e5 > 7) return 0;
  let n = 1; for (let i = d.length - 1; i > 0; i--) { if ((d[i] - d[i - 1]) / 864e5 > 7) break; n++; } return n;
};
const flameCells = r => Array.from({ length: 10 }, (_, i) => { const n = i + 1, g = n % 5 === 0, done = n <= r;
  return g ? `<i class="gift${done ? ' on' : ''}">${ui('gift', 20)}<small>${done ? 'Earned' : '+1 free'}</small></i>` : `<i class="${done ? 'on' : ''}">${done ? F.flame(18) : n}</i>`; }).join('');
SHEETS.flame = () => {
  const r = inRow(), mv = monthVisits(), next = r < 5 ? 5 : r < 10 ? 10 : 0;
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Your flame</h1><div class="rt"></div></header>
  <div class="pg flm"><div class="flm-h">${F.flame(44)}<div><b>${r} in a row</b><small>${mv} visit${mv === 1 ? '' : 's'} this month</small></div></div>
  <p class="flm-t">Every 5th visit in a row is a <b>free class</b> — it doesn't use a check-in.</p>
  <div class="flm-d">${flameCells(r)}</div>
  <p class="flm-t">${next ? `<b>${next - r} more visit${next - r === 1 ? '' : 's'}</b> to your next 🎁 free class.` : '<b>Both free classes earned.</b> The flame keeps going!'}${r >= 5 ? ` <span class="ok">✓ ${r >= 10 ? 2 : 1} free class${r >= 10 ? 'es' : ''} earned</span>` : ''}</p>
  <p class="mut flm-s">Visit at least once a week to keep the flame. A week off starts it again.</p>
  <button class="btn wide" data-a="celnext">Book my next class</button></div>`;
};
ACT.flamesheet = () => { G.track('flame_opened'); openSheet({ v: 'flame' }); };
SHEETS.support = () => { const m = S.sup?.msgs || [];
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Help & support</h1><div class="rt"></div></header>
    <div class="pg sup">${S.sup?.human ? `<div class="sup-h"><span class="sup-av">M</span><div><b>Marta · Pulso support team</b><small><i class="live"></i>${S.sup.joined ? 'In the chat' : 'Request sent · usually replies in about 2 min'}</small></div></div>` : `<div class="sup-h"><span class="sup-av ai">${ui('spark', 18)}</span><div><b>Pulso Assistant</b><small><i class="live"></i>AI · support and finding classes · 24/7</small></div></div>`}
    <p class="demo-n sup-dn">Demo · “Talk to a person” appears only when the agent picks up negative sentiment or a critical issue (health, safety, money dispute), or can't solve it after 2 tries. Try: “this is terrible”.</p>
    <div class="msg bot"><small class="msg-who">Pulso Assistant · AI</small><p>Hi${S.me ? ` ${esc(S.me.first)}` : ''}! What can I help you with?</p></div>
    ${m.length ? '' : `${TOPICS.map(x => `<button class="scn" data-a="suptopic" data-id="${x.id}"><span><b>${x.t}</b></span>${ui('chev', 18)}</button>`).join('')}`}
    <div class="chat">${m.map(supMsg).join('')}</div>
    ${S.sup?.human || !S.sup?.offer ? '' : `<button class="btn ghost sm sup-hum" data-a="suphuman">${ui('user', 16)} Talk to a person</button>`}</div>
    <form class="composer sup-f" id="supform"><input id="sup-in" placeholder="Write a message" autocomplete="off" enterkeyhint="send"><button type="submit" class="ib send" aria-label="Send">${ui('send', 20)}</button></form>`; };
const supScroll = () => { const el = $('#sheet .sheet-in'); if (el) el.scrollTop = el.scrollHeight; };
function say(text, reply) {
  const m = S.sup.msgs; m.push({ from: 'me', text }, { typing: true }); renderSheet(); supScroll();
  later(() => { const i = m.findIndex(x => x.typing); if (i >= 0) m.splice(i, 1, reply()); if (S.sheet?.v === 'support') { renderSheet(); supScroll(); } }, 1100);
}
ACT.support = () => { S.sup = S.sup || { msgs: [] }; G.track('support_opened'); openSheet({ v: 'support' }); };
const AI = 'Pulso Assistant · AI';
const NEG_RE = /\b(terrible|awful|worst|horrible|angry|furious|unacceptable|scam|rip.?off|disappointed|hate|ridiculous|complain|complaint|lawyer|charged twice|double charged|injur|hurt|pain|accident|unsafe|harass|emergency|doctor|sick|stolen|rude)\w*|ужас|отврат|кошмар|обман|травм|больно/i;
// escalation: negative / critical intent, or the agent failed twice → offer a person
function escalate(why) { S.sup.offer = true; S.sup.msgs.push({ sys: `Demo · escalation: ${why} → person offered`, demo: true }); G.track('support_escalation', { why }); }
const failReply = text => { S.sup.fails = (S.sup.fails || 0) + 1; if (S.sup.fails >= 2 && !S.sup.offer) { escalate('agent could not solve it twice'); return { who: AI, text: 'Sorry, I still can\'t sort this out myself. A person from our team can — tap “Talk to a person” below.' }; } return { who: AI, text }; };
const HUMAN_RE = /\b(human|person|people|operator|agent|real|someone|manager|staff)\b|человек|оператор/i;
function toHuman(text) {
  S.sup.human = true; S.sup.joined = false; G.track('support_handoff');
  say(text, () => ({ who: AI, text: 'Sure — I\'ve passed this chat to our support team with everything above, so you won\'t have to repeat yourself.' }));
  later(() => { S.sup.msgs.push({ sys: 'Request sent to a person · Marta usually replies in about 2 min' }); if (S.sheet?.v === 'support') { renderSheet(); supScroll(); } }, 1500);
  later(() => { S.sup.joined = true; S.sup.msgs.push({ sys: 'Marta joined the chat' }, { who: 'Marta · Support team', text: `Hi${S.me ? ` ${S.me.first}` : ''}, Marta here. I've read the chat — how can I help?` }); if (S.sheet?.v === 'support') { renderSheet(); supScroll(); } }, 3600);
}
ACT.suphuman = () => toHuman('Connect me to a person');
ACT.suptopic = e => { const x = TOPICS.find(y => y.id === e.dataset.id); if (!x) return; G.track('support_topic', { topic: x.id }); say(x.t, () => { if (x.id === 'venue') escalate('complaint about a venue'); return { who: AI, text: x.a(), go: x.go, find: x.find }; }); };
const findReply = q => { const r = findClasses(q); return r.length ? { who: AI, text: 'Here\'s what I found. Tap one to book:', picks: r.map(x => x.key) } : failReply('I couldn\'t find a free spot for that right now. Try another time or another type of class.'); };
ACT.supfind = e => say(e.dataset.q, () => findReply(e.dataset.q));
ACT.supgo = e => { const g = e.dataset.g; S.sheet = null; renderSheet(); if (g === 'pause') ACT.pausesheet(); if (g === 'plan') ACT.plans(); if (g === 'cancel') ACT.cancelflow(); };
document.addEventListener('submit', e => { if (e.target.id !== 'supform') return; e.preventDefault(); const i = $('#sup-in'), v = i.value.trim(); if (!v) return; G.track('support_message'); i.value = '';
  if (!S.sup.human && HUMAN_RE.test(v)) return toHuman(v);
  if (!S.sup.human && NEG_RE.test(v)) return say(v, () => { escalate('negative sentiment / critical issue'); return { who: AI, text: 'I\'m really sorry — that shouldn\'t happen. This needs a person from our team: tap “Talk to a person” and I\'ll pass on everything you wrote.' }; });
  if (!S.sup.human && (FINDW.test(v) || Object.keys(CATW).some(k => v.toLowerCase().includes(k)))) return say(v, () => findReply(v));
  say(v, () => S.sup.human ? { who: 'Marta · Support team', text: 'Got it, thanks — I\'m checking now and will reply here. You\'ll also get a push.' } : failReply('I\'m not sure I got that. Could you tell me a bit more — is it about a booking, a payment or your plan?')); });

/* ================= scenarios ================= */
const newMember = (H, o = {}) => H.memberAcct({ start: ymd(today0()), fmDone: false, app: true, ...o });
const ago = n => ymd(addDays(today0(), -n));
const bookFirst = () => { const r = F.recs(15).find(x => x.type !== 'free' && api.canUse(x.v).ok); if (r) ACT.book({ dataset: { key: r.key } }); };
const toProfile = () => { S.tab = 'profile'; };
const S1 = (id, t, s, o) => ({ id, t, s, ...o });
const common = p => ({
  new: S1(p + 'new', 'App opened for the first time', 'Onboarding questions → picks', { me: H => newMember(H), pre: () => { S.prefs = null; S.onbDone = false; S.onb = { step: 0 }; } }),
  home: S1(p + 'home', 'Onboarded, nothing booked', 'Picks on Home', { me: H => newMember(H, { start: ago(1) }) }),
  booked: S1(p + 'booked', 'First class booked', 'Next up, reminders', { me: H => newMember(H, { start: ago(1) }), post: bookFirst }),
  after1: S1(p + 'after1', 'After the 1st class', 'Second visit', { me: H => newMember(H, { start: ago(3), checkins: [H.visit(1, 2)] }), fresh: true }),
  after2: S1(p + 'after2', 'After 2 classes', 'Second visit done', { me: H => newMember(H, { start: ago(7), seenAtt: 1, checkins: [H.visit(6, 2), H.visit(1, 5)] }), keepSeen: true }),
  member: S1(p + 'member', 'Member, mid-month', '5 of 10 check-ins used', { me: H => H.memNow({ checkins: H.thisMonthVisits(5) }), post: toProfile }),
  near: S1(p + 'near', 'Check-ins running out', '8 of 10 used', { me: H => H.memNow({ checkins: H.thisMonthVisits(8) }), post: toProfile }),
  cancel: S1(p + 'cancel', 'Wants to cancel', 'Reason → offer → confirm', { me: H => H.memNow({ checkins: H.thisMonthVisits(3) }) }),
});
const c1 = common('v1'), c2 = common('v2');
c1.home.s = 'Picks on Home, push series after install';
c1.booked.s = 'Reminders 3 h and 1 h before';
c1.after1.s = '“You crushed it”, visits this month, feed from where you went';
c1.after2.s = 'Nothing pops up — just 🔥 2 at the top right';
c1.cancel.post = () => { toProfile(); S.cx = { step: 1 }; S.stack = [{ v: 'cancel' }]; };
c2.home.s = 'Guided first month on Home';
c2.booked.s = 'Checklist, what to expect, reschedule';
c2.after1.s = 'Checklist step 5, “same time next week?”';
c2.cancel.post = () => { toProfile(); S.cx = { step: 1 }; S.stack = [{ v: 'manage' }, { v: 'cancel' }]; };
const v1out = S1('v1out', 'Check-ins used up', '10 of 10 → upgrade on Home', { me: H => H.memNow({ checkins: H.thisMonthVisits(10) }) });
const v2low = S1('v2low', 'Low usage', '1 visit this month — cheaper plan fits', { me: H => H.memberAcct({ start: ago(75), checkins: [H.visit(40, 3), H.visit(33, 4), H.visit(25, 6), ...H.thisMonthVisits(1)] }), post: toProfile });
const v2renew = S1('v2renew', 'Annual term ends in 15 days', 'Notice, renew yearly / monthly / stop', { me: H => H.memberAcct({ dur: 'annual', start: ymd(addDays(H.addMonths(today0(), -12), 15)), checkins: Array.from({ length: 80 }, (_, i) => H.visit(2 + Math.round(i * 4.2), i)) }) });
function register(ver, groups) {
  const list = [];
  for (const [g, items] of groups) { list.push({ g }); for (const x of items) { const it = { ...x, vers: [ver] }; list.push(it); G.XSCEN.push(it); G.CUSTOM[x.id] = it; } }
  return list;
}
const PZ = (id, base, push, t, s, c) => ({ id, base, push, t, s, c });
const V1S = register('v1', [
  ['App install → first booking', [c1.new, c1.home, PZ('p1_series', 'v1home', ['d1', 'd3', 'd7', 'd14', 'd30'], 'Pushes day 1–30', 'After install, until the first booking', 'Sent only while the member has no bookings yet.')]],
  ['First booking → first visit', [c1.booked, PZ('p1_h3', 'v1booked', ['h3'], '3 h before the class', 'Mobile push on the lock screen', 'Sent for every booked class, 3 hours before it starts.'), PZ('p1_h1', 'v1booked', ['h1'], '1 h before the class', 'Mobile push on the lock screen', 'Sent for every booked class, 1 hour before it starts.')]],
  ['First visit → second visit', [c1.after1, PZ('p1_second', 'v1after1', ['second', 's3', 's7', 's14', 's30'], 'Pushes day 1–30 (second visit)', 'After the first class, until the second one is booked', 'Sent only while the second class isn\'t booked yet.'), c1.after2]],
  ['Membership management', [c1.member, c1.near, v1out, c1.cancel]],
]);
const V2S = register('v2', [
  ['Own activation', [c2.new, c2.home, c2.booked, PZ('p2_h3', 'v2booked', ['h3'], '3 h before the class', 'Mobile push on the lock screen', 'Sent for every booked class, 3 hours before it starts.'), PZ('p2_h1', 'v2booked', ['h1'], '1 h before the class', 'Mobile push on the lock screen', 'Sent for every booked class, 1 hour before it starts.'), c2.after1]],
  ['Own membership management', [c2.member, c2.near, v2low, v2renew, c2.cancel]],
]);

/* ================= feature lists for the cabinet ================= */
const sc = id => G.setScenario(id);
const quiet = () => { G.noCelebrate(); $('#fx')?.classList.remove('show'); timers().splice(0).forEach(clearTimeout); };
const salt = () => { const v = V('salt'); if (v?.free?.[0]) G.toItem(`salt|${ymd(today0())}|free|${v.free[0].name}`); };
const V1F = [
  { g: 'App install → first booking' },
  { id: 'v1onb', t: 'Onboarding questions', d: 'Interests, time of day, days, goal, level, reminders opt-in', k: 'First booking', run: () => sc('v1new') },
  { id: 'v1fy', t: 'Offers based on the answers', d: '“For you” block on Home with the reason for each class + a “For you” filter chip in Classes and Venues', k: 'First booking', run: () => { sc('v1home'); G.flash('.fy'); } },
  { id: 'v1series', t: 'Pushes on day 1, 3, 7, 14 and 30', d: 'After install, until the first booking — shown on the lock screen', k: 'First booking', run: () => pushSeries() },
  { g: 'First booking → first visit' },
  { id: 'v1remind3', t: 'Push 3 hours before the class', d: 'Time, place, distance; free cancel until 1 h before', k: 'Show-up rate', run: () => showLock(['h3']) },
  { id: 'v1expect', t: '“Your first visit” card', d: 'On the booked class: arrive early, how check-in works, what to bring', k: 'Show-up rate', run: () => { sc('v1booked'); G.toItem(F.upcoming()[0]?.key); G.flash('.exp'); } },
  { id: 'v1remind1', t: 'Push 1 hour before the class', d: 'When to leave; check-in code is ready', k: 'Show-up rate', run: () => showLock(['h1']) },
  { g: 'First visit → second visit' },
  { id: 'v1legend', t: '“You crushed it!” after the 1st visit', d: 'Right after the first class; the count stays on Home', k: '2nd visit ≤ 30d', run: () => sc('v1after1') },
  { id: 'v1legend2', t: 'Second visit: counter goes up', d: 'No popup after visit 2; then only the flame in the header shows the count', k: '2nd visit ≤ 30d', run: () => sc('v1after2') },
  { id: 'v1because', t: 'Feed based on where you went', d: '“Because you went to …”: same studio, same activity', k: '2nd visit ≤ 30d', run: () => { sc('v1after1'); quiet(); G.flash('.bec'); } },
  { id: 'v1visited', t: '“Visited” filter and tag', d: 'In Classes & Venues: rebook places you\'ve been in one tap', k: '2nd visit ≤ 30d', run: () => { sc('v1after2'); quiet(); S.visitedOnly = true; S.tab = 'classes'; const vs = window.PULSO_VISITED(); for (let i = 0; i < 7; i++) if (classesOn(i).some(x => vs.has(x.v.id))) { S.day = i; break; } render(); G.flash('[data-a=visitedonly]'); } },
  { id: 'v1flame', t: 'Tap the 🔥: visits in a row → free class', d: '5 in a row = 1 free class, 10 = one more; a week off restarts', k: '2nd visit ≤ 30d', run: () => { sc('v1member'); quiet(); S.tab = 'home'; S.stack = []; render(); ACT.flamesheet(); } },
  { id: 'v1second', t: 'Pushes day 1–30 for the second visit', d: 'Day 1, 3, 7, 14, 30 after the first class — stop once the 2nd is booked', k: '2nd visit ≤ 30d', run: () => showLock(['second', 's3', 's7', 's14', 's30'], 'only until the second class is booked') },
  { g: 'Reputation (Trustpilot 3.2: a third of reviews are 1★, support is the #1 complaint)' },
  { id: 'v1support', t: 'Customer support in the app', d: 'AI agent answers and finds classes; a person is offered only on negative / critical intent or after 2 failed tries', k: 'Reputation', run: () => { sc('v1member'); ACT.support(); } },
  { g: 'Membership management' },
  { id: 'v1btns', t: 'Manage membership: pause, change, cancel', d: 'Membership card in Profile is info only; actions are in Manage membership', k: 'Self-service', run: () => { sc('v1member'); S.stack = [{ v: 'manage' }]; render(); } },
  { id: 'v1cancel', t: 'Cancel: reason → offer → cancel', d: 'One offer that matches the reason, then an honest confirm', k: '1st-month cancels', run: () => sc('v1cancel') },
  { id: 'v1down', t: 'Downgrade only when asked', d: 'When you pick a cheaper plan, or say you use it too little', k: '1st-month cancels', run: () => { sc('v1cancel'); S.cx = { step: 2, reason: 'usage' }; render(); } },
  { id: 'v1near', t: 'Running out → upgrade in Profile', d: '8 of 10 check-ins used', k: 'Upsell', run: () => { sc('v1near'); G.flash('.fit.up'); } },
  { id: 'v1out', t: 'Used up → upgrade on Home', d: '“Don\'t hold back” when check-ins hit zero', k: 'Upsell', run: () => { sc('v1out'); G.flash('.out-c'); } },
  { id: 'v1limit', t: 'Upgrade from a locked venue', d: 'Venue not in your plan → “Upgrade to Premium and check in”, with the price difference', k: 'Upsell', run: () => { sc('v1member'); quiet(); salt(); G.flash('.act'); } },
  { g: 'Analytics' },
  { id: 'v1pm', t: 'PM view: funnel & events', d: 'Where this member is in the funnel, tracked events', k: 'All KPIs', run: () => ACT.pmview() },
];
const V2F = [
  { g: 'Own activation' },
  { id: 'v2onb', t: 'Onboarding in the app', d: 'Interests and schedule, asked once', k: 'First booking', run: () => sc('v2new') },
  { id: 'v2fy', t: 'First booking from picks', d: 'Classes that match the answers, bookable from Home', k: 'First booking', run: () => { sc('v2home'); G.flash('.fy'); } },
  { id: 'v2guide', t: 'Guided first month in the app', d: 'Checklist on Home instead of CRM emails: app, booking, visit, 2nd visit, new activity', k: '2nd visit ≤ 30d', run: () => { sc('v2home'); G.flash('.fm'); } },
  { id: 'v2guide2', t: 'First-month steps', d: 'Each step opens the right screen', k: '2nd visit ≤ 30d', run: () => { sc('v2booked'); ACT.fmsheet(); } },
  { id: 'v2remind', t: 'Reminders 3 h and 1 h before', d: 'Mobile pushes, shown on the lock screen', k: 'Show-up rate', run: () => reminders() },
  { id: 'v2expect', t: '“Your first visit” card', d: 'Arrive early, how check-in works, what to bring', k: 'Show-up rate', run: () => { sc('v2booked'); G.toItem(F.upcoming()[0]?.key); G.flash('.exp'); } },
  { id: 'v2resched', t: 'Reschedule instead of no-show', d: 'Move a booking in one tap', k: 'Show-up rate', run: () => { sc('v2booked'); const b = F.upcoming()[0]; if (b) { G.toItem(b.key); ACT.resched({ dataset: { key: b.key } }); } } },
  { id: 'v2habit', t: 'Second visit: “same time next week?”', d: 'One-tap rebooking of the slot you just did', k: '2nd visit ≤ 30d', run: () => { sc('v2after1'); quiet(); G.flash('.habit'); } },
  { g: 'Own membership management' },
  { id: 'v2card', t: 'Membership card in Profile', d: 'Plan, price, usage, next payment, and whether the plan fits', k: '1st-month cancels', run: () => { sc('v2member'); G.flash('.mcard2', 'start'); } },
  { id: 'v2manage', t: 'Manage membership: one place', d: 'Change plan, pause, cancel — with undo', k: 'Self-service', run: () => { sc('v2member'); S.stack = [{ v: 'manage' }]; render(); } },
  { id: 'v2up', t: 'Upgrade: starts today, prorated', d: 'Compared on the venues you actually use', k: 'Plan-change completion', run: () => { sc('v2near'); push({ v: 'planchange', to: 'Premium' }); } },
  { id: 'v2limit', t: 'Upgrade from a locked venue', d: 'Venue not in your plan → upgrade and check in', k: 'Plan-change completion', run: () => { sc('v2near'); salt(); G.flash('.act'); } },
  { id: 'v2down', t: 'Downgrade: from the next renewal', d: 'No charge today, can be undone', k: '1st-month cancels', run: () => { sc('v2low'); push({ v: 'planchange', to: 'Essential' }); } },
  { id: 'v2pause', t: 'Pause: 1–3 months', d: 'No charges while paused, ends early any time', k: '1st-month cancels', run: () => { sc('v2member'); S.stack = [{ v: 'manage' }]; render(); ACT.pausesheet(); } },
  { id: 'v2renew', t: 'Renewal: notice 15 days ahead', d: 'Renew yearly, continue monthly, or don\'t renew', k: 'Renewal rate', run: () => { sc('v2renew'); G.flash('.renew'); } },
  { id: 'v2cancel', t: 'Cancel: the right alternative first', d: 'Reason → pause or other plan → equal-weight confirm, undo', k: '1st-month cancels', run: () => sc('v2cancel') },
  { g: 'Analytics' },
  { id: 'v2pm', t: 'PM view: funnel & events', d: 'Where this member is in the funnel, tracked events', k: 'All KPIs', run: () => ACT.pmview() },
];
G.VERS.v1 = { name: 'V1', sub: 'Funnel shortlist', d: 'One fix per funnel step: sign-up → app → first booking → first visit → second visit, plus support and self-service membership. Paid members, no free trial.', scen: V1S, feats: V1F, start: 'v1home' };
G.VERS.v2 = { name: 'V2', sub: 'Role brief', d: 'Only what the role asks for: own activation with a guided first month in the app, and own membership management — clear, self-service, no dark patterns.', scen: V2S, feats: V2F, start: 'v2home' };
G.VERS.full.start = 'onboarded';
G.VERS.full.feats.splice(G.VERS.full.feats.findIndex(f => f.g === 'Habit & gamification'), 0,
  { g: 'Mobile pushes (lock screen)' },
  { id: 'fpseries', t: 'Day 1, 3, 7, 14, 30 after install', d: 'Until the first booking: check-ins to use, 1,000+ activities, picks', k: 'First booking', run: () => pushSeries() },
  { id: 'fph3', t: '3 hours before the class', d: 'Time, place, distance; free cancel until 1 h before', k: 'Show-up rate', run: () => showLock(['h3']) },
  { id: 'fph1', t: '1 hour before the class', d: 'When to leave; check-in code is ready', k: 'Show-up rate', run: () => showLock(['h1']) },
  { id: 'fpsecond', t: 'Pushes day 1–30 for the second visit', d: 'Day 1, 3, 7, 14, 30 after the first class — stop once the 2nd is booked', k: '2nd visit ≤ 30d', run: () => showLock(['second', 's3', 's7', 's14', 's30'], 'only until the second class is booked') },
  { id: 'fpcomeback', t: 'Comeback after 10 days', d: 'A spot in a class that fits you', k: 'Retention', run: () => showLock(['comeback']) });

if (!stored) { try { localStorage.setItem('pulso.ver', S.ver); } catch {} if (!hadHash) setTimeout(() => { S._quiet = true; G.setScenario('v1new'); S._quiet = false; }, 0); }
};
