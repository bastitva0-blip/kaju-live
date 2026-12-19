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

  // ---------- views ----------
  function go(name, arg) {
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + name));
    document.body.classList.toggle('tasks', name !== 'chat');
    $('#tabs').hidden = name === 'chat';
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === name || (name === 'task' && b.dataset.go === 'tasks')));
    K.views[name]?.($('#v-' + name), arg);
    if (name === 'chat') scroll();
  }
  document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });

  // ---------- task store (Figma "Tasks · final flow" 17 Dec) ----------
  const seed = [
    { id: 'seed-bill', kind: 'bill', title: 'Electricity bill', sub: 'UPPCL · ₹1,890, due today', status: 'needs', amount: 1890, icon: '⚡', when: 'today', cat: 'Bills & recharges', who: 'Me', chat: [], files: [], payments: [] },
    { id: 'seed-med', kind: 'reminder', title: "Papa's medicine", sub: 'Reminder · daily', status: 'ongoing', time: '9:00 PM', icon: '🔔', when: 'today', cat: 'Health', who: 'Papa', chat: [], files: [], payments: [] },
  ];
  const tasks = () => { try { return JSON.parse(localStorage.getItem(TKEY)) || seed.slice(); } catch { return seed.slice(); } };
  const saveTasks = t => localStorage.setItem(TKEY, JSON.stringify(t));
  function addTask(t) { const all = tasks(); t.id ||= 't' + Date.now(); t.created = Date.now(); t.chat ||= []; t.files ||= []; t.payments ||= []; all.unshift(t); saveTasks(all); K.onTasks?.(); return t; }
  function updateTask(id, patch) { const all = tasks(); const t = all.find(x => x.id === id); if (t) { Object.assign(t, typeof patch === 'function' ? patch(t) || {} : patch); saveTasks(all); K.onTasks?.(); } return t; }

  // ---------- AI ----------
  async function ai(system, user, history = []) {
    const r = await fetch('/api/kaju', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: user }] }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status); return j.json;
  }
  const next14 = () => Array.from({ length: 14 }, (_, i) => { const d = today(); d.setDate(d.getDate() + i); return `${iso(d)} ${d.toLocaleDateString('en-IN', { weekday: 'long' })}`; }).join(', ');
  const ROUTER = () => `You are Kaju, a warm assistant for Indians over 40. Today is ${iso(today())}. Next 14 days: ${next14()}.
The user lives in ${P.city || 'Bangalore'}. Decide what the user wants and pull out details. Reply ONLY JSON:
{"intent":"flight"|"explore"|"order"|"chat","say":"one short friendly sentence","from":"city or null","to":"city or null","date":"YYYY-MM-DD or null","ret":"YYYY-MM-DD or null","adults":number|null,"children":number|null,"seniors":number|null,"cls":"Economy"|"Premium Economy"|"Business"|null,"budget":number|null,"vibe":"mountains"|"beach"|"culture"|"wildlife"|"spiritual"|null,"region":"north"|"south"|"east"|"west"|"intl"|null}
Rules: "flight" = user names a destination to fly to. "explore" = user wants ideas, is vague ("somewhere north", "holiday", "where should I go", budget trip). "order" = food, groceries, cab, bills, medicine. "chat" = anything else (greetings, questions): answer in "say".
If from is missing use null (the app fills the home city). Never invent a destination, date, return date or class: use null unless the user said it. "my parents" / "Papa and Mummy" = seniors:2 and adults:0 unless the user says they also travel ("with me", "we"). Only fill adults when the user says how many people.`;

  function localRoute(t) {
    const s = t.toLowerCase();
    const to = (s.match(/\bto\s+([a-z .]+?)(?:\s+(?:on|for|from|tomorrow|next|this|with)\b|[,.!?]|$)/) || [])[1];
    const fr = (s.match(/\bfrom\s+([a-z .]+?)(?:\s+(?:to|on|for)\b|[,.!?]|$)/) || [])[1];
    if (/somewhere|suggest|where should|holiday|vacation|explore|ideas?|budget trip|weekend/.test(s)) return { intent: 'explore', say: 'Here are some places you might like.', region: /north/.test(s) ? 'north' : /south/.test(s) ? 'south' : /abroad|international/.test(s) ? 'intl' : null };
    if (/flight|fly|ticket|book/.test(s) && (to || city(s.split(' ').pop()))) return { intent: 'flight', to: to || s.split(' ').pop(), from: fr || null, say: 'Sure, let us book that.' };
    if (/swiggy|zomato|food|grocer|cab|uber|ola|bill|medicine/.test(s)) return { intent: 'order', say: 'I can do that.' };
    return { intent: 'chat', say: /hi|hello|namaste/.test(s) ? `Namaste${P.name ? ' ' + P.name.split(' ')[0] : ''}! I can book flights, find places to visit, pay bills or order food. What would you like?` : 'I can help with flights, trips, bills and orders. What would you like to do?' };
  }

  async function route(text) {
    const t = typing();
    let r;
    try { r = await ai(ROUTER(), text, K.history.slice(-6)); } catch { r = localRoute(text); }
    t.remove();
    K.history.push({ role: 'user', content: text }, { role: 'assistant', content: JSON.stringify(r) });
    if (r.from === null || r.from === undefined) r.from = P.city || 'Bangalore';
    const t2 = text.toLowerCase();
    if (!/\d|today|tomorrow|tonight|week|month|mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|kal|parso|holi|diwali/.test(t2)) r.date = r.ret = null;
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
    chipsRow(['Book a flight', 'Suggest a holiday', 'My tasks']);
  }
  function chipsRow(list, onPick) {
    const n = slot(`<div class="chips">${list.map(x => `<button class="chip">${esc(x)}</button>`).join('')}</div>`);
    n.querySelectorAll('.chip').forEach(b => b.onclick = () => { n.remove(); if (onPick) onPick(b.textContent); else if (b.textContent === 'My tasks') go('tasks'); else send(b.textContent === 'Book a flight' ? 'I want to book a flight' : b.textContent); });
    return n;
  }

  function start() {
    const f = $('#bar'), m = $('#msg');
    m.addEventListener('input', () => f.classList.toggle('typed', !!m.value.trim()));
    f.addEventListener('submit', e => { e.preventDefault(); const v = m.value; m.value = ''; f.classList.remove('typed'); send(v); });
    $('#att').onclick = () => $('#file').click();
    $('#file').onchange = e => { const x = e.target.files[0]; if (!x) return; me('📎 ' + x.name); say(`Got ${x.name}. I'll keep it with your task so you can find it later.`); K.lastFile = x.name; e.target.value = ''; };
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
    ai, send, history: [], capture: null, onSay: null, start,
  };
})();
