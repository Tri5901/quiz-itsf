{
const MODE=location.hash==="#libre"?"libre":location.hash==="#situations"?"sit":null;
const N=10,NQ=8,SCPOS=[4,9],KEY="itsfq2";
const isSc=p=>SCPOS.includes(p),qi=p=>p-SCPOS.filter(x=>x<p).length;
const SCREL={A:[51],B:[49],C:[57,58],D:[56],E:[51],F:[30],G:[0,23,24],H:[22,14],I:[22,14],J:[50],K:[50],L:[48],M:[52,53,54],N:[51],O:[55,80],P:[47],Q:[57],R:[32,77],T:[],U:[31],X:[53],Y:[],Z:[],AA:[],AB:[39],AD:[41],AE:[35],AI:[51],AJ:[],AK:[50],AL:[62,63,78]};
const dkey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const hm=/^#jour-(\d{1,3})$/.exec(location.hash);const today=hm?new Date(2026,10,29+(+hm[1]),12):new Date(),TK=dkey(today);
const dayNum=Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/864e5);
function rng(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const LVL=[1,2,1,1,1,2,1,2,2,1,3,1,1,4,2,3,3,3,1,2,1,1,4,2,4,3,3,1,1,2,3,3,4,3,4,4,2,2,4,2,2,3,3,3,3,1,2,3,4,5,3,5,2,4,4,4,2,3,2,2,3,3,4,3,2,2,4,4,3,4,3,4,4,5,5,3,3,3,3,2,4,3];
const START=Date.UTC(2026,10,30)/864e5;
const dayIdx=Math.max(0,dayNum-START);
let store={},retry={},retryS={};try{retryS=JSON.parse(localStorage.getItem(KEY+"s")||"{}")}catch(e){}
try{store=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
try{retry=JSON.parse(localStorage.getItem(KEY+"r")||"{}")}catch(e){}
const r0=rng(20261130);
const ladder=BANK.map((_,i)=>({i,k:LVL[i]+r0()})).sort((x,y)=>x.k-y.k).map(o=>o.i);
function base(){
  if((dayIdx+1)*NQ<=BANK.length)return ladder.slice(dayIdx*NQ,dayIdx*NQ+NQ+8).filter(i=>!EXCL.has(i)).slice(0,NQ);
  const r=rng(dayNum*31+5);
  const pool=shuffle(BANK.map((_,i)=>i).filter(i=>LVL[i]>=4),r);
  if(dayIdx*NQ<BANK.length){const rest=ladder.slice(dayIdx*NQ);return rest.concat(pool.filter(i=>!rest.includes(i))).filter(i=>!EXCL.has(i)).slice(0,NQ)}
  return pool.concat(shuffle(ladder.slice(-30),r).filter(i=>!pool.includes(i))).filter(i=>!EXCL.has(i)).slice(0,NQ);
}
function pick(){
  const b=base();
  const due=Object.keys(retry).map(Number).filter(i=>retry[i]<=dayIdx&&!b.includes(i)&&!EXCL.has(i)).sort((x,y)=>retry[x]-retry[y]).slice(0,5);
  if(!due.length)return b;
  const keep=b.map((id,k)=>({id,k})).sort((x,y)=>LVL[y.id]-LVL[x.id]||x.k-y.k).slice(0,NQ-due.length).sort((x,y)=>x.k-y.k).map(o=>o.id);
  const out=keep.slice();const r=rng(dayNum*53+11);
  due.forEach(id=>out.splice(Math.floor(r()*(out.length+1)),0,id));
  return out;
}
let st=store[TK];
if(st&&(!st.ids||st.ids.length!==NQ||!Array.isArray(st.sc)||st.ans.some(x=>typeof x==="number")))st=null;
function recentSc(n){const out=new Set();for(let k=1;k<=n;k++){const d=new Date(today);d.setDate(d.getDate()-k);const s=store[dkey(d)];if(s&&Array.isArray(s.sc))s.sc.forEach(x=>out.add(x))}return out}
function pickSc(){const r1=recentSc(1),r3=recentSc(3),out=[];
  Object.keys(retryS).filter(k=>retryS[k]<=dayIdx&&!r1.has(k)).sort((x,y)=>retryS[x]-retryS[y]).slice(0,1).forEach(k=>out.push(k));
  const seen=new Set();Object.entries(store).forEach(([k,s])=>{if(k<TK&&Array.isArray(s.sc))s.sc.forEach(x=>seen.add(x))});
  SC_ORDER.filter(id=>!seen.has(id)&&!out.includes(id)).slice(0,2-out.length).forEach(id=>out.push(id));
  const L=SC_ORDER.length;for(let j=0;j<L&&out.length<2;j++){const id=SC_ORDER[(dayIdx*2+j)%L];if(!out.includes(id)&&!r3.has(id))out.push(id)}
  for(let j=0;j<L&&out.length<2;j++){const id=SC_ORDER[(dayIdx*2+j)%L];if(!out.includes(id)&&!r1.has(id))out.push(id)}
  return out.sort((x,y)=>SC_ORDER.indexOf(x)-SC_ORDER.indexOf(y))}
const scIds=st?st.sc:pickSc();
const EXCL=new Set(scIds.flatMap(x=>SCREL[x]||[]));
const ids=st?st.ids:pick();
const SCS=scIds.map((id,k)=>{const S=SCN.find(x=>x.id===id);const ok=S.ok||[0];return{S,re:id in retryS,opts:S.legal?[]:shuffle(S.opts.map((_,j)=>j),rng(dayNum*7+3+k*101)),ok,txt:S.legal?"":ok.map(o=>S.opts[o]).join(" + "),pos:SCPOS[k]}});
const wasDue=new Set(ids.filter(id=>id in retry));
const qs=ids.map((id,k)=>{const r=rng(dayNum*97+k*13+7);const perm=shuffle([0,1,2,3],r);const b=BANK[id];return{q:b[0],c:perm.map(p=>b[1][p]),a:(b[4]||[0]).map(o=>perm.indexOf(o)).sort(),e:b[2],r:b[3],l:LVL[id],id,re:wasDue.has(id)}});
const level=Math.round(qs.reduce((t,q)=>t+q.l,0)/NQ*10)/10;
const expert=(dayIdx+1)*NQ>BANK.length;
if(!st)st={ids,sc:scIds,ans:[],ok:[]};
function save(){store[TK]=st;try{localStorage.setItem(KEY,JSON.stringify(store));localStorage.setItem(KEY+"r",JSON.stringify(retry));localStorage.setItem(KEY+"s",JSON.stringify(retryS))}catch(e){}}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
$("lvl").textContent=`Jour ${dayIdx+1} · niveau moyen ${String(level).replace(".",",")} sur 5${expert?" · mode expert":""}`;
$("date").textContent=today.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).replace(/^./,c=>c.toUpperCase());
const same=(x,y)=>x.length===y.length&&[...x].sort().every((v,k)=>v===[...y].sort()[k]);
let view=0;while(view<N&&st.ok[view]!=null)view++;
function rod(){$("rod").innerHTML=Array.from({length:N},(_,i)=>{const c=st.ok[i]==null?"":st.ok[i]?"ok":"ko";return`<span class="bead ${c} ${i===view&&view<N?"cur":""}"></span>`}).join("")}
function scoreOf(s){return s.ok.filter(Boolean).length}
function question(){
  if(isSc(view))return scenario(SCPOS.indexOf(view));
  const i=view,q=qs[qi(i)],a=st.ans[i],done=a!=null;let sel=[];
  $("card").innerHTML=`<div class="meta"><span>Question ${i+1} sur ${N}${q.re?" · à revoir":""}</span><span>Difficulté ${"●".repeat(q.l)}${"○".repeat(5-q.l)}</span></div>
  <h2 class="q">${esc(q.q)}</h2><p class="hint">Une ou plusieurs réponses justes. Cochez, puis validez.</p>
  <div class="opts">${q.c.map((c,j)=>{let cl="";if(done){if(q.a.includes(j))cl="good";else if(a.includes(j))cl="bad";if(a.includes(j))cl+=" sel"}return`<button class="opt multi ${cl}" data-j="${j}" aria-pressed="${done&&a.includes(j)}" ${done?"disabled":""}><span class="k">${"ABCD"[j]}</span><span>${esc(c)}</span></button>`}).join("")}</div>
  ${done?`<div class="exp"><b>${st.ok[i]?"Bonne réponse.":"Pas tout à fait. Cette question reviendra dans quelques jours."}</b>${esc(q.e)}<div class="ref">Règles de match standard ITSF 3.0, ${esc(q.r)}</div></div>
  <div class="row"><button class="btn" id="next">${i<N-1?"Question suivante":"Voir mon score"}</button></div>`:`<div class="row"><button class="btn" id="val" disabled>Valider</button></div>`}`;
  if(!done){const val=$("val");$("card").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const j=+b.dataset.j;sel=sel.includes(j)?sel.filter(x=>x!==j):sel.concat(j);b.classList.toggle("sel");b.setAttribute("aria-pressed",sel.includes(j));val.disabled=!sel.length});
    val.onclick=()=>{st.ans[i]=sel.slice().sort();st.ok[i]=same(st.ans[i],q.a);if(st.ok[i])delete retry[q.id];else retry[q.id]=dayIdx+2+Math.floor(Math.random()*4);save();question();rod();hist();$("next").focus()}}
  else $("next").onclick=()=>{view++;render()};
}
function result(){
  const s=scoreOf(st);
  const msg=s===10?"Sans faute. Vous pouvez arbitrer.":s>=8?"Très bon score.":s>=5?"Pas mal. Relisez les articles manqués.":"À revoir : les explications ci-dessous aident.";
  $("card").innerHTML=`<div class="score"><div class="big">${s}<small> / ${N}</small></div><div><h2 class="q" style="margin:0">${msg}</h2><p style="margin:4px 0 0;color:var(--mut)">Prochain quiz demain.</p></div></div>
  <ul class="rev">${Array.from({length:N},(_,i)=>{if(isSc(i))return scReview(SCPOS.indexOf(i));const q=qs[qi(i)];const ok=st.ok[i];return`<li><div class="t">${i+1}. ${esc(q.q)}</div><div class="a ${ok?"ok":"ko"}">${ok?"Juste":"Votre réponse : "+st.ans[i].map(j=>esc(q.c[j])).join(" + ")}</div>${ok?"":`<div class="a">Bonne réponse : <b>${q.a.map(j=>esc(q.c[j])).join(" + ")}</b> (${esc(q.r)})</div>`}</li>`}).join("")}</ul>
  <div class="row"><button class="btn alt" id="again">Refaire le quiz du jour</button></div>`;
  $("again").onclick=()=>{st={ids,sc:scIds,ans:[],ok:[]};save();view=0;render()};
}

let raf=0,drawFinal=()=>{};
const hdr=SC=>`<rect width="640" height="360" fill="#0b1626"/><text x="20" y="24" fill="#fff" font-size="13" font-weight="700">Mise en pratique</text><text x="138" y="24" fill="#38bdf8" font-size="12" font-weight="600">| ${escH(SC.t)}</text>`;
function scVerdict(k){const X=SCS[k],P=X.pos,a=st.ans[P];if(!a||st.ok[P]==null)return[];return[[0,st.ok[P]?"ok":"ko",X.S.legal?"Verdict : légal":"Verdict : illégal. "+X.txt]]}
function scenario(k){
  const X=SCS[k],SC=X.S,P=X.pos,done=st.ok[P]!=null;
  $("card").innerHTML=`<div class="meta"><span>Question ${P+1} sur ${N} · mise en pratique${X.re?" · à revoir":""}</span><span>${esc(SC.r)}</span></div>
  <h2 class="q">${esc(SC.t)} : légal ou non ?</h2>
  <div class="stage"><svg id="sv" viewBox="0 0 640 360" role="img" aria-label="Animation de la situation"></svg></div>
  <div class="pills" id="pills" hidden></div><div class="ctl"><button class="btn alt" id="replay">Rejouer l'animation</button><div class="bar"><i id="pb"></i></div></div>
  <div id="ask"></div>`;
  const sv=$("sv");const nar=()=>{const n=sv.clientWidth<560;sv.setAttribute("viewBox",n?"14 30 392 326":"0 0 640 360");$("pills").hidden=!n;return n};const pl=(t,ex)=>{if(sv.clientWidth<560)$("pills").innerHTML=scPills(SC,t,ex).map(p=>`<span class="pill ${p[1]}">${esc(p[2])}</span>`).join("")};
  drawFinal=()=>{cancelAnimationFrame(raf);sv.innerHTML=hdr(SC)+scFrame(SC,SC.T,scVerdict(k),nar());pl(SC.T,scVerdict(k));$("pb").style.width="100%"};
  let t0=performance.now(),ended=done;
  const draw=()=>{const t=Math.min(SC.T,(performance.now()-t0)/1000);const ex=t>=SC.T?scVerdict(k):[];sv.innerHTML=hdr(SC)+scFrame(SC,t,ex,nar());pl(t,ex);$("pb").style.width=(t/SC.T*100)+"%";if(t<SC.T)raf=requestAnimationFrame(draw);else if(!ended){ended=true;ask(k)}};
  cancelAnimationFrame(raf);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)t0=-1e9;
  draw();
  $("replay").onclick=()=>{cancelAnimationFrame(raf);t0=performance.now();draw()};
  if(done)ask(k);
}
function ask(k){
  const X=SCS[k],SC=X.S,P=X.pos,a=st.ans[P]||{},fin=st.ok[P]!=null;let s1=null,s2=[];
  let h=`<p class="step">1. Cette action est-elle légale ?</p><div class="opts two">${["Légal","Illégal"].map((c,j)=>{const v=j===0;let cl="";if(a.l!=null){if(fin&&v===SC.legal)cl="good";else if(fin&&v===a.l)cl="bad";if(v===a.l)cl+=" sel"}return`<button class="opt ${cl}" data-l="${j}" ${a.l!=null?"disabled":""}><span class="k">${"AB"[j]}</span><span>${c}</span></button>`}).join("")}</div>`;
  if(a.l==null)h+=`<div class="row"><button class="btn" id="v1" disabled>Valider</button></div>`;
  if(a.l===false&&!SC.legal){h+=`<p class="step">2. Quelle sanction s'applique ?</p><p class="hint">Une ou plusieurs réponses justes. Cochez, puis validez.</p><div class="opts">${X.opts.map((o,j)=>{let cl="";if(a.s!=null){if(X.ok.includes(o))cl="good";else if(a.s.includes(o))cl="bad";if(a.s.includes(o))cl+=" sel"}return`<button class="opt multi ${cl}" data-s="${o}" ${a.s!=null?"disabled":""}><span class="k">${"ABCD"[j]}</span><span>${esc(SC.opts[o])}</span></button>`}).join("")}</div>`;if(a.s==null)h+=`<div class="row"><button class="btn" id="v2" disabled>Valider</button></div>`}
  if(fin){const ok=st.ok[P];h+=`<div class="exp"><b>${ok?"Bien vu.":"Pas tout à fait. Cette situation reviendra dans quelques jours."} ${SC.legal?"L'action est légale.":"L'action est illégale."}</b>${esc(SC.e)}<div class="ref">Règles de match standard ITSF 3.0, ${esc(SC.r)}</div></div><div class="row"><button class="btn" id="next">${P<N-1?"Question suivante":"Voir mon score"}</button></div>`}
  $("ask").innerHTML=h;
  const finish=()=>{const a2=st.ans[P];st.ok[P]=SC.legal?a2.l===true:(a2.l===false&&same(a2.s,X.ok));if(st.ok[P])delete retryS[SC.id];else retryS[SC.id]=dayIdx+2+Math.floor(Math.random()*4);save();rod();hist();drawFinal();ask(k);const n=$("next");n&&n.focus()};
  $("ask").querySelectorAll("[data-l]:not(:disabled)").forEach(b=>b.onclick=()=>{s1=b.dataset.l==="0";$("ask").querySelectorAll("[data-l]").forEach(x=>x.classList.toggle("sel",x===b));$("v1").disabled=false});
  if($("v1"))$("v1").onclick=()=>{st.ans[P]={l:s1,s:null};if(s1===true||SC.legal)finish();else{save();ask(k)}};
  $("ask").querySelectorAll("[data-s]:not(:disabled)").forEach(b=>b.onclick=()=>{const o=+b.dataset.s;s2=s2.includes(o)?s2.filter(x=>x!==o):s2.concat(o);b.classList.toggle("sel");$("v2").disabled=!s2.length});
  if($("v2"))$("v2").onclick=()=>{st.ans[P].s=s2.slice().sort();finish()};
  const n=$("next");if(n)n.onclick=()=>{cancelAnimationFrame(raf);view++;render()};
}
function scReview(k){const X=SCS[k],ok=st.ok[X.pos];return`<li><div class="t">${X.pos+1}. Mise en pratique : ${esc(X.S.t)}</div><div class="a ${ok?"ok":"ko"}">${ok?"Juste":"Raté"}</div>${ok?"":`<div class="a">Bonne réponse : <b>${X.S.legal?"légal":"illégal, "+esc(X.txt)}</b> (${esc(X.S.r)})</div>`}</li>`}
function streak(){let n=0;const d=new Date(today);if(!(store[TK]&&(store[TK].ok||[]).length>=N))d.setDate(d.getDate()-1);for(;;){const s=store[dkey(d)];if(s&&(s.ok||[]).length>=N){n++;d.setDate(d.getDate()-1)}else break}return n}
function hist(){
  let h="";for(let k=13;k>=0;k--){const d=new Date(today);d.setDate(d.getDate()-k);const s=store[dkey(d)];let v="",bg="";
    if(s&&(s.ok||[]).length>=N){const sc=(s.ok||[]).filter(Boolean).length;v=sc;bg=`style="background:color-mix(in srgb,var(--ok) ${15+sc*7}%,transparent)"`}
    h+=`<div class="day"><i ${bg}>${v}</i>${d.toLocaleDateString("fr-FR",{weekday:"narrow"})} ${d.getDate()}</div>`}
  $("days").innerHTML=h;$("streak").textContent=streak();
}
function render(){cancelAnimationFrame(raf);rod();hist();if(view>=N)result();else question()}
/* Entraînement libre (#libre) et Mises en situation (#situations) : sessions sans fin, n'affectent pas le quiz du jour */
const PS={n:0,good:0,last:[],qdeck:[],sdeck:[],cur:null,prevS:null};
function pDraw(deck,all,avoid){if(!deck.length){let d=shuffle(all,Math.random);if(d.length>1&&d[d.length-1]===avoid)[d[0],d[d.length-1]]=[d[d.length-1],d[0]];deck.push(...d)}return deck.pop()}
function pNext(){
  const sit=MODE==="sit"||PS.n%5===4;
  if(sit){const id=pDraw(PS.sdeck,SC_ORDER,PS.prevS);PS.prevS=id;const S=SCN.find(x=>x.id===id);PS.cur={sc:1,S,opts:S.legal?[]:shuffle(S.opts.map((_,j)=>j),Math.random),ok:S.ok||[0],ans:{},res:null}}
  else{const id=pDraw(PS.qdeck,BANK.map((_,i)=>i));const b=BANK[id];const perm=shuffle([0,1,2,3],Math.random);PS.cur={sc:0,id,q:b[0],c:perm.map(p=>b[1][p]),a:(b[4]||[0]).map(o=>perm.indexOf(o)).sort(),e:b[2],r:b[3],l:LVL[id],ans:null,res:null}}
  pRender();
}
function pDone(ok){const it=PS.cur;it.res=ok;PS.n++;if(ok)PS.good++;PS.last.push(ok);if(PS.last.length>10)PS.last.shift();
  if(!ok){if(it.sc)PS.sdeck.splice(Math.max(0,PS.sdeck.length-6),0,it.S.id);else PS.qdeck.splice(Math.max(0,PS.qdeck.length-8),0,it.id)}pHead()}
function pHead(){
  $("lvl").textContent=PS.n?`${PS.n} réponse${PS.n>1?"s":""} · ${PS.good} juste${PS.good>1?"s":""} (${Math.round(PS.good/PS.n*100)} %)`:"Score de la session : aucune réponse pour l'instant";
  const L=PS.last,cur=PS.cur&&PS.cur.res==null;const beads=L.map(v=>v?"ok":"ko");if(cur)beads.push("cur");
  while(beads.length<10)beads.push("");const b=beads.slice(-10);
  $("rod").innerHTML=b.map(c=>`<span class="bead ${c==="cur"?"cur":c}"></span>`).join("");
}
const nextBtn=()=>`<div class="row"><button class="btn" id="pnext">${MODE==="sit"?"Situation suivante":"Question suivante"}</button></div>`;
function pRender(){cancelAnimationFrame(raf);pHead();if(PS.cur.sc)pScenario();else pQuestion()}
function pQuestion(){
  const q=PS.cur,a=q.ans,done=a!=null;let sel=[];
  $("card").innerHTML=`<div class="meta"><span>Question ${PS.n+(done?0:1)}${q.res===false?"":""}</span><span>Difficulté ${"●".repeat(q.l)}${"○".repeat(5-q.l)}</span></div>
  <h2 class="q">${esc(q.q)}</h2><p class="hint">Une ou plusieurs réponses justes. Cochez, puis validez.</p>
  <div class="opts">${q.c.map((c,j)=>{let cl="";if(done){if(q.a.includes(j))cl="good";else if(a.includes(j))cl="bad";if(a.includes(j))cl+=" sel"}return`<button class="opt multi ${cl}" data-j="${j}" aria-pressed="${done&&a.includes(j)}" ${done?"disabled":""}><span class="k">${"ABCD"[j]}</span><span>${esc(c)}</span></button>`}).join("")}</div>
  ${done?`<div class="exp"><b>${q.res?"Bonne réponse.":"Pas tout à fait. Cette question reviendra un peu plus loin."}</b>${esc(q.e)}<div class="ref">Règles de match standard ITSF 3.0, ${esc(q.r)}</div></div>${nextBtn()}`:`<div class="row"><button class="btn" id="val" disabled>Valider</button></div>`}`;
  if(!done){const val=$("val");$("card").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const j=+b.dataset.j;sel=sel.includes(j)?sel.filter(x=>x!==j):sel.concat(j);b.classList.toggle("sel");b.setAttribute("aria-pressed",sel.includes(j));val.disabled=!sel.length});
    val.onclick=()=>{q.ans=sel.slice().sort();pDone(same(q.ans,q.a));pQuestion();$("pnext").focus()}}
  else $("pnext").onclick=pNext;
}
function pTxt(X){return X.S.legal?"":X.ok.map(o=>X.S.opts[o]).join(" + ")}
function pVerdict(){const X=PS.cur;if(X.res==null)return[];return[[0,X.res?"ok":"ko",X.S.legal?"Verdict : légal":"Verdict : illégal. "+pTxt(X)]]}
function pScenario(){
  const X=PS.cur,SC=X.S,done=X.res!=null;
  $("card").innerHTML=`<div class="meta"><span>${MODE==="sit"?"Situation":"Question"} ${PS.n+(done?0:1)} · mise en pratique</span><span>${esc(SC.r)}</span></div>
  <h2 class="q">${esc(SC.t)} : légal ou non ?</h2>
  <div class="stage"><svg id="sv" viewBox="0 0 640 360" role="img" aria-label="Animation de la situation"></svg></div>
  <div class="pills" id="pills" hidden></div><div class="ctl"><button class="btn alt" id="replay">Rejouer l'animation</button><div class="bar"><i id="pb"></i></div></div>
  <div id="ask"></div>`;
  const sv=$("sv");const nar=()=>{const n=sv.clientWidth<560;sv.setAttribute("viewBox",n?"14 30 392 326":"0 0 640 360");$("pills").hidden=!n;return n};const pl=(t,ex)=>{if(sv.clientWidth<560)$("pills").innerHTML=scPills(SC,t,ex).map(p=>`<span class="pill ${p[1]}">${esc(p[2])}</span>`).join("")};
  drawFinal=()=>{cancelAnimationFrame(raf);sv.innerHTML=hdr(SC)+scFrame(SC,SC.T,pVerdict(),nar());pl(SC.T,pVerdict());$("pb").style.width="100%"};
  let t0=performance.now(),ended=done;
  const draw=()=>{const t=Math.min(SC.T,(performance.now()-t0)/1000);const ex=t>=SC.T?pVerdict():[];sv.innerHTML=hdr(SC)+scFrame(SC,t,ex,nar());pl(t,ex);$("pb").style.width=(t/SC.T*100)+"%";if(t<SC.T)raf=requestAnimationFrame(draw);else if(!ended){ended=true;pAsk()}};
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)t0=-1e9;
  draw();
  $("replay").onclick=()=>{cancelAnimationFrame(raf);t0=performance.now();draw()};
  if(done)pAsk();
}
function pAsk(){
  const X=PS.cur,SC=X.S,a=X.ans,fin=X.res!=null;let s1=null,s2=[];
  let h=`<p class="step">1. Cette action est-elle légale ?</p><div class="opts two">${["Légal","Illégal"].map((c,j)=>{const v=j===0;let cl="";if(a.l!=null){if(fin&&v===SC.legal)cl="good";else if(fin&&v===a.l)cl="bad";if(v===a.l)cl+=" sel"}return`<button class="opt ${cl}" data-l="${j}" ${a.l!=null?"disabled":""}><span class="k">${"AB"[j]}</span><span>${c}</span></button>`}).join("")}</div>`;
  if(a.l==null)h+=`<div class="row"><button class="btn" id="v1" disabled>Valider</button></div>`;
  if(a.l===false&&!SC.legal){h+=`<p class="step">2. Quelle sanction s'applique ?</p><p class="hint">Une ou plusieurs réponses justes. Cochez, puis validez.</p><div class="opts">${X.opts.map((o,j)=>{let cl="";if(a.s!=null){if(X.ok.includes(o))cl="good";else if(a.s.includes(o))cl="bad";if(a.s.includes(o))cl+=" sel"}return`<button class="opt multi ${cl}" data-s="${o}" ${a.s!=null?"disabled":""}><span class="k">${"ABCD"[j]}</span><span>${esc(SC.opts[o])}</span></button>`}).join("")}</div>`;if(a.s==null)h+=`<div class="row"><button class="btn" id="v2" disabled>Valider</button></div>`}
  if(fin)h+=`<div class="exp"><b>${X.res?"Bien vu.":"Pas tout à fait. Cette situation reviendra un peu plus loin."} ${SC.legal?"L'action est légale.":"L'action est illégale."}</b>${esc(SC.e)}<div class="ref">Règles de match standard ITSF 3.0, ${esc(SC.r)}</div></div>${nextBtn()}`;
  $("ask").innerHTML=h;
  const finish=()=>{pDone(SC.legal?a.l===true:(a.l===false&&same(a.s,X.ok)));drawFinal();pAsk();const n=$("pnext");n&&n.focus()};
  $("ask").querySelectorAll("[data-l]:not(:disabled)").forEach(b=>b.onclick=()=>{s1=b.dataset.l==="0";$("ask").querySelectorAll("[data-l]").forEach(x=>x.classList.toggle("sel",x===b));$("v1").disabled=false});
  if($("v1"))$("v1").onclick=()=>{a.l=s1;a.s=null;if(s1===true||SC.legal)finish();else pAsk()};
  $("ask").querySelectorAll("[data-s]:not(:disabled)").forEach(b=>b.onclick=()=>{const o=+b.dataset.s;s2=s2.includes(o)?s2.filter(x=>x!==o):s2.concat(o);b.classList.toggle("sel");$("v2").disabled=!s2.length});
  if($("v2"))$("v2").onclick=()=>{a.s=s2.slice().sort();finish()};
  const n=$("pnext");if(n)n.onclick=()=>{cancelAnimationFrame(raf);pNext()};
}
function practice(){
  for(const sel of [".hist",".testbar",".streak"])document.querySelector(sel).style.display="none";
  $("title").textContent=MODE==="sit"?"Mises en situation":"Entraînement libre";
  $("date").textContent=MODE==="sit"?`${SCN.length} situations animées, dans le désordre, sans fin.`:`${BANK.length} questions dans le désordre, avec une mise en situation toutes les 5 questions.`;
  $("note").textContent=MODE==="sit"?"Chaque situation revient une fois que toutes les autres sont passées. Une situation ratée revient quelques situations plus loin. Ce mode ne change rien au quiz du jour.":"Les questions ne se répètent pas avant que toute la banque soit passée. Une question ratée revient quelques questions plus loin. Ce mode ne change rien au quiz du jour ni à votre série.";
  pNext();
}
if(MODE)practice();else render();
const dayNo=Math.max(0,dayNum-START)+1;$("nextday").onclick=()=>{location.hash="jour-"+(dayNo+1)};$("today").hidden=!hm;$("today").onclick=()=>{history.replaceState(null,"",location.pathname+location.search);location.reload()};
document.querySelectorAll(".tabs a").forEach(a=>{if((a.getAttribute("href")==="#libre"&&MODE==="libre")||(a.getAttribute("href")==="#situations"&&MODE==="sit")||(a.getAttribute("href")==="#"&&!MODE))a.setAttribute("aria-current","page")});
addEventListener("hashchange",()=>location.reload());
}
