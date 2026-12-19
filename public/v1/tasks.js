// Tasks home, task detail, filters and search (Figma "Tasks · final flow" 17 Dec, light tokens)
(() => {
  const { esc, inr } = K;
  const $ = (s, r = document) => r.querySelector(s);
  const ST = { needs: 'Needs you', ongoing: 'Ongoing', waiting: 'Waiting', scheduled: 'Scheduled', done: 'Done' };
  const BG = { flight: '#dfe6ff', bill: '#f0eeda', order: '#ffe3dc', reminder: '#e6f2ea', chat: '#f8f7f4' };
  const CH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/></svg>';
  const SRCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
  const GR = [['show', 'Show', ['Tasks', 'Reminders', 'Side chats']], ['who', 'For whom', ['Me', 'Papa', 'Mummy', 'Riya']],
    ['cat', 'Category', ['Travel', 'Food', 'Groceries', 'Bills & recharges', 'Health', 'Shopping']], ['when', 'When', ['Today', 'This week', 'This month']],
    ['status', 'Status', Object.values(ST)]];
  const SW = { rep: 'Only repeating ones', due: 'Only with payment due', att: 'Only with tickets or bills attached' };
  const F0 = () => ({ show: [], who: [], cat: [], when: [], status: [], rep: false, due: false, att: false });
  let chip = 'all', F = F0(), cur = null, tab = 'chat', lpT, lpFired = false;

  const arr = x => Array.isArray(x) ? x : [];
  const all = () => arr(K.tasks()).filter(t => t && t.id);
  const find = id => all().find(t => t.id === id);
  const V = n => document.getElementById('v-' + n);
  const dstr = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const day = w => !w ? null : w === 'today' ? K.today() : K.D(String(w).slice(0, 10));
  const whenLab = t => { const d = day(t.when); if (!d) return ''; const n = Math.round((d - K.today()) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : K.fmtDate(d); };
  const paid = t => arr(t.payments).filter(p => p.kind === 'paid').reduce((s, p) => s + (+p.amount || 0), 0);
  const waitAmt = t => arr(t.payments).find(p => p.kind === 'waiting')?.amount || 0;
  const due = t => t.status !== 'done' && ((t.status === 'needs' && t.amount > 0) || waitAmt(t) > 0);
  const payee = t => String(t.sub || '').split('·')[0].trim() || t.title || 'the biller';
  const isTravel = t => t.kind === 'flight' || /travel/i.test(t.cat || '');
  const isBill = t => t.kind === 'bill' || /bill|recharge/i.test(t.cat || '');
  const statusLine = t => [ST[t.status] || 'Ongoing', [whenLab(t).toLowerCase(), t.time].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  const ico = t => t.brand ? `<span class="t-ic t-br" style="background:${esc(t.brand.c)}" aria-hidden="true">${esc(t.brand.t)}</span>` : `<span class="t-ic" style="background:${BG[t.kind] || BG.chat}" aria-hidden="true">${esc(t.icon || '•')}</span>`;

  function match(t, f = F, c = chip) {
    if (c === 'done' && t.status !== 'done') return false;
    if (c === 'needs' && t.status !== 'needs') return false;
    if (c === 'travel' && !isTravel(t)) return false;
    if (c === 'bills' && !isBill(t)) return false;
    const grp = t.kind === 'reminder' ? 'Reminders' : t.kind === 'chat' ? 'Side chats' : 'Tasks';
    if (f.show.length && !f.show.includes(grp)) return false;
    if (f.who.length && !f.who.includes(t.who || 'Me')) return false;
    if (f.cat.length && !f.cat.some(x => x === t.cat || (x === 'Travel' && isTravel(t)) || (x === 'Bills & recharges' && isBill(t)))) return false;
    if (f.status.length && !f.status.includes(ST[t.status])) return false;
    if (f.when.length) {
      const d = day(t.when), n0 = K.today(); if (!d) return false;
      const n = Math.round((d - n0) / 864e5);
      if (!f.when.some(w => w === 'Today' ? n === 0 : w === 'This week' ? n >= 0 && n < 7 : d.getMonth() === n0.getMonth() && d.getFullYear() === n0.getFullYear())) return false;
    }
    if (f.rep && !(t.repeat || /daily|weekly|monthly|every/i.test(t.sub || '') || isBill(t))) return false;
    if (f.due && !due(t)) return false;
    if (f.att && !arr(t.files).length) return false;
    return true;
  }

  // ---------- Tasks home ----------
  const row = t => `<div class="t-row${t.pin ? ' pin' : ''}"><button class="t-open" data-id="${esc(t.id)}">${ico(t)}<span class="t-tx"><b>${esc(t.title || 'Task')}</b><small>${esc(t.sub || ST[t.status] || '')}</small></span>${due(t) ? '' : `<span class="t-r"><b>${esc(t.time || '')}</b><small>${esc(whenLab(t))}</small></span>`}</button>${due(t) ? `<button class="t-pay" data-pay="${esc(t.id)}" aria-label="Pay ${esc(t.title || '')}">Pay</button>` : ''}</div>`;
  const sec = (h, l) => l.length ? `<h3 class="t-h">${esc(h)}</h3><div class="t-list">${l.map(row).join('')}</div>` : '';
  const months = l => { const g = {}; l.forEach(t => { const k = new Date(t.created || Date.now()).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }); (g[k] ||= []).push(t); }); return Object.entries(g).map(([k, x]) => sec(k, x)).join(''); };

  function home(v = V('tasks')) {
    const ts = all(), m = ts.filter(t => match(t)), nDone = ts.filter(t => t.status === 'done').length;
    const chips = [['all', 'All'], ['needs', `Needs you ${ts.filter(t => t.status === 'needs').length}`], ['travel', 'Travel'], ['bills', 'Bills'], ['done', 'Done']];
    const applied = Object.entries(F).flatMap(([k, x]) => Array.isArray(x) ? x.map(y => [k, y]) : x ? [[k, SW[k]]] : []);
    let body;
    if (chip === 'done') body = months(m);
    else {
      const live = m.filter(t => t.status !== 'done'), top = live.filter(t => t.pin || t.status === 'needs');
      body = sec('Pinned · needs you', top) + sec('Active', live.filter(t => !top.includes(t)));
    }
    if (!body) body = `<div class="t-empty"><p>Nothing matches these filters.</p><button class="btn ghost" data-clear>Clear filters</button></div>`;
    v.innerHTML = `<div class="t-home"><h1 class="t-t">${chip === 'done' ? 'Done & archived' : 'Tasks'}</h1>
      <button class="t-sb" data-search>${SRCH}<span>Search tasks, chats, payments…</span></button>
      <div class="chips t-chips">${chips.map(([k, l]) => `<button class="chip${chip === k ? ' on' : ''}" data-chip="${k}" aria-pressed="${chip === k}">${l}</button>`).join('')}<button class="chip" data-filter>Filter ⚙${applied.length ? ' ' + applied.length : ''}</button></div>
      ${applied.length ? `<div class="chips t-chips">${applied.map(([k, x]) => `<button class="chip on" data-rm="${k}" data-v="${esc(x)}" aria-label="Remove filter ${esc(x)}">${esc(x)} ✕</button>`).join('')}</div>` : ''}
      ${body}
      ${chip !== 'done' && nDone ? `<button class="t-arch" data-chip="done"><span class="t-ic" aria-hidden="true">🗄</span><span class="t-tx"><b>Done & archived</b><small>${nDone} tasks and chats, all searchable</small></span>${CH}</button>` : ''}
      <button class="t-fab" data-go="chat">✎ New chat</button></div>`;
    v.onclick = e => {
      if (lpFired) { lpFired = false; return; }
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.pay) pay(d.pay);
      else if (d.id) openTask(d.id);
      else if (d.chip) { chip = chip === d.chip && d.chip !== 'all' ? 'all' : d.chip; home(v); }
      else if (d.filter !== undefined) filters();
      else if (d.search !== undefined) K.search();
      else if (d.clear !== undefined) { F = F0(); chip = 'all'; home(v); }
      else if (d.rm) { const a = F[d.rm]; Array.isArray(a) ? a.splice(a.indexOf(d.v), 1) : (F[d.rm] = false); home(v); }
    };
    v.onpointerdown = e => { const r = e.target.closest('.t-open'); if (!r) return; lpFired = false; lpT = setTimeout(() => { lpFired = true; actions(r.dataset.id); }, 500); };
    v.onpointerup = v.onpointercancel = v.onpointerleave = () => clearTimeout(lpT);
    v.oncontextmenu = e => { const r = e.target.closest('.t-open'); if (r) { e.preventDefault(); clearTimeout(lpT); actions(r.dataset.id); } };
  }
  const openTask = (id, t = 'chat') => { tab = t; K.go('task', id); };
  const rerender = () => { if (V('tasks').classList.contains('on')) home(); if (V('task').classList.contains('on') && cur) task(V('task'), cur); };

  function actions(id) {
    const t = find(id); if (!t) return;
    const lock = due(t);
    K.sheet({
      title: t.title || 'Task',
      body: `<div class="t-menu"><button data-a="pin">${t.pin ? 'Unpin' : 'Pin to top'}</button><button data-a="done"${t.status === 'done' ? ' disabled' : ''}>Mark done</button><button data-a="del" class="bad"${lock ? ' disabled' : ''}>Delete</button></div>${lock ? '<p class="small mut t-pad">A payment is pending on this task, so it can only be cancelled, not deleted.</p>' : ''}`,
      onOpen: s => $('.t-menu', s).onclick = e => {
        const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
        K.closeSheet();
        if (a === 'pin') { K.updateTask(id, x => ({ pin: !x.pin })); K.toast(t.pin ? 'Unpinned' : 'Pinned to top'); }
        if (a === 'done') { K.updateTask(id, { status: 'done' }); K.toast('Marked done'); }
        if (a === 'del') { K.saveTasks(all().filter(x => x.id !== id)); localStorage.removeItem('kaju-v1-thr-' + id); K.onTasks?.(); K.toast('Deleted'); }
      },
    });
  }

  function confirm({ title, q, note, yes, cls = '', ok }) {
    K.sheet({
      title, body: `<p class="t-q">${q}</p><p class="small mut">${note}</p>`,
      foot: `<button class="btn ghost" data-x>Not now</button><button class="btn ${cls}" data-ok>${yes}</button>`,
      onOpen: s => { $('[data-x]', s).onclick = K.closeSheet; $('[data-ok]', s).onclick = () => { K.closeSheet(); ok(); }; },
    });
  }

  function pay(id) {
    const t = find(id); if (!t) return;
    const n = +t.amount || waitAmt(t), amt = inr(n), to = payee(t);
    confirm({
      title: 'Confirm payment', q: `Pay ${amt} to ${esc(to)}?`, note: 'Kaju always asks before paying.', yes: 'Pay',
      ok: () => {
        K.updateTask(id, x => ({ status: 'done', payments: [...arr(x.payments).filter(p => p.kind !== 'waiting'), { label: `${amt} to ${to}`, sub: 'UPI · ' + dstr(), kind: 'paid', amount: n }], chat: [...arr(x.chat), { from: 'k', text: `Paid ${amt} to ${to}. Receipt is saved here.` }] }));
        K.toast('Paid ' + amt); rerender();
      },
    });
  }

  function cancel(id) {
    const t = find(id); if (!t) return;
    const back = paid(t);
    confirm({
      title: 'Cancel this task?', q: `Cancel ${esc(t.title || 'this task')}?`, yes: 'Yes, cancel', cls: 't-bad',
      note: back ? `Kaju will ask for a refund of ${inr(back)}. It usually reaches your UPI in 5 to 7 days.` : 'Nothing has been paid, so nothing is lost.',
      ok: () => {
        K.updateTask(id, x => ({ status: 'done', cancelled: true, payments: [...arr(x.payments).filter(p => p.kind !== 'waiting'), ...(back ? [{ label: `${inr(back)} back to UPI`, sub: 'Refund asked · ' + dstr(), kind: 'refund', amount: back }] : [])], chat: [...arr(x.chat), { from: 'k', text: back ? `Cancelled. I have asked for a refund of ${inr(back)}.` : 'Cancelled.' }] }));
        K.toast('Task cancelled'); rerender();
      },
    });
  }

  function filters() {
    const d = JSON.parse(JSON.stringify(F));
    const body = () => GR.map(([k, l, o]) => `<h3 class="t-h">${l}</h3><div class="chips">${o.map(x => `<button class="chip${d[k].includes(x) ? ' on' : ''}" data-k="${k}" data-v="${esc(x)}" aria-pressed="${d[k].includes(x)}">${d[k].includes(x) ? '✓ ' : ''}${esc(x)}</button>`).join('')}</div>`).join('')
      + '<div class="t-sws">' + Object.entries(SW).map(([k, l]) => `<button class="t-sw" role="switch" aria-checked="${d[k]}" data-s="${k}"><span>${l}</span><i></i></button>`).join('') + '</div>';
    K.sheet({
      title: 'Filters', body: '<div class="t-f"></div>', foot: '<button class="btn ghost" data-clr>Clear</button><button class="btn" data-show></button>',
      onOpen: s => {
        const bd = $('.t-f', s), sh = $('[data-show]', s);
        const paint = () => { bd.innerHTML = body(); const n = all().filter(t => match(t, d)).length; sh.textContent = `Show ${n} task${n === 1 ? '' : 's'}`; };
        paint();
        bd.onclick = e => {
          const c = e.target.closest('[data-k]'), w = e.target.closest('[data-s]');
          if (c) { const a = d[c.dataset.k], x = c.dataset.v; a.includes(x) ? a.splice(a.indexOf(x), 1) : a.push(x); } else if (w) d[w.dataset.s] = !d[w.dataset.s]; else return;
          paint();
        };
        $('[data-clr]', s).onclick = () => { Object.assign(d, F0()); paint(); };
        sh.onclick = () => { F = d; K.closeSheet(); home(); };
      },
    });
  }

  // ---------- Inside a task ----------
  function reply(t, q) {
    const s = q.toLowerCase(), pd = paid(t), files = arr(t.files);
    if (/cancel|refund|band kar/.test(s)) {
      if (t.status === 'done') return { text: 'This task is already closed.' };
      return { act: 'cancel', text: t.kind === 'flight' ? `I can cancel this. The refund depends on the fare: a saver fare gets back mostly taxes, a flexi fare gets back most of it.${pd ? ` You paid ${inr(pd)}.` : ''} I will ask once more before cancelling.` : `I can cancel this${pd ? ` and ask for a refund of ${inr(pd)}` : ''}. I will ask once more first.` };
    }
    if (/when|time|kab|date|pnr|flight|leave/.test(s)) return { text: `${t.title || 'This task'}: ${[whenLab(t), t.time].filter(Boolean).join(', ') || 'no date set yet'}.${t.pnr ? ` PNR ${t.pnr}.` : ''}` };
    if (/pay|paid|money|cost|kitna|price|₹/.test(s)) {
      if (due(t)) return { act: 'pay', text: `${inr(+t.amount || waitAmt(t))} is due to ${payee(t)}.${pd ? ` You have already paid ${inr(pd)}.` : ''} Shall I pay?` };
      return { text: pd ? `You have paid ${inr(pd)} for this task.` : 'Nothing has been paid for this task.' };
    }
    if (/ticket|file|pdf|document|receipt|bill copy/.test(s)) return { text: files.length ? `I have ${files.length} file${files.length > 1 ? 's' : ''} here: ${files.map(f => f.name).join(', ')}. See the Files tab.` : 'No files yet. Tickets and receipts will show up here when they arrive.' };
    return { text: `This task is ${(ST[t.status] || 'ongoing').toLowerCase()}. ${t.sub || ''}`.trim() };
  }

  function timeline(t) {
    const d = t.status === 'done', pd = paid(t), nf = arr(t.files).length, when = [whenLab(t), t.time].filter(Boolean).join(', ');
    const S = t.kind === 'flight' ? [['Booked', pd ? `Paid ${inr(pd)}` : t.sub, pd > 0 || d || t.status !== 'needs'], ['Ticket saved', t.pnr ? 'PNR ' + t.pnr : '', nf > 0 || d], ['Web check-in', 'Opens 48 hours before the flight', d], ['Leave for the airport', 'Reminder 3 hours before take-off', d], ['Flight day', when, d]]
      : t.kind === 'bill' ? [['Bill found', t.sub, true], ['Paid', pd ? inr(pd) : 'Waiting for your OK', pd > 0 || d], ['Receipt saved', '', nf > 0 || d]]
      : t.kind === 'reminder' ? [['Reminder set', t.sub, true], ['Next reminder', when, d]]
      : t.kind === 'order' ? [['Ordered', t.sub, true], ['On the way', '', d], ['Delivered', '', d]]
      : [['Started', t.created ? new Date(t.created).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '', true], ['In progress', t.sub, d], ['Done', '', d]];
    const now = S.findIndex(x => !x[2]);
    return S.map(([l, s, ok], i) => `<li class="${ok ? 'ok' : i === now ? 'now' : ''}"><i aria-hidden="true">${ok ? '✓' : ''}</i><span><b>${esc(l)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></li>`).join('');
  }

  function info(id) {
    const t = find(id); if (!t) return;
    const ps = arr(t.payments), fs = arr(t.files);
    K.sheet({
      title: 'Task info',
      body: `<div class="t-ihd">${ico(t)}<b>${esc(t.title || 'Task')}</b><small class="mut">${esc(t.sub || '')}</small><span class="tag">${esc(statusLine(t))}</span></div>
        <h3 class="t-h">What's happening</h3><ol class="t-tl">${timeline(t)}</ol>
        ${ps.length ? `<h3 class="t-h">Payments</h3>${ps.map(p => `<div class="t-li"><span class="t-ic" aria-hidden="true">₹</span><span class="t-tx"><b>${esc(p.label || inr(p.amount || 0))}</b><small>${esc(p.sub || '')}</small></span></div>`).join('')}` : ''}
        ${fs.length ? `<h3 class="t-h">Files</h3>${fs.map(f => `<div class="t-li">${DOC}<span class="t-tx"><b>${esc(f.name)}</b><small>${esc(f.sub || '')}</small></span></div>`).join('')}` : ''}
        <h3 class="t-h">Started from</h3><div class="t-li"><span class="t-ic" aria-hidden="true">💬</span><span class="t-tx"><b>Chat with Kaju</b><small>${t.created ? new Date(t.created).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''}</small></span></div>
        <h3 class="t-h">Manage</h3><div class="t-menu"><button data-a="pin">${t.pin ? 'Unpin' : 'Pin to top'}</button><button data-a="mute">${t.muted ? 'Unmute updates' : 'Mute updates'}</button><button data-a="share">Share with family<small>Family can see the status</small></button><button data-a="cancel" class="bad"${t.status === 'done' ? ' disabled' : ''}>Cancel task<small>Kaju asks for a refund first</small></button></div>
        <p class="small mut t-pad">Delete shows up once a task is done. A running task with money in it can only be cancelled.</p>`,
      onOpen: s => $('.t-menu', s).onclick = e => {
        const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
        if (a === 'cancel') return cancel(id);
        K.closeSheet();
        if (a === 'pin') K.updateTask(id, x => ({ pin: !x.pin }));
        if (a === 'mute') K.updateTask(id, x => ({ muted: !x.muted }));
        K.toast({ pin: t.pin ? 'Unpinned' : 'Pinned to top', mute: t.muted ? 'Updates on' : 'Muted. Still shows in Tasks', share: 'Shared with family' }[a]);
      },
    });
  }

  function task(v, id) {
    const t = find(id); cur = id;
    if (!t) { v.innerHTML = '<div class="t-empty"><p>This task is no longer here.</p><button class="btn ghost" data-go="tasks">Back to Tasks</button></div>'; return; }
    const fs = arr(t.files), ps = arr(t.payments), pd = paid(t);
    let body;
    if (tab === 'files') body = fs.length ? `<h3 class="t-h">Tickets & documents</h3>${fs.map(f => `<button class="t-li" data-file="${esc(f.name)}">${DOC}<span class="t-tx"><b>${esc(f.name)}</b><small>${esc(f.sub || '')}</small></span>${CH}</button>`).join('')}<p class="small mut t-pad">Everything shared in this task shows up here, and in Search.</p>` : '<p class="t-empty">No files yet. Tickets and bills will show up here.</p>';
    else if (tab === 'pay') {
      const W = ps.filter(p => p.kind === 'waiting');
      if (due(t) && !W.length) W.push({ label: `${inr(t.amount)} to ${payee(t)}`, sub: 'Due ' + (whenLab(t) || 'now').toLowerCase(), kind: 'waiting' });
      const grp = (h, l, b) => l.length ? `<h3 class="t-h">${h}</h3>${l.map(p => `<div class="t-li"><span class="t-ic" aria-hidden="true">₹</span><span class="t-tx"><b>${esc(p.label || inr(p.amount || 0))}</b><small>${esc(p.sub || '')}</small></span>${b ? '<button class="t-pay" data-paynow>Pay</button>' : ''}</div>`).join('')}` : '';
      body = `<div class="card soft t-tot"><small>Paid for this task</small><b>${inr(pd)}</b><small class="mut">Kaju always asks before paying anything new.</small></div>${grp('Paid', ps.filter(p => p.kind === 'paid'))}${grp('Waiting for your OK', W, true)}${grp('Refunds', ps.filter(p => p.kind === 'refund'))}`;
    } else {
      const ch = arr(t.chat).length ? arr(t.chat) : [{ from: 'k', text: `Ask me anything about ${t.title || 'this task'}.` }];
      const last = ch[ch.length - 1];
      body = ch.map(m => `<div class="b ${m.from === 'u' ? 'u' : 'k'}${String(m.text || '').length > 60 ? ' long' : ''}">${esc(m.text)}</div>`).join('')
        + (t.status !== 'done' && last.act === 'cancel' ? '<div class="chips"><button class="chip t-cbtn" data-cancel>Cancel this task</button></div>' : '')
        + (due(t) && last.act === 'pay' ? `<div class="chips"><button class="chip t-cbtn" data-paynow>Pay ${inr(+t.amount || waitAmt(t))}</button></div>` : '');
    }
    v.innerHTML = `<div class="t-hd"><button class="ib" data-go="tasks" aria-label="Back to tasks"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button>${ico(t)}<button class="t-tx t-ti" data-info><b>${esc(t.title || 'Task')}</b><small>${esc(statusLine(t))}</small></button><button class="ib" data-info aria-label="Task info"><svg viewBox="0 0 24 24"><path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3"/></svg></button></div>
      <div class="t-seg" role="tablist">${[['chat', 'Chat'], ['files', `Files ${fs.length}`], ['pay', `Payments ${ps.length}`]].map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}">${l}</button>`).join('')}</div>
      <button class="t-strip" data-info><span>📌 ${esc(t.sub || ST[t.status] || '')}</span>${CH}</button>
      <div class="t-body${tab === 'chat' ? ' t-chat' : ''}">${body}</div>
      ${tab === 'chat' ? '<form class="t-ask" autocomplete="off"><input placeholder="Ask about this task…" aria-label="Ask about this task"><button class="send" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' : ''}`;
    const bd = $('.t-body', v); bd.scrollTop = bd.scrollHeight;
    v.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.tab) { tab = d.tab; task(v, id); }
      else if (d.info !== undefined) info(id);
      else if (d.file) K.toast('Opening ' + d.file);
      else if (d.cancel !== undefined) cancel(id);
      else if (d.paynow !== undefined) pay(id);
    };
    const f = $('.t-ask', v);
    if (f) f.onsubmit = e => {
      e.preventDefault(); const q = f.firstElementChild.value.trim(); if (!q) return;
      const r = reply(find(id) || t, q);
      K.updateTask(id, x => ({ chat: [...arr(x.chat), { from: 'u', text: q }, { from: 'k', ...r }] }));
      task(v, id); $('.t-ask input', v)?.focus();
    };
  }

  // ---------- Search ----------
  K.search = () => K.sheet({
    title: 'Search',
    body: '<input class="t-sin" type="search" placeholder="Search tasks, chats, payments, files…" aria-label="Search"><div class="t-res"></div>',
    onOpen: s => {
      $('.sheet', s).classList.add('t-full');
      const i = $('.t-sin', s), r = $('.t-res', s);
      const hit = (t, glyph, b, sm, tb = 'chat') => `<button class="t-li" data-id="${esc(t.id)}" data-tab="${tb}">${glyph}<span class="t-tx"><b>${esc(b)}</b><small>${esc(sm || '')}</small></span>${CH}</button>`;
      const grp = (h, l) => l.length ? `<h3 class="t-h">${h}</h3>${l.slice(0, 6).join('')}` : '';
      const run = () => {
        const q = i.value.trim(), lq = q.toLowerCase();
        if (!q) { r.innerHTML = '<p class="small mut t-pad">One box finds tasks, chats, payments and files.</p>'; return; }
        const has = (...x) => x.join(' ').toLowerCase().includes(lq), T = [], C = [], Pm = [], Fl = [];
        all().forEach(t => {
          if (has(t.title, t.sub, t.cat, t.who, t.pnr)) T.push(hit(t, ico(t), t.title || 'Task', t.sub));
          arr(t.chat).forEach(m => has(m.text) && C.push(hit(t, ico(t), t.title || 'Task', (m.from === 'u' ? 'You: ' : 'Kaju: ') + m.text)));
          arr(t.payments).forEach(p => has(p.label, p.sub) && Pm.push(hit(t, '<span class="t-ic" aria-hidden="true">₹</span>', p.label || inr(p.amount || 0), p.sub, 'pay')));
          arr(t.files).forEach(f => has(f.name, f.sub) && Fl.push(hit(t, DOC, f.name, f.sub, 'files')));
        });
        r.innerHTML = grp('Tasks', T) + grp('Chats', C) + grp('Payments', Pm) + grp('Files', Fl)
          + `<button class="t-li" data-ask><span class="t-ic" aria-hidden="true">💬</span><span class="t-tx"><b>Ask Kaju about "${esc(q)}"</b><small>Can't see it? Kaju will look everywhere</small></span>${CH}</button>`;
      };
      i.oninput = run; run(); setTimeout(() => i.focus(), 50);
      r.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        const q = i.value.trim(); K.closeSheet();
        if (b.dataset.ask !== undefined) { K.go('chat'); K.send(q); } else openTask(b.dataset.id, b.dataset.tab);
      };
    },
  });

  K.views.tasks = home;
  K.views.task = task;
  K.onTasks = () => { if (V('tasks')?.classList.contains('on')) home(); };
})();
