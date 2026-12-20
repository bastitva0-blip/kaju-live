// Everyday flows Kaju was missing: reminders, doctor appointments, mobile recharge. Each runs in its own thread with one centred card.
(() => {
  const { el, esc, inr } = K;
  const hm12 = t => { const [h, m] = t.split(':').map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const card = html => K.slot(el(`<div class="card life">${html}</div>`)).firstElementChild;

  // ---- reminders ----
  K.flows.reminder = async r => {
    const s = { what: (r.what || '').replace(/^./, c => c.toUpperCase()), time: /^\d{1,2}:\d{2}$/.test(r.time || '') ? r.time : '', repeat: r.repeat || 'daily', who: r.who || '' };
    K.say(r.say || 'Sure, I will remind you.');
    const c = card('');
    const draw = () => {
      c.innerHTML = `<div class="row"><span><span class="lab">Remind me to</span><span class="val">${esc(s.what || '—')}</span></span></div>
<div class="row"><span><span class="lab">Time</span><span class="val">${s.time ? hm12(s.time) : 'Pick a time'}</span></span><span class="r"><span class="lab">Repeat</span><span class="val">${{ daily: 'Every day', weekly: 'Every week', once: 'Just once' }[s.repeat]}</span></span></div>
${s.time ? '' : `<div class="chips life-pad">${['08:00', '13:00', '21:00'].map(t => `<button class="chip" data-t="${t}">${hm12(t)}</button>`).join('')}</div>`}
<div class="chips life-pad">${['daily', 'weekly', 'once'].map(k => `<button class="chip${s.repeat === k ? ' on' : ''}" data-r="${k}">${{ daily: 'Every day', weekly: 'Every week', once: 'Just once' }[k]}</button>`).join('')}</div>
<div class="row"><button class="btn" data-save${s.what && s.time ? '' : ' disabled'}>Set reminder</button></div>`;
      c.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s.time = b.dataset.t; draw(); });
      c.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { s.repeat = b.dataset.r; draw(); });
      c.querySelector('[data-save]').onclick = () => {
        c.querySelectorAll('button').forEach(b => b.disabled = true);
        K.addTask({ kind: 'reminder', icon: '🔔', title: s.what, sub: `Reminder · ${{ daily: 'daily', weekly: 'weekly', once: 'once' }[s.repeat]}`, status: 'ongoing', time: hm12(s.time), when: 'today', cat: 'Reminders', who: s.who || 'Me' });
        K.say(`Done. I'll remind you at ${hm12(s.time)}${s.repeat === 'daily' ? ' every day' : s.repeat === 'weekly' ? ' every week' : ''}.`);
      };
    };
    if (!s.what) { K.say('What should I remind you about?'); K.capture = t => { s.what = t.replace(/^./, c => c.toUpperCase()); draw(); }; }
    draw();
  };

  // ---- doctor appointments ----
  const DOCS = [['Dr. Anil Mehta', 'Sunrise Clinic', '1.2 km', 600, '4.8'], ['Dr. Kavita Rao', 'City Care Hospital', '2.5 km', 800, '4.7'], ['Dr. S. Iyer', 'Apollo Clinic', '3.1 km', 900, '4.9']];
  K.flows.doctor = async r => {
    const sp = r.specialty || 'General Physician', plus = n => { const d = K.today(); d.setDate(d.getDate() + n); return d; }, day = plus(1), day2 = plus(2);
    K.say(r.say || `Here are ${sp.toLowerCase()} doctors near you.`);
    const c = card(`<p class="lab life-pad">${esc(sp)} · near ${esc(K.P.city || 'you')}</p>${DOCS.map(([n, cl, km, fee, rt], i) => `<div class="row life-doc"><span><span class="val">${n}</span><span class="lab">${cl} · ${km} · ★ ${rt}</span><span class="lab">Fee ${inr(fee)} · pay at clinic</span>
<span class="chips">${['10:30', '12:00', '17:30'].map((t, j) => `<button class="chip" data-d="${i}" data-s="${j < 2 ? K.fmtDate(day) : K.fmtDate(day2)} · ${hm12(t)}">${j < 2 ? 'Tomorrow' : K.fmtDate(day2)} ${hm12(t)}</button>`).join('')}</span></span></div>`).join('')}`);
    c.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      const [n, cl, , fee] = DOCS[+b.dataset.d], slot = b.dataset.s;
      K.sheet({ title: 'Book this appointment?', body: `<div class="life-pad"><p class="val">${n}</p><p class="lab">${cl}</p><p class="val">${esc(slot)}</p><p class="lab">Fee ${inr(fee)}, paid at the clinic. Free to cancel up to 2 hours before.</p></div>`,
        foot: '<button class="btn ghost" data-x>Not now</button><button class="btn" data-ok>Book</button>',
        onOpen: sh => { sh.querySelector('[data-x]').onclick = K.closeSheet; sh.querySelector('[data-ok]').onclick = () => {
          K.closeSheet(); c.querySelectorAll('button').forEach(x => x.disabled = true);
          K.addTask({ kind: 'appointment', icon: '🩺', title: `${sp} · ${n}`, sub: `${cl} · ${slot}`, status: 'scheduled', time: slot.split(' · ')[1], cat: 'Health', who: r.who || 'Me' });
          K.say(`Booked with ${n} for ${slot}. I'll remind you 2 hours before, and I can book a cab when it's time.`);
          K.chipsRow(['Book a cab to the clinic', 'Add a reminder'], p => K.send(p === 'Add a reminder' ? `Remind me about my doctor appointment` : 'Book a cab to the clinic'));
        }; } });
    });
  };

  // ---- mobile recharge ----
  const PLANS = [[299, '28 days', '1.5 GB/day · unlimited calls'], [719, '84 days', '2 GB/day · unlimited calls'], [1799, '1 year', '24 GB total · unlimited calls']];
  K.flows.recharge = async r => {
    const op = /airtel/i.test(r.say + ' ' + (r.what || '')) ? 'Airtel' : /vi\b|vodafone/i.test(r.what || '') ? 'Vi' : 'Jio';
    K.say(r.say || 'Here are the popular plans.');
    const c = card(`<p class="lab life-pad">${op} prepaid · your number</p>${PLANS.map(([p, d, x], i) => `<button class="row life-plan" data-p="${i}"><span><span class="val">${inr(p)} · ${d}</span><span class="lab">${x}</span></span>${i === 0 ? '<span class="tag">Your last plan</span>' : ''}</button>`).join('')}`);
    c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const [p, d, x] = PLANS[+b.dataset.p];
      c.querySelectorAll('[data-p]').forEach(q => q.classList.toggle('hi', q === b));
      c.querySelector('.life-pay')?.remove();
      const f = el(`<div class="row life-pay"><button class="btn">Confirm · Pay ${inr(p)}</button></div>`); c.append(f);
      f.querySelector('button').onclick = () => {
        c.querySelectorAll('button').forEach(q => q.disabled = true);
        K.addTask({ kind: 'bill', icon: '📱', title: `${op} recharge`, sub: `${inr(p)} · ${d}`, status: 'done', cat: 'Bills & recharges', amount: p, payments: [{ label: `${inr(p)} to ${op}`, kind: 'paid', amount: p }] });
        K.say(`Recharged. ${inr(p)} plan, ${d}: ${x}. I'll remind you 2 days before it ends.`);
      };
    });
  };
})();
