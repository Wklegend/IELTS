/* Orders every skill from easy to difficult and renumbers the tests.
   Levels: Easy (4) → Average (4) → Normal, real exam standard (8) → Difficult (4).
   Original ids are kept, so saved results stay linked to the right test. */
const LEVELS=["Easy","Average","Normal","Difficult"];
const LEVEL_INFO={
 Easy:"Shorter or simpler tests on familiar topics. Start here to learn the question types and build confidence.",
 Average:"Full-length tests on accessible topics. Practise working to time.",
 Normal:"Real IELTS exam standard. Aim to reach your target band here.",
 Difficult:"Harder texts, more abstract topics and trickier distractors. For band 7+ preparation."};
(()=>{
 const ORDER={
  r:{Easy:["t1","t2","t3","t4"],Average:["t5","t11","t12","t9"],Normal:["t10","t13","t14","t15","t16","t17","t19","t20"],Difficult:["t18","t6","t7","t8"]},
  l:{Easy:["l1","l2","l11","l13"],Average:["l3","l5","l12","l16"],Normal:["l8","l10","l14","l15","l17","l18","l19","l20"],Difficult:["l4","l6","l7","l9"]},
  w:{Easy:[0,6,1,7],Average:[2,3,10,16],Normal:[4,5,8,11,12,13,14,17],Difficult:[9,15,18,19]},
  s:{Easy:[0,1,3,8],Average:[2,5,6,9],Normal:[4,7,10,12,14,15,16,17],Difficult:[11,13,18,19]}};
 const seq=o=>LEVELS.flatMap(L=>o[L].map(x=>[x,L]));
 // Reading and Listening
 const byId=Object.fromEntries(TESTS.map(t=>[t.id,t]));
 const R=seq(ORDER.r).map(([id,L],i)=>{const t=byId[id];t.level=L;t.title=`Academic Reading: Test ${i+1} · ${L}`;return t});
 const Ls=seq(ORDER.l).map(([id,L],i)=>{const t=byId[id];t.level=L;t.title=`Listening: Test ${i+1} · ${L}`;return t});
 if(R.length+Ls.length!==TESTS.length||new Set([...R,...Ls]).size!==TESTS.length)throw new Error("Test order is incomplete");
 TESTS.splice(0,TESTS.length,...R,...Ls);
 // Writing and Speaking: keep original index as a stable id
 WRITING.forEach((w,i)=>{w.id="w"+i});SPEAKING.forEach((s,i)=>{s.id="s"+i});
 const W=seq(ORDER.w).map(([i,L],k)=>{const w=WRITING[i];w.level=L;w.title=`Academic Writing: Test ${k+1} · ${L}`;return w});
 const Sp=seq(ORDER.s).map(([i,L],k)=>{const s=SPEAKING[i];s.level=L;s.title=`Speaking: Test ${k+1} · ${L}`;return s});
 if(new Set(W).size!==WRITING.length||new Set(Sp).size!==SPEAKING.length)throw new Error("Writing/Speaking order is incomplete");
 WRITING.splice(0,WRITING.length,...W);SPEAKING.splice(0,SPEAKING.length,...Sp);
})();
