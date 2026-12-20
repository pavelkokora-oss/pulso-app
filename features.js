// Pulso — product ideas layer: onboarding, For you, first-class gift, streaks, pushes, agent, gamification.
window.PULSO_FEATURES = api => {
const on = k => (window.PULSO_ALLOW ? window.PULSO_ALLOW(k) : true);
const { S, D, A, VIEWS, SHEETS, ACT, HOOKS, esc, ui, uif, render, renderSheet, push, toast, openSheet, persist, saveMe,
  classesOn, freeOn, findItem, canUse, plan, V, distM, distTxt, stars, hash, toHM, toMin, nowMin, longDate, addDays, today0,
  ymd, parseYmd, thisMonth, greeting, logo, cardSm, giftLeft, whyTxt } = api;
const $ = (s, r = document) => r.querySelector(s);
const TIMERS = api.timers = []; const later = (f, ms) => TIMERS.push(setTimeout(f, ms));

/* ================= preferences model ================= */
const INTERESTS = [
  { id: 'yoga', label: 'Yoga', cats: ['Yoga', 'Hot Yoga', 'Meditation', 'Breathwork'], art: 'yoga' },
  { id: 'fitness', label: 'Gym & fitness', cats: ['Fitness', 'Functional Training', 'Strength'], art: 'dumbbell' },
  { id: 'hiit', label: 'HIIT & CrossFit', cats: ['HIIT', 'Crosstraining', 'Bootcamp'], art: 'kettle' },
  { id: 'swim', label: 'Swimming', cats: ['Swimming', 'Aqua'], art: 'swim' },
  { id: 'spa', label: 'Sauna & spa', cats: ['Sauna', 'Spa', 'Massage', 'Wellness'], art: 'spa' },
  { id: 'pilates', label: 'Pilates & barre', cats: ['Pilates', 'Barre', 'Mobility', 'Stretching'], art: 'barre' },
  { id: 'cycling', label: 'Indoor cycling', cats: ['Cycling', 'Spinning'], art: 'bike' },
  { id: 'boxing', label: 'Boxing', cats: ['Boxing Sports', 'Kickboxing', 'Muay Thai'], art: 'box' },
  { id: 'climb', label: 'Climbing', cats: ['Bouldering', 'Climbing'], art: 'climb' },
  { id: 'dance', label: 'Dance', cats: ['Dance', 'Zumba'], art: 'dance' },
  { id: 'martial', label: 'Martial arts', cats: ['Martial Arts', 'Capoeira', 'Muay Thai'], art: 'martial' },
  { id: 'padel', label: 'Padel', cats: ['Padel', 'Tennis'], art: 'padel' },
  { id: 'recovery', label: 'Recovery', cats: ['Cryotherapy', 'EMS', 'Recovery'], art: 'cryo' },
];
const SLOTS = [
  { id: 'morning', label: 'Morning', sub: '06:00–10:00', from: 360, to: 600, art: 'sun' },
  { id: 'midday', label: 'Lunch break', sub: '11:00–15:00', from: 660, to: 900, art: 'clock' },
  { id: 'evening', label: 'After work', sub: '17:00–21:00', from: 1020, to: 1260, art: 'moon' },
  { id: 'late', label: 'Late', sub: 'after 21:00', from: 1260, to: 1440, art: 'moon' },
];
const DAYS = [{ id: 'weekdays', label: 'Weekdays', sub: 'Mon–Fri' }, { id: 'weekends', label: 'Weekends', sub: 'Sat–Sun' }];
const GOALS = [{ id: 'fit', label: 'Get fitter' }, { id: 'relax', label: 'Relax & de-stress' }, { id: 'weight', label: 'Lose weight' },
  { id: 'strength', label: 'Build strength' }, { id: 'new', label: 'Try new things' }, { id: 'social', label: 'Meet people' }];
const LEVELS = [{ id: 'beg', label: 'Just starting', sub: 'New, or back after a break' }, { id: 'reg', label: 'Regular', sub: '1–2 times a week' }, { id: 'adv', label: 'Very active', sub: '3+ times a week' }];
const DIST = [{ id: 1000, label: 'Within 1 km' }, { id: 3000, label: 'Within 3 km' }, { id: 99999, label: 'Anywhere in Barcelona' }];
const STEPS = ['welcome', 'interests', 'time', 'days', 'goal', 'level', 'notify', 'done'];
const blankPrefs = () => ({ interests: [], slots: [], days: ['weekdays', 'weekends'], goals: [], level: null, dist: 3000, notify: false });

/* ================= recommendations ================= */
const catsOf = p => new Set((p?.interests || []).flatMap(id => INTERESTS.find(i => i.id === id)?.cats || []));
const slotOf = m => SLOTS.find(s => m >= s.from && m < s.to);
const interestFor = cat => INTERESTS.find(i => i.cats.includes(cat));
const dayWord = (d, ru) => { const i = Math.round((d - today0()) / 864e5); return ru ? (i === 0 ? 'сегодня' : i === 1 ? 'завтра' : longDate(d)) : (i === 0 ? 'today' : i === 1 ? 'tomorrow' : longDate(d)); };
const triedCats = () => new Set(attended().map(a => a.cat));
window.PULSO_PREF = {
  venue: v => { const p = S.prefs, cats = catsOf(p); return (!cats.size || v.cats.some(c => cats.has(c))) && distM(v) <= (p?.dist || 3000); },
  cls: x => { const p = S.prefs, cats = catsOf(p), sl = x.start != null ? slotOf(x.start) : null, wd = [0, 6].includes(x.d.getDay()) ? 'weekends' : 'weekdays';
    return (!cats.size || cats.has(x.c.cat) || x.v.cats.some(c => cats.has(c))) && (!p.slots?.length || (sl && p.slots.includes(sl.id))) && (!p.days?.length || p.days.includes(wd)) && distM(x.v) <= (p.dist || 3000); },
};
window.PULSO_VISITED = () => new Set(attended().map(a => a.vid));
const LOY = 10;
const loyalty = () => { const n = attended().length; return { n, prog: n % LOY, earned: Math.floor(n / LOY), left: LOY - (n % LOY) }; };
function scoreItem(x, p) {
  let sc = 0; const why = [];
  const cats = catsOf(p);
  if (cats.has(x.c.cat) || x.v.cats.some(c => cats.has(c))) { sc += 3; why.push((interestFor(x.c.cat) || interestFor(x.v.cats.find(c => cats.has(c))) || { label: x.c.cat }).label); }
  const sl = x.start != null ? slotOf(x.start) : null;
  if (sl && p?.slots?.includes(sl.id)) { sc += 2; why.push(sl.label.toLowerCase()); }
  const wd = [0, 6].includes(x.d.getDay()) ? 'weekends' : 'weekdays';
  if (p?.days?.includes(wd)) sc += 0.6; else if (p) sc -= 1;
  const dm = distM(x.v);
  if (dm <= (p?.dist || 3000)) { sc += 1; if (dm < 1000) why.push(distTxt(x.v)); } else sc -= 1.5;
  const g = p?.goals || [];
  if (g.includes('relax') && /Yoga|Spa|Sauna|Massage|Meditation|Breathwork|Pilates|Stretch/.test(x.c.cat)) sc += 1;
  if (g.includes('strength') && /Strength|Crosstraining|Functional/.test(x.c.cat)) sc += 1;
  if (g.includes('weight') && /HIIT|Cycling|Boxing|Crosstraining|Kickboxing|Dance|Zumba/.test(x.c.cat)) sc += 1;
  if (g.includes('new') && !triedCats().has(x.c.cat)) sc += 0.7;
  if (g.includes('social') && x.c.spots >= 14) sc += 0.4;
  if (p?.level === 'beg' && /Basics|Beginners|Intro|Fundamentals|Flow|Restore/.test(x.c.name)) { sc += 1; why.push('beginner-friendly'); }
  return { sc, why };
}
function recs(n = 8, p = S.prefs) {
  const items = [];
  for (let i = 0; i < 7; i++) for (const x of classesOn(i)) { if (!x.left || x.booked) continue; const r = scoreItem(x, p); items.push({ ...x, i, sc: r.sc - i * 0.15, why: r.why }); }
  items.sort((a, b) => b.sc - a.sc || a.i - b.i || a.start - b.start);
  const seen = new Set(), out = [];
  for (const x of items) { const k = x.v.id + x.c.name; if (seen.has(k)) continue; seen.add(k); out.push(x); if (out.length >= n) break; }
  return out;
}
const upcoming = () => (S.me?.bookings || []).filter(b => !isDone(b)).sort((a, b) => (a.date + a.t).localeCompare(b.date + b.t));

/* ================= attendance, streaks, XP ================= */
function isDone(b) { if (b.attended) return true; const e = parseYmd(b.date); const [h, m] = (b.t || '00:00').split(':').map(Number); e.setHours(h, m + 60); return e < new Date(); }
function attended() {
  if (!S.me) return [];
  const out = (S.me.bookings || []).filter(isDone).map(b => ({ ...b, cat: b.cat || findItem(b.key)?.c.cat }));
  return out.concat(S.me.checkins || []).sort((a, b) => (a.date + (a.t || '')).localeCompare(b.date + (b.t || '')));
}
const weekKey = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ymd(x); };
function streakWeeks() {
  const weeks = new Set(attended().map(a => weekKey(parseYmd(a.date))));
  const w = new Date(today0()); if (!weeks.has(weekKey(w))) { w.setDate(w.getDate() - 7); if (!weeks.has(weekKey(w))) return 0; }
  let n = 0; while (weeks.has(weekKey(w))) { n++; w.setDate(w.getDate() - 7); } return n;
}
const LEVELS_XP = [[0, 'Rookie'], [300, 'Mover'], [800, 'Athlete'], [1600, 'Pro'], [3000, 'Legend']];
function xpInfo() {
  const a = attended(); let xp = 0; const cats = new Set(), venues = new Set();
  a.forEach((x, i) => { xp += 100; if (i === 0) xp += 100; if (x.cat && !cats.has(x.cat)) { xp += 50; cats.add(x.cat); } venues.add(x.vid); if (x.t && toMin(x.t) < 540) xp += 25; });
  xp += streakWeeks() * 50;
  let li = 0; LEVELS_XP.forEach((l, i) => { if (xp >= l[0]) li = i; });
  return { xp, li, level: LEVELS_XP[li][1], prev: LEVELS_XP[li][0], next: LEVELS_XP[li + 1]?.[0], nextName: LEVELS_XP[li + 1]?.[1], cats, venues, count: a.length };
}
const BADGES = [
  { id: 'first', name: 'First step', desc: 'Your first class', ic: () => ui('flame', 22), test: i => i.count >= 1 },
  { id: 'three', name: 'Hat-trick', desc: '3 visits', ic: () => ui('trophy', 22), test: i => i.count >= 3 },
  { id: 'explorer', name: 'Explorer', desc: '3 different activities', ic: () => ui('spark', 22), test: i => i.cats.size >= 3 },
  { id: 'hopper', name: 'City hopper', desc: '5 different venues', ic: () => ui('pin', 22), test: i => i.venues.size >= 5 },
  { id: 'early', name: 'Early bird', desc: 'A class before 09:00', ic: () => A.icon('sun', 22), test: () => attended().some(a => a.t && toMin(a.t) < 540) },
  { id: 'night', name: 'Night owl', desc: 'A class after 20:00', ic: () => ui('moon', 22), test: () => attended().some(a => a.t && toMin(a.t) >= 1200) },
  { id: 'streak', name: 'On a roll', desc: '2-week streak', ic: () => ui('bolt', 22), test: () => streakWeeks() >= 2 },
  { id: 'zen', name: 'Zen mode', desc: '3 yoga or spa visits', ic: () => A.icon('yoga', 22), test: () => attended().filter(a => /Yoga|Spa|Sauna|Massage|Meditation|Breathwork/.test(a.cat || '')).length >= 3 },
];
const CHALLENGE = { target: 8, reward: '+2 bonus classes' };
const monthVisits = () => attended().filter(a => thisMonth(a.date)).length;
const flame = (s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><defs><linearGradient id="flg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff5a1f"/><stop offset=".6" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ffd54a"/></linearGradient></defs><path fill="url(#flg)" d="M12 1.8c.7 3.4-1.1 5.3-2.7 7C7.8 10.4 6.6 12 6.6 14.6a5.4 5.4 0 0 0 10.8 0c0-1.8-.6-3.3-1.6-4.5-.2 1.3-1 2.3-2 2.8.4-3.2-.6-7.2-1.8-11.1z"/><path fill="#fff3c4" opacity=".85" d="M12 13.2c.3 1.6-.5 2.4-1.2 3.2-.5.6-.8 1.1-.8 1.9a2 2 0 0 0 4 0c0-1.5-.8-2.8-2-5.1z"/></svg>`;

/* ================= notifications ================= */
let pushT;
async function osNotify(title, body) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (reg) reg.showNotification(title, { body, icon: 'icon-192.png', badge: 'icon-192.png' }); else new Notification(title, { body, icon: 'icon-192.png' });
  } catch {}
}
function sendPush(n) {
  const note = { id: Date.now() + '', at: Date.now(), read: false, ...n };
  S.notes.unshift(note); S.notes = S.notes.slice(0, 30); persist();
  const el = $('#push'); if (!el) return;
  el.innerHTML = `<button class="push-in" data-a="openpush" data-id="${note.id}"><span class="pi">${uif('spark', 18)}</span><span class="pt"><span class="pr"><b>PULSO</b><small>now</small></span><strong>${esc(n.title)}</strong><em>${esc(n.body)}</em></span></button>`;
  el.classList.add('show'); clearTimeout(pushT); pushT = setTimeout(() => el.classList.remove('show'), 7000);
  osNotify(n.title, n.body);
  const bell = $('.bell'); if (bell && !bell.querySelector('.dot')) bell.insertAdjacentHTML('beforeend', '<i class="dot"></i>');
}
function nudge(kind) {
  const r = recs(3)[0], name = S.me?.first || '';
  const slot = r && slotOf(r.start);
  const msgs = {
    welcome: { title: 'Your first class is on us', body: 'We picked classes that fit your interests and your schedule. Book any of them for free this week.', tab: 'home' },
    reminder: () => { const b = upcoming()[0]; const x = b && findItem(b.key); return x && { title: `See you ${dayWord(x.d)} at ${toHM(x.start)}`, body: `${x.c.name} at ${x.v.name}. Arrive 10 minutes early — the coach will show you around.`, key: x.key }; },
    second: r && { title: `You're on fire${name ? ', ' + name : ''}!`, body: `Keep it going: ${r.c.name} at ${r.v.name}, ${dayWord(r.d)} ${toHM(r.start)}${slot ? ` — fits your ${slot.label.toLowerCase()} routine` : ''}. Your bonus class makes it free.`, key: r.key },
    comeback: r && { title: 'We saved you a spot', body: `${r.c.name} ${dayWord(r.d)} at ${toHM(r.start)} · ${r.left} spots left · ${distTxt(r.v)} away. One more visit keeps your streak alive.`, key: r.key },
  };
  let m = msgs[kind]; if (typeof m === 'function') m = m();
  if (m) sendPush(m);
}

/* ================= celebration ================= */
function checkProgress() {
  if (!S.me) return;
  const n = attended().length, seen = S.me.seenAtt ?? 0;
  if (n <= seen) return;
  const first = seen === 0, ten = on('loyalty') && Math.floor(n / LOY) > Math.floor(seen / LOY);
  S.me.seenAtt = n; if (ten) S.me.bonus = (S.me.bonus || 0) + 1;
  saveMe(); render(); celebrate(first, ten);
}
function celebrate(first, ten) {
  if (api.hook?.('celebrate', first)) return;
  const L = loyalty(), mv = monthVisits();
  const i = xpInfo(), fx = $('#fx'); if (!fx) return;
  const conf = Array.from({ length: 36 }, (_, k) => `<i style="--x:${(hash('c' + k) % 100)}%;--d:${(hash('d' + k) % 900) / 1000 + .6}s;--c:${['#0066d3', '#83bef1', '#ffd54a', '#ff7a2e', '#ffffff'][k % 5]};--r:${hash('r' + k) % 360}deg"></i>`).join('');
  const newB = BADGES.filter(b => b.test(i)).slice(-1)[0];
  fx.innerHTML = `<div class="conf">${conf}</div><div class="cel"><div class="cel-f">${flame(84)}</div>
    <h2>${ten ? `${L.n} visits!` : first ? 'First class done!' : 'Nice work!'}</h2><p>${ten ? 'You earned a free class — it\'s in your account.' : first ? "That's the hardest one. You're on fire." : 'Keep it going — your body will thank you.'}</p>
    <div class="cel-r"><span><b>${mv}</b><small>visit${mv === 1 ? '' : 's'} this month</small></span>${on('loyalty') ? `<span><b>${flame(22)} ${ten ? LOY : L.prog}/${LOY}</b><small>to a free class</small></span>` : ''}</div>
    ${ten ? `<div class="cel-g">${ui('gift', 20)}<span><b>Free class earned</b>Book any class — it won't use a check-in.</span></div>` : ''}
    <button class="btn wide" data-a="celnext">Find my next class</button><button class="lnk c" data-a="celclose">Later</button></div>`;
  fx.classList.add('show');
}

/* ================= onboarding ================= */
const tile = (k, o, on, multi = true) => `<button class="ot${on ? ' on' : ''}" data-a="onbpick" data-k="${k}" data-v="${o.id}" data-m="${multi ? 1 : 0}">${o.art ? `<span class="oi">${A.icon(o.art, 24).replace('stroke-width="1.6"', 'stroke-width="1.7"')}</span>` : ''}<span class="ol"><b>${o.label}</b>${o.sub ? `<small>${o.sub}</small>` : ''}</span><i class="ock">${ui('check', 14)}</i></button>`;
VIEWS.onb = () => {
  const o = S.onb; o.d = o.d || (S.prefs ? JSON.parse(JSON.stringify(S.prefs)) : blankPrefs());
  const d = o.d, st = STEPS[o.step], qn = STEPS.length - 2;
  const head = st === 'welcome' || st === 'done' ? '' : `<header class="onb-h"><button class="ib" data-a="onbback" aria-label="Back">${ui('back')}</button><div class="prog"><i style="width:${(o.step / qn) * 100}%"></i></div><button class="lnk" data-a="onbskip">${o.edit ? 'Cancel' : 'Skip'}</button></header>`;
  const next = (ok = true, label = 'Continue') => `<footer class="onb-f"><button class="btn wide" data-a="onbnext" ${ok ? '' : 'disabled'}>${label}</button></footer>`;
  const q = (t, sub) => `<h1 class="onb-t">${t}</h1>${sub ? `<p class="onb-s">${sub}</p>` : ''}`;
  let body = '';
  if (st === 'welcome') return `<div class="onb wel"><div class="wel-art">${welcomeArt()}</div><div class="wel-b"><span class="logo">${logo()}</span>
      <h1 class="onb-t">Let's find your thing</h1><p class="onb-s">Answer 6 quick questions. We'll recommend classes that fit your interests and your schedule.</p>
      ${on('gift') ? `<div class="wel-gift">${ui('gift', 22)}<span><b>Your first class is on us</b>Go once and get a bonus class on top.</span></div>` : ''}</div>
      <footer class="onb-f"><button class="btn wide" data-a="onbnext">Get started</button><button class="lnk c" data-a="onbskip">Skip for now</button></footer></div>`;
  if (st === 'interests') body = q('What are you into?', 'Pick as many as you like.') + `<div class="otg">${INTERESTS.map(i => tile('interests', i, d.interests.includes(i.id))).join('')}</div>` + next(d.interests.length > 0);
  if (st === 'time') body = q('When do you like to work out?', 'We\'ll show classes at these times first.') + `<div class="otl">${SLOTS.map(s => tile('slots', s, d.slots.includes(s.id))).join('')}</div>` + next(d.slots.length > 0);
  if (st === 'days') body = q('Which days work best?') + `<div class="otl">${DAYS.map(x => tile('days', x, d.days.includes(x.id))).join('')}</div>` + next(d.days.length > 0);
  if (st === 'goal') body = q('What\'s your main goal?', 'Choose up to two.') + `<div class="chipw big">${GOALS.map(g => `<button class="chip${d.goals.includes(g.id) ? ' on' : ''}" data-a="onbpick" data-k="goals" data-v="${g.id}" data-m="2">${g.label}</button>`).join('')}</div>` + next(d.goals.length > 0);
  if (st === 'level') body = q('How active are you right now?') + `<div class="otl">${LEVELS.map(l => tile('level', l, d.level === l.id, false)).join('')}</div>
      <h2 class="fh">How far will you go?</h2><div class="chipw big">${DIST.map(x => `<button class="chip${d.dist === x.id ? ' on' : ''}" data-a="onbpick" data-k="dist" data-v="${x.id}" data-m="0">${x.label}</button>`).join('')}</div>` + next(!!d.level);
  if (st === 'notify') body = `<div class="onb-n"><div class="bellart">${ui('bell', 64)}</div>` + q('Never miss your next class', 'We\'ll remind you before classes and tell you when a session that fits your routine opens up.') + `</div>
      <footer class="onb-f"><button class="btn wide" data-a="onbnotify">Turn on reminders</button><button class="lnk c" data-a="onbnext">Not now</button></footer>`;
  if (st === 'done') {
    S.prefs = d; const r = recs(3, d);
    return `<div class="onb done"><div class="pg"><span class="okc">${ui('check', 40)}</span>${q('You\'re all set!', 'Here\'s what we picked for you.')}
      <div class="tags">${[...d.interests.map(id => INTERESTS.find(i => i.id === id).label), ...d.slots.map(id => SLOTS.find(s => s.id === id).label)].map(t => `<span>${t}</span>`).join('')}</div>
      <div class="fy-l">${r.map(fyRow).join('')}</div></div>
      <footer class="onb-f"><button class="btn wide" data-a="onbfinish">${o.edit ? 'Save preferences' : 'Show my picks'}</button></footer></div>`;
  }
  return `<div class="onb">${head}<div class="pg">${body}</div></div>`;
};
const welcomeArt = () => `<svg viewBox="0 0 360 220" aria-hidden="true"><path d="M40 120c-10-60 50-100 130-104s150 30 150 90-60 100-140 104S50 180 40 120z" fill="#9ec5f3"/>
  <g fill="#fff" stroke="#181c20" stroke-width="3.5" stroke-linejoin="round"><rect x="92" y="56" width="70" height="92" rx="10"/><rect x="198" y="40" width="70" height="92" rx="10"/><rect x="146" y="96" width="70" height="92" rx="10"/></g>
  <g fill="none" stroke="#181c20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M110 112h34M110 124h22"/><path d="M216 96h34M216 108h22"/><path d="M164 152h34M164 164h22"/></g>
  <g transform="translate(108 66) scale(1.6)" fill="none" stroke="#0066d3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${A.icon('yoga').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  <g transform="translate(214 50) scale(1.6)" fill="none" stroke="#0066d3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${A.icon('swim').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  <g transform="translate(162 106) scale(1.6)" fill="none" stroke="#0066d3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${A.icon('dumbbell').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  <circle cx="300" cy="44" r="16" fill="#ffd54a" stroke="#181c20" stroke-width="3.5"/><path d="M294 44l4 4 8-8" fill="none" stroke="#181c20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function finishOnb(skip) {
  const edit = S.onb?.edit;
  if (!skip) S.prefs = S.onb.d;
  S.onbDone = true; S.onb = null; S.tab = 'home'; S.stack = []; persist(); render();
  if (edit) return toast(skip ? 'No changes' : 'Preferences saved');
}
Object.assign(ACT, {
  onbnext: () => { S.onb.step = Math.min(STEPS.length - 1, S.onb.step + 1); render(); },
  onbback: () => { if (S.onb.step <= (S.onb.edit ? 1 : 0)) return finishOnb(true); S.onb.step--; render(); },
  onbskip: () => finishOnb(true),
  onbfinish: () => finishOnb(false),
  onbpick: e => {
    const d = S.onb.d, k = e.dataset.k, m = +e.dataset.m, raw = e.dataset.v, v = k === 'dist' ? +raw : raw;
    if (m === 0) d[k] = v;
    else { const a = d[k]; const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else { a.push(v); if (m === 2 && a.length > 2) a.shift(); } }
    const sc = $('#scr').scrollTop; render(); $('#scr').scrollTop = sc;
  },
  onbnotify: () => {
    S.onb.d.notify = true;
    try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); } catch {}
    ACT.onbnext();
  },
  prefs: () => { S.onb = { step: 1, edit: true, d: JSON.parse(JSON.stringify(S.prefs || blankPrefs())) }; render(); },
});

/* ================= home ================= */
const fyCard = x => `<article class="cs fy" data-a="item" data-key="${esc(x.key)}"><div class="ph">${A.cover(x.v.art, hash(x.c.name) % 3)}<span class="time">${dayWord(x.d) === 'today' ? '' : (dayWord(x.d) === 'tomorrow' ? 'Tmrw ' : `${longDate(x.d).split(',')[0]} `)}${toHM(x.start)}</span></div><h3>${esc(x.c.name)}</h3><p class="mut">${esc(x.v.name)} · ${distTxt(x.v)}</p>${x.why?.length ? `<p class="why">${ui('spark', 12)} ${esc(x.why.slice(0, 2).join(' · '))}</p>` : ''}</article>`;
const fyRow = x => `<div class="fyr" data-a="item" data-key="${esc(x.key)}"><div class="th">${A.cover(x.v.art, hash(x.c.name) % 3)}</div><div><b>${esc(x.c.name)}</b><p class="mut">${dayWord(x.d)[0].toUpperCase() + dayWord(x.d).slice(1)} · ${toHM(x.start)} · ${esc(x.v.name)}</p>${x.why?.length ? `<p class="why">${ui('spark', 12)} ${esc(x.why.slice(0, 2).join(' · '))}</p>` : ''}</div></div>`;
function nextBlock() {
  const b = upcoming()[0], x = b && findItem(b.key);
  if (x) {
    const mins = Math.round((new Date(x.d.getFullYear(), x.d.getMonth(), x.d.getDate(), 0, x.start) - new Date()) / 60000);
    const when = mins < 60 ? `in ${Math.max(1, mins)} min` : mins < 1440 ? `in ${Math.round(mins / 60)} h` : dayWord(x.d);
    return `<section class="sec"><div class="sh"><h2>Next up</h2><span class="mut small">${when}</span></div><div class="nx" data-a="item" data-key="${esc(x.key)}"><div class="th">${A.cover(x.v.art, hash(x.c.name) % 3)}</div><div><b>${esc(x.c.name)}</b><p>${dayWord(x.d)[0].toUpperCase() + dayWord(x.d).slice(1)}, ${toHM(x.start)}–${toHM(x.end)}</p><p class="mut">${esc(x.v.name)} · ${distTxt(x.v)}</p>${b.free ? `<p class="gift-t">${ui('gift', 14)} ${b.free === 'first' ? 'Free first class' : 'Free bonus class'}</p>` : ''}</div></div></section>`;
  }
  return '';
}
function giftBlock() {
  if (S.me && !giftLeft()) return '';
  const second = S.me?.giftUsed && (S.me?.bonus || 0) > 0;
  const firstBooked = S.me?.giftUsed && !(S.me?.bonus > 0);
  if (firstBooked) return '';
  return `<section class="gift-c"><div class="gift-i">${ui('gift', 26)}</div><div><b>${second ? 'Your bonus class is unlocked' : 'Your first class is on us'}</b><p>${second ? 'Book your second class this week — it\'s free and keeps your streak going.' : 'Book any class — we won\'t charge for it. Go once and get a bonus class on top.'}</p>
    <button class="btn sm" data-a="giftgo">${second ? 'Use my bonus class' : 'Pick my free class'}</button></div></section>`;
}
function streakBlock() {
  const i = xpInfo(); if (!i.count) return '';
  const st = Math.max(1, streakWeeks()), pct = i.next ? Math.round((i.xp - i.prev) / (i.next - i.prev) * 100) : 100;
  const mv = monthVisits();
  return `<section class="stk" data-a="tab" data-tab="profile"><div class="stk-f">${flame(40)}<b>${st}</b></div><div class="stk-b"><b>${st}-week streak · ${i.level}</b><p class="mut">${i.next ? `${i.next - i.xp} XP to ${i.nextName}` : 'Top level reached'}</p><div class="meter sm"><i style="width:${pct}%"></i></div>
    <p class="mut small">December challenge: ${mv}/${CHALLENGE.target} visits → ${CHALLENGE.reward}</p></div></section>`;
}
VIEWS.home = () => {
  const tr = D.venues.filter(v => v.trending).sort((a, b) => distM(a) - distM(b));
  const unread = S.notes.some(n => !n.read), att = attended().length;
  const fy = S.prefs ? recs(8) : [];
  return `<header class="top"><h1>${greeting()}${S.me ? `, ${esc(S.me.first)}` : ''}</h1><div class="hdr-r">${att && (on('loyalty') || on('month')) && (on('loyalty') || monthVisits()) ? `<button class="flame-chip" data-a="${on('loyalty') ? 'tab' : 'flamesheet'}" data-tab="profile" aria-label="Visits${on('loyalty') ? '' : ' this month'}">${flame(18)}<b>${on('loyalty') ? att : monthVisits()}</b></button>` : ''}<button class="ib bell" data-a="notes" aria-label="Notifications">${ui('bell', 22)}${unread ? '<i class="dot"></i>' : ''}</button></div></header>
    ${S.locBanner ? `<div class="banner"><span class="bi">${ui('nav', 18)}</span><div><b>Enable Location Permissions</b><p>Get personalized recommendations for venues and classes near you.</p><button class="lnk" data-a="shareloc">Share My Location</button></div><button class="ib sm" data-a="hidebanner" aria-label="Dismiss">${ui('close', 18)}</button></div>` : ''}
    ${nextBlock()}${on('gift') ? giftBlock() : ''}
    <section class="sec fy"><div class="sh"><h2>For you</h2>${S.prefs ? `<button class="lnk" data-a="prefs">Edit</button>` : ''}</div>
      ${S.prefs ? (fy.length ? `<div class="hs scroll">${fy.map(fyCard).join('')}</div>` : '<p class="mut pad">No matching classes this week — try editing your preferences.</p>') : `<button class="perso" data-a="prefs">${ui('spark', 22)}<span><b>Get classes picked for you</b>Answer 6 quick questions about what you like and when you're free.</span>${ui('chev', 18)}</button>`}</section>
    <section class="sec"><div class="sh"><h2>Trending in Barcelona</h2><button class="ib sm" data-a="toast" data-t="Most booked venues near you this week" aria-label="Info">${ui('info', 18)}</button></div><div class="hs scroll">${tr.map(cardSm).join('')}</div></section>`;
};
ACT.giftgo = () => { if (!S.prefs) return ACT.prefs(); const r = recs(1)[0]; if (r) push({ v: 'item', key: r.key }); else { S.tab = 'classes'; render(); } };
ACT.notes = () => { openSheet({ v: 'notes' }); S.notes.forEach(n => n.read = true); persist(); $('.bell .dot')?.remove(); };
ACT.openpush = e => { $('#push').classList.remove('show'); const n = S.notes.find(x => x.id === e.dataset.id); if (n) n.read = true; persist(); if (n?.key && findItem(n.key)) { S.sheet = null; push({ v: 'item', key: n.key }); } else { S.tab = 'home'; S.stack = []; S.sheet = null; render(); } };
ACT.celnext = () => { $('#fx').classList.remove('show'); S.sheet = null; S.stack = []; S.tab = 'classes'; S.forYou = !!S.prefs; S.day = 0; render(); };
ACT.celclose = () => $('#fx').classList.remove('show');
SHEETS.notes = () => `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Notifications</h1><div class="rt"></div></header><div class="pg">
  ${S.notes.length ? S.notes.map(n => `<button class="nt" data-a="openpush" data-id="${n.id}"><span class="pi">${uif('spark', 16)}</span><span><b>${esc(n.title)}</b><em>${esc(n.body)}</em><small>${new Date(n.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></span></button>`).join('') : `<div class="empty">${A.ILL.search}<h2>No notifications yet</h2><p>We'll let you know when a class that fits your routine opens up.</p></div>`}</div>`;

/* ================= free trial account ================= */
SHEETS.trial = () => `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>First class free</h1><div class="rt"></div></header><div class="pg">
  <div class="gift-hero">${ui('gift', 56)}</div><h2 class="ttl c">Your first class is on us</h2><p class="mut c">Create a free account to book. No membership, no card. Go once and we'll add a bonus class on top.</p>
  <label class="fld"><span>First name</span><input id="tr-first" autocomplete="given-name"></label>
  <label class="fld"><span>Email</span><input id="tr-email" type="email" autocomplete="email" placeholder="you@email.com"></label>
  <p id="tr-err" class="errt"></p><button class="btn wide" data-a="trialgo">Create free account &amp; book</button>
  <p class="mut small c" style="margin-top:12px">Already a member? <button class="lnk" data-a="login">Log in</button></p></div>`;
ACT.trial = e => { S.pendingKey = e.dataset.key || null; openSheet({ v: 'trial' }); };
ACT.trialgo = () => {
  const first = $('#tr-first').value.trim(), em = $('#tr-email').value.trim().toLowerCase();
  if (!first || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(em)) { $('#tr-err').textContent = 'Enter your first name and a valid email.'; return; }
  S.me = S.accounts[em] || { first, last: '', email: em, trial: true, plan: null, dur: null, start: ymd(today0()), bookings: [], checkins: [] };
  saveMe(); S.sheet = null;
  const k = S.pendingKey; S.pendingKey = null;
  if (k) ACT.book({ dataset: { key: k } }); else render();
};
HOOKS.attended.push(() => checkProgress());
HOOKS.after.push(t => { if (['home', 'checkin', 'profile'].includes(t.v)) setTimeout(checkProgress, 400); });
setInterval(checkProgress, 30000);

/* ================= profile: level, badges, challenge, demo ================= */
function levelBlock() {
  const L = loyalty(), mv = monthVisits();
  return `<section class="lvl loy"><div class="lvl-h"><div><small>Your visits</small><b>${L.n} visit${L.n === 1 ? '' : 's'}</b><p class="mut small">${mv} this month</p></div><div class="lvl-s">${flame(26)}<span><b>${L.prog}/${LOY}</b><small>to a free class</small></span></div></div>
    <div class="meter"><i style="width:${L.prog / LOY * 100}%"></i></div><p class="mut small">Every ${LOY}th visit earns you a free class${L.earned ? ` · ${L.earned} earned so far` : ` · ${L.left} to go`}.</p></section>`;
}
const demoBlock = () => `<section class="demo-c"><h3>${ui('gear', 18)} Demo controls</h3><p class="mut small">For walking through the concept without waiting for real visits.</p>
  <div class="demo-b"><button class="btn ghost sm" data-a="dattend">Simulate: I attended my next class</button><button class="btn ghost sm" data-a="dpush">Send a comeback push</button>
  <button class="btn ghost sm" data-a="donb">Restart onboarding</button><button class="btn ghost sm" data-a="dreset">Reset demo</button></div></section>`;
const baseProfile = VIEWS.profile;
VIEWS.profile = t => {
  if (!S.me) return baseProfile(t) + `<div class="pad">${demoBlock()}</div>`;
  const pref = `<button data-a="prefs">${ui('spark', 20)}<span>Your preferences</span><em>${S.prefs ? (S.prefs.interests.length + ' interests') : 'Not set'}</em>${ui('chev', 18)}</button>`;
  if (S.me.trial) {
    const left = (!S.me.giftUsed ? 1 : 0) + (S.me.bonus || 0);
    return `<header class="top"><h1>Profile</h1></header><section class="me"><span class="av">${esc(S.me.first[0] || '')}</span><div><b>${esc(S.me.first)}</b><p class="mut">${esc(S.me.email)}</p></div></section>
      <section class="mcard"><small>Free trial</small><b>${left} free class${left === 1 ? '' : 'es'} left</b><p>${S.me.seenAtt ? 'Your bonus class is ready — book it this week.' : 'Go to your first class and we\'ll add a bonus one.'}</p><button class="btn sm" data-a="plans" style="margin-top:12px">Choose a membership</button></section>
      ${on('loyalty') ? levelBlock() : ''}<nav class="menu">${pref}<button data-a="tab" data-tab="checkin">${ui('qr', 20)}<span>Bookings & check-ins</span>${ui('chev', 18)}</button><button data-a="logout">${ui('logout', 20)}<span>Log out</span></button></nav><div class="pad">${demoBlock()}</div>`;
  }
  return baseProfile(t).replace('<nav class="menu">', (on('loyalty') ? levelBlock() : '') + '<nav class="menu">' + pref) + `<div class="pad">${demoBlock()}</div>`;
};
Object.assign(ACT, {
  dattend: () => {
    if (!S.me) return toast('Book your first class free first');
    let b = upcoming()[0];
    if (!b) { const r = recs(1)[0]; if (!r) return toast('No classes to book this week'); ACT.book({ dataset: { key: r.key } }); b = upcoming()[0]; if (!b) return; }
    b.attended = true; saveMe(); render(); checkProgress();
  },
  dpush: () => { if (!S.prefs) S.prefs = blankPrefs(); nudge('comeback'); },
  donb: () => { S.onb = { step: 0 }; render(); },
  dreset: () => { try { localStorage.removeItem('pulso.v1'); } catch {} location.reload(); },
});

/* ================= agent ================= */
const KW = [
  [/yoga|йог/, ['Yoga', 'Hot Yoga']], [/pilates|пилатес/, ['Pilates']], [/barre|барре/, ['Barre']], [/stretch|растяж|mobility|мобильн/, ['Stretching', 'Mobility', 'Yoga']],
  [/\bgym\b|fitness|фитнес|\bзал|тренаж/, ['Fitness', 'Functional Training']], [/hiit|crossfit|кроссфит|\bwod\b|функционал|кардио|cardio/, ['HIIT', 'Crosstraining', 'Functional Training']],
  [/strength|силов|штанг|weights/, ['Strength', 'Crosstraining']], [/swim|pool|плав|бассейн/, ['Swimming', 'Aqua']], [/sauna|сауна|баня|бани|spa\b|спа|thermal|термал/, ['Sauna', 'Spa']],
  [/massage|массаж/, ['Massage']], [/cycl|spin|bike|сайкл|велос|спиннинг/, ['Cycling']], [/box|бокс/, ['Boxing Sports', 'Kickboxing']], [/muay|тайск/, ['Muay Thai']],
  [/climb|boulder|скалол|боулдер/, ['Bouldering']], [/danc|танц|salsa|сальс|bachata|бачат|zumba|зумба/, ['Dance', 'Zumba']], [/padel|падел|tennis|теннис/, ['Padel']],
  [/cryo|крио/, ['Cryotherapy']], [/\bems\b|эмс/, ['EMS']], [/capoeira|капоэйр|jiu|джиу|martial|единобор|bjj/, ['Martial Arts', 'Capoeira']], [/meditat|медитац|breath|дыхат|дыхан/, ['Meditation', 'Breathwork']],
];
const CALM = ['Yoga', 'Hot Yoga', 'Pilates', 'Stretching', 'Sauna', 'Spa', 'Massage', 'Meditation', 'Breathwork', 'Mobility'];
const HARD = ['HIIT', 'Crosstraining', 'Cycling', 'Boxing Sports', 'Kickboxing', 'Strength'];
const WD = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, 'воскрес': 0, 'понедельн': 1, 'вторник': 2, 'сред': 3, 'четверг': 4, 'пятниц': 5, 'суббот': 6 };
function parseQ(q) {
  const s = q.toLowerCase(), ru = /[а-яё]/i.test(q), P = { cats: new Set(), days: null, from: 300, to: 1440, maxDist: null, ru, mood: null };
  for (const [re, c] of KW) if (re.test(s)) c.forEach(x => P.cats.add(x));
  if (/relax|chill|calm|stress|tired|unwind|recover|расслаб|устал|стресс|спокойн|отдохн|восстанов/.test(s)) { P.mood = 'calm'; if (!P.cats.size) CALM.forEach(x => P.cats.add(x)); }
  if (/sweat|burn|hard|intense|energy|tough|пропотеть|интенсив|жёстк|жестк|сжечь|выложиться|энерги/.test(s)) { P.mood = 'hard'; if (!P.cats.size) HARD.forEach(x => P.cats.add(x)); }
  const idx = dw => (dw - today0().getDay() + 7) % 7;
  if (/послезавтра|day after tomorrow/.test(s)) P.days = [2];
  else if (/tomorrow|завтра/.test(s)) P.days = [1];
  else if (/today|tonight|сегодня/.test(s)) P.days = [0];
  else if (/weekend|выходн/.test(s)) P.days = [idx(6), idx(0)];
  else for (const [k, v] of Object.entries(WD)) if (new RegExp(k.length <= 3 ? `\\b${k}` : k).test(s)) { P.days = [idx(v)]; break; }
  if (/morning|утр|before work|до работы|рано/.test(s)) [P.from, P.to] = [360, 660];
  else if (/lunch|обед|midday|днём|днем|в обед/.test(s)) [P.from, P.to] = [660, 900];
  else if (/afternoon|после обеда/.test(s)) [P.from, P.to] = [780, 1080];
  else if (/evening|after work|tonight|вечер|после работы/.test(s)) [P.from, P.to] = [1020, 1290];
  else if (/late|night|поздно|ночью/.test(s)) [P.from, P.to] = [1230, 1440];
  let m;
  if ((m = s.match(/(?:after|после|from|с)\s*(\d{1,2})/))) { let h = +m[1]; if (h < 12 && /pm|вечера/.test(s)) h += 12; P.from = h * 60; P.to = Math.max(P.to, P.from + 60); if (P.to < P.from) P.to = 1440; }
  if ((m = s.match(/(?:before|до)\s*(\d{1,2})/))) { let h = +m[1]; if (h < 12 && /pm|вечера/.test(s)) h += 12; P.to = h * 60; if (P.from >= P.to) P.from = 300; }
  if ((m = s.match(/(?:at|в)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(pm|am|утра|вечера)?/))) { let h = +m[1]; if ((m[3] === 'pm' || m[3] === 'вечера') && h < 12) h += 12; if (h >= 5 && h <= 23) { P.from = h * 60 - 60; P.to = h * 60 + 60; } }
  if (/near|close|nearby|around me|рядом|близко|недалеко|поблизости/.test(s)) P.maxDist = 1500;
  if (/beginner|first time|новичок|впервые|начина/.test(s)) P.beg = true;
  return P;
}
function agentSearch(P) {
  const days = P.days || [0, 1, 2, 3, 4, 5, 6], prefs = S.prefs;
  const pass = (x, strict) => x.left && !x.booked && (!P.cats.size || P.cats.has(x.c.cat) || x.v.cats.some(c => P.cats.has(c)) && !P.mood) &&
    (!strict || (x.start >= P.from && x.start <= P.to)) && (!P.maxDist || distM(x.v) <= P.maxDist);
  const collect = (dd, strict) => { const out = []; for (const i of dd) for (const x of classesOn(i)) if (pass(x, strict)) { const r = scoreItem(x, prefs); out.push({ ...x, i, sc: r.sc - i * 0.3 + (P.beg && /Basics|Beginners|Intro|Fundamentals/.test(x.c.name) ? 2 : 0), why: r.why }); } return out; };
  let res = collect(days, true), relaxed = '';
  if (!res.length) { res = collect(days, false); if (res.length) relaxed = 'time'; }
  if (!res.length && P.days) { res = collect([0, 1, 2, 3, 4, 5, 6], true); if (res.length) relaxed = 'day'; }
  res.sort((a, b) => b.sc - a.sc || a.i - b.i || a.start - b.start);
  const seen = new Set(); const top = [];
  for (const x of res) { const k = x.v.id + x.c.name; if (seen.has(k)) continue; seen.add(k); top.push(x); if (top.length >= 4) break; }
  // free-access venues (pool, gym, spa) matching the ask
  const free = []; if (P.cats.size) for (const v of D.venues) if (v.free && v.free.some(f => P.cats.has(f.cat)) && (!P.maxDist || distM(v) <= P.maxDist)) { const f = freeOn(days[0], v)[0]; if (f) free.push(f); }
  return { top, free: free.slice(0, 2), relaxed };
}
function describe(P, n, relaxed) {
  const ru = P.ru, catNames = [...new Set([...P.cats].slice(0, 3).map(c => (ru ? RU[c] : null) || c.toLowerCase()))].slice(0, 2);
  const dayP = P.days ? (P.days.length > 1 ? (ru ? ' на выходные' : ' this weekend') : ` ${ru ? 'на ' : ''}${dayWord(addDays(today0(), P.days[0]), ru)}`) : (ru ? ' на этой неделе' : ' this week');
  const timeP = P.from === 360 && P.to === 660 ? (ru ? ' утром' : ' in the morning') : P.from === 1020 ? (ru ? ' вечером' : ' in the evening') : P.from === 660 && P.to === 900 ? (ru ? ' в обед' : ' at lunchtime') : (P.from > 300 || P.to < 1440) ? ` ${toHM(Math.max(300, P.from))}–${toHM(Math.min(1439, P.to))}` : '';
  if (!n) return ru ? 'Ничего не нашёл под этот запрос. Попробуй другой день или время — или скажи, что хочется по настроению.' : "I couldn't find anything for that. Try another day or time — or tell me the mood you're in.";
  const lead = relaxed === 'time' ? (ru ? 'Точно в это время ничего нет, но вот ближайшие варианты' : 'Nothing at exactly that time, but here are the closest options') :
    relaxed === 'day' ? (ru ? 'В этот день мест нет, но вот что есть на неделе' : 'Nothing left that day, but here is what I found this week') :
    (ru ? `Вот что нашёл${dayP}${timeP}` : `Here's what I found${dayP}${timeP}`);
  const what = catNames.length && P.mood !== 'calm' && P.mood !== 'hard' ? (ru ? ` — ${catNames.join(', ')}` : ` — ${catNames.join(', ')}`) : P.mood === 'calm' ? (ru ? ' — что-то спокойное' : ' — something calm') : P.mood === 'hard' ? (ru ? ' — чтобы пропотеть' : ' — to really sweat') : '';
  const near = P.maxDist ? (ru ? ' рядом с тобой' : ' near you') : '';
  const gift = giftLeft() || !S.me ? (ru ? ' Кстати, первое занятие — бесплатно.' : ' Tip: your first class is on us.') : '';
  return `${lead}${what}${near}.${gift}`;
}
const RU = { Yoga: 'йога', 'Hot Yoga': 'йога', Pilates: 'пилатес', Barre: 'барре', Stretching: 'растяжка', Mobility: 'растяжка', Fitness: 'фитнес', 'Functional Training': 'функционалка', HIIT: 'HIIT', Crosstraining: 'кроссфит', Strength: 'силовые', Swimming: 'бассейн', Aqua: 'бассейн', Sauna: 'сауна', Spa: 'спа', Massage: 'массаж', Cycling: 'сайкл', 'Boxing Sports': 'бокс', Kickboxing: 'кикбоксинг', 'Muay Thai': 'тайский бокс', Bouldering: 'скалодром', Dance: 'танцы', Zumba: 'зумба', Padel: 'падел', Cryotherapy: 'криотерапия', EMS: 'EMS', 'Martial Arts': 'единоборства', Capoeira: 'капоэйра', Meditation: 'медитация', Breathwork: 'дыхательные практики' };
const CHIPS = { en: ['Earlier', 'Later', 'Something calmer', 'More intense', 'Closer to me'], ru: ['Пораньше', 'Попозже', 'Поспокойнее', 'Поинтенсивнее', 'Поближе'] };
const STARTERS = ['Something relaxing after work', 'Yoga tomorrow morning', 'Hard workout tonight near me', 'Сауна на выходных', 'Хочу на бокс завтра вечером'];
function agentAsk(text) {
  text = (text || '').trim(); if (!text) return;
  const last = S.agLast;
  let P;
  const chipI = [...CHIPS.en, ...CHIPS.ru].indexOf(text);
  if (chipI >= 0 && last) {
    P = { ...last, cats: new Set(last.cats) }; const k = chipI % 5;
    if (k === 0) { P.from = Math.max(300, P.from - 180); P.to = Math.max(P.from + 120, P.to - 180); }
    if (k === 1) { P.from = Math.min(1320, P.from + 180); P.to = Math.min(1440, P.to + 180); }
    if (k === 2) { P.mood = 'calm'; P.cats = new Set(CALM); }
    if (k === 3) { P.mood = 'hard'; P.cats = new Set(HARD); }
    if (k === 4) P.maxDist = 1200;
  } else P = parseQ(text);
  S.agLast = { ...P, cats: [...P.cats] };
  S.chat.push({ from: 'me', text });
  S.chat.push({ from: 'bot', typing: true });
  render(); scrollChat();
  setTimeout(() => {
    const { top, free, relaxed } = agentSearch(P);
    S.chat.pop();
    S.chat.push({ from: 'bot', text: describe(P, top.length + free.length, relaxed), items: [...top.map(x => x.key), ...free.map(f => f.key)], chips: top.length ? CHIPS[P.ru ? 'ru' : 'en'] : (P.ru ? ['Что-то спокойное', 'Завтра вечером'] : ['Something calm', 'Tomorrow evening']) });
    if (topView().v === 'agent') { render(); scrollChat(); }
  }, 700);
}
const topView = () => S.stack.at(-1) || { v: S.tab };
const scrollChat = () => { const sc = $('#scr'); if (sc && topView().v === 'agent') sc.scrollTop = sc.scrollHeight; };
const agItem = key => {
  const x = findItem(key); if (!x) return '';
  const booked = x.type === 'class' && S.me?.bookings?.some(b => b.key === key);
  return `<div class="agi"><div class="th" data-a="item" data-key="${esc(key)}">${A.cover(x.v.art, hash(x.c.name) % 3)}</div><div data-a="item" data-key="${esc(key)}"><b>${esc(x.c.name)}</b><p>${x.type === 'free' ? 'All day' : `${dayWord(x.d)[0].toUpperCase() + dayWord(x.d).slice(1)} · ${toHM(x.start)}`}</p><p class="mut">${esc(x.v.name)} · ${distTxt(x.v)}</p></div>
    ${x.type === 'class' ? (booked ? `<span class="ok small">✓ Booked</span>` : `<button class="btn sm" data-a="agbook" data-key="${esc(key)}">Book</button>`) : `<button class="btn ghost sm" data-a="venue" data-id="${x.v.id}">Open</button>`}</div>`;
};
const msgHTML = m => m.from === 'me' ? `<div class="msg mine"><p>${esc(m.text)}</p></div>` :
  m.typing ? `<div class="msg bot"><p class="typing"><i></i><i></i><i></i></p></div>` :
  `<div class="msg bot"><p>${esc(m.text)}</p>${m.items?.length ? `<div class="agl">${m.items.map(agItem).join('')}</div>` : ''}${m.chips?.length ? `<div class="agc">${m.chips.map(c => `<button class="chip" data-a="agchip" data-t="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}</div>`;
VIEWS.agent = () => {
  const hi = { from: 'bot', text: `Hi${S.me ? ' ' + S.me.first : ''}! I'm your Pulso agent. Tell me what you feel like doing — type it or tap the mic, in English or Russian. I'll find classes that fit your time and place.`, chips: STARTERS };
  const lang = S.agLang || ((navigator.language || 'en').startsWith('ru') ? 'ru-RU' : 'en-US');
  return `<header class="top ag-h"><h1><span class="ag-i">${uif('spark', 20)}</span>Agent</h1><button class="chip" data-a="aglang" aria-label="Voice language">${ui('mic', 14)} ${lang.slice(0, 2).toUpperCase()}</button></header>
    <div class="chat">${[hi, ...S.chat].map(msgHTML).join('')}</div>
    <form class="composer" id="composer"><button type="button" class="ib mic" data-a="mic" aria-label="Dictate">${ui('mic', 22)}</button><input id="ag-in" placeholder="e.g. yoga tomorrow after work" autocomplete="off" enterkeyhint="send"><button type="submit" class="ib send" aria-label="Send">${ui('send', 20)}</button></form>`;
};
Object.assign(ACT, {
  agchip: e => agentAsk(e.dataset.t),
  agbook: e => {
    const key = e.dataset.key;
    if (!S.me) { S.pendingKey = key; openSheet({ v: 'trial' }); return; }
    const x = findItem(key), c = canUse(x.v);
    if (!c.ok) { S.chat.push({ from: 'bot', text: whyTxt(c) + '.', chips: c.why === 'trial' || c.why === 'plan' ? [] : [] }); render(); scrollChat(); return; }
    ACT.book({ dataset: { key } });
    const ru = S.agLast?.ru;
    S.chat.push({ from: 'bot', text: ru ? `Готово! Записал тебя на ${x.c.name} — ${dayWord(x.d, true)} в ${toHM(x.start)}, ${x.v.name}. Напомню заранее.` : `Done! You're booked for ${x.c.name} — ${dayWord(x.d)} at ${toHM(x.start)}, ${x.v.name}. I'll remind you before it starts.` });
    render(); scrollChat();
  },
  aglang: () => { const cur = S.agLang || ((navigator.language || 'en').startsWith('ru') ? 'ru-RU' : 'en-US'); S.agLang = cur.startsWith('ru') ? 'en-US' : 'ru-RU'; render(); toast(`Voice input: ${S.agLang.startsWith('ru') ? 'Russian' : 'English'}`); },
  mic: () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, inp = $('#ag-in');
    if (!SR) { toast('Voice input isn\'t available in this browser — use the mic on your keyboard'); inp?.focus(); return; }
    try {
      const r = new SR(), btn = $('.mic');
      r.lang = S.agLang || ((navigator.language || 'en').startsWith('ru') ? 'ru-RU' : 'en-US'); r.interimResults = true; r.continuous = false;
      btn.classList.add('rec'); inp.placeholder = S.agLang?.startsWith('ru') ? 'Слушаю…' : 'Listening…';
      r.onresult = ev => { const t = [...ev.results].map(x => x[0].transcript).join(''); inp.value = t; if (ev.results[ev.results.length - 1].isFinal) { r.stop(); agentAsk(t); } };
      r.onend = () => btn?.classList.remove('rec');
      r.onerror = ev => { btn?.classList.remove('rec'); toast(ev.error === 'not-allowed' ? 'Microphone access is blocked' : 'Didn\'t catch that — try again'); };
      r.start();
    } catch { toast('Voice input failed — use the keyboard mic'); }
  },
});
document.addEventListener('submit', e => { if (e.target.id === 'composer') { e.preventDefault(); const i = $('#ag-in'); const v = i.value; i.value = ''; agentAsk(v); } });
HOOKS.after.push(t => { if (t.v === 'agent') scrollChat(); });
api.F = { fyCard, loyalty, LOY,  recs, attended, upcoming, sendPush, nudge, isDone, dayWord, xpInfo, streakWeeks, triedCats, flame, checkProgress, INTERESTS, slotOf };
};
