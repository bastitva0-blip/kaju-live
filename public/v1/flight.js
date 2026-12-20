// Flight booking flow (Figma "V1 · Progressive Disclosure"): one growing card, then results, fare, travellers, add-ons, pay, done.
(() => {
  const { el, esc, inr, iso, fmtDate, today } = K;
  const AIR = [['IndiGo', '6E', '#001b94', 1], ['Air India', 'AI', '#d6202c', 1.12], ['Akasa Air', 'QP', '#ff6d38', .96], ['SpiceJet', 'SG', '#e4252b', .93], ['Air India Express', 'IX', '#c9302c', .9]];
  const GEO = Object.fromEntries('DEL28.56,77.10 BOM19.09,72.87 BLR13.20,77.71 MAA12.99,80.17 HYD17.24,78.43 CCU22.65,88.45 LKO26.76,80.89 GOI15.38,73.83 JAI26.82,75.81 PNQ18.58,73.92 AMD23.07,72.63 COK10.15,76.40 SXR33.99,74.77 IXL34.14,77.55 ATQ31.71,74.80 DED30.19,78.18 VNS25.45,82.86 IXB26.68,88.33 GAU26.11,91.59 TRV8.48,76.92 IXZ11.64,92.73 UDR24.62,73.90 IXC30.67,76.79 PAT25.59,85.09 DXB25.25,55.36 SIN1.36,103.99 BKK13.69,100.75 MLE4.19,73.53 CMB7.18,79.88'.split(' ').map(x => [x.slice(0, 3), x.slice(3).split(',').map(Number)]));
  const CLS = ['Economy', 'Premium Economy', 'Business'], CLSX = { Economy: 1, 'Premium Economy': 1.8, Business: 3.2 };
  const FARES = ['Student', 'Armed Forces', 'Senior Citizen'], OFF = { Student: .06, 'Armed Forces': .1, 'Senior Citizen': .06 };
  const MEALS = [['🍛', 'Veg biryani', 350], ['🥪', 'Paneer sandwich', 250], ['🥣', 'Poha', 200], ['🍚', 'Idli sambar', 220], ['🍗', 'Chicken biryani', 400], ['☕', 'Masala chai', 100]];
  const BAGS = [[0, 'No extra bag', 0], [5, '+5 kg', 1800], [10, '+10 kg', 3500]];
  const I = {
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h15l-4-4M20 15H5l4 4"/></svg>',
    plane: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21h20M4 14l3-.5 2 2 11-5c1-.5 1.8.6 1 1.3L13 17H6z"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  };
  let s = {};

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const km = (a, b) => { const [la1, lo1] = GEO[a], [la2, lo2] = GEO[b], R = Math.PI / 180; const x = Math.sin((la2 - la1) * R / 2) ** 2 + Math.cos(la1 * R) * Math.cos(la2 * R) * Math.sin((lo2 - lo1) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
  const mins = (a, b) => Math.round((30 + km(a, b) / 12.5) / 5) * 5;
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const same = (a, b) => a && b && iso(a) === iso(b);
  const sd = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const dur = m => `${Math.floor(m / 60)}h ${m % 60}m`;
  const cname = code => K.city(code)?.name || code;
  const intl = () => s.from.region === 'intl' || s.to.region === 'intl';
  const seats = () => s.ad + s.sn + s.ch;
  const paxN = () => seats() + s.inf;
  const paxLabel = () => [[s.ad, 'Adult'], [s.sn, 'Senior'], [s.ch, 'Child'], [s.inf, 'Infant']].filter(x => x[0]).map(([n, t]) => `${n} ${t}${n > 1 ? (t === 'Child' ? 'ren' : 's') : ''}`).join(', ');
  const cost = f => Math.round(f.price * CLSX[s.cls] * (s.ad + s.sn + s.ch * .9) * (1 - (OFF[s.fare] || 0)) / 10) * 10 + s.inf * 1500;
  const weekend = () => { const d = today(); return addD(d, ((6 - d.getDay() + 7) % 7) || 7); };
  const fsheet = o => { const sh = K.sheet(o); sh.querySelector('.sheet').classList.add('fl'); return [sh, sh.querySelector('.bd')]; };
  const toEnd = n => { n.parentNode.append(n); K.scroll(); };

  function parseDate(t) {
    t = t.toLowerCase(); const d = today();
    if (/day after/.test(t)) return addD(d, 2);
    if (/tomorrow|\bkal\b/.test(t)) return addD(d, 1);
    if (/today|\baaj\b/.test(t)) return d;
    if (/weekend/.test(t)) return weekend();
    const m = t.match(/(\d{1,2})\s*(?:st|nd|rd|th)?\s*([a-z]{3})|([a-z]{3})[a-z]*\s+(\d{1,2})/), mon = m && 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2] || m[3]);
    if (m && mon >= 0 && mon % 3 === 0) { const x = new Date(d.getFullYear(), mon / 3, +(m[1] || m[4])); if (x < d) x.setFullYear(x.getFullYear() + 1); return x; }
    const wd = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].findIndex(w => new RegExp('\\b' + w).test(t));
    return wd >= 0 ? addD(d, ((wd - d.getDay() + 7) % 7) || 7) : null;
  }

  function gen(from, to, date) {
    const R = rng(hash(from.code + to.code + iso(date)));
    const direct = from.hub || to.hub, isIntl = from.region === 'intl' || to.region === 'intl';
    const pref = [from, to].some(c => c.region === 'north' || c.region === 'east') ? 'DEL' : 'BOM';
    const via = [from.code, to.code].includes(pref) ? (pref === 'DEL' ? 'BOM' : 'DEL') : pref;
    const days = Math.max(0, Math.round((date - today()) / 864e5));
    const base = (2200 + km(from.code, to.code) * 4.2) * (isIntl ? 1.6 : 1) + (isIntl ? 5000 : 0), surge = 1 + Math.max(0, 14 - days) / 28;
    return Array.from({ length: 12 }, (_, i) => {
      const a = AIR[Math.floor(R() * AIR.length)], stop = !direct || R() < .3;
      const d = stop ? mins(from.code, via) + mins(via, to.code) + 60 + Math.floor(R() * 8) * 15 : mins(from.code, to.code) + Math.floor(R() * 3) * 5;
      const dep = 330 + Math.floor(R() * 204) * 5;
      const price = Math.round(base * surge * a[3] * (stop ? .88 : 1) * (.85 + R() * .35) / 10) * 10;
      return { id: i, air: a[0], code: a[1], color: a[2], no: a[1] + (100 + Math.floor(R() * 900)), dep, arr: dep + d, dur: d, stop: stop ? via : null, price, up: 1.05 + R() * .1 };
    });
  }

  function rank() {
    const L = s.list, c = [...L].sort((a, b) => cost(a) - cost(b))[0], f = [...L].sort((a, b) => a.dur - b.dur || cost(a) - cost(b))[0];
    const sc = x => cost(x) / cost(c) + x.dur / f.dur + (x.stop ? .4 : 0) + (x.dep < 360 || x.dep > 1260 ? .3 : 0); // avoid red-eyes for older travellers
    const best = [...L].sort((a, b) => sc(a) - sc(b)), k = best.find(x => x !== c && x !== f) || best[0];
    s.tags = new Map([[k.id, "Kaju's pick"], [f.id, 'Fastest'], [c.id, 'Cheapest']]);
    s.top = [...new Set([k, c, f, ...best])].slice(0, 3);
  }

  const fCard = f => {
    const t = s.tags.get(f.id), c = cost(f);
    return `<button class="fl-card" data-id="${f.id}" aria-label="${esc(f.air)}, ${hm(f.dep)} to ${hm(f.arr)}, ${f.stop ? '1 stop' : 'non stop'}, ${inr(c)}">
<span class="fl-l1">${t ? `<span class="tag">${t}</span>` : '<span></span>'}<span><s class="strike">${inr(Math.round(c * f.up / 10) * 10)}</s> <b class="price">${inr(c)}</b></span></span>
<span class="fl-l2"><span class="fl-logo" style="background:${f.color}">${f.code}</span><span>${esc(f.air)}</span><span class="mut small">• ${f.no}</span></span>
<span class="fl-l3"><span><b>${hm(f.dep)}</b><small>${s.from.code}</small></span><span class="fl-dur small mut">${dur(f.dur)} • ${f.stop ? '1 stop via ' + cname(f.stop) : 'Non stop'}</span><span class="r"><b>${hm(f.arr)}${f.arr >= 1440 ? '<sup>+1</sup>' : ''}</b><small>${s.to.code}</small></span></span>
${paxN() > 1 ? `<span class="small mut">for all ${paxN()} travellers</span>` : ''}</button>`;
  };

  // ---------- stage card ----------
  function render() {
    const st = s.stage, side = k => { const c = s[k]; return `<button class="fl-side${k === 'to' ? ' r' : ''}" data-k="${k}"><span class="lab">${k === 'from' ? 'From' : 'To'}${c ? ' - ' + c.code : ''}</span><span class="val">${c ? esc(c.name) : 'Choose city'}</span></button>`; };
    s.card.innerHTML = `<div class="row fl-cities${st === 1 ? ' hi' : ''}">${side('from')}<button class="ib fl-swap" data-k="swap" aria-label="Swap cities">${I.swap}</button>${side('to')}</div>
${st >= 2 ? `<button class="row${st === 2 ? ' hi' : ''}" data-k="date"><span><span class="lab">Travel Date</span><span class="val">${s.date ? fmtDate(s.date) : 'Pick a date'}</span></span><span class="r"><span class="lab">Return</span><span class="val">${s.ret ? fmtDate(s.ret) : '-'}</span></span></button>` : ''}
${st >= 3 ? `<button class="row${st === 3 ? ' hi' : ''}" data-k="pax"><span><span class="lab">Travellers</span><span class="val">${paxLabel()}</span></span><span class="r"><span class="lab">Class</span><span class="val">${s.cls}</span></span></button>` : ''}
${st >= 4 ? `<div class="fl-sp"><span class="lab">Special Fares (optional)</span><div class="chips">${FARES.map(f => `<button class="chip${s.fare === f ? ' on' : ''}" data-k="fare" data-f="${f}" aria-pressed="${s.fare === f}">${f}</button>`).join('')}</div>
<label class="fl-work"><input type="checkbox"${s.work ? ' checked' : ''}><span><span class="lab">Work trip?</span><span class="val">Free meal, offers</span></span></label>
<button class="btn" data-k="go">Search Flights</button></div>` : ''}`;
  }

  function advance() {
    const need = !s.from || !s.to ? 1 : !s.date ? 2 : !s.paxSet ? 3 : 4;
    if (need <= s.stage) return render();
    s.stage = need; render(); s.chips?.remove(); s.chips = null;
    K.say({ 1: 'ok, pick your cities', 2: 'When are you traveling', 3: 'Who is traveling?', 4: 'Choose Special fares' }[need]);
    toEnd(s.slot);
    const pick = fn => p => { s.chips = null; fn(p); after(); };
    if (need === 1 && !s.to) s.chips = K.chipsRow(['Delhi', 'Mumbai', 'Goa', 'Kolkata', 'Chennai'].filter(c => c !== s.from?.name).slice(0, 4), pick(p => { s.to = K.city(p); }));
    if (need === 2) s.chips = K.chipsRow(['Tomorrow', 'This weekend', 'Pick a date'], p => { s.chips = null; if (p === 'Pick a date') return dateSheet(after); s.date = p === 'Tomorrow' ? addD(today(), 1) : weekend(); after(); });
    if (need === 3) s.chips = K.chipsRow(['Just me', 'Me + 1', 'With parents', 'Change'], p => { s.chips = null; if (p === 'Change') return paxSheet(after); Object.assign(s, { ad: p === 'Me + 1' ? 2 : 1, sn: p === 'With parents' ? 2 : 0, ch: 0, inf: 0, paxSet: true }); if (s.sn) s.fare = 'Senior Citizen'; after(); });
    K.capture = need < 4 ? onText : null;
  }
  const after = () => s.searched ? search() : advance();

  function onText(t) {
    let ok = false;
    if (s.stage === 1) { const c = K.city(t.replace(/^(to|from)\s+/i, '')); if (c) { ok = true; s[/^from/i.test(t) || (s.to && !s.from) ? 'from' : 'to'] = c; } }
    if (s.stage === 2) { const d = parseDate(t); if (d) { ok = true; s.date = d; } }
    if (s.stage === 3) { const n = +(t.match(/\d+/) || [])[0]; if (n || /just me|only me|alone|myself/i.test(t)) { ok = true; Object.assign(s, { ad: Math.min(9, n || 1), sn: 0, ch: 0, inf: 0, paxSet: true }); } }
    if (!ok) return false;
    s.chips?.remove(); s.chips = null; after();
  }

  function bindCard() {
    s.card.onclick = e => {
      const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
      if (k === 'swap') { [s.from, s.to] = [s.to, s.from]; return after(); }
      if (k === 'from' || k === 'to') return citySheet(k, after);
      if (k === 'date') return dateSheet(after);
      if (k === 'pax') return paxSheet(after);
      if (k === 'fare') { s.fare = s.fare === b.dataset.f ? null : b.dataset.f; return s.searched ? search() : render(); }
      if (k === 'go') search();
    };
    s.card.onchange = e => { s.work = e.target.checked; };
  }

  // ---------- sheets for the card ----------
  function citySheet(side, done) {
    const [sh, bd] = fsheet({ title: side === 'from' ? 'Flying from' : 'Flying to', body: '<input class="fl-q" type="search" placeholder="Type a city" aria-label="Search city"><div class="fl-cl"></div>' });
    const q = bd.querySelector('.fl-q'), list = bd.querySelector('.fl-cl');
    const draw = () => { const t = q.value.toLowerCase().trim(); list.innerHTML = K.CITIES.filter(c => (c[0] + ' ' + c[1]).toLowerCase().includes(t)).map(c => `<button class="fl-ci" data-c="${c[0]}"><span>${esc(c[1])}</span><span class="mut small">${c[0]}</span></button>`).join('') || '<p class="mut small">No airport found. Try a nearby big city.</p>'; };
    q.oninput = draw; draw();
    list.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const c = K.city(b.dataset.c), o = side === 'from' ? 'to' : 'from'; if (s[o]?.code === c.code) s[o] = s[side]; s[side] = c; K.closeSheet(); done(); };
  }

  function dateSheet(done) {
    let mode = s.ret ? 'ret' : 'one', dep = s.date, ret = s.ret, picking = 'dep';
    const [sh, bd] = fsheet({ title: 'When are you traveling?', foot: '<button class="btn" data-done>Done</button>' });
    const days = Array.from({ length: 14 }, (_, i) => addD(today(), i));
    const draw = () => {
      bd.innerHTML = `<div class="fl-seg" role="group" aria-label="Trip type">${[['one', 'One way'], ['ret', 'Return']].map(([k, t]) => `<button data-m="${k}" aria-pressed="${mode === k}">${t}</button>`).join('')}</div>
<p class="small mut">${mode === 'ret' && picking === 'ret' ? 'Now pick your return date' : 'Pick your going date'}</p>
<div class="fl-cal">${days.map(d => { const on = same(d, dep) || same(d, ret), mid = mode === 'ret' && dep && ret && d > dep && d < ret; return `<button class="fl-dt${on ? ' on' : ''}${mid ? ' in' : ''}" data-d="${iso(d)}" aria-pressed="${!!on}" aria-label="${fmtDate(d)}"><small>${d.toLocaleDateString('en-IN', { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-IN', { month: 'short' })}</small></button>`; }).join('')}</div>
<label class="small mut fl-later">Later date? <input type="date" min="${iso(today())}"></label>`;
    };
    const pickDay = d => { if (mode === 'ret' && picking === 'ret' && d >= dep) { ret = d; picking = 'dep'; } else { dep = d; if (ret && ret < d) ret = null; picking = mode === 'ret' ? 'ret' : 'dep'; } draw(); };
    bd.onclick = e => { const m = e.target.closest('[data-m]'); if (m) { mode = m.dataset.m; picking = mode === 'ret' && dep ? 'ret' : 'dep'; if (mode === 'one') ret = null; draw(); } const b = e.target.closest('[data-d]'); if (b) pickDay(K.D(b.dataset.d)); };
    bd.onchange = e => { if (e.target.type === 'date' && e.target.value) pickDay(K.D(e.target.value)); };
    sh.querySelector('[data-done]').onclick = () => {
      if (!dep) return K.toast('Pick a date first');
      if (mode === 'ret' && !ret) return K.toast('Pick a return date');
      s.date = dep; s.ret = mode === 'ret' ? ret : null; K.closeSheet(); done();
    };
    draw();
  }

  function paxSheet(done) {
    const v = { ad: s.ad, sn: s.sn, ch: s.ch, inf: s.inf, cls: s.cls };
    const L = [['ad', 'Adults', '12 to 59 years'], ['sn', 'Seniors', '60 years and above'], ['ch', 'Children', '2 to 11 years'], ['inf', 'Infants', 'Under 2, sits on lap']];
    const [sh, bd] = fsheet({ title: 'Travellers and class', foot: '<button class="btn" data-done>Done</button>' });
    const draw = () => { bd.innerHTML = L.map(([k, t, sub]) => `<div class="fl-step"><span><b>${t}</b><span class="small mut">${sub}</span></span><span class="fl-ctr"><button data-k="${k}" data-n="-1" aria-label="Fewer ${t}"${v[k] ? '' : ' disabled'}>−</button><b aria-live="polite">${v[k]}</b><button data-k="${k}" data-n="1" aria-label="More ${t}">+</button></span></div>`).join('') + `<p class="small mut fl-hint">Up to 9 people. One infant per adult.</p><div class="fl-seg" role="group" aria-label="Class">${CLS.map(c => `<button data-c="${c}" aria-pressed="${v.cls === c}">${c}</button>`).join('')}</div>`; };
    bd.onclick = e => {
      const c = e.target.closest('[data-c]'); if (c) { v.cls = c.dataset.c; return draw(); }
      const b = e.target.closest('[data-k]'); if (!b) return;
      const n = { ...v, [b.dataset.k]: v[b.dataset.k] + +b.dataset.n };
      if (n[b.dataset.k] < 0) return;
      if (n.ad + n.sn < 1) return K.toast('At least one adult or senior');
      if (n.ad + n.sn + n.ch + n.inf > 9) return K.toast('Up to 9 people in one booking');
      if (n.inf > n.ad + n.sn) return K.toast('One infant per adult');
      Object.assign(v, n); draw();
    };
    sh.querySelector('[data-done]').onclick = () => { Object.assign(s, v, { paxSet: true }); if (s.sn && !s.fare) s.fare = 'Senior Citizen'; K.closeSheet(); done(); };
    draw();
  }

  // ---------- results ----------
  function pinSum() {
    const n = el(`<div class="fl-pin"><img src="kaju.png" alt="" class="fl-peek"><button class="card fl-sum" aria-label="Change search">
<span class="fl-sum-t">${esc(s.from.name)} ${I.plane} ${esc(s.to.name)}</span>
<span class="small mut">${sd(s.date)}${s.ret ? ' to ' + sd(s.ret) : ''} • ${paxN()} Traveller${paxN() > 1 ? 's' : ''} • ${s.cls}</span>${I.edit}</button></div>`);
    n.querySelector('button').onclick = editSheet;
    K.pin(n);
  }

  function editSheet() {
    const [sh, bd] = fsheet({ title: 'Change your search', body: `<div class="card">
<button class="row" data-e="from"><span><span class="lab">From</span><span class="val">${esc(s.from.name)}</span></span></button>
<button class="row" data-e="to"><span><span class="lab">To</span><span class="val">${esc(s.to.name)}</span></span></button>
<button class="row" data-e="date"><span><span class="lab">Travel Date</span><span class="val">${fmtDate(s.date)}${s.ret ? ' to ' + fmtDate(s.ret) : ''}</span></span></button>
<button class="row" data-e="pax"><span><span class="lab">Travellers and class</span><span class="val">${paxLabel()} · ${s.cls}</span></span></button></div>` });
    bd.onclick = e => { const k = e.target.closest('[data-e]')?.dataset.e; if (k === 'from' || k === 'to') citySheet(k, after); else if (k === 'date') dateSheet(after); else if (k === 'pax') paxSheet(after); };
  }

  async function search() {
    K.capture = null; s.searched = true; s.chips?.remove(); s.chips = null; render();
    document.querySelectorAll('#chat .fl-live').forEach(n => n.classList.replace('fl-live', 'fl-old'));
    K.status('Choosing flights'); pinSum();
    if (K.ctx.taskId) K.updateTask(K.ctx.taskId, { route: [s.from.name, '✈', s.to.name], routeSub: [K.fmtDate(s.date), paxLabel(), s.cls].filter(Boolean).join(' · ') });
    s.list = gen(s.from, s.to, s.date); rank();
    const sk = K.slot(`<div class="fl-list" aria-label="Finding flights">${'<div class="fl-skel"></div>'.repeat(3)}</div>`);
    await wait(700); sk.remove();
    K.say(`Choose flights, here are top 3${paxN() > 1 ? `. Prices are for all ${paxN()} of you` : ''}`);
    const list = s.list;
    const box = K.slot(`<div class="fl-list fl-live">${intl() ? '<p class="fl-auto small">Passport needed. It should be valid for 6 months after your trip.</p>' : ''}${s.top.map(fCard).join('')}<button class="fl-more">See more ${I.down}</button></div>`);
    box.onclick = e => { if (e.target.closest('.fl-more')) return moreSheet(); const c = e.target.closest('[data-id]'); if (c) pickFlight(list[c.dataset.id]); };
  }

  function moreSheet() {
    const v = { sort: 'Cheapest', ns: false, air: new Set() };
    const [sh, bd] = fsheet({ title: `${s.from.name} to ${s.to.name}` });
    sh.querySelector('.sheet').classList.add('fl-full');
    const strip = Array.from({ length: 7 }, (_, i) => addD(s.date, i - 3)).filter(d => d >= today());
    const draw = () => {
      const S = { Cheapest: (a, b) => cost(a) - cost(b), Fastest: (a, b) => a.dur - b.dur, Earliest: (a, b) => a.dep - b.dep, Latest: (a, b) => b.dep - a.dep }[v.sort];
      const l = s.list.filter(f => (!v.ns || !f.stop) && (!v.air.size || v.air.has(f.air))).sort(S);
      bd.innerHTML = `<p class="small mut fl-sub">${sd(s.date)} • ${paxN()} Traveller${paxN() > 1 ? 's' : ''} • ${s.cls}</p>
<div class="fl-strip">${strip.map(d => `<button class="fl-day${same(d, s.date) ? ' on' : ''}" data-d="${iso(d)}" aria-pressed="${same(d, s.date)}"><span>${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}</span><b>${inr(Math.min(...gen(s.from, s.to, d).map(cost)))}</b></button>`).join('')}</div>
<div class="chips fl-bar">${Object.keys({ Cheapest: 1, Fastest: 1, Earliest: 1, Latest: 1 }).map(k => `<button class="chip${v.sort === k ? ' on' : ''}" data-s="${k}" aria-pressed="${v.sort === k}">${k}</button>`).join('')}<button class="chip${v.ns ? ' on' : ''}" data-ns aria-pressed="${v.ns}">Non-stop only</button></div>
<div class="chips fl-bar">${[...new Set(s.list.map(f => f.air))].map(a => `<button class="chip${v.air.has(a) ? ' on' : ''}" data-a="${esc(a)}" aria-pressed="${v.air.has(a)}">${esc(a)}</button>`).join('')}</div>
<div class="fl-list">${l.map(fCard).join('') || '<p class="mut">No flights match. Try removing a filter.</p>'}</div>`;
    };
    bd.onclick = async e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.d) { s.date = K.D(t.dataset.d); K.closeSheet(); await search(); return moreSheet(); }
      if (t.dataset.s) v.sort = t.dataset.s;
      else if ('ns' in t.dataset) v.ns = !v.ns;
      else if (t.dataset.a) v.air.has(t.dataset.a) ? v.air.delete(t.dataset.a) : v.air.add(t.dataset.a);
      else if (t.dataset.id) return pickFlight(s.list[t.dataset.id]);
      draw();
    };
    draw();
  }

  // ---------- fare, travellers, add-ons ----------
  function pickFlight(f) {
    K.closeSheet(); s.f = f; s.up = 0; s.upDone = false;
    K.me(`${f.air} ${hm(f.dep)}, ${inr(cost(f))}`);
    K.status('Choosing ticket type');
    const c = cost(f), bag = intl() ? 20 : 15;
    const [, bd] = fsheet({ title: 'Choose your ticket type', body: `<p class="small mut">Same flight, same seat. Only the rules for changes are different.</p>
<button class="fl-fare" data-t="saver"><span class="fl-l1"><b>Saver</b><b class="price">${inr(c)}</b></span><ul><li>Cancel: ₹3,500 fee per person</li><li>Change date: ₹3,000 fee per person</li><li>${bag} kg check-in bag + 7 kg cabin bag</li></ul></button>
<button class="fl-fare" data-t="flexi"><span class="fl-l1"><b>Flexi <span class="tag">Peace of mind</span></b><b class="price">${inr(c + 1500 * seats())}</b></span><ul><li>Change date for free</li><li>Cancel: get your money back, minus ₹1,500</li><li>${bag} kg check-in bag + 7 kg cabin bag</li></ul></button>` });
    bd.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; s.flexi = b.dataset.t === 'flexi'; K.closeSheet(); K.me(s.flexi ? 'Flexi' : 'Saver'); people(); };
  }

  function people() {
    K.status('Traveller details');
    const mine = K.P.name || '', par = ['Papa', 'Mummy'], list = [];
    for (let i = 0; i < s.ad; i++) list.push({ t: 'Adult', n: i ? '' : mine, a: i ? '' : K.P.age || '' });
    for (let i = 0; i < s.sn; i++) list.push({ t: 'Senior', n: par[i] || '', a: [65, 60][i] || '' });
    for (let i = 0; i < s.ch; i++) list.push({ t: 'Child', n: '', a: '' });
    for (let i = 0; i < s.inf; i++) list.push({ t: 'Infant', n: '', a: '' });
    const pre = list.some(p => p.n), isI = intl();
    K.say('Who is flying? I filled in what I know.');
    const w = K.slot(`<div class="card fl fl-live"><div class="fl-pad">${pre ? '<p class="fl-auto small">✓ Auto-filled from your profile. Please check names match the ID.</p>' : ''}
${list.map((p, i) => `<fieldset class="fl-px"><legend class="lab">Traveller ${i + 1} · ${p.t}</legend><label>Full name (as on ID)<input data-f="n" value="${esc(p.n)}"${i ? '' : ' autocomplete="name"'}></label><label>Age<input data-f="a" inputmode="numeric" maxlength="3" value="${esc(p.a)}"></label>${isI ? '<label>Passport number<input data-f="pp" autocapitalize="characters"></label><label>Passport valid till<input data-f="px" type="date"></label><p class="fl-warn small" role="alert"></p>' : ''}</fieldset>`).join('')}
<p class="fl-err small" role="alert"></p><button class="btn">Continue</button></div></div>`);
    const need = addD(s.ret || s.date, 0); need.setMonth(need.getMonth() + 6);
    const late = px => px && K.D(px) < need;
    w.onchange = e => { if (e.target.dataset.f === 'px') e.target.closest('fieldset').querySelector('.fl-warn').textContent = late(e.target.value) ? `This passport ends before ${sd(need)} ${need.getFullYear()}. Most countries need 6 months left after the trip.` : ''; };
    let warned = false;
    w.querySelector('.btn').onclick = () => {
      const fs = [...w.querySelectorAll('fieldset')], err = w.querySelector('.fl-err');
      const val = (f, k) => f.querySelector(`[data-f="${k}"]`)?.value.trim() || '';
      const ppl = fs.map((f, i) => ({ ...list[i], n: val(f, 'n'), a: val(f, 'a'), pp: val(f, 'pp'), px: val(f, 'px') }));
      const miss = ppl.findIndex(p => !p.n || !p.a || (isI && (!p.pp || !p.px)));
      if (miss >= 0) { err.textContent = `Please fill all details for Traveller ${miss + 1}.`; return [...fs[miss].querySelectorAll('input')].find(x => !x.value.trim())?.focus(); }
      const l = isI && ppl.find(p => late(p.px));
      if (l && !warned) { warned = true; err.textContent = `${l.n}'s passport ends less than 6 months after the trip. They may not be allowed in. Tap Continue again to book anyway.`; return; }
      s.people = ppl; w.querySelectorAll('input,button').forEach(x => { x.disabled = true; }); w.querySelector('.btn').remove(); err.textContent = '';
      addons();
    };
  }

  const seatCost = () => s.seats.reduce((a, x) => a + x.price, 0);
  const mealCost = () => Object.entries(s.meals).flatMap(([i, q]) => Array(q).fill(MEALS[i][2])).sort((a, b) => b - a).slice(s.work ? seats() : 0).reduce((a, b) => a + b, 0);
  const bagCost = () => BAGS.find(b => b[0] === s.bag)[2];
  const mealLabel = () => Object.entries(s.meals).filter(x => x[1]).map(([i, q]) => `${q}× ${MEALS[i][1]}`).join(', ');

  function addons() {
    K.status('Add-ons'); s.seats = []; s.meals = {}; s.bag = 0;
    K.say('Want to pick a seat, meal or extra bag? All optional.');
    const w = K.slot('<div class="card fl fl-live"></div>'), c = w.firstElementChild;
    const draw = () => { c.innerHTML = `<button class="row" data-a="seat"><span><span class="lab">Seat</span><span class="val">${s.seats.length ? s.seats.map(x => x.id).join(', ') : 'Pick a seat'}</span></span><span class="val">${s.seats.length ? inr(seatCost()) : '›'}</span></button>
<button class="row" data-a="meal"><span><span class="lab">Meal${s.work ? ' (1 free per person, work trip)' : ''}</span><span class="val">${mealLabel() || 'Add a meal'}</span></span><span class="val">${mealLabel() ? inr(mealCost()) : '›'}</span></button>
<button class="row" data-a="bag"><span><span class="lab">Extra baggage</span><span class="val">${s.bag ? `+${s.bag} kg` : `${intl() ? 20 : 15} kg included`}</span></span><span class="val">${s.bag ? inr(bagCost()) : '›'}</span></button>
<div class="fl-pad fl-btns"><button class="btn ghost" data-a="skip">Skip</button><button class="btn" data-a="next">Continue</button></div>`; };
    c.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'seat') seatSheet(draw); else if (a === 'meal') mealSheet(draw); else if (a === 'bag') bagSheet(draw);
      else if (a) { if (a === 'skip') { s.seats = []; s.meals = {}; s.bag = 0; draw(); } c.querySelectorAll('button').forEach(b => { b.disabled = true; }); K.me(a === 'skip' ? 'Skip' : 'Continue'); review(); }
    };
    draw();
  }

  function seatSheet(done) {
    const R = rng(hash(s.f.no + iso(s.date))), N = seats(), pref = { A: 0, F: 0, C: 1, D: 1, B: 2, E: 2 }, map = [];
    for (let r = 1; r <= 20; r++) for (const c of 'ABCDEF') map.push({ id: r + c, r, c, price: r <= 2 ? 600 : r === 12 || r === 13 ? 450 : 0, taken: R() < .4 });
    const key = m => (s.sn ? m.r : m.r < 5 ? 100 + m.r : m.r) * 10 + pref[m.c]; // seniors: front rows, less walking
    let pick = s.seats.length ? s.seats.map(x => map.find(m => m.id === x.id)) : map.filter(m => !m.taken && !m.price).sort((a, b) => key(a) - key(b)).slice(0, N);
    const [sh, bd] = fsheet({ title: 'Pick your seat', foot: '<button class="btn" data-done></button>' });
    const btn = sh.querySelector('[data-done]');
    const seat = m => `<button class="fl-seat${m.taken ? ' taken' : m.price ? ' paid' : ''}${pick.includes(m) ? ' on' : ''}" data-s="${m.id}" aria-label="Seat ${m.id}${pref[m.c] ? pref[m.c] === 1 ? ', aisle' : ', middle' : ', window'}${m.taken ? ', taken' : m.price ? ', ₹' + m.price : ', free'}" aria-pressed="${pick.includes(m)}"${m.taken ? ' disabled' : ''}>${m.c}</button>`;
    const draw = () => {
      bd.innerHTML = `<p class="fl-auto small">✓ We've handpicked the best seat for you${s.sn ? ', near the front so there is less walking' : ''}. Tap to change.</p>
<div class="fl-leg small"><span><i class="fl-seat"></i>Free</span><span><i class="fl-seat paid"></i>Paid</span><span><i class="fl-seat taken"></i>Taken</span><span><i class="fl-seat on"></i>Yours</span></div>
<p class="small mut">Rows 1–2: ₹600, more space up front. Rows 12–13: ₹450, extra legroom.</p>
<div class="fl-seats">${Array.from({ length: 20 }, (_, i) => { const row = map.slice(i * 6, i * 6 + 6); return row.slice(0, 3).map(seat).join('') + `<span class="fl-rn">${i + 1}</span>` + row.slice(3).map(seat).join(''); }).join('')}</div>`;
      const c = pick.reduce((a, m) => a + m.price, 0);
      btn.textContent = `Done · ${pick.length} of ${N} picked${c ? ' · ' + inr(c) : ''}`;
    };
    bd.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const m = map.find(x => x.id === b.dataset.s); pick = pick.includes(m) ? pick.filter(x => x !== m) : [...pick, m].slice(-N); draw(); };
    btn.onclick = () => { s.seats = pick.map(m => ({ id: m.id, price: m.price })); K.closeSheet(); done(); };
    draw();
  }

  function mealSheet(done) {
    const q = { ...s.meals };
    const [sh, bd] = fsheet({ title: 'Add a meal', foot: '<button class="btn" data-done>Done</button>' });
    const draw = () => { bd.innerHTML = `${s.work ? '<p class="fl-auto small">Work trip: 1 meal free per person.</p>' : ''}<div class="fl-meals">${MEALS.map(([e, n, p], i) => `<div class="fl-meal"><span class="fl-emo" aria-hidden="true">${e}</span><b>${n}</b><span class="small mut">${inr(p)}</span><span class="fl-ctr"><button data-i="${i}" data-n="-1" aria-label="One less ${n}"${q[i] ? '' : ' disabled'}>−</button><b aria-live="polite">${q[i] || 0}</b><button data-i="${i}" data-n="1" aria-label="One more ${n}">+</button></span></div>`).join('')}</div>`; };
    bd.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = b.dataset.i, n = (q[i] || 0) + +b.dataset.n; if (n < 0 || n > 9) return; q[i] = n; draw(); };
    sh.querySelector('[data-done]').onclick = () => { s.meals = q; K.closeSheet(); done(); };
    draw();
  }

  function bagSheet(done) {
    const [, bd] = fsheet({ title: 'Extra baggage', body: `<p class="small mut">${intl() ? 20 : 15} kg check-in bag is already included. Buying now is cheaper than at the airport.</p>${BAGS.map(([k, t, p]) => `<button class="row fl-opt${s.bag === k ? ' hi' : ''}" data-b="${k}" aria-pressed="${s.bag === k}"><span class="val">${t}</span><span class="val">${p ? inr(p) : ''}</span></button>`).join('')}` });
    bd.onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; s.bag = +b.dataset.b; K.closeSheet(); done(); };
  }

  // ---------- review, pay, done ----------
  function totals() {
    const fare = cost(s.f) + s.up, base = Math.round(fare * .84), flexi = s.flexi ? 1500 * seats() : 0, add = seatCost() + mealCost() + bagCost();
    return { base, tax: fare - base, flexi, add, total: fare + flexi + add };
  }

  function review() {
    K.status('Review & pay');
    K.say('Please check once before paying.');
    s.rv = K.slot('<div class="card fl fl-live"></div>').firstElementChild;
    drawReview();
  }

  function drawReview() {
    const t = totals(), f = s.f, r = (l, v) => `<div class="row"><span><span class="lab">${l}</span><span class="val">${v}</span></span></div>`;
    s.rv.innerHTML = `<div class="fl-pad"><b class="fl-h">View booking details</b><p class="fl-l2"><span class="fl-logo" style="background:${f.color}">${f.code}</span>${esc(f.air)} <span class="mut small">• ${f.no}</span></p>
<p class="small fl-gap">${fmtDate(s.date)} · ${hm(f.dep)} ${s.from.code} → ${hm(f.arr)} ${s.to.code} · ${f.stop ? '1 stop via ' + cname(f.stop) : 'Non stop'}</p></div>
${r('Travellers', s.people.map(p => esc(p.n)).join(', '))}${r('Seat', s.seats.map(x => x.id).join(', ') || 'Given free at check-in')}${r('Meal', esc(mealLabel()) || 'None')}${r('Extra baggage', s.bag ? `+${s.bag} kg` : 'None')}
${r('Ticket type', s.flexi ? 'Flexi · free date change' : 'Saver · fees to change or cancel')}
<div class="fl-pad fl-bill"><p><span>Base fare</span><span>${inr(t.base)}</span></p><p><span>Taxes and airport fees</span><span>${inr(t.tax)}</span></p>
${t.flexi ? `<p><span>Flexi</span><span>${inr(t.flexi)}</span></p>` : ''}${t.add ? `<p><span>Seat, meal, bag</span><span>${inr(t.add)}</span></p>` : ''}
<p class="fl-tot"><span>Total</span><b class="price">${inr(t.total)}</b></p>${s.up ? `<p class="small fl-warn">Includes fare rise of ${inr(s.up)}</p>` : ''}</div>
${s.fare ? `<p class="small mut fl-pad">Carry your ${s.fare.toLowerCase()} ID card to the airport.</p>` : ''}
<div class="fl-pad"><button class="btn" data-pay>Pay ${inr(t.total)}</button></div>`;
    s.rv.querySelector('[data-pay]').onclick = payClick;
  }

  function payClick() {
    const h = hash(s.from.code + s.to.code + iso(s.date) + s.f.no), force = localStorage.kajuForce === 'price';
    if (!s.upDone && (force || h % 8 === 0)) {
      s.upDone = true; s.up = force ? 420 : 20 * (12 + h % 20); drawReview();
      const total = totals().total;
      K.say(`The fare went up by ${inr(s.up)} since you searched. Pay ${inr(total)} or pick another flight?`);
      K.chipsRow([`Pay ${inr(total)}`, 'Pick another flight'], p => p.startsWith('Pay') ? paySheet() : moreSheet());
      return;
    }
    paySheet();
  }

  function paySheet() {
    const total = totals().total;
    const apps = [].concat(K.P.apps?.pay || []).map(a => typeof a === 'string' ? a : a?.name).filter(Boolean);
    const list = apps.length ? apps : ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'];
    const [sh, bd] = fsheet({ title: `Pay ${inr(total)}` });
    let app = '', pin = '';
    const choose = () => { bd.innerHTML = `<p class="fl-auto small">Kaju always shows you the amount and asks before paying.</p><p class="small mut fl-gap">${inr(total)} to ${esc(s.f.air)} for ${paxLabel()}</p><div class="card">${list.map(a => `<button class="row" data-app="${esc(a)}"><span class="val">${esc(a)}</span><span>›</span></button>`).join('')}</div>`; };
    const pad = () => { bd.innerHTML = `<div class="fl-pinv"><p class="small mut">${esc(app)} · paying ${esc(s.f.air)}</p><b class="price fl-amt">${inr(total)}</b><p>Enter UPI PIN</p>
<div class="fl-dots" aria-label="${pin.length} digits entered">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>
<div class="fl-keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map(k => `<button data-key="${k}" aria-label="${k === '⌫' ? 'Delete' : k === '✓' ? 'Pay' : k}"${k === '✓' && pin.length < 4 ? ' disabled' : ''}>${k}</button>`).join('')}</div></div>`; };
    bd.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.app) { app = b.dataset.app; pin = ''; return pad(); }
      if ('other' in b.dataset) return choose();
      if ('retry' in b.dataset) { pin = ''; return pad(); }
      const k = b.dataset.key; if (!k) return;
      if (k === '⌫') pin = pin.slice(0, -1); else if (k !== '✓') pin = (pin + k).slice(0, 6);
      if (k !== '✓') return pad();
      bd.innerHTML = '<div class="fl-pinv"><div class="typing" aria-label="Paying"><i></i><i></i><i></i></div><p>Paying…</p></div>';
      await wait(1000);
      if (localStorage.kajuForce === 'fail') { bd.innerHTML = `<div class="fl-pinv"><b>Payment didn't go through.</b><p>No money was taken.</p><button class="btn" data-retry>Retry</button><button class="btn ghost" data-other>Use another app</button></div>`; return; }
      K.closeSheet(); done(app, total, localStorage.kajuForce === 'noticket');
    };
    choose();
  }

  function done(app, total, stuck) {
    const f = s.f;
    if (stuck) { // meeting edge case: paid but airline hasn't issued the ticket
      const t = K.addTask({ kind: 'flight', icon: '✈', brand: { t: f.code, c: f.color }, title: `Flight to ${s.to.name}`, sub: `Ticket pending · paid ${inr(total)}`, status: 'needs', when: iso(s.date), cat: 'Travel', who: s.people.map(p => p.n).join(', '),
        payments: [{ label: `${inr(total)} to ${f.air}`, sub: `UPI · ${app}`, kind: 'paid', amount: total }] });
      const c = K.slot(`<div class="card fl"><div class="fl-pad"><b class="fl-h">Payment received, ticket pending</b><p class="small">${f.air} has not confirmed your seat yet. This usually clears in a few minutes. Your ${inr(total)} is safe: if there is no ticket in 30 minutes, the full amount comes back to ${esc(app)} within 24 hours.</p>
<div class="fl-btns"><button class="btn" data-again>Check again</button><button class="btn ghost" data-refund>Get a refund now</button></div></div></div>`);
      c.querySelector('[data-again]').onclick = () => { c.querySelectorAll('button').forEach(b => b.disabled = true); K.typing(); setTimeout(() => { document.querySelector('#chat .typing')?.remove(); done(app, total); }, 1200); };
      c.querySelector('[data-refund]').onclick = () => { c.querySelectorAll('button').forEach(b => b.disabled = true); K.updateTask(t.id, x => ({ status: 'done', sub: `Refunded ${inr(total)}`, payments: [...x.payments, { label: `${inr(total)} refund`, sub: `Back to ${app} in 24 hours`, kind: 'refund', amount: -total }] })); K.say(`Refund started. ${inr(total)} will be back in ${app} within 24 hours. I'll tell you when it lands.`); };
      K.pin(null); K.status(); K.capture = null; return;
    }
    const R = rng(Date.now()), pnr = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(R() * 32)]).join('');
    const line = `${f.air} ${f.no} · ${fmtDate(s.date)} · ${hm(f.dep)} ${s.from.code} → ${hm(f.arr)} ${s.to.code}`;
    const names = s.people.map(p => p.n).join(', ');
    document.querySelectorAll('#chat .fl-live').forEach(n => n.classList.remove('fl-live'));
    const d = K.slot(`<div class="card fl fl-done"><div class="fl-pad"><span class="fl-ok">${I.tick}</span><b class="fl-h">Booked!</b><p class="small mut">PNR</p><p class="fl-pnr">${pnr}</p><p class="small fl-gap">${line}</p><p class="small mut">Ticket sent on WhatsApp and email</p>
<div class="fl-btns"><button class="btn ghost" data-share>Share ticket</button><button class="btn ghost" data-track>Track flight</button></div></div></div>`);
    d.querySelector('[data-share]').onclick = () => { const text = `Flight booked. PNR ${pnr}. ${line}`; navigator.share ? navigator.share({ title: 'Flight ticket', text }).catch(() => {}) : (navigator.clipboard?.writeText(text), K.toast('Ticket details copied')); };
    d.querySelector('[data-track]').onclick = () => K.sheet({ title: `${f.air} ${f.no}`, body: `<div class="fl-pad"><p class="small mut">${fmtDate(s.date)}</p>
<div class="row"><span><span class="lab">Status</span><span class="val">On time</span></span><span class="r"><span class="lab">Departs</span><span class="val">${hm(f.dep)} ${s.from.code}</span></span></div>
<div class="row"><span><span class="lab">Gate</span><span class="val">Shown 2 hours before</span></span><span class="r"><span class="lab">Arrives</span><span class="val">${hm(f.arr)} ${s.to.code}</span></span></div>
<p class="small mut">Kaju will message you if the time or gate changes, and remind you to leave for the airport 3 hours before.</p></div>`, foot: '<button class="btn" data-x>OK</button>', onOpen: sh => sh.querySelector('[data-x]').onclick = K.closeSheet });
    const task = K.addTask({ ...(s.back ? { id: 't' + Date.now() } : {}), kind: 'flight', icon: '✈', brand: { t: f.code, c: f.color }, title: `${s.back ? 'Return flight' : 'Flight'} to ${s.to.name}`, sub: `${f.air} · ${inr(total)}`, status: 'scheduled', when: iso(s.date), cat: 'Travel', who: names, time: hm(f.dep), pnr,
      files: [{ name: 'E-ticket.pdf', sub: `PNR ${pnr}` }], payments: [{ label: `${inr(total)} to ${f.air}`, sub: `UPI · ${app}`, kind: 'paid', amount: total }],
      chat: [{ from: 'u', text: s.text }, { from: 'k', text: `Booked. PNR ${pnr}. ${line}` }] });
    K.say('Saved in your Tasks.');
    K.slot('<button class="btn ghost">Open task</button>').firstElementChild.onclick = () => K.go('task', task.id, { detail: true });
    const prev = s, chips = ['Web check-in opens 48h before', 'Book a cab to the airport?'];
    if (prev.ret) chips.unshift(`Book return on ${sd(prev.ret)}`);
    K.chipsRow(chips, p => {
      if (p.startsWith('Web')) { K.updateTask(task.id, t => ({ chat: [...t.chat, { from: 'k', text: 'I will remind you when web check-in opens.' }] })); return K.say('I will remind you 48 hours before the flight, when web check-in opens.'); }
      if (p.startsWith('Book a cab')) return K.send('Book a cab to the airport');
      K.flows.flight({ from: prev.to.name, to: prev.from.name, date: iso(prev.ret), ret: null, adults: prev.ad, seniors: prev.sn, children: prev.ch, cls: prev.cls, isReturn: true }, `Return flight to ${prev.from.name}`);
    });
    K.pin(null); K.status(); K.capture = null;
  }

  K.flows.flight = async (r, text) => {
    const n = v => Math.max(0, Math.min(9, +v || 0));
    document.querySelectorAll('#chat .fl').forEach(x => x.classList.add('fl-old'));
    s = { text, stage: 0, from: K.city(r.from), to: K.city(r.to), date: r.date ? K.D(r.date) : null, ret: r.ret ? K.D(r.ret) : null,
      ad: n(r.adults), sn: n(r.seniors), ch: n(r.children), inf: 0, cls: CLS.includes(r.cls) ? r.cls : 'Economy', fare: null, work: false, back: !!r.isReturn };
    s.paxSet = s.ad + s.sn + s.ch > 0;
    if (s.ad + s.sn === 0) s.ad = 1;
    if (s.sn) s.fare = 'Senior Citizen';
    if (s.date && s.date < today()) s.date = null;
    if (s.ret && (!s.date || s.ret < s.date)) s.ret = null;
    if (s.from && s.to && s.from.code === s.to.code) s.from = null;
    K.pin(null); K.status('Booking a flight');
    if (r.to && !s.to) K.say(`I couldn't find an airport for ${r.to}. Pick the nearest city.`);
    s.slot = K.slot('<div class="card fl fl-main"></div>'); s.card = s.slot.firstElementChild;
    bindCard();
    advance();
  };
})();
