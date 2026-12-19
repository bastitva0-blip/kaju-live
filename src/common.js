// Shared by A and B: money, flights, seats, people sheets, settings, tester tools. Needs core.js first.
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const mod=m=>((m%1440)+1440)%1440;
const t12=m=>{m=mod(m);let h=Math.floor(m/60);const ap=h<12?'AM':'PM';h=h%12||12;return h+':'+String(m%60).padStart(2,'0')+' '+ap};
const part=m=>{const h=Math.floor(mod(m)/60);return h<6?['🌙','Early morning']:h<12?['🌅','Morning']:h<17?['☀️','Afternoon']:h<21?['🌇','Evening']:['🌙','Night']};
const durW=m=>(Math.floor(m/60)?Math.floor(m/60)+' hr ':'')+(m%60?m%60+' min':'');
const AIR=[['IndiGo','6E','#1b2a8a'],['Air India','AI','#c8102e'],['Akasa Air','QP','#f26b21'],['Air India Express','IX','#d4202a'],['SpiceJet','SG','#e2231a']];
function hash(x){let h=2166136261;for(const c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function genFlights(a,b,date){
 const r=rng(hash(a+b+date.getTime()));const far=intl(a)||intl(b);const bp=(2600+Math.floor(r()*3200))*(far?2.6:1);const hub=c=>['DEL','BOM','BLR','HYD','MAA','CCU','GOI','AMD','PNQ','COK'].includes(c),must=!hub(a)&&!hub(b);const slots=[290,360,420,505,560,650,780,900,1020,1110,1230,1350];const out=[];
 for(let i=0;i<10;i++){const al=AIR[Math.floor(r()*AIR.length)];const d0=(far?150:70)+Math.floor(r()*100);const stop=must||r()<.2;const nobag=r()<.3;
  out.push({al:al[0],color:al[2],no:al[1]+' '+(100+Math.floor(r()*880)),dep:slots[Math.floor(r()*slots.length)]+Math.floor(r()*6)*5,dur:stop?d0+95:d0,stop,...(must&&{via:'Delhi'}),bag:!nobag,price:Math.round((bp*(.85+r()*.5)*(nobag?.9:1)-(stop?400:0))/10)*10})}
 out.sort((x,y)=>x.dep-y.dep);out.forEach((f,i)=>f.id=i);
 const good=out.filter(f=>!f.stop&&f.dep>=360&&f.dep<1260),pool=good.length?good:out,score=f=>f.price+f.dur*10+(f.bag?0:1950);
 const best=pool.reduce((x,y)=>score(y)<score(x)?y:x),cheap=out.reduce((x,y)=>y.price<x.price?y:x),fast=out.reduce((x,y)=>y.dur<x.dur?y:x);
 [[best,"Kaju's pick"],[cheap,'Lowest price'],[fast,'Shortest flight']].forEach(([f,t])=>{if(!f.why)f.why=t});
 const top=[...new Set([best,cheap,fast])];for(const f of out){if(top.length>=3)break;if(!top.includes(f)&&(!f.stop||must))top.push(f)}
 return{all:out,top}}
const RECENT=[['Delhi','DEL'],['Bengaluru','BLR'],['Goa','GOI'],['Mumbai','BOM']];
const PEOPLE0=[{n:'Rakesh Sharma',r:'You',age:45},{n:'Mohan Sharma',r:'Papa',age:64},{n:'Sunita Sharma',r:'Mummy',age:58},{n:'Riya Sharma',r:'Daughter',age:19,student:true}];
let PEOPLE=PEOPLE0.map(p=>({...p})),M=null,MODE=0;
const MODES=['Everything works','Price goes up before paying','Payment fails','Paid, but ticket not issued'];
const pax=()=>S.adults+S.kids+S.infants;
// who to tick: the people the user named, else the usual travellers
const preset=()=>{const by=S.names?PEOPLE.filter(p=>S.names.includes(p.r)):[];return by.length?by:PEOPLE.slice(0,Math.min(pax(),PEOPLE.length))};
function newTrip(){const o=M,legs=[{from:S.from,to:S.to,date:S.going}];if(S.trip==='return')legs.push({from:S.to,to:S.from,date:S.ret});
 return M={legs,fl:[],sel:[],ft:legs.map(()=>'saver'),seatMode:legs.map(()=>'any'),seats:legs.map(()=>({})),people:[],bag:0,meal:'none',method:'gpay',rise:0,riseDone:0,phone:window.KAJU_LIVE?(window.KAJU_PROFILE?.phone||''):'+91 98765 43210',gst:null},o&&Object.assign(M,{bag:o.bag,meal:o.meal,phone:o.phone,gst:o.gst,people:o.people.length===pax()?o.people:[]}),M}
// money: every price shown is for everyone, taxes included
const disc=p=>!p?1:p.age>=60?.94:p.student?.92:1;
const fareName=p=>p&&p.age>=60?'senior fare':p&&p.student?'student fare':'';
const flexi=li=>M.ft[li]==='flexi';
const base=(f,li,ft)=>Math.round(f.price*((ft||M.ft[li])==='flexi'?1.12:1)/10)*10;
const ppx=(f,li,p,ft)=>Math.round(base(f,li,ft)*disc(p)/10)*10;
const fliers=()=>M.people.length?M.people.filter(p=>p.age>=2):Array(S.adults+S.kids).fill(null);
const babies=()=>M.people.length?M.people.filter(p=>p.age<2).length:S.infants;
const legTotal=(f,li,ft)=>fliers().reduce((t,p)=>t+ppx(f,li,p,ft),0)+babies()*1500;
const legSave=(f,li)=>fliers().reduce((t,p)=>t+base(f,li)-ppx(f,li,p),0);
const legsTotal=()=>M.sel.reduce((t,f,i)=>t+(f?legTotal(f,i):0),0);
const noBag=()=>M.sel.some((f,i)=>f&&!f.bag&&!flexi(i));
const bagPrice=()=>noBag()?1950:3600;
const MEAL={none:['No meal',0],veg:['Veg meal',350],nv:['Non-veg meal',400]};
const seatsTotal=()=>M.seats.reduce((t,l)=>t+Object.values(l).reduce((a,x)=>a+x.price,0),0);
const bagTotal=()=>M.bag?bagPrice()*fliers().length:0;
const mealTotal=()=>M.meal==='none'?0:M.sel.reduce((t,f,i)=>t+(flexi(i)?0:MEAL[M.meal][1]*fliers().length),0);
const grand=()=>legsTotal()+seatsTotal()+bagTotal()+mealTotal()+(M.rise||0);
function priceRows(){
 const n=fliers().length;let h=M.sel.map((f,i)=>f?`<div class="pr"><span>${M.legs[i].from} → ${M.legs[i].to} · ${n} × ${inr(base(f,i))}</span><span>${inr(n*base(f,i))}</span></div>`:'').join('');
 const sv=M.sel.reduce((t,f,i)=>t+(f?legSave(f,i):0),0);if(sv)h+=`<div class="pr save"><span>Senior / student discount</span><span>−${inr(sv)}</span></div>`;
 const nb=babies()*M.sel.filter(Boolean).length;if(nb)h+=`<div class="pr"><span>Baby on lap × ${babies()}</span><span>${inr(nb*1500)}</span></div>`;
 if(seatsTotal())h+=`<div class="pr"><span>Seats</span><span>${inr(seatsTotal())}</span></div>`;
 if(bagTotal())h+=`<div class="pr"><span>Extra bag</span><span>${inr(bagTotal())}</span></div>`;
 if(mealTotal())h+=`<div class="pr"><span>${MEAL[M.meal][0]}s</span><span>${inr(mealTotal())}</span></div>`;
 if(M.rise)h+=`<div class="pr"><span>Airline raised the price</span><span>${inr(M.rise)}</span></div>`;
 return h+`<div class="pr"><span>Taxes and fees</span><span>Included</span></div><div class="pr t"><span>Total</span><span>${inr(grand())}</span></div>`}
function breakdown(){sheet('What you pay',b=>{b.innerHTML=priceRows()})}
// pieces of UI
function flHTML(f,li,on,why=f.why){const [ic,pt]=part(f.dep),arr=f.dep+f.dur,n=fliers().length+babies();
 const odd=f.dep<330?'Very early start':f.dep>=1320?'Late at night':'';
 return `<button class="fl ${on?'sel':''}" data-i="${f.id}" aria-pressed="${!!on}"><div class="fl-a"><span>${ic} ${pt}</span><span><i style="background:${f.color}"></i>${f.al}</span></div>
 <div class="fl-t">${t12(f.dep)} <span>→</span> ${t12(arr)}${arr>=1440?' <small>next day</small>':''}</div>
 <div class="fl-m">${durW(f.dur)} · ${f.stop?'1 stop on the way'+(f.via?' via '+f.via:''):'Non-stop'}</div>
 <div class="fl-b"><span class="badges">${f.bag?'<span class="badge ok">✓ 15 kg bag</span>':'<span class="badge bad">✗ No check-in bag</span>'}${odd?`<span class="badge warn">${odd}</span>`:''}${why?`<span class="badge brand">${why}</span>`:''}</span><span class="fl-p"><b>${inr(legTotal(f,li))}</b><small>${n>1?(n===2?'for both':'for all '+n):'taxes included'}</small></span></div></button>`}
function choiceHTML(k,title,sub,amt,on){return `<button class="choice ${on?'on':''}" data-c="${k}" aria-pressed="${!!on}"><span class="rd"></span><span class="tx"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span>${amt?`<span class="amt">${amt}</span>`:''}</button>`}
function fareChoices(f,li){const sv=base(f,li,'saver'),fx=base(f,li,'flexi'),n=fliers().length;
 return choiceHTML('saver','No, keep it cheap',`If you cancel, ${sv>3500?`you get back ${inr(sv-3500)} of ${inr(sv)} each`:'you get nothing back'}. Changing the date costs ${inr(2250)}.`,inr(legTotal(f,li,'saver')),M.ft[li]==='saver')
  +choiceHTML('flexi','Yes, keep it flexible',`Change the date once for free. Cancel and get back ${inr(fx-1500)} each. Seat and meal free.`,'+'+inr((fx-sv)*n),M.ft[li]==='flexi')}
const PAY=[['gpay','GPay','Used last time'],['phonepe','PhonePe',''],['paytm','Paytm',''],['card','Card or net banking','']];
const PAYN={gpay:'GPay',phonepe:'PhonePe',paytm:'Paytm',card:'card'};
const upiHTML=()=>`<div class="upi">${PAY.map(([k,l,s])=>`<button class="${M.method===k?'on':''}" data-pm="${k}" aria-pressed="${M.method===k}"><span>${l}</span>${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`;
function tripSummary(){const row=(ic,b,s)=>`<div class="srow2"><span class="ic">${ic}</span><div><b>${b}</b>${s?`<small>${s}</small>`:''}</div></div>`;
 let h='<div>';M.sel.forEach((f,i)=>{const l=M.legs[i];h+=row('✈️',`${cname(l.from)} → ${cname(l.to)}`,`${fmt(l.date)} · ${t12(f.dep)} to ${t12(f.dep+f.dur)} · ${f.al}${f.stop?' · 1 stop'+(f.via?' via '+f.via:''):''}`)});
 h+=row('👥',M.people.map(p=>p.n.split(' ')[0]).join(', '),M.people.filter(fareName).map(p=>p.n.split(' ')[0]+': '+fareName(p)).join(' · '));
 h+=row('💺',M.seats.map((l,i)=>Object.keys(l).length?M.legs[i].from+' → '+M.legs[i].to+': '+Object.values(l).map(x=>x.id).join(', '):'').filter(Boolean).join(' · ')||'Any free seat','');
 h+=row('🧳',M.bag?(noBag()?'15 kg check-in bag each (added)':'25 kg check-in bag each (10 kg added)'):noBag()?'Cabin bag only (7 kg)':'15 kg check-in + 7 kg cabin bag each','');
 h+=row('🍱',MEAL[M.meal][0],'');
 h+=row('↩️',M.ft.every(x=>x==='flexi')?'Flexible fare':'Cheaper fare',M.ft.every(x=>x==='flexi')?'Change the date once for free':'Changing the date costs '+inr(2250)+' + any price difference');
 return h+'</div>'}
const pnrOf=()=>Array.from({length:6},(_,i)=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[hash(M.people.map(p=>p.n).join()+i+M.sel[0].no)%32]).join('');
function bookedHTML(){const l0=M.legs[0],f0=M.sel[0],skipped=M.seatMode.some(m=>m==='any');
 let h=`<div class="tkt"><div class="hd"><span>✓ Booked</span><span>${inr(grand())} paid</span></div><div class="bd">`;
 M.sel.forEach((f,i)=>{const l=M.legs[i];h+=`<div class="leg2"><div><b>${l.from}</b><small>${t12(f.dep)}</small></div><div class="mid"><small>${fmt(l.date)}</small>✈ ${f.al}</div><div class="r"><b>${l.to}</b><small>${t12(f.dep+f.dur)}</small></div></div>`});
 h+=`<div class="pn"><span>${M.people.map(p=>p.n.split(' ')[0]).join(', ')}</span><span>PNR <b>${pnrOf()}</b></span></div></div></div>`;
 h+=`<div class="card"><h3>What happens next</h3><ul class="tl">
 <li><span class="ic">✓</span><div><b>Ticket sent</b><small>On WhatsApp ${M.phone} and email</small></div></li>
 <li><span class="ic">⏰</span><div><b>${fmt(addD(l0.date,-2))}: web check-in opens</b><small>I'll remind you${skipped?' and help you pick seats':''}</small></div></li>
 <li><span class="ic">🚕</span><div><b>${fmt(addD(l0.date,-1))}: cab to the airport?</b><small>I'll ask you the evening before</small></div></li>
 <li><span class="ic">🏠</span><div><b>Leave home by ${t12(f0.dep-150)}</b><small>So you reach the airport 2 hours early</small></div></li></ul></div>
 <div class="row2" style="margin-top:0"><button class="btn2">Share on WhatsApp</button><button class="btn2">Add to calendar</button></div>`;return h}
// steps that wait: always say what is happening
function routeLoader(host,a,b,steps,ms=550,cls=''){return new Promise(res=>{const el=document.createElement('div');el.className='load '+cls;
 el.innerHTML=`<div class="rt"><b>${a}</b><div class="track"><i>✈</i></div><b>${b}</b></div><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>`;
 host.appendChild(el);host.scrollTop=host.scrollHeight;const li=el.querySelectorAll('li');let i=0;
 const t=setInterval(()=>{if(i<li.length)li[i++].className='y';else{clearInterval(t);el.remove();res()}},ms)})}
// seats
const seatPrice=(r,li)=>flexi(li)?0:r<=3?600:(r===9||r===10)?450:0;
function takenSet(li){const l=M.legs[li],s=rng(hash('seat'+l.from+l.to+li)),t=new Set();for(let r=1;r<=12;r++)for(const c of 'ABCDEF')if(s()<.4)t.add(r+c);return t}
function together(li){const t=takenSet(li),n=fliers().length,sel=M.seats[li];for(const k in sel)delete sel[k];
 const rows=[4,5,6,7,8,11,12,1,2,3,9,10];let pick=null;
 for(const r of rows){if(pick)break;if(n<=3){for(const h of ['ABC','DEF'])for(let i=0;i+n<=3&&!pick;i++){const ids=[...h.slice(i,i+n)].map(c=>r+c);if(ids.every(x=>!t.has(x)))pick=ids}}
  else{const free=[...'ABCDEF'].map(c=>r+c).filter(x=>!t.has(x));if(free.length>=n)pick=free.slice(0,n)}}
 if(!pick)return false;pick.forEach((id,k)=>sel[k]={id,price:seatPrice(parseInt(id),li)});return true}
function seatMap(host,li,onChange){const t=takenSet(li),sel=M.seats[li],ppl=fliers();let act=Math.max(0,ppl.findIndex((_,k)=>!sel[k]));
 const nm=k=>ppl[k]?ppl[k].n.split(' ')[0]:'Person '+(k+1);
 const draw=()=>{const used=Object.entries(sel),fx=flexi(li);
  let h=ppl.length>1?`<div class="chips">${ppl.map((p,k)=>`<button class="chip ${act===k?'on':''}" data-w="${k}">${nm(k)}${sel[k]?' · '+sel[k].id:''}</button>`).join('')}</div>`:'';
  h+=`<p class="hint" style="margin-top:10px">Tap a seat for <b>${nm(act)}</b>. A and F are by the window. C and D are by the aisle.</p>`;
  h+=`<div class="legend">${fx?'<span><i class="f"></i>Free with your fare</span>':'<span><i class="f"></i>Free</span><span><i class="x"></i>More legroom ₹450</span><span><i class="p"></i>Front rows ₹600</span>'}<span><i class="t"></i>Taken</span></div>`;
  h+='<div class="smap"><div class="srow"><span class="rn"></span>'+[...'ABC'].map(c=>`<span class="rn cl">${c}</span>`).join('')+'<span class="gap"></span>'+[...'DEF'].map(c=>`<span class="rn cl">${c}</span>`).join('')+'</div>';
  for(let r=1;r<=12;r++){h+=`<div class="srow"><span class="rn">${r}</span>`;[...'ABCDEF'].forEach((c,ci)=>{if(ci===3)h+='<span class="gap"></span>';const id=r+c,p=seatPrice(r,li),mine=sel[act]&&sel[act].id===id,oth=!mine&&used.some(([,x])=>x.id===id);
   const k=t.has(id)?'t':mine?'me':oth?'oth':p===0?'f':p===450?'x':'p';
   h+=`<button class="st ${k}" data-s="${id}" ${t.has(id)?'disabled aria-label="Seat '+id+' taken"':'aria-label="Seat '+id+(p?' '+inr(p):' free')+'"'}>${t.has(id)?'×':id}</button>`});h+='</div>'}
  h+='</div>'+(ppl.length>1?'<button class="btn2" data-tg>🤝 Seat us together (free seats)</button>':'');
  host.innerHTML=h;
  host.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{act=+b.dataset.w;draw()});
  host.querySelectorAll('.st:not(:disabled)').forEach(b=>b.onclick=()=>{const id=b.dataset.s;for(const [k,x] of Object.entries(sel))if(x.id===id)delete sel[k];
   sel[act]={id,price:seatPrice(parseInt(id),li)};log('seat',id);const nx=ppl.findIndex((_,k)=>!sel[k]);if(nx>=0)act=nx;draw();onChange()});
  const tg=host.querySelector('[data-tg]');if(tg)tg.onclick=()=>{log('together');if(!together(li))tg.textContent='No free seats together. Pick one by one.';else{draw();onChange()}}};
 draw()}
// people sheets
function personSheet(p,onSave,scanned){p=p||{n:'',age:'',r:''};let rel=p.r,stu=!!p.student;
 const s=sheet(scanned?'Check what I read':p.n?'Edit traveller':'Add traveller',b=>{b.innerHTML=`${scanned?'<div class="note ok">Read from the ID. Fix anything that looks wrong.</div>':''}
  <label class="lbl" for="pn">Full name, as on the ID</label><input class="in" id="pn" value="${p.n}" autocomplete="off">
  <label class="lbl" for="pa">Age</label><input class="in" id="pa" inputmode="numeric" value="${p.age}">
  <span class="lbl">Who is this?</span><div class="chips" id="pr">${['You','Papa','Mummy','Wife','Husband','Son','Daughter','Friend','Other'].map(r=>`<button class="chip ${rel===r?'on':''}">${r}</button>`).join('')}</div>
  <button class="pp ${stu?'on':''}" id="pst" style="margin-top:8px"><span class="ck">${stu?'✓':''}</span><span class="tx"><b>Student</b><small>Gets the student fare. Carry the student ID.</small></span></button>`;
  b.querySelectorAll('#pr .chip').forEach(x=>x.onclick=()=>{rel=x.textContent;b.querySelectorAll('#pr .chip').forEach(y=>y.classList.toggle('on',y===x))});
  const st=b.querySelector('#pst');st.onclick=()=>{stu=!stu;st.classList.toggle('on',stu);st.querySelector('.ck').textContent=stu?'✓':''}},`<button class="cta" id="ps">Save</button>`);
 s.querySelector('#ps').onclick=()=>{const n=s.querySelector('#pn').value.trim(),age=parseInt(s.querySelector('#pa').value,10);
  if(n.length<2){s.querySelector('#pn').focus();return}if(!(age>=0&&age<=110)){s.querySelector('#pa').focus();return}
  Object.assign(p,{n,age,r:rel||'Other',student:stu});log('person',n);closeSheet();onSave(p)}}
function scanSheet(onSave){sheet('Scan an ID',b=>{b.innerHTML=`<p class="hint">Aadhaar, PAN or passport. The photo stays on your phone. I only read the name and date of birth.</p><div class="row2"><button class="btn2" data-sc>📷 Take photo</button><button class="btn2" data-sc>🖼 From gallery</button></div>`;
 b.querySelectorAll('[data-sc]').forEach(x=>x.onclick=()=>{b.innerHTML='<div class="load"><div class="rt"><div class="track"><i>●</i></div></div><ol><li>Reading the ID…</li></ol></div>';setTimeout(()=>{closeSheet();personSheet({n:'Asha Verma',age:34,r:'Friend'},onSave,true)},1300)})})}
function phoneSheet(onSave){const s=sheet('Where should the ticket go?',b=>{b.innerHTML=`<label class="lbl" for="ph">WhatsApp number</label><input class="in" id="ph" inputmode="tel" value="${M.phone}">`},`<button class="cta" id="phs">Save</button>`);
 s.querySelector('#phs').onclick=()=>{const v=s.querySelector('#ph').value.trim();if(v.replace(/\D/g,'').length<10){s.querySelector('#ph').focus();return}M.phone=v;closeSheet();onSave()}}
function gstSheet(onSave){const s=sheet('Booking for work?',b=>{b.innerHTML=`<p class="hint">Add your company GST number to claim the tax back. Skip this for personal trips.</p><label class="lbl" for="g1">GST number</label><input class="in" id="g1" value="${M.gst?M.gst.no:''}" autocomplete="off"><label class="lbl" for="g2">Company name</label><input class="in" id="g2" value="${M.gst?M.gst.name:''}">`},`<button class="cta" id="gs">Save</button>`);
 s.querySelector('#gs').onclick=()=>{const no=s.querySelector('#g1').value.trim(),name=s.querySelector('#g2').value.trim();if(no.length!==15){s.querySelector('#g1').focus();return}M.gst={no,name};closeSheet();onSave()}}
// settings (theme, bigger text) + tester tools, kept out of the user's way
(function(){const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){return null}};
 let th=ls('kaju-theme')||'dark',sz=+(ls('kaju-size')||(ls('kaju-lg')==='1'?1:0)),fo=ls('kaju-font')||'noto';
 window.LANG=()=>ls('kaju-lang')||'en';
 window.applySettings=()=>{const h=document.documentElement;h.dataset.theme=th;h.dataset.size=sz;h.dataset.font=fo;
  document.querySelectorAll('[data-act=theme]').forEach(b=>{b.textContent=th==='dark'?'☀':'☾';b.setAttribute('aria-label',th==='dark'?'Light mode':'Dark mode')});
  };
 applySettings();
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='theme'){th=th==='dark'?'light':'dark';ls('kaju-theme',th);applySettings()}
  else if(a==='size')textSheet()
  else if(a==='more')testerMenu()});
 const FONTS=[['noto','Clear','Noto Sans'],['atkinson','Extra readable','Atkinson Hyperlegible'],['nunito','Soft and round','Nunito']];
 const LANGS=[['en','English','Kaju replies in English'],['hinglish','Hinglish','Hindi words in English letters'],['hi','हिन्दी','देवनागरी में जवाब']];
 window.textSheet=()=>sheet('Text and language',b=>{const draw=()=>{b.innerHTML=`<span class="lbl">Text size</span><div class="segs">${['Normal','Large','Extra large'].map((t,i)=>`<button data-sz="${i}" class="${sz===i?'on':''}" aria-pressed="${sz===i}" style="font-size:${[1,1.19,1.38][i]}rem">${t}</button>`).join('')}</div>
  <span class="lbl">Letters</span>${FONTS.map(([k,n,f])=>`<button class="fpick${fo===k?' on':''}" data-fo="${k}" aria-pressed="${fo===k}" style="font-family:'${f}',sans-serif"><b>${n}</b><small>Aa Bb 123</small></button>`).join('')}
  ${typeof RULES==='function'?`<span class="lbl">Kaju talks in</span><div class="segs">${LANGS.map(([k,n,s])=>`<button data-lg="${k}" class="${LANG()===k?'on':''}" aria-pressed="${LANG()===k}" title="${s}">${n}</button>`).join('')}</div>`:''}
  <p class="prev">${({hi:'नमस्ते! आपकी गोवा की फ़्लाइट शनिवार सुबह 7:40 बजे है।',hinglish:'Namaste! Aapki Goa flight Saturday subah 7:40 baje hai.'})[LANG()]||'Namaste! Your flight to Goa leaves at 7:40 am on Saturday.'}</p>`;
  b.querySelectorAll('[data-sz]').forEach(x=>x.onclick=()=>{sz=+x.dataset.sz;ls('kaju-size',sz);applySettings();draw()});
  b.querySelectorAll('[data-fo]').forEach(x=>x.onclick=()=>{fo=x.dataset.fo;ls('kaju-font',fo);applySettings();draw()});
  b.querySelectorAll('[data-lg]').forEach(x=>x.onclick=()=>{ls('kaju-lang',x.dataset.lg);log('lang',x.dataset.lg);draw()})};draw()},'<button class="cta" onclick="closeSheet()" style="margin-top:12px">Done</button>')})();
function testerMenu(){const s=sheet('Tester tools',b=>{b.innerHTML=`<p class="hint">Only for testing. Real users won't see this.</p><span class="lbl">At payment, what should happen?</span>${MODES.map((m,i)=>choiceHTML(i,m,'','',MODE===i)).join('')}
 <span class="lbl">Feedback for Yogin</span><textarea id="fbt" placeholder="What was confusing, slow or missing?"></textarea><button class="btn2" id="fbc" style="margin-top:8px">Copy feedback + my taps</button>`;
 b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{MODE=+x.dataset.c;log('test',MODES[MODE]);b.querySelectorAll('[data-c]').forEach(y=>y.classList.toggle('on',y===x))});
 b.querySelector('#fbc').onclick=()=>{const ta=b.querySelector('#fbt');const txt='FEEDBACK: '+ta.value+'\n\nSESSION ('+document.title+'):\n'+LOG.map(l=>l.t+' '+l.e+' '+JSON.stringify(l.d===undefined?'':l.d)).join('\n');log('feedback',ta.value);ta.value=txt;ta.select();try{navigator.clipboard.writeText(txt)}catch(e){}b.querySelector('#fbc').textContent='Copied. Paste it to Yogin.'}},`<button class="cta" id="rst">Start over</button>`);
 s.querySelector('#rst').onclick=()=>{closeSheet();startApp()}}
