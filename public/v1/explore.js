// Explore: destination ideas with price options, budget slider, price drops, fare lock. Also a simple order flow.
(() => {
  const { $, el, esc, inr } = K;
  const PLACES = [
    { n: 'Srinagar', c: 'Srinagar', e: '🏔️', t: ['mountains', 'culture'], why: 'Snow and houseboats, best Dec–Feb', best: 'Dec–Feb for snow, Apr–Jun for gardens', stay: '4–5 days', wx: '❄️ 2°C', g: ['#cfe3f2', '#f8f7f4'], base: 6200 },
    { n: 'Leh', c: 'Leh', e: '🏍️', t: ['mountains', 'spiritual'], why: 'High passes and quiet monasteries', best: 'May–Sep', stay: '6–7 days, rest the first day', wx: '☀️ 14°C', g: ['#e6dcc8', '#f8f7f4'], base: 7400 },
    { n: 'Manali', c: 'Chandigarh', via: 'via Chandigarh, then road', e: '🌲', t: ['mountains'], why: 'Pine forests and apple orchards', best: 'Mar–Jun, Dec for snow', stay: '4–5 days', wx: '🌤️ 9°C', g: ['#d4e6d0', '#f8f7f4'], base: 5200 },
    { n: 'Rishikesh', c: 'Dehradun', via: 'via Dehradun', e: '🕉️', t: ['spiritual', 'mountains'], why: 'Ganga aarti and calm ashrams', best: 'Sep–Apr', stay: '3–4 days', wx: '🌤️ 18°C', g: ['#f3e2c6', '#f8f7f4'], base: 4800 },
    { n: 'Amritsar', c: 'Amritsar', e: '🛕', t: ['spiritual', 'culture'], why: 'Golden Temple and the langar', best: 'Oct–Mar', stay: '2–3 days', wx: '🌫️ 12°C', g: ['#f6e7b4', '#f8f7f4'], base: 5600 },
    { n: 'Varanasi', c: 'Varanasi', e: '🪔', t: ['spiritual', 'culture'], why: 'Morning boat ride on the ghats', best: 'Oct–Mar', stay: '3 days', wx: '🌤️ 16°C', g: ['#f7d9bf', '#f8f7f4'], base: 5100 },
    { n: 'Jaipur', c: 'Jaipur', e: '🏰', t: ['culture'], why: 'Forts, bazaars and royal food', best: 'Oct–Mar', stay: '3 days', wx: '☀️ 22°C', g: ['#f4d3c4', '#f8f7f4'], base: 4300 },
    { n: 'Udaipur', c: 'Udaipur', e: '🛶', t: ['culture'], why: 'Lake palaces and sunset boats', best: 'Sep–Mar', stay: '3 days', wx: '☀️ 24°C', g: ['#d6e2f0', '#f8f7f4'], base: 4900 },
    { n: 'Goa', c: 'Goa', e: '🏖️', t: ['beach', 'culture'], why: 'Quiet south beaches and old churches', best: 'Nov–Feb', stay: '4 days', wx: '☀️ 31°C', g: ['#cdeae6', '#f8f7f4'], base: 3600 },
    { n: 'Kochi', c: 'Kochi', e: '🌴', t: ['beach', 'culture', 'wildlife'], why: 'Backwaters, houseboats and spice', best: 'Oct–Mar', stay: '4–5 days', wx: '🌦️ 29°C', g: ['#d2ead2', '#f8f7f4'], base: 3900 },
    { n: 'Port Blair', c: 'Port Blair', e: '🐠', t: ['beach', 'wildlife'], why: 'Clear water and gentle coral walks', best: 'Nov–Apr', stay: '5–6 days', wx: '☀️ 29°C', g: ['#c9e4f1', '#f8f7f4'], base: 7900 },
    { n: 'Darjeeling', c: 'Bagdogra', via: 'via Bagdogra, 3 h drive', e: '🍵', t: ['mountains'], why: 'Tea gardens and Kanchenjunga views', best: 'Mar–May, Oct–Dec', stay: '3–4 days', wx: '🌤️ 8°C', g: ['#dce8cf', '#f8f7f4'], base: 5800 },
    { n: 'Kaziranga', c: 'Guwahati', via: 'via Guwahati, 4 h drive', e: '🦏', t: ['wildlife'], why: 'One-horned rhino on a jeep safari', best: 'Nov–Apr', stay: '3 days', wx: '🌤️ 21°C', g: ['#e0e8c8', '#f8f7f4'], base: 6100 },
    { n: 'Dubai', c: 'Dubai', e: '🏙️', t: ['culture', 'beach'], intl: 1, why: 'Easy visa, malls and desert evening', best: 'Nov–Mar', stay: '4–5 days', wx: '☀️ 26°C', g: ['#f2e0c4', '#f8f7f4'], base: 14500 },
    { n: 'Singapore', c: 'Singapore', e: '🌳', t: ['culture', 'wildlife'], intl: 1, why: 'Clean, safe, great for grandchildren', best: 'Feb–Apr', stay: '4–5 days', wx: '🌦️ 30°C', g: ['#d1e8dc', '#f8f7f4'], base: 17800 },
    { n: 'Bangkok', c: 'Bangkok', e: '🛕', t: ['culture', 'spiritual'], intl: 1, why: 'Temples, river and gentle prices', best: 'Nov–Feb', stay: '4–5 days', wx: '☀️ 31°C', g: ['#f3dcc6', '#f8f7f4'], base: 13200 },
    { n: 'Maldives', c: 'Malé (Maldives)', e: '🏝️', t: ['beach'], intl: 1, why: 'Water villas for a special anniversary', best: 'Nov–Apr', stay: '4 days', wx: '☀️ 30°C', g: ['#c6e9ee', '#f8f7f4'], base: 21500 },
    { n: 'Colombo', c: 'Colombo', e: '🐘', t: ['culture', 'wildlife', 'beach'], intl: 1, why: 'Tea hills, elephants and Ramayana trail', best: 'Dec–Mar', stay: '5–6 days', wx: '🌦️ 29°C', g: ['#d5e9cf', '#f8f7f4'], base: 12400 },
  ];
  const TAGS = [['all', 'All'], ['mountains', 'Mountains'], ['beach', 'Beaches'], ['culture', 'Culture'], ['wildlife', 'Wildlife'], ['spiritual', 'Spiritual']];
  const home = () => K.P.city || 'Bangalore';
  const hash = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  // deterministic so the same home city always sees the same fare
  const price = p => Math.round(p.base * (0.82 + (hash(home() + p.n) % 37) / 100) / 10) * 10;
  const drop = p => 12 + hash(p.n + home()) % 14;
  const code = p => K.city(p.c)?.code || '';

  K.flows.explore = async (r, text) => {
    K.say(r.say || 'Here are some places you might like.');
    const st = { tag: TAGS.some(t => t[0] === r.vibe) ? r.vibe : 'all', intl: r.region === 'intl', max: Math.min(30000, Math.max(3000, r.budget || 30000)) };
    const card = el(`<div class="card ex">
      <div class="exh"><b>Places you might like</b><span class="small mut">Flights from ${esc(home())}</span></div>
      <div class="seg" role="tablist"><button role="tab" data-i="0">Domestic</button><button role="tab" data-i="1">International</button></div>
      <div class="chips exf">${TAGS.map(([k, l]) => `<button class="chip" data-t="${k}">${l}</button>`).join('')}</div>
      <div class="exs" aria-label="Destinations"></div>
      <div class="exb"><div class="row0"><b>Fly within your budget</b><span class="small mut exn"></span></div>
        <input type="range" min="3000" max="30000" step="500" aria-label="Budget per person"></div>
      <div class="exd"><b>Price drops from ${esc(home())}</b></div></div>`);
    const rng = $('input', card), sc = $('.exs', card);
    rng.value = st.max;
    const render = () => {
      card.querySelectorAll('.seg button').forEach(b => { const on = +b.dataset.i === +st.intl; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      card.querySelectorAll('.exf .chip').forEach(b => b.classList.toggle('on', b.dataset.t === st.tag));
      const pool = PLACES.filter(p => !!p.intl === st.intl && (st.tag === 'all' || p.t.includes(st.tag)));
      const list = pool.filter(p => price(p) <= st.max).sort((a, b) => (K.city(b.c)?.region === r.region) - (K.city(a.c)?.region === r.region) || price(a) - price(b));
      $('.exn', card).textContent = `${list.length} place${list.length === 1 ? '' : 's'} under ${inr(st.max)}`;
      sc.replaceChildren(...list.map(p => {
        const b = el(`<button class="dcard" aria-label="${esc(p.n)}, flights from ${inr(price(p))}">
          <span class="dimg" style="background:linear-gradient(160deg,${p.g[0]},${p.g[1]})"><i aria-hidden="true">${p.e}</i><span class="tag">${p.wx}</span></span>
          <span class="dtx"><b>${esc(p.n)}</b><span class="small mut">${esc(p.why)}</span><span class="small">Flights from <b class="price">${inr(price(p))}</b></span></span></button>`);
        b.onclick = () => detail(p, r);
        return b;
      }));
      if (!list.length) sc.append(el(`<p class="small mut exe">Nothing under ${inr(st.max)} here. Try moving the budget up.</p>`));
    };
    card.querySelectorAll('.seg button').forEach(b => b.onclick = () => { st.intl = b.dataset.i === '1'; render(); });
    card.querySelectorAll('.exf .chip').forEach(b => b.onclick = () => { st.tag = b.dataset.t; render(); });
    rng.oninput = () => { st.max = +rng.value; render(); };
    PLACES.filter(p => !p.intl && p.c !== home()).sort((a, b) => drop(b) - drop(a)).slice(0, 3).forEach(p => {
      const now = price(p), was = Math.round(now / (1 - drop(p) / 100) / 10) * 10;
      const row = el(`<button class="drow" aria-label="${esc(p.n)}, now ${inr(now)}, down ${drop(p)} percent">
        <span aria-hidden="true">${p.e}</span><b>${esc(p.n)}</b><span class="strike">${inr(was)}</span><span class="price">${inr(now)}</span><span class="tag">↓ ${drop(p)}%</span></button>`);
      row.onclick = () => detail(p, r);
      $('.exd', card).append(row);
    });
    render();
    K.slot(card);
  };

  function detail(p, r) {
    const fare = price(p);
    const s = K.sheet({
      title: p.n,
      body: `<div class="card soft">
        <div class="row"><div><div class="lab">Best time</div><div class="val">${esc(p.best)}</div></div><span class="tag">${p.wx}</span></div>
        <div class="row"><div><div class="lab">How long to stay</div><div class="val">${esc(p.stay)}</div></div></div>
        <div class="row"><div><div class="lab">Flights from ${esc(home())}${p.via ? ' · ' + esc(p.via) : ''}</div><div class="val">${code(p) ? esc(code(p)) + ' · ' : ''}one way, per person</div></div><b class="price">${inr(fare)}</b></div></div>
        <div class="card exl"><div class="row hi"><div><div class="val"><b>🔒 Lock this fare for 3 days for ₹199</b></div><div class="small mut">If it goes up, you still pay ${inr(fare)}.</div></div></div>
        <div class="row"><button class="btn ghost" data-a="lock">Lock fare · ₹199</button></div></div>`,
      foot: `<button class="btn" data-a="book">Book flights to ${esc(p.n)}</button>`,
    });
    $('[data-a=book]', s).onclick = () => {
      K.closeSheet();
      if (!K.flows.flight) return K.say('Flight booking is not ready yet. Please try again in a moment.');
      K.flows.flight({ ...r, intent: 'flight', from: home(), to: p.c }, `Book a flight to ${p.n}`);
    };
    $('[data-a=lock]', s).onclick = () => lock(p, fare);
  }

  function lock(p, fare) {
    const till = K.today(); till.setDate(till.getDate() + 3);
    const s = K.sheet({
      title: 'Lock this fare?',
      body: `<p>Pay <b>₹199</b> now. Till <b>${K.fmtDate(till)}</b>, flights to ${esc(p.n)} stay at <b>${inr(fare)}</b> even if prices go up.</p><p class="small mut" style="margin-top:8px">The ₹199 is not refunded if you do not book.</p>`,
      foot: `<button class="btn ghost" data-a="no">Not now</button><button class="btn" data-a="yes">Pay ₹199</button>`,
    });
    $('[data-a=no]', s).onclick = K.closeSheet;
    $('[data-a=yes]', s).onclick = () => {
      K.closeSheet();
      K.addTask({ kind: 'order', icon: '🔒', title: `Fare locked: ${p.n}`, sub: `${inr(fare)} till ${K.fmtDate(till)}`, status: 'waiting', cat: 'Travel', payments: [{ label: '₹199 price lock', kind: 'paid', amount: 199 }] });
      K.toast(`Fare locked till ${K.fmtDate(till)}`);
      K.say(`Done. ${p.n} is locked at ${inr(fare)} till ${K.fmtDate(till)}. It is in your Tasks.`);
    };
  }

  const ORDERS = [
    { re: /medicine|pharma|tablet|meds/, key: 'meds', app: 'PharmEasy', cat: 'Health', icon: '💊', title: 'Medicine order', items: [['Monthly BP tablets × 1 strip', 184], ['Vitamin D3 × 1', 126]], eta: 'Tomorrow, 10 AM' },
    { re: /cab|uber|ola|taxi|ride|airport/, key: 'cab', app: 'Uber', cat: 'Cabs', icon: '🚕', title: 'Cab to the airport', items: [['Sedan · 38 km', 840]], eta: 'Driver in 6 min' },
    { re: /bill|electric|recharge|gas|water|broadband/, key: 'pay', app: 'PhonePe', cat: 'Bills & recharges', icon: '⚡', title: 'Electricity bill', items: [['Current bill', 1890]], eta: 'Paid instantly' },
    { re: /grocer|milk|vegetable|atta|rice|blinkit|zepto|instamart/, key: 'grocery', app: 'Blinkit', cat: 'Groceries', icon: '🛒', title: 'Grocery order', items: [['Milk 1 L × 2', 136], ['Atta 5 kg', 289], ['Vegetables pack', 180]], eta: '15 min' },
    { re: /./, key: 'food', app: 'Swiggy', cat: 'Food', icon: '🍲', title: 'Dinner order', items: [['Dal khichdi', 220], ['Phulka × 4', 96], ['Curd', 60]], eta: '35 min' },
  ];

  const BR = { swiggy: ['Sw', '#E5650E'], zomato: ['Zo', '#CB202D'], blinkit: ['Bl', '#0C831F'], zepto: ['Ze', '#5B1E9E'], instamart: ['In', '#E5650E'], bigbasket: ['bb', '#4E7A14'], uber: ['Ub', '#141414'], ola: ['Ola', '#2E2E2E'], rapido: ['Ra', '#6B5900'], pharmeasy: ['Ph', '#10847E'], '1mg': ['1mg', '#C2410C'], paytm: ['Pt', '#002E6E'], magicpin: ['Mp', '#B5179E'] };
  const badge = app => { const k = Object.keys(BR).find(k => app.toLowerCase().replace(/\s/g, '').includes(k)); return k ? { t: BR[k][0], c: BR[k][1] } : { t: app.slice(0, 2), c: '#141414' }; };
  K.flows.order = async (r, text) => {
    const KEY = { food: 'food', grocery: 'grocery', meds: 'meds', cab: 'cab', bill: 'pay' }[r?.kind];
    const base = (KEY && ORDERS.find(x => x.key === KEY)) || ORDERS.find(x => x.re.test(String(text).toLowerCase()));
    const want = Array.isArray(r?.items) ? r.items.filter(i => i?.name).slice(0, 8) : [];
    // shortcut: mock prices from the item name (stable per item), swap for the app's real catalogue later
    const BAND = { grocery: [20, 90], food: [160, 320], meds: [60, 240] }[base.key];
    const KNOWN = [[/kit ?kat|kurkure|lays|chips|bingo|parle|munch|5 ?star/, 20], [/maggi/, 15], [/dairy milk|chocolate/, 40], [/milk/, 34], [/bread/, 45], [/eggs?/, 84], [/curd|dahi/, 35], [/naan|kulcha|paratha/, 55], [/roti|phulka|chapati/, 18], [/rice|pulao/, 160], [/dal/, 190], [/lassi|chaas|coke|pepsi|thums/, 45]];
    const cost = n => { const k = KNOWN.find(([re]) => re.test(n.toLowerCase())); if (k) return k[1]; let h = 0; for (const c of n.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return BAND[0] + (h % ((BAND[1] - BAND[0]) / 5 + 1)) * 5; };
    const said = Object.keys(BR).find(k => String(text).toLowerCase().replace(/\s/g, '').includes(k));
    const cap = n => n.trim().replace(/^./, c => c.toUpperCase());
    const o = want.length && (BAND || want.every(i => +i.price)) ? { ...base, ...(said ? { app: cap(said === 'bigbasket' ? 'BigBasket' : said) } : {}), title: cap(want[0].name) + (want.length > 1 ? ` + ${want.length - 1} more` : ''),
      items: want.map(i => { const q = Math.max(1, Math.min(20, +i.qty || 1)), n = i.name.trim().replace(/^./, c => c.toUpperCase()); return [`${n}${q > 1 ? ' × ' + q : ''}`, (+i.price || cost(n)) * q]; }) } : base;
    const a0 = [].concat(K.P.apps?.[o.key] || [])[0], app = (said && o.app) || (typeof a0 === 'string' ? a0 : a0?.name) || o.app, total = o.items.reduce((s, i) => s + i[1], 0);
    K.say(r.say || `Here is your ${o.title.toLowerCase()} on ${app}.`);
    const card = el(`<div class="card">
      <div class="row"><div><div class="lab">${o.icon} ${esc(app)}</div><div class="val"><b>${esc(o.title)}</b></div></div><span class="tag">${esc(o.eta)}</span></div>
      ${o.items.map(([n, a]) => `<div class="row"><span>${esc(n)}</span><span>${inr(a)}</span></div>`).join('')}
      <div class="row hi"><b>Total</b><b class="price">${inr(total)}</b></div>
      <div class="row"><button class="btn">Confirm · Pay ${inr(total)}</button></div></div>`);
    const btn = $('.btn', card);
    btn.onclick = () => {
      btn.disabled = true; btn.textContent = 'Paid';
      K.addTask({ kind: 'order', icon: o.icon, brand: badge(app), title: o.title, sub: `${app} · ${inr(total)} · ${o.eta}`, status: 'ongoing', cat: o.cat, amount: total, payments: [{ label: `${app} order`, kind: 'paid', amount: total }] });
      K.say('Ordered. Track it in Tasks.');
    };
    K.slot(card);
  };
})();
