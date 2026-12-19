// A · Chat. One question at a time, every answer is a tap, every step can be changed.
const STAT=$('#kst');
const status=(i,t)=>{STAT.textContent=(i?`Step ${i} of 5 · `:'')+t};
const scrollEnd=()=>{chat.scrollTop=chat.scrollHeight};
function mid(el){el.classList.add('mid');chat.appendChild(el);setTimeout(()=>chat.scrollTo({top:Math.max(0,el.offsetTop-90),behavior:'smooth'}),30);return el}
function card(){const e=document.createElement('div');e.className='card';return mid(e)}
async function say(t,d=450){const e=await kaju(t,d);e.classList.add('mid');scrollEnd();return e}
function ask(list){return new Promise(res=>{const w=document.createElement('div');w.className='opts mid';
 list.forEach(([l,v,sec])=>{const b=document.createElement('button');b.className='opt'+(sec?' sec':'');b.textContent=l;b.onclick=()=>{w.remove();log('tap',l);msg('u',l).classList.add('mid');res(v)};w.appendChild(b)});chat.appendChild(w);scrollEnd()})}
function done(el,text,redo){el.className='sum mid';el.innerHTML=`<span>✓ ${text}</span>${redo?'<button class="link">Change</button>':''}`;
 if(redo)el.querySelector('button').onclick=()=>{log('change',text);let n=el.nextSibling;while(n){const x=n.nextSibling;if(n.classList&&n.classList.contains('mid'))n.remove();n=x}el.remove();redo()}}
const names=list=>{const f=list.map(p=>p.n.split(' ')[0]);return f.length>1?f.slice(0,-1).join(', ')+' and '+f.at(-1):f[0]||''};

function startApp(){chat.innerHTML='';fresh();closeSheet();M=null;PEOPLE=PEOPLE0.map(p=>({...p}));status(0,'Here to help');$('#try').hidden=false;
 kaju('Namaste Rakesh! Where would you like to fly?',300).then(()=>{
  const w=document.createElement('div');w.className='opts';w.innerHTML='<span class="hint" style="align-self:center">Recent:</span>'+RECENT.map(([n,c])=>`<button class="chip" data-c="${c}">${n}</button>`).join('');chat.appendChild(w);
  w.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{S.to=b.dataset.c;log('recent',S.to);renderCard();if(!S.going)calendar('going')});
  renderCard()})}

async function doSearch(){chat.querySelectorAll('.mid').forEach(e=>e.remove());S.searched=true;renderCard();$('#try').hidden=true;newTrip();status(2,'Finding flights');
 const l=M.legs[0];await routeLoader(chat,l.from,l.to,['Asking IndiGo, Air India, Akasa and SpiceJet',`Comparing ${30+hash(l.from+l.to)%30} flights`,'Choosing the best 3 for you'],550,'mid');
 pickFlight(0)}

async function pickFlight(li){const leg=M.legs[li],data=M.fl[li]||(M.fl[li]=genFlights(leg.from,leg.to,leg.date));status(2,'Choose a flight');
 await say(li?`Now your flight back on ${fmt(leg.date)}.`:`Here are the 3 best flights. Prices are ${pax()>1?'for all '+pax()+' of you':'final'}, with taxes.`);
 const el=card();let sel=M.sel[li]||null,when=S.when||'',all=!!when;
 const draw=()=>{const list=(all?data.all.filter(f=>!when||part(f.dep)[1]===when):data.top).filter(f=>!S.nonstop||!f.stop);
  let h=`<div class="cap">${cname(leg.from)} → ${cname(leg.to)} · ${fmt(leg.date)}</div>`;
  if(all)h+=`<div class="chips" style="margin-bottom:10px">${['','Early morning','Morning','Afternoon','Evening','Night'].map(w=>`<button class="chip ${when===w?'on':''}" data-w="${w}">${w||'Any time'}</button>`).join('')}</div>`;
  h+=list.map(f=>flHTML(f,li,sel&&sel.id===f.id)).join('')||`<p class="hint">No ${(when||'').toLowerCase()} ${S.nonstop?'non-stop ':''}flight that day. <button class="link" data-any>Show all ${data.all.length} flights</button></p>`;
  if(!all)h+=`<button class="link" data-all>See all ${data.all.length} flights</button>`;
  h+=`<button class="cta" ${sel?'':'disabled'}>${sel?'Choose this flight':'Tap a flight above'}</button>`;el.innerHTML=h;
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{when=b.dataset.w;draw()});
  el.querySelectorAll('.fl').forEach(b=>b.onclick=()=>{sel=data.all[+b.dataset.i];log('pick_flight',sel.no);draw();el.querySelector('.cta').scrollIntoView({block:'nearest',behavior:'smooth'})});
  const an=el.querySelector('[data-any]');if(an)an.onclick=()=>{when='';S.nonstop=false;log('show_any');draw()};
  const a=el.querySelector('[data-all]');if(a)a.onclick=()=>{all=true;log('see_all');draw()};
  el.querySelector('.cta').onclick=()=>{M.sel[li]=sel;done(el,`${sel.al} · ${t12(sel.dep)} · ${fmt(leg.date)}`,()=>pickFlight(li));fareAsk(li)}};
 draw()}

async function fareAsk(li){const f=M.sel[li];await say('Could your plans change?');const el=card();el.innerHTML=fareChoices(f,li);
 el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{M.ft[li]=b.dataset.c;log('fare',M.ft[li]);
  done(el,M.ft[li]==='flexi'?'Flexible fare':'Cheaper fare',()=>fareAsk(li));li+1<M.legs.length?pickFlight(li+1):people()})}

async function people(){status(3,'Who is flying');
 if(!M.people.length)M.people=preset();
 await say(pax()>1?`Who's flying? I've ticked the people you usually travel with.`:`Is it just you flying?`);
 const el=card();
 const draw=()=>{const n=M.people.length,adult=M.people.some(p=>p.age>=12);
  let h=PEOPLE.map((p,i)=>`<button class="pp ${M.people.includes(p)?'on':''}" data-p="${i}" aria-pressed="${M.people.includes(p)}"><span class="ck">${M.people.includes(p)?'✓':''}</span><span class="tx"><b>${p.n}</b><small>${p.r} · ${p.age} years${fareName(p)?' · gets '+fareName(p):''}</small></span></button>`).join('');
  h+=`<div class="row2"><button class="btn2" data-scan>📷 Scan an ID</button><button class="btn2" data-new>＋ Type details</button></div>`;
  h+=`<p class="hint" style="margin-top:14px">Ticket goes to WhatsApp <b>${M.phone}</b>. <button class="link" data-ph>Change</button></p>`;
  h+=`<p class="hint">${M.gst?'GST added: '+M.gst.no:'Booking for work?'} <button class="link" data-gst>${M.gst?'Change':'Add GST'}</button></p>`;
  h+=`<button class="cta" ${n&&adult?'':'disabled'}>${!n?'Tick who is flying':!adult?'Add at least one adult':`Continue with ${n} ${n>1?'people':'person'}`}</button>`;el.innerHTML=h;
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=PEOPLE[+b.dataset.p],k=M.people.indexOf(p);k>=0?M.people.splice(k,1):M.people.push(p);draw()});
  const add=p=>{PEOPLE.push(p);M.people.push(p);draw()};
  el.querySelector('[data-scan]').onclick=()=>scanSheet(add);el.querySelector('[data-new]').onclick=()=>personSheet(null,add);
  el.querySelector('[data-ph]').onclick=()=>phoneSheet(draw);el.querySelector('[data-gst]').onclick=()=>gstSheet(draw);
  el.querySelector('.cta').onclick=async()=>{const keep=M.people;M.people=[];const before=legsTotal();M.people=keep;
   const changedCount=M.people.length!==pax();S.adults=M.people.filter(p=>p.age>=12).length;S.kids=M.people.filter(p=>p.age>=2&&p.age<12).length;S.infants=M.people.filter(p=>p.age<2).length;renderCard();
   log('people',M.people.map(p=>p.n));done(el,names(M.people),()=>people());
   const after=legsTotal(),dp=M.people.filter(fareName);
   if(changedCount)await say(`Now ${pax()} people, so the new total is ${inr(after)} (was ${inr(before)}).`);
   else if(dp.length)await say(`${names(dp)} ${dp.length>1?'get':'gets'} a cheaper fare, so you save ${inr(before-after)}. Carry ${dp.some(p=>p.age>=60)?'age proof like Aadhaar':'a student ID'} to the airport.`);
   seatStep(0)}};
 draw()}

async function seatStep(li){status(4,'Seat, bag and food');const leg=M.legs[li],n=fliers().length;
 await say(M.legs.length>1?`Seats for ${cname(leg.from)} → ${cname(leg.to)}?`:'Where would you like to sit?');const el=card();
 el.innerHTML=choiceHTML('any','Any free seat',`The airline gives seats at check-in.${n>1?' You may not sit together.':''}`,'₹0')+choiceHTML('pick','Choose seats',flexi(li)?'Free with your flexible fare.':'Window, aisle or together. Most seats are free.','');
 const next=()=>li+1<M.legs.length?seatStep(li+1):bagStep();
 el.querySelector('[data-c=any]').onclick=()=>{M.seatMode[li]='any';for(const k in M.seats[li])delete M.seats[li][k];log('seat_any');done(el,`${leg.from} → ${leg.to}: any free seat`,()=>seatStep(li));next()};
 el.querySelector('[data-c=pick]').onclick=()=>{M.seatMode[li]='pick';el.innerHTML='<div class="sm"></div><button class="cta"></button>';const c=el.querySelector('.cta');
  const up=()=>{const s=Object.values(M.seats[li]),add=s.reduce((a,x)=>a+x.price,0);c.disabled=!s.length;c.textContent=!s.length?'Tap a seat':s.length<n?`Done (${s.length} of ${n}) · ${add?'+'+inr(add):'free'}`:`Done · ${add?'+'+inr(add):'free'}`};
  seatMap(el.querySelector('.sm'),li,up);up();
  c.onclick=()=>{done(el,`${leg.from} → ${leg.to}: seats ${Object.values(M.seats[li]).map(x=>x.id).join(', ')}`,()=>seatStep(li));next()}}}

async function bagStep(){let v;
 if(noBag()){await say('This fare has no check-in bag, only a 7 kg cabin bag. Carrying a suitcase?');v=await ask([[`Yes, add 15 kg each · ${inr(1950)}`,1],['No, cabin bag only',0,1]])}
 else{await say('Each person can take a 15 kg check-in bag and a 7 kg cabin bag. Is that enough?');v=await ask([['Yes, that is enough',0],[`Add 10 kg each · ${inr(3600)}`,1,1]])}
 M.bag=v;mealStep()}

async function mealStep(){let v;
 if(M.ft.every(x=>x==='flexi')){await say('Food is free with your flexible fare. Veg or non-veg?');v=await ask([['Veg','veg'],['Non-veg','nv'],['No meal','none',1]])}
 else{await say('Would you like food on the flight?');v=await ask([['No, thanks','none'],[`Veg · ${inr(350)} each`,'veg',1],[`Non-veg · ${inr(400)} each`,'nv',1]])}
 M.meal=v;confirmPay()}

async function confirmPay(){status(5,'Check and pay');await say('Please check once. Nothing else will be added.');const el=card();
 const draw=()=>{const rise=MODE===1&&!M.riseDone;let h='';
  h+=rise?`<div class="note warn"><b>The airline raised the price by ${inr(240)} each trip</b> after you chose. This change is the airline's, not ours.<div class="opts" style="margin-top:10px"><button class="opt" data-ok>OK, continue</button><button class="opt sec" data-back>Choose another flight</button></div></div>`
   :'<div class="note ok">✓ I checked the price with the airline just now.</div>';
  h+=`<div style="margin-top:12px">${tripSummary()}</div><div class="pbox">${priceRows()}</div>`;
  h+=`<span class="lbl">Pay with</span>${upiHTML()}<button class="cta pay" ${rise?'disabled':''}>Pay ${inr(grand())} with ${PAYN[M.method]}</button>`;el.innerHTML=h;
  el.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{M.method=b.dataset.pm;draw()});
  const ok=el.querySelector('[data-ok]');if(ok)ok.onclick=()=>{M.rise=240;M.riseDone=1;log('accept_rise');draw()};
  const bk=el.querySelector('[data-back]');if(bk)bk.onclick=()=>{log('rise_back');M.riseDone=1;chat.querySelectorAll('.mid').forEach(x=>x.remove());M.sel=[];pickFlight(0)};
  el.querySelector('.cta.pay').onclick=()=>pay(el)};
 draw()}

async function pay(el){const t=grand(),app=PAYN[M.method];log('pay',M.method);if(el){done(el,`Paying ${inr(t)} with ${app}`)}status(5,'Paying');
 await routeLoader(chat,M.legs[0].from,M.legs[0].to,MODE===2?[`Opening ${app}`,`Approve ${inr(t)} in ${app}`]:[`Opening ${app}`,`Approve ${inr(t)} in ${app}`,'Payment received',`Booking with ${M.sel[0].al}`],750,'mid');
 if(MODE===2)return payFail();if(MODE===3)return noTicket(t);booked()}
function payFail(){status(5,'Payment failed');const el=card();el.innerHTML=`<div class="note bad"><b>The payment did not go through.</b> No money was taken. Your price is still held.</div><div class="row2"><button class="btn2" data-r>Try again</button><button class="btn2" data-o>Pay another way</button></div>`;
 el.querySelector('[data-r]').onclick=()=>{MODE=0;el.remove();pay()};
 el.querySelector('[data-o]').onclick=()=>{MODE=0;el.remove();chat.querySelectorAll('.sum.mid').forEach(x=>{if(/^✓ Paying/.test(x.textContent))x.remove()});confirmPay()}}
function noTicket(t){status(5,'Something went wrong');const el=card();el.innerHTML=`<div class="note bad"><b>Your ${inr(t)} reached us, but the airline did not issue the ticket.</b> Your money is safe.</div>
 <div class="pbox"><div class="pr"><span>Payment</span><span>Received ✓</span></div><div class="pr"><span>Ticket</span><span>Not issued yet</span></div><div class="pr"><span>If I can't book in 30 min</span><span>Full refund</span></div><div class="pr"><span>Refund reaches you</span><span>In 3 working days</span></div></div><button class="cta">Try booking again</button>`;
 el.querySelector('.cta').onclick=async()=>{MODE=0;el.remove();await routeLoader(chat,M.legs[0].from,M.legs[0].to,[`Booking with ${M.sel[0].al}`,'Ticket issued'],800,'mid');booked()}}
async function booked(){status(0,'Trip booked');log('booked',pnrOf());const el=document.createElement('div');el.style.cssText='display:flex;flex-direction:column;gap:12px';el.innerHTML=bookedHTML();mid(el);
 await say(`Done, Rakesh! Have a good trip. It's saved in your Tasks too.`,700)}

// wiring
const TRIES=['Delhi to Goa on 28 Dec','Flight to Bengaluru tomorrow, me and papa','Going home for Diwali','Mumbai to Lucknow this weekend, with 1 kid'];
const tr=$('#try');TRIES.forEach(x=>{const b=document.createElement('button');b.textContent=x;b.onclick=()=>send(x);tr.appendChild(b)});
async function send(v){if(!v||busy)return;busy=true;try{await handle(v)}finally{busy=false}}
$('#form').onsubmit=e=>{e.preventDefault();const v=$('#inp').value.trim();$('#inp').value='';send(v)};
startApp();
