// Train booking (IRCTC-style, mocked): search card -> trains with seats per class -> travellers + berth -> pay -> PNR with CNF/RAC/WL status.
(() => {
  const { el, esc, inr } = K;
  const STN = { Lucknow: 'LKO', Delhi: 'NDLS', 'New Delhi': 'NDLS', Mumbai: 'MMCT', Kolkata: 'HWH', Chennai: 'MAS', Bangalore: 'SBC', Bengaluru: 'SBC', Hyderabad: 'SC', Varanasi: 'BSB', Jaipur: 'JP', Patna: 'PNBE', Ahmedabad: 'ADI', Pune: 'PUNE', Chandigarh: 'CDG', Bhopal: 'BPL', Agra: 'AGC', Goa: 'MAO', Amritsar: 'ASR', Dehradun: 'DDN', Kanpur: 'CNB', Prayagraj: 'PRYJ', Indore: 'INDB', Nagpur: 'NGP', Kochi: 'ERS', Guwahati: 'GHY', Haridwar: 'HW' };
  const stn = n => ({ name: n, code: STN[n] || n.slice(0, 3).toUpperCase() });
  const CLS = { SL: ['Sleeper', 1], '3A': ['AC 3 Tier', 2.6], '2A': ['AC 2 Tier', 3.7], '1A': ['AC First', 6.2], CC: ['AC Chair Car', 2.2] };
  const NAMES = [['Rajdhani Express', ['3A', '2A', '1A']], ['Superfast Express', ['SL', '3A', '2A']], ['Vande Bharat Express', ['CC']], ['Mail', ['SL', '3A', '2A']], ['Duronto Express', ['SL', '3A', '2A']]];
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7;
  const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const dur = m => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
  const plus = n => { const d = K.today(); d.setDate(d.getDate() + n); return d; };
  const nextSat = () => { const d = K.today(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); return d; };
  const card = () => K.slot(el('<div class="card life tr"></div>')).firstElementChild;

  function trains(s) {
    const R = rng(hash(s.from.code + s.to.code + K.iso(s.date))), base = 300 + Math.floor(R() * 900);
    return [0, 1, 2].map(i => {
      const [name, cls] = NAMES[Math.floor(R() * NAMES.length)], len = Math.round(base * (name.startsWith('Vande') ? .7 : name.startsWith('Rajdhani') ? .85 : 1)), dep = 300 + Math.floor(R() * 1000);
      return { no: String(12000 + Math.floor(R() * 8000)), name: `${s.from.name.split(' ')[0]} ${s.to.name.split(' ')[0]} ${name}`, dep, dur: len, arr: dep + len,
        cls: cls.map(c => { const r = R(), fare = Math.round((len * .9 + 120) * CLS[c][1] / 5) * 5 + (s.tatkal ? 300 : 0); return { c, fare, st: r < .5 ? `AVL ${Math.floor(R() * 90) + 5}` : r < .7 ? `RAC ${Math.floor(R() * 30) + 1}` : `WL ${Math.floor(R() * 40) + 1}` }; }) };
    });
  }

  K.flows.train = async r => {
    const home = K.P.city || 'Delhi';
    const s = { from: stn(K.city(r.from || home)?.name || r.from || home), to: r.to ? stn(K.city(r.to)?.name || r.to) : null, date: r.date ? K.D(r.date) : null,
      ad: Math.max(0, +r.adults || 0), sn: Math.max(0, +r.seniors || 0), tatkal: r.quota === 'tatkal', want: CLS[r.tcls] ? r.tcls : null };
    if (!s.ad && !s.sn) s.ad = 1;
    K.say(r.say || 'Let us find a train.');
    const c = card();
    const draw = () => {
      const pax = [s.ad && `${s.ad} Adult${s.ad > 1 ? 's' : ''}`, s.sn && `${s.sn} Senior${s.sn > 1 ? 's' : ''}`].filter(Boolean).join(', ');
      c.innerHTML = `<div class="row"><span><span class="lab">From · ${s.from.code}</span><span class="val">${esc(s.from.name)}</span></span><span class="r"><span class="lab">To${s.to ? ' · ' + s.to.code : ''}</span><span class="val">${s.to ? esc(s.to.name) : 'Where to?'}</span></span></div>
${s.to ? '' : `<div class="chips life-pad">${['Delhi', 'Mumbai', 'Varanasi', 'Kolkata'].filter(x => x !== s.from.name).slice(0, 3).map(x => `<button class="chip" data-to="${x}">${x}</button>`).join('')}</div>`}
<div class="row"><span><span class="lab">Date</span><span class="val">${s.date ? K.fmtDate(s.date) : 'When?'}</span></span><span class="r"><span class="lab">Travellers</span><span class="val">${pax}</span></span></div>
${s.date ? '' : `<div class="chips life-pad"><button class="chip" data-d="1">Tomorrow</button><button class="chip" data-d="sat">This weekend</button><button class="chip" data-d="7">Next week</button></div>`}
<p class="lab life-pad">Quota</p><div class="chips life-pad">${[['gen', 'General'], ['sr', 'Senior citizen'], ['tq', 'Tatkal']].map(([k, n]) => `<button class="chip${(k === 'tq' ? s.tatkal : k === 'sr' ? s.sn && !s.tatkal : !s.sn && !s.tatkal) ? ' on' : ''}" data-q="${k}">${n}</button>`).join('')}</div>
${s.tatkal ? '<p class="lab life-pad">Tatkal opens at 10 AM (AC) / 11 AM (sleeper) one day before. Fares are higher and tickets can’t be refunded.</p>' : ''}
<div class="row"><button class="btn" data-find${s.to && s.date ? '' : ' disabled'}>Search trains</button></div>`;
      c.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { s.to = stn(b.dataset.to); draw(); });
      c.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { s.date = b.dataset.d === 'sat' ? nextSat() : plus(+b.dataset.d); draw(); });
      c.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { s.tatkal = b.dataset.q === 'tq'; if (b.dataset.q === 'sr' && !s.sn) { s.sn = s.ad; s.ad = 0; } draw(); });
      c.querySelector('[data-find]').onclick = () => { c.querySelectorAll('button').forEach(b => b.disabled = true); K.capture = null; if (K.ctx.taskId) K.updateTask(K.ctx.taskId, { route: [s.from.name, '🚆', s.to.name], routeSub: `${K.fmtDate(s.date)} · ${pax}` }); results(s); };
    };
    if (!s.to) K.capture = t => { const m = K.city(t); if (!m) return false; s.to = stn(m.name); draw(); };
    draw();
    K.status('Booking a train');
  };

  function results(s) {
    const list = trains(s);
    K.say(`${list.length} trains on ${K.fmtDate(s.date)}. Seats shown for each class.`);
    const c = card();
    c.innerHTML = list.map((t, i) => `<div class="row tr-t"><span><span class="val">${esc(t.name)}</span><span class="lab">${t.no} · ${hm(t.dep)} ${s.from.code} → ${hm(t.arr)}${t.arr >= 1440 ? '<sup>+1</sup>' : ''} ${s.to.code} · ${dur(t.dur)}</span>
<span class="chips">${t.cls.map(x => `<button class="chip tr-c${x.st.startsWith('WL') ? ' wl' : ''}${s.want === x.c ? ' on' : ''}" data-t="${i}" data-c="${x.c}"><b>${x.c}</b> ${inr(x.fare)}<small>${x.st}</small></button>`).join('')}</span></span></div>`).join('');
    c.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
      const t = list[+b.dataset.t], x = t.cls.find(y => y.c === b.dataset.c);
      c.querySelectorAll('.tr-c').forEach(q => q.classList.toggle('on', q === b));
      if (x.st.startsWith('WL')) K.say(`${x.c} is waitlisted (${x.st}). For ${x.st.slice(3) < 15 ? 'a waitlist this short it usually confirms' : 'this waitlist, confirmation is uncertain'}. I'll track it and tell you. If it doesn't confirm, the money comes back automatically.`);
      pax(s, t, x);
    });
  }

  function pax(s, t, x) {
    const list = [...Array(s.ad)].map((_, i) => ({ t: 'Adult', n: i ? '' : K.P.name || '', a: '', b: 'No preference' })).concat([...Array(s.sn)].map((_, i) => ({ t: 'Senior', n: ['Papa', 'Mummy'][i] || '', a: [65, 60][i] || '', b: 'Lower' })));
    document.querySelectorAll('#chat .tr-p').forEach(n => n.closest('.slot')?.remove());
    const c = card(); c.classList.add('tr-p');
    c.innerHTML = `<p class="lab life-pad">${esc(t.name)} · ${x.c} ${CLS[x.c][0]}</p>${list.map((p, i) => `<fieldset class="fl-px life-pad"><legend class="lab">Traveller ${i + 1} · ${p.t}</legend><label>Full name<input data-f="n" value="${esc(p.n)}"></label><label>Age<input data-f="a" inputmode="numeric" maxlength="3" value="${esc(p.a)}"></label>
<label>Berth<select data-f="b">${(x.c === 'CC' ? ['No preference', 'Window', 'Aisle'] : ['No preference', 'Lower', 'Middle', 'Upper', 'Side lower']).map(o => `<option${o === p.b ? ' selected' : ''}>${o}</option>`).join('')}</select></label></fieldset>`).join('')}
${s.sn ? '<p class="lab life-pad">Seniors get a lower berth first where available.</p>' : ''}<p class="tr-err small life-pad" role="alert"></p><div class="row"><button class="btn" data-next>Review · ${inr(x.fare * list.length)}</button></div>`;
    c.querySelector('[data-next]').onclick = () => {
      const fs = [...c.querySelectorAll('fieldset')].map(f => Object.fromEntries([...f.querySelectorAll('[data-f]')].map(i => [i.dataset.f, i.value.trim()])));
      const miss = fs.findIndex(p => !p.n || !+p.a);
      if (miss >= 0) return c.querySelector('.tr-err').textContent = `Please fill the name and age for Traveller ${miss + 1}.`;
      c.querySelectorAll('button, input, select').forEach(b => b.disabled = true);
      pay(s, t, x, fs);
    };
  }

  function pay(s, t, x, ppl) {
    const total = x.fare * ppl.length, fee = 18 * ppl.length, app = [].concat(K.P.apps?.pay || [])[0];
    const appName = (typeof app === 'string' ? app : app?.name) || 'Google Pay';
    K.sheet({ title: `Pay ${inr(total + fee)}`, body: `<div class="life-pad"><p class="val">${esc(t.name)} (${t.no})</p><p class="lab">${K.fmtDate(s.date)} · ${hm(t.dep)} ${s.from.code} → ${s.to.code} · ${x.c}</p>
<div class="row"><span>Ticket fare × ${ppl.length}</span><span>${inr(total)}</span></div><div class="row"><span>IRCTC fee</span><span>${inr(fee)}</span></div><div class="row hi"><b>Total</b><b class="price">${inr(total + fee)}</b></div>
<p class="lab">Kaju always shows you the amount and asks before paying.</p></div>`, foot: `<button class="btn ghost" data-x>Not now</button><button class="btn" data-ok>Pay with ${esc(appName)}</button>`,
      onOpen: sh => { sh.querySelector('[data-x]').onclick = K.closeSheet; sh.querySelector('[data-ok]').onclick = () => { K.closeSheet(); done(s, t, x, ppl, total + fee, appName); }; } });
  }

  function done(s, t, x, ppl, paid, app) {
    const R = rng(Date.now() % 2147483647), pnr = String(2000000000 + Math.floor(R() * 7999999999)).slice(0, 10);
    const wl = x.st.startsWith('WL'), coach = { SL: 'S', '3A': 'B', '2A': 'A', '1A': 'H', CC: 'C' }[x.c] + (1 + Math.floor(R() * 6));
    const seats = ppl.map((p, i) => wl ? `${x.st.replace('WL ', 'WL ')}${i ? '+' + i : ''}` : `${coach} / ${10 + i * 3 + Math.floor(R() * 40)} ${p.b === 'No preference' ? ['LB', 'MB', 'UB'][i % 3] : { Lower: 'LB', Middle: 'MB', Upper: 'UB', 'Side lower': 'SL', Window: 'W', Aisle: 'A' }[p.b] || 'LB'}`);
    const c = card(); c.classList.add('fl-done');
    c.innerHTML = `<div class="life-pad tr-done"><b class="fl-h">${wl ? 'Booked on waitlist' : 'Booked!'}</b><p class="small mut">PNR</p><p class="fl-pnr">${pnr}</p><p class="small">${esc(t.name)} · ${K.fmtDate(s.date)} · ${hm(t.dep)} ${s.from.code} → ${s.to.code}</p>
${ppl.map((p, i) => `<div class="row"><span>${esc(p.n)}</span><b>${wl ? seats[i] : 'CNF ' + seats[i]}</b></div>`).join('')}
<p class="small mut">${wl ? 'I will check the status every few hours and tell you the moment it confirms.' : 'Ticket sent on WhatsApp and SMS. Show the SMS or e-ticket with an ID card.'}</p></div>`;
    K.addTask({ kind: 'train', icon: '🚆', brand: { t: 'IR', c: '#1F3A93' }, title: `Train to ${s.to.name}`, sub: `${t.no} · ${wl ? x.st : 'CNF'} · ${inr(paid)}`, status: wl ? 'needs' : 'scheduled', when: K.iso(s.date), time: hm(t.dep), cat: 'Travel', who: ppl.map(p => p.n).join(', '), pnr,
      files: [{ name: 'E-ticket.pdf', sub: `PNR ${pnr}` }], payments: [{ label: `${inr(paid)} to IRCTC`, sub: `UPI · ${app}`, kind: 'paid', amount: paid }] });
    K.say('Saved in your Tasks.');
    K.chipsRow(['Book a cab to the station', 'Remind me the day before'], p => K.send(p.startsWith('Book') ? 'Book a cab to the railway station' : `Remind me about my train to ${s.to.name} the day before`));
    K.status();
  }
})();
