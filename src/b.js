// B · Stages. Yogin's 5 stages as screens: one job per screen, one big button, total always visible.
const scr=$('#scr'),foot=$('#foot'),topb=$('#top'),stp=$('#steps');
const STEPS=['Trip','Flight','People','Extras','Pay'];
let SCREEN='trip',LI=0,TIP='',TIPO=null,WHEN='',NONSTOP=false,SLEG=0,FOOT=null;
// core.js talks through these: show Kaju's words in the tip bubble
function msg(){} function note(){}
function kaju(t){TIP=t;TIPO=null;if(SCREEN==='trip')render();return Promise.resolve()}
function options(list){TIPO=list;render()}
function renderCard(){if(SCREEN==='trip')render()}
let ASKED={who:false,trip:false};
// card taps report here (core.js): mark what the user settled, then ask the next thing
function changed(what){if(SCREEN!=='trip')return render();if(what==='Who')ASKED.who=true;if(what==='Trip'||what==='Return')ASKED.trip=true;nudge(what==='To'?praise():'')}
const tipHTML=t=>`<div class="tip"><span class="kav"></span><p>${t}</p></div>${TIPO?'<div class="opts">'+TIPO.map((o,i)=>`<button class="opt ${o[2]?'sec':''}" data-o="${i}">${o[0]}</button>`).join('')+'</div>':''}`;
function setTop(title,sub,back,step){
 topb.innerHTML=`${back?`<button class="ib" data-back="${back}" aria-label="Back">‹</button>`:'<span class="kav"></span>'}<div class="who"><b>${title}</b><small>${sub}</small></div><button class="ib" data-act="size" aria-label="Bigger text">Aa</button><button class="ib" data-act="theme"></button><button class="ib" data-act="more" aria-label="Tester tools">⋯</button>`;
 stp.innerHTML=STEPS.map((x,i)=>`<div class="${i<step?'done':i===step?'on':''}">${x}</div>`).join('');applySettings()}
function setFoot(label,dis,pay){FOOT=[label,dis,pay];if(!label){foot.hidden=true;return}foot.hidden=false;
 const t=M&&M.sel.some(Boolean);foot.innerHTML=`<div class="amt">${t?`<b>${inr(grand())}</b><button data-brk>${fliers().length+babies()} ${fliers().length+babies()>1?'people':'person'} · details ›</button>`:''}</div><button class="cta ${pay?'pay':''}" id="go" ${dis?'disabled':''}>${label}</button>`;
 const b=foot.querySelector('[data-brk]');if(b)b.onclick=breakdown}
const refreshFoot=()=>{const g=foot.querySelector('#go');const fn=g&&g.onclick;setFoot(...FOOT);if(fn)$('#go').onclick=fn};
function go(s,li){SCREEN=s;if(li!==undefined)LI=li;TIPO=null;render();scr.scrollTop=0}
function render(){({trip:rTrip,flights:rFlights,people:rPeople,extras:rExtras,pay:rPay,booked:rBooked})[SCREEN]();
 scr.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=TIPO[+b.dataset.o];TIPO=null;log('tap',o[0]);o[1]()})}
topb.addEventListener('click',e=>{const b=e.target.closest('[data-back]');if(!b)return;const v=b.dataset.back;v.startsWith('flights')?go('flights',+v.slice(7)):go(v)});

// 1 · Trip
function rTrip(){S.searched=false;setTop('Book a flight','Where, when and who',null,0);setFoot(null);
 const from=S.from||HOME,near=S.going||addD(TODAY,7);
 const places=['GOI','JAI','BLR','DEL','BOM','VNS'].filter(c=>c!==from&&c!==S.to).slice(0,5).map(c=>{const p=genFlights(from,c,near).all.reduce((a,b)=>Math.min(a,b.price),1e9);return `<button class="place" data-pl="${c}"><b>${cname(c)}</b><small>from ${inr(p)}</small></button>`}).join('');
 scr.innerHTML=tipHTML(TIP||'Namaste Rakesh! Where are we going? Fill the card, or just tell me.')+
 `<form class="say" id="tf"><input class="in" id="ti" placeholder="e.g. Delhi to Goa on 28 Dec, 2 people" autocomplete="off" aria-label="Tell Kaju your trip"><button class="ib go" aria-label="Send">↑</button></form>
 <div id="cardhost"></div>
 <div><div class="sec-h"><h3>Go again</h3></div><div class="chips">${RECENT.filter(([,c])=>c!==from).slice(0,3).map(([n,c])=>`<button class="chip" data-c="${c}">${cname(from)} → ${n}</button>`).join('')}</div></div>
 <div class="note">👴 Senior citizen or student? You don't need to do anything. I apply the discount when you add travellers.</div>
 <div><div class="sec-h"><h3>Cheap trips from ${cname(from)}</h3><span class="hint">${fmt(near)}</span></div><div class="scroll-x">${places}</div></div>`;
 S.cardEl=document.createElement('div');S.cardEl.className='card';$('#cardhost').appendChild(S.cardEl);renderB();
 scr.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{S.to=b.dataset.c;if(!S.from)S.from=HOME;log('recent',S.to);nudge(praise())});
 scr.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{S.to=b.dataset.pl;if(!S.from)S.from=HOME;if(!S.going)S.going=near;log('explore',S.to);scr.scrollTop=0;nudge(praise())});
 $('#tf').onsubmit=async e=>{e.preventDefault();const v=$('#ti').value.trim();if(!v||busy)return;busy=true;TIPO=null;const was=TIP;
  try{await handle(v)}finally{busy=false}
  if(TIP!==was||TIPO)return;// core already asked something (no airport, same city, which day)
  const r=understand(v);if(r.who)ASKED.who=true;if(r.trip||r.ret)ASKED.trip=true;nudge(r.to?praise():'')}}
// Kaju reacts, then asks the next missing thing, one question at a time, with tap answers
const PRAISE=['Excellent choice!','{c}, lovely!','Great pick, {c} it is!'];
const praise=()=>S.to?PRAISE[hash(S.to)%PRAISE.length].replace('{c}',cname(S.to)):'';
const ask=(t,o)=>{TIP=t;TIPO=o;render()};
function nudge(p){p=p?p+' ':'';
 if(!S.to)return ask(p+'Where are we going?',RECENT.filter(([,c])=>c!==S.from).slice(0,3).map(([n,c])=>[n,()=>{S.to=c;nudge(praise())}]).concat([['Other city',()=>pickCity('to'),1]]));
 if(!S.going){let sat=addD(TODAY,1);while(sat.getDay()!==6)sat=addD(sat,1);
  return ask(p+`When are you going to ${cname(S.to)}?`,[['Tomorrow',()=>{S.going=addD(TODAY,1);nudge()}],[`This Saturday, ${sat.getDate()} ${MON[sat.getMonth()]}`,()=>{S.going=sat;nudge()}],['Pick a date',()=>calendar('going'),1]])}
 if(!ASKED.who){const who=n=>()=>{S.adults=n;S.kids=0;S.infants=0;ASKED.who=true;nudge()};
  return ask(p+'How many people are we booking for?',[['Just me',who(1)],['2 people',who(2)],['3 people',who(3)],['More, or with kids',()=>pickWho(),1]])}
 if(!ASKED.trip)return ask(p+`Are you coming back from ${cname(S.to)} too?`,[['No, one way',()=>{S.trip='one';S.ret=null;ASKED.trip=true;nudge()}],['Yes, return trip',()=>{S.trip='return';ASKED.trip=true;nudge()}]]);
 if(S.trip==='return'&&!S.ret)return ask(p+'When are you coming back?',[2,4,7].map(k=>{const d=addD(S.going,k);return [fmt(d),()=>{S.ret=d;nudge()}]}).concat([['Pick a date',()=>calendar('ret'),1]]));
 ask(p+`All set: ${cname(S.from)} to ${cname(S.to)}, ${whoText().toLowerCase()}, ${S.trip==='one'?'one way':'return'}.${S.when||S.nonstop?` I'll show ${[S.when&&S.when.toLowerCase(),S.nonstop&&'non-stop'].filter(Boolean).join(', ')} flights first.`:''} Tap Find flights.`,null)}

function doSearch(){if(!ready())return;newTrip();WHEN=S.when||'';NONSTOP=!!S.nonstop;log('search',{from:S.from,to:S.to});
 setTop(`${cname(S.from)} → ${cname(S.to)}`,'Looking for flights…',null,1);setFoot(null);scr.innerHTML='';
 routeLoader(scr,S.from,S.to,['Asking IndiGo, Air India, Akasa and SpiceJet',`Comparing ${30+hash(S.from+S.to)%30} flights`,'Choosing the best 3 for you'],550).then(()=>go('flights',0))}

// 2 · Flight
function rFlights(){const li=LI,leg=M.legs[li],data=M.fl[li]||(M.fl[li]=genFlights(leg.from,leg.to,leg.date)),n=pax();
 setTop(`${cname(leg.from)} → ${cname(leg.to)}`,`${li?'Coming back · ':''}${fmt(leg.date)} · ${n} ${n>1?'people':'person'}`,li?'flights0':'trip',1);setFoot(null);
 const days=[];for(let k=-3;k<=3;k++){const d=addD(leg.date,k);if(d>=TODAY&&d<=MAXD&&(li===0||d>=M.legs[0].date))days.push(d)}
 const low=days.map(d=>genFlights(leg.from,leg.to,d).all.reduce((a,b)=>Math.min(a,b.price),1e9)),lo=Math.min(...low);
 const ok=f=>(!WHEN||part(f.dep)[1]===WHEN)&&(!NONSTOP||!f.stop);
 const tops=data.top.filter(ok),rest=data.all.filter(f=>!data.top.includes(f)&&ok(f)).sort((a,b)=>a.dep-b.dep),sel=M.sel[li];
 scr.innerHTML=tipHTML(li?'Now choose your flight back.':`Prices are ${n>1?'for all '+n+' of you':'final'}, with taxes. Tap a flight to choose it.`)+
 `<div class="scroll-x" role="list">${days.map((d,k)=>`<button class="dt ${+d===+leg.date?'on':''}" data-d="${+d}"><small>${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}</small><b class="${low[k]===lo?'lo':''}">${inr(low[k])}</b><small>${low[k]===lo?'lowest, each':'each'}</small></button>`).join('')}</div>
 <div class="scroll-x">${['','Morning','Afternoon','Evening','Night'].map(w=>`<button class="chip ${WHEN===w?'on':''}" data-w="${w}">${w?part(w==='Morning'?420:w==='Afternoon'?800:w==='Evening'?1100:1300)[0]+' '+w:'Any time'}</button>`).join('')}<button class="chip ${NONSTOP?'on':''}" data-ns>Non-stop only</button></div>
 ${tops.length?`<div><div class="sec-h"><h3>Kaju's top 3</h3></div>${tops.map(f=>flHTML(f,li,sel&&sel.id===f.id)).join('')}</div>`:''}
 <div><div class="sec-h"><h3>Other flights</h3><span class="hint">${rest.length}</span></div>${rest.map(f=>flHTML(f,li,sel&&sel.id===f.id)).join('')||'<p class="hint">None at this time. Try another time of day.</p>'}</div>`;
 scr.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const d=new Date(+b.dataset.d);leg.date=d;li?S.ret=d:S.going=d;M.fl[li]=null;M.sel[li]=null;log('date_strip',fmt(d));render()});
 scr.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{WHEN=b.dataset.w;render()});
 scr.querySelector('[data-ns]').onclick=()=>{NONSTOP=!NONSTOP;render()};
 scr.querySelectorAll('.fl').forEach(b=>b.onclick=()=>fareSheet(data.all[+b.dataset.i],li))}
function fareSheet(f,li){const s=sheet(`${f.al} · ${t12(f.dep)}`,b=>{const draw=()=>{b.innerHTML=`<p class="hint" style="margin-bottom:12px">Could your plans change?</p>${fareChoices(f,li)}`;
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{M.ft[li]=x.dataset.c;draw();s.querySelector('#fsOk').textContent=`Choose this flight · ${inr(legTotal(f,li))}`})};draw()},`<button class="cta" id="fsOk">Choose this flight · ${inr(legTotal(f,li))}</button>`);
 s.querySelector('#fsOk').onclick=()=>{M.sel[li]=f;log('pick_flight',f.no+' '+M.ft[li]);closeSheet();li+1<M.legs.length?go('flights',li+1):go('people')}}

// 3 · People
function rPeople(){if(!M.people.length)M.people=preset();
 setTop("Who's flying",'Names must match their ID','flights'+(M.legs.length-1),2);
 const n=M.people.length,adult=M.people.some(p=>p.age>=12),dp=M.people.filter(fareName);
 const save=M.sel.reduce((t,f,i)=>t+legSave(f,i),0);
 scr.innerHTML=tipHTML(`I've ticked the people you usually fly with. Tap to change.`)+
 `<div class="card">${PEOPLE.map((p,i)=>`<button class="pp ${M.people.includes(p)?'on':''}" data-p="${i}" aria-pressed="${M.people.includes(p)}"><span class="ck">${M.people.includes(p)?'✓':''}</span><span class="tx"><b>${p.n}</b><small>${p.r} · ${p.age} years${fareName(p)?' · gets '+fareName(p):''}</small></span></button>`).join('')}
 <div class="row2"><button class="btn2" data-scan>📷 Scan an ID</button><button class="btn2" data-new>＋ Type details</button></div></div>
 ${save?`<div class="note ok">✓ ${dp.map(p=>p.n.split(' ')[0]).join(' and ')} ${dp.length>1?'get':'gets'} a cheaper fare. You save ${inr(save)}. Carry ${dp.some(p=>p.age>=60)?'age proof like Aadhaar':'a student ID'} to the airport.</div>`:''}
 ${n!==pax()?`<div class="note warn">You searched for ${pax()} ${pax()>1?'people':'person'}, now ${n} ${n>1?'are':'is'} ticked. The price below is for ${n}.</div>`:''}
 <div class="card"><div class="srow2"><span class="ic">📱</span><div style="flex:1"><b>Ticket goes to WhatsApp</b><small>${M.phone}</small></div><button class="link" data-ph>Change</button></div>
 <div class="srow2"><span class="ic">🏢</span><div style="flex:1"><b>Booking for work?</b><small>${M.gst?'GST '+M.gst.no:'Add GST to claim tax back'}</small></div><button class="link" data-gst>${M.gst?'Change':'Add'}</button></div></div>`;
 setFoot(!n?'Tick who is flying':!adult?'Add an adult':'Continue',!n||!adult);
 const add=p=>{PEOPLE.push(p);M.people.push(p);render()};
 scr.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=PEOPLE[+b.dataset.p],k=M.people.indexOf(p);k>=0?M.people.splice(k,1):M.people.push(p);render()});
 scr.querySelector('[data-scan]').onclick=()=>scanSheet(add);scr.querySelector('[data-new]').onclick=()=>personSheet(null,add);
 scr.querySelector('[data-ph]').onclick=()=>phoneSheet(render);scr.querySelector('[data-gst]').onclick=()=>gstSheet(render);
 $('#go').onclick=()=>{S.adults=M.people.filter(p=>p.age>=12).length;S.kids=M.people.filter(p=>p.age>=2&&p.age<12).length;S.infants=M.people.filter(p=>p.age<2).length;log('people',M.people.map(p=>p.n));go('extras')}}

// 4 · Extras: three plain questions, the free answer is already chosen
function rExtras(){setTop('Seat, bag and food','All optional. Free choices are already ticked.','people',3);
 const allFx=M.ft.every(x=>x==='flexi'),pick=M.seatMode[SLEG]==='pick',n=fliers().length;
 let h=tipHTML('Nothing is added unless you choose it.');
 h+=`<div class="card"><h3>💺 Seats</h3>${M.legs.length>1?`<div class="chips" style="margin-bottom:10px">${M.legs.map((l,i)=>`<button class="chip ${SLEG===i?'on':''}" data-sl="${i}">${l.from} → ${l.to}</button>`).join('')}</div>`:''}
  ${choiceHTML('any','Any free seat',`The airline gives seats at check-in.${n>1?' You may not sit together.':''}`,'₹0',!pick)}${choiceHTML('pick','Choose seats',flexi(SLEG)?'Free with your flexible fare.':'Window, aisle or together. Most seats are free.','',pick)}<div id="sm"></div></div>`;
 h+=`<div class="card"><h3>🧳 Bags</h3>${noBag()?choiceHTML('0','Cabin bag only','7 kg bag that goes with you. No suitcase.','₹0',!M.bag)+choiceHTML('1','Add a 15 kg suitcase','Checked in at the counter',inr(1950)+' each',!!M.bag)
  :choiceHTML('0','15 kg is enough','Each person: 15 kg suitcase + 7 kg cabin bag','Included',!M.bag)+choiceHTML('1','Add 10 kg more','For heavy luggage, cheaper than at the airport',inr(3600)+' each',!!M.bag)}</div>`;
 h+=`<div class="card"><h3>🍱 Food</h3>${allFx?'<p class="hint" style="margin-bottom:10px">Free with your flexible fare.</p>':''}${choiceHTML('none','No meal','You can buy on board','',M.meal==='none')}${choiceHTML('veg','Veg meal','Dal, sabzi, rice and roti',allFx?'Free':inr(350)+' each',M.meal==='veg')}${choiceHTML('nv','Non-veg meal','Chicken biryani with raita',allFx?'Free':inr(400)+' each',M.meal==='nv')}</div>`;
 scr.innerHTML=h;setFoot('Check and pay');
 const cards=scr.querySelectorAll('.card');
 scr.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{SLEG=+b.dataset.sl;render()});
 cards[0].querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{M.seatMode[SLEG]=b.dataset.c;if(b.dataset.c==='any')for(const k in M.seats[SLEG])delete M.seats[SLEG][k];log('seat_mode',b.dataset.c);render()});
 cards[1].querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{M.bag=+b.dataset.c;log('bag',M.bag);render()});
 cards[2].querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{M.meal=b.dataset.c;log('meal',M.meal);render()});
 if(pick)seatMap($('#sm'),SLEG,refreshFoot);
 $('#go').onclick=()=>go('pay')}

// 5 · Pay
function rPay(){const rise=MODE===1&&!M.riseDone;setTop('Check and pay','Price held for 10 minutes','extras',4);
 scr.innerHTML=tipHTML(rise?'Heads up: the airline changed the price after you chose.':'Please check once. Nothing else will be added.')+
 (rise?`<div class="note warn"><b>The airline raised the price by ${inr(240)}</b> after you chose. This change is the airline's, not ours.<div class="row2"><button class="btn2" data-ok>OK, continue</button><button class="btn2" data-back2>Other flights</button></div></div>`:'<div class="note ok">✓ I checked the price with the airline just now.</div>')+
 `<div class="card">${tripSummary()}<div class="chips" style="margin-top:10px"><button class="chip" data-e="flights0">Change flight</button><button class="chip" data-e="people">Change people</button><button class="chip" data-e="extras">Change extras</button></div></div>
 <div class="card"><h3>Price</h3>${priceRows()}</div>
 <div class="card"><h3>Pay with</h3>${upiHTML()}</div>
 ${M.hold?`<div class="note ok">Price held till tomorrow, ${t12(mod(new Date().getHours()*60+new Date().getMinutes()))}. I'll remind you an hour before.</div>`:`<button class="link" data-hold>Not ready? Hold this price for 24 hours · ${inr(199)}</button>`}`;
 setFoot(`Pay ${inr(grand())} with ${PAYN[M.method]}`,rise,true);
 scr.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const v=b.dataset.e;v.startsWith('flights')?go('flights',0):go(v)});
 scr.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{M.method=b.dataset.pm;render()});
 const ok=scr.querySelector('[data-ok]');if(ok)ok.onclick=()=>{M.rise=240;M.riseDone=1;log('accept_rise');render()};
 const bk=scr.querySelector('[data-back2]');if(bk)bk.onclick=()=>{M.riseDone=1;M.sel[0]=null;go('flights',0)};
 const hd=scr.querySelector('[data-hold]');if(hd)hd.onclick=()=>{M.hold=true;log('hold');render()};
 $('#go').onclick=pay}
function pay(){const t=grand(),app=PAYN[M.method];log('pay',M.method);setTop('Paying',"Please don't close Kaju",null,4);setFoot(null);scr.innerHTML='';
 routeLoader(scr,M.legs[0].from,M.legs[0].to,MODE===2?[`Opening ${app}`,`Approve ${inr(t)} in ${app}`]:[`Opening ${app}`,`Approve ${inr(t)} in ${app}`,'Payment received',`Booking with ${M.sel[0].al}`],750)
 .then(()=>{if(MODE===2)payFail();else if(MODE===3)noTicket(t);else go('booked')})}
function payFail(){go('pay');scr.insertAdjacentHTML('afterbegin',`<div class="note bad"><b>The payment did not go through.</b> No money was taken. Your price is still held.<div class="row2"><button class="btn2" id="rt">Try again</button><button class="btn2" id="om">Pay another way</button></div></div>`);
 $('#rt').onclick=()=>{MODE=0;pay()};$('#om').onclick=()=>{MODE=0;M.method='card';render();scr.scrollTop=scr.scrollHeight}}
function noTicket(t){setTop('Something went wrong','Your money is safe',null,4);
 scr.innerHTML=tipHTML(`Your ${inr(t)} reached us, but the airline did not issue the ticket.`)+`<div class="card"><div class="pr"><span>Payment</span><span>Received ✓</span></div><div class="pr"><span>Ticket</span><span>Not issued yet</span></div><div class="pr"><span>If I can't book in 30 min</span><span>Full refund</span></div><div class="pr"><span>Refund reaches you</span><span>In 3 working days</span></div></div>`;
 setFoot('Try booking again');$('#go').onclick=()=>{MODE=0;setFoot(null);scr.innerHTML='';routeLoader(scr,M.legs[0].from,M.legs[0].to,[`Booking with ${M.sel[0].al}`,'Ticket issued'],800).then(()=>go('booked'))}}
function rBooked(){log('booked',pnrOf());setTop('Booked!','Saved in your Tasks',null,5);
 scr.innerHTML=tipHTML('Done, Rakesh! Have a good trip.')+bookedHTML();setFoot('Book another flight');$('#go').onclick=startApp}

function startApp(){fresh();closeSheet();M=null;PEOPLE=PEOPLE0.map(p=>({...p}));TIP='';TIPO=null;SLEG=0;ASKED={who:false,trip:false};go('trip')}
startApp();
