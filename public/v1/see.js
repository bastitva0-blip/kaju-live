// Attachments: Kaju reads a photo (bill, ticket, prescription) and offers the next step.
(() => {
  const { el, esc } = K;
  const shrink = f => new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(f);
    img.onload = () => { const s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .82)); };
    img.onerror = rej; img.src = u;
  });
  K.see = async file => {
    if (!file.type.startsWith('image/')) {
      K.me('📎 ' + file.name);
      return K.say('I can read photos for now. For a PDF, take a screenshot of the page and send it, and I\'ll read it for you.');
    }
    let url; try { url = await shrink(file); } catch { return K.say('I could not open that photo. Please try another one.'); }
    const msg = document.querySelector('#msg'), note = msg.value.trim(); msg.value = '';
    const b = el(`<div class="b u b-img"><img alt="Your photo" src="${url}">${note ? `<span>${esc(note)}</span>` : ''}</div>`);
    document.querySelector('#chat').append(b); K.scroll();
    const t = K.typing();
    let j;
    let busy = false;
    try { const r = await fetch('/api/see', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: url, text: note, lang: K.lang() }) }); const x = await r.json(); j = x.json; busy = r.status === 502 && x.error === 'upstream'; } catch { busy = true; }
    t.remove();
    if (!j) return K.say(busy ? 'I can\'t read photos right this minute. Please try again in a little while, or tell me what it says.' : 'Sorry, I could not read that photo. Is it clear and well lit? Please try again.');
    K.say(j.say || 'Here is what I see.');
    K.history.push({ role: 'user', content: `[Sent a photo: ${j.kind}${j.title ? ', ' + j.title : ''}]` }, { role: 'assistant', content: JSON.stringify({ intent: 'chat', say: j.say }) });
    const label = j.label || 'Save it in Tasks';
    const run = {
      pay_bill: () => K.flows.order({ intent: 'order', kind: 'bill', items: [{ name: j.title || 'Bill', qty: 1, price: +j.amount || 0 }] }, label),
      order_meds: () => K.flows.order({ intent: 'order', kind: 'meds', items: j.items || [] }, label),
      save_task: () => { K.addTask({ kind: 'chat', icon: '📄', title: j.title || 'From a photo', sub: 'Saved from a photo', status: 'ongoing', files: [{ name: file.name, sub: j.kind }] }); K.say('Saved in your Tasks. You can find it there anytime.'); },
    }[j.action];
    if (j.action === 'pay_bill' && !+j.amount) return K.chipsRow(['Save it in Tasks'], () => run && K.addTask({ kind: 'bill', icon: '🧾', title: j.title || 'Bill', sub: 'Amount not clear', status: 'needs', files: [{ name: file.name, sub: 'bill' }] }) && K.say('Saved. Tell me the amount and I will pay it.'));
    if (run) K.chipsRow([label, 'Not now'], p => p === 'Not now' ? K.say('Okay. It is here whenever you need it.') : run());
  };
})();
