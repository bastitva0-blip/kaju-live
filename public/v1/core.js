// Kaju v1 core: chat, composer, views, sheets, task store, AI router.
// Flow files register on K.flows[intent] = async (slots, text) => {...}
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chat = () => $('#chat');
  const P = JSON.parse(localStorage.getItem('kaju-live-profile') || 'null') || {};
  const TKEY = 'kaju-v1-tasks';

  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const D = s => { const d = s instanceof Date ? new Date(s) : new Date(s + 'T00:00'); return isNaN(d) ? null : d; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmtDate = d => d ? d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ',') : '-';
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

  // City list shared by flows (code, name, region, hub)
  const CITIES = [
    ['DEL', 'Delhi', 'north', 1], ['BOM', 'Mumbai', 'west', 1], ['BLR', 'Bangalore', 'south', 1], ['MAA', 'Chennai', 'south', 1],
    ['HYD', 'Hyderabad', 'south', 1], ['CCU', 'Kolkata', 'east', 1], ['LKO', 'Lucknow', 'north', 0], ['GOI', 'Goa', 'west', 0],
    ['JAI', 'Jaipur', 'north', 0], ['PNQ', 'Pune', 'west', 0], ['AMD', 'Ahmedabad', 'west', 0], ['COK', 'Kochi', 'south', 0],
    ['SXR', 'Srinagar', 'north', 0], ['IXL', 'Leh', 'north', 0], ['ATQ', 'Amritsar', 'north', 0], ['DED', 'Dehradun', 'north', 0],
    ['VNS', 'Varanasi', 'north', 0], ['IXB', 'Bagdogra', 'east', 0], ['GAU', 'Guwahati', 'east', 0], ['TRV', 'Thiruvananthapuram', 'south', 0],
    ['IXZ', 'Port Blair', 'south', 0], ['UDR', 'Udaipur', 'north', 0], ['IXC', 'Chandigarh', 'north', 0], ['PAT', 'Patna', 'east', 0],
    ['DXB', 'Dubai', 'intl', 0], ['SIN', 'Singapore', 'intl', 0], ['BKK', 'Bangkok', 'intl', 0], ['MLE', 'Malé (Maldives)', 'intl', 0], ['CMB', 'Colombo', 'intl', 0],
  ];
  const city = q => {
    if (!q) return null; q = String(q).toLowerCase().trim();
    const al = { bengaluru: 'bangalore', bombay: 'mumbai', madras: 'chennai', calcutta: 'kolkata', 'new delhi': 'delhi', maldives: 'malé (maldives)', male: 'malé (maldives)', trivandrum: 'thiruvananthapuram', cochin: 'kochi', ladakh: 'leh', kashmir: 'srinagar', 'sri lanka': 'colombo', darjeeling: 'bagdogra' };
    q = al[q] || q;
    const c = CITIES.find(c => c[0].toLowerCase() === q || c[1].toLowerCase() === q || c[1].toLowerCase().startsWith(q));
    return c ? { code: c[0], name: c[1], region: c[2], hub: !!c[3] } : null;
  };

  // ---------- chat primitives ----------
  const scroll = () => requestAnimationFrame(() => { const c = chat(); c.scrollTop = c.scrollHeight; });
  const add = (node) => { chat().append(node); scroll(); return node; };
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const say = (text, o = {}) => { const n = el(`<div class="b k${text.length > 60 ? ' long' : ''}">${o.html ? text : esc(text)}</div>`); add(n); if (o.speak !== false) K.onSay?.(text, o); return n; };
  const me = text => add(el(`<div class="b u">${esc(text)}</div>`));
  const slot = node => { const w = el('<div class="slot"></div>'); w.append(typeof node === 'string' ? el(node) : node); return add(w); };
  const typing = () => add(el('<div class="typing" aria-label="Kaju is typing"><i></i><i></i><i></i></div>'));
  const pin = node => { const p = $('#pin'); p.replaceChildren(); if (node) p.append(typeof node === 'string' ? el(node) : node); };
  const status = t => { $('#kst').textContent = t || 'Creating new tasks'; };
  const toast = t => { const n = el(`<div class="toast" role="status">${esc(t)}</div>`); $('#app').append(n); setTimeout(() => n.remove(), 2200); };

  // ---------- sheets ----------
  function sheet({ title = '', body = '', foot = '', onOpen } = {}) {
    closeSheet();
    const s = el(`<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grab"></div>${title ? `<div class="hd"><h2>${esc(title)}</h2></div>` : ''}<div class="bd"></div>${foot ? `<div class="ft">${foot}</div>` : ''}</div></div>`);
    const bd = $('.bd', s); typeof body === 'string' ? (bd.innerHTML = body) : bd.append(body);
    s.addEventListener('click', e => { if (e.target === s) closeSheet(); });
    $('#app').append(s); onOpen?.(s); return s;
  }
  const closeSheet = () => document.querySelectorAll('.scrim').forEach(s => s.remove());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

  // ---------- threads: every action gets its own sub-chat (meeting 19 Dec); small talk stays in main ----------
  const MAIN = { id: 'main', log: null, pin: null, capture: null };
  const THREADS = {};
  let CTX = MAIN;
  function activate(c) {
    if (!c || c === CTX) return;
    for (const k of ['log', 'pin']) { CTX[k]?.removeAttribute('id'); c[k]?.setAttribute('id', k === 'log' ? 'chat' : 'pin'); }
    CTX = c;
  }
  const META = {
    flight: r => ['✈', r.to ? `Flight to ${city(r.to)?.name || r.to}` : 'Book a flight', 'Travel'],
    explore: () => ['🧭', 'Trip ideas', 'Travel'],
    train: r => ['🚆', r.to ? `Train to ${city(r.to)?.name || r.to}` : 'Book a train', 'Travel'],
    reminder: r => ['🔔', r.what ? `Remind: ${r.what}` : 'New reminder', 'Reminders'],
    doctor: r => ['🩺', r.specialty ? `${r.specialty} appointment` : 'Doctor appointment', 'Health'],
    recharge: () => ['📱', 'Mobile recharge', 'Bills & recharges'],
    order: (r, t) => { const s = t.toLowerCase(); const k = { food: ['🍲', 'Order food', 'Food'], grocery: ['🛒', 'Order groceries', 'Groceries'], meds: ['💊', 'Order medicines', 'Health'], cab: ['🚕', 'Book a cab', 'Cabs'], bill: ['🧾', 'Pay a bill', 'Bills & recharges'] }[r?.kind]; if (k) return k; return /cab|uber|ola|rapido|taxi|airport/.test(s) ? ['🚕', 'Book a cab', 'Cabs'] : /bill|recharge|electric|water|gas/.test(s) ? ['🧾', 'Pay a bill', 'Bills & recharges'] : /medicine|tablet|pharma|1mg/.test(s) ? ['💊', 'Order medicines', 'Health'] : /grocer|milk|vegetable|blinkit|instamart|bigbasket|zepto/.test(s) ? ['🛒', 'Order groceries', 'Groceries'] : ['🍲', 'Order food', 'Food']; },
  };
  function openThread(kind, r, text) {
    const [icon, title, cat] = (META[kind] || (() => ['💬', 'New task', 'Other']))(r, text);
    activate(MAIN);
    const t = addTask({ kind, icon, title, cat, sub: 'In progress', status: 'ongoing', who: 'Me', chat: [{ from: 'u', text }] });
    const c = THREADS[t.id] = { id: t.id, taskId: t.id, log: el('<div class="log" role="log" aria-live="polite"></div>'), pin: el('<div class="pinbox"></div>'), capture: null };
    keep(c); centred(c);
    c.q = text;
    const card = slot(`<button class="thr" data-thread="${t.id}"><span class="ti">${icon}</span><span class="tt"><b>${esc(title)}</b><small>In progress</small></span><em class="tn">Open</em></button>`);
    card.classList.add('stub');
    card.querySelector('button').onclick = () => go('thread', t.id);
    go('thread', t.id);
    return c;
  }
  // shortcut: saves the thread as HTML (buttons go inert after reload), move to structured messages if threads must stay interactive
  const HKEY = id => 'kaju-v1-thr-' + id;
  function keep(c) {
    let t = 0;
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(HKEY(c.id), c.log.innerHTML); } catch {} refreshThreadCards(); }, 400); }).observe(c.log, { childList: true, subtree: true, characterData: true });
  }
  // Yogin, call 20 Dec: the live card sits at the vertical centre of the thread and grows both ways; chat stays above it.
  // Done with bottom space under the newest card, so cards stay in the message list and every flow keeps working.
  function centred(c) {
    const log = c.log; let raf = 0;
    const fit = () => {
      raf = 0; if (!log.isConnected) return;
      const card = [...log.querySelectorAll(':scope > .slot')].filter(s => s.querySelector('.card')).pop();
      if (!card) { log.style.paddingBottom = ''; return; }
      const voice = document.body.classList.contains('voice'), T = voice ? 84 : 0, B = voice ? 230 : 0;
      let after = 0; for (let n = card.nextElementSibling; n; n = n.nextElementSibling) after += n.offsetHeight + 8;
      log.style.paddingBottom = Math.max(B + 28, B + (log.clientHeight - T - B) / 2 - after - card.offsetHeight / 2) + 'px';
      log.scrollTop = log.scrollHeight;
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(fit); };
    new MutationObserver(later).observe(log, { childList: true, subtree: true });
    new ResizeObserver(later).observe(log);
    c.fit = later;
  }
  function revive(id) {
    const h = localStorage.getItem(HKEY(id)); if (!h) return null;
    const c = THREADS[id] = { id, taskId: id, log: el('<div class="log" role="log" aria-live="polite"></div>'), pin: el('<div class="pinbox"></div>'), capture: null, old: true };
    c.log.innerHTML = h;
    c.log.querySelectorAll('button, input').forEach(b => { b.disabled = true; });
    return c;
  }
  function threadify(kind) {
    const fn = K.flows[kind]; if (!fn) return;
    K.flows[kind] = async (r, text) => {
      const cur = CTX.taskId && tasks().find(x => x.id === CTX.taskId);
      // stay in this thread while it's still open (trip ideas → flight booking stays in one thread)
      if (r?.isReturn && cur?.kind === 'flight') return fn(r, text); // return leg: same thread, its own task
      if (cur && cur.status === 'ongoing' && (cur.kind === kind || (cur.kind === 'explore' && kind === 'flight'))) {
        if (cur.kind !== kind) { const [icon, title] = META[kind](r, text); updateTask(cur.id, { kind, icon, title }); }
        return fn(r, text);
      }
      openThread(kind, r, text || r.say || '');
      return fn(r, text);
    };
  }
  function refreshThreadCards() {
    const all = tasks();
    document.querySelectorAll('.thr[data-thread]').forEach(b => {
      const t = all.find(x => x.id === b.dataset.thread); if (!t) return;
      b.querySelector('b').textContent = t.title; b.querySelector('.ti').textContent = t.icon || '💬';
      b.querySelector('small').textContent = t.status === 'ongoing' ? 'In progress' : t.status === 'done' ? 'Done' : t.sub || 'Saved in Tasks';
      const n = THREADS[t.id]?.log.querySelectorAll(':scope > .b.k, :scope > .slot').length || 0, em = b.querySelector('.tn');
      if (em) em.textContent = n ? `${n} ${n === 1 ? 'reply' : 'replies'}` : 'Open';
      b.classList.toggle('done', t.status !== 'ongoing');
    });
  }
  function threadView(sec, id) {
    const t = tasks().find(x => x.id === id) || {}, c = THREADS[id];
    const q = c.q || t.chat?.[0]?.text || '';
    sec.replaceChildren(el(`<div class="thd"><div class="tmeta"><span class="ti">${t.icon || '💬'}</span><span class="tt"><b>${esc(t.title || 'Task')}</b><small>${t.status === 'ongoing' ? 'Kaju is working on this' : esc(t.sub || '')}</small></span><button class="chip" data-detail>Files &amp; payments</button><button class="tdone" data-back aria-label="Close thread">Done</button></div>${q ? `<p class="b u tq">${esc(q)}</p>` : ''}</div>`), c.pin, c.log);
    sec.querySelector('[data-back]').onclick = () => go('chat');
    sec.onclick = e => { if (e.target === sec) go('chat'); };
    sec.querySelector('[data-detail]').onclick = () => go('task', id, { detail: true });
  }

  // ---------- views ----------
  function go(name, arg, opt) {
    if (name === 'task' && !opt?.detail && (THREADS[arg] || revive(arg))) name = 'thread';
    activate(name === 'thread' ? THREADS[arg] : MAIN);
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + name || (name === 'thread' && v.id === 'v-chat')));
    document.body.classList.toggle('in-thread', name === 'thread');
    $('#msg').placeholder = name === 'thread' ? 'Reply…' : 'Message Kaju…';
    const talk = name === 'chat' || name === 'thread';
    document.body.classList.toggle('tasks', !talk);
    $('#tabs').hidden = talk || name === 'task';
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === name || (name === 'task' && b.dataset.go === 'tasks')));
    K.views[name]?.($('#v-' + name), arg);
    if (name === 'chat') status();
    if (talk) scroll();
  }
  document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });

  // ---------- task store (Figma "Tasks · final flow" 17 Dec) ----------
  const seed = [
    { id: 'seed-bill', kind: 'bill', title: 'Electricity bill', sub: 'UPPCL · ₹1,890, due today', status: 'needs', amount: 1890, icon: '⚡', when: 'today', cat: 'Bills & recharges', who: 'Me', chat: [], files: [], payments: [] },
    { id: 'seed-med', kind: 'reminder', title: "Papa's medicine", sub: 'Reminder · daily', status: 'ongoing', time: '9:00 PM', icon: '🔔', when: 'today', cat: 'Health', who: 'Papa', chat: [], files: [], payments: [] },
  ];
  const tasks = () => { try { return JSON.parse(localStorage.getItem(TKEY)) || seed.slice(); } catch { return seed.slice(); } };
  const saveTasks = t => localStorage.setItem(TKEY, JSON.stringify(t));
  function addTask(t) {
    const all = tasks(); if (!t.id && CTX.taskId) t.id = CTX.taskId;
    t.id ||= 't' + Date.now(); t.chat ||= []; t.files ||= []; t.payments ||= [];
    const i = all.findIndex(x => x.id === t.id);
    if (i >= 0) { t.created = all[i].created; all.splice(i, 1); } else t.created = Date.now();
    all.unshift(t); saveTasks(all); K.onTasks?.(); return t;
  }
  function updateTask(id, patch) { const all = tasks(); const t = all.find(x => x.id === id); if (t) { Object.assign(t, typeof patch === 'function' ? patch(t) || {} : patch); saveTasks(all); K.onTasks?.(); } return t; }

  // ---------- AI ----------
  const NKEY = 'kaju-v1-notes', HISTKEY = 'kaju-v1-hist';
  const notes = () => { try { return JSON.parse(localStorage.getItem(NKEY)) || []; } catch { return []; } };
  async function ai(system, user, history = []) {
    const r = await fetch('/api/kaju', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: user }] }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status); return j.json;
  }
  const next14 = () => Array.from({ length: 14 }, (_, i) => { const d = today(); d.setDate(d.getDate() + i); return `${iso(d)} ${d.toLocaleDateString('en-IN', { weekday: 'long' })}`; }).join(', ');
  const ROUTER = () => `You are Kaju, a warm assistant for Indians over 40. Today is ${iso(today())}. Next 14 days: ${next14()}.
The user is ${P.name || 'a friend'} and lives in ${P.city || 'Bangalore'}. ${notes().length ? 'Things you remember about them: ' + notes().join('; ') + '.' : ''} Decide what the user wants and pull out details. Reply ONLY JSON:
{"intent":"flight"|"train"|"explore"|"order"|"reminder"|"doctor"|"recharge"|"chat","say":"your reply (see rules)","remember":"one short new fact about the user worth remembering (family, health, likes, plans, worries) or null","from":"city or null","to":"city or null","date":"YYYY-MM-DD or null","ret":"YYYY-MM-DD or null","adults":number|null,"children":number|null,"seniors":number|null,"cls":"Economy"|"Premium Economy"|"Business"|null,"budget":number|null,"vibe":"mountains"|"beach"|"culture"|"wildlife"|"spiritual"|null,"region":"north"|"south"|"east"|"west"|"intl"|null,"kind":"food"|"grocery"|"meds"|"cab"|"bill"|null,"items":[{"name":"item as the user said it, in English","qty":number}]|null,"what":"what to remind, short, or null","time":"HH:MM 24h or null","repeat":"daily"|"weekly"|"once"|null,"who":"person it is for, or null","specialty":"doctor type in English, e.g. Orthopaedic, or null","amount":number|null,"quota":"tatkal"|null,"tcls":"SL"|"3A"|"2A"|"1A"|"CC"|null}
Rules: "train" = train, rail, IRCTC, railway ticket, Rajdhani etc. (use from/to/date/adults/seniors; tcls for sleeper/AC class). "flight" = user names a destination to fly to. "explore" = user wants ideas, is vague ("somewhere north", "holiday", "where should I go", budget trip). "order" = food, groceries, cab, bills, medicine. "reminder" = remind me / yaad dilana / medicine time / birthday. "doctor" = doctor appointment, checkup, specialist, clinic. "recharge" = mobile or DTH recharge (not electricity bills). "chat" = anything else: questions, advice, worries, small talk, an attached photo. For "chat" you are their companion, like a caring, knowledgeable friend: answer fully and correctly like a good assistant (facts, how-to, recipes, money, tech help, health tips; for medicine or symptoms add "please check with your doctor"), in simple words, 2–6 short sentences, warm but not gushing. Use what you remember about them. Often end with one gentle question about them. For every other intent, "say" is one short sentence.
If from is missing use null (the app fills the home city). Never invent a destination, date, return date or class: use null unless the user said it. "my parents" / "Papa and Mummy" = seniors:2 and adults:0 unless the user says they also travel ("with me", "we"). Only fill adults when the user says how many people.
For "order": put exactly the things the user named in "items" (no extras). Chocolates, chips, snacks, milk, packaged things = kind "grocery"; cooked dishes / restaurant food = "food". In "say", repeat the items and say you'll show them to confirm. Never ask for the address: their home address is saved.
${{ hi: 'Write "say" in simple Hindi, in Devanagari script (आप, not तुम). Keep city names and numbers as they are.', hinglish: 'Write "say" in Hinglish: everyday Hindi in Roman letters mixed with English, like "Theek hai, Mumbai ki flight dekhti hoon."' }[lang()] || ''}`;
  // shared with v2 (same origin): en | hi | hinglish
  const lang = () => localStorage.getItem('kaju-lang') || 'en';
  const LG = [['en', 'English', 'Kaju talks in English'], ['hinglish', 'Hinglish', 'Hindi + English mix'], ['hi', 'हिंदी', 'Kaju हिंदी में बात करेगा']];
  function langSheet() {
    sheet({ title: 'Language', body: `<div class="lg">${LG.map(([k, n, d]) => `<button class="row${lang() === k ? ' hi' : ''}" data-lg="${k}" aria-pressed="${lang() === k}"><span><span class="val">${n}</span><span class="lab">${d}</span></span>${lang() === k ? '<span>✓</span>' : ''}</button>`).join('')}</div>`,
      onOpen: s => s.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => { localStorage.setItem('kaju-lang', b.dataset.lg); closeSheet(); $('#lng').textContent = { en: 'EN', hi: 'हि', hinglish: 'Hi' }[b.dataset.lg]; toast({ en: 'Kaju will talk in English', hi: 'Kaju अब हिंदी में बात करेगा', hinglish: 'Kaju ab Hinglish mein baat karega' }[b.dataset.lg]); }) });
  }

  function localRoute(t) {
    const s = t.toLowerCase();
    const to = (s.match(/\bto\s+([a-z .]+?)(?:\s+(?:on|for|from|tomorrow|next|this|with)\b|[,.!?]|$)/) || [])[1];
    const fr = (s.match(/\bfrom\s+([a-z .]+?)(?:\s+(?:to|on|for)\b|[,.!?]|$)/) || [])[1];
    if (/somewhere|suggest|where should|holiday|vacation|explore|ideas?|budget trip|weekend/.test(s)) return { intent: 'explore', say: 'Here are some places you might like.', region: /north/.test(s) ? 'north' : /south/.test(s) ? 'south' : /abroad|international/.test(s) ? 'intl' : null };
    if (/flight|fly|ticket|book/.test(s) && (to || city(s.split(' ').pop()))) return { intent: 'flight', to: to || s.split(' ').pop(), from: fr || null, say: 'Sure, let us book that.' };
    if (/train|rail|irctc|rajdhani|shatabdi|vande/.test(s)) return { intent: 'train', to: to || null, from: fr || null, say: 'Let us find a train.' };
    if (/remind|yaad/.test(s)) return { intent: 'reminder', say: 'Sure, I will remind you.' };
    if (/doctor|appointment|checkup|clinic/.test(s)) return { intent: 'doctor', say: 'Let me find a doctor.' };
    if (/recharge/.test(s)) return { intent: 'recharge', say: 'Let us recharge that.' };
    if (/swiggy|zomato|food|grocer|cab|uber|ola|bill|medicine/.test(s)) return { intent: 'order', say: 'I can do that.' };
    return { intent: 'chat', say: /hi|hello|namaste/.test(s) ? `Namaste${P.name ? ' ' + P.name.split(' ')[0] : ''}! I can book flights, find places to visit, pay bills or order food. What would you like?` : 'I can help with flights, trips, bills and orders. What would you like to do?' };
  }

  // The model gets weekdays wrong; resolve them here. "next friday" = the coming Friday.
  function relDate(t) {
    const d = today();
    if (/day after tomorrow|parso/.test(t)) d.setDate(d.getDate() + 2);
    else if (/tomorrow|\bkal\b/.test(t)) d.setDate(d.getDate() + 1);
    else if (/\btoday\b|\baaj\b/.test(t)) {}
    else {
      const m = t.match(/\b(sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)(?:day)?\b/); if (!m) return null;
      const want = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[1].slice(0, 3));
      let add = (want - d.getDay() + 7) % 7 || 7;
      if (/next week/.test(t)) add += 7;
      d.setDate(d.getDate() + add);
    }
    return iso(d);
  }
  async function route(text) {
    const t = typing();
    let r;
    try { r = await ai(ROUTER(), text, K.history.slice(-8)); } catch { r = localRoute(text); }
    t.remove();
    K.history.push({ role: 'user', content: text }, { role: 'assistant', content: JSON.stringify(r) });
    if (r.remember && typeof r.remember === 'string') { const n = notes(); if (!n.includes(r.remember)) localStorage.setItem(NKEY, JSON.stringify([...n, r.remember].slice(-20))); }
    try { localStorage.setItem(HISTKEY, JSON.stringify(K.history.slice(-12))); } catch {}
    if (r.from === null || r.from === undefined) r.from = P.city || 'Bangalore';
    const t2 = text.toLowerCase();
    if (!/\d|today|tomorrow|tonight|week|month|mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|kal|parso|holi|diwali/.test(t2)) r.date = r.ret = null;
    const rel = relDate(t2); if (rel) r.date = rel;
    if (!/return|round|back on|coming back/.test(t2)) r.ret = null;
    if (!/class|business|premium/.test(t2)) r.cls = null;
    if (r.seniors && !/\b(me|i|we|us|myself|with me)\b/.test(t2) && !/\d+\s*(adult|people|log)/.test(t2)) r.adults = 0;
    return r;
  }

  // ---------- send ----------
  async function send(text) {
    text = String(text || '').trim(); if (!text) return;
    me(text);
    if (K.capture) { const f = K.capture; K.capture = null; if (await f(text) !== false) return; } // a flow's question; false = not an answer, route it
    const r = await route(text);
    const flow = K.flows[r.intent];
    if (flow) return flow(r, text);
    say(r.say || 'I can help with that.');
  }
  function chipsRow(list, onPick) {
    const n = slot(`<div class="chips">${list.map(x => `<button class="chip">${esc(x)}</button>`).join('')}</div>`);
    n.querySelectorAll('.chip').forEach(b => b.onclick = () => { n.remove(); if (onPick) onPick(b.textContent); else if (b.textContent === 'My tasks') go('tasks'); else send(b.textContent === 'Book a flight' ? 'I want to book a flight' : b.textContent); });
    return n;
  }

  function start() {
    MAIN.log = $('#chat'); MAIN.pin = $('#pin');
    try { K.history = JSON.parse(localStorage.getItem(HISTKEY)) || []; } catch {}
    $('#lng').textContent = { en: 'EN', hi: 'हि', hinglish: 'Hi' }[lang()]; $('#lng').onclick = langSheet;
    K.views.thread = threadView;
    ['flight', 'train', 'explore', 'order', 'reminder', 'doctor', 'recharge'].forEach(threadify);
    const prevOn = K.onTasks; K.onTasks = () => { prevOn?.(); refreshThreadCards(); if (CTX.taskId && $('#v-thread').classList.contains('on')) { const t = tasks().find(x => x.id === CTX.taskId); const sm = $('#v-thread .thd small'); if (t && sm) { sm.textContent = t.status === 'ongoing' ? 'Kaju is working on this' : t.sub || ''; $('#v-thread .thd b').textContent = t.title; } } };
    const f = $('#bar'), m = $('#msg');
    m.addEventListener('input', () => f.classList.toggle('typed', !!m.value.trim()));
    f.addEventListener('submit', e => { e.preventDefault(); const v = m.value; m.value = ''; f.classList.remove('typed'); send(v); });
    $('#att').onclick = () => $('#file').click();
    $('#file').accept = 'image/*,.pdf'; $('#file').onchange = e => { const x = e.target.files[0]; e.target.value = ''; if (x) K.see?.(x); };
    $('#srch').onclick = () => K.search ? K.search() : toast('Search is coming soon');
    const first = P.name ? P.name.split(' ')[0] : '';
    say(`Namaste${first ? ' ' + first : ''}! What would you like to do today?`, { speak: false });
    chipsRow(['Book a flight', 'Suggest a holiday', 'My tasks']);
    go('chat');
  }

  window.K = {
    $, esc, el, inr, D, iso, fmtDate, today, CITIES, city, P,
    say, me, slot, typing, pin, status, toast, scroll, chipsRow,
    sheet, closeSheet, go, views: {}, flows: {},
    tasks, saveTasks, addTask, updateTask,
    ai, send, history: [], onSay: null, start, threads: THREADS, openThread, lang,
  };
  Object.defineProperty(K, 'capture', { get: () => CTX.capture, set: v => { CTX.capture = v; } });
  Object.defineProperty(K, 'ctx', { get: () => CTX });
})();
