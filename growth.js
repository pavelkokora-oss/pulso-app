// Pulso — growth layer for the Onboarding & Activation pitch:
// first-month checklist, web→app handoff, what to expect, reschedule instead of no-show,
// membership management (upsell, downsell, pause, cancel with a retention offer, win-back, renewal),
// scenario switcher for demos and a PM view with the tracked funnel events.
window.PULSO_GROWTH = api => {
const { S, D, A, VIEWS, SHEETS, ACT, HOOKS, esc, ui, uif, render, renderSheet, push, back, toast, openSheet, persist, saveMe,
  classesOn, findItem, canUse, usage, plan, dur, V, distM, distTxt, hash, toHM, toMin, longDate, addDays, today0, ymd, parseYmd, dmy,
  thisMonth, eur, backBar, F } = api;
const $ = s => document.querySelector(s);
const topView = () => S.stack.at(-1) || { v: S.tab };
const daysTo = d => Math.round((d - today0()) / 864e5);
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
const cap = s => s[0].toUpperCase() + s.slice(1);
const member = () => S.me && !S.me.trial && S.me.plan;
const on = k => (window.PULSO_ALLOW ? window.PULSO_ALLOW(k) : true);
const PLANS = D.plans.map(p => p.id);
const nextPlan = id => D.plans[PLANS.indexOf(id) + 1];
const prevPlan = id => D.plans[PLANS.indexOf(id) - 1];

/* ================= events (what the product team would track) ================= */
const EVK = 'pulso.ev';
let EV = []; try { EV = JSON.parse(localStorage.getItem(EVK) || '[]'); } catch {}
function track(name, props = {}) { EV.push({ name, props, at: Date.now() }); EV = EV.slice(-150); try { localStorage.setItem(EVK, JSON.stringify(EV)); } catch {} }
const wrap = (name, before, after) => { const o = ACT[name]; if (!o) return; ACT[name] = (e, ev) => { const ctx = before?.(e); const r = o(e, ev); after?.(e, ctx); return r; }; };
wrap('onbfinish', null, () => track('onboarding_completed', { interests: S.prefs?.interests.length, slots: S.prefs?.slots.join(',') }));
wrap('onbskip', null, () => track('onboarding_skipped'));
wrap('trialgo', () => !!S.me, (e, had) => { if (!had && S.me) track('signup', { type: 'free_trial' }); });
wrap('pay', () => ({ trial: !!S.me?.trial, plan: S.plan, dur: S.dur }), (e, c) => {
  if (c.trial) { S.me.promo = { pct: 50, months: 1, from: ymd(today0()), label: 'Welcome offer' }; saveMe(); track('trial_converted', { plan: c.plan, offer: '50% first month' }); }
  else track('signup', { type: 'paid', plan: c.plan, dur: c.dur });
});
wrap('agbook', () => { S._src = 'agent'; });
HOOKS.booked.push(b => { const n = (S.me.bookings || []).length + (S.me.checkins || []).length; track('class_booked', { n, free: b.free || false, source: S._src || 'app' }); S._src = null; });
HOOKS.after.push(() => {
  if (!S.me) return; const a = F.attended(), seen = S.me.evAtt || 0;
  if (a.length > seen) { for (let i = seen; i < a.length; i++) { const day = Math.round((parseYmd(a[i].date) - parseYmd(S.me.start)) / 864e5) + 1; track('visit_completed', { n: i + 1, day, within30: day <= 30 }); } S.me.evAtt = a.length; saveMe(); }
});

/* ================= membership model ================= */
function renewInfo(me = S.me) {
  const st = parseYmd(me.start), t = today0();
  if (me.dur === 'monthly') { const r = new Date(st); while (r <= t) r.setMonth(r.getMonth() + 1); return { date: r, ends: false }; }
  let end = addMonths(st, me.dur === 'annual' ? 12 : 24); if (me.renewed) end = addMonths(end, 12);
  if (end > t) return { date: end, ends: true };
  const r = new Date(end); while (r <= t) r.setMonth(r.getMonth() + 1); return { date: r, ends: false };
}
const basePrice = (me = S.me, id = me.plan, d = me.dur) => plan(id).price[d];
function promoOn(me = S.me) { const p = me.promo; if (!p) return null; const until = addMonths(parseYmd(p.from), p.months); return until > today0() ? { ...p, until } : null; }
const priceNow = (me = S.me) => { const p = promoOn(me), b = basePrice(me); return p ? Math.round(b * (100 - p.pct)) / 100 : b; };
function fit() {
  const p = plan(S.me.plan), used = usage(null).total, t = today0(), dom = t.getDate(), dim = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  const proj = Math.max(1, Math.round(used / dom * dim)), lo = prevPlan(p.id), hi = nextPlan(p.id);
  if (hi && used >= p.checkins * 0.8) return { kind: 'up', to: hi, used, proj, p, diff: hi.price[S.me.dur] - p.price[S.me.dur] };
  if (lo && proj <= lo.checkins && dom >= 8) return { kind: 'down', to: lo, used, proj, p, save: p.price[S.me.dur] - lo.price[S.me.dur] };
  return { kind: 'ok', used, proj, p };
}
const statusLine = () => {
  const r = renewInfo(), me = S.me;
  if (me.cancelAt) return `<span class="st warn">Ends on ${dmy(parseYmd(me.cancelAt))}</span>`;
  if (me.pause) return `<span class="st">Paused ${dmy(parseYmd(me.pause.from))} – ${dmy(parseYmd(me.pause.until))}</span>`;
  if (me.nextPlan) return `<span class="st">Changes to ${me.nextPlan.plan} on ${dmy(parseYmd(me.nextPlan.from))}</span>`;
  if (r.ends) return `<span class="st${daysTo(r.date) <= 14 ? ' warn' : ''}">${dur(me.dur).label} term ends on ${dmy(r.date)}</span>`;
  return `<span class="st">Renews on ${dmy(r.date)}</span>`;
};
function memberCard(compact) {
  const me = S.me, p = plan(me.plan), pr = promoOn(), u = usage(null);
  return `<section class="mcard2"><div class="mc-h"><div><small>Your membership</small><b>${p.id}</b><p>${dur(me.dur).label} · ${pr ? `<s>${eur(basePrice())}</s> ` : ''}${eur(priceNow(), !!pr)} / month</p></div><span class="mc-tag">${p.checkins} check-ins${p.plus ? ` · ${p.plus} Plus` : ''}</span></div>
    ${pr ? `<p class="mc-promo">${ui('gift', 16)} ${esc(pr.label)}: −${pr.pct}% until ${dmy(pr.until)}</p>` : ''}${me.bonus > 0 ? `<p class="mc-promo">${ui('gift', 16)} ${me.bonus} free class${me.bonus > 1 ? 'es' : ''} to use · no check-in needed</p>` : ''}
    <div class="mc-u"><span>This month</span><span>${u.total} / ${p.checkins} check-ins</span></div><div class="meter sm"><i style="width:${Math.min(100, u.total / p.checkins * 100)}%"></i></div>
    <p class="mc-s">${statusLine()}</p>${compact ? '' : `<button class="btn ghost sm" data-a="manage">Manage membership</button>`}</section>`;
}
function fitCard() {
  const f = fit();
  if (f.kind === 'up') return `<section class="fit up"><div class="fit-i">${ui('bolt', 22)}</div><div><b>You're close to your limit</b><p>${f.used} of ${f.p.checkins} check-ins used this month. ${f.to.id} gives you ${f.to.checkins} check-ins${f.to.plus ? ` and ${f.to.plus} Plus visits` : ''} for +${eur(f.diff)}/month.</p><button class="btn sm" data-a="planto" data-p="${f.to.id}">See ${f.to.id}</button></div></section>`;
  if (f.kind === 'down') return `<section class="fit down"><div class="fit-i">${ui('tag', 22)}</div><div><b>${f.to.id} would fit you</b><p>At your pace (~${f.proj} visits a month) ${f.to.id} covers you with ${f.to.checkins} check-ins and saves ${eur(f.save)}/month. Paying for what you use keeps members around.</p><button class="btn ghost sm" data-a="planto" data-p="${f.to.id}">Switch and save ${eur(f.save)}</button></div></section>`;
  return `<section class="fit ok"><div class="fit-i">${ui('check', 22)}</div><div><b>Your plan fits you</b><p>${f.used} check-ins so far, ~${f.proj} expected this month.</p></div></section>`;
}

/* ================= profile ================= */
const prevProfile = VIEWS.profile;
VIEWS.profile = t => {
  let h = prevProfile(t);
  if (member()) {
    h = h.replace(/<section class="mcard">[\s\S]*?<\/section>/, memberCard() + (on('fit') ? fitCard() : ''));
    h = h.replace('<nav class="menu">', `<nav class="menu"><button data-a="manage">${ui('tag', 20)}<span>Manage membership</span><em>${plan(S.me.plan).id}</em>${ui('chev', 18)}</button>`);
  }
  if (S.me && on('ref')) h = h.replace('<nav class="menu">', `<nav class="menu"><button data-a="refopen">${ui('gift', 20)}<span>Invite friends</span><em>${earned() ? `+${earned()} class${earned() > 1 ? 'es' : ''}` : 'Get a free class'}</em>${ui('chev', 18)}</button>`);
  h = h.replace('<button class="btn ghost sm" data-a="dreset">', `<button class="btn ghost sm" data-a="scen">Open scenario switcher</button><button class="btn ghost sm" data-a="pmview">PM view: funnel & events</button><button class="btn ghost sm" data-a="dreset">`);
  return h;
};

/* ================= manage membership ================= */
VIEWS.manage = () => {
  if (!member()) return `${backBar('Membership')}<div class="pg"><p class="mut">No active membership.</p><button class="btn wide" data-a="plans">See memberships</button></div>`;
  const me = S.me, r = renewInfo();
  const undo = me.cancelAt ? `<button class="btn wide" data-a="undocancel">Keep my membership</button>` : me.pause ? `<button class="btn ghost wide" data-a="resume">Cancel the pause</button>` : me.nextPlan ? `<button class="btn ghost wide" data-a="keepplan">Keep ${me.plan} instead</button>` : '';
  return `${backBar('Manage membership')}<div class="pg">${memberCard(true)}${undo ? `<div class="mg-undo">${undo}</div>` : ''}${on('fit') ? fitCard() : ''}
    ${r.ends && daysTo(r.date) <= 30 ? renewalCard() : ''}
    <nav class="menu mg">
      <button data-a="plans">${ui('tag', 20)}<span>Change plan<small>Upgrade now, or downgrade from your next renewal</small></span>${ui('chev', 18)}</button>
      <button data-a="pausesheet" ${me.cancelAt ? 'disabled' : ''}>${ui('clock', 20)}<span>Pause membership<small>1–3 months, no charges while paused</small></span>${ui('chev', 18)}</button>
      <button data-a="cancelflow" ${me.cancelAt ? 'disabled' : ''}>${ui('close', 20)}<span>Cancel membership<small>Takes 3 steps, ends at the end of your period</small></span>${ui('chev', 18)}</button>
    </nav><p class="mut small pad">Billing: ${dur(me.dur).label.toLowerCase()} · next payment ${dmy(r.date)} · ${eur(priceNow(), !!promoOn())}</p></div>`;
};
ACT.manage = () => push({ v: 'manage' });
ACT.undocancel = () => { delete S.me.cancelAt; saveMe(); track('cancellation_undone'); render(); toast('Your membership continues'); };
ACT.resume = () => { delete S.me.pause; saveMe(); track('pause_cancelled'); render(); toast('Pause cancelled'); };
ACT.keepplan = () => { const to = S.me.nextPlan.plan; delete S.me.nextPlan; saveMe(); track('downgrade_cancelled', { to }); render(); toast(`You keep ${S.me.plan}`); };

/* ---- plan change ---- */
const prevPick = ACT.pickplan;
ACT.pickplan = e => { if (member()) { const to = e.dataset.p; if (to === S.me.plan) return; track('plan_change_started', { from: S.me.plan, to, source: 'plans' }); push({ v: 'planchange', to }); return; } prevPick(e); };
ACT.planto = e => { track('plan_change_started', { from: S.me.plan, to: e.dataset.p, source: e.dataset.src || 'suggestion' }); push({ v: 'planchange', to: e.dataset.p }); };
function myVenues() { const ids = [...new Set([...(S.me.checkins || []), ...(S.me.bookings || [])].map(x => x.vid).concat(S.favs))]; return ids.map(V).filter(Boolean).slice(0, 6); }
VIEWS.planchange = ({ to }) => {
  const me = S.me, a = plan(me.plan), b = plan(to), up = PLANS.indexOf(to) > PLANS.indexOf(me.plan), r = renewInfo();
  const left = Math.max(1, daysTo(r.date)), diff = b.price[me.dur] - a.price[me.dur], due = Math.round(diff * left / 30 * 100) / 100;
  const vs = myVenues();
  const row = (l, x, y) => `<div class="cmp-r"><span>${l}</span><span>${x}</span><span>${y}</span></div>`;
  return `${backBar(up ? 'Upgrade' : 'Change plan')}<div class="pg"><h1 class="ttl">${up ? `Upgrade to ${b.id}` : `Switch to ${b.id}`}</h1>
    <div class="cmp">${row('', `<b>${a.id}</b><small>now</small>`, `<b>${b.id}</b><small>new</small>`)}${row('Price', eur(a.price[me.dur]), eur(b.price[me.dur]))}${row('Check-ins', a.checkins, b.checkins)}${row('Plus visits', a.plus || '—', b.plus || '—')}${row('Venues', a.venues, b.venues)}</div>
    ${vs.length ? `<h2 class="fh">Your venues</h2>${vs.map(v => { const x = v.limits[a.id], y = v.limits[b.id]; const t = n => n == null ? `<span class="no">✕</span>` : `<span class="yes">${n}/mo</span>`; return `<div class="cmp-r v"><span>${esc(v.name)}</span>${t(x)}${t(y)}</div>`; }).join('')}` : ''}
    <section class="when-c">${up ? `${ui('bolt', 20)}<div><b>Starts today</b><p>Due today: ${eur(due, 1)} for the ${left} days left in this period. Then ${eur(b.price[me.dur])}/month from ${dmy(r.date)}.</p></div>` : `${ui('cal', 20)}<div><b>Starts on ${dmy(r.date)}</b><p>No charge today. You keep ${a.id} until your next renewal, then pay ${eur(b.price[me.dur])}/month.</p></div>`}</section>
    <button class="btn wide" data-a="planconfirm" data-p="${b.id}">${up ? `Upgrade and pay ${eur(due, 1)}` : `Switch to ${b.id} from ${dmy(r.date)}`}</button><button class="btn ghost wide" data-a="back">Keep ${a.id}</button></div>`;
};
ACT.planconfirm = e => {
  const to = e.dataset.p, from = S.me.plan, up = PLANS.indexOf(to) > PLANS.indexOf(from), r = renewInfo();
  if (up) { S.me.plan = to; delete S.me.nextPlan; } else S.me.nextPlan = { plan: to, from: ymd(r.date) };
  saveMe(); track('plan_change_completed', { from, to, type: up ? 'upgrade' : 'downgrade' });
  okView(up ? `You're on ${to} now` : `${to} starts on ${dmy(r.date)}`, up ? [`${plan(to).checkins} check-ins this month${plan(to).plus ? `, including ${plan(to).plus} Plus visits` : ''}.`, 'We\'ve emailed you a receipt.'] : [`Until then you keep everything in ${from}.`, 'You can undo this any time before the change.']);
};
function okView(title, lines, btn = 'Done') { S.ok = { title, lines, btn }; const i = S.stack.findIndex(x => x.v === 'manage'); S.stack = i >= 0 ? S.stack.slice(0, i + 1) : S.stack; S.tab = 'profile'; push({ v: 'planok' }); }
VIEWS.planok = () => `<div class="gate"><span class="okc">${ui('check', 44)}</span><h2>${esc(S.ok?.title || 'Done')}</h2>${(S.ok?.lines || []).map(l => `<p>${esc(l)}</p>`).join('')}<button class="btn" data-a="okdone">${S.ok?.btn || 'Done'}</button></div>`;
ACT.okdone = () => { S.stack = S.stack.filter(x => !['planok', 'planchange', 'cancel'].includes(x.v)); render(); };

/* ---- pause ---- */
SHEETS.pause = () => {
  const r = renewInfo(), m = S.pm || 1, until = addMonths(r.date, m);
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Pause membership</h1><div class="rt"></div></header><div class="pg">
    <p class="mut">Travelling, injured or just busy? Pause instead of cancelling — your bookings, favourites${on('loyalty') ? ' and visit progress' : ''} stay.</p>
    <h2 class="fh">How long?</h2><div class="chipw big">${[1, 2, 3].map(n => `<button class="chip${m === n ? ' on' : ''}" data-a="pm" data-n="${n}">${n} month${n > 1 ? 's' : ''}</button>`).join('')}</div>
    <div class="kv"><span>Pause starts</span><span>${dmy(r.date)}</span></div><div class="kv"><span>Membership resumes</span><span>${dmy(until)}</span></div><div class="kv"><span>Charges while paused</span><span>0 €</span></div>
    <p class="mut small">You can use ${S.me.plan} as usual until ${dmy(r.date)}. You can end the pause early at any time.</p>
    <button class="btn wide" data-a="pauseok">Pause for ${m} month${m > 1 ? 's' : ''}</button></div>`;
};
ACT.pausesheet = () => { S.pm = 1; openSheet({ v: 'pause' }); };
ACT.pm = e => { S.pm = +e.dataset.n; renderSheet(); };
ACT.pauseok = () => { const r = renewInfo(); S.me.pause = { from: ymd(r.date), until: ymd(addMonths(r.date, S.pm || 1)) }; delete S.me.cancelAt; saveMe(); S.sheet = null; renderSheet(); track('membership_paused', { months: S.pm || 1, source: S.cx ? 'cancel_flow' : 'manage' }); S.cx = null; okView('Membership paused', [`From ${dmy(parseYmd(S.me.pause.from))} to ${dmy(parseYmd(S.me.pause.until))}. No charges in between.`, 'We\'ll remind you a week before it resumes.']); };

/* ---- cancel flow with retention offer ---- */
const REASONS = [
  { id: 'price', label: 'It\'s too expensive' }, { id: 'usage', label: 'I\'m not using it enough' }, { id: 'travel', label: 'I\'m moving or travelling' },
  { id: 'injury', label: 'Injury or health reasons' }, { id: 'venues', label: 'Missing venues or classes I like' }, { id: 'other', label: 'Something else' },
];
function offerFor(reason) {
  const me = S.me, p = plan(me.plan), lo = prevPlan(p.id), hi = nextPlan(p.id);
  const o = {
    price: { id: 'promo30', icon: 'gift', title: 'Stay with 30% off for 3 months', text: `Pay ${eur(Math.round(basePrice() * 70) / 100, 1)} instead of ${eur(basePrice())} for your next 3 months. Same plan, same venues.`, cta: 'Get 30% off' },
    usage: lo ? { id: 'down', icon: 'tag', title: `Switch to ${lo.id} and save ${eur(p.price[me.dur] - lo.price[me.dur])}/month`, text: `${lo.checkins} check-ins a month covers your current pace. Or pause for up to 3 months.`, cta: `Switch to ${lo.id}`, alt: 'pause' } : { id: 'promo50', icon: 'gift', title: 'Next month at 50% off', text: 'Give it one more month at half price.', cta: 'Get 50% off' },
    travel: { id: 'pause', icon: 'clock', title: 'Pause for up to 3 months — free', text: 'No charges while you\'re away. Your streak, level and favourites are waiting for you.', cta: 'Pause my membership' },
    injury: { id: 'pause', icon: 'clock', title: 'Pause while you recover', text: 'Pause for up to 3 months at no cost. When you\'re back, we\'ll suggest gentle classes to ease in.', cta: 'Pause my membership' },
    venues: hi ? { id: 'tryup', icon: 'star', title: `Try ${hi.id} for 1 month at your current price`, text: `${hi.venues} venues and ${hi.plus || 0} Plus visits (padel, EMS, spa) for ${eur(p.price[me.dur])}. Back to ${p.id} after, unless you want to keep it.`, cta: `Try ${hi.id}` } : { id: 'promo50', icon: 'gift', title: 'Next month at 50% off', text: 'Tell us which venue you miss — we\'ll let you know when it joins.', cta: 'Get 50% off' },
    other: { id: 'promo50', icon: 'gift', title: 'Your next month at 50% off', text: `Pay ${eur(Math.round(basePrice() * 50) / 100, 1)} for your next month and decide later.`, cta: 'Get 50% off' },
  };
  return o[reason];
}
VIEWS.cancel = () => {
  const cx = S.cx || (S.cx = { step: 1 }), me = S.me, r = renewInfo();
  const bar = backBar('Cancel membership', 'cxback');
  const prog = `<div class="prog cx"><i style="width:${cx.step / 3 * 100}%"></i></div>`;
  if (cx.step === 1) return `${bar}${prog}<div class="pg"><h1 class="ttl">We're sorry to see you go</h1><p class="mut">Why do you want to cancel? It helps us suggest the right option — or improve Pulso.</p>
    <div class="otl">${REASONS.map(x => `<button class="ot${cx.reason === x.id ? ' on' : ''}" data-a="cxreason" data-r="${x.id}"><span class="ol"><b>${x.label}</b></span><i class="ock">${ui('check', 14)}</i></button>`).join('')}</div>
    <footer class="onb-f in"><button class="btn wide" data-a="cxnext" ${cx.reason ? '' : 'disabled'}>Continue</button><button class="lnk c" data-a="cxkeep">Keep my membership</button></footer></div>`;
  if (cx.step === 2) { const o = offerFor(cx.reason);
    return `${bar}${prog}<div class="pg"><h1 class="ttl">Before you go</h1><p class="mut">Based on your answer, this might work better for you.</p>
      <section class="offer"><span class="of-i">${ui(o.icon, 28)}</span><b>${o.title}</b><p>${o.text}</p></section>
      <button class="btn wide" data-a="cxaccept">${o.cta}</button>${o.alt === 'pause' ? `<button class="btn ghost wide" data-a="pausesheet">Pause instead</button>` : ''}
      <button class="btn ghost wide" data-a="cxnext">No thanks, continue to cancel</button></div>`; }
  if (cx.step === 3) { const u = usage(null), p = plan(me.plan), st = F.streakWeeks(), xi = F.xpInfo();
    return `${bar}${prog}<div class="pg"><h1 class="ttl">Confirm cancellation</h1>
      <div class="kv"><span>Your access ends</span><span>${dmy(r.date)}</span></div><div class="kv"><span>Charges after that</span><span>None</span></div>
      <h2 class="fh">What you'll lose</h2><ul class="lose">${p.checkins - u.total > 0 ? `<li>${p.checkins - u.total} unused check-ins this month</li>` : ''}${on('loyalty') && F.loyalty().prog ? `<li>Your progress to a free class: ${F.loyalty().prog}/${F.LOY} visits ${F.flame(16)}</li>` : ''}${p.plus ? `<li>${p.plus} Plus visits a month</li>` : ''}<li>Access to ${p.venues} venues</li></ul>
      <div class="btn2 col"><button class="btn wide" data-a="cxkeep">Keep my membership</button><button class="btn ghost wide danger" data-a="cxconfirm">Cancel membership</button></div></div>`; }
  return `<div class="gate"><span class="okc grey">${ui('check', 44)}</span><h2>Your membership is cancelled</h2><p>You can keep using Pulso until ${dmy(parseYmd(me.cancelAt))}. We've sent a confirmation email.</p><button class="btn" data-a="undocancel2">Undo cancellation</button><button class="btn ghost" data-a="cxdone">Back to profile</button></div>`;
};
ACT.cancelflow = () => { S.cx = { step: 1 }; track('cancel_started'); push({ v: 'cancel' }); };
ACT.cxreason = e => { S.cx.reason = e.dataset.r; render(); };
ACT.cxnext = () => { if (S.cx.step === 1) track('cancel_reason', { reason: S.cx.reason }); if (S.cx.step === 2) track('retention_offer_declined', { reason: S.cx.reason, offer: offerFor(S.cx.reason).id }); S.cx.step++; S.sheet = null; render(); $('#scr').scrollTop = 0; };
ACT.cxback = () => { if (S.cx?.step > 1 && S.cx.step < 4) { S.cx.step--; render(); } else { S.cx = null; back(); } };
ACT.cxkeep = () => { track('cancel_abandoned', { step: S.cx?.step, reason: S.cx?.reason }); S.cx = null; S.stack = S.stack.filter(x => x.v !== 'cancel'); render(); toast('Glad you\'re staying!'); };
ACT.cxconfirm = () => { S.me.cancelAt = ymd(renewInfo().date); saveMe(); track('membership_cancelled', { reason: S.cx.reason, day: Math.round((today0() - parseYmd(S.me.start)) / 864e5) + 1 }); S.cx.step = 4; render(); };
ACT.undocancel2 = () => { delete S.me.cancelAt; saveMe(); track('cancellation_undone'); S.cx = null; S.stack = S.stack.filter(x => x.v !== 'cancel'); render(); toast('Your membership continues'); };
ACT.cxdone = () => { S.cx = null; S.stack = S.stack.filter(x => x.v !== 'cancel'); render(); };
ACT.cxaccept = () => {
  const o = offerFor(S.cx.reason), me = S.me, r = renewInfo(), p = plan(me.plan);
  track('retention_offer_accepted', { reason: S.cx.reason, offer: o.id });
  if (o.id === 'pause') return ACT.pausesheet();
  if (o.id === 'down') { const lo = prevPlan(p.id); S.cx = null; S.stack = S.stack.filter(x => x.v !== 'cancel'); push({ v: 'planchange', to: lo.id }); return; }
  if (o.id === 'promo30') { me.promo = { pct: 30, months: 3, from: ymd(r.date), label: 'Loyalty offer' }; }
  if (o.id === 'promo50') { me.promo = { pct: 50, months: 1, from: ymd(r.date), label: 'Stay offer' }; }
  if (o.id === 'tryup') { const hi = nextPlan(p.id); me.plan = hi.id; me.promo = { pct: Math.round((1 - p.price[me.dur] / hi.price[me.dur]) * 100), months: 1, from: ymd(today0()), label: `${hi.id} at your ${p.id} price` }; me.nextPlan = { plan: p.id, from: ymd(r.date) }; }
  saveMe(); S.cx = null;
  okView('Offer applied', o.id === 'tryup' ? [`You're on ${me.plan} now, at your old price.`, `On ${dmy(r.date)} you go back to ${p.id} — or keep ${me.plan} from Manage membership.`] : [`${me.promo.label}: −${me.promo.pct}% for ${me.promo.months} month${me.promo.months > 1 ? 's' : ''}, starting ${dmy(parseYmd(me.promo.from))}.`, 'Nothing else changes.']);
};

/* ---- renewal & win-back ---- */
function renewalCard() {
  const me = S.me, r = renewInfo(), p = plan(me.plan), a = F.attended(), n = daysTo(r.date);
  const since = a.filter(x => x.date >= me.start), cats = {}; since.forEach(x => { if (x.cat) cats[x.cat] = (cats[x.cat] || 0) + 1; });
  const top = Object.entries(cats).sort((x, y) => y[1] - x[1])[0];
  const value = since.length * 14;
  return `<section class="renew"><small>${dur(me.dur).label} membership</small><b>Your term ends ${n <= 1 ? 'tomorrow' : `in ${n} days`}</b>
    <div class="yr"><span><b>${since.length}</b><small>visits</small></span><span><b>${top ? esc(top[0]) : '—'}</b><small>favourite</small></span><span><b>~${eur(value)}</b><small>value at drop-in prices</small></span></div>
    <p>After ${dmy(r.date)} it becomes monthly at ${eur(p.price.monthly)}. Renew for another year and keep paying ${eur(p.price.annual)}/month.</p>
    <button class="btn wide" data-a="renewyear">Renew for a year · ${eur(p.price.annual)}/month</button><button class="btn ghost wide" data-a="renewmonthly">Continue monthly · ${eur(p.price.monthly)}</button><button class="lnk c" data-a="cancelflow">Don't renew</button><p class="mut small c">We let you know 15 days before any renewal.</p></section>`;
}
ACT.renewyear = () => { S.me.renewed = true; S.me.dur = 'annual'; saveMe(); track('renewal_annual'); okView('Renewed for another year', [`${S.me.plan} at ${eur(plan(S.me.plan).price.annual)}/month until ${dmy(renewInfo().date)}.`]); };
ACT.renewmonthly = () => { S.me.dur = 'monthly'; const r = parseYmd(S.me.start); S.me.start = ymd(addMonths(r, 12)); saveMe(); track('renewal_monthly'); okView('You\'ll continue monthly', [`${S.me.plan} at ${eur(plan(S.me.plan).price.monthly)}/month. Cancel any time.`]); };
function winbackCard() {
  const d = parseYmd(S.me.cancelAt), n = daysTo(d), p = plan(S.me.plan);
  return `<section class="wb"><div class="gift-i">${ui('gift', 26)}</div><div><b>Your membership ends ${n <= 1 ? 'tomorrow' : `in ${n} days`}</b><p>Stay and get 40% off your next 2 months — ${eur(Math.round(basePrice() * 60) / 100, 1)} instead of ${eur(basePrice())}. Your visit progress stays.</p>
    <button class="btn sm" data-a="winback">Stay for 40% off</button> <button class="lnk" data-a="manage">Manage</button></div></section>`;
}
ACT.winback = () => { const r = renewInfo(); delete S.me.cancelAt; S.me.promo = { pct: 40, months: 2, from: ymd(r.date), label: 'Welcome back offer' }; saveMe(); track('winback_accepted', { offer: '40% x2' }); render(); toast('Welcome back! 40% off your next 2 months'); };

/* ================= first-month checklist ================= */
function firstMonth() {
  if (!S.me || S.me.fmDone) return null;
  const day = Math.round((today0() - parseYmd(S.me.start)) / 864e5) + 1; if (day > 30) return null;
  const a = F.attended(), cats = new Set(a.map(x => x.cat).filter(Boolean)), booked = (S.me.bookings || []).length + (S.me.checkins || []).length > 0;
  const steps = [
    { id: 'acct', t: 'Create your account', done: true },
    { id: 'book', t: 'Book your first class', s: on('gift') ? 'It\'s on us' : 'Included in your membership', done: booked, a: 'giftgo' },
    { id: 'go', t: 'Go to your first class', s: 'Show your code at reception', done: a.length >= 1, a: 'fmgo' },
    { id: 'two', t: 'Second visit within 30 days', s: 'This is where the habit starts', done: a.length >= 2, a: 'fmtwo' },
    { id: 'new', t: 'Try a second activity', s: 'Members who mix stay longer', done: cats.size >= 2, a: 'fmnew' },
  ];
  return { day, steps, n: steps.filter(s => s.done).length };
}
function checklistCard(fm) {
  const nx = fm.steps.find(s => !s.done), pct = Math.round(fm.n / fm.steps.length * 100);
  const ring = `<svg viewBox="0 0 36 36" width="48" height="48"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--s3)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="var(--accent2)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${pct * 0.942} 100" transform="rotate(-90 18 18)"/><text x="18" y="22" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">${fm.n}/${fm.steps.length}</text></svg>`;
  return `<section class="fm" data-a="fmsheet"><div class="fm-h">${ring}<div><small>Day ${fm.day} of 30</small><b>Your first month</b><p class="mut">${nx ? `Next: ${nx.t}` : on('fmReward') ? 'All done — claim your reward' : 'All done — the habit is there'}</p></div>${ui('chev', 18)}</div>
    ${nx ? `<button class="btn sm" data-a="${nx.a}">${nx.t}</button>` : `<button class="btn sm" data-a="fmclaim">${on('fmReward') ? `${ui('gift', 16)} Claim +1 bonus class` : 'Finish my first month'}</button>`}</section>`;
}
SHEETS.fm = () => { const fm = firstMonth(); if (!fm) return `<header class="bar"><button class="ib" data-a="closesheet">${ui('close')}</button><h1>First month</h1><div class="rt"></div></header><div class="pg"><p class="mut">Completed.</p></div>`;
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Your first month</h1><div class="rt"></div></header><div class="pg">
    <p class="mut">Day ${fm.day} of 30. ${on('fmReward') ? 'Finish all steps and get a bonus class.' : 'Your guide to a habit in the first month — in the app, not in your inbox.'}</p>
    <ol class="fml">${fm.steps.map(s => `<li class="${s.done ? 'done' : ''}"><i>${s.done ? ui('check', 14) : ''}</i><span><b>${s.t}</b>${s.s ? `<small>${s.s}</small>` : ''}</span>${!s.done && s.a ? `<button class="btn sm" data-a="${s.a}">Go</button>` : ''}</li>`).join('')}</ol>
    ${fm.n === fm.steps.length ? `<button class="btn wide" data-a="fmclaim">${on('fmReward') ? `${ui('gift', 18)} Claim +1 bonus class` : 'Finish my first month'}</button>` : on('fmReward') ? `<div class="fm-rw">${ui('gift', 20)}<span><b>Reward</b>+1 bonus class when you finish</span></div>` : ''}</div>`; };
ACT.fmsheet = () => openSheet({ v: 'fm' });
const pickFor = test => { const r = F.recs(12).find(test) || F.recs(1)[0]; S.sheet = null; if (r) push({ v: 'item', key: r.key }); else { S.tab = 'classes'; render(); } };
ACT.fmgo = () => { const b = F.upcoming()[0]; S.sheet = null; if (b) push({ v: 'item', key: b.key }); else ACT.giftgo(); };
ACT.fmtwo = () => { const b = F.upcoming()[0]; S.sheet = null; if (b) push({ v: 'item', key: b.key }); else pickFor(() => true); };
ACT.fmnew = () => { const tried = F.triedCats(); pickFor(x => !tried.has(x.c.cat)); };
ACT.fmclaim = () => { const rw = on('fmReward'); S.me.fmDone = true; if (rw) S.me.bonus = (S.me.bonus || 0) + 1; saveMe(); track('first_month_completed'); S.sheet = null; render(); toast(rw ? 'Bonus class added — well done!' : 'First month done — well done!'); };
const prevGiftgo = ACT.giftgo; ACT.giftgo = e => { S.sheet = null; renderSheet(); prevGiftgo(e); };

/* ================= web → app handoff ================= */
const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
SHEETS.handoff = () => { const b = S.me && F.upcoming()[0], x = b && findItem(b.key);
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Get the app</h1><div class="rt"></div></header><div class="pg">
    <div class="ho-art">${ui('qr', 56)}</div><h2 class="ttl c">You're already signed in</h2><p class="mut c">Open Pulso on your phone — no password needed. Check-in, reminders and your bookings live there.</p>
    ${x ? `<div class="ho-cls"><small>Waiting for you in the app</small><div class="fyr"><div class="th">${A.cover(x.v.art, hash(x.c.name) % 3)}</div><div><b>${esc(x.c.name)}</b><p class="mut">${cap(F.dayWord(x.d))} · ${toHM(x.start)} · ${esc(x.v.name)}</p></div></div></div>` : ''}
    <button class="btn wide" data-a="openapp">Open the Pulso app</button><button class="btn ghost wide" data-a="toast" data-t="Demo: a sign-in link would be texted to your phone">Text me a sign-in link</button><button class="btn ghost wide" data-a="toast" data-t="Demo: your check-in pass would be added to Apple Wallet">Add check-in pass to Wallet</button>
    ${!isApp() && isIOS ? `<p class="mut small c" style="margin-top:12px">To install this demo: tap Share, then “Add to Home Screen”.</p>` : ''}</div>`; };
ACT.handoff = () => { track('app_handoff_shown'); openSheet({ v: 'handoff' }); };
ACT.openapp = () => { if (S.me) { S.me.app = true; saveMe(); } track('app_install', { via: 'deep_link', signed_in: !!S.me }); S.sheet = null; render(); toast(`Opened in the app${S.me ? ` — signed in as ${S.me.first}` : ''}`); };
wrap('trialgo', null, () => { if (S.me && !S.me.app) setTimeout(() => { if (!S.sheet) ACT.handoff(); }, 900); });
const prevWelcome = VIEWS.welcome;
VIEWS.welcome = t => { const r = F.recs(3);
  return `<div class="pg wel2"><span class="okc">${ui('check', 40)}</span><h1 class="ttl">Welcome to Pulso, ${esc(S.me.first)}!</h1><p class="mut">Your ${plan(S.me.plan).id} membership is active from ${dmy(parseYmd(S.me.start))}.</p>
    ${r.length ? `<h2 class="fh">Book your first class now</h2><p class="mut small">Picked for your interests and schedule.</p>${r.map(x => `<div class="agi"><div class="th" data-a="item" data-key="${esc(x.key)}">${A.cover(x.v.art, hash(x.c.name) % 3)}</div><div data-a="item" data-key="${esc(x.key)}"><b>${esc(x.c.name)}</b><p>${cap(F.dayWord(x.d))} · ${toHM(x.start)}</p><p class="mut">${esc(x.v.name)}</p></div><button class="btn sm" data-a="book" data-key="${esc(x.key)}">Book</button></div>`).join('')}` : ''}
    <button class="btn ghost wide" data-a="done" data-tab="home" style="margin-top:16px">Go to home</button></div>`; };
HOOKS.after.push(() => { if (S.me && !S.me.app && isApp()) { S.me.app = true; saveMe(); track('app_install', { via: 'standalone' }); } });

/* ================= item page: what to expect, reschedule, upgrade at the limit ================= */
function bringList(cat) {
  if (/Swim|Aqua/.test(cat)) return ['Swimsuit and cap', 'Towel and flip-flops'];
  if (/Sauna|Spa|Massage|Wellness/.test(cat)) return ['Swimsuit and flip-flops', 'Towel and robe are usually provided'];
  if (/Boulder|Climb/.test(cat)) return ['Comfortable clothes', 'Climbing shoes can be rented'];
  if (/Yoga|Pilates|Barre|Stretch|Mobility|Meditation|Breath/.test(cat)) return ['Comfortable clothes', 'Water — mats are provided'];
  if (/Box|Kick|Muay|Martial|Capoeira/.test(cat)) return ['Sports clothes and water', 'Hand wraps (can be rented)'];
  return ['Sports clothes and trainers', 'Water and a small towel'];
}
const prevItem = VIEWS.item;
VIEWS.item = t => {
  let h = prevItem(t); const x = findItem(t.key); if (!x) return h;
  const first = !S.me || !F.attended().some(a => a.vid === x.v.id);
  if (first && on('expect')) h = h.replace('<section class="blk"><h2>Important Info</h2>', `<section class="blk exp"><h2>${F.attended().length ? 'First time here?' : 'Your first visit'}</h2>
    <div class="exp-r">${ui('clock', 18)}<span><b>Arrive 10 minutes early</b>Tell the coach it's your first time — they'll show you around.</span></div>
    <div class="exp-r">${ui('qr', 18)}<span><b>Check in at reception</b>Show your code from the Check-in tab. No paper, no card.</span></div>
    <div class="exp-r">${ui('check', 18)}<span><b>Bring</b>${bringList(x.c.cat).join(' · ')}</span></div>
    ${x.type === 'class' ? `<div class="exp-r">${ui('cal', 18)}<span><b>Plans changed?</b>Reschedule or cancel for free until 1 hour before.</span></div>` : ''}</section><section class="blk"><h2>Important Info</h2>`);
  if (on('resched')) h = h.replace(/<button class="btn ghost wide" data-a="cancel" data-key="([^"]*)">Cancel booking<\/button>/, (m, k) => `<div class="btn2"><button class="btn ghost" data-a="resched" data-key="${k}">${ui('cal', 18)} Reschedule</button><button class="btn ghost" data-a="cancel" data-key="${k}">Cancel</button></div>`);
  if (member() && !x.booked) {
    const c = canUse(x.v), p = plan(S.me.plan);
    let to = null;
    if (c.why === 'plan') to = D.plans.slice(PLANS.indexOf(p.id) + 1).find(q => x.v.limits[q.id] != null);
    if (c.why === 'venue') to = D.plans.slice(PLANS.indexOf(p.id) + 1).find(q => (x.v.limits[q.id] || 0) > (x.v.limits[p.id] || 0));
    if (c.why === 'total') to = nextPlan(p.id);
    if (to) h = h.replace(/<footer class="act col">[\s\S]*<\/footer>\s*$/, `<footer class="act col"><p class="fc">${esc(api.whyTxt(c))}. ${to.id} includes it for +${eur(to.price[S.me.dur] - p.price[S.me.dur])}/month.</p><button class="btn wide" data-a="planto" data-p="${to.id}" data-src="limit">Upgrade to ${to.id} and ${x.type === 'class' ? 'book' : 'check in'}</button></footer>`);
  }
  return h;
};
function alts(key) {
  const x = findItem(key); if (!x) return [];
  const out = [];
  for (let i = 0; i < 7; i++) for (const y of classesOn(i, x.v)) if (y.c.name === x.c.name && y.key !== key && y.left && !y.booked) out.push(y);
  for (const y of classesOn(Math.max(0, Math.round((x.d - today0()) / 864e5)))) if (y.v.id !== x.v.id && y.c.cat === x.c.cat && y.left && !y.booked) out.push(y);
  return out.slice(0, 6);
}
const altRow = (from, y) => `<div class="agi"><div class="th">${A.cover(y.v.art, hash(y.c.name) % 3)}</div><div><b>${esc(y.c.name)}</b><p>${cap(F.dayWord(y.d))} · ${toHM(y.start)}</p><p class="mut">${esc(y.v.name)} · ${distTxt(y.v)}</p></div><button class="btn sm" data-a="movebk" data-from="${esc(from)}" data-to="${esc(y.key)}">Move</button></div>`;
SHEETS.resched = ({ key }) => { const x = findItem(key), a = alts(key);
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Reschedule</h1><div class="rt"></div></header><div class="pg">
    <p class="mut">Move <b>${esc(x.c.name)}</b> instead of missing it. Free until 1 hour before.</p><div class="agl">${a.length ? a.map(y => altRow(key, y)).join('') : '<p class="mut">No other times this week.</p>'}</div></div>`; };
SHEETS.cancelbk = ({ key }) => { const x = findItem(key), a = alts(key).slice(0, 3), b = S.me.bookings.find(y => y.key === key);
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Cancel booking?</h1><div class="rt"></div></header><div class="pg">
    <p class="mut">${b?.free ? 'Your free class goes back to your account. ' : ''}Can't make ${toHM(x.start)}? Move it to another time instead:</p>
    <div class="agl">${a.map(y => altRow(key, y)).join('')}</div>
    <button class="btn ghost wide danger" data-a="cancelyes" data-key="${esc(key)}" style="margin-top:14px">Yes, cancel booking</button></div>`; };
ACT.resched = e => { track('reschedule_opened'); openSheet({ v: 'resched', key: e.dataset.key }); };
const prevCancel = ACT.cancel;
ACT.cancel = e => openSheet({ v: 'cancelbk', key: e.dataset.key });
ACT.cancelyes = e => { S.sheet = null; track('booking_cancelled'); prevCancel(e); };
ACT.movebk = e => {
  const b = S.me.bookings.find(y => y.key === e.dataset.from), y = findItem(e.dataset.to); if (!b || !y) return;
  if (!b.free) { const c = canUse(y.v); if (!c.ok && y.v.id !== b.vid) return toast(api.whyTxt(c)); }
  Object.assign(b, { key: y.key, vid: y.v.id, date: y.date, t: y.t, name: y.c.name, cat: y.c.cat }); saveMe();
  track('booking_rescheduled', { from: e.dataset.from.split('|').slice(1, 3).join(' '), to: y.date + ' ' + y.t });
  S.sheet = null; const top = S.stack.at(-1); if (top?.v === 'item') top.key = y.key; render(); toast(`Moved to ${F.dayWord(y.d)} ${toHM(y.start)} — spot kept`);
};

/* ================= home additions ================= */
function habitCard() {
  if (!S.me || F.upcoming().length) return '';
  const last = F.attended().at(-1); if (!last || !last.t) return '';
  const v = V(last.vid); if (!v?.classes) return '';
  const wd = parseYmd(last.date).getDay(); let best = null;
  for (let i = 1; i <= 7; i++) for (const y of classesOn(i, v)) if (y.c.name === last.name && y.d.getDay() === wd && y.left) { if (!best || Math.abs(y.start - toMin(last.t)) < Math.abs(best.start - toMin(last.t))) best = y; }
  if (!best) return '';
  return `<section class="sec"><div class="sh"><h2>Make it a habit</h2></div><div class="nx habit"><div class="th" data-a="item" data-key="${esc(best.key)}">${A.cover(v.art, hash(best.c.name) % 3)}</div><div><b>${daysTo(best.d) >= 6 ? 'Same time next week?' : 'Same slot again?'}</b><p>${esc(best.c.name)} · ${cap(F.dayWord(best.d))} ${toHM(best.start)}</p><p class="mut">${esc(v.name)}</p><button class="btn sm" data-a="book" data-key="${esc(best.key)}">Book in one tap</button></div></div></section>`;
}
function convertCard() {
  if (!S.me?.trial || api.giftLeft() || !F.attended().length || F.upcoming().some(b => b.free)) return '';
  return `<section class="gift-c"><div class="gift-i">${ui('star', 26)}</div><div><b>Loved it? Keep going</b><p>Your free classes are done. Join now and get 50% off your first month — your streak and level stay.</p><button class="btn sm" data-a="plans">See memberships</button></div></section>`;
}
function upsellCard() {
  if (!member() || S.me.cancelAt) return '';
  const f = fit(); if (f.kind !== 'up') return '';
  return `<section class="fit up home"><div class="fit-i">${ui('bolt', 22)}</div><div><b>${f.p.checkins - f.used} check-in${f.p.checkins - f.used === 1 ? '' : 's'} left this month</b><p>${f.to.id}: ${f.to.checkins} check-ins${f.to.plus ? ` + ${f.to.plus} Plus visits` : ''} for +${eur(f.diff)}/month. Starts today.</p><button class="btn sm" data-a="planto" data-p="${f.to.id}" data-src="home">Upgrade to ${f.to.id}</button></div></section>`;
}
const prevHome = VIEWS.home;
VIEWS.home = t => {
  let h = prevHome(t);
  const fm = firstMonth(), extra = [];
  if (on('winback') && member() && S.me.cancelAt && daysTo(parseYmd(S.me.cancelAt)) <= 7) extra.push(winbackCard());
  if (on('renewal') && member()) { const r = renewInfo(); if (r.ends && daysTo(r.date) <= 15 && !S.me.cancelAt) extra.push(renewalCard()); }
  if (on('upsellHome')) extra.push(upsellCard());
  if (on('gift')) extra.push(convertCard());
  if (fm && on('checklist')) { h = h.replace(/<section class="gift-c">[\s\S]*?<\/section>/, ''); extra.push(checklistCard(fm)); }
  if (on('habit')) extra.push(habitCard());
  const block = extra.filter(Boolean).join('');
  const anchor = '<section class="sec"><div class="sh"><h2>For you</h2>';
  return block ? h.replace(anchor, block + anchor) : h;
};

/* ================= scenario switcher ================= */
const PRESET = { interests: ['yoga', 'spa', 'hiit'], slots: ['evening'], days: ['weekdays', 'weekends'], goals: ['relax', 'fit'], level: 'reg', dist: 3000, notify: true };
const POOL = D.venues.filter(v => v.classes?.length && v.limits.Classic != null);
const visit = (daysAgo, k, free) => { const v = POOL[k % POOL.length], c = v.classes[k % v.classes.length]; return { vid: v.id, date: ymd(addDays(today0(), -daysAgo)), t: c.times[c.times.length - 1], name: c.name, cat: c.cat, ...(free ? { free } : {}) }; };
const thisMonthVisits = n => { const dom = today0().getDate(); return Array.from({ length: n }, (_, i) => visit(Math.max(1, Math.round((i + 1) * (dom - 1) / (n + 1))), i + 1)); };
const acct = o => ({ first: 'Alex', last: 'Demo', email: 'alex@demo.test', title: 'Mr', plan: null, dur: null, start: ymd(today0()), trial: true, bookings: [], checkins: [], giftUsed: false, bonus: 0, seenAtt: 0, evAtt: 0, app: true, ...o });
const memberAcct = o => acct({ trial: false, plan: 'Classic', dur: 'monthly', giftUsed: true, fmDone: true, ...o });
const SCEN = [
  { g: 'New member journey' },
  { id: 'guest', t: 'First launch', s: 'Onboarding questions → For you' },
  { id: 'onboarded', t: 'Onboarded, nothing booked', s: 'For you on Home, For you filter in Classes & Venues' },
  { id: 'pf_series', push: ['d1', 'd3', 'd7', 'd14', 'd30'], base: 'onboarded', t: 'Pushes day 1–30', s: 'After install, until the first booking', c: 'Sent only while the member has no bookings yet. Stops as soon as the first class is booked.' },
  { id: 'booked', t: 'First class booked', s: 'Next up, what to expect, reschedule' },
  { id: 'pf_h3', push: ['h3'], base: 'booked', t: '3 h before the class', s: 'Mobile push on the lock screen', c: 'Sent for every booked class, 3 hours before it starts.' },
  { id: 'pf_h1', push: ['h1'], base: 'booked', t: '1 h before the class', s: 'Mobile push on the lock screen', c: 'Sent for every booked class, 1 hour before it starts.' },
  { id: 'after1', t: 'After the 1st class', s: 'Flame, visits this month' },
  { id: 'pf_second', push: ['second'], base: 'after1', t: 'Next day: second visit', s: 'At the time picked in onboarding', c: 'Sent the day after the first visit, if no second class is booked yet — at the time of day picked in onboarding.' },
  { id: 'after2', t: 'After 2 classes', s: 'Visit counter, same time next week' },
  { g: 'Member: upsell & downsell' },
  { id: 'active', t: 'Heavy user, near the limit', s: '8 of 10 check-ins → upgrade suggestion' },
  { id: 'low', t: 'Low usage', s: '1 visit this month → cheaper plan suggestion' },
  { id: 'pf_comeback', push: ['comeback'], base: 'low', t: '10 days without a visit', s: 'Comeback push', c: 'Sent after 10 days without a visit or booking.' },
  { g: 'End of subscription' },
  { id: 'renewal', t: 'Annual term ends in 4 days', s: 'Year in review, renew annual vs monthly' },
  { id: 'cancel', t: 'Wants to cancel', s: 'Reason → tailored offer → honest confirm' },
  { id: 'winback', t: 'Cancelled, ends in 3 days', s: 'Win-back offer on Home' },
];
const CUSTOM = {}, XSCEN = [];
const scenById = id => SCEN.find(x => x.id === id) || XSCEN.find(x => x.id === id);
const verOfScen = id => (XSCEN.find(x => x.id === id)?.vers) || ['full'];
function setScenario(id) {
  if (!scenById(id)) return;
  if (!verOfScen(id).includes(S.ver)) { S.ver = verOfScen(id)[0]; try { localStorage.setItem('pulso.ver', S.ver); } catch {} }
  const memNow = (o = {}) => memberAcct({ start: ymd(addDays(today0(), -Math.min(15, today0().getDate() - 1))), ...o });
  (api.timers || []).splice(0).forEach(clearTimeout);
  S.notes = []; S.chat = []; S.sup = null; S.cabPush = null; S.forYou = false; S.visitedOnly = false; $('#lock')?.remove(); S.stack = []; S.sheet = null; S.tab = 'home'; S.cx = null; S.onb = null; S.onbDone = true; S.prefs = JSON.parse(JSON.stringify(PRESET));
  $('#fx')?.classList.remove('show'); $('#push')?.classList.remove('show');
  let me = null;
  const fresh0 = (n, o = {}) => memberAcct({ start: ymd(addDays(today0(), -n)), ...o });
  if (id === 'guest') { me = fresh0(0); S.prefs = null; S.onbDone = false; S.onb = { step: 0 }; }
  if (id === 'onboarded' || id === 'booked') me = fresh0(1);
  if (id === 'after1') me = fresh0(3, { checkins: [visit(1, 2)], evAtt: 1 });
  if (id === 'after2') me = fresh0(7, { seenAtt: 1, evAtt: 2, checkins: [visit(6, 2), visit(1, 5)] });
  if (id === 'active' || id === 'cancel') me = memNow({ checkins: thisMonthVisits(8), plan: 'Classic' });
  if (id === 'low') me = memberAcct({ start: ymd(addDays(today0(), -75)), checkins: [visit(40, 3), visit(33, 4), visit(25, 6), ...thisMonthVisits(1)] });
  if (id === 'renewal') me = memberAcct({ dur: 'annual', start: ymd(addDays(addMonths(today0(), -12), 4)), checkins: Array.from({ length: 92 }, (_, i) => visit(2 + Math.round(i * 3.8), i)) });
  if (id === 'referral') me = memNow({ checkins: thisMonthVisits(4), bonus: 1, refs: [{ name: 'Maria', status: 'joined', at: ymd(addDays(today0(), -3)) }, { name: 'Jordi', status: 'invited', at: ymd(addDays(today0(), -1)) }] });
  if (id === 'winback') { const r = addDays(today0(), 3); me = memberAcct({ start: ymd(addMonths(r, -4)), cancelAt: ymd(r), checkins: [visit(20, 1), visit(12, 3), visit(5, 7)] }); }
  const cu = CUSTOM[id]; if (cu?.me) me = cu.me({ acct, memberAcct, memNow, visit, thisMonthVisits, addMonths });
  cu?.pre?.();
  if (me) S.accounts[me.email] = me;
  const fresh = id === 'after1' || !!cu?.fresh;
  S.me = me; if (me) { me.seenAtt = me.seenAtt ?? 0; me.evAtt = fresh ? 0 : (me.checkins.length + me.bookings.length); if (!fresh && id !== 'after2' && !cu?.keepSeen) me.seenAtt = me.checkins.length; }
  persist(); track('demo_scenario', { id }); S.scenId = id; try { localStorage.setItem('pulso.scen', id); } catch {}
  if (id === 'booked') { const r = F.recs(15).find(x => canUse(x.v).ok); if (r) ACT.book({ dataset: { key: r.key } }); }
  if (id === 'cancel') { S.tab = 'profile'; S.stack = [{ v: 'manage' }]; S.cx = { step: 1 }; S.stack.push({ v: 'cancel' }); }
  if (id === 'low') { S.tab = 'profile'; }
  if (id === 'referral') { S.tab = 'profile'; setTimeout(() => openSheet({ v: 'ref' }), 50); }
  cu?.post?.();
  render();
  if (!S._quiet) toast(`Scenario: ${scenById(id).t}`);
}
SHEETS.scen = () => `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Demo scenarios</h1><div class="rt"></div></header><div class="pg">
  <div class="chipw">${['v1', 'v2', 'full'].filter(k => VERS[k]).map(k => `<button class="chip${S.ver === k ? ' on' : ''}" data-a="setver" data-v="${k}">${VERS[k].name} · ${VERS[k].sub}</button>`).join('')}</div>
  <p class="mut small">${curVer().d} Data is synthetic and stays on this device.</p>
  ${curVer().scen.map(x => x.g ? `<h2 class="fh">${x.g}</h2>` : `<button class="scn${x.push ? ' pz' : ''}" data-a="${x.push ? 'cabpush' : 'setscen'}" data-id="${x.id}"><span><b>${x.push ? '🔔 ' : ''}${x.t}</b><small>${x.s}</small></span>${ui('chev', 18)}</button>`).join('')}
  <button class="lnk c" data-a="fabhide">${S.fabOff ? 'Show' : 'Hide'} the Demo button</button></div>`;
ACT.scen = () => openSheet({ v: 'scen' });
ACT.setscen = e => setScenario(e.dataset.id);
try { S.fabOff = localStorage.getItem('pulso.fab') === 'off'; } catch {}
ACT.fabhide = () => { S.fabOff = !S.fabOff; try { localStorage.setItem('pulso.fab', S.fabOff ? 'off' : 'on'); } catch {} S.sheet = null; render(); toast(S.fabOff ? 'Demo button hidden — Profile → Demo controls brings it back' : 'Demo button shown'); };
HOOKS.after.push(() => {
  let f = $('#demo-fab'); if (!f) { $('#app').insertAdjacentHTML('beforeend', `<button id="demo-fab" data-a="scen" aria-label="Demo scenarios">Demo</button>`); f = $('#demo-fab'); }
  f.hidden = !!S.fabOff;
});
const prevReset = ACT.dreset; ACT.dreset = () => { try { localStorage.removeItem(EVK); localStorage.removeItem('pulso.scen'); } catch {} prevReset(); };
const fromHash = () => { const m = location.hash.match(/demo=(\w+)/); if (m && scenById(m[1])) { setScenario(m[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch {} } };
setTimeout(fromHash, 0); addEventListener('hashchange', fromHash);

/* ================= PM view ================= */
SHEETS.pm = () => {
  const me = S.me, a = me ? F.attended() : [], day = d => me ? Math.round((parseYmd(d) - parseYmd(me.start)) / 864e5) + 1 : 0;
  const second = a[1] ? day(a[1].date) : null;
  const steps = [
    ['Sign-up', !!me, me ? `day 1 · ${me.trial ? 'free trial' : me.plan}` : ''],
    ['App install', !!me?.app, me?.app ? 'signed in via link' : ''],
    ['First booking', !!me && ((me.bookings || []).length + (me.checkins || []).length) > 0, ''],
    ['First visit', a.length >= 1, a[0] ? `day ${day(a[0].date)}` : ''],
    ['Second visit ≤ 30 days', a.length >= 2 && second <= 30, second ? `day ${second}` : ''],
  ];
  const KPI = [['First booking', 'Onboarding, For you on Home and in Classes & Venues, pushes after install'], ['Second-visit rate (30 days)', 'Flame + visit counter, “same time next week”, pushes at preferred time, reschedule'], ['First-month cancellations', 'Plan fit, pause, reason-based offer'], ['Plan-change completion', 'Upgrade at the limit, compare with your venues, one confirm screen'], ['Referral sign-ups', 'Invite card after the first visit, +1 free class for each friend who joins']].filter(k => on('ref') || k[0] !== 'Referral sign-ups');
  const fmt = p => Object.entries(p || {}).map(([k, v]) => `${k}=${v}`).join(' ');
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>PM view</h1><div class="rt"></div></header><div class="pg">
    <h2 class="fh">This member's funnel</h2><ol class="fml">${steps.map(([t, d, s]) => `<li class="${d ? 'done' : ''}"><i>${d ? ui('check', 14) : ''}</i><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></li>`).join('')}</ol>
    <h2 class="fh">KPIs and what moves them</h2>${KPI.map(([k, f]) => `<div class="kpi"><b>${k}</b><small>${f}</small></div>`).join('')}
    <h2 class="fh">Event log <small class="mut">(${EV.length})</small></h2><div class="evl">${EV.slice().reverse().slice(0, 40).map(e => `<div><time>${new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time><b>${e.name}</b><span>${esc(fmt(e.props))}</span></div>`).join('') || '<p class="mut">No events yet.</p>'}</div>
    <button class="lnk c" data-a="evclear">Clear log</button></div>`;
};
ACT.pmview = () => openSheet({ v: 'pm' });
ACT.evclear = () => { EV = []; try { localStorage.removeItem(EVK); } catch {} renderSheet(); };

/* ================= invite a friend ================= */
const REF_MAX = 5, FRIENDS = ['Maria', 'Jordi', 'Lucía', 'Pablo', 'Nuria', 'Marc', 'Laia'];
function earned() { return (S.me?.refs || []).filter(x => x.status === 'joined').length; }
const refCode = () => S.me ? `${(S.me.first.toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '').slice(0, 6) || 'PULSO')}-${(hash(S.me.email) % 1679616).toString(36).toUpperCase().padStart(4, '0')}` : '';
const refLink = () => `${location.origin}${location.pathname}?ref=${refCode()}`;
SCEN.push({ g: 'Referral' }, { id: 'referral', t: 'Invite friends', s: '1 friend joined → +1 free class, share link' });
SHEETS.ref = () => {
  if (!S.me) return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Invite friends</h1><div class="rt"></div></header><div class="pg"><p class="mut">Log in to get your invite link.</p><button class="btn wide" data-a="login">Log in</button></div>`;
  const list = S.me.refs || [], n = earned();
  return `<header class="bar"><button class="ib" data-a="closesheet" aria-label="Close">${ui('close')}</button><h1>Invite friends</h1><div class="rt"></div></header><div class="pg">
    <div class="gift-hero">${ui('gift', 56)}</div><h2 class="ttl c">Invite a friend,<br>get a free class</h2>
    <p class="mut c">When a friend you invite becomes a Pulso member, you get +1 free class. It doesn't use a check-in.</p>
    <div class="ref-code"><div><small>Your code</small><b>${refCode()}</b></div><button class="btn ghost sm" data-a="refcopy">Copy</button></div>
    <button class="btn wide" data-a="refshare">${ui('share', 18)} Share invite link</button>
    <ol class="ref-steps"><li><i>1</i><span>Send your link or code to a friend</span></li><li><i>2</i><span>They join Pulso with any membership</span></li><li><i>3</i><span>You get +1 free class — book any class with it</span></li></ol>
    <div class="ref-p"><div class="sh"><b>Your free classes from invites</b><span class="mut small">${n} of ${REF_MAX} this year</span></div><div class="meter sm"><i style="width:${n / REF_MAX * 100}%"></i></div></div>
    ${list.length ? `<h2 class="fh">Your invites</h2>${list.slice().reverse().map(x => `<div class="ref-r"><span class="av sm">${esc(x.name[0])}</span><span><b>${esc(x.name)}</b><small>${x.status === 'joined' ? `Joined ${dmy(parseYmd(x.at))}` : `Invited ${dmy(parseYmd(x.at))} · not joined yet`}</small></span>${x.status === 'joined' ? `<em class="ok">+1 class</em>` : `<em class="mut">Pending</em>`}</div>`).join('')}` : ''}
    <button class="lnk c" data-a="refsim">Demo: simulate a friend joining</button>
    <p class="mut small c">The free class is added after your friend's first payment. Up to ${REF_MAX} free classes a year.</p></div>`;
};
ACT.refopen = () => { track('referral_opened', { source: topView().v }); openSheet({ v: 'ref' }); };
const copy = (t, msg) => { try { navigator.clipboard.writeText(t).then(() => toast(msg), () => toast(t)); } catch { toast(t); } };
ACT.refcopy = () => { copy(refCode(), 'Code copied'); track('referral_shared', { via: 'code' }); };
ACT.refshare = () => {
  const url = refLink(), text = `I work out with Pulso — gyms, yoga, pools and spas across Barcelona with one membership. Join with my link: ${url}`;
  track('referral_shared', { via: navigator.share ? 'share_sheet' : 'copy' });
  if (navigator.share) navigator.share({ title: 'Join me on Pulso', text, url }).catch(() => {}); else copy(url, 'Invite link copied');
};
ACT.refsim = () => {
  if (earned() >= REF_MAX) return toast(`You've reached ${REF_MAX} free classes this year`);
  const list = S.me.refs || (S.me.refs = []), pend = list.find(x => x.status === 'invited');
  const name = pend ? pend.name : FRIENDS.find(f => !list.some(x => x.name === f)) || 'Alex';
  if (pend) Object.assign(pend, { status: 'joined', at: ymd(today0()) }); else list.push({ name, status: 'joined', at: ymd(today0()) });
  S.me.bonus = (S.me.bonus || 0) + 1; saveMe(); track('referral_converted', { n: earned() });
  renderSheet(); render();
  setTimeout(() => F.sendPush({ title: `${name} joined Pulso!`, body: 'Thanks for the invite — your free class is ready. Book any class, it won\'t use a check-in.', tab: 'home' }), 600);
};
ACT.refhide = () => { S.me.refHide = true; saveMe(); render(); };
const prevPromo = ACT.promo;
ACT.promo = e => { const v = ($('#su-promo')?.value || '').trim().toUpperCase(); if (/^[A-Z]{1,6}-[A-Z0-9]{4}$/.test(v)) { S.draft.ref = v; track('referral_code_entered', { code: v }); toast('Code applied — your friend will get a free class when you join'); } else if (v) toast('This code isn\'t valid'); else prevPromo(e); };
function refCard() {
  if (!on('ref') || !S.me || S.me.refHide || !F.attended().length || earned() >= REF_MAX) return '';
  return `<section class="ref-c"><div class="gift-i">${ui('gift', 24)}</div><div><b>Invite a friend, get a free class</b><p>When a friend joins Pulso with your link, you get +1 class on us.</p><button class="btn sm" data-a="refopen">Invite friends</button></div><button class="ib sm x" data-a="refhide" aria-label="Dismiss">${ui('close', 16)}</button></section>`;
}
const prevHome2 = VIEWS.home;
VIEWS.home = t => { const h = prevHome2(t), c = refCard(), a = '<section class="sec"><div class="sh"><h2>Trending in Barcelona</h2>'; return c ? h.replace(a, c + a) : h; };

/* ================= desktop demo cabinet ================= */
try { S.scenId = localStorage.getItem('pulso.scen') || null; } catch {}
const DESK = matchMedia('(min-width: 1000px)');
const sc = id => { setScenario(id); };
const flash = (sel, block = 'center') => setTimeout(() => { const el = $(sel); if (!el) return; el.scrollIntoView({ block, behavior: 'smooth' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800); }, 200);
const noCelebrate = () => { if (S.me) { S.me.seenAtt = F.attended().length; saveMe(); } };
const toItem = key => { if (key) push({ v: 'item', key }); };
const FEATS = [
  { g: 'Onboarding & personalization' },
  { id: 'onb', t: 'Onboarding questionnaire', d: 'Interests, time of day, days, goal, level, reminders opt-in', k: 'Activation', run: () => sc('guest') },
  { id: 'foryou', t: '“For you” on Home', d: 'Classes matched to the answers, with the reason shown', k: 'First booking', run: () => { sc('onboarded'); flash('.fy'); } },
  { id: 'forfilter', t: '“For you” filter in Classes & Venues', d: 'One chip on top: only what matches your answers', k: 'First booking', run: () => { sc('onboarded'); S.forYou = true; S.tab = 'classes'; render(); flash('.fyc'); } },
  { id: 'visited', t: '“Visited” filter and tag', d: 'Rebook places you\'ve been in one tap — Classes & Venues', k: '2nd visit ≤ 30d', run: () => { sc('active'); S.visitedOnly = true; S.tab = 'venues'; S.venuesView = 'list'; render(); flash('[data-a=visitedonly]'); } },
  { id: 'agent', t: 'Agent tab — text and voice', d: 'Say what you feel like, get bookable options (EN / RU)', k: 'First booking', run: () => { sc('onboarded'); S.tab = 'agent'; render(); } },
  { g: 'First visit' },
  { id: 'expect', t: '“Your first visit” card', d: 'Arrive early, how check-in works, what to bring', k: 'Show-up rate', run: () => { sc('booked'); toItem(F.upcoming()[0]?.key); flash('.exp'); } },
  { id: 'resched', t: 'Reschedule instead of no-show', d: 'Move a booking in one tap; cancel offers other times first', k: 'Show-up rate', run: () => { sc('booked'); const b = F.upcoming()[0]; if (b) { toItem(b.key); ACT.resched({ dataset: { key: b.key } }); } } },
  { g: 'Habit & gamification' },
  { id: 'flame', t: 'Flame after a class', d: 'Celebration with your visits this month', k: '2nd visit ≤ 30d', run: () => sc('after1') },
  { id: 'habit', t: '“Same time next week?”', d: 'One-tap rebooking of the slot you just did', k: '2nd visit ≤ 30d', run: () => { sc('after2'); noCelebrate(); flash('.habit'); } },
  { id: 'xp', t: 'Visit counter: every 10th visit is free', d: 'Flame with your visits in the header; progress in Profile', k: 'Retention', run: () => { sc('active'); S.tab = 'profile'; render(); flash('.loy', 'start'); } },
  { g: 'Membership: upsell & downsell' },
  { id: 'card', t: 'Membership card + plan fit', d: 'Plan, price, usage, renewal, and whether the plan fits', k: '1st-month cancels', run: () => { sc('low'); flash('.mcard2', 'start'); } },
  { id: 'upsell', t: 'Upsell near the limit', d: '“2 check-ins left” → upgrade that starts today', k: 'Plan-change completion', run: () => { sc('active'); flash('.fit.up'); } },
  { id: 'limit', t: 'Upgrade from a locked venue', d: 'Venue not in your plan → upgrade and check in', k: 'Plan-change completion', run: () => { sc('active'); const v = V('salt'); if (v?.free?.[0]) toItem(`salt|${ymd(today0())}|free|${v.free[0].name}`); flash('.act'); } },
  { id: 'downsell', t: 'Downsell to a cheaper plan', d: 'Compare plans on the venues you actually use', k: '1st-month cancels', run: () => { sc('low'); push({ v: 'planchange', to: 'Essential' }); } },
  { id: 'pause', t: 'Pause instead of cancel', d: '1–3 months, no charges, visits kept', k: '1st-month cancels', run: () => { sc('active'); S.tab = 'profile'; S.stack = [{ v: 'manage' }]; render(); ACT.pausesheet(); } },
  { g: 'End of subscription' },
  { id: 'cancel', t: 'Cancel with a tailored offer', d: 'Reason → one honest offer → equal-weight confirm', k: '1st-month cancels', run: () => sc('cancel') },
  { id: 'winback', t: 'Win-back before it ends', d: 'Cancelled member gets 40% off to stay', k: 'Churn', run: () => { sc('winback'); flash('.wb'); } },
  { id: 'renewal', t: 'Annual renewal + year in review', d: 'Visits, favourite activity, renew annual vs monthly', k: 'Renewal rate', run: () => { sc('renewal'); flash('.renew'); } },
  { g: 'Growth & analytics' },
  { id: 'ref', t: 'Invite a friend', d: 'You get +1 free class when a friend joins', k: 'Referral sign-ups', run: () => sc('referral') },
  { id: 'pm', t: 'PM view: funnel & events', d: 'Where this member is in the funnel, tracked events', k: 'All KPIs', run: () => ACT.pmview() },
];
const viewName = () => { const t = topView(); const n = { home: 'Home', venues: 'Venues', classes: 'Classes', agent: 'Agent', checkin: 'Check-in', profile: 'Profile', item: 'Class page', venue: 'Venue page', plans: 'Memberships', manage: 'Manage membership', planchange: 'Plan change', cancel: 'Cancel flow', planok: 'Confirmation', welcome: 'Welcome', signup: 'Sign-up', payment: 'Payment' }[S.onb ? 'onb' : t.v] || (S.onb ? 'Onboarding' : t.v); return n + (S.sheet ? ` · ${{ fm: 'first-month checklist', handoff: 'get the app', resched: 'reschedule', cancelbk: 'cancel booking', pause: 'pause', ref: 'invite friends', pm: 'PM view', notes: 'notifications', trial: 'free account', scen: 'scenarios', support: 'help & support' }[S.sheet.v] || S.sheet.v}` : ''); };
function stateRows() {
  const me = S.me, rows = [];
  const scn = scenById(S.scenId), vv = VERS[S.ver] || VERS.full;
  rows.push(['Version', vv.name]);
  rows.push(['Scenario', scn && verOfScen(scn.id).includes(S.ver) ? scn.t : 'Custom']);
  rows.push(['Screen', viewName()]);
  if (!me) { rows.push(['Member', 'Guest — not signed in']); rows.push(['Preferences', S.prefs ? S.prefs.interests.map(id => F.INTERESTS.find(i => i.id === id)?.label).join(', ') : 'Not set']); return rows; }
  const a = F.attended(), free = (!me.giftUsed ? 1 : 0) + (me.bonus || 0), xi = F.xpInfo(), fm = firstMonth();
  rows.push(['Member', `${me.first} ${me.last || ''}`.trim()]);
  if (member()) { const p = plan(me.plan), pr = promoOn(); rows.push(['Plan', `${p.id} · ${dur(me.dur).label} · ${eur(priceNow(), !!pr)}/mo${pr ? ` (−${pr.pct}%)` : ''}`]); rows.push(['Status', statusLine().replace(/<[^>]+>/g, '')]); rows.push(['This month', `${usage(null).total} / ${p.checkins} check-ins`]); }
  else rows.push(['Plan', 'Free trial']);
  rows.push(['Visits', `${a.length} total`]);
  if (on('gift') || free) rows.push(['Free classes', free ? `${free} to use` : 'None']);
  if (member()) { const mv = a.filter(x => x.date.slice(0, 7) === ymd(today0()).slice(0, 7)).length; rows.push(['Visits this month', String(mv)]); }
  if (on('loyalty')) rows.push(['To a free class', `${F.loyalty().prog} / ${F.LOY} visits`]);
  if (fm && on('checklist')) rows.push(['First month', `Day ${fm.day} · ${fm.n}/${fm.steps.length} steps`]);
  if ((me.refs || []).length) rows.push(['Invites', `${earned()} joined · ${(me.refs || []).length - earned()} pending`]);
  rows.push(['App', me.app ? 'Installed, signed in' : 'Web only']);
  return rows;
}
const VERS = { full: { name: 'Full', sub: 'All ideas', d: 'Everything prototyped: visit counter, AI agent, lock-screen pushes, referrals, win-back, renewal — on top of V1 and V2. Paid members, no free trial.', scen: SCEN, feats: FEATS } };
const curVer = () => VERS[S.ver] || VERS.full;
const groupsOf = list => { const gs = []; let cur = null; for (const x of list) { if (x.g) { cur = { g: x.g, items: [] }; gs.push(cur); } else cur.items.push(x); } return gs; };
const verTabs = () => `<div class="cab-ver">${['v1', 'v2', 'full'].filter(k => VERS[k]).map(k => `<button class="${S.ver === k ? 'on' : ''}" data-a="setver" data-v="${k}"><b>${VERS[k].name}</b><small>${VERS[k].sub}</small></button>`).join('')}</div><p class="cab-vd">${curVer().d}</p>`;
const pzBox = items => { const x = items.find(y => y.push && y.id === S.cabPush); if (!x) return '';
  const L = api.G.lastLock || [];
  return `<div class="cab-pz"><b>🔔 ${esc(x.t)}</b><p>${esc(x.c || '')}</p>${L.length ? `<ol>${L.map((n, i) => `<li><button data-a="lockone" data-i="${i}"><em>${esc(n.when)}</em><span>${esc(n.title)}</span><small>${esc(n.body)}</small></button></li>`).join('')}</ol>` : ''}</div>`; };
function cabHTML() {
  const vv = curVer(), groups = groupsOf(vv.scen), FEATS = vv.feats;
  let n = 0;
  return `<header class="cab-h"><span class="logo">${api.logo()}</span><div><b>Demo cabinet</b><small>Onboarding & Activation ideas · pick a version, then a scenario or a feature</small></div></header>
    <section class="cab-s"><h3>Version</h3>${verTabs()}</section>
    <section class="cab-s"><h3>Member journey</h3>${groups.map(g => `<div class="cab-g"><small>${g.g}</small><div class="cab-chips">${g.items.map(x => x.push ? `<button class="cab-chip pz${S.cabPush === x.id ? ' on' : ''}" data-a="cabpush" data-id="${x.id}" title="${esc(x.s)}">🔔 ${x.t}</button>` : `<button class="cab-chip${S.scenId === x.id && !S.cabPush ? ' on' : ''}" data-a="cabscen" data-id="${x.id}" title="${esc(x.s)}">${x.t}</button>`).join('')}</div>${pzBox(g.items)}</div>`).join('')}</section>
    <section class="cab-s"><h3>Current state</h3><dl class="cab-st">${stateRows().map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></section>
    <section class="cab-s"><h3>Features we added <span>${FEATS.filter(f => f.id).length}</span></h3>${FEATS.map(f => f.g ? `<small class="cab-fg">${f.g}</small>` : `<button class="cab-f${S.cabFeat === f.id ? ' on' : ''}" data-a="cabfeat" data-id="${f.id}"><i>${++n}</i><span><b>${f.t}</b><small>${f.d}</small></span><em>${f.k}</em></button>`).join('')}</section>
    <footer class="cab-foot"><button class="btn ghost sm" data-a="pmview">PM view</button><button class="btn ghost sm" data-a="dreset">Reset demo</button><small>On a phone the same link opens the app full-screen; scenarios are under the DEMO tab.</small></footer>`;
}
function renderCab() {
  document.body.classList.toggle('desk', DESK.matches);
  let el = $('#cab');
  if (!DESK.matches) { if (el) el.hidden = true; return; }
  if (!el) { document.body.insertAdjacentHTML('beforeend', '<aside id="cab" aria-label="Demo controls"></aside>'); el = $('#cab'); }
  el.hidden = false; const st = el.scrollTop; el.innerHTML = cabHTML(); el.scrollTop = st;
}
ACT.cabscen = e => { S.cabFeat = null; setScenario(e.dataset.id); };
ACT.cabfeat = e => { const f = curVer().feats.find(x => x.id === e.dataset.id); if (!f) return; S.cabFeat = f.id; track('demo_feature_opened', { id: f.id }); S._quiet = true; try { f.run(); } finally { S._quiet = false; } renderCab(); };
HOOKS.after.push(renderCab);
ACT.setver = e => { const v = e.dataset.v; if (!VERS[v]) return; S.ver = v; try { localStorage.setItem('pulso.ver', v); } catch {} S.cabFeat = null; S.sheet = null; track('demo_version', { v }); setScenario(VERS[v].start); const el = $('#cab'); if (el) el.scrollTop = 0; };
api.G = { VERS, CUSTOM, XSCEN, setScenario, scenById, track, flash, toItem, noCelebrate, fit, fitCard, member, renewInfo, priceNow, promoOn, firstMonth, usage, PRESET, topView, daysTo, cap, nextPlan };
DESK.addEventListener?.('change', () => render());
document.addEventListener('click', () => setTimeout(() => { if (DESK.matches) { const el = $('#cab'); if (el) { const st = el.scrollTop; el.innerHTML = cabHTML(); el.scrollTop = st; } } }, 60));

setTimeout(() => { const m = location.search.match(/[?&]ref=([A-Z]{1,6}-[A-Z0-9]{4})/i); if (m && !S.me) { S.draft.ref = m[1].toUpperCase(); toast('A friend invited you to Pulso'); } }, 300);
};
