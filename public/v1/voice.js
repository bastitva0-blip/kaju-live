// Voice mode: full-screen overlay over the same chat; hands-free listen → STT → K.send → TTS → listen (ported from src/live.js).
(() => {
  const { $, el, esc } = K;
  const app = $('#app'), chatEl = () => $('#chat');
  const ICON = {
    kb: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M9 16h6"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };
  const ST = { listening: 'Kaju is listening…', thinking: 'Kaju is thinking…', speaking: 'Kaju is speaking…', idle: 'Tap the mic to talk', muted: 'Mic is off' };
  const DEF = [['Book a flight', () => K.send('I want to book a flight')], ['Suggest a holiday', () => K.send('Suggest a holiday')], ['My tasks', () => { close(); K.go('tasks'); }]];

  const ov = el(`<div class="vo" role="dialog" aria-modal="true" aria-label="Voice chat with Kaju" hidden>
    <div class="vtop"><button class="vface" aria-label="Kaju. Tap to interrupt"><span class="vring"></span><img src="kaju.png" alt=""></button>
    <p class="vst" aria-live="polite"></p></div>
    <div class="vbot"><div class="verr" hidden><p>Allow the microphone to talk to Kaju</p><button class="btn ghost">Retry</button></div>
    <div class="vlines" aria-hidden="true"></div>
    <div class="vchips chips"></div>
    <div class="vbar"><button class="vb vkb" aria-label="Type instead">${ICON.kb}</button><button class="vb vmic" aria-label="Turn mic off">${ICON.mic}</button><button class="vb vx" aria-label="End voice chat">${ICON.x}</button></div></div></div>`);
  app.append(ov);
  const vst = $('.vst', ov), verr = $('.verr', ov), vmic = $('.vmic', ov), face = $('.vface', ov);

  let vm = false, muted = false, blocked = false, manual = false, busy = false, greeted = false, state = '';
  let rec = null, stream = null, actx = null, pend = 0, gen = 0, q = Promise.resolve(), saying = '';
  // Live recognition (Chrome, Android, Safari): words appear as you speak and send the moment you stop, mic stays open while Kaju talks.
  let SR = window.SpeechRecognition || window.webkitSpeechRecognition, sr = null, srOn = false, waiting = null;
  const words = x => x.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean);
  const isEcho = x => { if (!saying) return false; const w = words(x); return w.length > 0 && w.filter(v => saying.includes(v)).length / w.length > .7; };
  function srStart() {
    if (srOn && !busy && state !== 'speaking') setV('listening');
    if (!SR || srOn || !vm || muted || blocked) return;
    sr = new SR(); sr.lang = K.lang() === 'hi' ? 'hi-IN' : 'en-IN'; sr.interimResults = true; sr.continuous = true; srOn = true;
    sr.onresult = e => {
      let fin = '', mid = '';
      for (let i = e.resultIndex; i < e.results.length; i++) (e.results[i].isFinal ? (fin += e.results[i][0].transcript) : (mid += e.results[i][0].transcript));
      const live = (fin || mid).trim();
      if (!live || isEcho(live)) return;
      if (state === 'speaking' && words(live).length >= 2) stopAudio(); // barge-in
      if (!busy) { setV('listening'); vst.textContent = '“' + live + '”'; }
      if (fin.trim()) submit(fin.trim());
    };
    sr.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { blocked = true; verr.hidden = false; setV('idle'); } else if (e.error === 'network') { SR = null; next(); } };
    sr.onend = () => { srOn = false; if (vm && !muted && !blocked) setTimeout(srStart, 150); };
    try { sr.start(); } catch { srOn = false; }
    if (state !== 'speaking' && !busy) setV('listening');
  }
  const srStop = () => { srOn = false; if (sr) { sr.onend = null; try { sr.abort(); } catch {} sr = null; } };
  async function submit(t) {
    if (busy) { waiting = t; return; }
    stopAudio(); busy = true; setV('thinking');
    try { await K.send(t); } finally { busy = false; if (vm && state === 'thinking') setV('listening'); }
    if (waiting) { const w = waiting; waiting = null; submit(w); }
  }
  const player = new Audio();
  const setV = s => { state = s; ov.dataset.v = s; vst.textContent = muted && s === 'idle' ? ST.muted : ST[s]; };
  const stopAudio = () => { gen++; player.pause(); pend = 0; };
  const cancelRec = () => { if (rec) { rec._cancel = true; rec.stop(); } };
  const next = () => { if (vm && !pend && !rec && !busy && !blocked && !muted && !manual) listen(); };

  const play = (t, g) => new Promise(async res => {
    if (!vm || g !== gen) return res();
    try {
      saying = t.toLowerCase();
      player.onended = player.onpause = () => { const was = saying; setTimeout(() => { if (saying === was) saying = ''; }, 1500); res(); };
      player.onerror = () => { saying = ''; manual = !SR; res(); };
      player.src = '/api/tts?lang=' + (K.lang() === 'hi' ? 'hi' : 'en') + '&text=' + encodeURIComponent(t); setV('speaking'); await player.play();
    } catch { manual = true; res(); }
  });
  const speak = t => {
    t = String(t).replace(/<[^>]*>/g, ' ').replace(/[^\p{L}\p{M}\p{N}\p{P}\s₹]/gu, '').trim();
    if (!vm || !t) return;
    if (!SR) cancelRec(); pend++;
    const g = gen;
    q = q.then(() => play(t, g)).then(() => { pend = Math.max(0, pend - 1); if (!pend && vm && state === 'speaking') setV('idle'); if (!pend && manual && vm) setV('idle'); setTimeout(next, 300); });
  };
  const prevSay = K.onSay;
  K.onSay = (text, o) => { prevSay?.(text, o); if (vm) speak(text); };

  async function stt(b) {
    const r = await fetch('/api/stt?lang=' + (K.lang() === 'hi' ? 'hi' : 'en'), { method: 'POST', headers: { 'content-type': b.type }, body: b });
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).text;
  }

  async function listen() {
    if (SR) return srStart();
    if (rec || !vm || busy) return;
    stopAudio(); verr.hidden = true;
    try { stream = stream || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { blocked = true; verr.hidden = false; setV('idle'); return; }
    if (!vm) return;
    const chunks = [], r0 = rec = new MediaRecorder(stream);
    r0.ondataavailable = e => e.data.size && chunks.push(e.data);
    const an = actx.createAnalyser(); an.fftSize = 512;
    const src = actx.createMediaStreamSource(stream); src.connect(an);
    const buf = new Uint8Array(512);
    let heard = 0, quiet = 0, last = performance.now();
    const start = last;
    setV('listening');
    // shortcut: fixed loudness threshold for end-of-speech; a real VAD if noisy rooms cut people off
    const tick = now => {
      if (rec !== r0) return;
      an.getByteTimeDomainData(buf);
      let s = 0; for (const v of buf) { const x = (v - 128) / 128; s += x * x; }
      const rms = Math.sqrt(s / 512), dt = now - last; last = now;
      ov.style.setProperty('--lv', Math.min(1, rms * 10).toFixed(2));
      if (rms > .035) { heard += dt; quiet = 0; } else quiet += dt;
      if ((heard > 250 && quiet > 1300) || now - start > 25000 || (!heard && now - start > 10000)) { r0.stop(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    r0.onstop = async () => {
      src.disconnect(); ov.style.setProperty('--lv', 0);
      if (rec === r0) rec = null;
      if (!vm || r0._cancel) return;
      if (heard < 250) return setV('idle');
      setV('thinking'); busy = true;
      try {
        const t = await stt(new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' }));
        if (!vm) return;
        if (!t?.trim()) { busy = false; return K.say("Sorry, I didn't catch that. Please say it again."); }
        await K.send(t);
      } catch {
        manual = true;
        if (vm) { setV('idle'); K.say('Voice is not working right now. Please tap the keyboard and type.', { speak: false }); }
      } finally { busy = false; if (vm && state === 'thinking') setV('idle'); setTimeout(next, 400); }
    };
    r0.start();
  }

  function chips() {
    const box = $('.vchips', ov), slots = chatEl().querySelectorAll(':scope > .slot');
    const src = [...(slots[slots.length - 1]?.querySelectorAll('.chip, .btn, button') || [])]
      .filter(b => !b.disabled && b.textContent.trim() && b.textContent.trim().length <= 28 && !/pay|confirm|₹|lock/i.test(b.textContent)).slice(0, 4);
    const list = src.length ? src.map(b => [b.textContent.trim(), () => b.click()]) : DEF;
    box.replaceChildren(...list.map(([label, fn]) => {
      const b = el(`<button class="chip">${esc(label)}</button>`);
      b.onclick = () => { stopAudio(); cancelRec(); manual = false; fn(); setTimeout(next, 600); };
      return b;
    }));
    $('.vlines', ov).replaceChildren(...[...chatEl().querySelectorAll('.b')].slice(-3).map(b => el(`<p class="${b.classList.contains('u') ? 'u' : 'k'}">${esc(b.textContent)}</p>`)));
  }
  let raf = 0;
  new MutationObserver(() => { if (vm && !raf) raf = requestAnimationFrame(() => { raf = 0; chips(); }); }).observe($('#views'), { childList: true, subtree: true });

  function open() {
    if (vm) return;
    if (!SR && (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)) return K.toast('Voice does not work in this browser. Please type.');
    vm = true; blocked = false; manual = false; muted = false;
    player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; player.play().catch(() => {}); // unlocks audio on iOS inside the tap
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch {}
    ov.hidden = false; document.body.classList.add('voice'); K.ctx.fit?.(); verr.hidden = true; micIcon(); chips(); setV('thinking');
    if (greeted) listen(); else { greeted = true; K.say({ hi: 'नमस्ते! बताइए, क्या करना है?', hinglish: 'Namaste! Bataiye, kya karna hai?' }[K.lang()] || 'Hi! What do you need?'); }
    if (SR) srStart();
  }
  function close(typing) {
    if (!vm) return;
    vm = false; stopAudio(); cancelRec(); srStop();
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    ov.hidden = true; document.body.classList.remove('voice'); K.ctx.fit?.(); K.scroll();
    if (typing) $('#msg').focus();
  }
  const micIcon = () => { vmic.innerHTML = muted ? ICON.off : ICON.mic; vmic.setAttribute('aria-label', muted ? 'Turn mic on' : 'Turn mic off'); vmic.classList.toggle('off', muted); };

  vmic.onclick = () => { muted = !muted; micIcon(); if (muted) { cancelRec(); srStop(); setV('idle'); } else { blocked = false; manual = false; listen(); } };
  face.onclick = () => { if (state === 'speaking') { stopAudio(); manual = false; listen(); } else if (state === 'idle' && !muted) { blocked = false; manual = false; listen(); } };
  $('button', verr).onclick = () => { blocked = false; listen(); };
  $('.vx', ov).onclick = () => close();
  $('.vkb', ov).onclick = () => close(true);
  $('#talk').onclick = open;
  K.voice = { open, close };
})();
