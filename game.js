{
// Older phones lack these.
if(!Array.prototype.findLastIndex)Object.defineProperty(Array.prototype,"findLastIndex",{value(f){for(let i=this.length-1;i>=0;i--)if(f(this[i],i,this))return i;return-1}});
if(!Array.prototype.at)Object.defineProperty(Array.prototype,"at",{value(i){return this[i<0?this.length+i:i]}});
// ---------- constants ----------
const GAME_URL = "https://playloanen.github.io/";
// The publishable key is meant to be public: it can only call the functions in setup.sql.
const API = "https://xwglwqsqbpdeezuzuxow.supabase.co/rest/v1/rpc/loanen_", API_KEY = "sb_publishable_E-mW1Vld07czaDH5BvirSw_OxPhaRHu";
async function rpc(fn,args={}){const ac=new AbortController,to=setTimeout(()=>ac.abort(),10000);
 try{const r=await fetch(API+fn,{method:"POST",headers:{apikey:API_KEY,"Content-Type":"application/json"},body:JSON.stringify(args),signal:ac.signal});if(!r.ok){const e=Error((await r.json().catch(()=>({}))).message||r.status);e.refused=true;throw e}return r.status===204?null:await r.json()}finally{clearTimeout(to)}}
const SUBJECTS = ["NI life","Geography","Music & screen","History","Sport","Words & culture","General knowledge"];
const PTS = [5,15,30,50,80,120], ROAD = 840, SECS = 25, EMO = ["🐦","🦡","🦭","🦦","🐧","🦌"];
// The score database was set up with these weights and uses them only to check that a day adds up.
const CHECK = [10,25,40,55,75,100];
const ANIMALS = [["Magpie","They're everywhere, and so is that answer."],["Badger","Plenty of others dug that one up."],["Grey Seal","A decent shout, just below the surface."],["Otter","Well hidden. You did rightly to spot it."],["Puffin","You'd have to go out to Rathlin for that."],["Irish Elk","Nobody has seen one of these in years. About 8,000 years."]];
// one road for each weekday, Sunday first: [name, scenery, [landmark, drawing] x5]
const ROADS = [
 ["The Road to Derry","city",[["Titanic Belfast","titanic"],["Antrim Castle Gardens","tower"],["Seamus Heaney HomePlace","house"],["Roe Valley","forest"],["The Guildhall","hall"]]],
 ["The Causeway Coast","coast",[["Mussenden Temple","temple"],["Dunluce Castle","castle"],["Giant's Causeway","columns"],["Carrick-a-Rede","bridge"],["Fair Head","cliff"]]],
 ["Belfast to the Causeway","antrim",[["Harland & Wolff","cranes"],["Newtownabbey","village"],["Lesley Abbeycentre","shop"],["Jordanstown","forest"],["Belfast High School","school"],["Greenisland","village"],["Carrickfergus","village"],["KFC Carrickfergus","diner"],["Model Primary School","school"],["Carrickfergus Castle","castle"],["Whitehead","light"],["Ballycarry","village"],["Larne","boat"],["Carnlough","village"],["Cushendall","tower"],["Ballycastle","cliff"],["Giant's Causeway","columns"]]],
 ["The Mournes","mourne",[["Narrow Water Castle","tower"],["Cloughmore Stone","stones"],["Silent Valley","water"],["Slieve Donard","peak"],["Dundrum Castle","castle"]]],
 ["Strangford and the Ards","lough",[["Scrabo Tower","tower"],["Mount Stewart","hall"],["Grey Abbey","abbey"],["Portaferry","boat"],["Castle Ward","castle"]]],
 ["The Fermanagh Lakes","lough",[["Crom Castle","castle"],["Florence Court","hall"],["Cuilcagh Boardwalk","peak"],["Enniskillen Castle","tower"],["Devenish Island","abbey"]]],
 ["The Sperrins","moor",[["Lough Fea","water"],["Beaghmore Stone Circles","stones"],["Sawel Mountain","peak"],["Gortin Glens","forest"],["Ulster American Folk Park","house"]]]
];
// Landmarks are spaced evenly along the road, to the nearest 5 miles.
const stopsOf=st=>st.map((_,i)=>Math.round(i*ROAD/5/(st.length-1))*5);
const LM = {
 school:`<path fill="#a9502f" d="M-30 0v-22h60V0z"/><path fill="#8c3f24" d="M-10 0v-32h20V0z"/><path fill="var(--roof)" d="M-33-22h22v-5h-19zM33-22H11v-5h19zM-14-32L0-43l14 11z"/><path fill="var(--lit)" d="M-26-17h6v8h-6zM-17-17h5v8h-5zM12-17h5v8h-5zM20-17h6v8h-6zM-4 0v-12h8V0z"/><circle cy="-34" r="3.500" fill="#fff"/><path stroke="#333" stroke-width="1" d="M0-34v-2.500M0-34h1.800"/><path stroke="var(--roof)" stroke-width="2" d="M24-27v-19"/><path fill="#ffcf1f" d="M24-46l12 4-12 4z"/>`,
 shop:`<path fill="var(--wash)" d="M-34 0v-24h68V0z"/><path fill="#3f7fae" d="M-34-24h68v-9h-68z"/><path fill="#fff" d="M-20-30h40v3h-40z"/><path fill="var(--lit)" d="M-29-16h16v16h-16zM13-16h16v16H13z"/><path fill="#3f7fae" d="M-9-17H9V0H-9z"/><path fill="var(--wash)" d="M-1-17h2V0h-2z"/><path fill="#d8432f" d="M-31-16h20v-4h-20zM11-16h20v-4H11z"/>`,
 village:`<path fill="var(--stone)" d="M-6 0v-28H8V0z"/><path fill="var(--roof)" d="M-9-28L1-54l10 26z"/><path fill="var(--lit)" d="M-2-22h6v8h-6zM-2 0v-9h6V0z"/><path fill="var(--wash)" d="M-32 0v-14h20V0zM14 0v-16h20V0z"/><path fill="var(--roof)" d="M-35-14l6-9h14l6 9zM11-16l6-9h14l6 9z"/><path fill="#d8432f" d="M-25 0v-8h5V0z"/><path fill="#3f7fae" d="M21 0v-9h5V0z"/><path fill="var(--lit)" d="M29-11h4v5h-4zM-17-10h4v5h-4z"/>`,
 diner:`<path fill="var(--wash)" d="M-26 0v-20h44V0z"/><path fill="#d8432f" d="M-30-20l5-9h42l5 9z"/><path fill="var(--lit)" d="M-21-15h12v9h-12zM-4 0v-15H5V0zM9-15h6v9H9z"/><path fill="var(--roof)" d="M26 0v-36h3V0z"/><circle cx="27.500" cy="-41" r="10" fill="#fff"/><path fill="#b8672a" d="M22-45q5-5 9-1 3 5-2 8l-4 0q-4-3-3-7z"/><path fill="#f3eadb" stroke="#c9b08c" d="M29-39l4 4-2 2-4-4z"/>`,

 castle:`<path fill="var(--stone)" d="M-26 0V-30h6v5h5v-5h6v5h6v-20h6v5h5v-5h6v20h5v-5h7V0z"/><path fill="var(--stone2)" d="M10 0V-25h5v-5h7V0z"/><path fill="var(--lit)" d="M-5 0v-10a4 4 0 0 1 8 0V0zM-2-33h4v8h-4zM-18-20h4v7h-4z"/>`,
 tower:`<path fill="var(--stone)" d="M-10 0V-46h20V0z"/><path fill="var(--stone2)" d="M3 0V-46h7V0z"/><path fill="var(--roof)" d="M-13-46 0-66l13 20z"/><path fill="var(--stone)" d="M-22 0v-16h12V0zM10 0v-16h12V0z"/><path fill="var(--lit)" d="M-3-38h5v8h-5zM-3 0v-10h6V0z"/>`,
 temple:`<path fill="var(--stone)" d="M-18 0v-26h36V0z"/><path fill="var(--roof)" d="M-20-28a20 18 0 0 1 40 0z"/><path fill="var(--stone2)" d="M-21-30h42v5h-42zM-20-4h40v4h-40z"/><path fill="var(--lit)" d="M-4-4v-14h8v14z"/><path stroke="var(--stone2)" stroke-width="3" d="M-14-25V-4M-9-25V-4M9-25V-4M14-25V-4"/>`,
 columns:`<g fill="var(--stone2)"><path d="M-30 0v-10l6-3 6 3V0zM-18 0v-20l6-3 6 3V0zM-6 0v-32l6-3 6 3V0zM6 0v-24l6-3 6 3V0zM18 0v-13l6-3 6 3V0z"/></g><g fill="var(--stone)"><path d="M-30-10l6-3 6 3-6 3zM-18-20l6-3 6 3-6 3zM-6-32l6-3 6 3-6 3zM6-24l6-3 6 3-6 3zM18-13l6-3 6 3-6 3z"/></g>`,
 bridge:`<path fill="var(--stone2)" d="M-34 0v-24l10-3 7 6v21zM34 0v-28l-9-2-8 7V0z"/><path fill="var(--h2)" d="M-34-24l10-3 7 6-5 1zM34-28l-9-2-8 7 6 1z"/><path fill="none" stroke="var(--roof)" stroke-width="2.5" d="M-18-20Q0-8 18-22M-18-28Q0-17 18-30M-10-24v8M0-21v8M10-24v7"/>`,
 cliff:`<path fill="var(--stone2)" d="M-30 0l4-34 18-10 20 4 16 12 4 28z"/><path fill="var(--h1)" d="M-26-34l18-10 20 4 16 12-10-3-14-5-14 1z"/><path fill="var(--roof)" d="M-8 0q0-18 8-18t8 18z"/><path stroke="var(--stone)" stroke-width="2" d="M-18-30l-2 24M14-28l3 22"/>`,
 forest:`<g fill="var(--hedge)"><path d="M-24-6l10-30 10 30zM4-6l11-34 11 34z"/></g><path fill="var(--h4)" d="M-12-4L0-46 12-4z"/><path fill="var(--edge)" d="M-2-4h4v5h-4zM-16-6h3v6h-3zM14-6h3v6h-3z"/>`,
 water:`<ellipse rx="34" ry="11" cy="-9" fill="var(--edge)"/><ellipse rx="31" ry="9" cy="-9" fill="var(--water)"/><path stroke="var(--wash)" stroke-width="2" stroke-linecap="round" d="M-16-11h12M2-7h14"/><path fill="var(--stone)" d="M18-10v-17h8v17z"/><path fill="var(--roof)" d="M16-27l6-7 6 7z"/>`,
 peak:`<path fill="var(--mid)" d="M-36 0L-6-48l8 6L36 0z"/><path fill="var(--far)" d="M-6-48l8 6L36 0H4z"/><path fill="var(--wash)" d="M-6-48l-7 11 6-2 4 5 5-6 0-2z"/>`,
 stones:`<g fill="var(--stone)"><path d="M-28 0l1-15 7-3 3 18zM-10-4l1-24 8-3 4 27zM14 0l-1-19 8-3 5 22z"/></g><g fill="var(--stone2)"><path d="M-20-18l3 18h-5zM-1-31l4 27h-6zM21-22l5 22h-6z"/></g>`,
 abbey:`<path fill="var(--stone)" fill-rule="evenodd" d="M-24 0v-30l12-14L0-30V0zM-17 0h10v-18q-5-8-10 0z"/><path fill="var(--stone2)" d="M0 0v-20h8v6h7v-4h6V0z"/><path fill="var(--stone)" d="M14 0v-52l5-9 5 9V0z"/>`,
 boat:`<path fill="var(--water)" d="M-34 0q0-8 34-8T34 0z"/><path fill="#c8402f" d="M-20-12h40l-7 11h-26z"/><path fill="var(--wash)" d="M0-15v-34L18-15zM-3-15v-28l-13 28z"/>`,
 house:`<path fill="var(--wash)" d="M-24 0v-18h48V0z"/><path fill="var(--roof)" d="M-28-18l8-14h40l8 14z"/><path fill="#c8402f" d="M-4 0v-13h8V0z"/><path fill="var(--lit)" d="M-18-13h8v7h-8zM10-13h8v7h-8z"/><path fill="var(--stone2)" d="M10-40h6v9h-6z"/>`,
 hall:`<path fill="var(--stone)" d="M-28 0v-26h56V0z"/><path fill="var(--stone2)" d="M-30-26h60v-4h-60zM-14-30L0-41l14 11z"/><path fill="var(--stone)" d="M-5-38v-14H5v14z"/><path fill="var(--roof)" d="M-7-52L0-64l7 12z"/><path fill="var(--lit)" d="M-23-20h6v9h-6zM-13-20h6v9h-6zM7-20h6v9H7zM17-20h6v9h-6zM-4 0v-14h8V0z"/>`,
 titanic:`<path fill="var(--stone)" d="M-34 0l-4-32 20 9 6 23zM34 0l4-32-20 9-6 23z"/><path fill="var(--wash)" d="M-14 0l-9-36 23 12 23-12-9 36z"/><path fill="var(--stone2)" d="M0-24l23-12-9 36H0z"/><path fill="var(--lit)" d="M-6 0v-14L0-18l6 4V0z"/>`
};
const eye=(x,y,r=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#1b1b1b"/><circle cx="${x+.6}" cy="${y-.7}" r="${r*.35}" fill="#fff"/>`;
const BEAST=[
`<path d="M30 48v9M38 48v9M26 58h7M35 58h7" stroke="#2b2b2b" stroke-width="2"/><path fill="#1c3f4a" d="M48 36L69 52l-5 3L43 44z"/><path fill="#23272b" d="M48 38L66 56l-6 1L42 46z"/><ellipse cx="35" cy="35" rx="18" ry="14" fill="#23272b"/><path fill="#fff" d="M20 38q3 12 17 11 10-1 13-8-14 4-22-6z"/><path fill="#1f5a78" d="M33 29q14-4 21 13-15 4-21-13z"/><path fill="#fff" d="M34 27q9-3 14 4-9 3-14-4z"/><path fill="#23272b" d="M17 33q-3-19 11-21 12 0 12 13-6 14-23 8z"/><path fill="#14171a" d="M16 19L5 23l12 3z"/>${eye(24,20,2)}`,
`<path fill="#2b2b2b" d="M18 50h9v8h-9zM48 50h9v8h-9z"/><path fill="#8b9096" d="M12 52q-3-26 24-28 30 0 30 24 0 4-4 5z"/><path fill="#a9aeb3" d="M28 28q22-6 34 12-16-8-34-4z"/><path fill="#2b2b2b" d="M14 52q22 5 50 0l-2 4H18z"/><path fill="#fff" d="M3 44q4-20 20-21 12 1 12 15-2 14-15 15-14 0-17-9z"/><path fill="#23272b" d="M5 41q3-14 14-17l5 2q-9 6-10 18-6 2-9-3zM24 27q8 2 10 9-1 10-8 14-4-10-2-23z"/><circle cx="19" cy="24" r="3" fill="#23272b"/><circle cx="32" cy="29" r="3" fill="#23272b"/><ellipse cx="6" cy="47" rx="4" ry="3" fill="#23272b"/>${eye(14,37,2)}${eye(28,37,1.9)}`,
`<ellipse cx="36" cy="55" rx="33" ry="6" fill="#4aa3b8"/><path fill="#6f7d88" d="M20 55q-8-34 6-46 12-6 18 6 4 14 14 26 6 8 10 6-2 10-14 9z"/><path fill="#8d9aa4" d="M24 54q-6-22 0-34 8 16 20 24 4 6 2 11z"/><path fill="#56636d" d="M38 42q10 2 12 13l-10 1q-6-6-2-14zM60 47q6-8 10-6-1 8-6 11z"/><g fill="#56636d"><circle cx="40" cy="30" r="2"/><circle cx="46" cy="37" r="1.600"/><circle cx="36" cy="22" r="1.500"/></g><ellipse cx="21" cy="24" rx="8" ry="6" fill="#aab5bd"/><ellipse cx="15" cy="21" rx="3" ry="2.300" fill="#23272b"/><path stroke="#23272b" stroke-width=".8" d="M17 26l-9 1M17 28l-8 4M25 27l8 2"/>${eye(25,16,2.4)}`,
`<path fill="#6b472c" d="M44 50q18 6 24-8 3 10-6 15-10 3-20 1z"/><path fill="#7d5535" d="M22 58q-4-26 10-32 16 0 20 18 2 10-2 14z"/><path fill="#d9b88f" d="M25 57q-2-20 6-27 8 6 8 27z"/><path fill="#7d5535" d="M13 20q2-13 16-13 14 1 15 13-1 13-15 14-15-1-16-14z"/><circle cx="16" cy="11" r="4" fill="#6b472c"/><circle cx="41" cy="11" r="4" fill="#6b472c"/><ellipse cx="28" cy="25" rx="9.500" ry="7" fill="#e6caa5"/><path fill="#23272b" d="M24 20h8l-4 5z"/><path stroke="#6b472c" stroke-width=".9" d="M20 26l-9-1M20 28l-8 3M36 26l9-1M36 28l8 3"/><path fill="#6b472c" d="M20 42q8-4 14 1l-2 5q-8 2-12-1zM48 42q-6-4-12 1l2 5q8 1 10-2z"/><path fill="#8fc3cf" d="M24 45q9-6 19-1l5-4-1 10-5-3q-10 4-18-2z"/><path fill="#6b472c" d="M18 54h14v5H18zM40 54h14v5H40z"/>${eye(21,18,2.1)}${eye(36,18,2.1)}`,
`<path fill="#f28c28" d="M26 53h5l1 6h-9zM39 53h5l3 6h-9z"/><path fill="#23272b" d="M18 40q-2-24 18-28 20 4 18 28-2 14-18 15-16-1-18-15z"/><path fill="#fff" d="M23 41q0-14 11-17 13 3 13 17-2 12-12 13-11-1-12-13z"/><path fill="#14171a" d="M47 28q10 8 7 22-8-6-9-16z"/><path fill="#23272b" d="M19 19q2-14 17-15 14 2 14 15-3 11-16 11-12 0-15-11z"/><path fill="#f4f1ea" d="M21 19q2-10 13-10 9 2 9 10-2 8-11 8-9 0-11-8z"/><path fill="#5a6b7a" d="M24 12q-14 0-20 11l4 1q8 4 16 2z"/><path fill="#f7c948" d="M17 13.500q-4 6-1 12l3 .5q-3-6 1-13z"/><path fill="#e2472b" d="M13 15Q6 18 4 23l4 1 6 1.500q-3-5-1-10.500z"/><path fill="#f28c28" d="M27 20l6-6 5 6-5 3z"/>${eye(32.5,18.5,1.9)}`,
`<path fill="none" stroke="#c9a06a" stroke-width="4" stroke-linecap="round" d="M30 24Q24 18 22 14M40 24q6-6 8-10"/><path fill="#d8b27c" d="M24 17Q10 20 2 6l5 3-2-8 6 6 1-7 5 8 3-6 3 8q4 3 1 7zM46 17q14 3 22-11l-5 3 2-8-6 6-1-7-5 8-3-6-3 8q-4 3-1 7z"/><path fill="#7a4d2b" d="M22 60q-3-20 13-23 16 3 13 23z"/><path fill="#a87447" d="M28 60q-2-14 7-18 9 4 7 18z"/><path fill="#7a4d2b" d="M20 27l9-3v6zM50 27l-9-3v6z"/><path fill="#8c5a34" d="M27 28q0-7 8-7t8 7l-2 14q-1 7-6 7t-6-7z"/><path fill="#d9b88f" d="M30 41q5-3 10 0-1 8-5 8t-5-8z"/><path fill="#23272b" d="M31.500 42h7l-3.500 3.500z"/>${eye(31,30,1.7)}${eye(39,30,1.7)}`];
const SHEEP=`<path stroke="#33302c" stroke-width="3.500" d="M22 44v12M30 46v10M44 46v10M52 44v12"/><path fill="#fff" stroke="#d8d4c8" stroke-width="1.500" d="M16 40q-8-4-4-12 0-9 10-8 5-8 14-4 9-5 14 3 11-1 11 9 5 8-4 13-5 7-13 3-8 5-14 0-9 4-14-4z"/><path fill="#33302c" d="M10 22q-8-1-9 9 1 10 9 11 8-2 8-11-1-8-8-9z"/><path fill="#33302c" d="M12 23l8-3 0 5z"/>${eye(7,30,1.8)}`;
const beast=b=>`<svg viewBox="0 0 70 62" role="img" aria-label="${b<0?"Sheep":ANIMALS[b][0]}">${b<0?SHEEP:BEAST[b]}</svg>`;

// ---------- helpers ----------
const $=s=>document.querySelector(s), view=$("#view");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&/g," and ").replace(/['’.]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/^(the|a|an) /,"").replace(/^saint /,"st ");
const plural=(n,w)=>n+" "+w+(n===1?"":"s");
let toastT;const toast=t=>{const e=$("#toast");e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,4200)};
const send=(t,ok)=>{if(navigator.share&&matchMedia("(pointer:coarse)").matches)navigator.share({text:t}).catch(e=>{if(e.name!=="AbortError")copy(t,ok)});else copy(t,ok)};
// Copy, or failing that show the words so they can be copied by hand.
const copy=(t,ok)=>{const byHand=()=>{$("#hand")?.remove();const d=document.createElement("div");d.id="hand";d.innerHTML=`<p>Press and hold to copy this:</p><textarea class="in" id="hand-t" rows="5" readonly></textarea><button id="hand-x">Close</button>`;document.body.append(d);$("#hand-t").value=t;$("#hand-t").select();$("#hand-x").onclick=()=>d.remove()};
 try{const p=navigator.clipboard?.writeText(t);p?p.then(()=>toast(ok),byHand):byHand()}catch{byHand()}};
// Names people type: no control characters or half emoji, which the database refuses.
const clean=(v,n)=>[...String(v).replace(/[\p{Cc}\p{Cs}]/gu,"").trim()].slice(0,n).join("").trim();
// Journeys change at 8am in Belfast. Journey 1 was Tuesday 22 December 2026.
const BASE=Date.UTC(2026,11,22)/864e5;
function clock(){const p={};for(const x of new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"}).formatToParts(new Date()))p[x.type]=+x.value;
 const day=Date.UTC(p.year,p.month-1,p.day)/864e5-(p.hour<8?1:0);return{n:Math.max(1,day-BASE+1),left:((8-p.hour+24)%24||24)*3600-p.minute*60-p.second}}
const dateOf=n=>new Date((BASE+n-1)*864e5), roadOf=n=>ROADS[dateOf(n).getUTCDay()];
const until=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}m`:m?`${m}m`:"under a minute"};

// ---------- saved state ----------
const KEY="loanen1";let S={key:"",nick:"",leagues:[],games:{},big:0,slow:0,tip:0,inv:"",left:[],uid:null};
const newKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
function load(d){try{d=d||JSON.parse(localStorage.getItem(KEY)||"null")}catch{}if(d&&d.games)S={...S,...d};for(const g of Object.values(S.games))if(!g.done&&Array.isArray(g.a)&&[0,1,2,3,4,5,6].every(i=>g.a[i]))g.done=true;if(!/^[a-f0-9]{32}$/.test(S.key)){S.key=newKey();save()}document.documentElement.dataset.big=S.big}
const ok=d=>d&&Number.isInteger(d.n)&&Array.isArray(d.q)&&d.q.length===7&&d.q.every(q=>Array.isArray(q.b)&&q.b.length===6&&q.q&&SUBJECTS[q.s]);
async function getDays(){try{const r=await fetch("days.json",{cache:"no-cache"});if(!r.ok)throw 0;for(const d of await r.json())if(ok(d))DAYS[d.n]=d;offline=false}catch{offline=true}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
let DAYS={}, N=1, cur="home", tick=0, offline=false;
const game=n=>S.games[n], miles=g=>(g?.a||[]).reduce((t,x)=>t+(x&&x.b>=0?PTS[x.b]:0),0);

// ---------- answers ----------
function index(q){if(q._)return q._;const m=new Map,sur=new Map;
 q.b.forEach((band,b)=>band.split(";").forEach(a=>{const v=a.trim().split("|");if(!v[0])return;const o={v:v[0],b};for(const k of v){const x=norm(k);if(x&&!m.has(x))m.set(x,o)}
  if(q.p){const w=norm(v[0]).split(" ");if(w.length>1){const l=w.slice(1).join(" ");for(const s of new Set([l,w.at(-1)]))sur.set(s,[...(sur.get(s)||[]),o])}}}));
 const n=new Map(Object.entries(q.n||{}).map(([k,v])=>[norm(k),v]));
 return q._={m,sur,n}}
function dist(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[],c=Array.from({length:b.length+1},(_,i)=>i),pp;for(let i=1;i<=a.length;i++){pp=p;p=c;c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1)}}return c[b.length]}
function check(q,raw){const {m,sur,n}=index(q),t=norm(raw);if(!t)return{};
 const strip=s=>q.x?s.split(" ").filter(w=>!q.x.includes(w)).join(" "):s;
 const hit=m.get(t)||(strip(t)&&(m.get(strip(t))||(q._s??=new Map([...m].map(([k,v])=>[strip(k),v]))).get(strip(t))));
 if(hit)return{hit};
 if(n.has(t))return{why:n.get(t)};
 const s=sur.get(t);if(s)return s.length===1?{hit:s[0]}:{many:true,why:"There's more than one of those. Add the first name."};
 if(strip(t)&&n.has(strip(t)))return{why:n.get(strip(t))};
 const near=[],u=strip(t)||t,max=u.length>7?2:u.length>3?1:0;
 if(max){const seen=new Set;for(const pool of[m,new Map([...sur].filter(([,o])=>o.length===1).map(([k,o])=>[k,o[0]]))])for(const[k,o]of pool){const d=Math.min(dist(t,k),dist(u,strip(k)));if(d<=max&&k.length>3&&!seen.has(o.v)){seen.add(o.v);near.push([d,o])}}near.sort((a,b)=>a[0]-b[0])}
 return near.length?{near:near.slice(0,3).map(x=>x[1])}:{}}

// ---------- the scene ----------
let R=null;
function rnd(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}
function curve(p){let d=`M${p[0]}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c}`}return d}
// Things in the fields, drawn with their feet at 0,0. Tap one and it says what it is.
const PROPS={
 rathlin:["Rathlin Island. Mind the puffins.",`<path fill="var(--sand)" d="M-34 0q2-9 16-10 22-6 50 1 6 5 2 9z"/><path fill="var(--h1)" d="M-31-2q3-10 16-11 22-6 44 1 5 5 2 9-30 4-62 1z"/><path fill="#fff" d="M22-12h4l1-9h-6z"/><path fill="#d8432f" d="M21-21h6l-3-4z"/>`],
 scotland:["Scotland. You can see it on a clear day.",`<path fill="var(--far)" d="M-90 0q14-16 36-15 20-15 48-8 26-9 50 4 26 1 46 19z"/>`],
 ferry:["The ferry, away over to Scotland.",`<g class="bob"><path fill="#2f5d73" d="M-28-6h58l-6 9h-46z"/><path fill="#fff" d="M-24-15h46l3 9h-49zM-16-22h28v7h-28z"/><path fill="#d8432f" d="M-10-30h8v8h-8z"/><path fill="#2f5d73" d="M-20-12h38v2.500h-38zM-12-19h20v2h-20z"/></g>`],
 whin:["Whin, or gorse. It flowers most of the year and smells of coconut.",`<path fill="var(--hedge)" d="M-24 2l-3-9 5 1-2-9 7 3 0-9 7 4 3-9 6 6 6-7 3 8 7-4 0 9 7-2-2 8 5 0-4 10z"/><path fill="var(--h4)" d="M-16 2l2-9 6 3 4-8 6 5 6-5 2 8 6 0 1 6z"/><g fill="#ffcf1f"><path d="M-19-6l3-4 3 4-3 3zM-11-14l3-4 3 4-3 3zM0-19l3-4 3 4-3 3zM10-13l3-4 3 4-3 3zM17-5l3-4 3 4-3 3zM-4-9l3-4 3 4-3 3zM6-5l3-4 3 4-3 3zM-11-3l3-4 3 4-3 3z"/></g><g fill="#fff2a8"><circle cx="-8" cy="-15" r="1.300"/><circle cx="3" cy="-20" r="1.300"/><circle cx="13" cy="-14" r="1.300"/><circle cx="-1" cy="-10" r="1.300"/></g>`],
 sheep:["A sheep. It has right of way.",`<g transform="scale(.62)translate(-35 -56)">${"@SHEEP"}</g>`],
 cow:["A cow, giving you the eye.",`<path stroke="#2b2b2b" stroke-width="4" d="M-14-10V0M-6-10V0M9-10V0M16-10V0"/><path fill="#fff" d="M-19-27q18-4 36 0 5 1 4 9l-2 11q-18 4-37 0-4-10-1-20z"/><path fill="#2b2b2b" d="M-13-28q9-2 12 1 1 8-6 10-8-1-6-11zM8-28q9 0 11 4 2 9-3 11-9-3-8-15z"/><path fill="#fff" d="M-31-32h12l1 9-4 9h-6l-4-9z"/><path fill="#2b2b2b" d="M-31-32h5v9h-6zM-20-32l5-3 1 5-5 2zM-31-32l-5-3-1 5 5 2z"/><path fill="#f0b9a8" d="M-29-19h8l-1 6h-6z"/><circle cx="-22" cy="-26" r="1.500"/><circle cx="-29" cy="-26" r="1.500" fill="#fff"/>`],
 tree:["A lone hawthorn. That's a fairy tree, so nobody will cut it down.",`<path fill="var(--trunk)" d="M-3 0q2-12-1-22h8Q1-12 5 0z"/><path fill="var(--h4)" d="M-22-26q-4-12 8-15 3-13 16-10 13-2 14 10 11 5 5 15-10 9-21 4-14 6-22-4z"/><path fill="var(--h2)" d="M-14-38q3-11 14-9 8 0 10 7-10-5-14 2-6-4-10 0z"/><g fill="#fff"><circle cx="-13" cy="-28" r="1.600"/><circle cx="-2" cy="-33" r="1.600"/><circle cx="11" cy="-30" r="1.600"/><circle cx="4" cy="-24" r="1.600"/><circle cx="-8" cy="-41" r="1.600"/></g>`],
 house:["A wee whitewashed cottage. The kettle's on.",`<g class="smoke" fill="var(--wash)"><circle cx="13" cy="-46" r="3"/><circle cx="16" cy="-53" r="4"/></g>`+LM.house],
 bales:["Silage bales. You'll smell them before you see them.",`<g fill="#23272b"><ellipse cx="-13" cy="-8" rx="10" ry="8.500"/><ellipse cx="9" cy="-8" rx="10" ry="8.500"/><ellipse cx="-2" cy="-22" rx="10" ry="8.500"/></g><g fill="none" stroke="#6d757c" stroke-width="2" stroke-linecap="round"><path d="M-19-12q5-4 10-2M3-12q5-4 10-2M-8-26q5-4 10-2"/></g>`],
 tractor:["A wee grey tractor. You'll be stuck behind it for a while.",`<path fill="#8f979c" d="M-22-21h22v13h-22z"/><path fill="#b8bfc3" d="M-22-21h22v4h-22z"/><path fill="#5c6469" d="M-17-29h3v8h-3z"/><path fill="none" stroke="#5c6469" stroke-width="2.500" d="M3-27l-5 7"/><path fill="#c8402f" d="M4-22h12v4H4z"/><circle cx="9" cy="-11" r="11.500" fill="#23272b"/><circle cx="9" cy="-11" r="5" fill="#c8402f"/><circle cx="-17" cy="-6" r="6.500" fill="#23272b"/><circle cx="-17" cy="-6" r="2.500" fill="#c8402f"/><g class="smoke" fill="#8f979c"><circle cx="-15" cy="-34" r="2.500"/></g>`],
 stack:["A stack of turf, drying for the fire.",`<path fill="#4a3426" d="M-18 0l6-20 10-7 11 6 9 21z"/><path stroke="#6e5140" stroke-width="2" d="M-14-7h28M-11-14h20M-6-21h10M-5-7v7M7-7v7M0-14v7"/>`],
 light:["A lighthouse, keeping the boats off the rocks.",`<path fill="var(--stone2)" d="M-20 2q4-9 20-9t20 9z"/><path fill="#fff" d="M-8-5l3-38h10l3 38z"/><path fill="#c8402f" d="M-7.300-14h14.600l-.8-10H-6.500zM-5.700-33h11.400l-.7-9H-5z"/><path fill="var(--roof)" d="M-7-43h14v-2H-7zM-5-55h10l-5-7z"/><path fill="#ffe38a" d="M-4-54h8v9h-8z"/>`],
 boat:["A wee boat out after the mackerel.",`<g class="bob"><path fill="#c8402f" d="M-18-7h36l-6 9h-24z"/><path fill="#fff" d="M-18-7h36l-1 2h-34z"/><path fill="#fff" d="M-9-16H2v9H-9z"/><path fill="#2f5d73" d="M-7-14h7v4h-7z"/><path stroke="var(--roof)" stroke-width="1.800" d="M7-7v-19M7-24L16-8"/></g>`],
 swan:["A swan. Admire it from here.",`<g class="bob"><path fill="#fff" d="M-14-3q-3-9 8-9 9-1 15 2l5-3q0 10-9 13-14 2-19-3z"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M-11-6q-6-9-2-14 4-3 5 1"/><path fill="#f28c28" d="M-7-20l6 2-6 2z"/></g>`],
 cranes:["Samson and Goliath, Belfast's big yellow cranes.",`<g fill="none" stroke="#f2b51d" stroke-width="5"><path d="M-46 0v-42h40V0M4 0v-52h46V0"/><path stroke-width="7" d="M-52-42h52M-2-52h58"/></g><path fill="#23272b" d="M-34-36h14v5h-14zM18-46h16v5H18z"/>`]
};
LM.cranes=`<g transform="scale(.62)">${PROPS.cranes[1]}</g>`;LM.light=PROPS.light[1];
function drawScene(){const box=$("#scene"),w=box.clientWidth,h=box.clientHeight;if(w<50||h<50)return;
 const [name,kind,stops]=roadOf(N),r=rnd(N*7919+11),wide=w/h>1.15,k=Math.max(.72,Math.min(1.5,Math.min(w/480,h/430)));
 const map=kind==="antrim",wet=kind==="coast"||kind==="lough"||kind==="city",hz=h*(map?(wide?.2:.15):wide?.36:.3),small=w<560||h<360,many=stops.length>5,hide=small||many&&w<700,mk=many?(small?.8:.66):1,miles_=stopsOf(stops);
 const put=(id,x,y,s,flip)=>`<g data-f="${id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})scale(${(flip?-s:s).toFixed(2)} ${s.toFixed(2)})"><rect x="-26" y="-44" width="52" height="48" fill="transparent"/>${PROPS[id][1].replace("@SHEEP",SHEEP)}</g>`;
 let o=`<defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient><linearGradient id="sh" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".13"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#04200f" stop-opacity=".22"/></linearGradient><linearGradient id="wa" x2="0" y2="1"><stop stop-color="var(--water2)"/><stop offset="1" stop-color="var(--water)"/></linearGradient><radialGradient id="gl"><stop stop-color="var(--sun)" stop-opacity=".8"/><stop offset="1" stop-color="var(--sun)" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${hz+h*.25}" fill="url(#sk)"/>`;
 for(let i=0;i<34;i++)o+=`<circle class="${i%3?"":"tw"}" cx="${r()*w}" cy="${r()*hz*.85}" r="${.7+r()*1.100}" fill="var(--star)"/>`;
 const sx=w*.8,sy=hz*.36;o+=`<circle cx="${sx}" cy="${sy}" r="${70*k}" fill="url(#gl)"/><circle cx="${sx}" cy="${sy}" r="${22*k}" fill="var(--sun)"/><g fill="var(--crater)"><circle cx="${sx-7*k}" cy="${sy-5*k}" r="${4*k}"/><circle cx="${sx+7*k}" cy="${sy+6*k}" r="${5.500*k}"/><circle cx="${sx+6*k}" cy="${sy-10*k}" r="${2.500*k}"/></g>`;
 for(let i=0;i<4;i++){const x=w*(.02+.28*i+r()*.1),y=hz*(.34+r()*.3),c=k*(.7+r()*.6);o+=`<g class="drift" style="animation-duration:${38+i*13}s"><path fill="var(--cloud)" transform="translate(${x} ${y})scale(${c})" d="M0 0q-9-1-8-9 1-8 11-7 4-13 18-10 8-9 19-2 10-3 13 6 14-1 14 11 0 11-13 11z"/></g>`}
 o+=`<g class="fly" fill="none" stroke="var(--bird)" stroke-width="${1.800*k}" stroke-linecap="round">${[[.2,.5],[.25,.42],[.31,.52],[.36,.45]].map(([x,y])=>`<path d="M${w*x-7*k} ${hz*y-3*k}q${4*k} ${-4*k} ${7*k} ${3*k}q${3*k} ${-7*k} ${7*k} ${-3*k}"/>`).join("")}</g>`;
 // mountains: sharp for the Mournes, long and low elsewhere
 const tall=map?0:{mourne:.27,moor:.14,coast:.12,lough:.11,city:.13}[kind],range=(n,ht,c1,c2,off)=>{let t="";for(let i=0;i<n;i++){const x=w*((i+off)/(n-.6)),W=w/n*(.85+r()*.5),H=h*ht*(.55+r()*.55),q=kind==="mourne"?.45:.8;t+=`<path fill="${c1}" d="M${x-W} ${hz+4}C${x-W*q} ${hz-H*.35} ${x-W*.28} ${hz-H} ${x} ${hz-H}S${x+W*q} ${hz-H*.35} ${x+W} ${hz+4}z"/><path fill="${c2}" d="M${x} ${hz-H}C${x+W*.28} ${hz-H} ${x+W*q} ${hz-H*.35} ${x+W} ${hz+4}H${x+W*.1}Q${x+W*.22} ${hz-H*.5} ${x} ${hz-H}z"/>`}return t};
 if(!map)o+=range(kind==="mourne"?5:4,tall,"var(--far)","var(--far2)",.1)+range(kind==="mourne"?6:4,tall*.62,"var(--mid)","var(--mid2)",.35);
 if(!map)o+=`<rect x="0" y="${hz+2}" width="${w}" height="${h*.12}" fill="var(--mid)"/>`;
 if(kind==="city"){for(let i=0;i<15;i++){const x=w*(.02+i*.037),z=(12+r()*30)*k,bw=w*.031;o+=`<path fill="${i%2?"var(--roof)":"var(--stone2)"}" d="M${x} ${hz+h*.045}v${-z}h${bw}v${z}z"/>`;for(let j=0;j<3;j++)o+=`<rect x="${x+bw*(.2+.4*(j%2))}" y="${hz+h*.045-z+4*k+j*6*k}" width="${bw*.2}" height="${3*k}" fill="var(--lit)"/>`}o+=put("cranes",w*.64,hz+h*.045,k*.85)}
 if(wet){const y=hz+h*.04;o+=`<rect x="0" y="${y}" width="${w}" height="${h}" fill="url(#wa)"/><path fill="var(--sun)" opacity=".28" d="M${sx-9*k} ${y}h${18*k}l${16*k} ${h*.13}h${-50*k}z"/>`;for(let i=0;i<14;i++){o+=`<path class="wave" style="animation-delay:-${i*.7}s" stroke="var(--cloud)" stroke-width="2" stroke-linecap="round" d="M${r()*w} ${y+6+r()*h*.1}h${10+r()*24}"/>`}
  if(kind==="lough"){for(let i=0;i<4;i++){const x=w*(.1+i*.25+r()*.08),yy=y+h*(.025+r()*.045),e=(22+r()*20)*k;o+=`<ellipse cx="${x}" cy="${yy}" rx="${e}" ry="${5.500*k}" fill="var(--h3)"/>`+put("tree",x,yy,k*.42)}o+=put("swan",w*.4,y+h*.1,k*.8)+put("swan",w*.45,y+h*.092,k*.6)}
  else{if(kind==="coast")o+=put("light",w*.13,y+h*.03,k*.95);o+=put("boat",w*.36,y+h*.055,k*.75)+put("boat",w*.55,y+h*.03,k*.45,1)}}
 // the lane. On the Antrim map it follows the shore: up Belfast Lough, round the headland at Whitehead, then north and west
 const F=map?(wide?[[.09,.88],[.13,.74],[.27,.7],[.34,.82],[.45,.82],[.5,.68],[.61,.66],[.67,.79],[.77,.78],[.85,.64],[.75,.55],[.78,.46],[.65,.41],[.6,.33],[.42,.33],[.3,.28],[.12,.29]]:[[.12,.88],[.16,.74],[.29,.71],[.36,.82],[.46,.81],[.5,.67],[.61,.64],[.68,.76],[.77,.75],[.84,.61],[.74,.52],[.77,.43],[.64,.37],[.59,.28],[.42,.28],[.3,.225],[.13,.235]]):wide?[[.1,.82],[.2,.72],[.33,.84],[.5,.9],[.6,.7],[.44,.58],[.6,.5],[.8,.68],[.93,.6],[.86,.44]]:[[.14,.9],[.45,.9],[.8,.84],[.84,.73],[.5,.69],[.18,.63],[.2,.53],[.52,.5],[.8,.46],[.74,.38]];
 const d=curve(F.map(([x,y])=>[+(x*w).toFixed(1),+(y*h).toFixed(1)])),rw=(many?13:17)*k;
 const t=document.createElementNS("http://www.w3.org/2000/svg","path");t.setAttribute("d",d);const len=t.getTotalLength(),on=[];for(let i=0;i<=70;i++)on.push(t.getPointAtLength(len*i/70));
 // miles to distance along the drawing: Whitehead sits on the headland
 let bend=[0,0];if(map){const wi=stops.findIndex(x=>x[0]==="Whitehead"),[hx,hy]=[F[9][0]*w,F[9][1]*h];let best=1e9;for(let i=0;i<=300;i++){const p=t.getPointAtLength(len*i/300),q=Math.hypot(p.x-hx,p.y-hy);if(q<best){best=q;bend=[miles_[wi],len*i/300]}}}
 const along=m=>!map?len*m/ROAD:m<=bend[0]?bend[1]*m/bend[0]:bend[1]+(len-bend[1])*(m-bend[0])/(ROAD-bend[0]);
 let land=null,onLand=()=>true;
 if(map){const cv=document.createElement("canvas").getContext("2d"),sh=[];for(let i=0;i<=90;i++){const p=t.getPointAtLength(len*i/90),q=t.getPointAtLength(Math.min(len,len*i/90+2)),z=t.getPointAtLength(Math.max(0,len*i/90-2)),a=Math.atan2(q.y-z.y,q.x-z.x),g=(rw*1.500+(i%3)*2.500*k);if(i%2===0)sh.push([+(p.x-Math.sin(a)*g).toFixed(1),+(p.y+Math.cos(a)*g).toFixed(1)])}
  const e=sh.at(-1);land=curve([...sh,[e[0]-w*.08,e[1]+4],[-30,e[1]+12]])+`L-30 ${h*.93}L${sh[0][0]-w*.04} ${h*.93}z`;const P=new Path2D(land);onLand=(x,y)=>cv.isPointInPath(P,x,y);
  const y=hz;o+=`<rect x="0" y="${y}" width="${w}" height="${h}" fill="url(#wa)"/><path fill="var(--sun)" opacity=".25" d="M${sx-9*k} ${y}h${18*k}l${22*k} ${h*.2}h${-62*k}z"/>`+put("scotland",w*.74,hz+2,k*1.100);
  for(let i=0;i<26;i++)o+=`<path class="wave" style="animation-delay:-${i*.5}s" stroke="var(--cloud)" stroke-width="2" stroke-linecap="round" d="M${r()*w} ${y+8+r()*(h-y)}h${10+r()*20}"/>`;
  o+=put("rathlin",w*(wide?.52:.5),hz+h*(wide?.05:.055),k*.8)+put("ferry",w*.92,h*(wide?.4:.36),k*.8)+put("boat",w*.93,h*.79,k*.75)+put("boat",w*.74,h*(wide?.3:.245),k*.55,1);
  const down=curve([[-20,h*.955],[w*.2,h*.975],[w*.45,h*.965],[w*.7,h*.94],[w*.88,h*.905],[w+20,h*.89]])+`V${h+20}H-20z`;
  o+=`<path d="${down}" fill="var(--h3)" stroke="var(--sand)" stroke-width="${5*k}"/><path d="${land}" fill="none" stroke="var(--cloud)" stroke-width="${16*k}" stroke-linejoin="round"/><path d="${land}" fill="var(--h2)" stroke="var(--sand)" stroke-width="${8*k}" stroke-linejoin="round"/><clipPath id="ld"><path d="${land}"/></clipPath>`}
 // fields: a patchwork with hedges between
 if(map)o+=`<g clip-path="url(#ld)">`;
 const L=6,top=hz+h*(map?.02:wet?.13:.05),cols=["var(--h3)","var(--h2)","var(--h1)","var(--h2)","var(--h1)","var(--h3)"],tint=kind==="moor"?["var(--heather)","var(--h4)","var(--hay)","none","var(--heather)","none"]:["var(--hay)","var(--h2)","var(--h4)","none","var(--plough)","none","var(--h1)"];
 for(let i=0;i<L;i++){const y=top+(h-top)*i/L*.98,H=(h-top)/L+h*.05,p=[[-20,y]],n=3+i%3;for(let j=1;j<n;j++)p.push([w*j/n,y+(r()-.5)*(h*.045+i*4)]);p.push([w+20,y+(r()-.5)*h*.02]);
  const d=`${curve(p)}V${h+20}H-20z`;o+=`<clipPath id="c${i}"><path d="${d}"/></clipPath><path fill="${cols[i]}" d="${d}"/><g clip-path="url(#c${i})">`;
  const m=wide?6:5,xs=[...Array(m+1)].map((_,j)=>[w*(j-.2+r()*.4)/(m-.4),(r()-.5)*w*.12]);let hd="";
  for(let j=0;j<m;j++){const[a,da]=xs[j],[b,db]=xs[j+1],f=tint[Math.floor(r()*tint.length)],pl=`M${a} ${y-30}Q${a+da*.3} ${y+H*.4} ${a+da} ${y+H}L${b+db} ${y+H}Q${b+db*.3} ${y+H*.4} ${b} ${y-30}z`;
   if(f!=="none"){o+=`<path fill="${f}" opacity=".8" d="${pl}"/>`;if(f==="var(--plough)"||f==="var(--hay)")for(let q=1;q<7;q++){const x=a+(b-a)*q/7,dx=da+(db-da)*q/7;o+=`<path fill="none" stroke="var(--furrow)" stroke-width="1.500" d="M${x} ${y-30}Q${x+dx*.3} ${y+H*.4} ${x+dx} ${y+H}"/>`}}
   if(j)hd+=`M${a} ${y-30}Q${a+da*.3} ${y+H*.4} ${a+da} ${y+H}`}
  const hw=2.500+i*.7;hd+=curve(p);
  o+=`<path fill="url(#sh)" d="${d}"/><path fill="none" stroke="var(--hedge)" stroke-width="${hw}" d="${hd}"/><path fill="none" stroke="var(--hedge)" stroke-width="${hw*1.900}" stroke-linecap="round" stroke-dasharray="0 ${hw*1.700}" d="${hd}"/><path fill="none" stroke="var(--h4)" stroke-width="${hw*.9}" stroke-linecap="round" stroke-dasharray="0 ${hw*1.700}" transform="translate(0 ${-hw*.4})" d="${hd}"/></g>`}
 // the lane, with a strip of grass up the middle
 if(map){o+="</g>";const p=t.getPointAtLength(0);o+=`<path fill="var(--stone2)" d="M${p.x-46*k} ${p.y+4*k}l${8*k} ${-14*k}h${88*k}l${14*k} ${20*k}v${12*k}h${-110*k}z"/><path fill="var(--stone)" d="M${p.x-46*k} ${p.y+4*k}l${8*k} ${-14*k}h${88*k}l${14*k} ${20*k}z"/>`;for(let i=0;i<7;i++){const z=(9+r()*20)*k,x=w*.005+i*8*k;o+=`<path fill="${i%2?"var(--roof)":"var(--stone2)"}" d="M${x} ${p.y-30*k}v${-z}h${7*k}v${z}z"/><rect x="${x+2*k}" y="${p.y-27*k-z}" width="${2.500*k}" height="${3*k}" fill="var(--lit)"/>`}}
 const at=miles_.map(s=>t.getPointAtLength(along(s))),used=[],free=(x,y,g)=>on.every(p=>Math.hypot(p.x-x,(p.y-y)*1.200)>g*.62)&&at.every(p=>Math.hypot(p.x-x,p.y-20*k-y)>g*1.500)&&used.every(p=>Math.hypot(p[0]-x,(p[1]-y)*1.500)>g*.95);
 const bits=[],want=kind==="moor"?["stack","whin","sheep","tree","sheep","whin","house","stack","tractor","sheep","whin","tree","sheep","cow"]:["house","sheep","tree","cow","whin","tractor","sheep","tree","bales","whin","sheep","house","cow","whin","sheep","tree","sheep","whin","house","tree","cow","bales"];
 for(const id of want.slice(0,many?(small?8:14):small?12:22))for(let a=0;a<40;a++){const x=w*(.04+r()*.92),y=top+h*.07+r()*(h-top-h*.08),s=k*(.55+.55*(y-top)/(h-top));if(!free(x,y,48*s+10*k)||!onLand(x,y+12*k)||!onLand(x+28*s,y)||!onLand(x-28*s,y))continue;used.push([x,y]);bits.push([y,put(id,x,y,s,r()<.5)]);if(id==="sheep"&&free(x+26*s,y+7*s,26*s)){bits.push([y+7*s,put(id,x+26*s,y+7*s,s*.85,1)])}break}
 o+=bits.sort((a,b)=>a[0]-b[0]).map(b=>b[1]).join("");
 o+=`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#0a2a14" stroke-opacity=".28" stroke-width="${rw+8}" transform="translate(0 ${4*k})"/><path d="${d}" stroke="var(--edge)" stroke-width="${rw+5}"/><path id="lane" d="${d}" stroke="var(--road)" stroke-width="${rw}"/><path d="${d}" stroke="var(--verge)" stroke-width="${rw*.2}" stroke-dasharray="${9*k} ${6*k}"/><path id="gone" d="${d}" stroke="var(--trail)" stroke-width="${rw*.5}" stroke-dasharray="${len}" stroke-dashoffset="${len}"/></g>`;
 const boxes=[],sc=k*(map?(small?.6:.68):small?1.050:1.250);
 stops.forEach(([nm,spr],i)=>{const p=at[i],up=map&&i>0&&i<stops.length-3&&p.y<F[9][1]*h+4,x=p.x-(up?30*sc:0),y=p.y-(up?rw*.2:rw*.8);boxes.push([x-28*sc,y-48*sc,56*sc,46*sc],[p.x-rw*.6,p.y-rw*.6,rw*1.200,rw*1.200]);o+=`<ellipse cx="${x+4*k}" cy="${y}" rx="${34*sc}" ry="${6*sc}" fill="#0a2a14" opacity=".25"/><g data-l="${esc(nm)}" transform="translate(${x} ${y})scale(${sc})"><rect x="-26" y="-44" width="52" height="60" fill="transparent"/>${LM[spr]}</g>`});
 stops.forEach((_,i)=>o+=`<circle class="stop" data-i="${i}" cx="${at[i].x}" cy="${at[i].y}" r="${rw*.5}" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>`);
 const hit=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])),laid=[];
 stops.forEach(([nm],i)=>{const p=at[i],lh=map?22:25,tw=nm.length*(map?6.600:7)+(map?14:20),fit=(x,y)=>[Math.max(6,Math.min(w-tw-6,x)),Math.max(hz,Math.min(h-lh-4,y)),tw,lh];let c;
  if(!map||hide||!i)c=fit(p.x-tw/2,p.y+(map&&!hide?24*k*mk+5:24*k));
  else{const g=rw*.5+6,cs=[[p.x-tw/2,p.y+g],[p.x+g,p.y-lh/2],[p.x+g-4,p.y+g-4],[p.x-tw-g+4,p.y+g-4],[p.x-tw-g,p.y-lh/2],[p.x-tw/2,p.y+g+16],[p.x+g,p.y+g+12],[p.x-tw*.7,p.y+g+8],[p.x-tw*.3,p.y+g+8]].map(([x,y])=>fit(x,y));c=cs.map((b,j)=>[b,j*14+laid.reduce((q,z)=>q+hit([b[0]-3,b[1]-2,b[2]+6,b[3]+4],z)*4,0)+boxes.reduce((q,z)=>q+hit(b,z),0)+on.reduce((q,z)=>q+(z.x>b[0]&&z.x<b[0]+tw&&z.y>b[1]&&z.y<b[1]+lh?60:0),0)]).sort((a,b)=>a[1]-b[1])[0][0]}
  laid.push(c);o+=`<g class="lab${map?" sm":""}" data-i="${i}"${hide?" visibility='hidden'":""}><rect x="${c[0]}" y="${c[1]}" width="${tw}" height="${lh}" rx="5" fill="#6b3f1d" stroke="#fff" stroke-width="${map?1.500:2}"/><text text-anchor="middle" x="${c[0]+tw/2}" y="${c[1]+lh/2+4.500}">${esc(nm)}</text></g>`});
 o+=`<g id="me"><circle r="${24*k*mk}" fill="var(--bg)" stroke="var(--trail)" stroke-width="${4*k}"/><g id="meb" transform="scale(${.52*k*mk})translate(-35 -31)"></g></g>`;
 box.innerHTML=`<svg class="land" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg><div class="sign"><h2>${esc(name)}</h2><p id="far"></p></div>`;
 R={len,along,k,small:hide,lane:$("#lane"),at:null};travel(true)}
$("#scene").addEventListener("click",e=>{const lm=e.target.closest("[data-l]");if(lm)return toast(lm.dataset.l);const g=e.target.closest("[data-f]");if(!g)return;toast(PROPS[g.dataset.f][0]);g.firstElementChild.nextElementSibling?.animate?.([{translate:"0 0"},{translate:"0 -10px"},{translate:"0 0"}],{duration:350,easing:"ease-out"})});
let anim=0;
function travel(jump){if(!R)return;const g=game(N),m=miles(g),st=roadOf(N)[2],STOPS=stopsOf(st),end=st.length-1,last=(g?.a||[]).filter(x=>x&&x.b>=0).at(-1),i=STOPS.findLastIndex(s=>m>=s);
 $("#meb").innerHTML=last?BEAST[last.b]:SHEEP;
 $("#far").textContent=g?i===end?`${m} miles. The whole road.`:`${m} miles. Next: ${st[i+1][0]} at ${STOPS[i+1]}`:`Journey ${N}, starting at ${st[0][0]}`;
 document.querySelectorAll(".stop").forEach(e=>e.setAttribute("fill",g&&+e.dataset.i<=i?"var(--trail)":"var(--bg)"));
 if(R.small)document.querySelectorAll(".lab").forEach(e=>e.setAttribute("visibility",!g&&+e.dataset.i===0?"visible":"hidden"));
 const to=R.along(m),from=jump||R.at==null?to:R.at;$("#gone").style.strokeDashoffset=R.len-to;
 cancelAnimationFrame(anim);const t0=performance.now(),D=matchMedia("(prefers-reduced-motion:reduce)").matches||jump?1:1100;
 const step=t=>{const f=Math.min(1,(t-t0)/D),e=f<.5?2*f*f:1-(2-2*f)**2/2,p=R.lane.getPointAtLength(from+(to-from)*e);$("#me")?.setAttribute("transform",`translate(${p.x} ${p.y})`);R.at=from+(to-from)*e;if(f<1)anim=requestAnimationFrame(step)};step(t0+(D===1?1:0))}

// ---------- screens ----------
const INFO=["league","stats","how"];
function show(v,back){const was=cur;cur=v;document.body.classList.toggle("play",v==="play");document.body.classList.remove("asking");clearInterval(tick);$("#hand")?.remove();
 // The phone's back button returns to the game from Leagues, Stats and Rules
 try{if(INFO.includes(v)){if(!back)history[INFO.includes(was)&&history.state?.v?"replaceState":"pushState"]({v},"")}else if(history.state?.v)history.replaceState(null,"")}catch{}
 for(const x of INFO)$("#n-"+x).setAttribute("aria-current",v===x);$("#n-play").setAttribute("aria-current",!INFO.includes(v));$("#n-play").textContent=game(N)?.done?"Today":"Play";
 ({home,play,results,league,stats,how})[v]();$("#side").scrollTop=0}
const start=()=>{const g=game(N);show(g?.done?"results":g?"play":"home")};
// A way back to the game from every other screen
const playBtn=()=>{const g=game(N);return g?.done?`<button data-play>Back to today's results</button>`:`<button class="go" data-play>${g?"Carry on with today's journey":"Play today's journey"}</button>`};
const wirePlay=()=>view.querySelectorAll("[data-play]").forEach(b=>b.onclick=start);
// A new road opens at 8am: move on to it, unless a game is being played
async function roll(){const n=clock().n;if(n===N||cur==="play")return;await getDays();if(cur==="play"||clock().n===N)return;N=clock().n;drawScene();regrade();if(cur==="home"||cur==="results")start();else $("#n-play").textContent=game(N)?.done?"Today":"Play"}
let ask=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();ask=e;if(cur==="home")home()});
const app=()=>matchMedia("(display-mode:standalone)").matches||navigator.standalone===true, ios=/iPhone|iPad|iPod/.test(navigator.userAgent), phone=ios||/Android/.test(navigator.userAgent);
const tip=()=>app()||!phone||S.tip?"":`<div class="tip"><h3>Put Loanen on your home screen</h3><p>${ios?"In Safari, tap the Share button, then Add to Home Screen.":ask?"It opens like any other app.":"In Chrome, tap the three dots, then Add to Home screen."} Do it before your first game, then play from the icon so your streak stays in one place.</p><div class="row">${ask?`<button id="t-add">Add it</button>`:""}<button id="t-no">Not now</button></div></div>`;
function wireTip(){if($("#t-no"))$("#t-no").onclick=()=>{S.tip=1;save();$(".tip").remove()};if($("#t-add"))$("#t-add").onclick=()=>{ask?.prompt();ask=null}}
function home(){const d=DAYS[N],[name,,st]=roadOf(N);
 if(!d){view.innerHTML=(offline?`<h1>Can't reach the road</h1><p>Loanen couldn't load today's questions. Check your signal and try again.</p>`:`<h1>The next road isn't ready yet</h1><p>Today's questions haven't been written. Check back in a wee while.</p>`)+`<button class="go" id="retry">Try again</button>`;$("#retry").onclick=async e=>{e.target.disabled=true;await getDays();if(cur==="home")start()};return}
 view.innerHTML=`<h1>Seven questions. One road.</h1><p>The obvious answer gets you down the road a bit. The one nobody else thinks of gets you a lot further, all the way from ${esc(st[0][0])} to ${esc(st.at(-1)[0])}.</p>
 <button class="go" id="b-go">Start today's journey</button><p class="soft small">25 seconds each. Guess as often as you like.</p>
 <div class="sp6">${ANIMALS.map((a,i)=>`<div class="r${i}">${beast(i)}<b>${a[0]}</b>${PTS[i]} miles</div>`).join("")}</div>
 ${tip()}<p class="soft small">Journey ${N} is ${esc(name)}. A new road opens every day at 8am. Tap things along the road to see what they are.</p>`;wireTip();
 $("#b-go").onclick=async()=>{if(clock().n!==N)return roll();if(game(N))return start();S.games[N]={i:0,t0:Date.now(),a:[],done:false};save();travel(true);show("play")}}

function play(){const g=game(N),q=DAYS[N]?.q[g.i];if(!q)return show("home");
 if(g.a[g.i])return reveal();document.body.classList.add("asking");
 g.tries??=[];const tr=g.tries[g.i]??=[];
 view.innerHTML=`<div class="row sp soft"><span>${g.i+1} of 7 · ${SUBJECTS[q.s]}</span><b id="secs"></b></div><div class="bar" id="bar"${S.slow?" hidden":""}><i></i></div><h2 class="q">${esc(q.q)}</h2><p class="soft">${esc(q.r)}</p>
 <form class="ans" id="f"><input id="answer" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Your answer" maxlength="60"><button>Send</button></form><div class="msg" id="msg" aria-live="polite"></div><div class="tries" id="tries"></div><button id="pass" style="align-self:flex-start">Skip this one</button>`;
 const inp=$("#answer"),msg=$("#msg"),paint=()=>$("#tries").innerHTML=tr.map(t=>`<s>${esc(t)}</s>`).join("");paint();inp.focus({preventScroll:true});
 const end=x=>{if(g.a[g.i])return;clearInterval(tick);g.a[g.i]=x;if(g.i===6){g.done=true;g.at=Date.now()}save();if(g.done)push();reveal(true)};
 $("#f").onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!norm(v))return;const r=check(q,v);
  if(r.hit)return end({v:r.hit.v,b:r.hit.b});
  if(r.near){msg.innerHTML=`Did you mean <span class="row" style="display:inline-flex">${r.near.map((o,i)=>`<button type="button" data-i="${i}">${esc(o.v)}</button>`).join("")}</span>`;msg.querySelectorAll("button").forEach(b=>b.onclick=()=>end({v:r.near[b.dataset.i].v,b:r.near[b.dataset.i].b}));}
  else msg.textContent=r.why||"Not on the list. Try another.";
  if(!tr.some(t=>norm(t)===norm(v))&&tr.length<30){tr.push(v);save();paint()}
  inp.select();inp.classList.remove("shake");void inp.offsetWidth;inp.classList.add("shake")};
 $("#pass").onclick=()=>end({v:null,b:-1});
 const t=()=>{if(S.slow){$("#secs").textContent="No timer";return}const left=Math.min(SECS,SECS-(Date.now()-g.t0)/1000);if(left<=0){const h=left>-2&&check(q,inp.value).hit;return end(h?{v:h.v,b:h.b}:{v:null,b:-1})}$("#secs").textContent=Math.ceil(left)+"s";$("#bar i").style.transform=`scaleX(${left/SECS})`;$("#bar").classList.toggle("low",left<6)};
 t();if(!g.a[g.i])tick=setInterval(t,100)}

const confetti=()=>`<div class="conf" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;background:${["#ffcf1f","#d8432f","#3f9ec0","#5fa33f","#b06fc4"][i%5]};animation-delay:${(i%9)*70}ms"></i>`).join("")}</div>`;
function reveal(fresh){document.body.classList.remove("asking");const g=game(N),x=g.a[g.i],last=g.i===6,before=miles(g)-(x.b>=0?PTS[x.b]:0),now=miles(g),st=roadOf(N)[2],pass=stopsOf(st).findLastIndex((s,i)=>i&&s>before&&s<=now);
 view.innerHTML=`<div class="soft">${g.i+1} of 7 · ${SUBJECTS[DAYS[N].q[g.i].s]}</div><h2>${esc(DAYS[N].q[g.i].q)}</h2><div class="spot r${x.b}">${x.b>3?confetti():""}${beast(x.b)}<div>${x.b<0?`<h3>No answer this time</h3><p>You stay where you are.</p>`:`<div class="mi">+<span id="up">${PTS[x.b]}</span> miles</div><h3>${esc(x.v)}</h3><p>${ANIMALS[x.b][0]}. ${ANIMALS[x.b][1]}</p>`}</div></div>${pass>0?`<p><b>You've reached ${esc(st[pass][0])}.</b></p>`:""}
 <button class="go" id="next">${last?"See how far you got":"Next question"}</button>`;
 if(fresh){travel();if(x.b>=0&&!matchMedia("(prefers-reduced-motion:reduce)").matches){const t0=performance.now(),f=t=>{const e=$("#up");if(!e)return;const p=Math.min(1,Math.max(0,(t-t0)/700));e.textContent=Math.round(PTS[x.b]*p);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}$("#next").focus({preventScroll:true});
 const seen=Date.now();$("#next").onclick=()=>{if(fresh&&Date.now()-seen<350)return;if(last){if(!g.done){g.done=true;save();push()}show("results")}else{g.i++;g.t0=Date.now();save();play()}}}

const shareText=()=>{const g=game(N);return`Loanen ${N}: ${roadOf(N)[0]}\n${miles(g)} miles\n${g.a.map(x=>x&&x.b>=0?EMO[x.b]:"➖").join("")}${GAME_URL?"\n"+GAME_URL:""}`};
function results(){const g=game(N),m=miles(g),st=roadOf(N)[2],i=stopsOf(st).findLastIndex(s=>m>=s),d=DAYS[N];
 view.innerHTML=`<div><div class="total">${m} miles</div><p>${i===st.length-1?"The whole road. Take a bow.":i?`You made it past ${esc(st[i][0])}.`:`You're still in sight of ${esc(st[0][0])}.`} ${streak()>1?streak()+" days in a row.":""}</p></div>
 <div class="beasts">${Array.from({length:7},(_,j)=>g.a[j]?.b>=0?beast(g.a[j].b):"<span>–</span>").join("")}</div>
 <div id="fresh"></div><button class="go" id="share">Share your result</button><div class="row"><button id="tol">Compare with friends</button><span class="soft small" id="cd"></span></div>
 <div>${g.a.map((x,j)=>{const q=d?.q[j],tr=[...new Set(g.tries?.[j]||[])].filter(t=>{if(!q)return false;const c=check(q,t);return!c.hit&&!c.many&&!c.near?.some(o=>o.v===x?.v)});return`<div class="res">${x?.b>=0?beast(x.b):`<span class="none soft">–</span>`}<div class="soft small">${esc(q?.q||SUBJECTS[j])}</div><span class="n">${x?.b>=0?PTS[x.b]:0} mi</span><div><b>${esc(x?.v||"No answer")}</b> <span class="soft small" data-c="${j}"></span></div><span></span>
 ${tr.length?`<div class="tryrow row small"><span class="soft">Turned away:</span>${tr.map(t=>{const done=(g.ap||[]).includes(j+"|"+t);return`<span class="row" style="gap:6px"><s>${esc(t)}</s><button data-ap="${j}" data-t="${esc(t)}"${done?" disabled":""}>${done?"Sent":"Are you sure?"}</button></span>`}).join("")}</div>`:""}
 ${q?`<details><summary>Every answer that counted</summary>${q.b.map((b,k)=>`<div class="band">${beast(k)}<span>${esc(b.split(";").map(a=>a.trim().split("|")[0]).join(", "))}</span></div>`).join("")}</details>`:""}</div>`}).join("")}</div>`;
 $("#share").onclick=()=>send(shareText(),"Copied. Paste it into the group chat.");$("#tol").onclick=()=>show("league");
 view.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>appeal(+b.dataset.ap,b.dataset.t,b));
 const c=()=>{const x=clock();if(x.n===N){$("#cd").textContent=`Next road in ${until(x.left)}`;return}$("#cd").textContent="";if(!$("#newroad")){$("#fresh").innerHTML=`<button class="go" id="newroad">A new road is open. Play it</button>`;$("#newroad").onclick=roll}};c();tick=setInterval(c,15000);
 push().then(ok=>ok&&counts())}
async function counts(){try{const n=N,c=await rpc("same",{p_key:S.key,p_n:n});if(cur!=="results"||n!==N||!c?.players)return;view.querySelectorAll("[data-c]").forEach(e=>{const j=+e.dataset.c,o=c.same?.[j]||0;if(game(N).a[j]?.v)e.textContent=o?`Also said by ${plural(o,"other player")}`:"Nobody else has said it yet"})}catch{}}
async function appeal(j,t,b){const g=game(N);b.disabled=true;
 try{await rpc("appeal",{p_key:S.key,p_n:N,p_q:j,p_answer:t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/’/g,"'").replace(/[^A-Za-z0-9 .,'&()/?!-]+/g," ").trim().slice(0,60)});b.textContent="Sent";(g.ap??=[]).push(j+"|"+t);save();toast("Sent. If it's added, you'll get the miles.")}
 catch(e){b.disabled=false;toast(e.message==="too many"?"That's plenty for one day. Try again tomorrow.":e.refused?"That one couldn't be sent.":"That didn't send. Check your signal and try again.")}}
// An appealed answer that has since been added gives its miles, for a week.
function regrade(){let up=0;for(const n in S.games){const g=S.games[n];if(!g.done||!DAYS[n]||clock().n-n>7)continue;for(const k of g.ap||[]){const j=+k.split("|")[0],t=k.slice(k.indexOf("|")+1),h=check(DAYS[n].q[j],t).hit;if(h&&h.b>(g.a[j]?.b??-1)){up+=PTS[h.b]-(g.a[j]?.b>=0?PTS[g.a[j].b]:0);g.a[j]={v:h.v,b:h.b}}}}
 if(up){save();push();if(cur==="results")results();toast(`An answer of yours now counts. That's ${up} more miles.`)}}

// ---------- shared scores ----------
let pushed="",pushing=null;
const pack=()=>{const o={};for(const n of Object.keys(S.games).filter(n=>S.games[n].done))o[n]={m:S.games[n].a.reduce((t,x)=>t+(x&&x.b>=0?CHECK[x.b]:0),0),a:S.games[n].a.map(x=>x&&x.b>=0?[x.v,x.b]:0)};return o};
// One save at a time, each with the latest scores. If this phone's clock ran ahead, leave out days that haven't opened.
function push(){return pushing=(pushing||Promise.resolve()).then(async()=>{const all=Object.entries(pack()).slice(-40);if(!all.length&&!S.leagues.length&&!S.left.length)return false;
 for(let k=0;k<3;k++){const doc={p_nick:clean(S.nick,20),p_leagues:S.leagues.map(l=>l.code),p_days:Object.fromEntries(all)},j=S.key+JSON.stringify(doc);if(j===pushed)return true;
  try{S.uid=await rpc("save",{p_key:S.key,...doc});pushed=j;save();return true}catch(e){if(e.message!=="bad day"||!all.length)return false;all.pop()}}return false})}
function merge(v){if(!v)return;S.nick||=v.nick||"";for(const n in v.days||{})if(!S.games[n]?.done&&Array.isArray(v.days[n].a))S.games[n]={done:true,a:v.days[n].a.map(x=>x?{v:x[0],b:x[1]}:{v:null,b:-1})};for(const l of v.leagues||[])if(!S.leagues.some(x=>x.code===l.code)&&!S.left.includes(l.code))S.leagues.push(l);save()}

let lgSel=null,span="today";
function invited(){const m=/^#join-([a-z0-9]{8,12})/i.exec(location.hash);if(!m)return false;S.inv=m[1].toLowerCase();save();try{history.replaceState(history.state,"",location.pathname+location.search)}catch{}return true}
function league(){if(S.inv&&S.leagues.some(l=>l.code===S.inv)){lgSel=S.leagues.find(l=>l.code===S.inv);S.inv="";save()}
 if(S.inv||!S.leagues.length)return lgForm();
 lgSel=S.leagues.find(l=>l.code===lgSel?.code)||S.leagues[0];const mine=lgSel;
 view.innerHTML=`<div class="row opt">${S.leagues.map(l=>`<button data-l="${esc(l.code)}" aria-pressed="${l===lgSel}">${esc(l.name)}</button>`).join("")}<button id="lnew">Join or start another</button></div><h1>${esc(lgSel.name)}</h1>${game(N)?.done?"":playBtn()}
 <div class="row tabs">${[["today","Today"],["week","This week"],["all","All time"]].map(([k,t])=>`<button data-s="${k}" aria-pressed="${span===k}">${t}</button>`).join("")}</div><div id="tab"><p class="soft">Fetching scores…</p></div>
 <button id="inv"${game(N)?.done?` class="go"`:""}>Invite friends</button><p class="soft small">League code: <b>${esc(lgSel.code)}</b></p>${game(N)?.done?playBtn():""}<hr>
 <form id="nf"><label for="nn">Your nickname</label><div class="ans"><input class="in" id="nn" maxlength="20" autocomplete="off" value="${esc(S.nick)}"><button>Change</button></div></form>
 <button id="leave" style="align-self:flex-start">Leave this league</button>`;wirePlay();
 view.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{lgSel=S.leagues.find(l=>l.code===b.dataset.l);league()});
 view.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{span=b.dataset.s;view.querySelectorAll("[data-s]").forEach(x=>x.setAttribute("aria-pressed",x===b));table()});
 $("#lnew").onclick=()=>{lgForm();$("#side").scrollTop=0};
 $("#inv").onclick=()=>send(`Join my Loanen league, ${mine.name}: ${GAME_URL}#join-${mine.code}\nPlaying from your home screen? Go to Leagues and use the code ${mine.code}`,"Invite copied");
 $("#nf").onsubmit=e=>{e.preventDefault();const v=clean($("#nn").value,20);if(!v)return toast("Pick a nickname first.");S.nick=v;save();$("#nn").blur();toast("You're now "+v+".");table()};
 $("#leave").onclick=e=>{if(e.target.dataset.sure){S.leagues=S.leagues.filter(l=>l.code!==mine.code);S.left=[...new Set([...S.left,mine.code])].slice(-50);lgSel=null;save();push();league();$("#side").scrollTop=0;toast("You've left "+mine.name+".")}else{e.target.dataset.sure=1;e.target.textContent="Press again to leave"}};
 table()}
let seq=0;
async function table(){const my=++seq,code=lgSel.code,wk=n=>Math.floor((BASE+n-1+3)/7),nowN=clock().n;if(span==="today"&&!game(nowN)?.done){$("#tab").innerHTML=`<p>Today's scores open once you've finished today's journey.</p>`;return}
 let l=null,sent=await push();try{l=await rpc("league",{p_code:code})}catch{}if(my!==seq||cur!=="league"||!$("#tab"))return;
 const ppl=[{nick:S.nick||"You",days:pack(),me:1},...(l?.players||[]).filter(p=>p.id!==S.uid)];
 const rows=ppl.map(p=>{let m=0,c=0;for(const n in p.days||{})if(span==="all"||(span==="today"?+n===nowN:wk(+n)===wk(nowN))){const a=p.days[n].a;m+=(Array.isArray(a)?a:[]).reduce((t,x)=>t+(PTS[x?.[1]]||0),0);c++}return{p,m,c}}).filter(r=>r.c||r.p.me).sort((a,b)=>b.m-a.m),rank=x=>rows.findIndex(q=>q.m===x.m)+1;
 $("#tab").innerHTML=`${l&&sent?"":`<p class="soft">Couldn't reach the shared scores just now. Yours is saved and will go up next time.</p>`}<table><thead><tr><th>Player</th>${span==="today"?"":"<th>Days</th>"}<th>Miles</th></tr></thead><tbody>${rows.map((r,i)=>{const a=span==="today"&&r.p.days[nowN]?.a;return`<tr><td><b>${rank(r)}. ${esc(r.p.nick||"Someone")}${r.p.me?" (you)":""}</b>${Array.isArray(a)?`<div class="small soft">${a.map(x=>x?esc(x[0]):"–").join(", ")}</div>`:""}</td>${span==="today"?"":`<td>${r.c}</td>`}<td>${r.m}</td></tr>`}).join("")}</tbody></table>${l&&rows.length<2?`<p class="soft small" style="margin-top:10px">Only you so far. Send the invite round.</p>`:""}`}
function lgForm(){const inv=S.inv,nick=`<label for="nick">Your nickname</label><input class="in" id="nick" maxlength="20" autocomplete="off" value="${esc(S.nick)}">`;
 view.innerHTML=inv?`<h1 id="iname">You've been invited to a league</h1><p>Pick a nickname and you're in. The table shows who went furthest today, this week and since the start.</p>
 <form id="jf">${nick}<input type="hidden" id="code" value="${esc(inv)}"><button class="go">Join the league</button></form><button data-play>${game(N)?.done?"Back to today's results":"Play first, join later"}</button><button id="no">No thanks</button>`
 :`<h1>Play against your friends</h1><p>A league is a table of who went furthest today, this week and since the start.</p>${nick}<hr>
 <h3>Start a league</h3><form id="mf"><label for="lname">League name</label><input class="in" id="lname" maxlength="30" autocomplete="off"><button class="go">Start league</button></form><hr>
 <h3>Join a league</h3><form id="jf"><label for="code">League code</label><input class="in" id="code" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Join league</button></form><hr>${S.leagues.length?`<button id="bk">Back to my league</button>`:""}${playBtn()}`;wirePlay();
 let busy=false;const who=()=>{const v=clean($("#nick").value,20);if(!v){toast("Pick a nickname first.");$("#nick").focus();return false}S.nick=v;save();return true};
 const run=async(f,job)=>{if(busy)return;busy=true;const b=f.querySelector("button");b.disabled=true;try{await job()}finally{busy=false;b.disabled=false}};
 const fin=async l=>{if(!S.leagues.some(x=>x.code===l.code))S.leagues.push(l);S.left=S.left.filter(c=>c!==l.code);S.inv="";lgSel=l;save();const sent=await push();if(cur==="league")show("league");toast(sent?`You're in ${l.name}.`:"You're in. Your scores will go up when you're back online.")};
 const room=()=>S.leagues.length<30||(toast("You're in 30 leagues already. Leave one first."),false);
 $("#jf").onsubmit=e=>{e.preventDefault();const t=$("#code").value.trim().toLowerCase(),c=(/#join-([a-z0-9]{8,12})/.exec(t)||[])[1]||t;if(!who()||!room())return;if(!/^[a-z0-9]{8,12}$/.test(c))return toast("That code doesn't look right.");
  run(e.target,async()=>{let l;try{l=await rpc("league",{p_code:c})}catch{return toast("Couldn't reach the leagues. Try again in a minute.")}if(!l)return toast("There's no league with that code.");await fin({code:c,name:clean(l.name,30)})})};
 if(inv){$("#no").onclick=()=>{S.inv="";save();S.leagues.length?league():start()};rpc("league",{p_code:inv}).then(l=>{if(l&&$("#iname")&&S.inv===inv)$("#iname").textContent=`You've been invited to ${clean(l.name,30)}`},()=>{})}
 else{$("#mf").onsubmit=e=>{e.preventDefault();const name=clean($("#lname").value,30);if(!who()||!room())return;if(!name)return toast("Give the league a name.");
  run(e.target,async()=>{const c=Array.from(crypto.getRandomValues(new Uint8Array(9)),x=>"abcdefghjkmnpqrstuvwxyz23456789"[x%31]).join("");try{await rpc("league_new",{p_code:c,p_name:name})}catch{return toast("Couldn't start the league. Try again in a minute.")}await fin({code:c,name})})};
  if($("#bk"))$("#bk").onclick=league}}

function streak(best){const d=Object.keys(S.games).filter(n=>S.games[n].done).map(Number).sort((a,b)=>a-b);if(best){let b=0,c=0;d.forEach((n,i)=>{c=d[i-1]===n-1?c+1:1;b=Math.max(b,c)});return b}let n=clock().n,c=0;if(!S.games[n]?.done)n--;while(S.games[n]?.done){c++;n--}return c}
function stats(){const g=Object.values(S.games).filter(x=>x.done),ms=g.map(miles),t=PTS.map((_,b)=>g.reduce((s,x)=>s+x.a.filter(a=>a&&a.b===b).length,0)),mx=Math.max(1,...t);
 view.innerHTML=`<h1>Your travels</h1>${g.length?"":"<p>Finish a journey and your record starts here.</p>"}<div class="nums"><div><b>${streak()}</b>day streak</div><div><b>${streak(true)}</b>best streak</div><div><b>${g.length}</b>journeys finished</div><div><b>${g.length?Math.round(ms.reduce((a,b)=>a+b,0)/g.length):0}</b>miles on average</div><div><b>${Math.max(0,...ms)}</b>furthest in a day</div><div><b>${ms.reduce((a,b)=>a+b,0)}</b>miles in all</div></div>
 <h2>Animals spotted</h2>${t.map((c,b)=>`<div class="tally">${beast(b)}<div class="t" style="width:${c/mx*100}%${c?"":";min-width:0"}"></div><b>${c}</b></div>`).join("")}<hr>${playBtn()}`;wirePlay()}
function how(){view.innerHTML=`<h1>How to play</h1><p>Each question asks for one thing out of many. Type any right answer. Your first right one is the one you keep, so think before you send the obvious one.</p>
 <div class="sp6">${ANIMALS.map((a,i)=>`<div class="r${i}">${beast(i)}<b>${a[0]}</b>${PTS[i]} miles</div>`).join("")}</div>
 <ul><li>You get 25 seconds a question, and as many wrong goes as you like.</li><li>Spelling doesn't have to be perfect. A near miss brings up "Did you mean".</li><li>A surname will do if only one person on the list has it.</li><li>Rarity is an estimate of how many people would say it, set before the day starts.</li><li>If an answer is turned away and you think it's right, press "Are you sure?" on your results.</li><li>Everyone gets the same questions. A new road opens at 8am.</li></ul>
 <h2>Settings</h2><div class="row opt"><button id="s-big" aria-pressed="${!!S.big}">Larger text</button><button id="s-slow" aria-pressed="${!!S.slow}">Play without the timer</button></div>
 <h3>Move to another phone</h3><p class="soft small">Copy your player code here, then paste it in on the other phone or in the home screen version. Keep it to yourself: whoever has it plays as you.</p><button id="k-copy">Copy my player code</button><form class="ans" id="k-form"><input id="k-in" aria-label="Player code" placeholder="Paste a player code" autocomplete="off" autocapitalize="off" maxlength="40"><button>Use it</button></form>
 <p class="soft small">Your games are saved in this browser. Your miles and answers are also kept in the game's own database. People in your leagues see them with your nickname; everyone else only sees how many players gave each answer.</p>
 <p class="soft small">Loanen is an Ulster-Scots word for a country lane. This is a fan-made game inspired by Boreen, the daily trivia game from Ireland. It isn't connected to Boreen.</p>${playBtn()}`;
 wirePlay();$("#k-copy").onclick=()=>{if(!Object.values(S.games).some(g=>g.done)&&!S.leagues.length)return toast("Finish a journey or join a league first, so there's something to move.");copy(S.key,"Player code copied");push()};
 $("#k-form").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button"),k=$("#k-in").value.trim().toLowerCase();if(!/^[a-f0-9]{32}$/.test(k))return toast("That isn't a player code.");if(k===S.key)return toast("That's this phone's own code.");b.disabled=true;let v;try{v=await rpc("load",{p_key:k})}catch{b.disabled=false;return toast("Couldn't reach the server. Try again in a minute.")}b.disabled=false;if(!v)return toast("No player has that code.");
  // take the old player on this phone out of its leagues, so nobody appears twice
  if(pushed||S.uid)rpc("save",{p_key:S.key,p_nick:S.nick,p_leagues:[],p_days:{}}).catch(()=>{});
  S.key=k;S.uid=null;S.nick=v.nick||S.nick;pushed="";S.left=[];merge(v);await push();if(cur!=="play")travel(true);toast("Welcome back"+(S.nick?", "+S.nick:"")+".");if(cur==="how")show("stats")};
 $("#s-big").onclick=()=>{S.big=S.big?0:1;save();document.documentElement.dataset.big=S.big;how()};$("#s-slow").onclick=()=>{S.slow=S.slow?0:1;const g=game(N);if(g&&!g.done&&!g.a[g.i])g.t0=Date.now();save();how()}}

// ---------- boot ----------
$("#logo").onclick=$("#n-play").onclick=()=>{if(clock().n!==N&&cur!=="play")roll().then(start);else start()};for(const x of INFO)$("#n-"+x).onclick=()=>show(x);
const ro=new ResizeObserver(()=>{clearTimeout(ro.t);ro.t=setTimeout(drawScene,80)});
addEventListener("popstate",e=>{if(document.body.classList.contains("asking")||/^#join-/i.test(location.hash))return;e.state?.v?show(e.state.v,true):INFO.includes(cur)&&start()});
addEventListener("hashchange",()=>{if(!invited())return;document.body.classList.contains("asking")?toast("Finish this question, then open Leagues to join."):show("league")});
// Another tab saved something: use it, so a finished game can't be started again
addEventListener("storage",e=>{if(e.key!==KEY||!e.newValue)return;let done=false;try{done=!!JSON.parse(e.newValue).games?.[N]?.done}catch{return}if(cur==="play"&&!done)return;load();if(done&&(cur==="home"||cur==="play"))start()});
async function boot(){load();N=clock().n;ro.observe($("#scene"));try{history.replaceState(null,"")}catch{}
 await getDays();N=clock().n;drawScene();invited()?show("league"):start();
 try{const v=await rpc("load",{p_key:S.key}),had=!!game(N)?.done,leagues=S.leagues.length;merge(v);if(!had&&game(N)?.done){travel(true);if(!INFO.includes(cur))start()}else if(cur==="league"&&!leagues&&S.leagues.length&&!S.inv&&!$("#nick")?.value&&!$("#lname")?.value)show("league")}catch{}
 regrade();push()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)roll()});setInterval(()=>{if(cur!=="results")roll()},30000);
boot()
}
