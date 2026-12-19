// Live build: mocked onboarding, then ElevenLabs voice (Scribe in, Flash out).
(()=>{const app=$('#app'),mic=$('#mic'),inp=$('#inp');let rec=null;

 // ---------- onboarding (all mocked): sign in, name, city, then connect apps one category at a time ----------
 const CATS=[
  ['pay','How do you usually pay?','I use this for bills, recharges and every order. I always ask before paying.',[['Google Pay','#4285F4','G'],['PhonePe','#5F259F','Pe'],['Paytm','#00BAF2','P'],['BHIM UPI','#F47920','B'],['Debit / credit card','#635BFF','💳']]],
  ['food','Where do you order food from?','Tell me "order dinner" and I will use these.',[['Swiggy','#FC8019','S'],['Zomato','#E23744','Z'],['magicpin','#E1306C','m']]],
  ['grocery','And groceries?','Milk, atta, sabzi, I will reorder from here.',[['Blinkit','#F8CB46','b'],['Swiggy Instamart','#FC8019','I'],['BigBasket','#84C225','bb'],['Zepto','#5A189A','Z']]],
  ['cab','Which cab apps do you use?','For the airport, station or anywhere in town.',[['Uber','#000000','U'],['Ola','#1C1C1C','O'],['Rapido','#F9C933','R']]],
  ['meds','Medicines?','For refills of your regular medicines.',[['Tata 1mg','#FF6F61','1'],['PharmEasy','#10847E','P'],['Apollo 24|7','#0A6EB4','A']]]];
 const TOTAL=3+CATS.length;let P={name:'',city:'LKO',login:'',apps:{}};
 const screen=(n,html,bind)=>{let g=$('.gate');if(!g){g=document.createElement('div');g.className='gate';app.appendChild(g)}
  g.innerHTML=(n?`<div class="prog" aria-label="Step ${n} of ${TOTAL}"><i style="width:${n/TOTAL*100}%"></i></div><button class="link back" aria-label="Back">‹ Back</button>`:'')+html;g.scrollTop=0;
  const bk=g.querySelector('.back');if(bk)bk.onclick=()=>steps[n-1]();bind(g)};
 const steps=[welcome,nameStep,cityStep,...CATS.map((c,i)=>()=>catStep(i)),finish];
 function welcome(){screen(0,`<span class="kbig" role="img" aria-label="Kaju"></span><h1>Namaste! I'm Kaju.</h1><p>Tell me what you need, by voice or text. I book flights, order food and groceries, call cabs and pay bills for you.</p>
  <div class="col" style="margin-top:auto"><button class="sso g"><span class="gl">G</span>Continue with Google</button><button class="sso" data-m="phone">📱 Continue with mobile number</button><button class="sso" data-m="email">✉️ Continue with email</button><p class="hint" style="text-align:center">Demo: nothing is really signed in.</p></div>`,g=>{
  g.querySelector('.g').onclick=google;g.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>otp(b.dataset.m))})}
 function google(){screen(0,`<div class="gsheet"><div class="gl big">G</div><h2>Choose an account</h2><p>to continue to Kaju</p>
  <button class="acct" data-n="Rakesh Sharma" data-e="rakesh.sharma@gmail.com"><span class="av">R</span><div><b>Rakesh Sharma</b><small>rakesh.sharma@gmail.com</small></div></button>
  <button class="acct" data-n="" data-e=""><span class="av">+</span><div><b>Use another account</b></div></button></div><button class="link" data-x>‹ Back</button>`,g=>{
  g.querySelector('[data-x]').onclick=welcome;
  g.querySelectorAll('.acct').forEach(b=>b.onclick=()=>{if(!b.dataset.e)return otp('email');
   screen(0,`<div class="gsheet"><div class="gl big">G</div><h2>Kaju wants to access your Google Account</h2><p>${esc(b.dataset.e)}</p><ul class="perm"><li>See your name and profile picture</li><li>See your email address</li></ul><p class="hint">Demo only. No real Google sign-in happens.</p></div><div class="row2"><button class="btn2" data-no>Cancel</button><button class="cta" data-ok>Allow</button></div>`,g2=>{
    g2.querySelector('[data-no]').onclick=welcome;g2.querySelector('[data-ok]').onclick=()=>{P.name=b.dataset.n;P.login=b.dataset.e;log('signin','google');nameStep()}})})})}
 function otp(m){const ph=m==='phone';screen(0,`<h1>${ph?'Your mobile number':'Your email'}</h1><p>I'll send a one-time code.</p><input id="who" ${ph?'inputmode="tel" autocomplete="tel" value="+91 98390 12345"':'type="email" autocomplete="email" value="rakesh.sharma@gmail.com"'} aria-label="${ph?'Mobile number':'Email'}"><button class="cta">Send code</button><button class="link" data-x>‹ Back</button>`,g=>{
  g.querySelector('[data-x]').onclick=welcome;g.querySelector('.cta').onclick=()=>{const v=g.querySelector('#who').value.trim();if(!v)return;
   screen(0,`<h1>Enter the code</h1><p>Sent to ${esc(v)}.${ph?' I read it from your SMS.':''}</p><input class="otp" inputmode="numeric" value="4 8 2 1" aria-label="Code"><p class="hint" data-sent hidden>New code sent.</p><button class="cta">Verify</button><button class="link" data-x>${ph?'Change number':'Change email'}</button><button class="link" data-re></button>`,g2=>{g2.querySelector('[data-x]').onclick=()=>otp(m);
    const re=g2.querySelector('[data-re]');let t,iv;const tick=()=>{if(!re.isConnected)return clearInterval(iv);re.disabled=t>0;re.textContent=t>0?`Send code again (${t}s)`:'Send code again';t--};
    const start=()=>{clearInterval(iv);t=30;tick();iv=setInterval(tick,1000)};start();re.onclick=()=>{g2.querySelector('[data-sent]').hidden=false;start()};g2.querySelector('.cta').onclick=()=>{P.login=v;if(ph)P.phone=v;log('signin',m);nameStep()}})}})}
 function nameStep(){screen(1,`<h1>What should I call you?</h1><p>Just your first name is fine.</p><input id="nm" autocomplete="given-name" aria-label="Your name" placeholder="Your name"><p class="err" hidden>Please type your name.</p><button class="cta">Continue</button>`,g=>{
  const i=g.querySelector('#nm'),er=g.querySelector('.err');i.value=P.name;i.onfocus=()=>i.select();const go=()=>{const v=i.value.trim().replace(/\s+/g,' ').slice(0,40);if(!v){er.hidden=false;i.focus();return}P.name=v;cityStep()};
  g.querySelector('.cta').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};i.focus()})}
 function cityStep(){const first=P.name.split(' ')[0];const dom=CITIES.filter(c=>!c[5]);
  screen(2,`<h1>Nice to meet you, <span id="fn"></span>! Which city do you live in?</h1><p>Flights start from here, and orders come to your home.</p><div class="cities"></div><input id="cq" placeholder="Search another city" aria-label="Search city"><div class="opts" id="cr"></div>`,g=>{
   g.querySelector('#fn').textContent=first;const pick=c=>{P.city=c;steps[3]()};
   const grid=g.querySelector('.cities');['LKO','DEL','BOM','BLR','HYD','MAA','CCU','PNQ'].forEach(c=>{const b=document.createElement('button');b.className='city2'+(P.city===c?' sel':'');b.innerHTML=`<b>${cname(c)}</b>`;b.onclick=()=>pick(c);grid.appendChild(b)});
   const q=g.querySelector('#cq'),r=g.querySelector('#cr');q.oninput=()=>{const t=q.value.toLowerCase().trim();r.innerHTML='';if(t.length<2)return;
    dom.filter(c=>c[1].toLowerCase().includes(t)||c[3].some(a=>a.includes(t))).slice(0,6).forEach(c=>{const b=document.createElement('button');b.className='opt';b.textContent=c[1];b.onclick=()=>pick(c[0]);r.appendChild(b)})}})}
 function catStep(i){const [k,q,sub,list]=CATS[i];const on=new Set(P.apps[k]||[]);
  screen(3+i,`<h1>${q}</h1><p>${sub}</p><div class="apps">${list.map(([n,col,l])=>`<button class="app${on.has(n)?' on':''}" data-n="${n}"><span class="logo" style="background:${col}">${l}</span><div><b>${n}</b></div><span class="tg">${on.has(n)?'Connected ✓':'Connect'}</span></button>`).join('')}</div><button class="cta">${on.size?'Continue':'Skip for now'}</button>`,g=>{
   const cta=g.querySelector('.cta');
   g.querySelectorAll('.app').forEach(b=>b.onclick=()=>{const n=b.dataset.n,tg=b.querySelector('.tg');
    if(on.has(n)){on.delete(n);b.classList.remove('on');tg.textContent='Connect';cta.textContent=on.size?'Continue':'Skip for now';return}
    const go=()=>{b.disabled=true;tg.textContent='Connecting…';setTimeout(()=>{on.add(n);b.disabled=false;b.classList.add('on');tg.textContent='Connected ✓';cta.textContent='Continue';log('connect',n)},700)};
    if(k!=='pay')return go();
    const s=sheet(`Connect ${n}?`,bd=>{bd.innerHTML=`<p>Kaju will always show you the amount and ask before every payment. It can never pay without your ${n} PIN or approval.</p>`},`<div class="row2"><button class="btn2" data-no>Not now</button><button class="cta" data-ok>Connect ${n}</button></div>`);
    s.querySelector('[data-no]').onclick=closeSheet;s.querySelector('[data-ok]').onclick=()=>{closeSheet();go()}});
   cta.onclick=()=>{P.apps[k]=list.map(x=>x[0]).filter(n=>on.has(n));EDIT==='one'?saveEdit():steps[4+i]()}})}
 function finish(){const first=P.name.split(' ')[0],rows=CATS.map(([k,,,])=>[k,P.apps[k]||[]]);const lab={pay:'Pay',food:'Food',grocery:'Groceries',cab:'Cabs',meds:'Medicines'};
  screen(TOTAL,`<span class="kbig"></span><h1>All set, <span id="fn"></span>!</h1><p>Flights and trains are built in. Here is what I can use for you:</p><div class="pbox">${rows.map(([k,a])=>`<div class="pr"><span>${lab[k]}</span><span>${a.length?esc(a.join(', ')):'<i>Not connected</i>'}</span></div>`).join('')}</div><p class="hint">You can change these any time from the ⋯ menu.</p><button class="cta">Start talking to Kaju</button>`,g=>{
   g.querySelector('#fn').textContent=first;g.querySelector('.cta').onclick=()=>{if(EDIT)return saveEdit();try{localStorage.setItem('kaju-live-profile',JSON.stringify(P))}catch(e){}apply(P);g.remove();startApp()}})}
 let EDIT=null;
 function saveEdit(){try{localStorage.setItem('kaju-live-profile',JSON.stringify(P))}catch(e){}apply(P);$('.gate')?.remove();EDIT=null;const pa=P.apps.pay?.[0];if(pa)document.querySelectorAll('[data-conn]').forEach(b=>{b.removeAttribute('data-conn');b.textContent=`Confirm · Pay with ${pa}`});const n=Object.values(P.apps).flat();kajuSays(n.length?`Done. Connected: ${n.join(', ')}.`:'Okay, nothing connected for now.')}
 function editApps(k){P=JSON.parse(JSON.stringify(window.KAJU_PROFILE));P.apps=P.apps||{};closeSheet();const i=k?CATS.findIndex(c=>c[0]===k):0;EDIT=k?'one':'all';catStep(i<0?0:i)}
 window.kajuConnect=editApps;
 function apply(p){window.KAJU_PROFILE=p;HOME=p.city||'LKO';PEOPLE0.splice(1);PEOPLE0[0].n=p.name} // only the signed-in person; others are added in the booking
 if(window.KAJU_PROFILE){apply(window.KAJU_PROFILE);startApp()}else welcome();
 const tm=testerMenu;testerMenu=()=>{tm();const r=$('#rst');if(!r)return;const b=document.createElement('button');b.className='btn2';b.style.marginTop='8px';b.textContent='Sign out and redo setup';
  b.onclick=()=>{try{localStorage.removeItem('kaju-live-profile')}catch(e){}closeSheet();$('#chat').innerHTML='';window.KAJU_PROFILE=null;P={name:'',city:'LKO',login:'',apps:{}};welcome()};r.after(b);const a=document.createElement('button');a.className='btn2';a.style.marginTop='8px';a.textContent='My apps (connect or remove)';a.onclick=()=>editApps();r.after(a)};

 // ---------- voice (Yogin's 19 Dec flow): "Talk to Kaju" opens a full-screen voice chat; Kaju speaks (ElevenLabs Flash),
 // then listens hands-free and sends when you stop talking (Scribe). The same chat log is used, so the voice chat stays in the main chat.
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return;
 const L=(e,g,h)=>({hinglish:g,hi:h}[LANG()]||e),form=$('#form'),chatEl=$('#chat');
 const ICON={mic:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  wave:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/></svg>',
  kb:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M9 16h6"/></svg>',
  x:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
 const ST={listening:()=>L('Kaju is listening','Kaju sun raha hai','काजू सुन रहा है'),thinking:()=>L('Kaju is thinking','Kaju soch raha hai','काजू सोच रहा है'),
  speaking:()=>L('Kaju is speaking','Kaju bol raha hai','काजू बोल रहा है'),idle:()=>L('Tap the mic to talk','Bolne ke liye mic dabaiye','बोलने के लिए माइक दबाइए')};
 let opened=false,blocked=false,vm=false,vstate='',pend=0,gen=0,vstream=null,actx=null,t0=0,q=Promise.resolve();const player=new Audio();
 const vhead=document.createElement('div');vhead.className='vhead';vhead.innerHTML='<b class="wm">kaju.</b><span class="vk" role="img" aria-label="Kaju"></span>';chatEl.before(vhead);
 const vbar=document.createElement('div');vbar.className='vbar';
 vbar.innerHTML=`<div class="vside"><button class="vb vkb" aria-label="Type instead">${ICON.kb}</button><span>${L("Type","Likhein","लिखें")}</span></div><div class="vmid"><button class="vmic" aria-label="Talk">${ICON.mic}</button><span class="vst" aria-live="polite"></span></div><div class="vside vxs"><button class="vb vx" aria-label="End voice chat">${ICON.x}</button><span>${L("End","Band karein","बंद करें")}</span></div>`;
 form.after(vbar);const vmic=vbar.querySelector('.vmic'),vst=vbar.querySelector('.vst');
 const setV=s=>{vstate=s;app.dataset.v=s;vst.textContent=ST[s]()};
 const stopAudio=()=>{gen++;player.pause()};
 const play=(t,g)=>new Promise(async res=>{if(!vm||g!==gen)return res();
  try{const r=await fetch('/api/tts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:t.replace(/[^\p{L}\p{M}\p{N}\p{P}\s₹]/gu,''),lang:LANG()})});
   if(!r.ok)throw new Error(r.status);const u=URL.createObjectURL(await r.blob());if(!vm||g!==gen)return res();
   player.onended=player.onerror=player.onpause=()=>res();player.src=u;setV('speaking');await player.play()}catch(e){log('tts_fail',String(e));res()}});
 const next=()=>{if(!pend&&vm&&!rec&&!thinking&&!blocked)listen()};
 const speak=t=>{if(!vm||!t)return;if(rec){rec._cancel=true;rec.stop()}pend++;const g=gen;q=q.then(()=>play(t,g)).then(()=>{pend=Math.max(0,pend-1);if(!pend&&vm&&vstate==='speaking')setV('idle');setTimeout(next,300)})};
 const k0=kaju;kaju=(t,d)=>k0(t,d).then(e=>{speak(t);return e});
 async function stt(b){const r=await fetch('/api/stt?lang='+LANG(),{method:'POST',headers:{'content-type':b.type},body:b});return (await r.json()).text}
 async function listen(){if(rec||!vm||thinking)return;stopAudio();pend=0;
  try{vstream=vstream||await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){log('mic_error',e.name);blocked=true;setV('idle');kaju(L('The microphone is blocked. Please allow it in the browser, or tap the keyboard to type.','Mic band hai. Browser mein allow kijiye, ya keyboard dabakar type kijiye.','माइक बंद है। ब्राउज़र में अनुमति दीजिए, या कीबोर्ड दबाकर लिखिए।'));return}
  if(!vm)return;const chunks=[],r0=rec=new MediaRecorder(vstream);r0.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  const an=actx.createAnalyser();an.fftSize=512;const src=actx.createMediaStreamSource(vstream);src.connect(an);const buf=new Uint8Array(512);
  let heard=0,quiet=0,last=performance.now();const start=last;setV('listening');
  // shortcut: fixed loudness threshold for end-of-speech; a real VAD (or Scribe realtime) if noisy rooms cut people off
  const tick=now=>{if(rec!==r0)return;an.getByteTimeDomainData(buf);let s=0;for(const v of buf){const x=(v-128)/128;s+=x*x}const rms=Math.sqrt(s/512),dt=now-last;last=now;
   vmic.style.setProperty('--lv',Math.min(1,rms*10).toFixed(2));if(rms>.035){heard+=dt;quiet=0}else quiet+=dt;
   if((heard>250&&quiet>1300)||now-start>25000||(!heard&&now-start>10000)){r0.stop();return}requestAnimationFrame(tick)};requestAnimationFrame(tick);
  r0.onstop=async()=>{src.disconnect();vmic.style.removeProperty('--lv');if(rec===r0)rec=null;if(!vm||r0._cancel)return;
   if(heard<250){setV('idle');return}setV('thinking');
   try{const t=await stt(new Blob(chunks,{type:chunks[0]?.type||'audio/webm'}));if(!vm)return;
    if(!t){kaju(L("Sorry, I didn't catch that. Please say it again.",'Sorry, samajh nahi aaya. Ek baar phir boliye.','माफ़ कीजिए, समझ नहीं आया। एक बार फिर बोलिए।'));return}
    log('voice',t);app.classList.remove('vfresh');await send(t);setTimeout(next,400)}
   catch(e){log('stt_fail',String(e));if(vm){setV('idle');kaju(L('Voice is not working right now. Please tap the keyboard and type.','Voice abhi kaam nahi kar raha. Keyboard dabakar type kijiye.','आवाज़ अभी काम नहीं कर रही। कीबोर्ड दबाकर लिखिए।'))}}};
  r0.start()}
 function openVoice(){if(vm)return;vm=true;blocked=false;t0=Date.now();
  player.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';player.play().catch(()=>{}); // unlocks audio on iOS inside the tap
  actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume();
  app.classList.add('vmode');if(!opened)app.classList.add('vfresh');const d=document.createElement('div');d.className='vdiv';
  d.textContent=`${L('Voice chat','Voice chat','वॉइस चैट')} · ${new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}`;chatEl.appendChild(d);
  setV('thinking');log('voice_open');kajuSays(opened?L("I'm listening.",'Boliye, sun raha hoon.','बोलिए, सुन रहा हूँ।'):L('Hi! What do you need?','Hi! Bataiye, kya chahiye?','नमस्ते! बताइए, क्या चाहिए?'));opened=true}
 function closeVoice(typing){if(!vm)return;vm=false;stopAudio();if(rec){rec._cancel=true;rec.stop()}vstream?.getTracks().forEach(t=>t.stop());vstream=null;
  app.classList.remove('vmode','vfresh');delete app.dataset.v;const m=Math.max(1,Math.round((Date.now()-t0)/60000)),d=document.createElement('div');d.className='vdiv';
  d.textContent=`${L('Voice chat ended','Voice chat khatam','वॉइस चैट खत्म')} · ${m} min`;chatEl.appendChild(d);chatEl.scrollTop=chatEl.scrollHeight;log('voice_close',m);if(typing)inp.focus()}
 vmic.onclick=()=>{blocked=false;if(vstate==='listening'&&rec){rec.stop();return}if(vstate==='speaking'){stopAudio();pend=0;listen();return}if(vstate==='idle')listen()};
 vbar.querySelector('.vx').onclick=()=>closeVoice();vbar.querySelector('.vkb').onclick=()=>closeVoice(true);
 window.kajuVoice={open:openVoice,close:closeVoice};

 // composer: "Talk to Kaju" when the box is empty, Send once you type; the small mic is speak-to-type (fills the box, you check, then send)
 const talkB=document.createElement('button');talkB.type='button';talkB.className='talk';talkB.setAttribute('aria-label','Talk to Kaju');talkB.innerHTML=ICON.wave;talkB.onclick=openVoice;form.appendChild(talkB);
 const typed=()=>form.classList.toggle('typed',!!inp.value.trim());inp.addEventListener('input',typed);form.addEventListener('submit',()=>setTimeout(typed));typed();
 mic.innerHTML=ICON.mic;mic.setAttribute('aria-label','Speak to type');mic.hidden=false;
 mic.onclick=async()=>{if(rec){rec.stop();return}let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){log('mic_error',e.name);kaju('The microphone is blocked. Please allow it in the browser, or type instead.');return}
  const chunks=[],r0=rec=new MediaRecorder(stream);r0.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  mic.classList.add('on');inp.placeholder=L('Listening… tap the mic when done','Sun raha hoon… ho jaye to mic dabaiye','सुन रहा हूँ… हो जाए तो माइक दबाइए');
  r0.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());mic.classList.remove('on');rec=null;inp.placeholder='…';
   try{const t=await stt(new Blob(chunks,{type:chunks[0]?.type||'audio/webm'}));inp.placeholder='Type or say anything';
    if(t){log('dictate',t);inp.value=t;typed();inp.focus()}else kaju("Sorry, I didn't catch that. Please say it again.")}
   catch(e){inp.placeholder='Type or say anything';log('stt_fail',String(e));kaju('Voice is not working right now. Please type.')}};
  r0.start()};
})();
