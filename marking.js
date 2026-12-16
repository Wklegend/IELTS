function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function chartHTML(c){
 const max=Math.max(...c.series.flatMap(s=>s.values)),cols=["#c8102e","#1f6fb5","#2e9e5b","#f0a500"];
 return `<div class="chart"><b>${c.title}</b><div class="bars">${c.labels.map((l,i)=>`<div class="grp2"><div class="bb">${c.series.map((s,k)=>`<div class="bar" style="height:${s.values[i]/max*100}%;background:${cols[k]}"><span>${s.values[i]}</span></div>`).join("")}</div><div class="lb">${l}</div></div>`).join("")}</div><div class="leg">${c.series.map((s,k)=>`<span><i style="background:${cols[k]}"></i>${s.name}</span>`).join("")}</div><small>${c.unit}</small></div>`;
}
function tableHTML(c){
 return `<div class="chart"><b>${c.title}</b><div style="overflow-x:auto"><table><tr><th></th>${c.labels.map(l=>`<th>${l}</th>`).join("")}</tr>${c.series.map(s=>`<tr><td><b>${s.name}</b></td>${s.values.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</table></div><small>${c.unit}</small></div>`;
}
function lineHTML(c){
 const cols=["#c8102e","#1f6fb5","#2e9e5b","#f0a500"],W=560,Hh=250,L=46,B=34,T=14,R=16;
 const all=c.series.flatMap(s=>s.values),max=Math.ceil(Math.max(...all)/50)*50||50,n=c.labels.length;
 const x=i=>L+i*(W-L-R)/(n-1),y=v=>T+(Hh-T-B)*(1-v/max);
 let g="";for(let k=0;k<=5;k++){const v=max*k/5;g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--bd)"/><text x="${L-6}" y="${y(v)+4}" font-size="11" text-anchor="end" fill="currentColor">${Math.round(v)}</text>`}
 const lines=c.series.map((s,k)=>`<polyline fill="none" stroke="${cols[k]}" stroke-width="2.5" points="${s.values.map((v,i)=>x(i)+","+y(v)).join(" ")}"/>${s.values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${cols[k]}"/>`).join("")}`).join("");
 const xl=c.labels.map((l,i)=>`<text x="${x(i)}" y="${Hh-12}" font-size="12" text-anchor="middle" fill="currentColor">${l}</text>`).join("");
 return `<div class="chart"><b>${c.title}</b><svg viewBox="0 0 ${W} ${Hh}" style="width:100%;max-width:560px;color:var(--tx)">${g}${lines}${xl}</svg><div class="leg">${c.series.map((s,k)=>`<span><i style="background:${cols[k]}"></i>${s.name}</span>`).join("")}</div><small>${c.unit}</small></div>`;
}
function pieHTML(c){
 const cols=["#c8102e","#1f6fb5","#2e9e5b","#f0a500","#8e44ad"];
 const pies=c.series.map(s=>{const tot=s.values.reduce((a,b)=>a+b,0);let a0=-Math.PI/2,p="";
  s.values.forEach((v,i)=>{const a1=a0+v/tot*2*Math.PI,x0=100+90*Math.cos(a0),y0=100+90*Math.sin(a0),x1=100+90*Math.cos(a1),y1=100+90*Math.sin(a1),am=(a0+a1)/2;
   p+=`<path d="M100 100 L${x0} ${y0} A90 90 0 ${v/tot>0.5?1:0} 1 ${x1} ${y1} Z" fill="${cols[i]}" stroke="var(--card)" stroke-width="2"/><text x="${100+58*Math.cos(am)}" y="${100+58*Math.sin(am)+4}" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">${v}%</text>`;a0=a1});
  return `<div style="text-align:center"><b style="display:block">${s.name}</b><svg viewBox="0 0 200 200" style="width:200px">${p}</svg></div>`}).join("");
 return `<div class="chart"><b>${c.title}</b><div style="display:flex;gap:20px;flex-wrap:wrap;justify-content:center">${pies}</div><div class="leg" style="text-align:center">${c.labels.map((l,i)=>`<span><i style="background:${cols[i]}"></i>${l}</span>`).join("")}</div></div>`;
}
function processHTML(c){
 return `<div class="chart"><b>${c.title}</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">${c.steps.map((t,i)=>`<div style="flex:1 1 130px;border:2px solid var(--ac);border-radius:8px;padding:8px;font-size:13px"><b style="color:var(--ac)">${i+1}</b> ${t}</div>`).join("")}</div><small>Follow the numbers from 1 to ${c.steps.length}.</small></div>`;
}
function mapDraw(items,marks){
 const col={g:"#a9d8a0",b:"#e3c9a0",w:"#a8d2f0",r:"#d0d0d0",s:"#f0e3b2"};
 return `<svg viewBox="0 0 300 220" style="width:100%;max-width:340px;background:#f7f5ee;border:1px solid var(--bd);border-radius:6px">${(items||[]).map(i=>`<rect x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" fill="${col[i.k]||"#ddd"}" stroke="#777" stroke-width="0.8" rx="2"/>${i.t?`<text x="${i.x+i.w/2}" y="${i.y+i.h/2+3}" font-size="9" text-anchor="middle" fill="#222">${i.t}</text>`:""}`).join("")}${(marks||[]).map(m=>`<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" fill="#fff" stroke="#c8102e" stroke-width="1.5" rx="3"/><text x="${m.x+m.w/2}" y="${m.y+m.h/2+6}" font-size="18" font-weight="700" text-anchor="middle" fill="#c8102e">${m.l}</text>`).join("")}</svg>`;
}
function mapHTML(c){
 return `<div class="chart"><b>${c.title}</b><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px">${c.maps.map(m=>`<div style="flex:1 1 260px"><b>${m.name}</b><br>${mapDraw(m.items)}</div>`).join("")}</div><small>Green: natural areas · brown: buildings · blue: water · grey: roads and paths · yellow: sand.</small></div>`;
}
function mapSVG(m){return `<div class="chart"><b>${m.title}</b><br>${mapDraw(m.items,m.marks)}</div>`}
function chartAny(c){return c.type==="map"?mapHTML(c):c.type==="line"?lineHTML(c):c.type==="table"?tableHTML(c):c.type==="pie"?pieHTML(c):c.type==="process"?processHTML(c):chartHTML(c)}

const LINKS=["however","moreover","furthermore","in addition","additionally","therefore","as a result","consequently","for example","for instance","such as","on the other hand","in contrast","by contrast","whereas","while","although","even though","despite","in conclusion","to conclude","overall","firstly","secondly","finally","besides","nevertheless","thus","meanwhile","similarly","likewise","in summary","as well as"];
const CPLX=["which","who","whom","whose","although","though","because","since","if","unless","whereas","while","when","so that","not only","whether"];
const STOPW=new Set("the a an and or but of to in on at for with as by is are was were be been it this that these those from they their there which have has had not also can will would should more most than then them into over under between about".split(" "));
const ERRS=[[/\bpeoples\b/i,"“peoples” (use “people”)"],[/\binformations\b/i,"“informations” (uncountable: “information”)"],[/\badvices\b/i,"“advices” (uncountable: “advice”)"],[/\bequipments\b/i,"“equipments” (uncountable: “equipment”)"],[/\bresearchs\b/i,"“researchs” (use “research”)"],[/\bmore better\b/i,"“more better” (use “better”)"],[/\bdiscuss about\b/i,"“discuss about” (use “discuss”)"],[/\bdepend of\b/i,"“depend of” (use “depend on”)"],[/\bin the other hand\b/i,"“in the other hand” (use “on the other hand”)"],[/\bnowdays\b/i,"“nowdays” (use “nowadays”)"],[/\balot\b/i,"“alot” (two words: “a lot”)"],[/(^|[\s(])i(\s|')/,"lower-case “i” (use “I”)"],[/\b(\w{2,})\s+\1\b/i,"a repeated word (for example “the the”)"]];
const R5=x=>Math.max(3.5,Math.min(8,Math.round(x*2)/2));
function analyse(task,text,spec){
 const low=text.toLowerCase(),w=low.match(/[a-z’'-]+/g)||[],n=w.length;
 const sents=text.split(/[.!?]+(?:\s|$)/).map(x=>x.trim()).filter(Boolean),S=sents.length||1;
 const paras=text.split(/\n+/).map(x=>x.trim()).filter(Boolean).length;
 const cnt=l=>(low.match(new RegExp("\\b"+l+"\\b","g"))||[]).length;
 const link=LINKS.filter(l=>cnt(l)>0).length,linkTotal=LINKS.reduce((a,l)=>a+cnt(l),0),cx=CPLX.reduce((a,l)=>a+cnt(l),0);
 const ttr=n?new Set(w.map(x=>x.replace(/s$/,""))).size/n:0,longW=w.filter(x=>x.length>=8).length/(n||1);
 const fr={};w.forEach(x=>{if(!STOPW.has(x)&&x.length>3)fr[x]=(fr[x]||0)+1});
 const top=Object.entries(fr).sort((a,b)=>b[1]-a[1])[0];
 const errs=ERRS.filter(e=>e[0].test(text)).map(e=>e[1]);
 const lowerStart=sents.filter(x=>/^[a-z]/.test(x)).length;if(lowerStart)errs.push(lowerStart+" sentence(s) not starting with a capital letter");
 const notes=[];let ta=3.5;
 if(n>=spec.min){ta+=1}else if(n>=spec.min*0.8){ta+=0.5;notes.push("Length: "+n+" words. The minimum is "+spec.min+". Short answers lose marks.")}else notes.push("Length: only "+n+" words (minimum "+spec.min+"). This lowers Task "+(task===1?"Achievement":"Response")+" a lot.");
 if(n>=spec.min*1.15)ta+=0.5;
 if(task===1){
  const nums=(text.match(/\d+(?:\.\d+)?/g)||[]),ex=new Set(spec.nums.map(String));
  const hit=new Set(nums.filter(v=>ex.has(v))),f=spec.steps?spec.steps.filter(k=>low.includes(k)).length/spec.steps.length:(spec.nums.length?hit.size/new Set(spec.nums).size:0);
  const wrong=spec.steps?[]:[...new Set(nums.filter(v=>!ex.has(v)&&+v>=10))];
  const ov=/\b(overall|in general|generally|in summary|to summarise|to summarize|the process (has|consists|involves)|there are \w+ (stages|steps))\b/.test(low);
  ta+=(f>=0.25?1:0)+(f>=0.5?0.5:0)+(f>=0.75?0.5:0)+(ov?1:0)+(paras>=3?0.5:0)-(wrong.length>=3?0.5:0);
  notes.push(spec.steps?("Coverage: you described "+spec.steps.filter(k=>low.includes(k)).length+" of the "+spec.steps.length+" "+(spec.label||"stages")+(f<0.8?". Describe every one.":". Good coverage.")):("Data: you used "+hit.size+" of the "+new Set(spec.nums).size+" figures in the chart"+(f<0.5?". Support your main points with more key figures.":". Good use of data.")));
  if(!ov)notes.push("No overview found. Add a sentence starting “Overall,” that states the main trend or difference.");
  if(wrong.length)notes.push("Check these numbers, which are not in the chart: "+wrong.slice(0,5).join(", ")+".");
  if(paras<3)notes.push("Use at least three paragraphs: introduction, overview, details.");
  if(!spec.steps&&!/\b(higher|lower|more|less|highest|lowest|most|least|than|compared|whereas|while|increase|rise|rose|fall|fell|decline|remain)\b/.test(low))notes.push("Use comparison and trend language (rose, fell, higher than, whereas).");
 }else{
  const cov=spec.kw.filter(k=>low.includes(k)).length/(spec.kw.length||1);
  const concl=/\b(in conclusion|to conclude|in summary|to sum up|overall)\b/.test(low),op=/\b(i (strongly |firmly )?(believe|think|agree|disagree|feel)|in my (opinion|view)|my view|personally|i would argue)\b/.test(low);
  ta+=(cov>=0.3?1:0)+(cov>=0.6?0.5:0)+(paras>=4?1:0)+(concl?0.5:0)+(op?0.5:0);
  notes.push("Topic: you used "+Math.round(cov*100)+"% of the key ideas and words linked to the question"+(cov<0.4?". Check you answered every part of the question.":"."));
  if(paras<4)notes.push("Use four or five paragraphs: introduction, two or three body paragraphs, conclusion.");
  if(!concl)notes.push("No conclusion found. Finish with “In conclusion,” and restate your position.");
  if(!op)notes.push("Make your opinion clear (for example “I believe…” or “In my opinion…”).");
 }
 if(n<spec.min*0.5)ta=Math.min(ta,4);
 let cc=4+Math.min(1.5,link*0.3)+(paras>=(task===2?4:3)?1:paras*0.25)-(linkTotal>spec.min/10?0.5:0);
 if(link<3)notes.push("Linking words: only "+link+" different ones. Use more (however, for example, in addition, whereas).");else if(linkTotal>spec.min/10)notes.push("You use linking words very often. Use them naturally, not in every sentence.");
 let lr=4+Math.min(1.5,Math.max(0,(ttr-0.4)*7))+Math.min(1.5,longW*8);if(n<spec.min*0.6)lr=Math.min(lr,5.5);
 if(top&&top[1]>=Math.max(5,n/40))notes.push("Vocabulary: “"+top[0]+"” appears "+top[1]+" times. Use synonyms to avoid repetition.");
 const avg=n/S;let gr=4.5+Math.min(1.5,cx/S*1.5)+(avg>=12&&avg<=28?1:avg>=9?0.5:0)-Math.min(2,errs.length*0.5);
 if(avg<9)notes.push("Your sentences are very short (average "+avg.toFixed(0)+" words). Combine ideas with which, because, although.");
 if(avg>30)notes.push("Your sentences are very long. Check punctuation.");
 if(cx/S<0.5)notes.push("Use more complex sentences (relative clauses and conditions).");
 if(errs.length)notes.push("Possible mistakes: "+errs.slice(0,6).join("; ")+".");
 if(n<spec.min*0.6){cc=Math.min(cc,5);gr=Math.min(gr,5.5)}
 const b={ta:R5(ta),cc:R5(cc),lr:R5(lr),gra:R5(gr)};
 b.all=R5((b.ta+b.cc+b.lr+b.gra)/4);
 if(n<spec.min*0.5)b.all=Math.min(b.all,4.5);else if(n<spec.min*0.8)b.all=Math.min(b.all,5.5);
 return {n,b,notes};
}
function autoMark(t,tx){
 const c=t.t1.chart,proc=c.type==="process"||c.type==="map",nums=proc?[]:[...c.series.flatMap(s=>s.values),...c.labels.filter(l=>/^\d+(\.\d+)?$/.test(l)).map(Number),...c.series.map(s=>s.name).filter(l=>/^\d+(\.\d+)?$/.test(l)).map(Number)].map(String);
 const stop=new Set("some people think that should more than rather other what about which their there would these those because while being having using when where your".split(" "));
 const kw=t.k2||[...new Set((t.t2.toLowerCase().match(/[a-z]{5,}/g)||[]).filter(x=>!stop.has(x)))];
 const a1=analyse(1,tx[0],{min:150,nums,steps:proc?c.keys:null,label:c.type==="map"?"features":"stages"}),a2=analyse(2,tx[1],{min:250,kw});
 const overall=Math.round((a1.b.all+2*a2.b.all)/3*2)/2;
 const row=(n,a)=>`<tr><td><b>${n}</b></td><td>${a.n}</td><td>${a.b.ta}</td><td>${a.b.cc}</td><td>${a.b.lr}</td><td>${a.b.gra}</td><td><b>${a.b.all}</b></td></tr>`;
 const list=a=>`<ul>${a.notes.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
 const model=(t.m1||t.m2)?`<h3>Model structure (what a Band 7+ answer does)</h3>${t.m1?`<p><b>Task 1:</b> ${esc(t.m1)}</p>`:""}${t.m2?`<p><b>Task 2:</b> ${esc(t.m2)}</p>`:""}`:"";
 const html=`<h3>Instant automatic correction</h3><div style="overflow-x:auto"><table><tr><th></th><th>Words</th><th>Task</th><th>Coherence</th><th>Vocabulary</th><th>Grammar</th><th>Band</th></tr>${row("Task 1",a1)}${row("Task 2",a2)}</table></div>
 <p><b>Estimated Writing band: ${overall}</b> (Task 2 counts double)</p><h4>Task 1 feedback</h4>${list(a1)}<h4>Task 2 feedback</h4>${list(a2)}${model}
 <p><small>This automatic check measures length, structure, linking words, vocabulary variety, sentence variety, accuracy of figures and some common mistakes. It cannot judge ideas or every grammar point like an examiner, so treat the band as a guide. Your teacher’s mark is the one that counts.</small></p>`;
 return {html,overall};
}
