/* RPI IELTS Academic Practice Platform: application code.
   Data lives in content.js (TESTS, WRITING, SPEAKING). Writing auto-marking and chart drawing live in marking.js.
   Storage (claude.ai artifact database):
     results/<uid>              one summary per staff member: profile, lessons, attempts (read: admins + that person)
     results/<uid>/subs/<id>    full Writing / Speaking answers (read: admins + that person)
     marks/<uid>                teacher marks and comments (written by admins, read by that person)
     course/<lessonId>          lessons (read: everyone, written by admins) */
{
"use strict";
const $=id=>document.getElementById(id);
const M=$("main");
const fmtD=t=>t?new Date(t).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}):"–";
const fmtDT=t=>t?new Date(t).toLocaleString(undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"–";
const fb=b=>b==null||isNaN(b)?"–":(+b).toFixed(1);
const uid36=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),3000)}
function askConfirm(msg,yes="Yes",no="Cancel"){
 return new Promise(res=>{
  const o=document.createElement("div");o.id="cfm";
  o.innerHTML=`<div class="cfm-box"><p style="margin-top:0">${esc(msg)}</p><div class="row"><button class="btn" id="cfy">${esc(yes)}</button><button class="btn alt" id="cfn">${esc(no)}</button></div></div>`;
  document.body.appendChild(o);const end=v=>{o.remove();res(v)};$("cfy").onclick=()=>end(true);$("cfn").onclick=()=>end(false);$("cfy").focus();
 });
}

/* ---------- content lookups ---------- */
const READ=TESTS.filter(t=>!t.listening),LIST=TESTS.filter(t=>t.listening);
const byId=id=>TESTS.find(t=>t.id===id)||(typeof DRILLS!=="undefined"&&DRILLS.find(t=>t.id===id));
const lvl=t=>((t.title||"").split("·")[1]||"").trim();
const shortT=t=>(t.title||t).split("·")[0].replace("Academic Reading:","Reading:").trim();
const KIND={r:"Reading",l:"Listening",w:"Writing",s:"Speaking",m:"Mock exam",dr:"Reading drill",dl:"Listening drill",dw:"Writing drill"};
const isTest=a=>"rlws".includes(a.kind)&&a.kind.length===1;
const TL={heading:"Matching headings",tfng:"True / False / Not Given",ynng:"Yes / No / Not Given",mcq:"Multiple choice",fill:"Sentence and note completion",matchinfo:"Matching information",summary:"Summary completion",multi:"Choose two answers",table:"Table completion",flow:"Flow-chart completion",diagram:"Diagram labelling",short:"Short-answer questions"};
const GAPT=["summary","table","flow","diagram"];
const MOCKS=LIST.map((l,i)=>({n:i+1,level:l.level,l:l.id,r:READ[i%READ.length].id,w:i%WRITING.length,s:i%SPEAKING.length}));
const LBAND=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[0,2]];
const RBAND=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[0,2]];
const toBand=(tab,s)=>tab.find(b=>s>=b[0])[1];
function roundBand(m){const f=Math.floor(m),r=m-f;return r<0.25?f:r<0.75?f+.5:f+1}
function overall(arr){const a=arr.filter(x=>x!=null&&!isNaN(x));return a.length?roundBand(a.reduce((p,c)=>p+ +c,0)/a.length):null}

/* ---------- icons and page header ---------- */
const SV=(d,w=18)=>`<svg class="ic" viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
 r:SV('<path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/>'),
 l:SV('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>'),
 w:SV('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
 s:SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 d:SV('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
 t:SV('<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M10 9l4 2-4 2z"/><path d="M8 21h8"/>'),
 home:SV('<path d="M4 11l8-6 8 6v9H4z"/><path d="M10 20v-5h4v5"/>'),practice:SV('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
 mock:SV('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),course:SV('<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c3 2 7 2 10 0v-5"/>'),
 progress:SV('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),records:SV('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7M9 9h3"/>'),admin:SV('<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3 2.8 3 6"/>')};
const ph=(title,desc,right)=>`<div class="ph"><div><h1>${title}</h1>${desc?`<p>${desc}</p>`:""}</div><span class="sp"></span>${right||""}</div>`;

/* ---------- exam readiness ---------- */
const RD_DEFAULT=6.5,RD_DAYS=90,SK4=[["l","Listening"],["r","Reading"],["w","Writing"],["s","Speaking"]];
const RST={none:["Not started","tag"],building:["Building evidence","tag"],developing:["Developing","tag warn"],nearly:["Nearly ready","tag warn"],ready:["Meets the readiness criteria","tag ok"]};
function readiness(atts,mk,prof,dec){
 atts=atts||[];mk=mk||{};dec=dec||{};
 const tg=+dec.req||+(prof&&prof.target)||RD_DEFAULT,src=+dec.req?"admin":(prof&&+prof.target)?"own":"default";
 const floor=dec.min!=null&&dec.min!==""?+dec.min:tg-.5,st=stats(atts,mk),now=Date.now(),W=RD_DAYS*864e5;
 const rec=k=>atts.filter(a=>a.kind===k&&now-a.ts<W&&effBand(a,mk)!=null).length;
 const mocks=atts.filter(a=>a.kind==="m"&&now-a.ts<W&&a.comps&&a.comps.l!=null&&a.comps.r!=null&&a.comps.w!=null),lm=mocks[mocks.length-1];
 const last2=k=>atts.filter(a=>a.kind===k).map(a=>effBand(a,mk)).filter(x=>x!=null).slice(-2);
 const tm=k=>atts.filter(a=>a.kind===k&&mk[a.id]&&mk[a.id].band!=null).map(a=>+mk[a.id].band);
 const C=[
  {id:"ev",ok:SK4.every(([k])=>rec(k)>=2),t:"At least two tests in each skill in the last 90 days",d:SK4.map(([k,n])=>`${n} ${Math.min(rec(k),2)}/2`).join(" · "),go:"practice"},
  {id:"mock",ok:mocks.length>0,t:"A full mock exam (Listening, Reading and Writing) in the last 90 days",d:mocks.length?`${mocks.length} completed`:"None yet",go:"mock"},
  {id:"ov",ok:SK4.every(([k])=>st[k].cur!=null)&&st.all>=tg,t:`Estimated overall band of ${fb(tg)} or higher`,d:SK4.every(([k])=>st[k].cur!=null)?`Currently ${fb(st.all)}`:"Needs a result in all four skills",go:"progress"},
  {id:"lm",ok:!!lm&&lm.band!=null&&lm.band>=tg,t:`Latest full mock exam at ${fb(tg)} or higher`,d:lm?`Latest mock: ${fb(lm.band)}`:"No full mock exam yet",go:"mock"},
  {id:"sk",ok:SK4.every(([k])=>st[k].cur!=null&&st[k].cur>=floor),t:`Every skill at ${fb(floor)} or higher`,d:SK4.map(([k,n])=>`${n} ${fb(st[k].cur)}`).join(" · "),go:"practice"},
  {id:"cons",ok:SK4.every(([k])=>{const b=last2(k);return b.length>=2&&b.every(x=>x>=floor)}),t:`Your last two results in every skill at ${fb(floor)} or higher`,d:(w=>w.length?`Below ${fb(floor)} or too few results: ${w.join(", ")}`:"Consistent in all four skills")(SK4.filter(([k])=>{const b=last2(k);return !(b.length>=2&&b.every(x=>x>=floor))}).map(([,n])=>n)),go:"practice"},
  {id:"tch",ok:["w","s"].every(k=>{const b=tm(k);return b.length&&b[b.length-1]>=floor}),t:`Writing and Speaking marked by a teacher at ${fb(floor)} or higher`,d:["w","s"].map(k=>{const b=tm(k);return `${KIND[k]} ${b.length?fb(b[b.length-1]):"not marked yet"}`}).join(" · "),go:"practice"}];
 const n=atts.filter(a=>isTest(a)).length,met=C.filter(c=>c.ok).length;
 let status=!n?"none":!(C[0].ok&&C[1].ok)?"building":(st.all==null||tg-st.all>1)?"developing":met===C.length?"ready":"nearly";
 return {tg,src,floor,C,met,status,st,dec};
}
const rdTag=r=>r.dec&&r.dec.status==="ready"?`<span class="tag ok">Recommended for the real IELTS</span>`:r.dec&&r.dec.status==="notyet"?`<span class="tag red">Not yet: advice given</span>`:`<span class="${RST[r.status][1]}">${RST[r.status][0]}</span>`;
function checklistHTML(r,staff){
 return `<ol class="rdl">${r.C.map(c=>`<li class="${c.ok?"y":"n"}"><i aria-hidden="true">${c.ok?"✓":""}</i><div><b>${c.t}</b><small>${esc(c.d)}</small></div>${staff&&!c.ok?`<button class="btn alt sm" data-act="goto" data-v="${c.go}">${c.go==="mock"?"Take a mock":c.go==="progress"?"See progress":"Practise"}</button>`:""}</li>`).join("")}</ol>`;
}
function readyHTML(){
 const r=readiness(S&&S.attempts,MYMARKS,S&&S.profile,MYREADY),d=r.dec||{};
 const msg=d.status==="ready"?`<div class="rd-ok"><h2>You are ready to book your IELTS exam</h2><p>The RPI IELTS team has reviewed your results and recommends that you register for the real IELTS Academic test.</p>${d.note?`<blockquote>${esc(d.note)}</blockquote>`:""}<small>Recommendation given ${fmtD(d.ts)}. Keep practising with a test in each skill every week until your exam date.</small></div>`
  :d.status==="notyet"?`<div class="rd-no"><h3>Advice from the RPI IELTS team</h3>${d.note?`<blockquote>${esc(d.note)}</blockquote>`:""}<small>Given ${fmtD(d.ts)}. Keep working through the checklist below; your results are reviewed again as you progress.</small></div>`:"";
 const lead={none:"Take your first test to start building your readiness record.",building:"Keep practising: the platform needs enough recent results, including a full mock exam, to judge your readiness reliably.",developing:`You are more than one band below ${fb(r.tg)}. Focus on your weakest skill and the course lessons for it.`,nearly:"You are close. Work on the items not yet ticked below.",ready:"You meet every readiness criterion. The RPI IELTS team will review your results and confirm when you should book the real test."}[r.status];
 const lead2=d.status==="ready"?"Keep these criteria met until your exam: if your results drop, the checklist will show what to work on.":lead;
 return `<section class="card rdcard" aria-label="Exam readiness">${msg}
 <div class="rd-head"><div><h2>Exam readiness</h2><p class="mu">${lead2}</p></div><div class="rd-st">${rdTag(r)}<small>${r.met} of ${r.C.length} criteria met · target ${fb(r.tg)}${r.src==="default"?" (platform default; set yours in your profile)":r.src==="admin"?" (set by RPI)":""}</small></div></div>
 <div class="meter rd-m"><i style="width:${r.met/r.C.length*100}%"></i></div>
 ${checklistHTML(r,true)}</section>`;
}

/* ---------- platform ---------- */
const P={user:null,db:null,tts:null,dict:null,sample:null,assets:null,dl:null};
const ME={id:null,name:"",email:null,avatar:"",isAdmin:false,ready:false};
let S=null,MYMARKS={},MYREADY=null,saveBlocked=false,saving=Promise.resolve();
const use=async n=>{try{return window.claude&&window.claude.use?await window.claude.use(n):null}catch(e){return null}};
const canSave=()=>!!(P.db&&ME.id&&S&&!S.local&&!saveBlocked);
function writeErr(e){
 const c=e&&e.code;
 if(c==="invalid_argument"||c==="permission_denied"||c==="not_granted"){saveBlocked=true;toast("Your access level can't save results. Ask the administrator for Contributor access.");render()}
 else if(c==="quota_exceeded")toast("The platform's storage is full. Please tell the administrator.");
 else toast("Could not save just now. Please try again.");
}
/* Saving merges with what is already stored, so an older tab, a second device or the installed app can never wipe newer progress. */
function mergeRec(R,L){
 if(!R)return L;const o={...R,...L};
 const am=new Map();(R.attempts||[]).forEach(a=>am.set(a.id,a));(L.attempts||[]).forEach(a=>am.set(a.id,{...(am.get(a.id)||{}),...a}));
 o.attempts=[...am.values()].sort((a,b)=>(a.ts||0)-(b.ts||0)).slice(-400);
 const lk=new Map();[...(R.log||[]),...(L.log||[])].forEach(l=>lk.set(l.ts+"|"+l.e+"|"+l.x,l));o.log=[...lk.values()].sort((a,b)=>a.ts-b.ts).slice(-300);
 o.time={...(R.time||{})};Object.entries(L.time||{}).forEach(([k,v])=>{o.time[k]=Math.max(+o.time[k]||0,+v||0)});
 o.lessons={...(R.lessons||{}),...(L.lessons||{})};
 o.quiz={...(R.quiz||{})};Object.entries(L.quiz||{}).forEach(([k,v])=>{if(!o.quiz[k]||(v&&v.ts||0)>=(o.quiz[k].ts||0))o.quiz[k]=v});
 const rp=R.profile,lp=L.profile;o.profile=!lp?rp||null:!rp?lp:((lp.pts||0)>=(rp.pts||0)?lp:rp);
 o.visits=Math.max(+R.visits||0,+L.visits||0);o.seen=Math.max(R.seen||0,L.seen||0);o.last=Math.max(R.last||0,L.last||0);
 o.created=Math.min(R.created||Infinity,L.created||Infinity);if(!isFinite(o.created))o.created=Date.now();
 o.firstSeen=Math.min(R.firstSeen||o.created,L.firstSeen||o.created);
 return o;
}
/* No database (a standalone website, or a guest): keep the person's own progress on this device */
const DEV_KEY="ielts_device_state";
function devLoad(){try{const x=JSON.parse(localStorage.getItem(DEV_KEY)||"null");return x&&Array.isArray(x.attempts)?x:null}catch(e){return null}}
function devSave(){try{localStorage.setItem(DEV_KEY,JSON.stringify({...S,attempts:(S.attempts||[]).slice(-400),log:(S.log||[]).slice(-300)}));return "device"}catch(e){return false}}
const devMode=()=>!!(S&&S.local&&!P.db);
window.__rpiMerge=(R,L)=>mergeRec(R,L);
function saveS(){
 if(!canSave())return Promise.resolve(devMode()?devSave():false);
 S.uid=ME.id;S.last=Date.now();
 saving=saving.then(async()=>{
  const ref=P.db.doc("results/"+ME.id);let body;
  // re-read, merge and save; if another device saved in between, do it again
  for(let tryN=0;;tryN++){
   let R=null;
   try{const d=await ref.get();if(d.exists&&!(d.metadata&&d.metadata.fromCache))R=d.data()}catch(e){}
   body=JSON.parse(JSON.stringify(mergeRec(R?JSON.parse(JSON.stringify(R)):null,JSON.parse(JSON.stringify(S)))));
   try{await ref.set(body);break}catch(e){if(!(e&&e.code==="aborted")||tryN>=4)throw e;await new Promise(r=>setTimeout(r,150*(tryN+1)))}
  }
  // bring this tab up to date with anything saved elsewhere
  S.attempts=body.attempts;S.log=body.log;S.time=body.time;S.lessons=body.lessons;S.quiz=body.quiz;S.profile=body.profile;S.visits=body.visits;
 }).then(()=>true,e=>{writeErr(e);return false});
 return saving;
}
/* activity log + study time: everything a signed-in person does is recorded for their own progress view and the admin dashboard */
let logT=null;
function logAct(e,x){if(!canSave()&&!devMode())return;S.log=[...(S.log||[]),{ts:Date.now(),e,x:String(x||"").slice(0,120)}].slice(-300);clearTimeout(logT);logT=setTimeout(()=>saveS(),1500)}
const dayKey=t=>new Date(t).toISOString().slice(0,10);
let actLast=Date.now(),actMin=0;
["click","keydown","scroll","input"].forEach(ev=>addEventListener(ev,()=>{actLast=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(!(canSave()||devMode())||document.hidden||Date.now()-actLast>120000&&!(EX&&!EX.done))return;
 const k=dayKey(Date.now());S.time=S.time||{};S.time[k]=(S.time[k]||0)+1;const ks=Object.keys(S.time).sort();if(ks.length>200)delete S.time[ks[0]];
 if(++actMin%5===0)saveS()},60000);
addEventListener("visibilitychange",()=>{if(document.hidden&&canSave()&&actMin%5)saveS()});
async function addAttempt(a){a.id=a.id||"a"+uid36();a.ts=a.ts||Date.now();if(!S)return false;S.attempts=[...(S.attempts||[]),a].slice(-400);return saveS()}
async function saveSub(id,body){if(!canSave()){if(!devMode())return false;try{localStorage.setItem("ielts_dev_sub_"+id,JSON.stringify(body));return true}catch(e){return false}}try{await P.db.doc(`results/${ME.id}/subs/${id}`).set(body);return true}catch(e){writeErr(e);return false}}
const effBand=(a,mk)=>{const m=mk&&mk[a.id];return m&&m.band!=null?+m.band:a.ai!=null?+a.ai:a.band};
function stats(atts,mk){
 const o={};
 for(const k of "rlws"){const a=(atts||[]).filter(x=>x.kind===k).map(x=>({...x,eb:effBand(x,mk)})).filter(x=>x.eb!=null);
  o[k]={n:a.length,bands:a.map(x=>x.eb),best:a.length?Math.max(...a.map(x=>x.eb)):null,cur:a.length?overall(a.slice(-3).map(x=>x.eb)):null}}
 o.all=overall(["r","l","w","s"].map(k=>o[k].cur));return o;
}

/* ---------- routing ---------- */
const VIEWS={home:vHome,practice:vPractice,mock:vMock,course:vCourse,progress:vProgress,admin:vAdmin,records:vRecords};
let EX=null,MOCK=null,PLAY=null;
function curView(){const h=location.hash.slice(1);return VIEWS[h]?h:"home"}
function render(){
 setTimeout(showWelcome,0);
 if(!(EX&&!EX.done))document.body.classList.remove("inexam");
 if(EX&&!EX.done)return;
 const v=curView();
 document.querySelectorAll("#nav a").forEach(a=>a.classList.toggle("on",a.dataset.v===v));
 if((v==="admin"||v==="records")&&!ME.isAdmin){M.innerHTML=`<div class="empty">This section is for RPI IELTS administrators.</div>`;return}
 VIEWS[v]();
}
function leaveActivity(){document.body.classList.remove("inexam");stopAudio();if(EX&&EX.nt)clearInterval(EX.nt);if(EX&&EX.timer)clearInterval(EX.timer);if(window._wInt)clearInterval(window._wInt);EX=null;MOCK=null}
$("nav").addEventListener("click",async e=>{
 const a=e.target.closest("a");if(!a)return;
 if(EX&&!EX.done){e.preventDefault();if(await askConfirm("Leave this test? Your answers will not be saved.","Leave","Stay")){leaveActivity();location.hash=a.dataset.v;render()}}
 else{if(EX)leaveActivity();if(a.dataset.v===curView()){e.preventDefault();render();scrollTo(0,0)}}
});
addEventListener("hashchange",()=>{if(EX&&!EX.done)leaveActivity();else if(EX)leaveActivity();render();scrollTo(0,0)});
const go=v=>{if(location.hash.slice(1)===v)render();else location.hash=v;scrollTo(0,0)};

/* ---------- small pieces ---------- */
function banner(){
 if(!ME.ready)return "";
 if(!ME.id)return "";
 if(!P.db)return `<div class="note"><b>Saving isn't available in this view.</b> Open the platform from its main link on claude.ai, signed in with your RPI account, to save your results.</div>`;
 if(S&&S.local)return `<div class="note"><b>Saving is paused.</b> Your saved results couldn't be loaded just now. Reload the page to try again; practice still works.</div>`;
 if(saveBlocked)return `<section class="signin" aria-label="Access needed"><div><h2>You are signed in, but your results can't be saved yet</h2><p>Hello ${esc(firstName(ME.name)||"there")}. Your account has view-only access to the platform, so your tests and progress are not being recorded. Please ask the RPI IELTS team to give your account <b>Contributor</b> access. Once they do, reload this page; you don't need to sign in again.</p><p class="mu" style="font-size:14px;margin:0">Signed in as ${esc(ME.email||ME.name||"your claude.ai account")}. You can keep practising meanwhile.</p></div></section>`;
 return "";
}
function drillStatus(title){const a=(S&&S.attempts||[]).filter(x=>x.test===title);if(!a.length)return `<span class="tag">Not started</span>`;const b=Math.max(...a.map(x=>x.raw!=null?Math.round(x.raw/x.total*100):(x.band||0)));return `<span class="tag ok">Done ×${a.length}</span> <span class="tag">Best ${a[0].raw!=null?b+"%":"band "+fb(b)}</span>`}
const attemptsOf=t=>(S&&S.attempts||[]).filter(x=>(x.tid&&x.tid===t.id)||x.test===t.title);
function testStatus(t){
 const a=attemptsOf(t);
 if(!a.length)return `<span class="tag">Not started</span>`;
 const b=Math.max(...a.map(x=>effBand(x,MYMARKS)||0));
 return `<span class="tag ok">Done ×${a.length}</span> <span class="tag">Best band ${fb(b)}</span>`;
}
function profileBars(st,target){
 const K=[["r","Reading"],["l","Listening"],["w","Writing"],["s","Speaking"]];
 const tl=target?`<div class="tl" style="bottom:${target/9*100}%"><em>Target ${fb(target)}</em></div>`:"";
 return `<div class="prof">${tl}${K.map(([k])=>{const v=st[k].cur;return `<div class="col"><div class="bv ${v==null?"none":""}" style="height:${v==null?18:Math.max(6,v/9*100)}%">${v!=null?`<span>${fb(v)}</span>`:""}</div></div>`}).join("")}</div>
 <div class="plab">${K.map(([k,n])=>`<div>${n}<br><small class="mu">${st[k].n?st[k].n+" done":"no data"}</small></div>`).join("")}</div>`;
}
function nextUp(){
 const done=new Set((S&&S.attempts||[]).flatMap(a=>[a.test,a.tid]));
 const st=stats(S&&S.attempts,MYMARKS);
 const order=["r","l","w","s"].sort((a,b)=>(st[a].cur??0)-(st[b].cur??0)||st[a].n-st[b].n);
 for(const k of order){
  if(k==="r"){const t=READ.find(t=>!done.has(t.title)&&!done.has(t.id));if(t)return {k,t:t.title,act:`data-act="startR" data-id="${t.id}"`}}
  if(k==="l"){const t=LIST.find(t=>!done.has(t.title)&&!done.has(t.id));if(t)return {k,t:t.title,act:`data-act="startR" data-id="${t.id}"`}}
  if(k==="w"){const i=WRITING.findIndex(t=>!done.has(t.title)&&!done.has(t.id));if(i>=0)return {k,t:WRITING[i].title,act:`data-act="startW" data-i="${i}"`}}
  if(k==="s"){const i=SPEAKING.findIndex(t=>!done.has(t.title)&&!done.has(t.id));if(i>=0)return {k,t:SPEAKING[i].title,act:`data-act="startS" data-i="${i}"`}}
 }
 return null;
}

/* ---------- HOME ---------- */
function vHome(){
 const st=stats(S&&S.attempts,MYMARKS),pr=S&&S.profile,tg=pr&&+pr.target||null;
 const days=pr&&pr.examDate?Math.ceil((new Date(pr.examDate+"T00:00")-new Date())/864e5):null;
 const nx=nextUp();
 const marks=Object.entries(MYMARKS).map(([id,m])=>({...m,a:(S&&S.attempts||[]).find(x=>x.id===id)})).filter(x=>x.a).sort((a,b)=>b.ts-a.ts).slice(0,3);
 const recent=(S&&S.attempts||[]).slice(-5).reverse();
 M.innerHTML=`${banner()}
 ${reportHTML(st,pr,tg,days)}

 ${readyHTML()}
 <div class="grid g3">
  <div class="card"><h3>Recommended next</h3>${nx?`<p class="mu" style="margin:0 0 10px">${KIND[nx.k]} is where you have the least evidence or the lowest band.</p><p style="margin:0 0 12px"><b>${esc(nx.t)}</b></p><button class="btn sm" ${nx.act}>Start</button>`:`<p class="mu">You've tried every test. Retake your weakest skill or sit a mock exam.</p>`}</div>
  <div class="card"><h3>Teacher feedback</h3>${marks.length?marks.map(m=>`<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><div class="row"><b>${esc(m.a.test)}</b><span class="sp"></span><span class="tag red">Band ${fb(m.band)}</span></div>${m.comment?`<div style="white-space:pre-wrap;font-size:15px">${esc(m.comment.length>160?m.comment.slice(0,160)+"…":m.comment)}</div>`:""}<button class="btn alt sm" style="margin-top:6px" data-act="goto" data-v="progress">See full report in My progress</button></div>`).join(""):`<p class="mu">When a teacher marks your Writing or Speaking, their band and comments appear here.</p>`}</div>
  <div class="card"><h3>Recent activity</h3>${recent.length?`<table><tbody>${recent.map(a=>`<tr><td>${esc(shortT(a.test))}<br><small class="mu">${fmtD(a.ts)}</small></td><td class="n"><b>${fb(effBand(a,MYMARKS))}</b></td></tr>`).join("")}</tbody></table>`:`<p class="mu">Nothing yet. Your first result will show here.</p>`}</div>
 </div>
`;
}
const firstName=n=>{const w=String(n||"").trim().split(/\s+/)[0]||"";return w?w.charAt(0).toLocaleUpperCase()+w.slice(1):""};
function reportHTML(st,pr,tg,days){
 const K=[["l","Listening"],["r","Reading"],["w","Writing"],["s","Speaking"]],n=(S&&S.attempts||[]).filter(a=>isTest(a)).length;
 const x=b=>`${((Math.max(3,Math.min(9,b))-3)/6*100).toFixed(2)}%`;
 const pts=K.filter(([k])=>st[k].cur!=null).map(([k,nm])=>({k,nm,b:st[k].cur}));
 const lab={};pts.forEach(p=>{const key=p.b;lab[key]=(lab[key]||[]).concat(p.nm)});
 return `<section class="trf" aria-label="Your practice report">
 <div class="trf-head"><div><h1>${dispName()?`${esc(firstName(dispName()))}’s practice report`:"Your practice report"}</h1><p>Your estimated band in each skill, based on your last three results, and how far you are from your target.</p></div>
  <dl class="trf-meta"><dt>Target band</dt><dd>${tg?fb(tg):"Not set"}</dd>${days!=null?`<dt>Exam date</dt><dd>${days>0?`in ${days} days`:"passed"}</dd>`:""}${pr&&pr.dept?`<dt>Department</dt><dd>${esc(pr.dept)}</dd>`:""}<dt>Tests completed</dt><dd>${n}</dd></dl></div>
 <div class="trf-scores">${K.map(([k,nm])=>`<div class="trf-box"><span class="nm sk-${k}">${IC[k]} ${nm}</span><span class="bd ${st[k].cur==null?"none":""}">${st[k].cur==null?"–":fb(st[k].cur)}</span><small>${st[k].n?`${st[k].n} ${st[k].n===1?"test":"tests"} · best ${fb(st[k].best)}`:"No results yet"}</small></div>`).join("")}
  <div class="trf-box ov"><span class="nm">Overall band</span><span class="bd ${st.all==null?"none":""}">${st.all==null?"–":fb(st.all)}</span><small>${st.all==null?"Complete a test in each skill":tg?(st.all>=tg?"At or above your target":`${fb(tg-st.all)} below your target`):"Set a target band below"}</small></div></div>
 <div class="trf-scale"><div class="scale" role="img" aria-label="Band scale from 3 to 9 with your skill bands${tg?` and your target of ${fb(tg)}`:""}"><div class="ln"></div>
  ${Array.from({length:13},(_,i)=>3+i*.5).map(b=>`<span class="tk ${b%1?"h":""}" style="left:${x(b)}"></span>${b%1?"":`<span class="tl" style="left:${x(b)}">${b}</span>`}`).join("")}
  ${tg?`<span class="tg" style="left:${x(tg)}"><span>Target ${fb(tg)}</span></span>`:""}
  ${Object.entries(lab).map(([b,nms])=>{const k=pts.find(p=>p.b==b).k;return `<span class="pt" style="left:${x(+b)};background:var(--s${k})" title="${nms.join(", ")} ${fb(+b)}"></span>`}).join("")}</div>
  ${pts.length?`<div class="sleg">${pts.map(p=>`<span><i style="background:var(--s${p.k})"></i>${p.nm} ${fb(p.b)}</span>`).join("")}${tg?`<span><i class="t"></i>Target ${fb(tg)}</span>`:""}</div>`:`<p class="mu" style="margin:4px 0 0;font-size:14px">Your skill bands will appear on this scale after your first test.</p>`}</div>
 <div class="trf-actions"><button class="btn" data-act="goto" data-v="mock">${IC.mock} Take a full mock exam</button><button class="btn alt" data-act="goto" data-v="practice">${IC.practice} Practise one skill</button><button class="btn alt" data-act="goto" data-v="course">${IC.course} Study a skill</button></div></section>`;
}
const DEPTS=["CC","ELM","RPI Employee"];
const deptOf=v=>{const x=String(v||"").trim().toLowerCase();return DEPTS.find(d=>d.toLowerCase()===x)||""};
const deptSelect=(id,v)=>`<select id="${id}"><option value="">Choose your department</option>${DEPTS.map(d=>`<option ${deptOf(v)===d?"selected":""}>${d}</option>`).join("")}</select>`;
const profileDone=p=>!!(p&&String(p.fullName||"").trim().length>1&&deptOf(p.dept)&&+p.target);
const dispName=()=>(S&&S.profile&&S.profile.fullName)||ME.name||"";
window.__rpiName=()=>{try{return dispName()}catch(e){return ""}};
function welcomeHTML(){
 const p=(S&&S.profile)||{},bands=[4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9];
 return `<div id="welcome" role="dialog" aria-modal="true" aria-labelledby="wlH"><div class="wl-box"><div class="wl-top"><i>RPI</i><div><h2 id="wlH">Welcome to the RPI IELTS platform</h2><p>Before you start, tell us who you are and the band you are aiming for. It takes less than a minute.</p></div></div>
 <label class="f">Full name<input id="wlName" autocomplete="name" value="${esc(p.fullName||"")}" placeholder="e.g. Ahmed Al-Otaibi"></label>
 <label class="f">Department${deptSelect("wlDept",p.dept)}</label>
 <label class="f">The IELTS band you want to get<select id="wlTarget"><option value="">Choose a band</option>${bands.map(b=>`<option value="${b}" ${+p.target===b?"selected":""}>${b.toFixed(1)}</option>`).join("")}</select></label>
 <p class="wl-err" id="wlErr" role="alert"></p>
 <button class="btn" data-act="saveWelcome" style="width:100%">Start practising</button>
 <p class="mu" style="font-size:13px;margin:10px 0 0">You can change these details later under My progress.</p></div></div>`;
}
const LP_KEY="ielts_local_profile";
function localProfile(){try{return JSON.parse(localStorage.getItem(LP_KEY)||"null")}catch(e){return null}}
function showWelcome(){if(!ME.ready||document.getElementById("welcome")||(EX&&!EX.done)||curView()==="admin")return;
 if(canSave()?profileDone(S.profile):profileDone(localProfile()))return;
 if(!canSave()&&S&&!profileDone(S.profile)&&profileDone(localProfile()))return;document.body.insertAdjacentHTML("beforeend",welcomeHTML());setTimeout(()=>{const n=$("wlName");n&&n.focus()},50)}
function onboardHTML(p){
 p=p||{};const bands=[4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9];
 return `<div class="card" style="margin-bottom:20px;border-color:var(--ac)"><h3>${S&&S.profile?"Edit your profile":"Set up your profile"}</h3><p class="mu" style="margin-top:0">Your name, department and target band appear on your practice report.</p>
 <div class="grid g3"><label class="f">Full name<input id="pfName" value="${esc(p.fullName||ME.name||"")}"></label><label class="f">Department${deptSelect("pfDept",p.dept)}</label>
 <label class="f">Job title<input id="pfJob" value="${esc(p.job||"")}" placeholder="e.g. Lecturer"></label>
 <label class="f">Target band<select id="pfTarget">${bands.map(b=>`<option value="${b}" ${+p.target===b?"selected":""}>${b.toFixed(1)}</option>`).join("")}</select></label>
 <label class="f">Planned exam date<input id="pfDate" type="date" value="${esc(p.examDate||"")}"></label></div>
 <button class="btn" data-act="saveProfile">Save profile</button></div>`;
}

/* ---------- PRACTICE ---------- */
let PTAB="r";
function vPractice(){
 const tab=(k,n)=>`<button class="${PTAB===k?"on":""}" data-act="ptab" data-k="${k}"><span class="sk-${k}">${IC[k]}</span>${n}</button>`;
 let cards="";
 const TY={line:"Line graph",bar:"Bar chart",table:"Table",pie:"Pie charts",process:"Process diagram",map:"Maps"};
 const card=(t,meta,act,extra)=>`<div class="card tcard"><div class="row"><small class="lvl-${t.level}" style="font-weight:700">${t.level}</small>${extra?`<small class="mu">· ${extra}</small>`:""}<span class="sp"></span><small class="mu">${meta}</small></div><h3><span class="sk-${t.listening?"l":t.t1?"w":t.p1?"s":"r"}">${IC[t.listening?"l":t.t1?"w":t.p1?"s":"r"]}</span>${esc(shortT(t))}</h3><div>${testStatus(t)}</div><span class="sp"></span><div><button class="btn sm" ${act}>Start</button></div></div>`;
 const groups=(list,fn)=>`</div>`+LEVELS.map((L,li)=>{const items=list.map((t,i)=>[t,i]).filter(([t])=>t.level===L),dn=items.filter(([t])=>attemptsOf(t).length).length;
  return `<div class="lvlhead"><span class="lvlno lb-${L}">${li+1}</span><div><h2 style="margin:0">Level ${li+1} · ${L}</h2><small class="mu">${LEVEL_INFO[L]}</small></div><span class="sp"></span><span class="tag ${dn===items.length?"ok":""}">${dn} of ${items.length} done</span></div><div class="grid g3">${items.map(([t,i])=>fn(t,i)).join("")}</div>`}).join("")+`<div>`;
 if(PTAB==="r")cards=groups(READ,t=>card(t,"60 min · 3 passages",`data-act="startR" data-id="${t.id}"`));
 if(PTAB==="l")cards=groups(LIST,t=>card(t,"40 min · 4 sections",`data-act="startR" data-id="${t.id}"`));
 if(PTAB==="w")cards=groups(WRITING,(t,i)=>card(t,"60 min · 2 tasks",`data-act="startW" data-i="${i}"`,TY[t.t1.chart.type||"bar"]));
 if(PTAB==="d"){const dc=(t,meta,act,tags)=>`<div class="card tcard"><div class="row"><small style="font-weight:700;color:var(--ac)">Skill drill</small><span class="sp"></span><small class="mu">${meta}</small></div><h3>${esc(t.split("·")[1]||t)}</h3><div class="row" style="gap:6px">${tags}</div><div>${drillStatus(t)}</div><span class="sp"></span><div><button class="btn sm" ${act}>Start</button></div></div>`;
  const tg=f=>f.map(x=>`<span class="tag">${esc(TL[x]||x)}</span>`).join("");
  cards=`</div><h2>Reading drills</h2><div class="grid g3">${DRILLS.filter(d=>!d.listening).map(d=>dc(d.title,d.minutes+" min · 10 questions",`data-act="startR" data-id="${d.id}"`,tg(d.focus))).join("")}</div><h2 style="margin-top:22px">Listening drills</h2><div class="grid g3">${DRILLS.filter(d=>d.listening).map(d=>dc(d.title,"1 section · 10 questions",`data-act="startR" data-id="${d.id}"`,tg(d.focus))).join("")}</div><h2 style="margin-top:22px">Writing Task 1 drills</h2><div class="grid g3">${WDRILLS.map((d,i)=>dc(d.title,"20 min · Task 1",`data-act="startWD" data-i="${i}"`,`<span class="tag">${({pie:"Pie charts",table:"Table",process:"Process diagram",map:"Maps"})[d.t1.chart.type]}</span>`)).join("")}`}
 if(PTAB==="s")cards=groups(SPEAKING,(t,i)=>card(t,"11–14 min · Parts 1–3",`data-act="startS" data-i="${i}"`));
 const tips={r:"Read each passage on the left and answer on the right. You get a raw score out of 40 and an estimated band.",l:"Each section is read aloud once, by different voices for each speaker. Use headphones. The transcript appears after you submit.",w:"Task 1 (150+ words) and Task 2 (250+ words) in 60 minutes. When you submit, an AI examiner grades both tasks on the four official IELTS criteria and gives you a band; your teacher can confirm or change it.",d:"Short, focused practice sets for single skills: diagram labelling, maps, matching features, table and flow-chart completion, and Writing Task 1 types. Each drill takes 10–20 minutes and is linked from the Course lessons.",s:"Hear each question and answer by voice across Parts 1–3. When you submit, an AI examiner grades Fluency, Vocabulary and Grammar against the IELTS criteria; your teacher adds Pronunciation for the final band."};
 M.innerHTML=`${banner()}${ph("Practice","Twenty tests in each skill, ordered from easy to difficult, plus short drills for single question types.")}<div class="tabs">${tab("r","Reading")}${tab("l","Listening")}${tab("w","Writing")}${tab("s","Speaking")}${tab("d","Skill drills")}</div><div class="row" style="margin-top:-4px;margin-bottom:14px"><p class="mu" style="margin:0;flex:1">${tips[PTAB]}</p>${PTAB==="w"||PTAB==="s"?`<button class="btn alt sm" data-act="rubric" data-k="${PTAB}">View the marking criteria</button>`:""}</div><div class="grid g3">${cards}</div>`;
}

/* ---------- MOCK ---------- */
function vMock(){
 const past=(S&&S.attempts||[]).filter(a=>a.kind==="m").reverse();
 M.innerHTML=`${banner()}${ph("Full mock exam","Listening, Reading and Writing back to back, as on test day, with Speaking as an optional final part. Mock 1 is the easiest and Mock 20 the hardest.")}
 <div class="grid g2" style="align-items:start">
  <div class="card"><h3>How it works</h3>
   <ol style="padding-left:20px;margin:0 0 12px"><li><b>Listening</b> · 40 minutes, 4 sections</li><li><b>Reading</b> · 60 minutes, 3 passages</li><li><b>Writing</b> · 60 minutes, 2 tasks</li><li><b>Speaking</b> · about 12 minutes (optional, at the end)</li></ol>
   <p class="mu">Mock exams are ordered from Easy (Mock 1) to Difficult (Mock 20), so start low and work up. The parts run back to back, as on test day. Allow about 2 hours 45 minutes, in a quiet place with headphones. You get a band for each skill and an overall band.</p>
   <label class="f">Choose a mock exam<select id="mockPick" class="inp">${MOCKS.map((m,i)=>`<option value="${i}">Mock exam ${m.n} · ${m.level} · ${esc(shortT(byId(m.l)))}, ${esc(shortT(byId(m.r)))}, ${esc("Writing: "+WRITING[m.w].title.replace("Academic Writing: ","").split("·")[0].trim())}</option>`).join("")}</select></label>
   <button class="btn" data-act="startMock">Start mock exam</button></div>
  <div class="card"><h3>Your mock results</h3>${past.length?`<div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Exam</th><th class="n">L</th><th class="n">R</th><th class="n">W</th><th class="n">S</th><th class="n">Overall</th></tr></thead><tbody>${past.map(a=>`<tr><td>${fmtD(a.ts)}</td><td>${esc(a.test)}</td><td class="n">${fb(a.comps.l)}</td><td class="n">${fb(a.comps.r)}</td><td class="n">${fb(a.comps.w)}</td><td class="n">${fb(a.comps.s)}</td><td class="n"><b>${fb(a.band)}</b></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">No mock exams yet.</div>`}</div>
 </div>`;
}
const MSTAGE=["l","r","w"];
function startMock(i){
 logAct("mock","Mock exam "+(i+1)+" started");MOCK={i,set:MOCKS[i],comps:{},stage:0,id:"m"+uid36()};nextMock()}
function nextMock(){
 if(!MOCK)return;
 const st=MSTAGE[MOCK.stage],s=MOCK.set;
 if(st==="l")startExam(byId(s.l));else if(st==="r")startExam(byId(s.r));else if(st==="w")startWriting(s.w);else mockSummary();
}
function mockBar(){return MOCK?`<span class="tag red">Mock exam ${MOCK.set.n} · ${["Listening","Reading","Writing","Speaking"][MOCK.stage]||""}</span>`:""}
function mockNextBtn(){
 if(!MOCK)return "";
 const nxt=["Reading","Writing","results"][MOCK.stage]||"results";
 return `<button class="btn" data-act="mockNext">Continue to ${nxt}</button>`;
}
async function mockSummary(){
 EX=null;const c=MOCK.comps,ov=overall([c.l,c.r,c.w,c.s]);
 const att={id:MOCK.id,kind:"m",test:"Mock exam "+MOCK.set.n,comps:{l:c.l??null,r:c.r??null,w:c.w??null,s:c.s??null},band:ov};
 if(S){const ex=S.attempts.findIndex(a=>a.id===MOCK.id);if(ex>=0){S.attempts[ex]={...S.attempts[ex],...att};saveS()}else addAttempt(att)}
 const K=[["l","Listening"],["r","Reading"],["w","Writing"],["s","Speaking"]];
 M.innerHTML=`<div class="card" style="max-width:860px;margin:0 auto"><p class="mu" style="margin:0">Mock exam ${MOCK.set.n} complete</p><h1>Overall band ${fb(ov)}</h1>
 <div class="grid g4" style="margin:16px 0">${K.map(([k,n])=>`<div class="kpi card"><b>${fb(c[k])}</b><span>${n}</span></div>`).join("")}</div>
 <p class="mu">Overall is the average of the skills you completed, rounded to the nearest half band as IELTS does. Writing uses the automatic estimate until your teacher marks it.</p>
 <div class="row">${c.s==null?`<button class="btn" data-act="mockSpeak">Add the Speaking part</button>`:""}<button class="btn alt" data-act="mockEnd">Finish</button></div></div>`;
 scrollTo(0,0);
}

/* ---------- READING / LISTENING ENGINE ---------- */
const ROM=["i","ii","iii","iv","v","vi","vii","viii","ix","x"];
const radios=(q,n,vals)=>`<div>${q}</div>${vals.map(v=>`<label class="opt"><input type="radio" name="q${n}" data-n="${n}" value="${v}"> ${v}</label>`).join("")}`;
const RENDER={
 heading:(g,it,n)=>`<b>Paragraph ${it.label}</b> <select data-n="${n}"><option value="">Choose</option>${g.headings.map((h,i)=>`<option value="${ROM[i]}">${ROM[i]}</option>`).join("")}</select>`,
 tfng:(g,it,n)=>radios(it.q,n,["TRUE","FALSE","NOT GIVEN"]),
 ynng:(g,it,n)=>radios(it.q,n,["YES","NO","NOT GIVEN"]),
 mcq:(g,it,n)=>`<div>${it.q}</div>${it.options.map((o,i)=>`<label class="opt"><input type="radio" name="q${n}" data-n="${n}" value="${i}"><span><b>${"ABCDE"[i]}</b> ${o}</span></label>`).join("")}`,
 fill:(g,it,n)=>`${it.pre} <input type="text" data-n="${n}" autocomplete="off" spellcheck="false" aria-label="Answer ${n}"> ${it.post}`,
 matchinfo:(g,it,n)=>`<div>${it.q}</div><select data-n="${n}"><option value="">Choose</option>${g.letters.map(l=>`<option>${l}</option>`).join("")}</select>`,
 multi:(g,it,n)=>`<div>${it.q}</div>${it.options.map((o,i)=>`<label class="opt"><input type="checkbox" data-n="${n}" value="${i}"><span><b>${"ABCDE"[i]}</b> ${o}</span></label>`).join("")}`,
 short:(g,it,n)=>`<div>${it.q}</div><input type="text" data-n="${n}" autocomplete="off" spellcheck="false" aria-label="Answer ${n}" style="width:min(100%,280px);margin-top:4px">`
};
const norm=v=>String(v||"").trim().toLowerCase().replace(/[’‘`]/g,"'").replace(/[“”"]/g,"").replace(/^[£$€]\s*/,"").replace(/(\d),(\d{3})\b/g,"$1$2").replace(/(\d):(\d\d)/g,"$1.$2").replace(/\s*(a\.?m\.?|p\.?m\.?|%|per ?cent|°c|km|kilometres|minutes|hours)$/,"").replace(/-/g," ").replace(/\s+/g," ").replace(/[.,;!]$/,"").trim();
const CHECK={heading:(it,v)=>v===it.a,tfng:(it,v)=>v===it.a,ynng:(it,v)=>v===it.a,matchinfo:(it,v)=>v===it.a,mcq:(it,v)=>v===String(it.a),fill:(it,v)=>it.a.map(norm).includes(norm(v)),summary:(it,v)=>it.a.map(norm).includes(norm(v))};
CHECK.table=CHECK.flow=CHECK.diagram=CHECK.short=CHECK.summary;
const SHOW={heading:it=>it.a,tfng:it=>it.a,ynng:it=>it.a,matchinfo:it=>it.a,mcq:it=>"ABCDE"[it.a],fill:it=>it.a[0],summary:it=>it.a[0]};
SHOW.table=SHOW.flow=SHOW.diagram=SHOW.short=SHOW.summary;
function rowsFor(g,n){
 const box=(n,c,h)=>`<div class="q" id="q${n}"><button class="qn" data-flag="${n}" title="Flag for review">${c>1?n+"–"+(n+c-1):n}</button><div class="b">${h}<div class="res"></div></div></div>`;
 if(GAPT.includes(g.type)){
  const first=n+1;let gi=0;
  const gap=txt=>{const parts=txt.split("__");let h=parts[0];for(let i=1;i<parts.length;i++){const a=g.a[gi++];n++;EX.Q.push({n,g,it:{a},c:1});h+=`<span class="qn sm">${n}</span><input type="text" data-n="${n}" autocomplete="off" spellcheck="false" aria-label="Answer ${n}">`+parts[i]}return h};
  let h;
  if(g.type==="summary")h=gap(g.text);
  else if(g.type==="table")h=`<div class="scroll"><table class="gt"><thead><tr>${g.head.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${g.rows.map(r=>`<tr>${r.map(c=>`<td>${gap(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  else if(g.type==="flow")h=`<div class="flow">${g.steps.map(st=>`<div class="fbox">${gap(st)}</div>`).join(`<div class="farr" aria-hidden="true">↓</div>`)}</div>`;
  else{const st=n;h=`<div class="diag">${g.svg.replace(/§(\d+)/g,(m,k)=>st+ +k)}</div>${g.parts.map(pt=>`<div style="padding:4px 0">${gap(pt)}</div>`).join("")}`}
  return `<div class="q sum" id="q${first}"><div class="b">${g.title?`<div style="font-weight:700;margin-bottom:6px">${g.title}</div>`:""}${h}</div></div>`;
 }
 return g.items.map(it=>{const c=g.type==="multi"?it.a.length:1;n++;EX.Q.push({n,g,it,c});const h=RENDER[g.type](g,it,n);const f=n;n+=c-1;return box(f,c,h)}).join("");
}
function startExam(t,opts={}){
 logAct("start",(MOCK?"Mock exam · ":"")+(t&&t.title||"Test"));
 leaveAudioOnly();
 EX={t,L:!!t.listening,Q:[],ans:{},flags:new Set(),done:false,left:t.minutes*60,start:Date.now(),played:{},timer:null};
 let n=0;
 const pass=t.passages.map((p,pi)=>`<div class="pp" data-p="${pi}"><h2>${p.title}</h2><p class="intro">${p.intro}</p>${p.script?playerHTML(pi):p.paragraphs.map(([l,x])=>`<p class="para"><b>${l}</b>${x}</p>`).join("")}</div>`).join("");
 const qs=t.passages.map((p,pi)=>`<div class="pp" data-p="${pi}">`+p.groups.map(g=>{
  const first=n+1;const rows=rowsFor(g,n);const last=EX.Q[EX.Q.length-1];n=last.n+last.c-1;
  const lst=g.headings?`<ol type="i" style="margin:6px 0 10px;font-size:15px">${g.headings.map(h=>`<li>${h}</li>`).join("")}</ol>`:g.list?`<div class="aud" style="margin:6px 0 10px;padding:10px 14px">${g.list.map(x=>`<div style="padding:2px 0"><b>${x.slice(0,1)}</b>${x.slice(1)}</div>`).join("")}</div>`:"";
  return `<div class="grp"><h3>Questions ${first}–${n}</h3><div class="ins">${g.instruction}</div>${lst}${g.map?mapSVG(g.map):""}${rows}</div>`}).join("")+"</div>").join("");
 const pal=EX.Q.flatMap(q=>Array.from({length:q.c},(_,k)=>q.n+k));
 let qi=0;const partR=t.passages.map(p=>{const c=p.groups.reduce((s,g)=>s+(GAPT.includes(g.type)?g.a.length:g.items.reduce((x,it)=>x+(g.type==="multi"?it.a.length:1),0)),0);const a=qi+1;qi+=c;return [a,qi]});
 M.innerHTML=`<div class="exbar"><b>${esc(shortT(t))}</b>${mockBar()}${EX.L?"":`<small class="mu hlhint">Tip: select words in the passage to highlight them</small>`}<span class="sp"></span><button class="btn alt sm mob" data-act="jump" data-to="pass">${EX.L?"Audio":"Passage"}</button><button class="btn alt sm mob" data-act="jump" data-to="qs">Questions</button><span class="clock" id="clock"></span><button class="btn alt sm" data-act="exQuit">Exit</button><button class="btn sm" data-act="exSubmit" id="exSub">Submit</button></div>
 <div id="score"></div>
 <div class="row" style="margin-bottom:10px"><div class="tabs" id="ptabs" style="margin:0">${t.passages.map((p,i)=>`<button data-act="ptabEx" data-p="${i}">${EX.L?"Section":"Passage"} ${i+1}</button>`).join("")}</div><span class="sp"></span><small class="mu" id="answered"></small></div>
 <div class="split"><div class="pane sc ${EX.L?"":"passage"}" id="pass">${pass}</div><div class="pane sc" id="qs">${qs}</div></div>
 <p class="mu" style="font-size:13px;margin-top:10px">Use the bar at the bottom to jump to any question. Click a question's number to flag it for review; flagged questions are marked in orange.</p>
 <nav class="qnav" id="pal" aria-label="Question navigator">${partR.map(([a,b],pi)=>`<div class="qpart"><button class="qpl" data-act="ptabEx" data-p="${pi}">${EX.L?"Section":"Part"} ${pi+1}</button><div class="qnums">${pal.filter(j=>j>=a&&j<=b).map(j=>`<button data-j="${j}">${j}</button>`).join("")}</div></div>`).join("")}</nav>`;
 document.body.classList.add("inexam");
 showP(0);updAnswered();tick();EX.timer=setInterval(tick,1000);scrollTo(0,0);
}
function showP(i){document.querySelectorAll(".pp").forEach(e=>e.classList.toggle("on",e.dataset.p==i));document.querySelectorAll("#ptabs button").forEach((b,k)=>b.classList.toggle("on",k==i));const q=$("qs"),p=$("pass");if(q)q.scrollTop=0;if(p)p.scrollTop=0}
function tick(){
 if(!EX||EX.done)return;const c=$("clock");if(!c){clearInterval(EX.timer);return}
 const m=Math.floor(Math.max(0,EX.left)/60),s=Math.max(0,EX.left)%60;c.textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;c.classList.toggle("low",EX.left<300);
 if(EX.left--<=0){toast("Time is up. Your answers have been submitted.");submitExam()}
}
function updAnswered(){if(!EX)return;const tot=EX.Q.reduce((s,q)=>s+q.c,0);let k=0;EX.Q.forEach(q=>{if(q.g.type==="multi")k+=Math.min(q.c,document.querySelectorAll(`[data-n="${q.n}"]:checked`).length);else if((EX.ans[q.n]||"").trim())k++});const a=$("answered");if(a)a.textContent=`${k} of ${tot} answered`}
document.addEventListener("mouseup",()=>{
 if(!EX||EX.done||EX.L||!EX.Q)return;const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return;
 const r=sel.getRangeAt(0),pass=$("pass");if(!pass||!pass.contains(r.commonAncestorContainer))return;
 try{const m=document.createElement("mark");m.className="hl";r.surroundContents(m);sel.removeAllRanges()}catch(e){toast("Highlight one paragraph at a time.")}
});
document.addEventListener("click",e=>{const m=e.target.closest&&e.target.closest("mark.hl");if(m&&EX&&!EX.done){m.replaceWith(...m.childNodes)}});
M.addEventListener("input",onAns);M.addEventListener("change",onAns);
function onAns(e){
 const n=e.target.dataset&&e.target.dataset.n;if(!n||!EX||EX.done)return;
 if(e.target.type==="checkbox"){const q=EX.Q.find(q=>q.n==n);const boxes=[...document.querySelectorAll(`[data-n="${n}"]`)];const ch=boxes.filter(b=>b.checked);if(ch.length>q.c){e.target.checked=false;toast(`Choose ${q.c} answers only.`);return}for(let k=0;k<q.c;k++){const b=document.querySelector(`#pal [data-j="${+n+k}"]`);if(b)b.classList.toggle("done",k<ch.length)}}
 else{EX.ans[n]=e.target.value;const b=document.querySelector(`#pal [data-j="${n}"]`);if(b)b.classList.toggle("done",!!EX.ans[n].trim())}
 updAnswered();
}
async function submitExam(){
 if(!EX||EX.done)return;EX.done=true;clearInterval(EX.timer);stopAudio();
 const t=EX.t;let raw=0;const miss=[],types={},DET=[],gm=new Map();t.passages.forEach((p,pi)=>p.groups.forEach(g=>gm.set(g,pi)));
 const flagged=EX.flags?[...EX.flags].map(Number):[];
 EX.Q.forEach(({n,g,it,c})=>{
  let pts,ok,mine;
  if(g.type==="multi"){const sel=[...document.querySelectorAll(`[data-n="${n}"]:checked`)].map(i=>+i.value);pts=sel.filter(v=>it.a.includes(v)).length;ok=pts===c;mine=sel.map(v=>"ABCDE"[v]).join(", ")}
  else{mine=EX.ans[n];ok=!!CHECK[g.type](it,mine);pts=ok?1:0}
  raw+=pts;if(!ok)miss.push(n);const x=types[g.type]||(types[g.type]=[0,0]);x[0]+=pts;x[1]+=c;
  for(let k=0;k<c;k++){const b=document.querySelector(`#pal [data-j="${n+k}"]`);if(b){b.classList.remove("done","flag");b.classList.add(g.type==="multi"?(k<pts?"ok":"bad"):(ok?"ok":"bad"))}}
  const corr=g.type==="multi"?it.a.map(i=>"ABCDE"[i]).join(", "):SHOW[g.type](it);
  const shown=mine?(g.type==="mcq"?"ABCDE"[mine]:mine):"(blank)";
  DET.push({n,c,p:gm.get(g)??0,ty:g.type,y:mine?String(shown).slice(0,80):"",k:String(corr).slice(0,80),s:pts});
  document.querySelectorAll(`[data-n="${n}"]`).forEach(i=>i.disabled=true);
  if(GAPT.includes(g.type)){const i=document.querySelector(`input[data-n="${n}"]`);i.classList.add(ok?"ok":"bad");if(!ok)i.insertAdjacentHTML("afterend",`<small class="bad"> (${esc(corr)}) </small>`)}
  else{const el=$("q"+n);el.classList.add(ok?"ok":"bad");el.querySelector(".res").innerHTML=ok?`<span class="ok">Correct</span>`:`<span class="bad">Your answer: ${esc(shown)} · Correct: <b>${esc(corr)}</b></span>`}
 });
 document.querySelectorAll(".q.sum").forEach(el=>{});
 const DR=!!t.drill,total=EX.Q.reduce((s,q)=>s+q.c,0),scaled=Math.round(raw/total*40),band=DR?null:toBand(EX.L?LBAND:RBAND,scaled);
 const mins=Math.round((Date.now()-EX.start)/60000);
 const kind=DR?(EX.L?"dl":"dr"):EX.L?"l":"r";
 if(MOCK){MOCK.comps[kind]=band;MOCK.stage++}
 $("exSub").style.display="none";$("clock").textContent="Finished";$("clock").classList.remove("low");
 const tr=Object.entries(types).map(([k,v])=>`<div style="margin:6px 0"><div class="row"><span>${esc(TL[k]||k)}</span><span class="sp"></span><small>${v[0]}/${v[1]}</small></div><div class="meter"><i style="width:${v[0]/v[1]*100}%;background:${v[0]/v[1]<.6?"var(--bad)":"var(--ok)"}"></i></div></div>`).join("");
 $("score").innerHTML=`<div class="card" style="margin-bottom:12px"><div class="scorebox"><div class="big">${DR?Math.round(raw/total*100)+"%":fb(band)}</div><div><h2 style="margin:0">${raw} / ${total} correct</h2><p class="mu" style="margin:4px 0 0">${DR?`Skill drill · ${mins} min. Drills give a percentage, not a band. Review each answer below, then try a full test.`:`Estimated ${EX.L?"Listening":"Academic Reading"} band from a score of ${scaled}/40 · ${mins} min. Official conversion tables vary slightly between test versions.`}</p><p id="saved" class="mu" style="margin:4px 0 0"></p></div></div>
  <div class="grid g2"><div>${tr}</div><div class="row" style="align-content:flex-start">${MOCK?mockNextBtn():`<button class="btn" data-act="${DR?"backDrills":"goto"}" data-v="practice">Back to ${DR?"skill drills":"practice"}</button>`}<button class="btn alt" data-act="reviewTop">Review answers below</button></div></div></div>`;
 EX.t.passages.forEach((p,pi)=>{if(p.script&&$("tr"+pi))$("tr"+pi).innerHTML="<h3>Transcript</h3>"+p.script.map(l=>`<p><b>${esc(l.s)}:</b> ${esc(l.t)}</p>`).join("")});
 scrollTo({top:0,behavior:"smooth"});
 const did="a"+uid36(),parts=t.passages.map((p,pi)=>{const q=DET.filter(d=>d.p===pi);return [q.reduce((a,d)=>a+d.s,0),q.reduce((a,d)=>a+d.c,0)]}),blank=DET.filter(d=>!d.y).length;
 const ok=await addAttempt({id:did,det:did,kind,test:t.title,tid:t.id,raw,total,band,types,mins,parts,blank,flagged:flagged.length,mock:MOCK?MOCK.id:undefined});
 if(ok)saveSub(did,{id:did,ts:Date.now(),kind,test:t.title,tid:t.id,detail:DET,flagged,secs:Math.round((Date.now()-EX.start)/1000)});
 const sv=$("saved");if(sv)sv.textContent=ok==="device"?"Saved on this device.":ok?"Result saved to your progress.":canSave()?"":"Not saved (practice only).";
}

/* listening audio: Claude voices when available, browser voices otherwise */
const VOICES=["airy","glassy","buttery","rounded"];
function playerHTML(pi){
 return `<div class="aud">${pi===0?`<div class="row" style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--bd)"><button class="btn sm" data-act="playAll">Play the whole test (exam mode)</button><small class="mu">All four sections play in order, with a short pause to read the next questions, as in the real test.</small></div>`:""}<div class="row"><button class="btn sm" data-act="play" data-pi="${pi}">Play</button><button class="btn alt sm" data-act="pause">Pause</button><div class="wave" id="wave${pi}"><i></i><i></i><i></i><i></i><i></i><i></i></div><span id="ast${pi}" class="mu"></span></div>
 <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px"><input type="checkbox" id="rp${pi}"> Practice mode: allow replaying this section</label>
 <p class="mu" style="font-size:13px;margin:8px 0 0">${P.tts?"Read aloud in Claude voices, a different voice for each speaker.":"Read aloud by your browser's voices."} In the real test you hear each section once: use headphones and don't replay.</p>
 <div id="tr${pi}" class="tr"></div></div>`;
}
function nextSection(pi){
 if(!EX||!EX.cont||EX.done||pi>=EX.t.passages.length-1)return;let w=30;showP(pi+1);
 const tk=()=>{if(!EX||!EX.cont||EX.done){clearInterval(EX&&EX.nt);return}setSt(pi+1,`Section ${pi+2} starts in ${w} s. Read the questions now.`,false);if(w--<=0){clearInterval(EX.nt);playSection(pi+1)}};
 clearInterval(EX.nt);tk();EX.nt=setInterval(tk,1000);
}
function setSt(pi,t,on){const e=$("ast"+pi);if(e)e.textContent=t;const w=$("wave"+pi);if(w)w.classList.toggle("on",!!on)}
function leaveAudioOnly(){stopAudio()}
function stopAudio(){const p=PLAY;PLAY=null;try{P.tts&&P.tts.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}if(p)setSt(p.pi,"Stopped",false)}
function playSection(pi){
 if(!EX)return;const p=EX.t.passages[pi];
 if(PLAY&&PLAY.paused&&PLAY.pi===pi){PLAY.paused=false;try{PLAY.mode==="tts"?P.tts.resume():speechSynthesis.resume()}catch(e){}setSt(pi,"Playing…",true);return}
 if(EX.played[pi]&&!($("rp"+pi)||{}).checked){setSt(pi,"Already played. Tick practice mode to replay.");return}
 stopAudio();
 const names=[...new Set(p.script.map(l=>l.s))];
 if(P.tts){
  const lines=[{text:p.title.replace(/^Section (\d+):/,"Section $1.")+". "+p.intro,voice:"rounded",language:"en"},...p.script.map(l=>({text:l.t,voice:VOICES[names.indexOf(l.s)%3],language:"en"}))];
  const me={pi,mode:"tts"};PLAY=me;setSt(pi,"Playing…",true);
  P.tts.speak(lines).then(()=>{if(PLAY===me){PLAY=null;EX&&(EX.played[pi]=true);setSt(pi,"Finished",false);nextSection(pi)}}).catch(e=>{if(PLAY!==me)return;PLAY=null;if(e&&(e.code==="not_granted"||e.code==="unavailable")){P.tts=null;playSection(pi)}else setSt(pi,e&&e.code==="rate_limited"?"Busy, try again in a moment.":"Stopped",false)});
  return;
 }
 if(!("speechSynthesis" in window)){setSt(pi,"Audio is not available in this browser.");return}
 const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));let i=0;const me={pi,mode:"web"};PLAY=me;
 const next=()=>{if(PLAY!==me)return;if(i>=p.script.length){PLAY=null;EX&&(EX.played[pi]=true);setSt(pi,"Finished",false);nextSection(pi);return}
  const l=p.script[i++],k=names.indexOf(l.s),u=new SpeechSynthesisUtterance(l.t);if(vs.length)u.voice=vs[k%vs.length];u.lang="en-GB";u.pitch=[1,.8,1.2,.9][k%4];u.rate=.95;u.onend=()=>setTimeout(next,350);speechSynthesis.speak(u)};
 setSt(pi,"Playing…",true);next();
}
function pauseAudio(){if(!PLAY)return;const pi=PLAY.pi;if(PLAY.paused){PLAY.paused=false;try{PLAY.mode==="tts"?P.tts.resume():speechSynthesis.resume()}catch(e){}setSt(pi,"Playing…",true)}else{PLAY.paused=true;try{PLAY.mode==="tts"?P.tts.pause():speechSynthesis.pause()}catch(e){}setSt(pi,"Paused",false)}}

/* ---------- WRITING ---------- */
const wc=v=>v.trim()?v.trim().split(/\s+/).length:0;
const clampB=v=>{const n=Math.round(+v);return isNaN(n)?null:Math.max(0,Math.min(9,n))};
const avgOf=(o,cs)=>cs.reduce((s,c)=>s+(+o[c].band||0),0)/cs.length;
function critFill(cs,band,why){return Object.fromEntries(cs.map(c=>[c,{band,evidence:"",comment:why,improve:band===0?"Write a full response to the question.":"Write a longer, complete response."}]))}
function showRubric(kind){
 const cs=kind==="s"?SPC:["ta","tr","cc","lr","gra"],o=document.createElement("div");o.id="cfm";
 o.innerHTML=`<div class="cfm-box" style="max-width:920px;max-height:88vh;overflow:auto"><div class="row"><h2 style="margin:0">${kind==="s"?"Speaking":"Writing"} marking criteria</h2><span class="sp"></span><button class="btn alt sm" id="rbx">Close</button></div>
 <p class="mu">Summarised from the public IELTS band descriptors. ${kind==="s"?"Each of the four criteria gets a whole band. Your Speaking band is their average, rounded down to the nearest half band.":"Each task gets a whole band for four criteria (Task 1 uses Task Achievement, Task 2 uses Task Response). Task 2 counts twice as much as Task 1, and the Writing band is rounded down to the nearest half band."}</p>
 ${cs.map(c=>`<h3 style="margin-top:16px">${RUBRIC[c].name}${c==="ta"?" (Task 1)":c==="tr"?" (Task 2)":""}</h3><table><tbody>${[9,8,7,6,5,4,3].map(b=>`<tr><td class="n" style="width:40px"><b>${b}</b></td><td>${esc(RUBRIC[c].d[b])}</td></tr>`).join("")}</tbody></table>`).join("")}</div>`;
 document.body.appendChild(o);$("rbx").onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};
}
function writingPrompt(k,t,text,n){
 const cs=k?W2C:W1C,min=k?250:150;
 return `You are a certified IELTS Academic Writing examiner. Mark this Writing Task ${k+1} response strictly against the band descriptors below, exactly as a trained examiner would.
Rules:
- Give each criterion a WHOLE band from 0 to 9, using "best fit": choose the band whose descriptor fits the response as a whole, then check that the band above does not fit better. Do not inflate; most real candidates score between 5 and 7.
- Task ${k+1} needs at least ${min} words. This response has ${n} words. Under-length responses lose marks in ${k?"Task Response":"Task Achievement"}.
- Wording copied from the question does not count. Penalise memorised, off-topic or irrelevant language${k?", an unclear position, and ideas that are listed but not developed":", a missing or unclear overview, and inaccurate or invented data"}.
- Judge only what is written. Quote short evidence from the response.
Return ONLY JSON: {"criteria":{${cs.map(c=>`"${c}":{"band":6,"evidence":"short quote or observation","comment":"one or two sentences linking the response to the descriptor","improve":"one specific action for the next band"}`).join(",")}},"summary":"two sentences","corrections":[{"wrong":"exact phrase from the response","right":"corrected version","why":"short reason"}]} with up to 6 corrections.

BAND DESCRIPTORS
${rubricText(cs)}

TASK ${k+1} QUESTION: ${k?t.t2:t.t1.prompt}
${k?"":"TASK 1 DATA: "+JSON.stringify(t.t1.chart)+"\n"}RESPONSE (${n} words):
${text}`;
}
async function gradeTask(k,t,text){
 const cs=k?W2C:W1C,n=wc(text);let r;
 if(n===0)r={crit:critFill(cs,0,"No answer was written."),summary:"No answer was written for this task.",corrections:[]};
 else if(n<=20)r={crit:critFill(cs,1,"Responses of 20 words or fewer are rated at band 1."),summary:"The response is far too short to be assessed above band 1.",corrections:[]};
 else{
  const j=await P.sample.json(writingPrompt(k,t,text,n),{modelTier:"complex"});const c=(j&&j.criteria)||{};
  r={crit:Object.fromEntries(cs.map(x=>{const v=c[x]||{},b=clampB(v.band);if(b==null)throw{code:"bad_grade"};return [x,{band:b,evidence:String(v.evidence||""),comment:String(v.comment||""),improve:String(v.improve||"")}]})),summary:String(j.summary||""),corrections:Array.isArray(j.corrections)?j.corrections.slice(0,6):[]};
 }
 r.words=n;r.avg=avgOf(r.crit,cs);r.band=floorHalf(r.avg);return r;
}
async function gradeWriting(t,tx){
 const [a,b]=await Promise.all([gradeTask(0,t,tx[0]),gradeTask(1,t,tx[1])]);
 return {by:"ai",t1:a,t2:b,band:floorHalf((a.avg+2*b.avg)/3)};
}
function critTable(cs,g,teacher){
 return `<div class="scroll"><table class="stack"><thead><tr><th>Criterion</th><th class="n">Band</th>${teacher?`<th class="n">Teacher</th>`:""}<th>What this band means</th><th>Examiner comment</th><th>Next step</th></tr></thead><tbody>${cs.map(c=>{const x=g.crit[c];return `<tr><td><b>${RUBRIC[c].name}</b></td><td class="n"><b style="font-size:20px">${x.band}</b></td>${teacher?`<td class="n"><b style="font-size:20px;color:var(--ac)">${teacher[c]??"–"}</b></td>`:""}<td><small>${esc(descFor(c,x.band))}</small></td><td>${esc(x.comment)}${x.evidence?`<br><small class="mu">Evidence: “${esc(x.evidence)}”</small>`:""}</td><td><small>${esc(x.improve)}</small></td></tr>`}).join("")}</tbody></table></div>`;
}
function corrList(cs){cs=(cs||[]).filter(c=>c&&c.wrong);return cs.length?`<p style="margin-bottom:4px"><b>Language corrections</b></p><ul style="margin-top:0">${cs.map(c=>`<li><s>${esc(c.wrong)}</s> → <b>${esc(c.right)}</b>${c.why?` <small class="mu">(${esc(c.why)})</small>`:""}</li>`).join("")}</ul>`:""}
function reportW(g,mark,t){
 if(!g||g.by!=="ai")return `<div class="card"><h3>Automatic estimate · band ${fb(g&&g.band)}</h3><p class="mu">AI examiner grading was not available, so this band comes from an automatic text check (length, structure, linking, vocabulary variety, accuracy of figures). Your teacher will mark it against the IELTS criteria.</p>${mark?markBox(mark):""}</div>`;
 const tm=mark&&mark.crit;
 return `<div class="card"><div class="scorebox"><div class="big">${fb(mark&&mark.band!=null?mark.band:g.band)}</div><div><h2 style="margin:0">Writing band ${mark&&mark.band!=null?"(teacher)":"(AI examiner)"}</h2><p class="mu" style="margin:4px 0 0">Task 1: ${fb(g.t1.band)} · Task 2: ${fb(g.t2.band)} · Task 2 counts double; rounded down to the nearest half band, as in IELTS.${mark&&mark.band!=null?` AI examiner band was ${fb(g.band)}.`:""}</p></div></div>
 ${mark?markBox(mark):""}
 <h3>Task 1 · ${g.t1.words} words · band ${fb(g.t1.band)}</h3><p>${esc(g.t1.summary)}</p>${critTable(W1C,g.t1,tm&&tm.t1)}${corrList(g.t1.corrections)}
 <h3 style="margin-top:18px">Task 2 · ${g.t2.words} words · band ${fb(g.t2.band)}</h3><p>${esc(g.t2.summary)}</p>${critTable(W2C,g.t2,tm&&tm.t2)}${corrList(g.t2.corrections)}
 ${t&&(t.m1||t.m2)?`<details style="margin-top:12px"><summary><b>Model answer structure</b></summary>${t.m1?`<p><b>Task 1:</b> ${esc(t.m1)}</p>`:""}${t.m2?`<p><b>Task 2:</b> ${esc(t.m2)}</p>`:""}</details>`:""}
 <p><small class="mu">Graded by an AI examiner against the IELTS band descriptors. It is a close guide, not an official score; your teacher's mark replaces it.</small></p></div>`;
}
function markBox(m){return `<div class="aud" style="margin:10px 0;border-color:var(--ac)"><b>Teacher's mark: band ${fb(m.band)}</b>${m.comment?`<div style="white-space:pre-wrap;margin-top:4px">${esc(m.comment)}</div>`:""}</div>`}

function startWriting(i){
 logAct("start",(MOCK?"Mock exam · ":"")+((WRITING[i]&&WRITING[i].title)||"Writing test"));
 leaveAudioOnly();const t=WRITING[i],tx=["",""],mins=[150,250];let cur=0,fin=false;
 EX={t,W:true,done:false,left:3600,timer:null,start:Date.now()};
 M.innerHTML=`<div class="exbar"><b>${esc(t.title)}</b>${mockBar()}<button class="btn alt sm" data-act="rubric" data-k="w">Marking criteria</button><span class="sp"></span><span class="clock" id="clock"></span><button class="btn alt sm" data-act="exQuit">Exit</button><button class="btn sm" id="wsub">Submit for grading</button></div>
 <div class="tabs" id="wtabs"><button data-w="0" class="on">Task 1 <small id="wc0">0 words</small></button><button data-w="1">Task 2 <small id="wc1">0 words</small></button></div>
 <div class="split"><div class="pane sc" id="wprompt"></div><div class="pane"><textarea class="wt" id="wta" placeholder="Write your answer here…" spellcheck="false"></textarea><div class="row" style="margin-top:8px"><span id="wcount"></span><span class="sp"></span><small class="mu">Spell-check is off, as in the real test.</small></div>
 <div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" id="wsub2">Submit both tasks for grading</button></div></div></div><div id="wres"></div>`;
 const show=n=>{tx[cur]=$("wta").value;cur=n;$("wta").value=tx[n];document.querySelectorAll("#wtabs button").forEach(b=>b.classList.toggle("on",+b.dataset.w===n));
  $("wprompt").innerHTML=n===0?`<h3>Writing Task 1</h3><p class="mu">Spend about 20 minutes on this task.</p><p>${t.t1.prompt}</p>${chartAny(t.t1.chart)}<p><i>Write at least 150 words.</i></p>`:`<h3>Writing Task 2</h3><p class="mu">Spend about 40 minutes on this task.</p><p>${t.t2}</p><p>Give reasons for your answer and include any relevant examples from your own knowledge or experience.</p><p><i>Write at least 250 words.</i></p>`;count()};
 const count=()=>{tx[cur]=$("wta").value;const w=wc(tx[cur]);$("wcount").innerHTML=`Words: <b style="color:var(${w>=mins[cur]?"--ok":"--bad"})">${w}</b> / ${mins[cur]} minimum`;$("wc"+cur).textContent=w+" words"};
 $("wta").oninput=count;
 $("wtabs").onclick=e=>{const b=e.target.closest("[data-w]");if(b&&!fin)show(+b.dataset.w)};
 const clock=()=>{if(!EX||EX.t!==t){clearInterval(window._wInt);return}const L=Math.max(0,EX.left),m=Math.floor(L/60),s=L%60;$("clock").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;$("clock").classList.toggle("low",EX.left<300);if(EX.left--<=0){toast("Time is up. Your answers have been submitted.");done()}};
 const done=async()=>{
  if(fin)return;fin=true;EX.done=true;clearInterval(window._wInt);tx[cur]=$("wta").value;try{localStorage.removeItem("ielts_draft_"+t.id)}catch(e){};$("wta").disabled=true;["wsub","wsub2"].forEach(k=>$(k).style.display="none");$("clock").textContent="Submitted";$("clock").classList.remove("low");
  const w=tx.map(wc),am=autoMark(t,tx),id="a"+uid36(),mn=Math.round((Date.now()-EX.start)/60000);
  $("wres").innerHTML=`<div class="card" style="margin-top:14px"><h2>Grading your Writing…</h2><p class="mu">${P.sample?"The AI examiner is marking both tasks against the four IELTS criteria. This usually takes 20–60 seconds.":"Preparing your result…"}</p><div class="wave on"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;
  $("wres").scrollIntoView({behavior:"smooth"});
  let g=null;if(P.sample){try{g=await gradeWriting(t,tx)}catch(e){g=null;if(e&&e.code==="rate_limited")toast("The AI examiner is busy, so you got the automatic estimate. Your teacher will mark it.")}}
  if(!g)g={by:"auto",band:am.overall};
  if(MOCK){MOCK.comps.w=g.band;MOCK.stage++}
  $("wres").innerHTML=`<div style="margin-top:14px">${reportW(g,null,t)}</div><div class="row" style="margin:14px 0">${MOCK?mockNextBtn():`<button class="btn" data-act="goto" data-v="practice">Back to practice</button>`}<button class="btn alt" data-act="goto" data-v="progress">See my progress</button><span id="wsaved" class="mu"></span></div>
   <details class="card"><summary><b>Text analysis</b> (automatic checks of length, structure, linking and accuracy)</summary>${am.html}</details>`;
  const crit=g.by==="ai"?{t1:Object.fromEntries(W1C.map(c=>[c,g.t1.crit[c].band])),t2:Object.fromEntries(W2C.map(c=>[c,g.t2.crit[c].band]))}:undefined;
  const ok=await addAttempt({id,kind:"w",test:t.title,tid:t.id,band:g.band,auto:am.overall,ai:g.by==="ai"?g.band:undefined,graded:g.by,crit,w1:w[0],w2:w[1],mins:mn,sub:id,mock:MOCK?MOCK.id:undefined});
  if(ok)await saveSub(id,{id,ts:Date.now(),kind:"w",test:t.title,t1:tx[0],t2:tx[1],auto:am.overall,grade:g});
  const sv=$("wsaved");if(sv)sv.textContent=ok==="device"?"Saved on this device.":ok?"Saved. Your teacher can review and mark it.":canSave()?"":"Not saved (practice only).";
 };
 const ask=async()=>{const w=[wc(tx[0]),wc(cur?tx[1]:$("wta").value)];tx[cur]=$("wta").value;const ww=tx.map(wc);const short=ww[0]<150||ww[1]<250;if(await askConfirm(`Submit both tasks for grading? Task 1: ${ww[0]} words, Task 2: ${ww[1]} words.${short?" One task is under the minimum length, which lowers the Task band.":""} You can't edit after submitting.`,"Submit"))done()};
 $("wsub").onclick=ask;$("wsub2").onclick=ask;
 const DK="ielts_draft_"+t.id,saveDraft=()=>{if(fin)return;try{tx[cur]=$("wta").value;localStorage.setItem(DK,JSON.stringify({tx,left:EX.left,ts:Date.now()}))}catch(e){}};
 $("wta").addEventListener("input",()=>{clearTimeout(EX.ds);EX.ds=setTimeout(saveDraft,800)});EX.draftKey=DK;
 show(0);clock();window._wInt=setInterval(clock,1000);scrollTo(0,0);
 try{const dr=JSON.parse(localStorage.getItem(DK)||"null");if(dr&&Date.now()-dr.ts<36*3600e3&&(dr.tx[0]||dr.tx[1]))askConfirm(`You have an unsubmitted draft for this test (Task 1: ${wc(dr.tx[0])} words, Task 2: ${wc(dr.tx[1])} words). Restore it?`,"Restore","Start again").then(ok=>{if(ok){tx[0]=dr.tx[0];tx[1]=dr.tx[1];EX.left=Math.max(300,dr.left||3600);$("wta").value=tx[cur];count()}else localStorage.removeItem(DK)})}catch(e){}
}

function autoMark1(t,txt){
 const c=t.t1.chart,proc=c.type==="process"||c.type==="map",nums=proc?[]:[...c.series.flatMap(s=>s.values),...c.labels.filter(l=>/^\d+(\.\d+)?$/.test(l)).map(Number)].map(String);
 const a=analyse(1,txt,{min:150,nums,steps:proc?c.keys:null,label:c.type==="map"?"features":"stages"});
 return {overall:a.b.all,html:`<h3>Text analysis</h3><p>Words: ${a.n} · Task ${a.b.ta} · Coherence ${a.b.cc} · Vocabulary ${a.b.lr} · Grammar ${a.b.gra}</p><ul>${a.notes.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`};
}
function startWDrill(i){
 logAct("start",(WDRILLS[i]&&WDRILLS[i].title)||"Writing drill");
 leaveAudioOnly();const t=WDRILLS[i];let fin=false;
 EX={t,W:true,done:false,left:1200,start:Date.now()};
 M.innerHTML=`<div class="exbar"><b>${esc(t.title)}</b><button class="btn alt sm" data-act="rubric" data-k="w">Marking criteria</button><span class="sp"></span><span class="clock" id="clock"></span><button class="btn alt sm" data-act="exQuit">Exit</button><button class="btn sm" id="wsub">Submit for grading</button></div>
 <div class="split"><div class="pane sc"><h3>Writing Task 1</h3><p class="mu">Spend about 20 minutes on this task.</p><p>${t.t1.prompt}</p>${chartAny(t.t1.chart)}<p><i>Write at least 150 words.</i></p></div><div class="pane"><textarea class="wt" id="wta" placeholder="Write your answer here…" spellcheck="false"></textarea><div class="row" style="margin-top:8px"><span id="wcount"></span></div></div></div><div id="wres"></div>`;
 const count=()=>{const w=wc($("wta").value);$("wcount").innerHTML=`Words: <b style="color:var(${w>=150?"--ok":"--bad"})">${w}</b> / 150 minimum`};$("wta").oninput=count;count();
 const clock=()=>{if(!EX||EX.t!==t){clearInterval(window._wInt);return}const L=Math.max(0,EX.left);$("clock").textContent=`${String(Math.floor(L/60)).padStart(2,"0")}:${String(L%60).padStart(2,"0")}`;$("clock").classList.toggle("low",EX.left<120);if(EX.left--<=0)done()};
 const done=async()=>{
  if(fin)return;fin=true;EX.done=true;clearInterval(window._wInt);const txt=$("wta").value;$("wta").disabled=true;$("wsub").style.display="none";$("clock").textContent="Submitted";
  const am=autoMark1(t,txt);$("wres").innerHTML=`<div class="card" style="margin-top:14px"><h2>Grading your Task 1…</h2><div class="wave on"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;$("wres").scrollIntoView({behavior:"smooth"});
  let g=null;if(P.sample){try{g=await gradeTask(0,{t1:t.t1},txt)}catch(e){g=null}}
  const band=g?g.band:am.overall;
  $("wres").innerHTML=`<div class="card" style="margin-top:14px"><div class="scorebox"><div class="big">${fb(band)}</div><div><h2 style="margin:0">Task 1 band ${g?"(AI examiner)":"(automatic estimate)"}</h2><p class="mu" style="margin:4px 0 0">${wc(txt)} words · average of the four criteria, rounded down to the nearest half band.</p></div></div>
   ${g?`<p>${esc(g.summary)}</p>${critTable(W1C,g)}${corrList(g.corrections)}`:""}${t.m1?`<h3>Model answer structure</h3><p>${esc(t.m1)}</p>`:""}<details style="margin-top:10px"><summary><b>Text analysis</b></summary>${am.html}</details>
   <div class="row" style="margin-top:14px"><button class="btn" data-act="backDrills">Back to skill drills</button><span id="wsaved" class="mu"></span></div></div>`;
  const ok=await addAttempt({kind:"dw",test:t.title,band,graded:g?"ai":"auto",crit:g?{t1:Object.fromEntries(W1C.map(c=>[c,g.crit[c].band]))}:undefined,w1:wc(txt),mins:Math.round((Date.now()-EX.start)/60000)});
  const sv=$("wsaved");if(sv)sv.textContent=ok?"Saved to your progress.":"";
 };
 $("wsub").onclick=async()=>{if(await askConfirm(`Submit your Task 1 for grading? (${wc($("wta").value)} words)`,"Submit"))done()};
 clock();window._wInt=setInterval(clock,1000);scrollTo(0,0);
}

/* ---------- SPEAKING ---------- */
let DT=null,dictOn=false,DTstart=0,DTcur=null,SDUR={};
function wireDict(){
 if(!P.dict||wireDict.done)return;wireDict.done=true;
 try{
  P.dict.onFinal(({text})=>{const ta=DT&&$(DT);if(ta){ta.value=(ta.value+" "+text).replace(/\s+/g," ").trim();if(DT.startsWith("sh_"))shadowCheck(DT);else{spMeta(DT);EX&&EX.saveSp&&EX.saveSp()}}const h=DT&&$(DT+"h");if(h)h.textContent=""});
  P.dict.onPartial(({text})=>{const h=DT&&$(DT+"h");if(h)h.textContent=text});
  P.dict.onState(({state})=>{
   const was=dictOn;dictOn=state==="listening";
   if(dictOn&&!was){DTstart=Date.now();DTcur=DT}
   if(!dictOn&&was&&DTcur){SDUR[DTcur]=(SDUR[DTcur]||0)+(Date.now()-DTstart)/1000;spMeta(DTcur);DTstart=0}
   document.querySelectorAll("[data-act=dict]").forEach(b=>{const on=dictOn&&b.dataset.t===DT;b.textContent=on?"■ Stop":(b.dataset.label||"Answer by voice");if(b.classList.contains("rec"))b.classList.toggle("live",on);else b.classList.toggle("alt",!on)});
  });
 }catch(e){}
}
function spMeta(id){const ta=$(id),m=$(id+"m");if(!ta||!m)return;const n=wc(ta.value),s=Math.round(SDUR[id]||0);m.textContent=n?`${n} words${s?` · ${s>=60?Math.floor(s/60)+" min "+s%60+" s":s+" s"} spoken · ${Math.round(n/(s/60||1))} words per minute`:" · typed"}`:""}
function speakQ(text){
 if(P.tts){P.tts.speak(text,{voice:"rounded",language:"en"}).catch(()=>{});return}
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=.95;speechSynthesis.speak(u)}catch(e){}
}
function dictReason(){
 if(P.dict)return "";
 if(!P.dictReady)return "Voice recording is still starting. Wait a few seconds and click Record answer again.";
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),chromium=!!(navigator.userAgentData&&navigator.userAgentData.brands&&navigator.userAgentData.brands.some(b=>/Chrom|Edge/.test(b.brand)));
 if(window.RPI_BACKEND){
  if(/Firefox/.test(ua))return "Voice recording doesn't work in Firefox. Open the website in Google Chrome, Microsoft Edge or Safari, or type your answers here.";
  return "This browser can't turn speech into text. Open the website in Google Chrome, Microsoft Edge or Safari, or type your answers here.";
 }
 if(typeof window.claude==="undefined")return "Voice recording isn't available here. Type what you would say; your answers are still graded.";
 if(!ME.id)return "In this Claude version, voice recording is provided by Claude, so it only works when you're signed in to claude.ai. To record without a Claude account, use the RPI IELTS website instead, or type your answers here.";
 if(ios)return "In this Claude version, voice recording doesn't work on iPhone or iPad. Use the RPI IELTS website, a computer, or type your answers here.";
 if(!chromium)return "In this Claude version, voice recording only works in Chrome, Edge or the Claude desktop app. Use the RPI IELTS website, or type your answers here.";
 return "Voice recording isn't available in this view. Use the RPI IELTS website, or open the platform from its main link in Chrome or Edge, or type your answers here.";
}
function spNoteHTML(){
 return P.dict?`<div class="note" style="background:var(--oks);border-color:transparent"><b>How to answer:</b> click <b>● Record answer</b> under a question, speak as you would to an examiner, then click <b>Stop</b>. The first time, your browser asks to use the microphone: click <b>Allow</b>. Your speaking time counts as evidence of fluency.</div>`
  :`<div class="note"><b>Voice recording is not available.</b> ${esc(dictReason())} Typed answers are still graded, but fluency can't be fully judged from them.</div>`;
}
function qRow(id,q,part){
 return `<div class="q"><div class="b"><div style="font-weight:600">${q}</div><div class="row" style="margin-top:6px"><button class="btn alt sm" data-act="hear" data-q="${esc(q)}">Hear question</button><button class="btn sm rec" data-act="dict" data-t="sa_${id}" data-label="● Record answer">● Record answer</button><small class="mu" id="sa_${id}h"></small></div>
 <textarea class="st" id="sa_${id}" data-q="${esc(q)}" data-part="${part}" placeholder="Click “Record answer” and speak, then click “Stop”. Your words appear here and you can correct recognition slips. You can also type your answer."></textarea><small class="mu" id="sa_${id}m"></small></div></div>`;
}
function speakingPrompt(ans){
 return `You are a certified IELTS Speaking examiner. Below is a candidate's full Speaking test, transcribed by speech recognition (ignore punctuation and obvious recognition slips). For each answer you also get the word count and, when the candidate spoke, the speaking time and speech rate. Answers marked TYPED were typed, not spoken: judge their development and coherence, but say that fluency could not be fully observed.
Rules:
- Give Fluency and Coherence, Lexical Resource, and Grammatical Range and Accuracy a WHOLE band from 0 to 9 each, using "best fit" against the descriptors below. Do not inflate; most real candidates score between 5 and 7.
- Pronunciation cannot be judged from text: do not score it.
- Short, undeveloped or missing answers must lower Fluency and Coherence. A Part 2 long turn should last 1–2 minutes (about 150–250 words). A natural speech rate is roughly 100–160 words per minute.
- Quote short evidence from the answers.
Return ONLY JSON: {"criteria":{"fc":{"band":6,"evidence":"","comment":"one or two sentences linking the answers to the descriptor","improve":"one specific action"},"slr":{...same},"sgra":{...same}},"summary":"three sentences","corrections":[{"wrong":"exact phrase","right":"better version","why":"short reason"}],"better":[{"q":"question","model":"a stronger 3–4 sentence answer in the candidate's own situation"}]} with up to 6 corrections and 2 items in better.

BAND DESCRIPTORS
${rubricText(["fc","slr","sgra"])}

CANDIDATE'S ANSWERS
${ans.map((a,k)=>`[Part ${a.part}] Q${k+1}: ${a.q}\nA${k+1} (${a.words} words${a.secs?`, ${a.secs} s spoken, ${a.wpm} words per minute`:a.words?", TYPED":""}): ${a.a||"(no answer)"}`).join("\n\n")}`;
}
async function gradeSpeaking(ans){
 const cs=["fc","slr","sgra"],tw=ans.reduce((s,a)=>s+a.words,0);let r;
 if(tw===0)r={crit:critFill(cs,0,"No answers were given."),summary:"No answers were given.",corrections:[],better:[]};
 else if(tw<=25)r={crit:critFill(cs,1,"Too little language to assess above band 1."),summary:"The answers are far too short to be assessed above band 1.",corrections:[],better:[]};
 else{const j=await P.sample.json(speakingPrompt(ans),{modelTier:"complex"});const c=(j&&j.criteria)||{};
  r={crit:Object.fromEntries(cs.map(x=>{const v=c[x]||{},b=clampB(v.band);if(b==null)throw{code:"bad_grade"};return [x,{band:b,evidence:String(v.evidence||""),comment:String(v.comment||""),improve:String(v.improve||"")}]})),summary:String(j.summary||""),corrections:Array.isArray(j.corrections)?j.corrections.slice(0,6):[],better:Array.isArray(j.better)?j.better.slice(0,2):[]}}
 r.by="ai";r.provisional=floorHalf(avgOf(r.crit,cs));r.band=r.provisional;return r;
}
function reportS(g,mark,ans){
 const tm=mark&&mark.crit,fin=mark&&mark.band!=null;
 if(!g||g.by!=="ai"){
  const sv=g&&g.self;
  return `<div class="card"><div class="scorebox"><div class="big">${fb(fin?mark.band:g&&g.band)}</div><div><h2 style="margin:0">Speaking ${fin?"band (teacher)":"self-assessment"}</h2><p class="mu" style="margin:4px 0 0">${sv?SPC.map((c,k)=>RUBRIC[c].short+" "+sv[k]).join(" · "):""}</p></div></div>${mark?markBox(mark):""}</div>`;
 }
 const full={...g,crit:{...g.crit}};
 return `<div class="card"><div class="scorebox"><div class="big">${fb(fin?mark.band:g.band)}</div><div><h2 style="margin:0">Speaking band ${fin?"(teacher)":"(provisional, AI examiner)"}</h2><p class="mu" style="margin:4px 0 0">${fin?`Includes Pronunciation ${tm&&tm.p!=null?tm.p:""} from your teacher. AI examiner band was ${fb(g.band)}.`:"Based on Fluency, Vocabulary and Grammar. Pronunciation can't be judged from a transcript, so your teacher adds it when marking; the final band is the average of all four, rounded down to the nearest half band."}</p></div></div>
 ${mark?markBox(mark):""}<p>${esc(g.summary)}</p>${critTable(["fc","slr","sgra"],full,tm)}
 ${tm&&tm.p!=null?`<p><b>Pronunciation: ${tm.p}</b> · <small>${esc(descFor("p",tm.p))}</small></p>`:`<p class="mu"><b>Pronunciation:</b> to be assessed by your teacher.</p>`}
 ${corrList(g.corrections)}${(g.better||[]).map(b=>`<div class="aud" style="margin:8px 0"><b>A stronger answer to: ${esc(b.q)}</b><p style="margin:4px 0 0">${esc(b.model)}</p></div>`).join("")}
 ${ans&&ans.length?`<details style="margin-top:10px"><summary><b>Your answers</b></summary>${ans.map(a=>`<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><b>${esc(a.q)}</b> <small class="mu">${a.words} words${a.secs?" · "+a.secs+" s":a.words?" · typed":""}</small><div style="white-space:pre-wrap">${esc(a.a||"(no answer)")}</div></div>`).join("")}</details>`:""}
 <p><small class="mu">Graded by an AI examiner against the IELTS band descriptors. It is a close guide, not an official score; your teacher's mark replaces it.</small></p></div>`;
}
function startSpeaking(i){
 logAct("start",(MOCK?"Mock exam · ":"")+((SPEAKING[i]&&SPEAKING[i].title)||"Speaking test"));
 leaveAudioOnly();const t=SPEAKING[i];EX={t,SP:true,done:false,start:Date.now()};SDUR={};let sInt=null;
 M.innerHTML=`<div class="exbar"><b>${esc(t.title)}</b>${mockBar()}<button class="btn alt sm" data-act="rubric" data-k="s">Marking criteria</button><span class="sp"></span><span class="clock" id="sclk"></span><button class="btn alt sm" data-act="exQuit">Exit</button><button class="btn sm" id="sfin">Submit for grading</button></div>
 <div id="spNote">${spNoteHTML()}</div>
 <div class="pane"><h3>Part 1 · Introduction and interview (4–5 minutes)</h3><p class="mu">Answer each question in two or three sentences (about 20–40 seconds).</p>${t.p1.map((q,k)=>qRow("a"+k,q,1)).join("")}</div>
 <div class="pane" style="margin-top:14px"><h3>Part 2 · Long turn (3–4 minutes)</h3><div class="aud"><b style="font-size:18px">${t.p2.cue}</b><p style="margin:6px 0">You should say:</p><ul style="margin-top:0">${t.p2.pts.map(p=>`<li>${p}</li>`).join("")}</ul>
  <div class="row"><button class="btn sm" data-sp="prep">Start 1-minute preparation</button><button class="btn sm" data-sp="talk">Start 2-minute talk</button><b id="sct" class="clock" style="font-size:18px"></b></div>
  <textarea class="st" id="sa_notes" placeholder="Preparation notes (not marked)"></textarea></div>${qRow("b0","Part 2: "+t.p2.cue,2)}</div>
 <div class="pane" style="margin-top:14px"><h3>Part 3 · Discussion (4–5 minutes)</h3><p class="mu">Give longer, reasoned answers with examples (about 45–60 seconds each).</p>${t.p3.map((q,k)=>qRow("c"+k,q,3)).join("")}</div>
 <div class="row" style="margin:16px 0"><span class="sp"></span><button class="btn" id="sfin2">Submit Speaking test for grading</button></div>
 <div id="sres"></div>`;
 const SK="ielts_draft_sp_"+t.id,saveSp=()=>{if(EX.done)return;try{localStorage.setItem(SK,JSON.stringify({v:[...M.querySelectorAll("textarea.st[data-q]")].map(x=>x.value),d:SDUR,ts:Date.now()}))}catch(e){}};
 M.querySelectorAll("textarea.st[data-q]").forEach(x=>x.addEventListener("input",()=>{spMeta(x.id);saveSp()}));EX.saveSp=saveSp;
 try{const dr=JSON.parse(localStorage.getItem(SK)||"null");if(dr&&Date.now()-dr.ts<36*3600e3&&dr.v.some(Boolean))askConfirm("You have unsubmitted Speaking answers for this test. Restore them?","Restore","Start again").then(ok=>{if(ok){[...M.querySelectorAll("textarea.st[data-q]")].forEach((x,k)=>{x.value=dr.v[k]||"";SDUR[x.id]=(dr.d||{})[x.id]||0;spMeta(x.id)})}else localStorage.removeItem(SK)})}catch(e){}
 M.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{let s=b.dataset.sp==="prep"?60:120;clearInterval(sInt);const lab=b.dataset.sp==="prep"?"Prepare ":"Speak ";const tk=()=>{$("sct").textContent=lab+Math.floor(s/60)+":"+String(s%60).padStart(2,"0");if(s--<=0){clearInterval(sInt);$("sct").textContent=b.dataset.sp==="prep"?"Start speaking now":"Time is up"}};tk();sInt=setInterval(tk,1000)});
 const submit=async()=>{
  if(dictOn)try{await P.dict.stop()}catch(e){}
  const ans=[...M.querySelectorAll("textarea.st[data-q]")].map(x=>{const a=x.value.trim(),w=wc(a),s=Math.round(SDUR[x.id]||0);return {q:x.dataset.q,part:+x.dataset.part,a,words:w,secs:s,wpm:s?Math.round(w/(s/60)):0}});
  const empty=ans.filter(a=>!a.words).length;
  if(!await askConfirm(empty?`${empty} of ${ans.length} questions have no answer, which lowers your band. Submit for grading anyway?`:"Submit your Speaking test for grading? You can't change your answers afterwards.","Submit"))return;
  clearInterval(sInt);EX.done=true;try{localStorage.removeItem("ielts_draft_sp_"+t.id)}catch(e){};["sfin","sfin2"].forEach(k=>$(k).style.display="none");M.querySelectorAll("textarea.st,[data-act=dict]").forEach(x=>x.disabled=true);
  const id="a"+uid36(),out=$("sres"),mn=Math.round((Date.now()-EX.start)/60000);
  const next=MOCK?`<button class="btn" data-act="mockSummary">See mock exam result</button>`:`<button class="btn" data-act="goto" data-v="practice">Back to practice</button>`;
  const finish=async g=>{
   if(MOCK){MOCK.comps.s=g.band;MOCK.stage=4}
   const crit=g.by==="ai"?Object.fromEntries(["fc","slr","sgra"].map(c=>[c,g.crit[c].band])):undefined;
   const rec={id,kind:"s",test:t.title,tid:t.id,band:g.band,ai:g.by==="ai"?g.band:undefined,graded:g.by,crit,self:g.self,sub:id,mock:MOCK?MOCK.id:undefined,mins:mn,spoken:ans.reduce((s,a)=>s+a.secs,0),ts:Date.now()};
   let ok;const ix=S?(S.attempts||[]).findIndex(a=>a.id===id):-1;
   if(ix>=0){S.attempts=S.attempts.map((a,i)=>i===ix?{...a,...rec,ts:a.ts}:a);ok=await saveS()}else ok=await addAttempt(rec);
   if(ok)await saveSub(id,{id,ts:Date.now(),kind:"s",test:t.title,answers:ans,grade:g});
   const sv=$("ssaved");if(sv)sv.textContent=ok==="device"?"Saved on this device.":ok?"Saved. Your teacher can review your answers and add Pronunciation.":canSave()?"":"Not saved (practice only).";
  };
  if(P.sample){
   out.innerHTML=`<div class="card" style="margin-top:14px"><h2>Grading your Speaking…</h2><p class="mu">The AI examiner is marking your answers against the IELTS criteria. This usually takes 20–60 seconds.</p><div class="wave on"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`;out.scrollIntoView({behavior:"smooth"});
   try{const g=await gradeSpeaking(ans);out.innerHTML=`<div style="margin-top:14px">${reportS(g,null,ans)}</div><div class="row" style="margin:14px 0">${next}<span id="ssaved" class="mu"></span></div>`;await finish(g);return}catch(e){if(e&&e.code==="rate_limited")toast("The AI examiner is busy. Please assess yourself; your teacher will mark it too.")}
  }
  // save the answers straight away so the teacher can mark them even if the self-assessment is skipped
  await finish({by:"pending",band:null});
  out.innerHTML=`<div class="card" style="margin-top:14px"><h3>Self-assessment</h3><p class="mu"><b>Your answers are saved and sent to your teacher for marking.</b> AI grading isn't available here. Choose the band whose description best fits your answers. Your teacher can also review and mark them.</p><div class="grid g2">${SPC.map((c,k)=>`<label class="f">${RUBRIC[c].name}<select id="sr${k}" data-c="${c}">${[9,8,7,6,5,4,3].map(b=>`<option value="${b}" ${b===6?"selected":""}>${b} · ${esc(RUBRIC[c].d[b].slice(0,70))}…</option>`).join("")}</select></label>`).join("")}</div><div class="row"><button class="btn" id="sself">Save self-assessment</button>${next}</div><p id="ssaved" class="mu"></p></div>`;
  out.scrollIntoView({behavior:"smooth"});
  $("sself").onclick=async()=>{$("sself").disabled=true;const v=[0,1,2,3].map(k=>+$("sr"+k).value);await finish({by:"self",self:v,band:floorHalf(v.reduce((a,b)=>a+b,0)/4)})};
 };
 $("sfin").onclick=submit;$("sfin2").onclick=submit;
 scrollTo(0,0);
}

/* ---------- COURSE ---------- */
const safeUrl=u=>/^(\/_blob\/|https:\/\/)/.test(u||"")?u:"";
const SKN={r:"Reading",l:"Listening",w:"Writing",s:"Speaking",t:"Teacher lessons"};
let CTAB="r",CSEL=null;
function essayType(t){const q=t.t2.toLowerCase();if(/discuss both/.test(q))return "discussion";if(/agree or disagree/.test(q))return "opinion";if(/outweigh|advantages|positive or negative/.test(q))return "advantages";return "problem"}
const chartType=t=>t.t1.chart.type||"bar";
/* where each skill is practised: exact tests, passages/sections and question numbers */
function practiceFor(ls){
 const k=ls.link,out=[];
 if(k.kind==="r"||k.kind==="l"){
  [...TESTS,...DRILLS].filter(t=>!!t.listening===(k.kind==="l")).filter(t=>!(k.all||k.section)||!t.drill).forEach(t=>{
   if(k.all){out.push({label:shortT(t).replace(/^(Reading|Listening): /,""),act:`data-act="startR" data-id="${t.id}"`});return}
   let n=0;
   t.passages.forEach((p,pi)=>{
    const from0=n+1;
    p.groups.forEach(g=>{
     const c=GAPT.includes(g.type)?g.a.length:g.items.reduce((s,it)=>s+(g.type==="multi"?it.a.length:1),0),from=n+1;n+=c;
     const tys=k.types||(k.type?[k.type]:[]);let hit=tys.includes(g.type);
     if(hit&&g.type==="matchinfo"){const feat=!!g.list||/correct person|researcher|sentence with the correct ending|correct ending/i.test(g.instruction);if(k.list!==undefined&&feat!==k.list)hit=false;if(k.map!==undefined&&!!g.map!==k.map)hit=false}
     if(k.map===true&&g.map)hit=true;
     if(hit)out.push({label:t.drill?`Drill: ${t.title.split("·")[1].trim()} · Q${from}–${n}`:`${shortT(t).replace(/^(Reading|Listening): /,"")} · ${k.kind==="l"?"Section":"Passage"} ${pi+1} · Q${from}–${n}`,act:`data-act="startR" data-id="${t.id}" data-p="${pi}"`});
    });
    if(k.section&&pi===k.section-1)out.push({label:`${shortT(t).replace(/^Listening: /,"")} · Section ${pi+1} · Q${from0}–${n}`,act:`data-act="startR" data-id="${t.id}" data-p="${pi}"`});
   });
  });
 }
 if(k.kind==="w"){WRITING.forEach((t,i)=>{if(k.all||(k.chart&&chartType(t)===k.chart)||(k.essay&&essayType(t)===k.essay))out.push({label:t.title.replace("Academic Writing: ","")+(k.chart?" · Task 1":k.essay?" · Task 2":""),act:`data-act="startW" data-i="${i}"`})});
  if(k.chart)WDRILLS.forEach((t,i)=>{if(chartType(t)===k.chart)out.push({label:"Drill: "+t.title.split("·")[1].trim(),act:`data-act="startWD" data-i="${i}"`})})}
 if(k.kind==="s")SPEAKING.forEach((t,i)=>out.push({label:t.title.replace("Speaking: ","")+(k.part?` · Part ${k.part}`:""),act:`data-act="startS" data-i="${i}"`}));
 return out;
}
/* lessons recommended from the staff member's own results */
function recLessons(){
 const rec={},atts=(S&&S.attempts)||[];
 const MAP={r:{tfng:"r-tfng",ynng:"r-ynng",heading:"r-head",matchinfo:"r-info",mcq:"r-mcq",fill:"r-comp",summary:"r-sum",multi:"r-two",table:"r-tbl",flow:"r-tbl",diagram:"r-tbl",short:"r-short"},l:{fill:"l-s4",mcq:"l-mcq",matchinfo:"l-match",summary:"l-s4",multi:"l-mcq",table:"l-tbl",flow:"l-tbl",short:"l-tbl",diagram:"l-map"}};
 for(const kind of ["r","l"]){
  const agg={};atts.filter(a=>(a.kind===kind||a.kind==="d"+kind)&&a.types).forEach(a=>Object.entries(a.types).forEach(([t,v])=>{const x=agg[t]||(agg[t]=[0,0]);x[0]+=v[0];x[1]+=v[1]}));
  Object.entries(agg).forEach(([t,v])=>{if(v[1]>=3&&v[0]/v[1]<.7&&MAP[kind][t])rec[MAP[kind][t]]=`Your ${KIND[kind]} accuracy on this question type is ${Math.round(v[0]/v[1]*100)}%`});
 }
 const crit=(kind,map)=>{const a=atts.filter(x=>x.kind===kind&&x.crit).slice(-3);if(!a.length)return;const sum={};a.forEach(x=>{const c=kind==="w"?{...x.crit.t1,...x.crit.t2}:x.crit;Object.entries(c).forEach(([k,v])=>{(sum[k]=sum[k]||[]).push(v)})});
  const av=Object.entries(sum).map(([k,v])=>[k,v.reduce((p,q)=>p+q,0)/v.length]).sort((x,y)=>x[1]-y[1]);if(av.length&&map[av[0][0]])rec[map[av[0][0]]]=`${RUBRIC[av[0][0]].name} is your lowest ${KIND[kind]} criterion`};
 crit("w",{ta:"w-t1",tr:"w-t2",cc:"w-cc",lr:"w-lr",gra:"w-gra"});crit("s",{fc:"s-fc",slr:"s-lr",sgra:"s-gra"});
 return rec;
}
const strip=h=>String(h).replace(/<br\s*\/?>/g,". ").replace(/<[^>]+>/g,"").replace(/→/g,", answer: ").replace(/\s+/g," ").trim();
function sayText(t){if(P.tts){P.tts.speak(t,{language:"en"}).catch(()=>{});return}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-GB";u.rate=.95;speechSynthesis.speak(u)}catch(e){}}
function shadowHTML(ls){
 return `<h3 style="margin-top:20px">Listen and repeat</h3><p class="mu" style="margin-top:0">Listen to each model sentence, then click <b>Repeat</b> and say it aloud. ${P.dict?"Speech recognition checks how many of the words it understood, a simple measure of how clear your pronunciation is.":"Voice checking needs Chrome, Edge or the Claude desktop app; you can still listen and repeat aloud."}</p>
 ${ls.shadow.map((t,k)=>`<div class="q"><div class="b"><div style="font-size:17px">${esc(t)}</div><div class="row" style="margin-top:6px"><button class="btn alt sm" data-act="hear" data-q="${esc(t)}">Listen</button>${P.dict?`<button class="btn sm" data-act="dict" data-t="sh_${k}" data-label="Repeat">Repeat</button>`:""}<small class="mu" id="sh_${k}h"></small></div><textarea id="sh_${k}" data-model="${esc(t)}" hidden></textarea><div id="sh_${k}r" class="res"></div></div></div>`).join("")}`;
}
function shadowCheck(id){
 const ta=$(id),out=$(id+"r");if(!ta||!out)return;const W=x=>x.toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]/g," ").split(/\s+/).filter(Boolean);
 const model=W(ta.dataset.model),said=W(ta.value),pool=[...said];let hit=0;
 const marked=ta.dataset.model.split(/\s+/).map(w=>{const k=W(w)[0];const i=k?pool.indexOf(k):-1;if(i>=0){pool.splice(i,1);hit++;return esc(w)}return k?`<u style="color:var(--bad);text-decoration-thickness:2px">${esc(w)}</u>`:esc(w)}).join(" ");
 const pc=Math.round(hit/Math.max(1,model.length)*100);
 out.innerHTML=`<span class="${pc>=85?"ok":"bad"}"><b>${pc}% of words recognised.</b></span> ${pc>=85?"Clear and easy to understand.":"Words underlined in red were not recognised: listen again and focus on their stress and ending sounds."}<div style="margin-top:4px">${marked}</div><small class="mu">We heard: “${esc(ta.value)}”</small>`;
}
const QS={};
function quizHTML(ls){
 const Q=QUIZ[ls.id];if(!Q)return "";const st=QS[ls.id]||{},prev=S&&S.quiz&&S.quiz[ls.id];
 const done=Object.keys(st).length===Q.length,score=Q.filter((q,i)=>st[i]===q.a).length;
 return `<h3 style="margin-top:22px">Check your understanding</h3>${prev&&!Object.keys(st).length?`<p class="mu" style="margin-top:0">Your last score: <b>${prev.score}/${prev.total}</b>. You can try again.</p>`:""}
 ${Q.map((q,i)=>`<div class="q"><span class="qn" style="cursor:default">${i+1}</span><div class="b"><div style="font-weight:600">${esc(q.q)}</div>${q.o.map((o,j)=>{const ch=st[i]!==undefined;const cls=ch?(j===q.a?"qok":st[i]===j?"qbad":""):"";return `<button class="qopt ${cls}" data-act="quiz" data-l="${ls.id}" data-q="${i}" data-o="${j}" ${ch?"disabled":""}><b>${"ABC"[j]}</b> ${esc(o)}</button>`}).join("")}${st[i]!==undefined?`<div class="res ${st[i]===q.a?"ok":"bad"}"><b>${st[i]===q.a?"Correct.":"Not quite."}</b> ${esc(q.why)}</div>`:""}</div></div>`).join("")}
 ${done?`<div class="aud" style="margin-top:10px"><b>Score: ${score}/${Q.length}.</b> ${score>=Q.length-1?"Well done: this lesson is marked as completed. Now practise it in the tests below.":"Review the strategy above and try again before moving on."} <button class="btn alt sm" data-act="quizReset" data-l="${ls.id}">Try again</button></div>`:""}`;
}
function vCourse(){
 const done=(S&&S.lessons)||{},rec=recLessons();
 const tab=k=>{const L=LESSONS.filter(l=>l.skill===k),d=L.filter(l=>done[l.id]).length;return `<button class="${CTAB===k?"on":""}" data-act="ctab" data-k="${k}"><span class="sk-${k}">${IC[k]}</span>${SKN[k]}${k!=="t"?` <small>${d}/${L.length}</small>`:""}</button>`};
 M.innerHTML=`${banner()}${ph("Course",`${LESSONS.length} lessons covering every IELTS skill. Each ends with a short quiz and links to the exact questions that practise it.`)}
 <div class="tabs">${["r","l","w","s","t"].map(tab).join("")}</div><div id="cbody"></div>`;
 if(CTAB==="t")return teacherLessons();
 const L=LESSONS.filter(l=>l.skill===CTAB);if(!CSEL||!L.find(l=>l.id===CSEL))CSEL=(L.find(l=>rec[l.id]&&!done[l.id])||L.find(l=>!done[l.id])||L[0]).id;
 const ls=L.find(l=>l.id===CSEL),i=L.indexOf(ls),pr=practiceFor(ls),dn=L.filter(l=>done[l.id]).length;
 $("cbody").innerHTML=`<div class="clay"><div class="card cnav"><div class="row" style="margin-bottom:8px"><b>${SKN[CTAB]} skills</b><span class="sp"></span><small class="mu">${dn} of ${L.length} done</small></div><div class="meter" style="margin-bottom:10px"><i style="width:${dn/L.length*100}%"></i></div>
  ${L.map((l,k)=>`<button class="litem ${l.id===CSEL?"on":""}" data-act="lesson" data-id="${l.id}"><span class="lnum ${done[l.id]?"ok":""}">${done[l.id]?"✓":k+1}</span><span>${esc(l.title)}${rec[l.id]?`<br><small class="tag red" style="margin-top:3px">Recommended for you</small>`:""}</span></button>`).join("")}</div>
 <article class="card lesson"><small class="mu">${SKN[CTAB]} · Lesson ${i+1} of ${L.length}</small><h2 style="margin-top:4px">${esc(ls.title)}</h2>
  ${rec[ls.id]?`<div class="note" style="background:var(--acs);border-color:transparent"><b>Recommended for you:</b> ${esc(rec[ls.id])}.</div>`:""}
  <h3>What it tests</h3><p>${ls.tests}</p>
  <h3>Strategy, step by step</h3><ol class="steps">${ls.steps.map(s=>`<li>${s}</li>`).join("")}</ol>
  <div class="row" style="margin-top:18px"><h3 style="margin:0">Worked example</h3><span class="sp"></span><button class="btn alt sm" data-act="lsay" data-id="${ls.id}">Listen</button></div><div class="aud" style="font-size:16px;line-height:1.7;margin-top:8px">${ls.example}</div>
  <h3 style="margin-top:18px">Common mistakes</h3><ul>${ls.mistakes.map(s=>`<li>${s}</li>`).join("")}</ul>
  ${ls.lang?`<h3>Useful language</h3><div class="row">${ls.lang.map(s=>`<span class="tag" style="font-size:14px;padding:5px 10px">${s}</span>`).join("")}</div>`:""}
  ${ls.shadow?shadowHTML(ls):""}
  ${quizHTML(ls)}
  <h3 style="margin-top:20px">Practise this skill <small class="mu">(${pr.length} ${pr.length===1?"place":"places"} in the tests)</small></h3>
  <p class="mu" style="margin-top:0">${ls.skill==="r"||ls.skill==="l"?"Each button opens the test at the passage or section where this skill is tested; the question numbers show exactly where to look.":ls.skill==="w"?"Each button opens a Writing test that practises this skill. Your answer is graded on the IELTS criteria.":"Each button opens a Speaking test. Focus on this skill as you answer, then compare it with your feedback."}</p>
  <div class="chips">${pr.map(p=>`<button class="chip" ${p.act}>${esc(p.label)}</button>`).join("")}</div>
  <div class="row" style="margin-top:20px;padding-top:14px;border-top:1px solid var(--bd)">${canSave()?`<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-done="${esc(ls.id)}" ${done[ls.id]?"checked":""} style="width:20px;height:20px"> I have completed this lesson</label>`:""}<span class="sp"></span>
  ${i>0?`<button class="btn alt sm" data-act="lesson" data-id="${L[i-1].id}">← Previous</button>`:""}${i<L.length-1?`<button class="btn sm" data-act="lesson" data-id="${L[i+1].id}">Next lesson →</button>`:""}</div></article></div>`;
}
function tlBuiltinHTML(){
 if(typeof TL_BUILTIN==="undefined")return "";
 const done=(S&&S.lessons)||{},SKC={r:"sk-r",l:"sk-l",w:"sk-w",s:"sk-s"};
 const units=[...new Set(TL_BUILTIN.map(l=>l.unit))],nDone=TL_BUILTIN.filter(l=>done[l.id]).length;
 const one=l=>{const a=l.activity||{},tests=(l.practice||[]).map(id=>byId(id)).filter(Boolean);
  return `<details class="card tl" style="margin-bottom:10px"><summary><span class="tl-h"><b>${l.title}</b><span class="mu" style="font-size:14px">${l.mins} min${l.skill!=="all"?` · ${SKN[l.skill]}`:""}</span></span>${done[l.id]?`<span class="tag ok">Completed</span>`:""}</summary>
  <div class="tl-b"><p class="tl-goal"><b>Goal:</b> ${l.goal}</p>
  <h4>Warm-up</h4><p>${l.warm}</p>
  <h4>Mini-lesson</h4><ul>${l.teach.map(t=>`<li>${t}</li>`).join("")}</ul>
  <h4>Activity: ${a.title||""}</h4>${a.text?`<div class="tl-text">${a.text}</div>`:""}${a.steps?`<ol>${a.steps.map(t=>`<li>${t}</li>`).join("")}</ol>`:""}
  ${a.qs?`<ol class="tl-qs">${a.qs.map(q=>`<li><p>${q[0]}</p><details class="tl-ans"><summary>Show answer</summary><p>${q[1]}</p></details></li>`).join("")}</ol>`:""}
  <h4>Take-away challenge</h4><p>${l.challenge}</p>
  <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">${tests.map(t=>`<button class="btn alt sm" data-act="startR" data-id="${t.id}">Practise: ${esc(shortT(t))}</button>`).join("")}${(l.extra||[]).map(x=>`<button class="btn alt sm" data-act="${x[0]}" data-i="${x[1]}">${esc(x[2])}</button>`).join("")}${l.link?`<a class="btn alt sm" href="${esc(l.link[0])}" target="_blank" rel="noopener">${esc(l.link[1])}</a>`:""}
  <span class="sp"></span>${canSave()?`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-done="${l.id}" ${done[l.id]?"checked":""}> Mark as completed</label>`:""}</div></div></details>`};
 return `<style>.tl summary{cursor:pointer;display:flex;align-items:center;gap:10px;list-style:none}.tl>summary::-webkit-details-marker{display:none}.tl>summary::before{content:"+";flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--bd);font-weight:700}.tl[open]>summary::before{content:"–"}.tl-h{display:flex;flex-direction:column;flex:1;min-width:0}.tl-b{margin-top:12px;max-width:72ch}.tl-b h4{margin:16px 0 6px;font-size:15px}.tl-b ul,.tl-b ol{padding-left:22px;margin:0}.tl-b li{margin:4px 0}.tl-goal{background:var(--bg2,rgba(0,0,0,.04));padding:10px 12px;border-radius:8px}.tl-text{border-left:3px solid var(--bd);padding:8px 12px;margin:6px 0 10px}.tl-ans summary{cursor:pointer;color:var(--ac,#b5122b);font-weight:600;min-height:32px;display:flex;align-items:center}.tl-ans p{margin:6px 0 0}</style>
 <div class="row" style="align-items:baseline"><h2 style="margin:4px 0 2px">Workshops from the RPI English team</h2><span class="sp"></span><span class="mu">${nDone} of ${TL_BUILTIN.length} completed</span></div>
 <p class="mu" style="margin:0 0 12px">Short, practical sessions: a goal, a warm-up, a mini-lesson, an activity with answers, and a challenge to try this week. Use them on your own or in class.</p>
 ${units.map(u=>`<h3 style="margin:16px 0 8px">${esc(u)}</h3>`+TL_BUILTIN.filter(l=>l.unit===u).map(one).join("")).join("")}`;
}
async function teacherLessons(){
 const box=$("cbody");box.innerHTML=`<div id="tlb">${tlBuiltinHTML()}</div><h2 style="margin:28px 0 4px">Lessons from your teachers</h2><div id="clist"><div class="empty">Loading lessons…</div></div><div id="cedit"></div>`;
 if(!P.db){$("clist").innerHTML=`<div class="empty">Sign in to see the lessons your teachers have added.</div>`;return}
 let L=[];
 try{const s=await P.db.collection("course").get();L=s.docs.map(d=>d.data()).sort((a,b)=>String(a.unit||"").localeCompare(String(b.unit||""))||a.ts-b.ts)}catch(e){$("clist").innerHTML=`<div class="empty">Could not load the lessons.</div>`;return}
 if(curView()!=="course"||CTAB!=="t"||!$("clist"))return;
 const done=(S&&S.lessons)||{},units=[...new Set(L.map(l=>l.unit||"General"))];
 const lesson=l=>{const tests=(l.practice||[]).map(id=>byId(id)).filter(Boolean),v=safeUrl(l.videoUrl),b=safeUrl(l.bookUrl),k=safeUrl(l.link);
  return `<div class="card" style="margin-bottom:12px"><div class="row"><h3 style="margin:0">${esc(l.title)}</h3><span class="sp"></span>${done[l.id]?`<span class="tag ok">Completed</span>`:""}</div>
  ${l.desc?`<p style="white-space:pre-wrap">${esc(l.desc)}</p>`:""}${v?`<video controls preload="metadata" style="width:100%;max-height:420px;background:#000;border-radius:8px" src="${esc(v)}"></video>`:""}
  ${k?`<p><a href="${esc(k)}" target="_blank" rel="noopener">Open video or resource</a></p>`:""}
  <div class="row">${b?`<button class="btn alt sm" data-act="book" data-url="${esc(b)}" data-name="${esc(l.bookName||l.title)}">Read: ${esc(l.bookName||"book")}</button>`:""}${tests.map(t=>`<button class="btn alt sm" data-act="startR" data-id="${t.id}">Practise: ${esc(shortT(t))}</button>`).join("")}
  <span class="sp"></span>${canSave()?`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-done="${esc(l.id)}" ${done[l.id]?"checked":""}> Mark as completed</label>`:""}${ME.isAdmin?`<button class="btn alt sm" data-act="delLesson" data-id="${esc(l.id)}">Delete</button>`:""}</div></div>`};
 $("clist").innerHTML=L.length?units.map(u=>`<h2 style="margin-top:12px">${esc(u)}</h2>`+L.filter(l=>(l.unit||"General")===u).map(lesson).join("")).join(""):`<div class="empty">No extra lessons from your teachers yet.${ME.isAdmin?" Add videos, PDFs or links below; they appear here for all staff.":" When your teachers add videos or reading material, it appears here."}</div>`;
 if(!ME.isAdmin)return;
 $("cedit").innerHTML=`<div class="card" style="margin-top:20px"><h3>Add a lesson</h3><div class="grid g2"><label class="f">Unit<input id="lnUnit" placeholder="e.g. Unit 1: Reading skills"></label><label class="f">Lesson title<input id="lnTitle"></label></div>
 <label class="f">Description or lesson notes<textarea id="lnDesc" rows="4"></textarea></label>
 <div class="grid g2"><label class="f">Video file (under 20 MB)<input type="file" id="lnVid" accept="video/mp4,video/webm"></label><label class="f">or a video link<input id="lnLink" placeholder="https://…"></label>
 <label class="f">Book or notes (PDF, under 20 MB)<input type="file" id="lnBook" accept=".pdf,application/pdf"></label><label class="f">Practice test<select id="lnTest"><option value="">None</option>${TESTS.map(t=>`<option value="${t.id}">${esc(t.title)}</option>`).join("")}</select></label></div>
 <div class="row"><button class="btn" data-act="saveLesson">Save lesson</button><span id="lnSt" class="mu"></span></div></div>`;
}
async function saveLesson(){
 const st=$("lnSt"),title=$("lnTitle").value.trim();if(!title){st.textContent="Please add a title.";return}
 const d={id:"l"+uid36(),unit:$("lnUnit").value.trim()||"General",title,desc:$("lnDesc").value,link:$("lnLink").value.trim(),practice:$("lnTest").value?[$("lnTest").value]:[],ts:Date.now()};
 try{
  const v=$("lnVid").files[0],b=$("lnBook").files[0];
  if(v||b){if(!P.assets){st.textContent="Uploads are not available here.";return}
   if(v){st.textContent="Uploading video…";const r=await P.assets.upload(v);d.videoUrl=r.url;d.videoId=r.id}
   if(b){st.textContent="Uploading book…";const r=await P.assets.upload(b);d.bookUrl=r.url;d.bookId=r.id;d.bookName=b.name}}
  st.textContent="Saving…";await P.db.doc("course/"+d.id).set(d);toast("Lesson saved");CTAB="t";vCourse();
 }catch(e){st.textContent="Could not save: "+(e&&(e.message||e.code)||"error")}
}
const PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
function loadPdfJs(){return new Promise((ok,no)=>{if(window.pdfjsLib){ok();return}const sc=document.createElement("script");sc.src=PDFJS+"pdf.min.js";sc.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.js";ok()};sc.onerror=()=>no(new Error("blocked"));document.head.appendChild(sc)})}
async function readBook(url,name){
 const old=$("bookov");if(old)old.remove();const ov=document.createElement("div");ov.id="bookov";
 ov.innerHTML=`<div class="bk-bar"><b style="margin-right:auto">${esc(name||"Book")}</b><button class="btn alt sm" id="bkP">Prev</button><input id="bkN" type="number" min="1" value="1"><span id="bkOf"></span><button class="btn alt sm" id="bkX">Next</button><button class="btn alt sm" id="bkZo">−</button><button class="btn alt sm" id="bkZi">+</button><button class="btn sm" id="bkC">Close</button></div><div class="bk-body" id="bkB"><p id="bkM">Loading…</p><canvas id="bkCv" style="display:none"></canvas></div>`;
 document.body.appendChild(ov);$("bkC").onclick=()=>ov.remove();
 try{await loadPdfJs();const pdf=await pdfjsLib.getDocument({url}).promise;let n=1,z=1,busy=false,again=false;const cv=$("bkCv");
  const draw=async()=>{if(busy){again=true;return}busy=true;try{const pg=await pdf.getPage(n),vp=pg.getViewport({scale:1.8});cv.width=vp.width;cv.height=vp.height;cv.style.width=(z*100)+"%";cv.style.display="block";$("bkM").style.display="none";await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;$("bkN").value=n;$("bkOf").textContent=" / "+pdf.numPages;$("bkB").scrollTop=0}finally{busy=false;if(again){again=false;draw()}}};
  const goP=k=>{n=Math.min(pdf.numPages,Math.max(1,k));draw()};$("bkP").onclick=()=>goP(n-1);$("bkX").onclick=()=>goP(n+1);$("bkN").onchange=e=>goP(+e.target.value||1);$("bkZi").onclick=()=>{z=Math.min(3,z+.25);cv.style.width=(z*100)+"%"};$("bkZo").onclick=()=>{z=Math.max(.5,z-.25);cv.style.width=(z*100)+"%"};draw();
 }catch(e){$("bkB").innerHTML=`<p>The book could not be opened here.</p>`}
}

/* ---------- MY PROGRESS ---------- */
function bandRows(bands){return bands.length?`<div style="display:flex;gap:4px;align-items:flex-end;height:70px;margin:8px 0">${bands.slice(-12).map(b=>`<div title="${fb(b)}" style="flex:1;max-width:28px;height:${b/9*100}%;background:var(--ac);opacity:${.45+.55*b/9};border-radius:3px 3px 0 0"></div>`).join("")}</div>`:`<div class="empty" style="padding:16px">No results yet</div>`}
function typeAcc(atts){
 const agg={};atts.filter(a=>a.types).forEach(a=>Object.entries(a.types).forEach(([k,v])=>{const x=agg[k]||(agg[k]=[0,0]);x[0]+=v[0];x[1]+=v[1]}));
 return Object.entries(agg).filter(([,v])=>v[1]>0).map(([k,v])=>[k,Math.round(v[0]/v[1]*100),v[1]]).sort((a,b)=>a[1]-b[1]);
}
const PARTN=a=>a.kind==="l"||a.kind==="dl"?"Section":"Passage";
function detHTML(a,s,m,admin){
 const D=s&&Array.isArray(s.detail)?s.detail:null,P2=a.parts||[];
 const head=`<div class="grid g4" style="margin-bottom:12px"><div class="card kpi"><b>${a.raw}/${a.total}</b><span>Correct${a.band!=null?` · band ${fb(a.band)}`:""}</span></div><div class="card kpi"><b>${a.mins??"–"} min</b><span>Time taken</span></div><div class="card kpi"><b>${a.blank??"–"}</b><span>Left blank</span></div><div class="card kpi"><b>${a.flagged??"–"}</b><span>Flagged for review</span></div></div>
 ${P2.length?`<div class="card" style="margin-bottom:12px"><h3>Score by ${PARTN(a).toLowerCase()}</h3>${P2.map(([x,y],i)=>`<div style="margin:6px 0"><div class="row"><span>${PARTN(a)} ${i+1}</span><span class="sp"></span><small>${x}/${y}</small></div><div class="meter"><i style="width:${y?x/y*100:0}%;background:${y&&x/y<.6?"var(--bad)":"var(--ok)"}"></i></div></div>`).join("")}
 ${a.types?`<h3 style="margin-top:14px">By question type</h3>${Object.entries(a.types).map(([k,v])=>`<div class="row" style="margin:3px 0"><span>${esc(TL[k]||k)}</span><span class="sp"></span><small class="${v[0]/v[1]<.6?"bad":"ok"}">${v[0]}/${v[1]}</small></div>`).join("")}`:""}</div>`:""}`;
 const fbk=m&&m.comment?`<div class="rd-no" style="margin-bottom:12px"><h3>Teacher feedback</h3><blockquote>${esc(m.comment)}</blockquote><small>${fmtDT(m.ts)}</small></div>`:"";
 const tbl=D?`<div class="card" style="margin-bottom:12px"><h3>Every answer</h3><div class="scroll"><table class="stack"><thead><tr><th>Question</th><th>${PARTN(a)}</th><th>Type</th><th>Answer given</th><th>Correct answer</th><th>Result</th></tr></thead><tbody>${D.map(d=>`<tr><td data-l="Question"><b>${d.c>1?`${d.n}–${d.n+d.c-1}`:d.n}</b>${(s.flagged||[]).includes(d.n)?' <span class="tag warn">flagged</span>':""}</td><td data-l="${PARTN(a)}">${d.p+1}</td><td data-l="Type">${esc(TL[d.ty]||d.ty)}</td><td data-l="Answer given">${d.y?esc(d.y):'<span class="mu">blank</span>'}</td><td data-l="Correct answer">${esc(d.k)}</td><td data-l="Result">${d.s>=d.c?'<span class="ok">✓ Correct</span>':d.s>0?`<span class="warn">${d.s}/${d.c}</span>`:'<span class="bad">✗ Wrong</span>'}</td></tr>`).join("")}</tbody></table></div></div>`
  :`<div class="card" style="margin-bottom:12px"><p class="mu" style="margin:0">Answer-by-answer details are recorded for tests taken from 9 December 2026 onwards.</p></div>`;
 const form=admin?`<div class="card"><h3>Feedback to ${esc(admin.name||"this staff member")}</h3><p class="mu" style="margin-top:0;font-size:14px">They see it with this result under My progress and are told there is new feedback.</p><textarea class="inp" id="fbTxt" rows="4" placeholder="For example: Good progress in Section 1. Most errors in Section 3 are multiple choice: read all options before you listen.">${esc(m&&m.comment||"")}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-act="saveFb" data-u="${esc(admin.uid)}" data-id="${esc(a.id)}">Save feedback</button></div></div>`:"";
 return head+(admin?"":fbk)+tbl+form;
}
async function loadDet(uid,id){if(!P.db){try{return JSON.parse(localStorage.getItem("ielts_dev_sub_"+id)||"null")}catch(e){return null}}try{const d=await P.db.doc(`results/${uid}/subs/${id}`).get();return d.exists?d.data():null}catch(e){return null}}
async function openDet(uid,id){
 const u=ADM.U.find(x=>x.uid===uid),a=u&&u.attempts.find(x=>x.id===id),box=$("subPanel");if(!a||!box)return;
 box.innerHTML=`<div class="card" style="margin-bottom:16px">Loading answers…</div>`;box.scrollIntoView({behavior:"smooth"});
 const s=a.det?await loadDet(uid,a.det):null,m=(ADM.MK[uid]||{})[id];
 box.innerHTML=`<div style="margin-bottom:20px"><div class="row" style="margin-bottom:10px"><h2 style="margin:0">${esc(u.name||"Staff member")} · ${esc(a.test)}</h2><span class="sp"></span><small class="mu">${fmtDT(a.ts)}</small><button class="btn alt sm" data-act="closeSub">Close</button></div>${detHTML(a,s,m,u)}</div>`;
}
async function myDet(id){
 const a=(S.attempts||[]).find(x=>x.id===id),box=$("repPanel");if(!a||!box)return;
 box.innerHTML=`<div class="card">Loading your answers…</div>`;box.scrollIntoView({behavior:"smooth"});
 const s=a.det?await loadDet(ME.id,a.det):null;
 box.innerHTML=`<div style="margin:16px 0"><div class="row" style="margin-bottom:10px"><h2 style="margin:0">${esc(a.test)}</h2><span class="sp"></span><small class="mu">${fmtDT(a.ts)}</small><button class="btn alt sm" data-act="closeRep">Close</button></div>${detHTML(a,s,MYMARKS[a.id],null)}</div>`;
}
async function saveFb(uid,id){
 const txt=($("fbTxt").value||"").trim();if(!txt){toast("Write some feedback first.");return}
 const items={...(ADM.MK[uid]||{})},old=items[id]||{};items[id]={...old,comment:txt,ts:Date.now(),fb:true};
 try{await P.db.doc("marks/"+uid).set(ADM.RD[uid]?{uid,items,ready:ADM.RD[uid]}:{uid,items});ADM.MK[uid]=items;toast("Feedback saved");openDet(uid,id)}catch(e){toast("Could not save the feedback. Please try again.")}
}
function historyTable(atts,mk,adminUid){
 if(!atts.length)return `<div class="empty">No attempts yet.</div>`;
 return `<div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Skill</th><th>Test</th><th class="n">Score</th><th class="n">Band</th><th>Feedback</th></tr></thead><tbody>${atts.slice().reverse().map(a=>{const m=mk[a.id];
  const sc=a.raw!=null?`${a.raw}/${a.total}`:a.kind==="w"?`${a.w1||0}+${a.w2||0} words`:a.kind==="m"?["l","r","w","s"].map(k=>a.comps&&a.comps[k]!=null?k.toUpperCase()+" "+fb(a.comps[k]):"").filter(Boolean).join(" · "):"";
  const st=m&&m.band==null&&m.comment?`<span class="tag red">Teacher feedback</span>`:m?`<span class="tag red">Teacher ${fb(m.band)}</span>`:a.sub?(a.ai!=null?`<span class="tag">AI ${fb(a.ai)}${a.kind==="s"?" provisional":""}</span> `:a.graded==="self"?`<span class="tag">Self ${fb(a.band)}</span> `:"")+`<span class="tag warn">Awaiting teacher</span>`:"";
  return `<tr><td>${fmtDT(a.ts)}</td><td>${KIND[a.kind]||""}${a.mock?" <small class=mu>(mock)</small>":""}</td><td>${esc(shortT(a.test))}</td><td class="n">${esc(sc)}</td><td class="n"><b>${fb(effBand(a,mk))}</b></td><td>${st}${a.sub?(adminUid?` <button class="btn alt sm" data-act="openSub" data-u="${esc(adminUid)}" data-id="${esc(a.id)}">Open and mark</button>`:` <button class="btn alt sm" data-act="myReport" data-id="${esc(a.id)}">View report</button>`):""}${!a.sub&&a.raw!=null?(adminUid?` <button class="btn alt sm" data-act="openDet" data-u="${esc(adminUid)}" data-id="${esc(a.id)}">Answers and feedback</button>`:` <button class="btn alt sm" data-act="myDet" data-id="${esc(a.id)}">See answers</button>`):""}</td></tr>`}).join("")}</tbody></table></div>`;
}
function vProgress(){
 const atts=(S&&S.attempts)||[],st=stats(atts,MYMARKS),ta=typeAcc(atts),pr=S&&S.profile;
 const K=[["r","Reading"],["l","Listening"],["w","Writing"],["s","Speaking"]];
 M.innerHTML=`${banner()}${ph("My progress","Your estimated band in each skill, your accuracy by question type, and every result with teacher feedback.",canSave()?`<button class="btn alt sm" data-act="editProfile">Edit profile</button>`:"")}
 <div id="pfEdit"></div>
 <div class="grid g4" style="margin:16px 0">${K.map(([k,n])=>`<div class="card"><div class="row"><b>${n}</b><span class="sp"></span><span class="tag">${st[k].n} done</span></div><div class="kpi" style="margin-top:6px"><b>${fb(st[k].cur)}</b><span>Current estimate · best ${fb(st[k].best)}</span></div>${bandRows(st[k].bands)}</div>`).join("")}</div>
 <div class="grid g2" style="align-items:start">
  <div class="card"><h3>Overall</h3><div class="kpi"><b>${fb(st.all)}</b><span>Estimated overall band${pr&&pr.target?` · target ${fb(+pr.target)}`:""}</span></div>
   ${pr&&pr.target&&st.all!=null?`<p class="${st.all>=+pr.target?"ok":"mu"}">${st.all>=+pr.target?"You are at or above your target.":`You are ${fb(+pr.target-st.all)} band below your target.`}</p>`:""}</div>
  <div class="card"><h3>Accuracy by question type</h3>${ta.length?ta.map(([k,p,n])=>`<div style="margin:8px 0"><div class="row"><span>${esc(TL[k]||k)}</span><span class="sp"></span><small>${p}% · ${n} questions</small></div><div class="meter"><i style="width:${p}%;background:${p<60?"var(--bad)":"var(--ok)"}"></i></div></div>`).join("")+(ta[0][2]>=3&&ta[0][1]<75?`<p class="mu" style="margin-bottom:0">Focus on <b>${esc(TL[ta[0][0]]||ta[0][0])}</b>: it's your weakest question type.</p><button class="btn sm" style="margin-top:8px" data-act="openLesson" data-id="${({tfng:"r-tfng",ynng:"r-ynng",heading:"r-head",matchinfo:"r-info",mcq:"r-mcq",fill:"r-comp",summary:"r-sum",multi:"r-two"})[ta[0][0]]||"r-time"}">Open the lesson on this skill</button>`:""):`<p class="mu">Complete a Reading or Listening test to see this.</p>`}</div>
 </div>
 <div style="margin-top:16px">${readyHTML()}</div><div id="repPanel"></div><h2 style="margin-top:24px">History</h2><div class="card">${historyTable(atts,MYMARKS)}</div>`;
}

/* ---------- ADMIN ---------- */
const ADM={U:null,MK:{},RD:{},ps:{},sel:null,q:"",dept:"",rf:"",loading:false};
async function retry(fn,n=4){let e;for(let i=0;i<n;i++){try{return await fn()}catch(x){e=x;const c=x&&x.code;if(c&&!["unavailable","deadline_exceeded","internal","aborted","resource_exhausted"].includes(c))throw x;await new Promise(r=>setTimeout(r,600*2**i))}}throw e}
let admAlerted=false;
async function loadAdmin(){
 ADM.loading=true;
 const [rs,ms]=await Promise.all([retry(()=>P.db.collection("results").get()),retry(()=>P.db.collection("marks").get())]);
 ADM.U=rs.docs.map(d=>{const x=d.data()||{};const pf={...(x.profile||{})};if(pf.dept)pf.dept=deptOf(pf.dept)||pf.dept;return {uid:d.id,profile:pf,attempts:Array.isArray(x.attempts)?x.attempts:[],lessons:x.lessons||{},quiz:x.quiz||{},last:Math.max(x.last||0,x.seen||0),created:x.created||0,seen:x.seen||0,firstSeen:x.firstSeen||x.created||0,visits:x.visits||0,log:Array.isArray(x.log)?x.log:[],time:x.time||{}}});
 ADM.MK={};ADM.RD={};ms.docs.forEach(d=>{const x=d.data()||{};ADM.MK[d.id]=x.items||{};if(x.ready)ADM.RD[d.id]=x.ready});
 ADM.ps={};ADM.noNames=false;if(ADM.U.length){try{ADM.ps=await retry(()=>P.user.profiles(ADM.U.map(u=>u.uid)))||{}}catch(e){ADM.noNames=true}}
 ADM.U.forEach(u=>{const p=ADM.ps[u.uid]||{};u.account=p.name||"";u.name=(u.profile&&u.profile.fullName)||p.name||(ADM.noNames?"Name not loaded":"");u.email=p.email||"";u.avatar=p.avatarUrl||"";u.st=stats(u.attempts,ADM.MK[u.uid]||{});u.pending=u.attempts.filter(a=>a.sub&&!(ADM.MK[u.uid]||{})[a.id]);u.rd=readiness(u.attempts,ADM.MK[u.uid],u.profile,ADM.RD[u.uid])});
 ADM.loading=false;
 if(!admAlerted){admAlerted=true;const rv=ADM.U.filter(u=>u.rd.status==="ready"&&!(u.rd.dec&&u.rd.dec.status)).length,pm=ADM.U.reduce((a,u)=>a+u.pending.length,0);if(rv||pm)setTimeout(()=>toast([rv?`${rv} staff ${rv===1?"is":"are"} ready for your decision`:"",pm?`${pm} ${pm===1?"answer":"answers"} to mark`:""].filter(Boolean).join(" · ")),600)}
}
async function vAdmin(force){
 if(!P.db){M.innerHTML=`<div class="empty">The database is not available in this view.</div>`;return}
 if(ADM.sel)return vStaff(ADM.sel);
 if(!ADM.U||force===true){M.innerHTML=`<div class="empty">Loading staff results…</div>`;try{await loadAdmin()}catch(e){ADM.loading=false;M.innerHTML=`<div class="empty"><p style="margin:0 0 6px"><b>The staff results could not be loaded just now.</b></p><p style="margin:0 0 14px">Claude's storage service did not respond${e&&e.code?` (${esc(e.code)})`:""}. No data has been lost. Try again in a moment.</p><button class="btn sm" data-act="admRefresh">Try again</button></div>`;return}if(curView()!=="admin"||ADM.sel)return}
 const U=ADM.U,now=Date.now(),act=U.filter(u=>now-u.last<30*864e5).length;
 const all=U.flatMap(u=>u.attempts.map(a=>({...a,uid:u.uid})));
 const ovs=U.map(u=>u.st.all).filter(x=>x!=null),pend=U.flatMap(u=>u.pending.map(a=>({...a,u})));
 const agr=U.flatMap(u=>u.attempts.filter(a=>a.ai!=null&&(ADM.MK[u.uid]||{})[a.id]).map(a=>Math.abs(ADM.MK[u.uid][a.id].band-a.ai)));
 const agrTxt=agr.length?`AI vs teacher: on ${agr.length} marked ${agr.length===1?"answer":"answers"}, the AI band differed from yours by ${(agr.reduce((x,y)=>x+y,0)/agr.length).toFixed(2)} bands on average; ${Math.round(agr.filter(x=>x<=.5).length/agr.length*100)}% were within half a band.`:"Once you mark Writing and Speaking, this shows how closely the AI examiner agrees with you.";
 const depts=[...new Set(U.map(u=>u.profile.dept).filter(Boolean))].sort();
 const dist=[["Below 5",x=>x<5],["5–5.5",x=>x>=5&&x<6],["6–6.5",x=>x>=6&&x<7],["7–7.5",x=>x>=7&&x<8],["8+",x=>x>=8]].map(([l,f])=>[l,ovs.filter(f).length]);const dmax=Math.max(1,...dist.map(d=>d[1]));
 const ta=typeAcc(all).slice(0,5);
 const wk=[...Array(8)].map((_,i)=>{const end=now-i*7*864e5,st=end-7*864e5;return [i,all.filter(a=>a.ts>st&&a.ts<=end&&isTest(a)).length]}).reverse();const wmax=Math.max(1,...wk.map(w=>w[1]));
 M.innerHTML=`${ph("Admin dashboard","Everyone who signs in to the platform appears here, with the name and email of their claude.ai account.",`<div class="row"><button class="btn alt sm" data-act="admRefresh">Refresh</button><button class="btn alt sm" data-act="exportStaff">Export staff summary (CSV)</button><button class="btn alt sm" data-act="exportAll">Export all attempts (CSV)</button></div>`)}${ADM.noNames?`<div class="note">Staff names could not be loaded this time, so results are shown without names. Press Refresh to try again.</div>`:""}
 <div class="grid g4" style="margin-bottom:16px">
  <div class="card kpi"><b>${U.length}</b><span>Staff on the platform</span></div><div class="card kpi"><b>${act}</b><span>Active in the last 30 days</span></div>
  <div class="card kpi"><b>${all.filter(a=>isTest(a)).length}</b><span>Tests completed · ${all.filter(a=>a.kind==="m").length} mock exams</span></div>
  <div class="card kpi"><b style="color:${pend.length?"var(--ac)":"inherit"}">${pend.length}</b><span>Writing and Speaking awaiting marking</span></div></div>
 ${readyPanel(U)}
 <div class="card" style="margin-bottom:16px"><div class="row"><h3 style="margin:0">Recent activity</h3><span class="sp"></span><small class="mu">Study time in the last 7 days: ${hm(U.reduce((a,u)=>a+studyMin(u.time,7),0))} across ${U.filter(u=>studyMin(u.time,7)>0).length} staff</small></div>
 ${timelineHTML(U.flatMap(u=>eventsOf(u,ADM.MK[u.uid]).slice(0,40).map(e=>({...e,u}))).sort((a,b)=>b.ts-a.ts),15,e=>e.u.name||"Staff member")}</div>
 ${U.length<=1?`<div class="note"><b>Staff signed in but not listed here?</b> A person appears here as soon as they open the platform, but only with <b>Contributor</b> access. People with view-only access can practise, but Claude doesn't let view-only accounts save anything, so they never reach this list. In the platform's <b>Share</b> settings, check that your RPI organisation (or each person) has Contributor access, not Viewer. The platform also tells view-only users to ask you for Contributor access.</div>`:""}
 <div class="card" style="margin-bottom:16px"><div class="row" style="margin-bottom:12px"><h3 style="margin:0">Staff</h3><span class="sp"></span><input class="inp" id="admQ" placeholder="Search name or email" value="${esc(ADM.q)}" style="width:240px;margin:0"><select class="inp" id="admD" style="width:220px;margin:0"><option value="">All departments</option>${depts.map(d=>`<option ${ADM.dept===d?"selected":""}>${esc(d)}</option>`).join("")}</select><select class="inp" id="admR" style="width:220px;margin:0"><option value="">All readiness levels</option>${RDF.map(([k,l])=>`<option value="${k}" ${ADM.rf===k?"selected":""}>${l}</option>`).join("")}</select></div><div id="admTable"></div></div>
 <div class="grid g3" style="align-items:start">
  <div class="card"><h3>Awaiting marking</h3><p class="mu" style="margin-top:0;font-size:14px">${agrTxt}</p>${pend.length?`<table><tbody>${pend.sort((a,b)=>a.ts-b.ts).slice(0,12).map(a=>`<tr class="click" data-act="openStaff" data-u="${esc(a.u.uid)}"><td><b>${esc(a.u.name||"Staff member")}</b><br><small class="mu">${KIND[a.kind]} · ${esc(shortT(a.test))}</small></td><td class="n"><small>${fmtD(a.ts)}</small></td></tr>`).join("")}</tbody></table>`:`<p class="mu">Nothing to mark.</p>`}</div>
  <div class="card"><h3>Overall band distribution</h3>${dist.map(([l,n])=>`<div class="row" style="margin:6px 0"><span style="width:64px">${l}</span><div class="meter" style="flex:1;height:14px"><i style="width:${n/dmax*100}%;background:var(--ac)"></i></div><b style="width:28px;text-align:right">${n}</b></div>`).join("")}
   <h3 style="margin-top:18px">Tests per week</h3><div style="display:flex;gap:6px;align-items:flex-end;height:80px">${wk.map(([i,n])=>`<div title="${n} tests" style="flex:1;height:${Math.max(3,n/wmax*100)}%;background:var(--ink);opacity:.75;border-radius:3px 3px 0 0"></div>`).join("")}</div><small class="mu">Last 8 weeks, oldest on the left</small></div>
  <div class="card"><h3>Weakest question types (all staff)</h3>${ta.length?ta.map(([k,p,n])=>`<div style="margin:8px 0"><div class="row"><span>${esc(TL[k]||k)}</span><span class="sp"></span><small>${p}% · ${n}</small></div><div class="meter"><i style="width:${p}%;background:${p<60?"var(--bad)":"var(--ok)"}"></i></div></div>`).join(""):`<p class="mu">No Reading or Listening results yet.</p>`}</div>
 </div>`;
 M.insertAdjacentHTML("beforeend",courseAnalytics(U));
 drawAdmTable();
 $("admQ").oninput=e=>{ADM.q=e.target.value;drawAdmTable()};$("admD").onchange=e=>{ADM.dept=e.target.value;drawAdmTable()};$("admR").onchange=e=>{ADM.rf=e.target.value;drawAdmTable()};
}
function courseAnalytics(U){
 const n=U.length||1,SK={r:"Reading",l:"Listening",w:"Writing",s:"Speaking"};
 const rows=LESSONS.map(l=>{const done=U.filter(u=>u.lessons[l.id]).length,qs=U.map(u=>u.quiz[l.id]).filter(Boolean);return {l,done,pc:Math.round(done/n*100),qa:qs.length?Math.round(qs.reduce((a,q)=>a+q.score/q.total,0)/qs.length*100):null,qn:qs.length}});
 const bySkill=["r","l","w","s"].map(k=>{const r=rows.filter(x=>x.l.skill===k);return [k,Math.round(r.reduce((a,x)=>a+x.pc,0)/r.length)]});
 const low=rows.filter(x=>x.qa!=null&&x.qn>=2).sort((a,b)=>a.qa-b.qa).slice(0,3);
 return `<div class="card" style="margin-top:16px"><div class="row"><h3 style="margin:0">Skills course</h3><span class="sp"></span><small class="mu">${LESSONS.length} lessons · completion is recorded when a staff member passes the lesson quiz or ticks “completed”</small></div>
 <div class="grid g4" style="margin:14px 0">${bySkill.map(([k,p])=>`<div><div class="row"><b>${SK[k]}</b><span class="sp"></span><small>${p}% average completion</small></div><div class="meter"><i style="width:${p}%"></i></div></div>`).join("")}</div>
 ${low.length?`<p><b>Lowest quiz scores:</b> ${low.map(x=>`${esc(x.l.title)} (${x.qa}%)`).join(" · ")}. Consider reviewing these skills in class.</p>`:""}
 <details><summary><b>Completion and quiz results for every lesson</b></summary><div class="scroll"><table class="stack" style="margin-top:8px"><thead><tr><th>Lesson</th><th>Skill</th><th class="n">Staff completed</th><th class="n">Average quiz score</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.l.title)}</td><td>${SK[x.l.skill]}</td><td class="n">${x.done} (${x.pc}%)</td><td class="n">${x.qa==null?"–":x.qa+"% ("+x.qn+")"}</td></tr>`).join("")}</tbody></table></div></details></div>`;
}
const rdKey=u=>u.rd.dec&&u.rd.dec.status==="ready"?"rec":u.rd.status==="ready"?"review":u.rd.status;
function admRows(){
 const q=ADM.q.trim().toLowerCase();
 return ADM.U.filter(u=>(!ADM.dept||u.profile.dept===ADM.dept)&&(!ADM.rf||rdKey(u)===ADM.rf)&&(!q||(u.name+" "+u.email).toLowerCase().includes(q))).sort((a,b)=>b.last-a.last);
}
const RDF=[["rec","Recommended for the real IELTS"],["review","Ready: awaiting your decision"],["nearly","Nearly ready"],["developing","Developing"],["building","Building evidence"],["none","Not started"]];
function readyPanel(U){
 const cnt=k=>U.filter(u=>rdKey(u)===k).length,rv=U.filter(u=>rdKey(u)==="review");
 return `<div class="card" style="margin-bottom:16px"><div class="row"><h3 style="margin:0">Exam readiness</h3><span class="sp"></span><small class="mu">Staff become ready when they meet all seven criteria; you then confirm and they are told to book the real IELTS.</small></div>
 <div class="rdbar">${RDF.map(([k,l])=>`<button class="rdk ${ADM.rf===k?"on":""}" data-act="rdFilter" data-k="${k}"><b>${cnt(k)}</b><span>${l}</span></button>`).join("")}</div>
 ${rv.length?`<div class="note" style="margin:12px 0 0"><b>${rv.length} ${rv.length===1?"person meets":"people meet"} every criterion and ${rv.length===1?"is":"are"} waiting for your decision:</b> ${rv.map(u=>`<a href="#admin" data-act="openStaff" data-u="${esc(u.uid)}">${esc(u.name||"Staff member")}</a>`).join(", ")}</div>`:""}</div>`;
}
function drawAdmTable(){
 const R=admRows(),el=$("admTable");if(!el)return;
 el.innerHTML=R.length?`<div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Department</th><th class="n">Target</th><th class="n">Reading</th><th class="n">Listening</th><th class="n">Writing</th><th class="n">Speaking</th><th class="n">Overall</th><th>Readiness</th><th class="n">Tests</th><th class="n">Study (30 days)</th><th>Last active</th></tr></thead><tbody>${R.map(u=>`<tr class="click" data-act="openStaff" data-u="${esc(u.uid)}"><td><div class="row" style="gap:8px;flex-wrap:nowrap"><img src="${esc(u.avatar)}" alt="" style="width:28px;height:28px;border-radius:50%" onerror="this.remove()"><div><b>${esc(u.name||"Staff member")}</b><br><small class="mu">${esc(u.email||"")}</small></div></div></td><td>${esc(u.profile.dept||"–")}</td><td class="n">${u.profile.target?fb(+u.profile.target):"–"}</td>${["r","l","w","s"].map(k=>`<td class="n">${fb(u.st[k].cur)}</td>`).join("")}<td class="n"><b>${fb(u.st.all)}</b></td><td>${rdTag(u.rd)}<br><small class="mu">${u.rd.met}/${u.rd.C.length} criteria</small></td><td class="n">${u.attempts.filter(a=>isTest(a)).length}${u.pending.length?` <span class="tag red">${u.pending.length} to mark</span>`:""}</td><td class="n">${hm(studyMin(u.time,30))}</td><td>${fmtD(u.last)}<br><small class="mu">${u.visits?`${u.visits} ${u.visits===1?"visit":"visits"}`:""}</small></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">${ADM.U.length?"No staff match this filter.":"No staff have signed in yet. Once you share the page with RPI, each person appears here as soon as they sign in."}</div>`;
}
const studyMin=(time,days)=>{const from=dayKey(Date.now()-(days-1)*864e5);return Object.entries(time||{}).filter(([k])=>!days||k>=from).reduce((a,[,v])=>a+(+v||0),0)};
const hm=m=>!m?"0 min":m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60?m%60+" min":""}`.trim();
const EVN={visit:"Signed in",start:"Started",quit:"Left unfinished",lesson:"Opened lesson",quiz:"Lesson quiz",done:"Completed lesson",mock:"Mock exam",att:"Finished",mark:"Teacher feedback"};
function eventsOf(u,mk){
 const E=(u.log||[]).map(l=>({...l}));
 (u.attempts||[]).forEach(a=>{const b=effBand(a,mk||{});E.push({ts:a.ts,e:"att",x:`${a.test||"Test"}${a.raw!=null&&a.total?` · ${a.raw}/${a.total}`:""}${b!=null?` · band ${fb(b)}`:a.pct!=null?` · ${a.pct}%`:""}${a.mins!=null?` · ${a.mins} min`:""}${a.blank?` · ${a.blank} blank`:""}${a.parts&&a.parts.length>1?` · ${PARTN(a)}s ${a.parts.map(p=>p[0]+"/"+p[1]).join(", ")}`:""}${a.w1!=null?` · ${a.w1}${a.w2!=null?"+"+a.w2:""} words`:""}`,k:a.kind})});
 Object.entries(mk||{}).forEach(([id,m])=>{const a=(u.attempts||[]).find(x=>x.id===id);if(m&&m.ts)E.push({ts:m.ts,e:"mark",x:`${a?a.test:"Submission"}${m.band!=null?` · band ${fb(m.band)}`:""}${m.comment?` · “${String(m.comment).slice(0,70)}${m.comment.length>70?"…":""}”`:""}`})});
 return E.sort((a,b)=>b.ts-a.ts);
}
function timelineHTML(E,n,who){
 if(!E.length)return `<p class="mu">No activity recorded yet.</p>`;
 return `<ol class="tline">${E.slice(0,n).map(e=>`<li class="ev-${e.e}"><time>${fmtDT(e.ts)}</time><div>${who?`<b>${esc(who(e))}</b> · `:""}<span class="evk">${EVN[e.e]||e.e}</span> ${e.e==="visit"?"":esc(e.x||"")}</div></li>`).join("")}</ol>`;
}
function trendSVG(atts,mk){
 const T=(atts||[]).filter(a=>isTest(a)).map(a=>({k:a.kind,ts:a.ts,b:effBand(a,mk)})).filter(a=>a.b!=null).sort((a,b)=>a.ts-b.ts);
 if(T.length<2)return `<p class="mu">The chart appears after two or more test results.</p>`;
 const W=720,H=220,L=34,R=12,Tp=12,B=28,t0=T[0].ts,t1=T[T.length-1].ts||t0+1,X=t=>L+(t1===t0?0.5:(t-t0)/(t1-t0))*(W-L-R),lo=Math.min(3,Math.floor(Math.min(...T.map(a=>a.b)))),Y=b=>Tp+(9-b)/(9-lo)*(H-Tp-B);
 const grid=Array.from({length:10-lo},(_,i)=>lo+i).map(b=>`<line x1="${L}" x2="${W-R}" y1="${Y(b)}" y2="${Y(b)}" stroke="var(--bd)"/><text x="${L-8}" y="${Y(b)+4}" text-anchor="end" font-size="11" fill="var(--mu)">${b}</text>`).join("");
 const ser=SK4.map(([k,n])=>{const P=T.filter(a=>a.k===k);if(!P.length)return "";const d=P.map((p,i)=>`${i?"L":"M"}${X(p.ts).toFixed(1)},${Y(p.b).toFixed(1)}`).join(" ");
  return `<path d="${d}" fill="none" stroke="var(--s${k})" stroke-width="2.5" stroke-linejoin="round"/>${P.map(p=>`<circle cx="${X(p.ts).toFixed(1)}" cy="${Y(p.b).toFixed(1)}" r="4" fill="var(--s${k})"><title>${n} ${fb(p.b)} · ${fmtD(p.ts)}</title></circle>`).join("")}`}).join("");
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Band results over time by skill" style="max-width:100%;height:auto">${grid}<text x="${L}" y="${H-6}" font-size="11" fill="var(--mu)">${fmtD(t0)}</text><text x="${W-R}" y="${H-6}" font-size="11" fill="var(--mu)" text-anchor="end">${fmtD(t1)}</text>${ser}</svg>
 <div class="sleg" style="margin-top:6px">${SK4.map(([k,n])=>`<span><i style="background:var(--s${k})"></i>${n}</span>`).join("")}</div>`;
}
function progressCardHTML(u,mk){
 const imp=SK4.map(([k,n])=>{const b=(u.attempts||[]).filter(a=>a.kind===k).map(a=>effBand(a,mk)).filter(x=>x!=null);if(!b.length)return [n,null,null];const first=b[0],cur=u.st?u.st[k].cur:null;return [n,first,cur]});
 const all=studyMin(u.time,0),d7=studyMin(u.time,7),d30=studyMin(u.time,30),days=Object.keys(u.time||{}).length;
 const starts=(u.log||[]).filter(l=>l.e==="start").length,quits=(u.log||[]).filter(l=>l.e==="quit").length;
 return `<div class="grid g4" style="margin-bottom:16px">
  <div class="card kpi"><b>${hm(d7)}</b><span>Study time, last 7 days</span></div><div class="card kpi"><b>${hm(d30)}</b><span>Study time, last 30 days</span></div>
  <div class="card kpi"><b>${hm(all)}</b><span>Total study time · ${days} ${days===1?"day":"days"} active</span></div><div class="card kpi"><b>${starts?Math.round((starts-quits)/starts*100)+"%":"–"}</b><span>Tests finished once started${quits?` · ${quits} left unfinished`:""}</span></div></div>
 <div class="grid g2" style="margin-bottom:16px"><div class="card"><h3>Band results over time</h3>${trendSVG(u.attempts,mk)}</div>
  <div class="card"><h3>Improvement since the first test</h3><table><thead><tr><th>Skill</th><th class="n">First result</th><th class="n">Current</th><th class="n">Change</th></tr></thead><tbody>${imp.map(([n,f,c])=>`<tr><td>${n}</td><td class="n">${fb(f)}</td><td class="n"><b>${fb(c)}</b></td><td class="n">${f==null||c==null?"–":`<span class="${c-f>0?"ok":c-f<0?"bad":"mu"}">${c-f>0?"+":""}${(c-f).toFixed(1)}</span>`}</td></tr>`).join("")}</tbody></table>
  <p class="mu" style="font-size:13px;margin:8px 0 0">Current is the average of the last three results in each skill.</p></div></div>
 <div class="card" style="margin-bottom:16px"><h3>Activity</h3><p class="mu" style="margin-top:0;font-size:14px">Everything this person has done on the platform, most recent first: sign-ins, lessons, tests started, finished or left unfinished, quizzes and teacher marks.</p>${timelineHTML(eventsOf(u,mk),60)}</div>`;
}
function staffReadyHTML(u){
 const r=u.rd,d=ADM.RD[u.uid]||{},bands=[4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9];
 const opt=(v,cur,blank)=>`<option value="">${blank}</option>${bands.map(b=>`<option value="${b}" ${+cur===b?"selected":""}>${fb(b)}</option>`).join("")}`;
 return `<div class="card rdcard" style="margin-bottom:16px"><div class="rd-head"><div><h2>Exam readiness</h2><p class="mu">${r.status==="ready"?"Meets every criterion. Review the results and recommend booking the real IELTS when you agree.":"The checklist shows what is still needed before this person is ready for the real test."}</p></div><div class="rd-st">${rdTag(r)}<small>${r.met} of ${r.C.length} criteria met · required band ${fb(r.tg)}${r.src==="own"?" (their own target)":r.src==="default"?" (platform default)":" (set by you)"}</small></div></div>
 <div class="meter rd-m"><i style="width:${r.met/r.C.length*100}%"></i></div>${checklistHTML(r,false)}
 <div class="rdform"><h3>Your decision</h3><p class="mu" style="margin-top:0;font-size:14px">The staff member sees your decision and note on their Home page. If you recommend the real test, they are also told when they next open the platform.</p>
  <div class="grid g3"><label class="f">Required overall band<select id="rdReq">${opt(0,d.req,`Their target (${fb(+u.profile.target||RD_DEFAULT)})`)}</select></label>
  <label class="f">Minimum in each skill<select id="rdMin">${opt(0,d.min,`Required band minus 0.5`)}</select></label>
  <label class="f">Decision<select id="rdSt"><option value="">No decision yet</option><option value="ready" ${d.status==="ready"?"selected":""}>Recommend booking the real IELTS</option><option value="notyet" ${d.status==="notyet"?"selected":""}>Not yet: give advice</option></select></label></div>
  <label class="f">Note to the staff member<textarea class="inp" id="rdNote" rows="3" placeholder="For example: Your Writing has improved steadily. Book a test date for March and keep doing one Task 2 a week.">${esc(d.note||"")}</textarea></label>
  <div class="row"><button class="btn" data-act="saveReady" data-u="${esc(u.uid)}">Save decision</button>${d.ts?`<small class="mu">Last saved ${fmtDT(d.ts)}</small>`:""}</div></div></div>`;
}
async function saveReady(uid){
 const req=$("rdReq").value,min=$("rdMin").value,status=$("rdSt").value,note=$("rdNote").value.trim();
 if(status==="ready"){const u0=ADM.U.find(x=>x.uid===uid),r0=readiness(u0.attempts,ADM.MK[uid],u0.profile,{req,min});if(r0.status!=="ready"&&!(await askConfirm(`This person meets ${r0.met} of ${r0.C.length} readiness criteria. Recommend the real IELTS anyway?`,"Recommend")))return}
 const ready={status,note,ts:Date.now()};if(req)ready.req=+req;if(min)ready.min=+min;
 try{await P.db.doc("marks/"+uid).set({uid,items:ADM.MK[uid]||{},ready});ADM.RD[uid]=ready;const u=ADM.U.find(x=>x.uid===uid);u.rd=readiness(u.attempts,ADM.MK[uid],u.profile,ready);toast(status==="ready"?"Saved. They will be told to book the real IELTS.":"Decision saved");vStaff(uid)}catch(e){toast("Could not save the decision. Please try again.")}
}
function vStaff(uid){
 const u=ADM.U&&ADM.U.find(x=>x.uid===uid);if(!u){ADM.sel=null;return vAdmin()}
 const mk=ADM.MK[uid]||{},p=u.profile,K=[["r","Reading"],["l","Listening"],["w","Writing"],["s","Speaking"]],ta=typeAcc(u.attempts);
 M.innerHTML=`<button class="btn alt sm" data-act="admBack">← All staff</button>
 <div class="card" style="margin:14px 0"><div class="row" style="gap:16px"><img src="${esc(u.avatar)}" alt="" style="width:56px;height:56px;border-radius:50%" onerror="this.remove()"><div><h1 style="margin:0;font-size:30px">${esc(u.name||"Staff member")}</h1><div class="mu">${esc(u.email||"")}${p.dept?" · "+esc(p.dept):""}${p.job?" · "+esc(p.job):""}</div></div><span class="sp"></span>
 <div class="kpi"><b>${fb(u.st.all)}</b><span>Overall estimate${p.target?` · target ${fb(+p.target)}`:""}</span></div></div>
 <p class="mu" style="margin:10px 0 0">Joined ${fmtD(u.created)} · last active ${fmtDT(u.last)}${p.examDate?` · exam date ${esc(p.examDate)}`:""} · ${Object.values(u.lessons).filter(Boolean).length} lessons completed</p></div>
 ${staffReadyHTML(u)}
 <div class="grid g4" style="margin-bottom:16px">${K.map(([k,n])=>`<div class="card"><div class="row"><b>${n}</b><span class="sp"></span><span class="tag">${u.st[k].n} done</span></div><div class="kpi"><b>${fb(u.st[k].cur)}</b><span>Current · best ${fb(u.st[k].best)}</span></div>${bandRows(u.st[k].bands)}</div>`).join("")}</div>
 ${progressCardHTML(u,mk)}
 ${ta.length?`<div class="card" style="margin-bottom:16px"><h3>Accuracy by question type</h3><div class="grid g2">${ta.map(([k,pc,n])=>`<div><div class="row"><span>${esc(TL[k]||k)}</span><span class="sp"></span><small>${pc}% · ${n}</small></div><div class="meter"><i style="width:${pc}%;background:${pc<60?"var(--bad)":"var(--ok)"}"></i></div></div>`).join("")}</div></div>`:""}
 <div class="card" style="margin-bottom:16px"><h3>Skills course</h3><div class="grid g4">${["r","l","w","s"].map(k=>{const L=LESSONS.filter(l=>l.skill===k),d=L.filter(l=>u.lessons[l.id]).length;return `<div><div class="row"><b>${({r:"Reading",l:"Listening",w:"Writing",s:"Speaking"})[k]}</b><span class="sp"></span><small>${d}/${L.length}</small></div><div class="meter"><i style="width:${d/L.length*100}%"></i></div></div>`}).join("")}</div>
 ${Object.keys(u.quiz).length?`<details style="margin-top:10px"><summary><b>Lesson quiz results (${Object.keys(u.quiz).length})</b></summary><div class="chips" style="margin-top:8px">${Object.entries(u.quiz).map(([id,q])=>{const l=LESSONS.find(x=>x.id===id);return l?`<span class="tag ${q.score>=q.total-1?"ok":"red"}">${esc(l.title)}: ${q.score}/${q.total}</span>`:""}).join("")}</div></details>`:`<p class="mu" style="margin-bottom:0">No lesson quizzes taken yet.</p>`}</div>
 <div id="subPanel"></div>
 <h2>All attempts</h2><div class="card">${historyTable(u.attempts,mk,uid)}</div>`;
 scrollTo(0,0);
}
async function loadSub(uid,a){if(!P.db){try{return JSON.parse(localStorage.getItem("ielts_dev_sub_"+(a.sub||a.id))||"null")}catch(e){return null}}try{const d=await P.db.doc(`results/${uid}/subs/${a.sub||a.id}`).get();return d.exists?d.data():null}catch(e){return null}}
function subGrade(s,a){if(s.grade)return s.grade;return s.kind==="w"?{by:"auto",band:s.auto??a.band}:{by:"self",self:s.self||null,band:a.band}}
function subReport(s,a,mark){
 if(!s)return `<div class="card"><p class="mu">The full answers were not found.</p></div>`;
 if(s.kind==="w"){const wt=WRITING.find(w=>w.title===s.test);
  return `${wt?`<details class="card" style="margin-bottom:12px"><summary><b>Show the questions</b></summary><p>${wt.t1.prompt}</p>${chartAny(wt.t1.chart)}<p>${wt.t2}</p></details>`:""}${reportW(subGrade(s,a),mark,wt)}
  <div class="grid g2" style="margin-top:12px"><div class="card"><h3>Task 1 answer · ${wc(s.t1||"")} words</h3><div class="passage" style="white-space:pre-wrap;font-size:16px">${esc(s.t1||"(blank)")}</div></div><div class="card"><h3>Task 2 answer · ${wc(s.t2||"")} words</h3><div class="passage" style="white-space:pre-wrap;font-size:16px">${esc(s.t2||"(blank)")}</div></div></div>`}
 return reportS(subGrade(s,a),mark,s.answers);
}
function markForm(uid,a,s,m){
 const g=s?subGrade(s,a):null,mc=(m&&m.crit)||{},gc=k=>g&&g.by==="ai"?(k==="s"?g.crit:g[k]&&g[k].crit):null;
 const pre=(k,c)=>{const v=k==="s"?mc[c]:(mc[k]||{})[c];if(v!=null)return +v;const x=gc(k);return x&&x[c]?x[c].band:(k==="s"&&g&&g.self?g.self[SPC.indexOf(c)]:null)};
 const sel=(k,c)=>{const v=pre(k,c);return `<label class="f">${RUBRIC[c].short}${c==="ta"?" (TA)":c==="tr"?" (TR)":""}<select data-mk="${k}" data-c="${c}"><option value="">–</option>${[9,8,7,6,5,4,3,2,1,0].map(b=>`<option value="${b}" ${v===b?"selected":""}>${b}</option>`).join("")}</select></label>`};
 const W=a.kind==="w";
 return `<div class="card" style="margin-top:14px;border-color:var(--ac)"><div class="row"><h3 style="margin:0">Teacher marking</h3><span class="sp"></span><button class="btn alt sm" data-act="rubric" data-k="${W?"w":"s"}">Marking criteria</button></div>
 <p class="mu">Give a whole band for each criterion. ${W?"The Writing band is (Task 1 + 2 × Task 2) ÷ 3, rounded down to the nearest half band.":"The Speaking band is the average of the four criteria, rounded down to the nearest half band. Pronunciation must come from you: listen to the staff member live or in a call."} Bands are pre-filled from the AI examiner where available.</p>
 ${W?`<b>Task 1</b><div class="grid g4">${W1C.map(c=>sel("t1",c)).join("")}</div><b>Task 2</b><div class="grid g4">${W2C.map(c=>sel("t2",c)).join("")}</div>`:`<div class="grid g4">${SPC.map(c=>sel("s",c)).join("")}</div>`}
 <div class="row" style="margin:4px 0 10px"><span>Calculated band:</span><b id="mkCalc" style="font-size:24px;color:var(--ac)">–</b></div>
 <label class="f">Comments for the staff member<textarea id="mkCom" rows="5" class="inp">${esc((m&&m.comment)||"")}</textarea></label>
 <div class="row"><button class="btn" data-act="saveMark" data-u="${esc(uid)}" data-id="${esc(a.id)}" id="mkSave">${m&&m.band!=null?"Update mark":"Save mark"}</button><small class="mu" id="mkMsg">The staff member sees your band, criterion bands and comments.</small></div></div>`;
}
function calcMark(){
 const sels=[...document.querySelectorAll("[data-mk]")];if(!sels.length)return null;
 const crit={};let missing=0;sels.forEach(s=>{const k=s.dataset.mk,c=s.dataset.c,v=s.value===""?null:+s.value;if(v==null)missing++;if(k==="s")crit[c]=v;else(crit[k]=crit[k]||{})[c]=v});
 let band=null;if(!missing){band=crit.t1?floorHalf((W1C.reduce((p,c)=>p+crit.t1[c],0)/4+2*W2C.reduce((p,c)=>p+crit.t2[c],0)/4)/3):floorHalf(SPC.reduce((p,c)=>p+crit[c],0)/4)}
 const el=$("mkCalc");if(el)el.textContent=band==null?"choose every criterion":fb(band);const b=$("mkSave");if(b)b.disabled=band==null;
 return {band,crit};
}
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.mk!==undefined)calcMark()});
async function openSub(uid,id){
 const u=ADM.U.find(x=>x.uid===uid),a=u&&u.attempts.find(x=>x.id===id),box=$("subPanel");if(!a||!box)return;
 box.innerHTML=`<div class="card" style="margin-bottom:16px">Loading answers…</div>`;box.scrollIntoView({behavior:"smooth"});
 const s=await loadSub(uid,a),m=(ADM.MK[uid]||{})[id];
 box.innerHTML=`<div style="margin-bottom:20px"><div class="row" style="margin-bottom:10px"><h2 style="margin:0">${esc(u.name||"Staff member")} · ${esc(a.test)}</h2><span class="sp"></span><small class="mu">${fmtDT(a.ts)}</small><button class="btn alt sm" data-act="closeSub">Close</button></div>${subReport(s,a,m)}${markForm(uid,a,s,m)}</div>`;
 calcMark();
}
async function saveMark(uid,id){
 const r=calcMark();if(!r||r.band==null){toast("Choose a band for every criterion.");return}
 const items={...(ADM.MK[uid]||{})};items[id]={band:r.band,crit:r.crit,comment:$("mkCom").value.trim(),ts:Date.now()};
 try{await P.db.doc("marks/"+uid).set(ADM.RD[uid]?{uid,items,ready:ADM.RD[uid]}:{uid,items});ADM.MK[uid]=items;const u=ADM.U.find(x=>x.uid===uid);u.st=stats(u.attempts,items);u.rd=readiness(u.attempts,items,u.profile,ADM.RD[uid]);u.pending=u.attempts.filter(a=>a.sub&&!items[a.id]);toast("Mark saved: band "+fb(r.band));vStaff(uid)}catch(e){toast("Could not save the mark")}
}
async function myReport(id){
 const a=(S.attempts||[]).find(x=>x.id===id),box=$("repPanel");if(!a||!box)return;
 box.innerHTML=`<div class="card">Loading your report…</div>`;box.scrollIntoView({behavior:"smooth"});
 const s=await loadSub(ME.id,a);
 box.innerHTML=`<div style="margin:16px 0"><div class="row" style="margin-bottom:10px"><h2 style="margin:0">${esc(a.test)}</h2><span class="sp"></span><small class="mu">${fmtDT(a.ts)}</small><button class="btn alt sm" data-act="closeRep">Close</button></div>${subReport(s,a,MYMARKS[a.id])}</div>`;
}
const csvCell=v=>{const s=String(v??"");return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s};
/* ---------- PROGRESS RECORDS (admins only): every user's progress documented and measured ---------- */
const REC={dept:"",days:90,sort:"change",dir:-1,q:""};
function startBand(u,mk){const f=SK4.map(([k])=>{const b=(u.attempts||[]).filter(a=>a.kind===k).map(a=>effBand(a,mk)).filter(x=>x!=null);return b.length?b[0]:null});return f.every(x=>x==null)?null:overall(f)}
function recOf(u){
 const mk=ADM.MK[u.uid]||{},now=Date.now(),W=REC.days?REC.days*864e5:Infinity,inP=t=>now-t<W;
 const start=startBand(u,mk),cur=u.st.all,tg=+u.profile.target||null,ch=start!=null&&cur!=null?Math.round((cur-start)*2)/2:null;
 const tests=u.attempts.filter(a=>isTest(a)&&inP(a.ts)),mocks=u.attempts.filter(a=>a.kind==="m"&&inP(a.ts)).length;
 const study=REC.days?studyMin(u.time,REC.days):studyMin(u.time,0),lastAct=Math.max(u.last||0,...u.attempts.map(a=>a.ts||0));
 const toT=tg&&cur!=null&&start!=null?(tg<=start?(cur>=tg?100:0):Math.max(0,Math.min(100,Math.round((cur-start)/(tg-start)*100)))):null;
 const trend=u.attempts.filter(a=>isTest(a)).map(a=>({ts:a.ts,b:effBand(a,mk)})).filter(x=>x.b!=null);
 const flag=!u.attempts.some(a=>isTest(a))?["No results yet","tag"]:now-lastAct>14*864e5?["Inactive 14+ days","tag red"]:ch==null?["Starting","tag"]:ch>=.5?["Improving","tag ok"]:ch<=-.5?["Declining","tag red"]:["Steady","tag warn"];
 return {u,start,cur,tg,ch,gap:tg&&cur!=null?Math.round((tg-cur)*2)/2:null,toT,tests:tests.length,mocks,study,lastAct,trend,flag,lessons:Object.values(u.lessons||{}).filter(Boolean).length};
}
function spark(T){if(T.length<2)return `<span class="mu">–</span>`;const W=110,H=28,lo=Math.min(3,...T.map(t=>t.b)),X=i=>2+i/(T.length-1)*(W-4),Y=b=>H-3-(b-lo)/(9-lo)*(H-6);
 return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="${T.map((t,i)=>`${i?"L":"M"}${X(i).toFixed(1)},${Y(t.b).toFixed(1)}`).join(" ")}" fill="none" stroke="var(--ac)" stroke-width="1.8"/><circle cx="${X(T.length-1)}" cy="${Y(T[T.length-1].b)}" r="2.6" fill="var(--ac)"/></svg>`}
const avg=a=>{a=a.filter(x=>x!=null&&!isNaN(x));return a.length?a.reduce((s,x)=>s+x,0)/a.length:null};
const f1=x=>x==null?"–":x.toFixed(1);
function cohortChart(U){
 const mo=[];const d=new Date();d.setDate(1);for(let i=5;i>=0;i--){const m=new Date(d.getFullYear(),d.getMonth()-i,1);mo.push(m)}
 const key=t=>{const x=new Date(t);return x.getFullYear()*12+x.getMonth()},keys=mo.map(m=>m.getFullYear()*12+m.getMonth());
 const ser=SK4.map(([k,n])=>({k,n,v:keys.map(K=>avg(U.flatMap(u=>u.attempts.filter(a=>a.kind===k&&key(a.ts)===K).map(a=>effBand(a,ADM.MK[u.uid]||{}))))) }));
 if(ser.every(s=>s.v.every(x=>x==null)))return `<p class="mu">The chart fills in as staff complete tests.</p>`;
 const W=720,H=230,L=34,R=14,T=14,B=30,lo=Math.min(3,Math.floor(Math.min(...ser.flatMap(s=>s.v.filter(x=>x!=null))))),X=i=>L+i/(keys.length-1)*(W-L-R),Y=b=>T+(9-b)/(9-lo)*(H-T-B);
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Average band by month for each skill" style="height:auto">${Array.from({length:10-lo},(_,i)=>lo+i).map(b=>`<line x1="${L}" x2="${W-R}" y1="${Y(b)}" y2="${Y(b)}" stroke="var(--bd)"/><text x="${L-8}" y="${Y(b)+4}" font-size="11" text-anchor="end" fill="var(--mu)">${b}</text>`).join("")}
 ${mo.map((m,i)=>`<text x="${X(i)}" y="${H-8}" font-size="11" text-anchor="middle" fill="var(--mu)">${m.toLocaleString(undefined,{month:"short"})}</text>`).join("")}
 ${ser.map(s=>{const pts=s.v.map((v,i)=>v==null?null:[X(i),Y(v),v]).filter(Boolean);return pts.length?`<path d="${pts.map((p,i)=>`${i?"L":"M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")}" fill="none" stroke="var(--s${s.k})" stroke-width="2.5"/>${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="var(--s${s.k})"><title>${s.n} ${p[2].toFixed(1)}</title></circle>`).join("")}`:""}).join("")}</svg>
 <div class="sleg">${SK4.map(([k,n])=>`<span><i style="background:var(--s${k})"></i>${n}</span>`).join("")}</div>`;
}
async function vRecords(force){
 if(!P.db){M.innerHTML=`<div class="empty">The database is not available in this view.</div>`;return}
 if(!ADM.U||force===true){M.innerHTML=`<div class="empty">Loading progress records…</div>`;try{await loadAdmin()}catch(e){ADM.loading=false;M.innerHTML=`<div class="empty"><p><b>The records could not be loaded just now.</b> No data has been lost.</p><button class="btn sm" data-act="recRefresh">Try again</button></div>`;return}if(curView()!=="records")return}
 const all=ADM.U.map(recOf),R=all.filter(r=>(!REC.dept||deptOf(r.u.profile.dept)===REC.dept)&&(!REC.q||(r.u.name+" "+r.u.email).toLowerCase().includes(REC.q.toLowerCase())));
 const val={name:r=>r.u.name.toLowerCase(),dept:r=>r.u.profile.dept||"",start:r=>r.start??-1,cur:r=>r.cur??-1,ch:r=>r.ch??-9,change:r=>r.ch??-9,gap:r=>r.gap??99,toT:r=>r.toT??-1,tests:r=>r.tests,study:r=>r.study,last:r=>r.lastAct,ready:r=>r.u.rd.met}[REC.sort]||(r=>r.ch??-9);
 R.sort((a,b)=>{const x=val(a),y=val(b);return (x>y?1:x<y?-1:0)*REC.dir});
 const per=REC.days?`last ${REC.days} days`:"all time",act=R.filter(r=>r.tests>0||r.study>0).length;
 const k=[["Staff in this view",R.length],["Average current band",f1(avg(R.map(r=>r.cur)))],["Average change since first test",(x=>x==null?"–":(x>0?"+":"")+x.toFixed(1))(avg(R.map(r=>r.ch)))],[`Study time (${per})`,hm(R.reduce((a,r)=>a+r.study,0))],[`Tests completed (${per})`,R.reduce((a,r)=>a+r.tests,0)],["Ready or recommended",R.filter(r=>["rec","review"].includes(rdKey(r.u))).length]];
 const depts=DEPTS.map(d=>{const D=all.filter(r=>deptOf(r.u.profile.dept)===d);return [d,D]}).concat([["Not given",all.filter(r=>!deptOf(r.u.profile.dept))]]).filter(([,D])=>D.length);
 const th=(key,label,cls="")=>`<th class="${cls}"><button class="srt ${REC.sort===key?"on":""}" data-act="recSort" data-k="${key}">${label}${REC.sort===key?(REC.dir<0?" ↓":" ↑"):""}</button></th>`;
 M.innerHTML=`${ph("Progress records","Every user's progress, documented and measured: starting band, current band, change, distance to target, activity and readiness. Visible to administrators only.",`<div class="row"><button class="btn alt sm" data-act="recRefresh">Refresh</button><button class="btn sm" data-act="recExport">Export progress register (CSV)</button></div>`)}
 <div class="card recbar"><label class="f">Department<select id="recD"><option value="">All departments</option>${DEPTS.map(d=>`<option ${REC.dept===d?"selected":""}>${d}</option>`).join("")}</select></label>
  <label class="f">Period<select id="recP">${[[30,"Last 30 days"],[90,"Last 90 days"],[180,"Last 6 months"],[0,"All time"]].map(([v,l])=>`<option value="${v}" ${REC.days===v?"selected":""}>${l}</option>`).join("")}</select></label>
  <label class="f">Search<input id="recQ" value="${esc(REC.q)}" placeholder="Name or email"></label></div>
 <div class="grid g3 reckpi">${k.map(([l,v])=>`<div class="card kpi"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
 <div class="card" style="margin-bottom:16px"><div class="row"><h3 style="margin:0">Progress register</h3><span class="sp"></span><small class="mu">Activity columns cover the ${per}. Click a column to sort, or a name to open the full record.</small></div>
 ${R.length?`<div class="scroll"><table class="rectab"><thead><tr>${th("name","Name")}${th("start","Start","n")}${th("cur","Now","n")}${th("change","Change","n")}${th("toT","Towards target")}<th>Trend</th>${th("tests","Tests","n")}${th("study","Study","n")}${th("ready","Readiness")}${th("last","Last active")}</tr></thead>
 <tbody>${R.map(r=>`<tr class="click" data-act="recOpen" data-u="${esc(r.u.uid)}"><td><b>${esc(r.u.name||"Staff member")}</b><br><small class="mu">${esc(r.u.profile.dept||"No department")}</small></td><td class="n">${fb(r.start)}</td><td class="n"><b>${fb(r.cur)}</b></td>
  <td class="n">${r.ch==null?"–":`<span class="${r.ch>0?"ok":r.ch<0?"bad":"mu"}">${r.ch>0?"+":""}${r.ch.toFixed(1)}</span>`}</td>
  <td style="min-width:130px">${!r.tg?`<small class="mu">No target</small>`:r.toT==null?`<small class="mu">Target ${fb(r.tg)}</small>`:`<div class="meter"><i style="width:${r.toT}%"></i></div><small class="mu">Target ${fb(r.tg)} · ${r.gap<=0?`<span class="ok">reached</span>`:`${fb(r.gap)} to go`}</small>`}</td><td>${spark(r.trend)}</td><td class="n">${r.tests}${r.mocks?`<br><small class="mu">${r.mocks} mock</small>`:""}</td><td class="n">${hm(r.study)}</td>
  <td>${rdTag(r.u.rd)}<br><small class="mu">${r.u.rd.met}/${r.u.rd.C.length} criteria</small></td><td>${r.lastAct?fmtD(r.lastAct):"–"}<br><span class="${r.flag[1]}">${r.flag[0]}</span></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">No staff match these filters.</div>`}</div>
 <div class="grid g2" style="margin-bottom:16px"><div class="card"><h3>Average band by month, all staff</h3>${cohortChart(REC.dept?ADM.U.filter(u=>deptOf(u.profile.dept)===REC.dept):ADM.U)}</div>
  <div class="card"><h3>Average current band by skill</h3>${(()=>{const S2=SK4.map(([k,n])=>[n,avg(R.map(r=>r.u.st[k].cur)),k]),lo=S2.filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1])[0];return `<table><tbody>${S2.map(([n,v,k])=>`<tr><td><span class="sk-${k}">${IC[k]}</span> ${n}</td><td style="width:55%"><div class="meter"><i style="width:${v==null?0:v/9*100}%;background:var(--s${k})"></i></div></td><td class="n"><b>${f1(v)}</b></td></tr>`).join("")}</tbody></table>${lo?`<p class="mu" style="font-size:14px;margin:10px 0 0">Weakest skill in this group: <b>${lo[0]}</b>. Point staff to its course lessons and drills.</p>`:""}`})()}</div></div>
 <div class="card"><h3>By department</h3><div class="scroll"><table><thead><tr><th>Department</th><th class="n">Staff</th><th class="n">Active (${per})</th>${SK4.map(([,n])=>`<th class="n">${n}</th>`).join("")}<th class="n">Overall</th><th class="n">Average change</th><th class="n">Study time</th><th class="n">Ready</th></tr></thead>
 <tbody>${depts.map(([d,D])=>`<tr><td><b>${d}</b></td><td class="n">${D.length}</td><td class="n">${D.filter(r=>r.tests>0||r.study>0).length}</td>${SK4.map(([k])=>`<td class="n">${f1(avg(D.map(r=>r.u.st[k].cur)))}</td>`).join("")}<td class="n"><b>${f1(avg(D.map(r=>r.cur)))}</b></td><td class="n">${(x=>x==null?"–":(x>0?"+":"")+x.toFixed(1))(avg(D.map(r=>r.ch)))}</td><td class="n">${hm(D.reduce((a,r)=>a+r.study,0))}</td><td class="n">${D.filter(r=>["rec","review"].includes(rdKey(r.u))).length}</td></tr>`).join("")}</tbody></table></div></div>`;
 $("recD").onchange=e=>{REC.dept=e.target.value;vRecords()};$("recP").onchange=e=>{REC.days=+e.target.value;vRecords()};
 $("recQ").oninput=e=>{REC.q=e.target.value;clearTimeout(vRecords.t);vRecords.t=setTimeout(()=>{const p=e.target.selectionStart;vRecords();const q=$("recQ");q.focus();q.setSelectionRange(p,p)},250)};
}
async function exportRecords(){
 if(!ADM.U)return;const per=REC.days?`last ${REC.days} days`:"all time";
 const rows=[["Name","Email","Department","Target band","Starting band","Current band","Change","Gap to target","Progress to target %","Reading","Listening","Writing","Speaking",`Tests (${per})`,`Mock exams (${per})`,`Study minutes (${per})`,"Lessons completed","Readiness","Criteria met","Decision","Status","Last active"],
  ...ADM.U.map(recOf).filter(r=>!REC.dept||deptOf(r.u.profile.dept)===REC.dept).map(r=>[r.u.name,r.u.email,r.u.profile.dept||"",r.tg??"",r.start??"",r.cur??"",r.ch??"",r.gap??"",r.toT??"",...SK4.map(([k])=>r.u.st[k].cur??""),r.tests,r.mocks,r.study,r.lessons,RST[r.u.rd.status][0],`${r.u.rd.met}/${r.u.rd.C.length}`,r.u.rd.dec&&r.u.rd.dec.status==="ready"?"Recommended for the real IELTS":r.u.rd.dec&&r.u.rd.dec.status==="notyet"?"Not yet":"",r.flag[0],r.lastAct?new Date(r.lastAct).toISOString().slice(0,10):""])];
 const csv="\ufeff"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n"),fn=`RPI IELTS progress register ${new Date().toISOString().slice(0,10)}.csv`;
 if(P.dl){try{await P.dl.save({filename:fn,data:csv});toast("File saved");return}catch(e){if(e&&e.code==="declined")return}}
 try{await navigator.clipboard.writeText(csv);toast("Downloads aren't available here, so the register was copied. Paste it into Excel.")}catch(e){toast("Export isn't available in this view.")}
}
async function exportCSV(all){
 if(!ADM.U)return;let rows;
 if(!all)rows=[["Name","Email","Department","Job title","Target","Reading","Listening","Writing","Speaking","Overall","Readiness","Criteria met","Required band","Decision","Decision note","Tests","Mock exams","Awaiting marking","Lessons completed","Lesson quizzes passed","First signed in","Visits","Study minutes (7 days)","Study minutes (30 days)","Study minutes (total)","Tests left unfinished","Last active"],...admRows().map(u=>[u.name,u.email,u.profile.dept,u.profile.job,u.profile.target,...["r","l","w","s"].map(k=>u.st[k].cur??""),u.st.all??"",RST[u.rd.status][0],`${u.rd.met}/${u.rd.C.length}`,u.rd.tg,u.rd.dec&&u.rd.dec.status==="ready"?"Recommended for the real IELTS":u.rd.dec&&u.rd.dec.status==="notyet"?"Not yet":"",u.rd.dec&&u.rd.dec.note||"",u.attempts.filter(a=>isTest(a)).length,u.attempts.filter(a=>a.kind==="m").length,u.pending.length,Object.values(u.lessons).filter(Boolean).length,Object.values(u.quiz).filter(q=>q.score>=q.total-1).length,u.firstSeen?new Date(u.firstSeen).toISOString().slice(0,10):"",u.visits||"",studyMin(u.time,7),studyMin(u.time,30),studyMin(u.time,0),(u.log||[]).filter(l=>l.e==="quit").length,u.last?new Date(u.last).toISOString().slice(0,10):""])];
 else rows=[["Name","Email","Department","Date","Skill","Test","Raw score","Total","Band (effective)","Automatic","AI","Teacher mark","Teacher comment","Minutes","Mock"],...ADM.U.flatMap(u=>u.attempts.map(a=>{const m=(ADM.MK[u.uid]||{})[a.id]||{};return [u.name,u.email,u.profile.dept,new Date(a.ts).toISOString().slice(0,16).replace("T"," "),KIND[a.kind],a.test,a.raw??"",a.total??"",effBand(a,ADM.MK[u.uid]||{})??"",a.auto??"",a.ai??"",m.band??"",m.comment??"",a.mins??"",a.mock?"yes":""]}))];
 const csv="﻿"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n"),fn=`RPI IELTS ${all?"attempts":"staff summary"} ${new Date().toISOString().slice(0,10)}.csv`;
 if(P.dl){try{await P.dl.save({filename:fn,data:csv});toast("File saved");return}catch(e){if(e&&e.code==="declined")return}}
 try{await navigator.clipboard.writeText(csv);toast("Downloads aren't available here, so the CSV was copied. Paste it into Excel.")}catch(e){toast("Export isn't available in this view.")}
}

/* ---------- clicks ---------- */
document.addEventListener("click",async e=>{
 const fl=e.target.closest("[data-flag]");if(fl&&EX&&!EX.done&&EX.Q){const n=fl.dataset.flag;fl.classList.toggle("flag");EX.flags.has(n)?EX.flags.delete(n):EX.flags.add(n);const b=document.querySelector(`#pal [data-j="${n}"]`);if(b)b.classList.toggle("flag",EX.flags.has(n));return}
 const pj=e.target.closest("#pal [data-j]");if(pj&&EX&&EX.Q){const j=pj.dataset.j;const el=document.querySelector(`[data-n="${j}"]`)||$("q"+j)||[...document.querySelectorAll(".q")].find(q=>q.id&&+q.id.slice(1)<=+j&&q.querySelector(`[data-n="${+q.id.slice(1)}"]`));if(el){showP(el.closest(".pp").dataset.p);el.scrollIntoView({behavior:"smooth",block:"center"})}return}
 const dn=e.target.closest("[data-done]");if(dn&&S){S.lessons={...(S.lessons||{}),[dn.dataset.done]:dn.checked};if(dn.checked){const l=LESSONS.find(x=>x.id===dn.dataset.done);logAct("done",l?l.title:"Lesson")}saveS();setTimeout(vCourse,50);return}
 const b=e.target.closest("[data-act]");if(!b)return;const d=b.dataset;
 switch(d.act){
  case "goto":leaveActivity();go(d.v);break;
  case "ptab":PTAB=d.k;vPractice();break;
  case "ptabEx":showP(d.p);break;
  case "startR":{const t=byId(d.id);if(t){MOCK=null;startExam(t);if(d.p)showP(+d.p)}break}
  case "ctab":CTAB=d.k;CSEL=null;vCourse();scrollTo(0,0);break;
  case "lesson":CSEL=d.id;{const l=LESSONS.find(x=>x.id===d.id);if(l)logAct("lesson",l.title)}vCourse();{const a=document.querySelector(".lesson");if(a&&innerWidth<860)a.scrollIntoView({behavior:"smooth"});else scrollTo({top:0,behavior:"smooth"})}break;
  case "quiz":{const id=d.l,Q=QUIZ[id];QS[id]=QS[id]||{};if(QS[id][d.q]!==undefined)break;QS[id][+d.q]=+d.o;
   if(Object.keys(QS[id]).length===Q.length&&S){const sc=Q.filter((q,i)=>QS[id][i]===q.a).length;S.quiz={...(S.quiz||{}),[id]:{score:sc,total:Q.length,ts:Date.now()}};{const l=LESSONS.find(x=>x.id===id);logAct("quiz",`${l?l.title:"Lesson"} quiz: ${sc}/${Q.length}`)}if(sc>=Q.length-1)S.lessons={...(S.lessons||{}),[id]:true};saveS()}
   const y=scrollY;vCourse();scrollTo(0,y);break}
  case "quizReset":{QS[d.l]={};const y=scrollY;vCourse();scrollTo(0,y);break}
  case "lsay":{const l=LESSONS.find(x=>x.id===d.id);if(l)sayText(strip(l.example)+(l.lang?". Useful language: "+l.lang.map(strip).join(". "):""));break}
  case "openLesson":{const l=LESSONS.find(x=>x.id===d.id);if(l){logAct("lesson",l.title);CTAB=l.skill;CSEL=l.id;go("course")}break}
  case "startW":MOCK=null;startWriting(+d.i);break;
  case "startWD":MOCK=null;startWDrill(+d.i);break;
  case "backDrills":leaveActivity();PTAB="d";go("practice");break;
  case "startS":MOCK=null;startSpeaking(+d.i);break;
  case "startMock":if(await askConfirm("Start the full mock exam? It runs Listening, Reading and Writing back to back (about 2 hours 40 minutes).","Start"))startMock(+$("mockPick").value);break;
  case "mockNext":EX=null;nextMock();break;
  case "mockSpeak":startSpeaking(MOCK.set.s);break;
  case "mockSummary":mockSummary();break;
  case "mockEnd":leaveActivity();go("progress");break;
  case "exSubmit":if(await askConfirm("Submit your answers now? You can't change them afterwards.","Submit"))submitExam();break;
  case "exQuit":if(EX&&EX.done||await askConfirm("Leave this test? Your answers will not be saved.","Leave","Stay")){if(EX&&!EX.done){const tot=EX.Q?EX.Q.reduce((a,q)=>a+q.c,0):0,ans=EX.ans?Object.values(EX.ans).filter(v=>v!==""&&v!=null).length:0;logAct("quit",(EX.t&&EX.t.title||"Test")+` (left after ${Math.max(1,Math.round((Date.now()-(EX.start||Date.now()))/60000))} min${tot?`, ${ans} of ${tot} questions answered`:""})`)}leaveActivity();render()}break;
  case "jump":{const el=$(d.to);if(el)scrollTo({top:el.getBoundingClientRect().top+scrollY-120,behavior:"smooth"});break}
  case "playAll":{if(!EX||!EX.L)break;EX.cont=true;showP(0);playSection(0);break}
  case "reviewTop":$("qs").scrollIntoView({behavior:"smooth"});break;
  case "play":playSection(+d.pi);break;
  case "pause":pauseAudio();break;
  case "hear":speakQ(d.q);break;
  case "dict":if(!P.dict){const h=$(d.t+"h");if(h){h.textContent=dictReason();h.style.color="var(--bad)"}toast(P.dictReady?"Voice recording isn't available here. See the note under the question.":"Voice recording is still starting. Try again in a few seconds.");break}if(dictOn&&DT===d.t){P.dict.stop().catch(()=>{})}else if(dictOn){P.dict.stop().catch(()=>{});toast("Stopped the other answer. Click again to answer this one.")}else{DT=d.t;if(d.t.startsWith("sh_")){$(d.t).value="";$(d.t+"r").innerHTML=""}P.dict.start().catch(er=>{if(er&&er.message&&window.RPI_BACKEND){toast(er.message)}else if(er&&er.code==="not_granted"){toast("Microphone access was blocked. Click the microphone icon in the address bar, choose Allow, then click Record answer again.")}else toast("Voice input isn't available right now. You can type your answers.")})}break;
  case "saveWelcome":{if(!S)break;const n=$("wlName").value.trim(),dp=$("wlDept").value.trim(),tg=$("wlTarget").value;
   if(n.length<2||!dp||!tg){$("wlErr").textContent=n.length<2?"Please write your full name.":!dp?"Please choose your department.":"Please choose the band you want to get.";break}
   S.profile={...(S.profile||{}),fullName:n,dept:dp,target:tg,pts:Date.now()};
   if(!canSave()){try{localStorage.setItem(LP_KEY,JSON.stringify(S.profile))}catch(e){}if(devMode())devSave();const w=$("welcome");w&&w.remove();toast("Welcome, "+firstName(n)+".");drawWho();render();break}
   b.disabled=true;const ok=await saveS();b.disabled=false;
   if(ok){const w=$("welcome");w&&w.remove();logAct("profile",`${dp} · target ${tg}`);toast("Welcome, "+firstName(n)+". Your details are saved.");drawWho();render()}else $("wlErr").textContent="Your details couldn't be saved. Please try again.";break}
  case "saveProfile":{if(!S)break;const pf={...(S.profile||{}),pts:Date.now(),fullName:($("pfName").value.trim()||(S.profile&&S.profile.fullName)||""),dept:$("pfDept").value.trim(),job:$("pfJob").value.trim(),target:$("pfTarget").value,examDate:$("pfDate").value};S.profile=pf;const ok=await saveS();if(ok)toast("Profile saved");render();break}
  case "editProfile":$("pfEdit").innerHTML=onboardHTML(S&&S.profile);break;
  case "book":readBook(d.url,d.name);break;
  case "saveLesson":saveLesson();break;
  case "delLesson":if(await askConfirm("Delete this lesson for everyone?","Delete")){try{const s=await P.db.doc("course/"+d.id).get(),x=s.exists?s.data():{};if(P.assets){if(x.videoId)await P.assets.delete(x.videoId).catch(()=>{});if(x.bookId)await P.assets.delete(x.bookId).catch(()=>{})}await P.db.doc("course/"+d.id).delete();vCourse()}catch(er){toast("Could not delete")}}break;
  case "admRefresh":ADM.sel=null;vAdmin(true);break;
  case "openStaff":ADM.sel=d.u;vStaff(d.u);break;
  case "admBack":ADM.sel=null;vAdmin();break;
  case "openSub":openSub(d.u,d.id);break;
  case "closeSub":$("subPanel").innerHTML="";break;
  case "rubric":showRubric(d.k);break;
  case "myReport":myReport(d.id);break;
  case "closeRep":$("repPanel").innerHTML="";break;
  case "saveMark":saveMark(d.u,d.id);break;
  case "exportStaff":exportCSV(false);break;
  case "rdFilter":ADM.rf=ADM.rf===b.dataset.k?"":b.dataset.k;vAdmin();break;
  case "saveReady":saveReady(b.dataset.u);break;
  case "exportAll":exportCSV(true);break;
  case "openDet":openDet(d.u,d.id);break;
  case "myDet":myDet(d.id);break;
  case "saveFb":saveFb(d.u,d.id);break;
  case "recSort":if(REC.sort===d.k)REC.dir*=-1;else{REC.sort=d.k;REC.dir=["name","dept","gap","last"].includes(d.k)?1:-1;if(d.k==="last")REC.dir=-1}vRecords();break;
  case "recRefresh":vRecords(true);break;
  case "recExport":exportRecords();break;
  case "recOpen":ADM.sel=d.u;location.hash="admin";break;
 }
});
addEventListener("beforeunload",e=>{if(EX&&!EX.done){e.preventDefault();e.returnValue=""}});

/* ---------- start-up ---------- */
/* installable desktop app: same page, same account, same records */
function appIcon(){const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");
 const r=48;g.fillStyle="#b5122b";g.beginPath();g.moveTo(r,0);g.arcTo(256,0,256,256,r);g.arcTo(256,256,0,256,r);g.arcTo(0,256,0,0,r);g.arcTo(0,0,256,0,r);g.closePath();g.fill();
 g.fillStyle="#fff";g.textAlign="center";g.textBaseline="middle";g.font="700 88px 'IBM Plex Sans',Arial,sans-serif";g.fillText("RPI",128,108);
 g.fillRect(56,158,144,6);g.font="600 40px 'IBM Plex Sans',Arial,sans-serif";g.fillText("IELTS",128,198);return c.toDataURL("image/png")}
async function setupDesktop(){
 let d=null;try{d=await use("desktop")}catch(e){}
 P.desk=d;const box=$("inst");if(!box)return;
 if(d&&d.app){try{await d.app.dock.setIcon(appIcon())}catch(e){}box.innerHTML="";return}
 const offer=async st=>{
  if(st==="opened"||st==="cancelled"){return}
  const open=st==="installed"&&d.install.open;
  if(open||st==="available"){box.innerHTML=`<button class="btn alt sm" id="instBtn" title="${open?"Open the RPI IELTS app on this computer":"Install the platform as an app on this computer"}">${open?"Open app":"Install as app"}</button>`;
   $("instBtn").onclick=()=>d.install[open?"open":"request"]().then(r=>{if(r==="installed")toast("Installing the RPI IELTS app. Your records stay the same in the app and on the website.");offer(r==="installed"?"installed":r)},()=>{})}
  else box.innerHTML="";
 };
 try{if(d&&d.install)offer(await d.install.state())}catch(e){}
}
function navIcons(){document.querySelectorAll("#nav a").forEach(a=>{if(!a.querySelector("svg")&&IC[a.dataset.v])a.insertAdjacentHTML("afterbegin",IC[a.dataset.v])})}
function drawWho(){navIcons();
 $("who").innerHTML=ME.id||ME.name?`<img src="${esc(ME.avatar)}" alt="" onerror="this.remove()"><span>${esc(dispName()||"Signed in")}${ME.isAdmin?` <span class="tag red">Admin</span>`:""}</span>`:dispName()?`<span>${esc(dispName())}</span>`:"";
 $("navAdmin").hidden=!ME.isAdmin;$("navRec").hidden=!ME.isAdmin;
}
async function init(){
 navIcons();render();
 P.user=await use("user");
 if(P.user){try{const me=await P.user.me();ME.id=me.id;ME.name=me.name||"";ME.email=me.email;ME.avatar=me.avatarUrl;ME.isAdmin=!!(me.isOwner||me.canEdit)}catch(e){ME.id=null}
  // owner and editors are admins: ask the dedicated checks too, which don't depend on the profile
  try{const [o,e]=await Promise.all([P.user.isOwner?P.user.isOwner():false,P.user.canEdit?P.user.canEdit():false]);if(o||e)ME.isAdmin=true}catch(e){}
  if(!ME.id)ME.isAdmin=false}
 P.db=ME.id?await use("db"):null;
 if(P.db){
  try{
   const d=await Promise.race([P.db.doc("results/"+ME.id).get(),new Promise((_,no)=>setTimeout(()=>no({code:"timeout"}),12000))]);
   const now=Date.now();
   S=d.exists?JSON.parse(JSON.stringify(d.data())):{uid:ME.id,profile:null,lessons:{},attempts:[],created:now,last:now};
   if(!Array.isArray(S.attempts))S.attempts=[];
   if(S.profile&&S.profile.dept&&deptOf(S.profile.dept))S.profile.dept=deptOf(S.profile.dept);
   S.seen=now;S.visits=(+S.visits||0)+1;S.log=[...(S.log||[]),{ts:now,e:"visit",x:"Signed in"}].slice(-300);if(!S.firstSeen)S.firstSeen=S.created||now;
   // register the sign-in so the person appears on the admin dashboard straight away
   if(!(d.metadata&&d.metadata.fromCache)){const reg=!d.exists?P.db.doc("results/"+ME.id).set(S):P.db.doc("results/"+ME.id).update({seen:now,visits:S.visits,firstSeen:S.firstSeen,log:S.log});
    reg.catch(e=>{const c=e&&e.code;if(["invalid_argument","permission_denied","not_granted"].includes(c)){saveBlocked=true;if(!(EX&&!EX.done))render()}})}
  }catch(e){S=null;toast("Your saved results couldn't be loaded. Practice works; saving is paused.")}
  try{const m=await P.db.doc("marks/"+ME.id).get();MYMARKS=m.exists?{...(m.data().items||{})}:{};MYREADY=m.exists&&m.data().ready||null;
   {let seenF=0;try{seenF=+localStorage.getItem("ielts_fb_seen_"+ME.id)||0}catch(e){}const nf=Object.values(MYMARKS).filter(m=>m&&m.ts>seenF).length;if(nf){setTimeout(()=>toast(`You have new feedback from your teacher on ${nf} ${nf===1?"result":"results"}. See My progress.`),1800);try{localStorage.setItem("ielts_fb_seen_"+ME.id,Date.now())}catch(e){}}}
   if(MYREADY&&MYREADY.status==="ready"){let seen=0;try{seen=+localStorage.getItem("ielts_rd_seen_"+ME.id)||0}catch(e){}if(MYREADY.ts>seen){setTimeout(()=>toast("Good news: the RPI IELTS team recommends you book your IELTS exam. See your Home page."),900);try{localStorage.setItem("ielts_rd_seen_"+ME.id,MYREADY.ts)}catch(e){}}}}catch(e){}
 }
 if(!S){const dv=!P.db&&devLoad();S=dv?{...dv,local:true,profile:dv.profile||localProfile()}:{attempts:[],lessons:{},profile:localProfile(),local:true}}
 ME.ready=true;drawWho();if(!(EX&&!EX.done))render();showWelcome();
 [P.tts,P.dict,P.sample,P.assets,P.dl]=await Promise.all(["tts","dictation","sample","assets","downloads"].map(use));
 P.dictReady=true;wireDict();setupDesktop();const sn=$("spNote");if(sn)sn.innerHTML=spNoteHTML();
 try{P.tts&&P.tts.onState(({state})=>{if(PLAY&&state==="idle"&&!PLAY.paused){}})}catch(e){}
 if(!(EX&&!EX.done)&&["practice","home"].includes(curView()))render();
}
init();
}
