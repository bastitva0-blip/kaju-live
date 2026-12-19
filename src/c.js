// C · the trip part. Kaju (Claude when available, else a local rule agent) answers each turn with
// {say, set, a2ui}: words, the slots it understood, and ONE A2UI v1.0 surface built from the Kaju catalog.
// The page renders that surface with its own components; taps come back as A2UI events.
const CAT='kaju:flight/v1';
const payApp=()=>window.KAJU_LIVE?(window.KAJU_PROFILE?.apps?.pay?.[0]||null):'GPay';
let AI=null,AIMODE='local',HIST=[],ASK={who:false,trip:false,goa:false},SURF=0,INTENT=false;
function renderCard(){} // C has no form card
const iso=d=>d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`:null;
const fromIso=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return null;const d=sod(new Date(+m[1],m[2]-1,+m[3]));return inRange(d)?d:null};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const setStat=()=>status(0,'Here to help');

// ---------- A2UI: build + render ----------
const surface=(components,dataModel)=>({version:'1.0',createSurface:{surfaceId:'s'+(++SURF),catalogId:CAT,components,dataModel:dataModel||{}}});
const KNOWN={Column:1,Row:1,Text:1,Button:1,CityPicker:1,DatePicker:1,PeoplePicker:1,TripSummary:1,OrderCard:1};
function valid(m){try{const c=m.createSurface.components;return m.version==='1.0'&&Array.isArray(c)&&c.length<40&&c.some(x=>x.id==='root')&&c.every(x=>KNOWN[x.component])}catch(e){return false}}
function renderSurface(m){
 const cs={};m.createSurface.components.forEach(c=>cs[c.id]=c);const dm=m.createSurface.dataModel||{};
 const val=v=>v&&typeof v==='object'&&v['@path']?v['@path'].split('/').filter(Boolean).reduce((o,k)=>o?.[k],dm):v;
 const host=document.createElement('div');host.className='card surf';host.dataset.surface=m.createSurface.surfaceId;
 const fire=(ev,label)=>{const ctx={};for(const k in ev.context||{})ctx[k]=val(ev.context[k]);act({name:ev.name,userMessage:label??ev.userMessage,context:ctx},host)};
 const build=(id,depth=0)=>{const c=cs[id];if(!c||depth>8)return document.createTextNode('');let el;
  switch(c.component){
   case 'Column':el=document.createElement('div');el.className='col';(c.children||[]).forEach(k=>el.appendChild(build(k,depth+1)));break;
   case 'Row':el=document.createElement('div');el.className='opts';(c.children||[]).forEach(k=>el.appendChild(build(k,depth+1)));break;
   case 'Text':el=document.createElement('p');el.className=c.variant==='hint'?'hint':'stx';el.textContent=val(c.text);break;
   case 'Button':{el=document.createElement('button');el.className=c.variant==='primary'?'cta':'opt'+(c.variant==='secondary'?' sec':'');
    el.textContent=c.child&&cs[c.child]?val(cs[c.child].text):val(c.label);const ev=c.action?.event;if(ev)el.onclick=()=>fire(ev,el.textContent);break}
   case 'CityPicker':{el=document.createElement('div');el.className='cities';const near=addD(TODAY,7);
    (c.cities||[]).filter(x=>byCode(x)&&x!==S.from).slice(0,6).forEach(code=>{const lo=Math.min(...genFlights(S.from||HOME,code,near).all.map(f=>f.price));
     const b=document.createElement('button');b.className='city2';b.innerHTML=`<b>${esc(cname(code))}</b><small>${esc(byCode(code)[2])} airport${c.showPrices?' · from '+inr(lo)+' each':''}</small>`;
     b.onclick=()=>fire({name:'set',context:{to:code}},cname(code));el.appendChild(b)});
    const o=document.createElement('button');o.className='city2 other';o.innerHTML='<b>Other city</b><small>Search</small>';
    o.onclick=()=>{pickCity('to',true);AFTER=()=>{if(S.to){userSays(cname(S.to));finish(host,cname(S.to));step(praise())}}};el.appendChild(o);break}
   case 'DatePicker':{el=document.createElement('div');el.className='opts';const key=c.target==='ret'?'ret':'going';
    (c.dates||[]).map(fromIso).filter(Boolean).filter(d=>key!=='ret'||!S.going||d>=S.going).slice(0,4).forEach(d=>{const b=document.createElement('button');b.className='opt';b.textContent=(+d===+addD(TODAY,1)?'Tomorrow, ':'')+fmt(d);b.onclick=()=>fire({name:'set',context:{[key]:iso(d)}},b.textContent);el.appendChild(b)});
    const o=document.createElement('button');o.className='opt sec';o.textContent='📅 Pick a date';
    o.onclick=()=>{calendar(key);AFTER=()=>{const d=S[key];if(d){userSays(fmt(d));finish(host,fmt(d));step()}}};el.appendChild(o);break}
   case 'PeoplePicker':{el=document.createElement('div');el.className='opts';
    [['Just me',1],['2 of us',2],['3 of us',3],['4 of us',4]].forEach(([l,n])=>{const b=document.createElement('button');b.className='opt';b.textContent=l;b.onclick=()=>fire({name:'set',context:{adults:n,kids:0,infants:0}},l);el.appendChild(b)});
    const o=document.createElement('button');o.className='opt sec';o.textContent='With children or babies';
    o.onclick=()=>{pickWho();AFTER=()=>{ASK.who=true;userSays(whoText());finish(host,whoText());step()}};el.appendChild(o);break}
   case 'TripSummary':{el=document.createElement('div');el.innerHTML=`<div class="tsum"><div data-edit="to"><b>${esc(cname(S.from))} → ${esc(cname(S.to))}</b><small>${esc(byCode(S.from)?.[0]||'')} → ${esc(byCode(S.to)?.[0]||'')}</small></div>
     <div data-edit="going"><b>${esc(fmt(S.going))}${S.trip==='return'?' – '+esc(fmt(S.ret)):''}</b><small>${S.trip==='return'?'Return trip':'One way'}</small></div><div data-edit="who"><b>${esc(whoText())}</b><small>${S.when||S.nonstop?esc([S.when,S.nonstop&&'non-stop'].filter(Boolean).join(', ')+' first'):'Who is going'}</small></div></div>`;
    el.querySelectorAll('[data-edit]').forEach(r=>{r.setAttribute('role','button');r.tabIndex=0;r.insertAdjacentHTML('beforeend','<span class="chg">Change</span>');r.onclick=()=>fire({name:'edit',context:{what:r.dataset.edit}},'Change '+({to:'the city',going:'the date',who:'who is going'})[r.dataset.edit])});break}
   case 'OrderCard':{el=document.createElement('div');const items=(Array.isArray(c.items)?c.items:[]).slice(0,12).map(i=>({n:String(i.name||'').slice(0,60),q:Math.max(1,Math.min(20,+i.qty||1)),p:Math.max(0,Math.round(+i.price||0))}));
    const fee=Math.max(0,Math.round(+c.fee||0)),total=items.reduce((t,i)=>t+i.q*i.p,0)+fee;
    el.innerHTML=`<div class="ocard"><div class="ohead"><b></b><small></small></div>${items.map(i=>`<div class="pr"><span>${esc(i.n)}${i.q>1?' × '+i.q:''}</span><span>${inr(i.q*i.p)}</span></div>`).join('')}${fee?`<div class="pr"><span>${esc(String(c.feeLabel||T('Delivery fee','Delivery charge','डिलीवरी शुल्क')).slice(0,30))}</span><span>${inr(fee)}</span></div>`:''}<div class="pr tot"><span>${T('Total','Total','कुल')}</span><span>${inr(total)}</span></div><p class="hint"></p>${!total?'':payApp()?`<button class="cta">${T(`Confirm · Pay ${inr(total)} with ${esc(payApp())}`,`Confirm karein · ${inr(total)} ${esc(payApp())} se`,`पक्का करें · ${inr(total)} ${esc(payApp())} से`)}</button>`:`<button class="cta" data-conn>${T('Connect a payment app to pay','Pay karne ke liye payment app jodiye','भुगतान के लिए पेमेंट ऐप जोड़िए')}</button>`}</div>`;
    el.querySelector('.ohead b').textContent=String(c.title||'Your order').slice(0,60);el.querySelector('.ohead small').textContent=String(c.from||'').slice(0,60);el.querySelector('.hint').textContent=c.eta?String(c.eta).slice(0,60):'';
    if(total)el.querySelector('.cta').onclick=()=>!payApp()?window.kajuConnect?.('pay'):fire({name:'order',context:{title:String(c.title||'Order').slice(0,60),total,eta:String(c.eta||'').slice(0,60)}},'Confirm order');break}
   default:el=document.createTextNode('')}
  return el};
 host.appendChild(build('root'));
 if(!window.KAJU_LIVE){const d=document.createElement('details');d.className='a2';d.innerHTML='<summary>A2UI</summary><pre></pre>';d.querySelector('pre').textContent=JSON.stringify(m,null,1);host.appendChild(d);}
 chat.appendChild(host);setTimeout(()=>chat.scrollTo({top:chat.scrollHeight,behavior:'smooth'}),30);return host}
let AFTER=null;
// pickers in core.js call changed() when done
function changed(){if(AFTER){const f=AFTER;AFTER=null;f()}}
function afterCity(){if(S.from&&S.to&&S.from===S.to){S.to=null;kaju('From and to are the same city. Where are you flying to?');return}changed()}
function finish(host){if(host&&host.isConnected)host.remove()} // the user's reply bubble replaces the answered question
function userSays(t){HIST.push({role:'user',content:t});msg('u',t)}
function kajuSays(t,d){HIST.push({role:'assistant',content:t});return kaju(t,d)}

// ---------- the local agent: which question comes next ----------
const PRAISE=['Excellent choice!','{c}, lovely!','Great pick, {c} it is!'];
const praise=()=>S.to?PRAISE[hash(S.to)%PRAISE.length].replace('{c}',cname(S.to))+(intl(S.to)?' This is an international flight, so everyone needs a passport valid for 6 months.':''):'';
function nextTurn(p=''){p=p?p+' ':'';const btn=(id,label,ev,variant)=>[{id,component:'Button',child:id+'t',variant,action:{event:ev}},{id:id+'t',component:'Text',text:label}];
 if(!INTENT&&!S.to)return{say:T(`Namaste ${uname()}! What would you like to do?`,`Namaste ${uname()}! Aaj kya karna hai?`,`नमस्ते ${uname()}! आज आपके लिए क्या करूँ?`),ui:surface([{id:'root',component:'Row',children:['f','o','g','c']},
  ...btn('f',T('✈️ Book a flight','✈️ Flight book karo','✈️ फ़्लाइट बुक करें'),{name:'reply',userMessage:'Book a flight'}),...btn('o',T('🍲 Order food','🍲 Khana mangao','🍲 खाना मँगाएँ'),{name:'reply',userMessage:'Order food'},'secondary'),
  ...btn('g',T('🛒 Groceries','🛒 Ration','🛒 राशन'),{name:'reply',userMessage:'Groceries'},'secondary'),...btn('c',T('🚕 Book a cab','🚕 Cab bulao','🚕 कैब बुलाएँ'),{name:'reply',userMessage:'Book a cab'},'secondary')])};
 if(!S.to)return{say:p+'Where would you like to fly? Here are your usual places, or tell me any city.',ui:surface([{id:'root',component:'CityPicker',cities:RECENT.map(x=>x[1])}])};
 if(S.to==='GOI'&&!ASK.goa)return{say:p+'Goa has two airports. Which one is closer to where you are staying?',ui:surface([{id:'root',component:'Column',children:['cp','h']},{id:'cp',component:'CityPicker',cities:['GOI','GOX'],showPrices:true},{id:'h',component:'Text',variant:'hint',text:'Dabolim is near Panjim and South Goa. Mopa is in North Goa, about 40 km from Dabolim.'}])};
 if(!S.going){let sat=addD(TODAY,1);while(sat.getDay()!==6)sat=addD(sat,1);
  return{say:p+`When do you want to go to ${cname(S.to)}?`,ui:surface([{id:'root',component:'DatePicker',target:'going',dates:[iso(addD(TODAY,1)),iso(sat),iso(addD(sat,7))]}])}}
 if(!ASK.who)return{say:p+'Who is going?',ui:surface([{id:'root',component:'PeoplePicker'}])};
 if(!ASK.trip)return{say:p+`Coming back from ${cname(S.to)} too?`,ui:surface([{id:'root',component:'Row',children:['o','r']},
  ...btn('o','No, one way',{name:'set',context:{trip:'one'}}),...btn('r','Yes, return trip',{name:'set',context:{trip:'return'}})])};
 if(S.trip==='return'&&!S.ret)return{say:p+'When are you coming back?',ui:surface([{id:'root',component:'DatePicker',target:'ret',dates:[2,4,7].map(k=>iso(addD(S.going,k)))}])};
 return{say:p+'All set. Shall I find flights?',ui:surface([{id:'root',component:'Column',children:['sum','row']},{id:'sum',component:'TripSummary'},{id:'row',component:'Row',children:['go','ch']},
  ...btn('go','Find flights',{name:'find'},'primary'),...btn('ch','Change something',{name:'reply',userMessage:'I want to change something'},'secondary')])}}

// apply slots from either agent; only known values get through
const toCode=v=>{if(!v)return null;if(byCode(v))return v;const q=String(v).toLowerCase().trim();const c=CITIES.find(c=>c[1].toLowerCase()===q||c[3].includes(q));return c?c[0]:null};
const fixDate=s=>{const d=fromIso(s);if(d)return iso(d);const m=/^(\d{4})(-\d\d-\d\d)$/.exec(s||'');return m&&fromIso((+m[1]+1)+m[2])?(+m[1]+1)+m[2]:s};
function applySet(x){if(!x||typeof x!=='object')return [];x={...x,to:toCode(x.to)||x.to,from:toCode(x.from)||x.from,going:fixDate(x.going),ret:fixDate(x.ret)};const ch=[];const put=(k,v)=>{if(v!==undefined&&v!==null&&(v instanceof Date&&S[k] instanceof Date?+v!==+S[k]:S[k]!==v)){S[k]=v;ch.push(k)}};
 if(byCode(x.to)){put('to',x.to);if(x.to==='GOX'||x.airportChosen)ASK.goa=true}if(byCode(x.from)){put('from',x.from);S.fromGuess=false}
 if(x.going){const d=fromIso(x.going);if(d)put('going',d)}
 if(x.trip==='one'||x.trip==='return'){put('trip',x.trip);ASK.trip=true;if(x.trip==='one')S.ret=null}
 if(x.ret){const d=fromIso(x.ret);if(d&&(!S.going||d>=S.going)){put('ret',d);S.trip='return';ASK.trip=true}}
 const n=k=>Number.isInteger(x[k])&&x[k]>=0&&x[k]<=9;
 if(n('adults')&&x.adults>=1){const a=x.adults,k=n('kids')?x.kids:0,i=n('infants')?x.infants:0;if(a+k<=9&&i<=a){put('adults',a);S.kids=k;S.infants=i;ASK.who=true}}
 if(Array.isArray(x.names))S.names=x.names.filter(v=>['You','Papa','Mummy','Daughter'].includes(v));
 if(Array.isArray(x.names))S.names.filter(r=>r!=='You').forEach(r=>{const a=x.ages?.[r],p=PEOPLE.find(q=>q.r===r);if(!p)PEOPLE.push({n:r,r,age:(a||(r==='Daughter'?19:r==='Papa'?65:60))});else if(Number.isInteger(a)&&a>=1&&a<=120)p.age=a});
 if(['Early morning','Morning','Afternoon','Evening','Night'].includes(x.when))put('when',x.when);
 if(x.nonstop===true)put('nonstop',true);
 if(x.to||x.from||x.going)INTENT=true;
 if(S.from&&S.from===S.to){S.to=null}
 return ch}

function localTurn(text){const t=text.toLowerCase(),r=understand(text);const set={};
 if(r.to&&!r.to.noair)set.to=r.to.code;if(r.from&&!r.from.noair)set.from=r.from.code;
 if(r.going?.date)set.going=iso(r.going.date);if(r.ret?.date)set.ret=iso(r.ret.date);if(r.trip)set.trip=r.trip;
 if(r.who){set.adults=r.who.adults;set.kids=r.who.kids;set.infants=r.who.infants;if(r.who.names)set.names=r.who.names}
 if(r.addMe){set.adults=S.adults+1;set.names=['You',...(S.names||[]).filter(x=>x!=='You')]}
 if(r.when)set.when=r.when;if(r.nonstop)set.nonstop=true;
 if(r.intent||/flight|fly|ticket/.test(t))INTENT=true;
 if(r.to?.noair){const n=NOAIR[r.to.noair];return{say:`There's no airport in ${r.to.noair[0].toUpperCase()+r.to.noair.slice(1)}. The nearest is ${n[0]}, ${n[2]}. Shall I use that?`,set:{},ui:surface([{id:'root',component:'CityPicker',cities:[n[1]]}])}}
 if(/\b(food|snack|grocer|cab|taxi|khana|order)\b/.test(t)&&!r.to)return{say:window.KAJU_LIVE?"My AI brain is offline right now, so I can only book flights. Please try again in a minute.":"In this test I can only book flights. Want to plan a trip?",set:{},ui:surface([{id:'root',component:'Row',children:['y']},{id:'y',component:'Button',child:'yt',action:{event:{name:'reply',userMessage:'Book a flight'}}},{id:'yt',component:'Text',text:'✈️ Yes, book a flight'}])};
 if(!r.to&&!S.to&&/\b(somewhere|anywhere|holiday|vacation|trip|ghoom\w*|ghum\w*|chutti|ideas?|suggest|explore|weekend|bahar|getaway)\b/.test(t)){INTENT=true;
  return{say:`Lovely! A few ideas from ${cname(HOME)},`+' with the lowest fare next week:',set,ui:surface([{id:'root',component:'CityPicker',cities:['GOI','JAI','DEL','BOM','BLR','IXC'],showPrices:true}])}}
 if(r.going?.vague){return{say:'Which day works?',set,ui:surface([{id:'root',component:'DatePicker',target:'going',dates:r.going.vague.map(iso)}])}}
 if(r.going?.bad){S.going=null;return{say:'That date has passed or does not exist. Please pick a day.',set,ui:surface([{id:'root',component:'DatePicker',target:'going',dates:[iso(addD(TODAY,1)),iso(addD(TODAY,2))]}])}}
 if(r.who&&r.who.adults+r.who.kids>9)return{say:'I can book up to 9 people at once. Shall we start with 9?',set:{},ui:null};
 const faq=FAQ.find(([re])=>re.test(t));if(faq&&!Object.keys(set).length)return{say:faq===FAQ[0]&&M&&M.fl?.[0]&&M.sel?.[0]?`With the cheaper fare you get back ${inr(Math.max(0,base(M.sel[0],0,'saver')-3500))} of ${inr(base(M.sel[0],0,'saver'))} each if you cancel. With the flexible fare you get back ${inr(base(M.sel[0],0,'flexi')-1500)} each.`:faq[1],set,ui:null,again:true};
 if(!S.to&&INTENT&&!Object.keys(set).length&&/^[a-z ]{3,30}$/.test(t.trim()))return{say:`I couldn't find an airport for "${text.trim()}". Tap Other city to search, or tell me the nearest big city.`,set,ui:null,again:true};
 if(!Object.keys(set).length&&!INTENT)return{say:"Sorry, I didn't get that. I can book flights for you.",set,ui:null,again:true};
 if(Object.keys(set).length)INTENT=true;
 return{say:null,set,ui:null}}

const FAQ=[
 [/\b(cancel|refund|paisa wapas|wapas)\b/,'It depends on the fare. With the cheaper fare, little or nothing comes back if you cancel. With the flexible fare, most of your money comes back in 5 to 7 days. I show exactly how much on each fare before you pay.'],
 [/\b(safe|secure|fraud|bharosa|money cut|paise kat)\b/,'Yes, it is safe. You pay in your own UPI app, and nothing is taken until you approve there. If money is taken and no ticket comes, you get a full refund in 3 working days.'],
 [/\b(bag|luggage|saman|samaan|suitcase|kg)\b/,'Most fares include a 15 kg check-in bag and a 7 kg cabin bag for each person. I will tell you if a flight has no check-in bag.'],
 [/\b(senior|discount|concession|student|army|defence)\b/,'Seniors over 60 and students get a cheaper fare. I add it by myself when you choose the people. Just carry age proof or a student ID.'],
 [/\b(hidden|extra charge|convenience fee)\b/,'No hidden charges. The price I show is for everyone, with taxes. If anything changes, I will tell you first.']];
// ---------- Claude as Kaju ----------
const T=(e,g,h)=>({hinglish:g,hi:h}[window.LANG?.()]||e);
const LANGRULE=()=>({hi:'Always reply in simple, everyday Hindi in Devanagari script, even if the user types English (keep city, airline and app names, numbers and prices as they are; button labels in Hindi too),',hinglish:'Always reply in simple Hinglish: everyday Hindi written in English letters, mixed with common English words like flight, ticket, order (button labels in Hinglish too),'}[LANG()]||'Always reply in simple English, even if the user types Hindi or Hinglish,');
const RULES=()=>`You are Kaju, a warm voice assistant for Indians over 40 who can help with anything: flights, food, groceries, cabs, bills and medicines. Only start a flight booking when the user clearly asks to fly or travel. Stay on the task in progress: after a cab, food or bill question, short answers like "haan", "book karo" or "ghar se" belong to that task, never a flight. Every reply must move the task forward; never just repeat the user's words. For a greeting, small talk or a question that is not a task ("hello", "how are you", a joke), set intent "chat", set nothing, a2ui null, and reply warmly in one short line, then offer help, e.g. "I'm doing well, thank you! I can help you with anything: flights, food, groceries, cabs or bills. What do you need?". ${LANGRULE()} short: one or two sentences, max 30 words. Ask ONE thing at a time in this order: destination, going date, who is going, one way or return, return date. Never ask what you already know. Today is ${iso(TODAY)}. Next 14 days: ${Array.from({length:14},(_,i)=>{const d=addD(TODAY,i);return d.toLocaleDateString('en-GB',{weekday:'short'})+' '+iso(d)}).join(', ')} (use these for words like tomorrow, next Friday). "adults" counts only grown-ups including the user ("me, husband and 2 kids" = adults 2, kids 2). When the user books for parents or family, set "names" to exactly who flies (leave out "You" if the user isn't flying, e.g. "for my parents" means names ["Papa","Mummy"], adults 2), and put any ages they mention in "ages". Map time words to "when": evening/evng/shaam -> "Evening", subah/morning -> "Morning", raat/night -> "Night", dopahar/afternoon -> "Afternoon". The user is ${uname()}. Home city: ${cname(HOME)} (${HOME}). Saved people: ${PEOPLE0.map(p=>`${p.n.split(' ')[0]} (${p.r}, ${p.age}${p.student?', student':''})`).join(', ')}.
Cities you can book (IATA): ${CITIES.map(c=>c[0]+' '+c[1]).join(', ')}. Places without airport (use the nearest): ${Object.entries(NOAIR).map(([k,v])=>k+' -> '+v[1]).join(', ')}. International flights need a passport for everyone.
${window.KAJU_LIVE?LIVE_RULES():'If the user wants food/groceries/cab, say you can only do flights in this test.'} If they are vague ("somewhere", "holiday"), suggest 4-6 cities with a CityPicker (showPrices true). If they give a past or impossible date, ask again with a DatePicker. Max 9 people, one baby per adult. Never invent prices or flights. Goa has two airports: GOI Dabolim (Panjim, South Goa) and GOX Mopa (North Goa); if the user only says Goa, set to GOI and the app will ask which one.
If the user asks a question, answer it briefly from these facts and then repeat your pending question: ${FAQ.map(f=>f[1]).join(' ')}
Return ONLY JSON: {"say":string,"set":{"to"?:IATA,"from"?:IATA,"going"?:"YYYY-MM-DD","ret"?:"YYYY-MM-DD","trip"?:"one"|"return","adults"?:int,"kids"?:int,"infants"?:int,"names"?:["You"|"Papa"|"Mummy"|"Daughter"],"ages"?:{"Papa"?:int,"Mummy"?:int,"Daughter"?:int},"when"?:"Early morning"|"Morning"|"Afternoon"|"Evening"|"Night","nonstop"?:bool},"intent":"flight"|"other"|"chat"|"unclear","a2ui":null|A2UI}
A2UI is a v1.0 message {"version":"1.0","createSurface":{"surfaceId":"x","catalogId":"${CAT}","components":[...flat list, one with id "root"...],"dataModel":{}}}. Catalog components (use only these):
- {"id","component":"Column","children":[ids]} / {"id","component":"Row","children":[ids]}
- {"id","component":"Text","text":string,"variant"?:"hint"}
- {"id","component":"Button","child":textId,"variant"?:"primary"|"secondary","action":{"event":{"name":"reply","userMessage":string}}}   (tapping sends userMessage as the user's reply)
- {"id","component":"CityPicker","cities":[IATA...],"showPrices"?:bool}
- {"id","component":"DatePicker","target":"going"|"ret","dates":["YYYY-MM-DD", up to 4]}
- {"id","component":"PeoplePicker"}
- {"id","component":"TripSummary"}  (shows the filled trip)${window.KAJU_LIVE?ORDER_DOC:''}
Set a2ui to the ONE surface for your question, or null when the next question is the standard one (the app then shows its default surface).`;
async function claudeTurn(text){const state={from:S.from,to:S.to,going:iso(S.going),trip:ASK.trip?S.trip:null,ret:iso(S.ret),who:ASK.who?{adults:S.adults,kids:S.kids,infants:S.infants}:null,when:S.when,nonstop:S.nonstop,...(M&&M.sel?.[0]?{refundIfCancelled:{cheaperFare:inr(Math.max(0,base(M.sel[0],0,'saver')-3500))+' back of '+inr(base(M.sel[0],0,'saver'))+' each',flexibleFare:inr(base(M.sel[0],0,'flexi')-1500)+' back each'}}:{})};
 const input=`${RULES()}\n\nCurrent trip state: ${JSON.stringify(state)}${state.refundIfCancelled?' (for refund questions quote refundIfCancelled exactly)':''}\nConversation so far:\n${HIST.slice(-10).map(h=>h.role+': '+h.content).join('\n')}\n\nUser just said: ${JSON.stringify(text)}${LANG()!=='en'?'\nLANGUAGE, most important: '+LANGRULE()+' This applies to "say" and to every title and label you write.':''}\nReturn the JSON now.`;
 const v=await Promise.race([AI.json(input,{modelTier:'default',cache:false}),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),25000))]);if(!v||typeof v!=='object')throw new Error('bad json');return v}

// ---------- turn loop ----------
async function step(prefix='',sayOverride=null,uiOverride=null){const n=nextTurn(prefix);const say=sayOverride||n.say;
 const ui=uiOverride&&valid(uiOverride)?uiOverride:n.ui;const known=nextKey();
 if(sayOverride&&uiOverride===null&&known==='find'&&!/flight/i.test(sayOverride)){/* keep Claude's words, add summary */}
 await kajuSays(say);renderSurface(ui);status(1,'Trip details')}
const nextKey=()=>!S.to?'to':!S.going?'going':!ASK.who?'who':!ASK.trip?'trip':S.trip==='return'&&!S.ret?'ret':'find';
const stepName=()=>({to:'Where to',going:'When',who:'Who is going',trip:'One way or return',ret:'Coming back',find:'Ready to search'})[nextKey()];
function closeOpen(){chat.querySelectorAll('.card.surf').forEach(h=>{if(h.isConnected&&!h.querySelector('.ocard'))h.remove()})}
let thinking=false,AIFAIL=false;
const say0=v=>typeof v.say==='string'?v.say.slice(0,300):'';
async function send(text){text=(text||'').trim();if(!text||thinking)return;thinking=true;closeOpen();userSays(text);const searched=!!M;
 try{let say=null,ui=null,ch=[];
  if(AI){const dots=document.createElement('div');dots.className='m k dots';dots.innerHTML='<span></span><span></span><span></span>';chat.appendChild(dots);
   let local=false;try{const v=await claudeTurn(text).catch(e=>{log('ai_retry',e.message);return claudeTurn(text)});if(v.intent!=='flight'&&v.intent!=='other'&&(INTENT||S.to)&&M){dots.remove();await kajuSays(say0(v)||T('Your flight choices are still here.','Aapki flight wahi hai.','आपकी फ़्लाइट वहीं है।'));return}
   if(v.intent!=='flight'&&v.intent!=='other'&&!INTENT&&!S.to){dots.remove();await kajuSays(say0(v)||T('I can help you with anything: flights, food, groceries, cabs or bills. What do you need?','Main aapki har kaam mein madad kar sakta hoon: flight, khana, grocery, cab ya bill. Bataiye kya chahiye?','मैं हर काम में मदद कर सकता हूँ: फ़्लाइट, खाना, राशन, कैब या बिल। बताइए क्या चाहिए?'));renderSurface(nextTurn().ui);return}
   const nt=v.set&&toCode(v.set.to)||v.set?.to;if(S.to&&byCode(nt)&&nt!==S.to&&(ASK.who||S.going)){dots.remove();const old=cname(S.to),nw=cname(nt);
    await kajuSays(T(`You are booking ${old}. Start a new trip to ${nw}, or change this one?`,`Abhi ${old} ki booking chal rahi hai. ${nw} ki nayi trip banaun, ya isi ko badlun?`,`अभी ${old} की बुकिंग चल रही है। ${nw} की नई यात्रा बनाऊँ, या इसी को बदलूँ?`));
    const b=(id,l,ev,vr)=>[{id,component:'Button',child:id+'t',variant:vr,action:{event:ev}},{id:id+'t',component:'Text',text:l}];
    renderSurface(surface([{id:'root',component:'Row',children:['n','c']},...b('n',T(`New trip to ${nw}`,`${nw} ki nayi trip`,`${nw} की नई यात्रा`),{name:'newtrip',userMessage:`New trip to ${nw}`,context:{to:nt}}),...b('c',T(`Change to ${nw}`,`Isi ko ${nw} karo`,`इसी को ${nw} करें`),{name:'set',userMessage:`Change to ${nw}`,context:{to:nt}},'secondary')]));return}
   ch=applySet(v.set);if(v.intent==='flight')INTENT=true;say=typeof v.say==='string'?v.say.slice(0,300):null;ui=v.a2ui||null;
    if(v.intent==='other'){dots.remove();await kajuSays(say||'In this test I can only book flights.');if(window.KAJU_LIVE){setStat();if(ui&&valid(ui)&&/OrderCard|Button|Picker/.test(JSON.stringify(ui)))renderSurface(ui)}else if(!S.to)renderSurface(nextTurn().ui);return}}
   catch(e){log('ai_fail',e.code||e.message);local=true;if(!window.KAJU_LIVE){AI=null;AIMODE='local';setStat()}}
   dots.remove();if(local)AIFAIL=true}
  if(!AI||AIFAIL){AIFAIL=false;const r=localTurn(text);ch=applySet(r.set);if(r.ui){await kajuSays(r.say);renderSurface(r.ui);return}if(r.again){await kajuSays(r.say);if(!M)renderSurface(nextTurn().ui);return}}
  if(searched&&M&&ch.length&&nextKey()==='find'){const what=[ch.includes('going')&&'date to '+fmt(S.going),ch.includes('adults')&&whoText().toLowerCase(),ch.includes('to')&&'city to '+cname(S.to)].filter(Boolean);
   await kajuSays(`Changed ${what.join(', ')||'that'}. Your other choices stay. Searching again.`);return doSearch()}
  await step(ch.includes('to')?praise():'',say,ui)}
 catch(e){log('turn_fail',String(e));chat.querySelectorAll('.dots').forEach(d=>d.remove());await kajuSays("Sorry, I got stuck there. Let's continue.");renderSurface(nextTurn().ui)}
 finally{thinking=false}}
async function act(ev,host){log('a2ui_event',ev);
 if(ev.name==='reply'){finish(host);return send(ev.userMessage)}
 if(ev.name==='newtrip'){finish(host);userSays(ev.userMessage);fresh();M=null;ASK={who:false,trip:false,goa:false};applySet(ev.context);INTENT=true;return step(praise())}
 if(ev.name==='find'){finish(host);userSays('Find flights');return doSearch()}
 if(ev.name==='order'){finish(host);userSays('Confirm order');const o=ev.context;await routeLoader(chat,'','',[`Opening ${payApp()}`,`Approve ${inr(o.total)} in ${payApp()}`,'Payment received','Order placed'],600);
  const d=document.createElement('div');d.className='sum';d.innerHTML='<span></span>';d.querySelector('span').textContent=`✓ ${o.title} · ${inr(o.total)} paid${o.eta?' · '+o.eta:''}`;chat.appendChild(d);
  HIST.push({role:'assistant',content:`[order placed: ${o.title}, ${inr(o.total)}]`});return kajuSays(`Done! ${inr(o.total)} paid for ${o.title}.${o.eta?' '+o.eta+'.':''} Anything else?`)}
 if(ev.name==='edit'){finish(host);userSays(ev.userMessage);const w=ev.context.what;if(w==='to'){S.to=null;ASK.goa=false}if(w==='going'){S.going=null;S.ret=null;if(S.trip==='return')ASK.trip=false}if(w==='who')ASK.who=false;return step()}
 if(ev.name==='set'){userSays(ev.userMessage);finish(host,ev.userMessage);const c=ev.context||{};if(c.to==='GOI'&&S.to==='GOI')ASK.goa=true;const ch=applySet(c);if('adults' in c)ASK.who=true;INTENT=true;
  if(M&&nextKey()==='find'){await kajuSays(`Changed. Searching again.`);return doSearch()}
  return step(ch.includes('to')?praise():'')}}

async function doSearch(){if(nextKey()!=='find')return step();chat.querySelectorAll('.mid').forEach(e=>e.remove());closeOpen();newTrip();status(2,'Finding flights');
 const l=M.legs[0];await routeLoader(chat,l.from,l.to,['Asking IndiGo, Air India, Akasa and SpiceJet',`Comparing ${30+hash(l.from+l.to)%30} flights`,'Choosing the best 3 for you'],550,'mid');
 pickFlight(0)}

function startApp(){chat.innerHTML='';fresh();closeSheet();M=null;PEOPLE=PEOPLE0.map(p=>({...p}));HIST=[];ASK={who:false,trip:false,goa:false};INTENT=false;SURF=0;setStat();
 if(!window.KAJU_LIVE){const s=document.createElement('div');s.className='sum';s.innerHTML='<span>✓ Snacks from Zepto · arriving in 8 min</span>';chat.appendChild(s)}
 const n=nextTurn();kajuSays(n.say,300).then(()=>renderSurface(n.ui))}

$('#form').onsubmit=e=>{e.preventDefault();const v=$('#inp').value;$('#inp').value='';send(v)};
if(!window.KAJU_LIVE)startApp();
if(window.KAJU_LIVE){AI={json:async input=>{const r=await fetch('/api/kaju',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:[{role:'system',content:input}]})});const j=await r.json();if(!r.ok)throw new Error(j.error||r.status);log('llm_ms',j.ms);return j.json}};AIMODE='claude';setStat()}
else (async()=>{try{if(window.claude&&typeof window.claude.use==='function'){const s=await window.claude.use('sample');if(s&&typeof s.json==='function'){AI=s;AIMODE='claude';setStat()}}}catch(e){}})();

// ---------- voice: speak to Kaju, Kaju speaks back, tapping the mic stops Kaju mid-sentence ----------
(()=>{if(window.KAJU_LIVE)return;const SR=window.SpeechRecognition||window.webkitSpeechRecognition,mic=$('#mic'),inp=$('#inp');let talk=false,rec=null;
 const speak=t=>{if(!talk||!window.speechSynthesis||!t)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[^\p{L}\p{N}\p{P}\s₹]/gu,''));u.lang='en-IN';u.rate=.95;
  const v=speechSynthesis.getVoices().find(v=>/en-IN|hi-IN/.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)};
 const k0=kaju;kaju=(t,d)=>k0(t,d).then(e=>{speak(t);return e});
 if(!SR)return;mic.hidden=false;
 mic.onclick=()=>{if(window.speechSynthesis)speechSynthesis.cancel();if(rec){rec.stop();return}
  talk=true;rec=new SR();rec.lang='en-IN';rec.interimResults=true;let final='';mic.classList.add('on');inp.placeholder='Listening…';
  rec.onresult=e=>{final='';let live='';for(const r of e.results)(r.isFinal?final+=r[0].transcript:live+=r[0].transcript);inp.value=final+live};
  rec.onerror=e=>{log('mic_error',e.error);if(e.error==='not-allowed'||e.error==='service-not-allowed')kaju('The microphone is blocked here. Please type instead.')};
  rec.onend=()=>{mic.classList.remove('on');inp.placeholder='Type or say anything';rec=null;const v=(final||inp.value).trim();inp.value='';if(v){log('voice',v);send(v)}};
  rec.start()}})();
