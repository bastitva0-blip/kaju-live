let HOME='LKO';const uname=()=>(window.KAJU_PROFILE?.name||'Rakesh').split(' ')[0];
const CITIES=[
['LKO','Lucknow','Chaudhary Charan Singh',['lucknow'],0],
['DEL','Delhi','Indira Gandhi (main)',['delhi','new delhi','dilli','dehli'],1],
['BOM','Mumbai','Chhatrapati Shivaji (main)',['mumbai','bombay','bambai'],1],
['BLR','Bengaluru','Kempegowda',['bengaluru','bangalore','banglore','bangaluru','bengaluru','blr'],0],
['HYD','Hyderabad','Rajiv Gandhi',['hyderabad','hydrabad'],0],
['MAA','Chennai','Chennai',['chennai','madras','chenai'],0],
['CCU','Kolkata','Netaji Subhas',['kolkata','calcutta','calcuta'],0],
['PNQ','Pune','Pune',['pune'],0],
['GOI','Goa','Dabolim',['goa'],0],
['GOX','North Goa','Mopa',['mopa','north goa'],0],
['JAI','Jaipur','Jaipur',['jaipur'],0],
['AMD','Ahmedabad','Sardar Vallabhbhai Patel',['ahmedabad','ahmdabad','amdavad'],0],
['PAT','Patna','Jay Prakash Narayan',['patna'],0],
['VNS','Varanasi','Lal Bahadur Shastri',['varanasi','banaras','kashi','varansi'],0],
['IXC','Chandigarh','Chandigarh',['chandigarh'],0],
['DED','Dehradun','Jolly Grant',['dehradun','mussoorie'],0],
['SXR','Srinagar','Sheikh ul-Alam',['srinagar','kashmir','shrinagar'],0],
['IXJ','Jammu','Jammu',['jammu'],0],
['IXL','Leh','Kushok Bakula Rimpochee',['leh','ladakh'],0],
['ATQ','Amritsar','Sri Guru Ram Dass Jee',['amritsar'],0],
['DHM','Dharamshala','Kangra (Gaggal)',['dharamshala','dharamsala','mcleodganj'],0],
['KUU','Kullu','Bhuntar',['kullu','bhuntar'],0],
['AYJ','Ayodhya','Maharishi Valmiki',['ayodhya'],0],
['GOP','Gorakhpur','Gorakhpur',['gorakhpur'],0],
['IXD','Prayagraj','Prayagraj',['prayagraj','allahabad'],0],
['AGR','Agra','Agra',['agra'],0],
['UDR','Udaipur','Maharana Pratap',['udaipur'],0],
['JDH','Jodhpur','Jodhpur',['jodhpur'],0],
['IDR','Indore','Devi Ahilya Bai Holkar',['indore'],0],
['BHO','Bhopal','Raja Bhoj',['bhopal'],0],
['NAG','Nagpur','Dr. Babasaheb Ambedkar',['nagpur'],0],
['RPR','Raipur','Swami Vivekananda',['raipur'],0],
['IXR','Ranchi','Birsa Munda',['ranchi'],0],
['BBI','Bhubaneswar','Biju Patnaik',['bhubaneswar','bhubaneshwar','puri'],0],
['GAU','Guwahati','Lokpriya Gopinath Bordoloi',['guwahati','gauhati','assam'],0],
['IXB','Bagdogra','Bagdogra',['bagdogra','siliguri'],0],
['IXA','Agartala','Maharaja Bir Bikram',['agartala'],0],
['IMF','Imphal','Bir Tikendrajit',['imphal'],0],
['BDQ','Vadodara','Vadodara',['vadodara','baroda'],0],
['STV','Surat','Surat',['surat'],0],
['RAJ','Rajkot','Rajkot',['rajkot'],0],
['IXU','Aurangabad','Aurangabad',['aurangabad','sambhajinagar'],0],
['SAG','Shirdi','Shirdi',['shirdi'],0],
['COK','Kochi','Cochin',['kochi','cochin','kerala'],0],
['TRV','Thiruvananthapuram','Trivandrum',['thiruvananthapuram','trivandrum'],0],
['IXE','Mangaluru','Mangaluru',['mangaluru','mangalore'],0],
['CJB','Coimbatore','Coimbatore',['coimbatore'],0],
['IXM','Madurai','Madurai',['madurai'],0],
['TIR','Tirupati','Tirupati',['tirupati','tirumala'],0],
['VTZ','Visakhapatnam','Visakhapatnam',['visakhapatnam','vizag'],0],
['VGA','Vijayawada','Vijayawada',['vijayawada'],0],
['IXZ','Port Blair','Veer Savarkar',['port blair','andaman'],0],
['CMB','Colombo','Bandaranaike',['colombo','sri lanka','srilanka','shri lanka'],0,1],
['DXB','Dubai','Dubai International',['dubai'],0,1],
['KTM','Kathmandu','Tribhuvan',['kathmandu','nepal'],0,1],
['BKK','Bangkok','Suvarnabhumi',['bangkok','thailand'],0,1],
['SIN','Singapore','Changi',['singapore'],0,1],
['MLE','Maldives','Velana (Male)',['maldives'],0,1],
['KUL','Kuala Lumpur','Kuala Lumpur',['kuala lumpur','malaysia'],0,1],
['LHR','London','Heathrow',['london'],0,1]];
const NOAIR={mathura:['Delhi (DEL)','DEL','about 3 hours by road'],rishikesh:['Dehradun (DED)','DED','about 45 min by road'],haridwar:['Dehradun (DED)','DED','about 1 hour by road'],manali:['Kullu (KUU)','KUU','about 1.5 hours by road'],katra:['Jammu (IXJ)','IXJ','about 2 hours by road'],'vaishno devi':['Jammu (IXJ)','IXJ','about 2 hours by road to Katra'],gulmarg:['Srinagar (SXR)','SXR','about 1.5 hours by road'],pahalgam:['Srinagar (SXR)','SXR','about 2.5 hours by road'],darjeeling:['Bagdogra (IXB)','IXB','about 3 hours by road'],gangtok:['Bagdogra (IXB)','IXB','about 4 hours by road'],ooty:['Coimbatore (CJB)','CJB','about 3 hours by road'],munnar:['Kochi (COK)','COK','about 4 hours by road'],shimla:['Chandigarh (IXC)','IXC','about 3 hours by road'],kedarnath:['Dehradun (DED)','DED','then road and trek'],rameswaram:['Madurai (IXM)','IXM','about 3.5 hours by road']};
const intl=c=>!!byCode(c)?.[5];
const byCode=c=>CITIES.find(x=>x[0]===c);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL=['january','february','march','april','may','june','july','august','september','october','november','december'];
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const sod=d=>{d=new Date(d);d.setHours(0,0,0,0);return d};
const TODAY=sod(new Date());
const MAXD=(()=>{const d=new Date(TODAY);d.setMonth(d.getMonth()+11);return d})();
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return sod(x)};
const fmt=d=>d?DOW[d.getDay()]+', '+d.getDate()+' '+MON[d.getMonth()]:'';
const inRange=d=>d>=TODAY&&d<=MAXD;
const $=s=>document.querySelector(s);
const chat=$('#chat');
let S,LOG,STYLE='B';
function fresh(){S={when:'',nonstop:false,names:null,from:HOME,fromGuess:true,to:null,going:null,trip:'one',ret:null,adults:1,kids:0,infants:0,cardEl:null,searched:false};LOG=[]}
fresh();
const log=(t,d)=>{LOG.push({t:new Date().toISOString().slice(11,19),e:t,d});try{localStorage.setItem('kaju-entry-log',JSON.stringify(LOG))}catch(e){}};
function scroll(){chat.scrollTop=chat.scrollHeight}
function msg(cls,t){const e=document.createElement('div');e.className='m '+cls;e.textContent=t;chat.appendChild(e);scroll();return e}
function note(t){const e=document.createElement('div');e.className='note';e.textContent=t;chat.appendChild(e);scroll()}
function kaju(t,delay=350){return new Promise(r=>{const e=document.createElement('div');e.className='m k dots';e.innerHTML='<span></span><span></span><span></span>';chat.appendChild(e);scroll();setTimeout(()=>{e.classList.remove('dots');e.textContent=t;scroll();r(e)},delay)})}
function options(list){const w=document.createElement('div');w.className='opts';list.forEach(([label,fn,sec])=>{const b=document.createElement('button');b.className='opt'+(sec?' sec':'');b.textContent=label;b.onclick=()=>{w.remove();log('tap',label);fn()};w.appendChild(b)});chat.appendChild(w);scroll()}
const whoText=()=>{const p=[];if(S.adults)p.push(S.adults===1&&!S.kids&&!S.infants?'Just me':S.adults+(S.adults>1?' adults':' adult'));if(S.kids)p.push(S.kids+(S.kids>1?' children':' child'));if(S.infants)p.push(S.infants+(S.infants>1?' infants':' infant'));return p.join(', ')};
const cname=c=>c?byCode(c)?.[1]||c:'';
function ready(){return S.from&&S.to&&S.going&&S.trip&&(S.trip==='one'||S.ret)}
function chipHTML(label,val,key,hint){const empty=!val;return `<div class="row"><span class="l">${label}</span><button class="chip ${empty?'empty':''}" data-k="${key}">${empty?'Add':val}${hint?` <small>${hint}</small>`:''}</button></div>`}
function renderCard(){
 if(!S.cardEl){S.cardEl=document.createElement('div');S.cardEl.className='card';chat.appendChild(S.cardEl)}
 if(STYLE==='B')renderB();else renderA();
 S.cardEl.classList.remove('flash');void S.cardEl.offsetWidth;S.cardEl.classList.add('flash');scroll()}
function dparts(d){return d?{big:d.getDate()+' '+MON[d.getMonth()],sub:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()]}:null}
function renderB(){
 const f=S.from?byCode(S.from):null,t=S.to?byCode(S.to):null,one=S.trip==='one';
 const city=(c,k,lab,hint)=>`<button class="cb ${c?'':'empty need'}" data-k="${k}"><span class="lab">${lab}${hint?' · '+hint:''}</span><span class="big">${c?c[1]:'Choose city'}</span><span class="sub">${c?c[0]+' · '+c[2]+' airport':'Airport'}</span></button>`;
 const g=dparts(S.going),r=dparts(S.ret);
 let h=`<div class="seg2"><button data-trip="one" class="${one?'on':''}">One way</button><button data-trip="return" class="${one?'':'on'}">Return trip</button></div>`;
 h+=`<div class="route">${city(f,'from','FROM',S.fromGuess?'your home city':'')}${city(t,'to','TO','')}<button class="swap" aria-label="Swap">⇅</button></div>`;
 h+=`<div class="two"><button class="db ${g?'':'empty need'}" data-k="going"><span class="lab">Going on</span><span class="big">${g?g.big:'Add date'}</span><span class="sub">${g?g.sub:'&nbsp;'}</span></button>`;
 h+=`<button class="db ${one?'off':(r?'':'empty need')}" data-k="ret"><span class="lab">Coming back</span><span class="big">${one?'+ Add return':(r?r.big:'Add date')}</span><span class="sub">${one?'&nbsp;':(r?r.sub:'&nbsp;')}</span></button></div>`;
 h+=`<button class="tb" data-k="who"><span class="lab">Who's going</span><span class="big">${whoText()}</span></button>`;
 h+=`<button class="cta" ${ready()?'':'disabled'}>Find flights</button>`;
 S.cardEl.innerHTML=h;
 S.cardEl.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;log('field',k);if(k==='ret'&&one){S.trip='return';renderCard();}openPicker(k)});
 S.cardEl.querySelectorAll('[data-trip]').forEach(b=>b.onclick=()=>{const v=b.dataset.trip;log('trip',v);S.trip=v;if(v==='one')S.ret=null;changed('Trip');if(v==='return'&&!S.ret)setTimeout(()=>calendar('ret'),200)});
 S.cardEl.querySelector('.swap').onclick=()=>{const a=S.from;S.from=S.to;S.to=a;S.fromGuess=false;log('swap');changed('Swap')};
 S.cardEl.querySelector('.cta').onclick=()=>{log('search');doSearch()};
}
function renderA(){
 const f=S.from?cname(S.from)+' ('+S.from+')':'',t=S.to?cname(S.to)+' ('+S.to+')':'';
 const fa=S.from&&byCode(S.from)[4]?'main airport':'';
 let h='<h4>✈ FLIGHT · TAP ANYTHING TO CHANGE</h4>';
 h+=chipHTML('From',f,'from',S.fromGuess?'your home city':fa);
 h+=chipHTML('To',t,'to',S.to&&byCode(S.to)[4]?'main airport':'');
 h+=chipHTML('Going',S.going?fmt(S.going):'','going');
 h+=chipHTML('Trip',S.trip?(S.trip==='one'?'One way':'Return'):'','trip');
 if(S.trip==='return')h+=chipHTML('Return',S.ret?fmt(S.ret):'','ret');
 h+=chipHTML('Who',whoText(),'who');
 h+=`<button class="cta" ${ready()?'':'disabled'}>${S.searched?'Search again':'Find flights'}</button>`;
 S.cardEl.innerHTML=h;
 S.cardEl.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{log('chip',b.dataset.k);openPicker(b.dataset.k)});
 S.cardEl.querySelector('.cta').onclick=()=>{log('search',{...S,cardEl:0});doSearch()};
 // highlight what's still needed
 S.cardEl.querySelectorAll('.chip.empty').forEach(c=>c.classList.add('need'));
 scroll();
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function doSearch(){
 S.searched=true;renderCard();
 const el=document.createElement('div');el.className='load';
 el.innerHTML=`<div class="rt"><b>${S.from}</b><div class="track"><i>✈</i></div><b>${S.to}</b></div><small>${fmt(S.going)}${S.trip==='return'?' · '+fmt(S.ret):''} · ${whoText().toLowerCase()}</small>`;
 chat.appendChild(el);scroll();
 await wait(1800);
 const r=document.createElement('div');r.className='res';
 r.innerHTML=`<b>3 flights found</b>${cname(S.from)} → ${cname(S.to)} · flight cards come next (Entry prototype ends here)`;
 el.replaceWith(r);scroll();
}
function closeSheet(){document.querySelectorAll('.scrim').forEach(e=>e.remove())}
function sheet(title,bodyFn,foot){
 closeSheet();const s=document.createElement('div');s.className='scrim';
 s.innerHTML=`<div class="sheet"><h3>${title}</h3><div class="body"></div>${foot||''}</div>`;
 s.onclick=e=>{if(e.target===s)closeSheet()};$('#app').appendChild(s);
 bodyFn(s.querySelector('.body'),s);return s}
let after=null; // what to do after a field changes
function changed(what){
 const was=S.searched;renderCard();
 if(was&&ready())doSearch()
}
function pickCity(key,asked){
 sheet(key==='from'?'From where?':'To where?',(b)=>{
  const inp=document.createElement('input');inp.className='s';inp.placeholder='Search city';b.appendChild(inp);
  const list=document.createElement('div');b.appendChild(list);
  const draw=()=>{const q=inp.value.toLowerCase();list.innerHTML='';CITIES.filter(c=>!q||c[3].some(a=>a.includes(q))||c[1].toLowerCase().includes(q)).forEach(c=>{const x=document.createElement('button');x.className='city';x.innerHTML=`<span>${c[1]} <small>${c[0]}</small></span><small>${c[4]?'main airport':''}</small>`;x.onclick=()=>{S[key]=c[0];if(key==='from')S.fromGuess=false;closeSheet();log('city',{key,v:c[0]});afterCity(key)};list.appendChild(x)})};
  inp.oninput=draw;draw();if(!asked)setTimeout(()=>inp.focus(),50)})}
function afterCity(key){
 if(S.from&&S.to&&S.from===S.to){renderCard();sameCity();return}
 changed(key==='from'?'From':'To')}
function sameCity(){
 kaju(`${cname(S.from)} to ${cname(S.to)}? Which one is wrong?`).then(()=>options([['Change From',()=>pickCity('from')],['Change To',()=>pickCity('to')]]))}
function calendar(key){
 const min=key==='ret'&&S.going?S.going:TODAY;
 const cur=key==='ret'?S.ret:S.going;
 sheet(key==='ret'?'Return date':'Going date',(b)=>{
  let d=new Date(TODAY.getFullYear(),TODAY.getMonth(),1);
  for(let m=0;m<12;m++){
   const first=new Date(d.getFullYear(),d.getMonth()+m,1);
   const h=document.createElement('div');h.className='mon';h.textContent=MON[first.getMonth()]+' '+first.getFullYear();b.appendChild(h);
   const g=document.createElement('div');g.className='grid';DOW.forEach(n=>{const x=document.createElement('div');x.className='dn';x.textContent=n[0];g.appendChild(x)});
   for(let i=0;i<first.getDay();i++)g.appendChild(document.createElement('div'));
   const dim=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
   for(let i=1;i<=dim;i++){const dt=new Date(first.getFullYear(),first.getMonth(),i);const x=document.createElement('button');x.className='d';x.textContent=i;
    x.disabled=dt<min||dt>MAXD;if(+dt===+TODAY)x.classList.add('today');if(cur&&+dt===+cur)x.classList.add('sel');
    x.onclick=()=>{S[key==='ret'?'ret':'going']=dt;if(key==='going'&&S.ret&&S.ret<dt)S.ret=null;closeSheet();log('date',{key,v:dt.toISOString().slice(0,10)});changed(key==='ret'?'Return':'Going');if(key==='going'&&S.trip==='return'&&!S.ret)setTimeout(()=>calendar('ret'),250)};g.appendChild(x)}
   b.appendChild(g)}
  const c=b.querySelector('.sel');if(c)setTimeout(()=>c.scrollIntoView({block:'center'}),30)})}
function pickTrip(){
 sheet('One way or return?',(b)=>{
  const w=document.createElement('div');w.className='seg';
  [['one','One way'],['return','Return']].forEach(([v,l])=>{const x=document.createElement('button');x.className='opt'+(S.trip===v?' on':'');x.textContent=l;x.onclick=()=>{S.trip=v;if(v==='one')S.ret=null;closeSheet();log('trip',v);changed('Trip');if(v==='return'&&!S.ret)setTimeout(()=>calendar('ret'),250)};w.appendChild(x)});b.appendChild(w)})}
function pickWho(){
 sheet('Who is flying?',(b)=>{
  const draw=()=>{b.innerHTML='';[['adults','Adults','12 years and older',1],['kids','Children','2 to 11 years',0],['infants','Infants','Under 2, on lap',0]].forEach(([k,l,sub,min])=>{
   const r=document.createElement('div');r.className='step';r.innerHTML=`<div>${l}<small>${sub}</small></div><div class="ctr"><button aria-label="Less">−</button><b>${S[k]}</b><button aria-label="More">+</button></div>`;
   const [m,p]=r.querySelectorAll('button');
   m.onclick=()=>{if(S[k]>min){S[k]--;draw()}};
   p.onclick=()=>{if(k==='infants'&&S.infants>=S.adults)return;if(S[k]<9){S[k]++;draw()}};
   b.appendChild(r)})};
  draw()},`<button class="cta" id="whoDone">Done</button>`).querySelector('#whoDone').onclick=()=>{closeSheet();log('who',whoText());changed('Who')}}
function openPicker(k){if(k==='from'||k==='to')pickCity(k);else if(k==='going')calendar('going');else if(k==='ret')calendar('ret');else if(k==='trip')pickTrip();else pickWho()}

// ---------- understanding typed text ----------
function findCities(t){
 const out=[];
 CITIES.forEach(c=>c[3].forEach(a=>{const re=new RegExp('\\b'+a+'\\b','g');let m;while((m=re.exec(t)))out.push({code:c[0],i:m.index,len:a.length})}));
 Object.keys(NOAIR).forEach(a=>{const i=t.indexOf(a);if(i>=0)out.push({noair:a,i,len:a.length})});
 return out.sort((a,b)=>a.i-b.i)}
function parseDate(t){
 // returns {date}|{vague:[dates]}|{bad:true}|null
 let m;
 if(/\byesterday\b|\blast (week|month)\b/.test(t))return{bad:true};
 if(/\bday after( tomorrow)?\b|\bparso\b/.test(t))return{date:addD(TODAY,2)};
 if(/\btomorrow\b|\bkal\b/.test(t))return{date:addD(TODAY,1)};
 if(/\btoday\b|\baaj\b/.test(t))return{date:TODAY};
 if(/after diwali/.test(t)){return{vague:[new Date(2027,9,30),new Date(2027,9,31),new Date(2027,10,1)].map(sod)}}
 if(/(before|for|at) diwali/.test(t)){return{vague:[new Date(2027,9,25),new Date(2027,9,26),new Date(2027,9,27)].map(sod)}}
 if(/weekend/.test(t)){let d=TODAY;while(d.getDay()!==6)d=addD(d,1);return{vague:[addD(d,-1),d,addD(d,1)]}}
 if(/next week/.test(t)){let d=addD(TODAY,1);while(d.getDay()!==1)d=addD(d,1);return{vague:[d,addD(d,1),addD(d,2)]}}
 const mp=MONL.map(x=>x.slice(0,3)).join('|');
 let re=new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s*)?('+mp+')[a-z]*(?:\\s*(\\d{4}))?','');
 m=t.match(re);let day,mon,yr;
 if(m){day=+m[1];mon=MONL.findIndex(x=>x.startsWith(m[2]));yr=m[3]?+m[3]:0}
 else{re=new RegExp('\\b('+mp+')[a-z]*\\s*(\\d{1,2})(?:st|nd|rd|th)?\\b');m=t.match(re);if(m){mon=MONL.findIndex(x=>x.startsWith(m[1]));day=+m[2];yr=0}}
 if(day!==undefined){
  if(day<1||day>new Date(2001,mon+1,0).getDate()+(mon===1))return{bad:true};// 31 Feb, 31 Apr
  let d=new Date(yr||TODAY.getFullYear(),mon,day);if(d.getDate()!==day)return{bad:true};
  if(!yr&&d<TODAY)d=new Date(TODAY.getFullYear()+1,mon,day);
  d=sod(d);return inRange(d)?{date:d}:{bad:true}}
 m=t.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/);
 if(m){const dd=+m[1];let d=new Date(TODAY.getFullYear(),TODAY.getMonth(),dd);if(d<TODAY)d=new Date(TODAY.getFullYear(),TODAY.getMonth()+1,dd);d=sod(d);return inRange(d)?{date:d}:{bad:true}}
 return null}
const REL={papa:'Papa',dad:'Papa',father:'Papa',pitaji:'Papa',mummy:'Mummy',mom:'Mummy',mother:'Mummy',maa:'Mummy',daughter:'Daughter',beti:'Daughter',riya:'Daughter'};
function parseWho(t){
 let a=null,k=0,i=0,found=false;
 const names=[...new Set((t.match(/\b(papa|dad|father|pitaji|mummy|mom|mother|maa|daughter|beti|riya)\b/g)||[]).map(w=>REL[w]))];
 const others=(t.match(/\b(wife|husband|friend|brother|sister|son|partner|bhai|didi)\b/g)||[]).length;
 const self=/\b(me|i|myself|we|us|main|hum)\b|\bwith\b/.test(t)||!/\bfor\b/.test(t);
 if(names.length+others){a=names.length+others+(self?1:0);found=true}
 let m0=t.match(/\bhum (do|teen|char|chaar)\b/);if(m0){a={do:2,teen:3,char:4,chaar:4}[m0[1]];found=true}
 if(/\b(akela|akeli)\b/.test(t)){a=1;found=true}
 let m=t.match(/(\d+)\s*(?:people|persons|passengers|adults|of us|tickets)/);if(m){a=+m[1];found=true}
 m=t.match(/family of (\d+)/);if(m){a=+m[1];found=true}
 m=t.match(/(\d+|a|one|two)\s*(?:kids?|child(?:ren)?)/);if(m){k=({a:1,one:1,two:2})[m[1]]||+m[1];found=true;if(a===null)a=1}
 m=t.match(/(\d+|a|one)?\s*(?:baby|infant)/);if(m){i=m[1]&&!isNaN(m[1])?+m[1]:1;found=true;if(a===null)a=1}
 if(/\bme and\b/.test(t)&&a===null){a=2;found=true}
 if(/\bjust me\b|\balone\b|\bsolo\b/.test(t)){a=1;k=0;i=0;found=true}
 return found?{adults:a||1,kids:k,infants:i,names:names.length?(self?['You',...names]:names):null}:null}
function understand(raw){
 const t=raw.toLowerCase();const r={};
 const cs=findCities(t);
 const pre=i=>t.slice(Math.max(0,i-8),i);
 let from=null,to=null;
 const homeGo=/going home|go home|back home/.test(t);
 cs.forEach(c=>{const p=pre(c.i);
  if(/from\s*$/.test(p)||/\bfrom\b[^.]*$/.test(t.slice(0,c.i))&&!/\bto\b\s*$/.test(p)&&!from&&/from/.test(t.slice(0,c.i)))from=from||c;
  else if(/\bto\s*$/.test(p)||/\bto\b[^.]*$/.test(t.slice(0,c.i)))to=to||c});
 if(!from&&!to){const cc=cs.filter(c=>true);
  if(cc.length>=2){from=cc[0];to=cc[1]}else if(cc.length===1)to=cc[0]}
 else if(from&&!to){const rest=cs.filter(c=>c!==from);if(rest.length)to=rest[0]}
 else if(to&&!from){const rest=cs.filter(c=>c!==to&&c.i<to.i);if(rest.length)from=rest[0]}
 if(from)r.from=from;if(to)r.to=to;
 if(homeGo){r.homeGo=true}
 // return / going split
 let goText=t,retText='';
 const sp=t.search(/\b(returning|coming back|back on|come back|return on|return(?!\s+(ticket|trip|flight|journey)))\b/);
 if(sp>=0){goText=t.slice(0,sp);retText=t.slice(sp);r.trip='return'}
 if(/\bround trip|two way|return ticket|and return|with return\b/.test(t))r.trip='return';
 if(/\bone[- ]?way\b|\bsingle\b/.test(t))r.trip='one';
 const g=parseDate(goText);if(g)r.going=g;
 if(retText){const rr=parseDate(retText);if(rr)r.ret=rr}
 const w=parseWho(t);if(w)r.who=w;
 if(/same as last time|same trip|like last time/.test(t))r.repeat=true;
 const w2=goText.match(/\b(early morning|morning|afternoon|evening|night)\b/);if(w2)r.when=w2[1][0].toUpperCase()+w2[1].slice(1);
 if(/non[- ]?stop|direct flight/.test(t))r.nonstop=true;
 if(/\b(i('ll| will| am|'m)? also|me too|add me|i will come|i'll come)\b/.test(t))r.addMe=true;
 if(/\b(flight|ticket|book|plane|fly|jaana|jana)\b/.test(t))r.intent=true;
 return r}
let busy=false;
async function handle(raw){
 log('typed',raw);msg('u',raw);
 const r=understand(raw);
 const had=S.searched;
 let did=false,bad=false,askDate=null,noair=null;
 if(r.repeat){S.from='LKO';S.fromGuess=false;S.to='BLR';S.adults=1;S.kids=0;S.infants=0;did=true}
 if(r.from&&!r.from.noair){S.from=r.from.code;S.fromGuess=false;did=true}
 if(r.to){if(r.to.noair)noair=r.to.noair;else{S.to=r.to.code;did=true}}
 if(r.homeGo){S.to=HOME;S.from=(r.from&&!r.from.noair)?r.from.code:null;S.fromGuess=false;did=true}
 if(r.trip){S.trip=r.trip;if(r.trip==='one')S.ret=null;did=true}
 let over=false,said=[];const was={...S};
 if(r.who){if(r.who.adults+r.who.kids>9||r.who.infants>r.who.adults)over=true;else{S.adults=r.who.adults;S.kids=r.who.kids;S.infants=r.who.infants;S.names=r.who.names;did=true}}
 if(r.addMe&&!r.who&&S.names&&S.names.includes('You')){await kaju("You're already on this trip.");return}
 if(r.addMe&&!r.who){if(S.adults+S.kids>=9)over=true;else{S.adults++;S.names=['You',...(S.names||[]).filter(x=>x!=='You')];did=true;said.push('added you, '+whoText().toLowerCase()+' now')}}
 if(r.when){S.when=r.when;did=true;said.push(r.when.toLowerCase()+' flights first')}
 if(r.nonstop){S.nonstop=true;did=true;said.push('non-stop only')}
 if(r.going){if(r.going.date){S.going=r.going.date;did=true}else if(r.going.vague)askDate=r.going.vague;else if(r.going.bad)bad='going'}
 if(r.ret){if(r.ret.date){S.ret=r.ret.date;did=true}else if(r.ret.bad)bad='ret'}
 if(S.trip==='return'&&S.going&&S.ret&&S.ret<S.going){S.ret=null;bad='ret'}
 // from guess when only destination given
 if(!S.from&&!r.homeGo&&S.to&&!r.from){S.from=HOME;S.fromGuess=true}
 if(over){await kaju('Kaju can book up to 9 people at once, and one baby per adult. Shall we book 9 now and the rest after?');return}
 if(!did&&!askDate&&!bad&&!noair&&r.intent){if(typeof nudge==='function')nudge('Sure!');else await kaju('Sure! Where are we going?');return}
 if(!did&&!askDate&&!bad&&!noair){
  log('not_understood',raw);
  await kaju('Not sure about that. Try "Lucknow to Bengaluru, 28 Dec", or fill the card.');
  return}
 if(!S.cardEl||had||true){/* one card, updated in place */}
   renderCard();
 if(did&&had&&ready()&&!noair&&!askDate&&!bad&&S.from!==S.to){
  if(+was.going!==+S.going)said.unshift('changed to '+fmt(S.going));if(was.adults+was.kids!==S.adults+S.kids&&!r.addMe)said.unshift(whoText().toLowerCase()+' now');
  await kaju((said.length?said.join(', ').replace(/^./,c=>c.toUpperCase())+'. ':'Got it. ')+'Your other choices stay. Searching again.');await doSearch()}
 else if(said.length&&r.addMe)await kaju(said.join(', ').replace(/^./,c=>c.toUpperCase())+'.');
 if(S.from&&S.to&&S.from===S.to){sameCity();return}
 if(noair){const n=NOAIR[noair];await kaju(`No airport in ${noair[0].toUpperCase()+noair.slice(1)}. Nearest: ${n[0]}, ${n[2]}.`);
  options([['Use '+n[0],()=>{S.to=n[1];if(!S.from)S.from=HOME;renderCard();changed('To')}],['Show trains and buses',()=>kaju('Trains and buses come later.')],['Pick another city',()=>pickCity('to')]]);return}
 if(askDate){await kaju('Which day?');options([...askDate.map(d=>[fmt(d),()=>{S.going=d;changed('Going');if(S.trip==='return'&&!S.ret)calendar('ret')}]),['Other date',()=>calendar('going'),1]]);return}
 if(bad){log('bad_date',bad);calendar(bad);return}
}
