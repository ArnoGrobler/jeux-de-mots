(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),root=$('#root');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip=w=>w.replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),pl=(n,w)=>n+' '+w+(n>1?'s':'');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
const LV=['A2','A2/B1','B1','B2'],PL={arno:'Arno',ty:'Ty'};
const G=[{id:'mot',nm:'Le Mot'},{id:'liens',nm:'Liens'},{id:'grande',nm:'La Grande Grille',n:13},{id:'midi',nm:'Le Midi',n:9},{id:'mini',nm:'Le Mini',n:5},{id:'ruche',nm:'La Ruche'}];
const GI=Object.fromEntries(G.map(g=>[g.id,g]));
// ---------- icons (one bold outline family) ----------
const K='#121212',W='#fff',sw='stroke="'+K+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const svg=b=>`<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${b}</svg>`;
const ln=b=>`<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const xi=(k,bl)=>{const c=Array(k*k).fill(0);bl.forEach(([r,q])=>c[r*k+q]=K);return xcol(k,c)};
const xcol=(k,cols)=>{const w=38/k;let s=`<defs><clipPath id="xclp"><rect x="5" y="5" width="38" height="38" rx="5"/></clipPath></defs><g clip-path="url(#xclp)"><rect x="5" y="5" width="38" height="38" fill="${W}"/>`;cols.forEach((c,i)=>{if(c)s+=`<rect x="${5+(i%k)*w}" y="${5+Math.floor(i/k)*w}" width="${w}" height="${w}" fill="${c}"/>`});for(let i=1;i<k;i++)s+=`<path d="M${5+i*w} 5v38M5 ${5+i*w}h38" stroke="${K}" stroke-width="1.8"/>`;return svg(s+`</g><rect x="5" y="5" width="38" height="38" rx="5" fill="none" ${sw}/>`)};
const hexp=(x,y,f)=>`<path d="M${x-9.5} ${y}l4.75-8.2h9.5l4.75 8.2-4.75 8.2h-9.5z" fill="${f}" ${sw}/>`;
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.500.9-4.700 4.600 1.100 6.500L12 17.400 6.200 20.500l1.100-6.500L2.600 9.400l6.500-.9z"/></svg>';
const GR='#6aaa64',YE='#c9b458';
const I={mot:xcol(3,[GR,GR,GR,YE,0,YE,GR,GR,GR]),
liens:xcol(4,[...Array(4).fill('#f9df6d'),...Array(4).fill('#a0c35a'),...Array(4).fill('#b0c4ef'),...Array(4).fill('#ba81c5')]),
ruche:'<img class="ic pic" src="ruche.png" alt="">',
mini:xi(3,[[0,0],[2,2]]),midi:xi(4,[[0,3],[1,1],[2,2],[3,0]]),grande:xi(5,[[0,0],[0,4],[1,3],[2,2],[3,1],[4,0],[4,4]]),
back:ln('<path d="M25 7L12 20l13 13"/>'),next:ln('<path d="M15 7l13 13-13 13"/>'),help:ln('<circle cx="20" cy="20" r="15"/><path d="M15.4 15.600a4.700 4.700 0 1 1 7 4.200c-1.600.9-2.400 1.900-2.400 3.700"/><circle cx="20" cy="29.500" r="1" fill="currentColor"/>'),
box:ln('<path d="M6 8h28v7H6zM9 15v17h22V15M16 21h8"/>'),list:ln('<path d="M15 10h19M15 20h19M15 30h19"/><circle cx="7" cy="10" r="1.500" fill="currentColor"/><circle cx="7" cy="20" r="1.500" fill="currentColor"/><circle cx="7" cy="30" r="1.500" fill="currentColor"/>'),
aid:ln('<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="6"/><path d="M9.400 9.400l6.400 6.400M24.200 24.200l6.400 6.400M30.600 9.400l-6.400 6.400M15.800 24.200l-6.400 6.400"/>'),
shuf:ln('<path d="M32 15a13 13 0 0 0-23-3M8 25a13 13 0 0 0 23 3M32 6v9h-9M8 34v-9h9"/>'),
play:ln('<rect x="6" y="6" width="28" height="28" rx="6"/><path d="M20 6v28M6 20h28"/><path d="M6 12a6 6 0 0 1 6-6h8v14H6zM20 20h14v8a6 6 0 0 1-6 6h-8z" fill="currentColor" stroke="none"/>'),
amis:ln('<circle cx="14" cy="14" r="6" fill="currentColor"/><circle cx="28" cy="16" r="5" fill="currentColor"/><path d="M3 33c1-7 6-10 11-10s10 3 11 10zM25 33c0-3-1-6-3-8 6-1 13 1 15 8z" fill="currentColor"/>')};
const starOf=(g,pr)=>!pr||pr.st!==2?null:((g==='mot'||g==='liens')&&!pr.win)?'lost':pr.help?'blue':'gold';
const starTile=k=>`<span class="star ${k}"><i>${STAR}</i></span>`;
const okPh=v=>typeof v==='string'&&v.length<200000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
const av=(p,cls)=>{const ph=S.prof[p]&&S.prof[p].ph;return`<span class="av ${p} ${cls||''}">${okPh(ph)?`<img src="${ph}" alt="">`:PL[p][0]}</span>`};
function shrink(f){return new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const s=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement('canvas');c.width=c.height=160;c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,160,160);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.82))};im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u})}
function confetti(){if(reduce)return;const c=document.createElement('canvas');c.className='confetti';app.appendChild(c);const d=window.devicePixelRatio||1,W=c.width=app.clientWidth*d,H=c.height=app.clientHeight*d,x=c.getContext('2d'),cols=['#f9df6d','#a0c35a','#b0c4ef','#ba81c5','#6aaa64','#c9b458','#f7da21','#6f95e6','#ffffff'],ps=[];
  for(let i=0;i<170;i++){const L=i%2===0;ps.push({x:L?W*.04:W*.96,y:H*.98,vx:(L?1:-1)*(3+Math.random()*10)*d,vy:-(15+Math.random()*13)*d,w:(6+Math.random()*7)*d,h:(3+Math.random()*4)*d,r:Math.random()*6,vr:(Math.random()-.5)*.35,c:cols[i%cols.length]})}
  const t0=performance.now(),T=3300;const step=now=>{const el=now-t0;x.clearRect(0,0,W,H);x.globalAlpha=Math.max(0,Math.min(1,(T-el)/700));for(const p of ps){p.vy+=.42*d;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r))+1);x.restore()}if(el<T)requestAnimationFrame(step);else c.remove()};requestAnimationFrame(step)}
// ---------- storage ----------
const LS='jdm:v1';let S={me:null,kb:'qwerty',theme:'auto',prof:{arno:{lv:0},ty:{lv:0}},profU:0,prog:{}};
try{const j=JSON.parse(localStorage.getItem(LS));if(j&&j.prog)Object.assign(S,j)}catch(e){}
const saveLocal=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
let db=null,dbState='local',activeKey=null;const pend={},busy={},dirty={};
function pushDoc(path){if(!db)return;clearTimeout(pend[path]);pend[path]=setTimeout(()=>flush(path),1200)}
async function flush(path){if(!db)return;if(busy[path]){dirty[path]=1;return}busy[path]=1;
  try{const data=path==='meta/profiles'?{arno:S.prof.arno,ty:S.prof.ty,u:S.profU}:S.prog[path.slice(5)];if(data)await db.doc(path).set(JSON.parse(JSON.stringify(data)));dbState='ok'}catch(e){dbState='err'}
  busy[path]=0;if(dirty[path]){dirty[path]=0;flush(path)}}
// ---------- GitHub sync (used outside Claude, e.g. on GitHub Pages) ----------
const inClaude=!!(window.claude&&window.claude.use);
const GHK='jdm:gh';let GH=null;try{GH=JSON.parse(localStorage.getItem(GHK))}catch(e){}
const ghOn=()=>!inClaude&&!!(GH&&GH.repo&&GH.token);
let ghState={last:0,err:'',busy:false},ghT=null,ghLastPush=0,ghPending=false;
const ghUrl=f=>`https://api.github.com/repos/${GH.repo}/contents/${f}`;
const ghH=()=>({Authorization:'Bearer '+GH.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
const b64e=str=>{const b=new TextEncoder().encode(str);let o='';for(let i=0;i<b.length;i+=0x8000)o+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(o)};
const b64d=b=>new TextDecoder().decode(Uint8Array.from(atob(String(b).replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function ghGet(f){const r=await fetch(ghUrl(f),{headers:ghH(),cache:'no-store'});if(r.status===404)return{sha:null,data:null};if(!r.ok)throw new Error(r.status===401?'jeton refusé':r.status===403?'accès refusé':'erreur '+r.status);const j=await r.json();let data=null;try{data=JSON.parse(b64d(j.content))}catch(e){}return{sha:j.sha,data}}
function ghMerge(p,data){if(!data||typeof data!=='object')return false;let ch=false;const pr=data.prog||{};
  for(const k in pr){const v=pr[k];if(!v||typeof v!=='object'||!v.u||v.p!==p||k!==pk(v.g,v.d,p)||k===activeKey)continue;const l=S.prog[k];if(!l||v.u>l.u){S.prog[k]=v;ch=true}}
  const pf=data.prof;if(pf&&typeof pf==='object'&&(pf.u||0)>((S.prof[p]&&S.prof[p].u)||0)){S.prof[p]={lv:Math.max(0,Math.min(3,pf.lv|0)),ph:okPh(pf.ph)?pf.ph:'',u:pf.u};ch=true}
  return ch}
async function ghPull(){if(!ghOn())return;try{let ch=false;for(const p of Object.keys(PL)){const {data}=await ghGet(`prog-${p}.json`);if(ghMerge(p,data))ch=true}ghState.last=Date.now();ghState.err='';if(ch){saveLocal();if(!V.game&&!$('.modal'))render()}}catch(e){ghState.err=String(e.message||e)}}
async function ghPush(){ghT=null;if(!ghOn()||!S.me)return;if(ghState.busy){ghPending=true;return}ghState.busy=true;const f=`prog-${S.me}.json`;
  try{for(let a=0;a<3;a++){const {sha,data}=await ghGet(f);ghMerge(S.me,data);const prog={};for(const k in S.prog){const v=S.prog[k];if(v&&v.p===S.me)prog[k]=v}
      const body=Object.assign({message:`${PL[S.me]} ${new Date().toISOString().slice(0,16).replace('T',' ')}`,content:b64e(JSON.stringify({v:1,prof:S.prof[S.me]||{},prog}))},sha?{sha}:{});
      const r=await fetch(ghUrl(f),{method:'PUT',headers:Object.assign(ghH(),{'Content-Type':'application/json'}),body:JSON.stringify(body)});
      if(r.ok){ghLastPush=ghState.last=Date.now();ghState.err='';saveLocal();break}
      if(r.status!==409&&r.status!==422)throw new Error(r.status===401?'jeton refusé':r.status===403||r.status===404?'pas le droit d\'écrire dans ce dépôt':'erreur '+r.status)}}
  catch(e){ghState.err=String(e.message||e)}
  ghState.busy=false;if(ghPending){ghPending=false;ghDirty()}}
function ghDirty(){if(!ghOn())return;clearTimeout(ghT);ghT=setTimeout(ghPush,Math.max(4000,15000-(Date.now()-ghLastPush)))}
function profChanged(){if(S.prof[S.me])S.prof[S.me].u=Date.now();S.profU=Date.now();saveLocal();pushDoc('meta/profiles');ghDirty()}
document.addEventListener('visibilitychange',()=>{if(!ghOn())return;if(document.hidden){if(ghT){clearTimeout(ghT);ghPush()}}else ghPull()});
setInterval(()=>{if(ghOn()&&!document.hidden&&!ghState.busy)ghPull()},45000);
function ghSheet(){const m=modal(`<h2>Synchronisation</h2><p class="muted" style="font-size:14.5px;margin:0 0 16px">La progression est enregistrée dans un dépôt GitHub privé, pour que tous vos appareils et ceux de l'autre joueur restent à jour. Le jeton reste sur cet appareil.</p>
  <label class="fl" for="ghrepo">Dépôt (propriétaire/nom)</label><input class="tf" id="ghrepo" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="votre-compte/jeux-de-mots-data" value="${esc(GH&&GH.repo||'')}">
  <label class="fl" for="ghtok">Jeton d'accès</label><input class="tf" id="ghtok" type="password" autocomplete="off" placeholder="github_pat_…" value="${esc(GH&&GH.token||'')}">
  <p id="gherr" class="muted" style="font-size:14px;min-height:20px;margin:8px 0"></p>
  <div class="row" style="justify-content:flex-start"><button class="pill fill" data-m="save">Enregistrer</button>${GH?'<button class="pill" data-m="off">Déconnecter</button>':''}</div>`,
  {save:async(b,mm)=>{const repo=$('#ghrepo',mm).value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,''),token=$('#ghtok',mm).value.trim(),er=$('#gherr',mm);
     if(!/^[\w.-]+\/[\w.-]+$/.test(repo)){er.textContent='Écrivez le dépôt sous la forme propriétaire/nom.';return}if(!token){er.textContent='Collez le jeton d\'accès.';return}
     er.textContent='Vérification…';try{const r=await fetch(`https://api.github.com/repos/${repo}`,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},cache:'no-store'});
       if(!r.ok){er.textContent=r.status===401?'Ce jeton est refusé par GitHub.':r.status===404?'Dépôt introuvable avec ce jeton : vérifiez le nom et l\'accès du jeton.':'GitHub répond '+r.status+'.';return}
       const j=await r.json();if(j.permissions&&j.permissions.push===false){er.textContent='Ce jeton peut lire le dépôt mais pas y écrire.';return}}
     catch(e){er.textContent='Impossible de joindre GitHub. Vérifiez la connexion.';return}
     GH={repo,token};try{localStorage.setItem(GHK,JSON.stringify(GH))}catch(e){}mm.remove();toast('Synchronisation activée');await ghPull();ghPush();render()},
   off:(b,mm)=>{GH=null;try{localStorage.removeItem(GHK)}catch(e){}mm.remove();render()}})}
async function initDesktop(){try{if(!window.claude||!window.claude.use)return;const d=await window.claude.use('desktop');if(!d)return;V.desk=d;
  if(d.app&&d.app.dock){V.deskState='app';const r=await fetch('appicon.png');const blob=await r.blob();const url=await new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(blob)});
    d.app.dock.setIcon(url).catch(()=>{});d.window.setOptions({minWidth:380,minHeight:600}).catch(()=>{})}
  else if(d.install){V.deskState=await d.install.state();if(V.tab==='moi'&&!V.game&&!$('.modal'))render()}}catch(e){}}
async function initDb(){try{if(!window.claude||!window.claude.use)return;db=await window.claude.use('db');if(!db)return;
  db.collection('prog').limit(1000).onSnapshot(sn=>{let ch=false;const rem={};
    for(const d of sn.docs){const v=d.data();if(!v||!v.u)continue;rem[d.id]=v.u;if(d.id===activeKey)continue;const loc=S.prog[d.id];if(!loc||v.u>loc.u){S.prog[d.id]=JSON.parse(JSON.stringify(v));ch=true}}
    if(!sn.metadata.fromCache){dbState='ok';for(const k in S.prog)if((rem[k]||0)<S.prog[k].u)pushDoc('prog/'+k)}
    if(ch){saveLocal();if(!V.game&&!$('.modal'))render()}},()=>{dbState='err'});
  db.doc('meta/profiles').onSnapshot(sn=>{if(sn.exists){const v=sn.data();if((v.u||0)>(S.profU||0)&&v.arno&&v.ty){S.prof={arno:{lv:v.arno.lv|0,ph:okPh(v.arno.ph)?v.arno.ph:''},ty:{lv:v.ty.lv|0,ph:okPh(v.ty.ph)?v.ty.ph:''}};S.profU=v.u;saveLocal();if(!V.game&&!$('.modal'))render()}}
    if(!sn.metadata.fromCache&&S.profU&&(!sn.exists||(sn.data().u||0)<S.profU))pushDoc('meta/profiles')},()=>{});
}catch(e){dbState='err'}}
const pk=(g,d,p)=>`${p||S.me}_${g}_${d}`,getP=(g,d,p)=>S.prog[pk(g,d,p)];
function setP(g,d,o){const k=pk(g,d);S.prog[k]=Object.assign({p:S.me,g,d},S.prog[k],o,{u:Date.now()});saveLocal();pushDoc('prog/'+k);ghDirty()}
const myLv=()=>S.prof[S.me]?S.prof[S.me].lv|0:0;
const lvOf=(g,d,p)=>{const x=getP(g,d,p);return x&&x.lv!=null?x.lv:(S.prof[p||S.me].lv|0)};
// ---------- dates ----------
let D=null;const START=new Date(2026,11,15),dayDate=d=>new Date(2026,11,15+d);
const todayIdx=()=>{const n=new Date();return Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-START)/864e5)};
const clampDay=()=>Math.max(0,Math.min(D.days-1,todayIdx()));
const fmtD=(d,o)=>dayDate(d).toLocaleDateString('fr-FR',o||{weekday:'long',day:'numeric',month:'long'});
const fmtT=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
// ---------- ui helpers ----------
let V={tab:'jouer',game:null,day:0,key:null,cleanup:null,lbDay:null,lbGame:'mot'},acts={};
function toast(m,ms){const o=$('.toast');if(o)o.remove();const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=m;app.appendChild(t);setTimeout(()=>t.remove(),ms||1800)}
function modal(html,h,cls){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="sheet ${cls||''}" role="dialog" aria-modal="true"><button class="ib x" data-m="x" aria-label="Fermer">✕</button>${html}</div>`;app.appendChild(m);
  m.onclick=e=>{e.stopPropagation();if(e.target===m&&h&&h.lock)return;if(e.target===m||e.target.closest('[data-m="x"]')){m.remove();return}const b=e.target.closest('[data-m]');if(b&&h&&h[b.dataset.m])h[b.dataset.m](b,m)};return m}
app.onclick=e=>{const k=e.target.closest('[data-k]');if(k&&V.key){V.key({key:k.dataset.k});return}const b=e.target.closest('[data-a]');if(b&&acts[b.dataset.a])acts[b.dataset.a](b,e)};
document.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||$('.modal')||V.splash)return;if(V.key&&V.key(e)!==false&&(e.key.length===1||['Backspace','Enter','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)))e.preventDefault()});
function applyTheme(){if(S.theme==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=S.theme}
function rng(seed){let s=seed>>>0;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function leave(){if(V.cleanup){V.cleanup();V.cleanup=null}V.key=null;V.onStart=null;V.splash=false;const t=$('.toast');if(t)t.remove();const sp=$('.splash');if(sp)sp.remove()}
function go(tab){leave();V.game=null;activeKey=null;V.tab=tab;try{location.hash=tab}catch(e){}render()}
function openGame(id,day){leave();V.game=id;V.day=day;activeKey=pk(id,day);V.splash=true;try{location.hash=id}catch(e){}render()}
// ---------- results ----------
const RANKS=['Débutant','Bon début','En route','Bien','Solide','Très bien','Super','Formidable','Génie'],RPCT=[0,2,5,8,15,25,40,50,70];
function hive(day){const h=D.ruche[day];if(!h._m){h._m=new Map();h.w.forEach(([d,b])=>{const s=strip(d),pg=new Set(s).size===7;h._m.set(s,{d,b,pg,pts:(s.length===4?1:s.length)+(pg?7:0)})})}return h}
const POOLB=[1,2,3,3],inPool=(w,lv)=>w.b<=POOLB[lv];
function hiveTot(day,lv){let t=0;for(const w of hive(day)._m.values())if(inPool(w,lv))t+=w.pts;return Math.round(t*(lv===2?.85:1))}
function rankOf(day,lv,sc){const tot=hiveTot(day,lv);let r=0;for(let i=0;i<RPCT.length;i++)if(sc>=Math.ceil(tot*RPCT[i]/100))r=i;return r}
function resText(g,pr,day){if(!pr||!pr.st)return'—';
  if(g==='mot')return pr.st<2?'en cours':pr.win?pl(pr.sc,'essai'):'raté';
  if(g==='liens')return pr.st<2?'en cours':pr.win?(pr.miss?pl(pr.miss,'erreur'):'sans faute'):'raté';
  if(g==='ruche')return RANKS[rankOf(day,pr.lv|0,pr.sc|0)]+' · '+pl(pr.sc|0,'pt');
  return pr.st<2?'en cours':fmtT(pr.t|0)}
function resVal(g,pr){if(!pr||!pr.st)return 1e9;if(g==='ruche')return-(pr.sc|0);if(pr.st<2)return 1e8;if(g==='mot')return pr.win?pr.sc:7;if(g==='liens')return pr.win?pr.miss:5;return(pr.t|0)+(pr.help?1e5:0)}
// ---------- home ----------
function cardInfo(g,pr,day){const id=g.id,th=g.n>5?D.themes[D['x'+g.n][day].t]:null;let p,b='';const on=pr&&pr.st;
  if(id==='mot'){p=!on?'Devinez le mot en six essais.':pr.st<2?'Partie en cours.':pr.win?`Trouvé en ${pl(pr.sc,'essai')}.`:'Raté cette fois.';b=!on?'':pr.st<2?`${pr.gs.length}/6`:pr.win?`Trouvé en ${pr.sc}`:'Raté'}
  else if(id==='liens'){p=!on?'Formez quatre groupes de quatre.':pr.st<2?'Partie en cours.':pr.win?'Tous les mots sont groupés.':'Raté cette fois.';b=!on?'':pr.st<2?`${(pr.solved||[]).length}/4 groupes`:pr.win?`4 groupes, ${pl(pr.miss|0,'erreur')}`:'Raté'}
  else if(id==='ruche'){const r=on?RANKS[rankOf(day,pr.lv|0,pr.sc|0)]:'';p=!on?'Composez des mots avec sept lettres.':`Votre rang : ${r}. ${pr.st<2?'Visez le suivant.':'Bravo !'}`;b=r}
  else{p=!on?(th?`« ${th.t} »`:'Déchiffrez les définitions du jour.'):pr.st<2?(th?`« ${th.t} »`:'Grille en cours.'):'Terminé. Toutes les cases sont justes.';b=!on?'':pr.st<2?'En cours':fmtT(pr.t|0)}
  return{p,b}}
function cardHtml(g,d){const pr=getP(g.id,d),ci=cardInfo(g,pr,d),st=starOf(g.id,pr);
  return`<button class="card" style="background:var(--c-${g.id})" data-a="open" data-g="${g.id}" data-d="${d}"><div><h2>${g.nm}</h2><p>${esc(ci.p)}</p></div><div class="side"><div class="ico">${st?starTile(st):I[g.id]}</div><div class="lab">${esc(ci.b)}</div></div><div class="date">${esc(cap(fmtD(d,{weekday:'long',day:'numeric',month:'short'})))}</div></button>`}
function home(){const t=clampDay(),ti=todayIdx(),hr=new Date().getHours();
  let h=`<div class="scroll"><div class="mast"><div class="wm"><span class="logo">${I.mini}</span><span class="vr"></span><span>Jeux de mots</span></div><h1>${hr<12?'Bonjour.':hr<18?'Bon après-midi.':'Bonsoir.'}</h1><p>Découvrez les grilles du jour.</p></div>`;
  if(ti<0)h+=`<div class="note">Les grilles commencent le 15 décembre 2026. En attendant, voici la première.</div>`;
  if(ti>=D.days)h+=`<div class="note">La saison est terminée. Toutes les grilles restent jouables dans les archives.</div>`;
  for(const g of G){h+=`<div class="grp"><div class="hrow" tabindex="0" aria-label="${g.nm} : aujourd'hui et jours précédents">`;for(let d=t;d>=Math.max(0,t-13);d--)h+=cardHtml(g,d);
    h+=`<button class="card arch" style="background:var(--c-${g.id})" data-a="arch" data-g="${g.id}"><div><h2>Archives</h2><p>Rejouez les grilles des jours passés.</p></div><div class="side"><div class="ico">${I.box}</div><div class="lab">Calendrier</div></div><div class="date">${g.nm}</div></button>`;
    h+=`</div><div class="subs"><button style="background:var(--c-${g.id});--cc:var(--c-${g.id})" data-a="arch" data-g="${g.id}">Archives <i>${I.box}</i></button></div></div>`}
  acts.open=b=>openGame(b.dataset.g,+b.dataset.d);acts.arch=b=>archive(b.dataset.g);return h+`</div>`}
function whoModal(first){const m=modal(`<h2>Qui joue ?</h2><div class="row" style="margin:20px 0">${Object.keys(PL).map(p=>`<button class="pill" data-m="p" data-p="${p}" style="gap:10px">${av(p)}${PL[p]}</button>`).join('')}</div><p class="muted" style="font-size:14px">Chacun garde sa progression, son niveau et ses statistiques.</p>`,{lock:first,p:(b,mm)=>{S.me=b.dataset.p;saveLocal();mm.remove();render()}});if(first)$('[data-m="x"]',m).remove()}
function archive(gid,month,keep){const g=GI[gid],maxD=clampDay();const cur=month==null?dayDate(maxD).getMonth()+dayDate(maxD).getFullYear()*12:month;
  const y=Math.floor(cur/12),mo=cur%12,first=new Date(y,mo,1),nd=new Date(y,mo+1,0).getDate(),off=(first.getDay()+6)%7;
  let c='LMMJVSD'.split('').map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat(off);
  for(let dd=1;dd<=nd;dd++){const di=Math.round((new Date(y,mo,dd)-START)/864e5);if(di<0||di>=D.days){c+=`<span></span>`;continue}if(di>maxD){c+=`<span class="f"><span class="t"><i class="z"></i></span>${dd}</span>`;continue}
    const pr=getP(gid,di),st=starOf(gid,pr);c+=`<button data-m="d" data-d="${di}" aria-label="${dd}"><span class="t">${st?starTile(st):`<i class="e ${pr&&pr.st?'p':''}">${pr&&pr.st?'…':''}</i>`}</span>${dd}</button>`}
  const lo=11+2026*12,hi=dayDate(D.days-1).getMonth()+dayDate(D.days-1).getFullYear()*12;
  const inner=`<div class="ahead"><div class="ai">${I[gid]}</div><div><h2>Archives · ${g.nm}</h2><p>Rejouez les grilles depuis le 15 décembre 2026.</p></div></div><div class="nav"><button class="rd" data-m="pm" ${cur<=lo?'disabled':''} aria-label="Mois précédent">${I.back}</button><div class="box">${esc(first.toLocaleDateString('fr-FR',{month:'long',year:'numeric'}))}</div><button class="rd" data-m="nm" ${cur>=hi?'disabled':''} aria-label="Mois suivant">${I.next}</button></div><div class="cal">${c}</div>`;
  const old=$('.modal');if(old)old.remove();
  const m=modal(inner,{d:(b,mm)=>{mm.remove();openGame(gid,+b.dataset.d)},pm:()=>{if(cur>lo)archive(gid,cur-1,1)},nm:()=>{if(cur<hi)archive(gid,cur+1,1)}},'full');
  if(keep){m.style.animation='none';m.firstElementChild.style.animation='none'}}
// ---------- shell ----------
const shell=(tools,body,cls)=>`<div class="game ${cls||''}"><div class="bar"><button class="ib" data-a="back" aria-label="Retour">${I.back}</button>${tools}</div>${body}</div>`;
const tool=(a,ic,lbl)=>`<button class="ib" data-a="${a}" aria-label="${lbl}" title="${lbl}">${ic}</button>`;
const chip=lv=>`<span class="lvchip">${LV[lv]}</span><span class="sp"></span>`;
const KB={qwerty:['qwertyuiop','asdfghjkl','zxcvbnm'],azerty:['azertyuiop','qsdfghjklm','wxcvbn']};
const kbHtml=(st,enter)=>`<div class="kb">`+KB[S.kb].map((row,i)=>`<div>${i===2&&enter?`<button class="w" data-k="Enter">Entrée</button>`:''}${[...row].map(c=>`<button data-k="${c}" class="${st&&st[c.toUpperCase()]||''}">${c}</button>`).join('')}${i===2?`<button class="w bk" data-k="Backspace" aria-label="Effacer">⌫</button>`:''}</div>`).join('')+`</div>`;
const howto={mot:`<h2>Comment jouer</h2><p class="lead">Devinez le mot en six essais.</p><ul><li>Chaque essai doit être un vrai mot français de cinq lettres.</li><li>Les accents ne comptent pas : tapez ETAGE pour « étage ».</li><li>La couleur des cases indique si vous approchez.</li></ul><p><b style="color:var(--ok)">Vert</b> : bonne lettre, bonne place. <b style="color:var(--mid)">Jaune</b> : bonne lettre, mauvaise place. <b>Gris</b> : lettre absente.</p><p class="muted">Le mot dépend de votre niveau. Une nouvelle grille arrive chaque jour à minuit.</p>`,
liens:`<h2>Comment jouer</h2><p class="lead">Trouvez les groupes de quatre mots qui ont un point commun.</p><ul><li>Choisissez quatre cases, puis touchez « Valider ».</li><li>Trouvez les quatre groupes sans faire quatre erreurs.</li><li>Attention aux mots qui semblent aller dans plusieurs groupes.</li></ul><p>Du plus simple au plus rusé : <b style="background:var(--g0);color:#121212">&nbsp;jaune&nbsp;</b> <b style="background:var(--g1);color:#121212">&nbsp;vert&nbsp;</b> <b style="background:var(--g2);color:#121212">&nbsp;bleu&nbsp;</b> <b style="background:var(--g3);color:#121212">&nbsp;violet&nbsp;</b></p>`,
ruche:`<h2>Comment jouer</h2><p class="lead">Formez des mots avec les lettres de la ruche.</p><ul><li>Au moins quatre lettres.</li><li>La lettre du centre est obligatoire.</li><li>Une lettre peut servir plusieurs fois. Les accents ne comptent pas.</li></ul><p><b>Points.</b> Quatre lettres : 1 point. Au-delà : 1 point par lettre. Un pangramme (les sept lettres) : 7 points de plus.</p><p class="muted">Les rangs sont calculés sur les mots de votre niveau ; les mots plus rares comptent en bonus.</p>`,
x:`<h2>Comment jouer</h2><p class="lead">Remplissez la grille, sans accents : É s'écrit E.</p><ul><li>Touchez une case pour la choisir ; touchez-la encore pour changer de sens.</li><li>Les cases cerclées, lues dans l'ordre, forment un mot caché. Une fois trouvé, il signale les réponses du thème (★).</li><li>La bouée propose de vérifier ou de révéler.</li></ul><p><b>Étoiles.</b> Dorée : grille terminée sans aide. Bleue : terminée avec vérification ou révélation.</p><p class="muted">Aux niveaux A2 et A2/B1, touchez la ligne floue sous la définition pour la lire en anglais. Au niveau A2, un second toucher donne la réponse en anglais.</p>`};
function howSheet(gid,day,html){const pr=getP(gid,day),has=pr&&pr.st;
  modal(html+(has?`<div class="rs"><h3>Recommencer</h3><p class="muted">Efface votre progression sur cette grille (${esc(fmtD(day,{day:'numeric',month:'long'}))}) pour la rejouer depuis le début, à votre niveau actuel. Le classement et vos statistiques sont mis à jour.</p><button class="pill" data-m="rs">Recommencer cette grille</button></div>`:''),
   {rs:b=>{b.parentElement.innerHTML=`<p style="margin:0 0 6px"><b>Recommencer la grille du ${esc(fmtD(day,{day:'numeric',month:'long'}))} ?</b></p><p class="muted" style="margin:0 0 14px">Votre progression sera effacée. Cette action est définitive.</p><div class="row" style="justify-content:flex-start"><button class="pill fill" data-m="go">Recommencer</button><button class="pill" data-m="x">Annuler</button></div>`},
    go:(b,m)=>{m.remove();leave();const k=pk(gid,day);S.prog[k]={p:S.me,g:gid,d:day,u:Date.now(),reset:1};saveLocal();pushDoc('prog/'+k);ghDirty();openGame(gid,day);toast('Grille remise à zéro')}})}
function splashHtml(gid,day){const g=GI[gid],pr=getP(gid,day),st=pr&&pr.st?pr.st:0,lv=lvOf(gid,day),th=g.n>5?D.themes[D['x'+g.n][day].t]:null,full=cap(fmtD(day,{day:'numeric',month:'long',year:'numeric'})),no=`N° ${day+1} · Niveau ${LV[lv]}`;
  let top,h,sub='',p,btn,foot=`<b class="sd">${esc(full)}</b><span>${no}</span>`;
  if(st===2){const k=starOf(gid,pr),lost=k==='lost';top=`<div class="oi">${starTile(k)}</div>`;h=lost?'Dommage !':'Bien joué !';p=lost?'La prochaine sera la bonne. Voyez la solution.':'Bravo pour la grille du jour ! Voyez votre résultat.';btn=lost?'Voir la solution':'Admirer la grille'}
  else if(st===1){top=`<div class="oi sm">${I[gid]}</div><b class="gn">${g.nm}</b>`;h='Bon retour';
    p=gid==='mot'?`Vous en êtes à ${pl((pr.gs||[]).length,'essai')} sur six.`:gid==='liens'?`Vous avez trouvé ${pl((pr.solved||[]).length,'groupe')} sur quatre.`:gid==='ruche'?`Vous avez trouvé ${pl((pr.fw||[]).length,'mot')}.`:`Votre grille vous attend. Chrono : ${fmtT(pr.t|0)}.`;btn='Continuer'}
  else{top=`<div class="oi">${I[gid]}</div>`;btn='Jouer';
    if(gid==='mot'){h='Le Mot';p='Devinez le mot de cinq lettres en six essais.'}
    else if(gid==='liens'){h=esc(full);p='Regroupez les mots qui ont un point commun.';foot=`<span>${no}</span>`}
    else if(gid==='ruche'){h='La Ruche';p='Combien de mots trouverez-vous avec sept lettres ?'}
    else{h=g.nm;if(th)sub=`<p class="th">« ${esc(th.t)} »</p>`;p=g.n===5?'Petite grille, grand plaisir.':g.n===9?'Une grille de taille idéale, avec un mot caché.':'La grande grille du jour, avec un mot caché.'}}
  return`<div class="over splash" style="background:var(--c-${gid})"><button class="ib x" data-s="back" aria-label="Retour">${I.back}</button>${top}<h2>${h}</h2>${sub}<p>${p}</p><button class="pill" data-s="go">${btn}</button>${foot}</div>`}
function showSplash(){const old=$('.splash');if(old)old.remove();const w=document.createElement('div');w.innerHTML=splashHtml(V.game,V.day);const el=w.firstElementChild;app.appendChild(el);
  el.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-s]');if(!b)return;if(b.dataset.s==='back'){go('jouer');return}V.splash=false;el.remove();if(V.onStart)V.onStart()};const b=$('[data-s="go"]',el);if(b)b.focus();const k=starOf(V.game,getP(V.game,V.day));if(k&&k!=='lost')setTimeout(()=>{if(V.splash)confetti()},250)}
// ---------- Le Mot ----------
function score(g,a){const r=Array(5).fill('no'),c={};for(let i=0;i<5;i++)if(g[i]===a[i])r[i]='ok';else c[a[i]]=(c[a[i]]||0)+1;for(let i=0;i<5;i++)if(r[i]!=='ok'&&c[g[i]]>0){r[i]='mid';c[g[i]]--}return r}
function gMot(day){const pr=getP('mot',day)||{},lv=pr.lv!=null?pr.lv:myLv(),[ans,disp,gloss]=D.mot.ans[lv][day];let gs=(pr.gs||[]).slice(),cur='',over=pr.st===2,anim=false,shake=false,alive=true,typed=false;
  V.cleanup=()=>{alive=false};
  const draw=()=>{if(!alive)return;const ks={};let rows='';const shown=anim?gs.length-1:gs.length;
    for(let i=0;i<6;i++){let t='';if(i<gs.length){const sc=score(gs[i],ans);for(let j=0;j<5;j++){t+=`<div class="mt ${anim&&i===gs.length-1?'':'c'}" style="--tc:var(--${sc[j]});--i:${j}">${gs[i][j]}</div>`;if(i<shown){const L=gs[i][j],o=ks[L];if(sc[j]==='ok'||(sc[j]==='mid'&&o!=='ok')||!o)ks[L]=sc[j]}}}
      else for(let j=0;j<5;j++){const ch=i===gs.length?cur[j]||'':'';t+=`<div class="mt ${ch&&typed&&j===cur.length-1?'f':''}" style="${ch?'border-color:var(--tile-f)':''}">${ch}</div>`}
      rows+=`<div class="mrow ${i===gs.length-1&&anim?'new':''} ${i===gs.length&&shake?'shake':''}">${t}</div>`}
    const won=gs[gs.length-1]===ans;
    const foot=over&&!anim?`<div class="endbar">${won?'':`<span>Le mot était</span><b>${esc(disp.toUpperCase())}</b><span class="muted">${esc(gloss)}</span>`}<button class="pill fill" data-a="lb" style="padding:14px 44px">Classement</button></div>`:kbHtml(ks,true);
    root.innerHTML=shell(chip(lv)+tool('how',I.help,'Règles'),`<div class="body"><div class="mgrid">${rows}</div></div>${foot}`);shake=false;typed=false};
  V.key=e=>{if(over||anim)return false;const k=e.key;if(k==='Enter'){if(cur.length<5){toast('Pas assez de lettres');shake=true;draw();return}if(!D.valid.has(cur)){toast('Mot inconnu');shake=true;draw();return}
      gs.push(cur);const win=cur===ans;cur='';over=win||gs.length===6;setP('mot',day,{lv,gs,st:over?2:1,win,sc:win?gs.length:7});anim=true;draw();
      setTimeout(()=>{anim=false;draw();if(win)confetti();if(win)toast(['Génial !','Magnifique !','Bravo !','Bien joué !','Pas mal !','Ouf !'][gs.length-1],2200)},reduce?0:2050)}
    else if(k==='Backspace'){cur=cur.slice(0,-1);draw()}else if(/^[a-zA-Z]$/.test(k)){if(cur.length<5){cur+=k.toUpperCase();typed=true;draw()}}else return false};
  acts.how=()=>howSheet('mot',day,howto.mot);acts.lb=()=>{V.lbGame='mot';V.lbDay=day;go('amis')};draw()}
// ---------- Liens ----------
function gLiens(day){const pr=getP('liens',day)||{},lv=pr.lv!=null?pr.lv:myLv(),P=D.liens[lv][day];
  let tiles=[];P.forEach((grp,gi)=>grp.slice(1).forEach(w=>tiles.push({w,g:gi})));tiles=shuffle(tiles,rng(day*97+lv*13+5));
  let solved=(pr.solved||[]).slice(),miss=pr.miss|0,over=pr.st===2,win=!!pr.win,sel=new Set(),hist=(pr.hist||[]).slice(),order=tiles.map((_,i)=>i),lock=false,fresh=-1,alive=true;
  V.cleanup=()=>{alive=false};
  const save=()=>setP('liens',day,{lv,solved,miss,hist,st:over?2:1,win,sc:win?miss:5});
  const left=()=>order.filter(i=>!solved.includes(tiles[i].g));
  const draw=()=>{if(!alive)return;let h='';solved.forEach(gi=>{h+=`<div class="lg ${gi===fresh?'in':''}" style="background:var(--g${gi})"><b>${esc(P[gi][0])}</b><span>${esc(P[gi].slice(1).join(', '))}</span></div>`});
    left().forEach(i=>{const w=tiles[i].w,L=Math.max(...w.split(/[\s-]/).map(x=>x.length));h+=`<button class="lt ${L>9||w.length>15?'xs':L>7||w.length>10?'s':''} ${sel.has(i)?'on':''}" data-a="t" data-i="${i}">${esc(w)}</button>`});
    const foot=over?`<div class="endbar"><b style="font-size:24px">${win?(miss?pl(miss,'erreur'):'Sans faute !'):'Raté cette fois'}</b><button class="pill fill" data-a="lb" style="padding:14px 44px">Classement</button></div>`
      :`<div class="dots">Erreurs restantes : ${'<i></i>'.repeat(4-miss)}</div><div class="lbtn"><button class="pill" data-a="sh">Mélanger</button><button class="pill" data-a="de" ${sel.size?'':'disabled'}>Désélectionner</button><button class="pill fill" data-a="ok" ${sel.size===4?'':'disabled'}>Valider</button></div>`;
    root.innerHTML=shell(chip(lv)+tool('how',I.help,'Règles'),`<div class="body"><p class="lhead">Formez quatre groupes de quatre !</p><div class="lgrid">${h}</div>${foot}</div>`)};
  const el=i=>root.querySelector(`.lt[data-i="${i}"]`);
  const rects=()=>{const m={};root.querySelectorAll('.lt').forEach(e=>m[e.dataset.i]=e.getBoundingClientRect());return m};
  const flip=(b,ms)=>{if(reduce||!alive)return;root.querySelectorAll('.lt').forEach(e=>{const o=b[e.dataset.i];if(!o)return;const a=e.getBoundingClientRect(),dx=o.left-a.left,dy=o.top-a.top;if(dx||dy)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:ms,easing:'cubic-bezier(.3,.7,.2,1)'})})};
  const toRow=async ids=>{const b=rects();order=ids.concat(order.filter(i=>!ids.includes(i)));draw();flip(b,560);await wait(600)};
  const settle=async gi=>{solved.push(gi);fresh=gi;draw();fresh=-1;await wait(520)};
  acts.t=b=>{if(over||lock)return;const i=+b.dataset.i;if(sel.has(i))sel.delete(i);else if(sel.size<4)sel.add(i);else return;draw()};
  acts.sh=()=>{if(lock)return;const b=rects();order=shuffle(order,Math.random);draw();flip(b,350)};acts.de=()=>{if(lock)return;sel.clear();draw()};
  acts.ok=async()=>{if(sel.size!==4||over||lock)return;const ids=left().filter(i=>sel.has(i)),key=ids.slice().sort((a,b)=>a-b).join(',');if(hist.includes(key)){toast('Déjà essayé');return}
    lock=true;hist.push(key);const cnt={};ids.forEach(i=>cnt[tiles[i].g]=(cnt[tiles[i].g]||0)+1);const mx=Math.max(...Object.values(cnt));
    if(!reduce)ids.forEach((i,k)=>{const e=el(i);if(e)e.animate([{transform:'none'},{transform:'translateY(-14px)'},{transform:'none'}],{duration:320,delay:k*130,easing:'ease-out'})});
    await wait(3*130+380);
    if(mx===4){const gi=tiles[ids[0]].g;await toRow(ids);sel.clear();await settle(gi);if(solved.length===4){over=true;win=true;confetti()}save();draw()}
    else{ids.forEach(i=>{const e=el(i);if(e)e.classList.add('shake')});await wait(460);miss++;if(mx===3&&miss<4)toast('À un mot près…',2200);
      if(miss>=4){sel.clear();over=true;win=false;const fin=solved.slice();[0,1,2,3].forEach(gi=>{if(!fin.includes(gi))fin.push(gi)});setP('liens',day,{lv,solved:fin,miss,hist,st:2,win:false,sc:5});
        over=false;draw();await wait(500);for(const gi of[0,1,2,3])if(!solved.includes(gi)){await toRow(order.filter(i=>tiles[i].g===gi));await settle(gi)}over=true;draw()}
      else{save();draw()}}
    lock=false};
  V.key=null;acts.how=()=>howSheet('liens',day,howto.liens);acts.lb=()=>{V.lbGame='liens';V.lbDay=day;go('amis')};draw()}
// ---------- La Ruche ----------
function gRuche(day){const pr=getP('ruche',day)||{},lv=pr.lv!=null?pr.lv:myLv(),H=hive(day),ctr=H.l[0];let outer=H.l.slice(1).split(''),fw=(pr.fw||[]).slice(),cur='',bad=false;
  const tot=hiveTot(day,lv),sc=()=>fw.reduce((a,w)=>a+H._m.get(w).pts,0);
  const pos=[[80,0],[160,47],[160,141],[80,188],[0,141],[0,47]];
  const draw=()=>{const s=sc(),r=rankOf(day,lv,s);let tr='';for(let i=0;i<RANKS.length;i++)tr+=i===r?`<i class="c">${s}</i>`:`<i class="${i<r?'p':''}"></i>`;
    const sorted=fw.slice().sort(),last=fw.slice().reverse().map(w=>H._m.get(w).d).join('  '),poolN=[...H._m.values()].filter(w=>inPool(w,lv)).length;
    root.innerHTML=shell(`<span class="sp"></span><button class="ib txt" data-a="hier">Hier</button>`+tool('how',I.help,'Règles'),
    `<div class="body"><div class="rank"><span>${RANKS[r]}</span><div class="track">${tr}</div></div>
     <details class="found"><summary>${fw.length?esc(last):'Vos mots apparaîtront ici'}</summary><p class="muted" style="margin:0 16px 8px;font-size:13px">${pl(fw.length,'mot')} sur ${poolN} au niveau ${LV[lv]} · Génie à ${Math.ceil(tot*.7)} pts</p><ul>${sorted.map(w=>`<li class="${H._m.get(w).pg?'pg':''}">${esc(H._m.get(w).d)}</li>`).join('')}</ul></details>
     <div class="rmid"><div class="rin ${bad?'shake':''}" aria-live="polite">${[...cur].map(c=>c===ctr?`<u>${c}</u>`:c).join('')}<span class="cur"></span></div>
     <div class="hive"><button class="hx c" style="left:80px;top:94px" data-k="${ctr}">${ctr}</button>${outer.map((c,i)=>`<button class="hx" style="left:${pos[i][0]}px;top:${pos[i][1]}px" data-k="${c}">${c}</button>`).join('')}</div>
     <div class="rbtn"><button class="pill" data-k="Backspace">Effacer</button><button class="pill rnd" data-a="sh" aria-label="Mélanger">${I.shuf}</button><button class="pill" data-k="Enter">Entrer</button></div></div></div>`);bad=false};
  V.key=e=>{const k=e.key;if(k==='Backspace'){cur=cur.slice(0,-1);draw()}else if(k==='Enter'){if(!cur)return;const w=cur;cur='';bad=true;
      if(w.length<4)toast('Trop court : quatre lettres au moins');else if(!w.includes(ctr))toast('Il manque la lettre du centre');else if(fw.includes(w)){toast('Déjà trouvé')}
      else if(!H._m.has(w))toast('Ce mot n\'est pas dans la liste');
      else{bad=false;const o=H._m.get(w),before=rankOf(day,lv,sc());fw.push(w);const s=sc(),r=rankOf(day,lv,s);toast(o.pg?`Pangramme ! +${o.pts}`:(!inPool(o,lv)?`Mot bonus ! +${o.pts}`:`${['Bien','Joli','Super','Génial'][Math.min(3,w.length-4)]} ! +${o.pts}`));
        setP('ruche',day,{lv,fw,sc:s,st:r>=8?2:1,win:r>=8,pg:fw.filter(x=>H._m.get(x).pg).length});if(r>before&&r>=8){confetti();setTimeout(()=>toast('Génie ! Bravo.',2600),1900)}}
      draw()}
    else if(/^[a-zA-Z]$/.test(k)){const L=k.toUpperCase();if(H.l.includes(L)){if(cur.length<19){cur+=L;draw()}}else toast('Cette lettre n\'est pas dans la ruche',1100)}else return false};
  acts.sh=()=>{outer=shuffle(outer,Math.random);draw()};acts.how=()=>howSheet('ruche',day,howto.ruche);
  acts.hier=()=>{if(day<1){toast('Pas de ruche avant celle-ci');return}const Y=hive(day-1),yp=getP('ruche',day-1)||{},yf=new Set(yp.fw||[]),ylv=yp.lv!=null?yp.lv:lv;
    const ws=[...Y._m.entries()].sort((a,b)=>a[0]<b[0]?-1:1);
    modal(`<h2>Les réponses d'hier</h2><p class="muted">${esc(cap(fmtD(day-1)))} · lettres ${Y.l.split('').join(' ')}</p><div class="found" style="border:0"><ul style="padding:0">${ws.map(([s,o])=>`<li class="${o.pg?'pg':''}" style="${yf.has(s)?'':'opacity:.55'}">${yf.has(s)?'✓ ':''}${esc(o.d)}${!inPool(o,ylv)?' <span class="muted">(bonus)</span>':''}</li>`).join('')}</ul></div>`)};
  draw()}
// ---------- crosswords ----------
function gX(g,day){const P=D['x'+g.n][day],n=g.n,sol=P.g,N=n*n,th=P.t>=0?D.themes[P.t]:null,pr=getP(g.id,day)||{},lv=pr.lv!=null?pr.lv:myLv();
  const num=new Array(N).fill(0),A=[],Dn=[],aOf=new Array(N).fill(-1),dOf=new Array(N).fill(-1);let c=0;
  for(let p=0;p<N;p++){if(sol[p]==='#')continue;const r=(p/n)|0,col=p%n,sa=(col===0||sol[p-1]==='#')&&col<n-1&&sol[p+1]!=='#',sd=(r===0||sol[p-n]==='#')&&r<n-1&&sol[p+n]!=='#';if(sa||sd)num[p]=++c;
    if(sa){const cells=[];for(let q=p;q<(r+1)*n&&sol[q]!=='#';q++)cells.push(q);cells.forEach(q=>aOf[q]=A.length);A.push({num:c,cells,dir:0})}
    if(sd){const cells=[];for(let q=p;q<N&&sol[q]!=='#';q+=n)cells.push(q);cells.forEach(q=>dOf[q]=Dn.length);Dn.push({num:c,cells,dir:1})}}
  const all=A.concat(Dn);all.forEach(s=>{s.w=s.cells.map(q=>sol[q]).join('');s.cl=D.clues[s.w]||['?','?'];s.th=!!th&&th.e.includes(s.w)});
  let fill=pr.fill?pr.fill.split('').map(x=>x==='.'?'':x):new Array(N).fill(''),t=pr.t|0,done=pr.st===2,help=!!pr.help,auto=!!pr.auto,rev=new Set(pr.rev||[]),bad=new Set(),started=!!pr.fill||done,list=false,alive=true;
  let dir=0,cur=A[0].cells[0],enTap=0,enShow=0,enT=null,lastS=null;const circ=new Set(P.c),maxEn=lv===0?2:lv===1?1:0;
  const slot=()=>(dir?Dn[dOf[cur]]:A[aOf[cur]])||A[aOf[cur]]||Dn[dOf[cur]];
  const hidden=()=>P.c.length>0&&P.c.every(q=>fill[q]===sol[q]);
  const save=()=>setP(g.id,day,{lv,fill:fill.map(x=>x||'.').join(''),t,st:done?2:1,win:done,sc:t,help,auto,rev:[...rev]});
  const timer=setInterval(()=>{if(started&&!done&&!document.hidden&&!$('.modal')&&!V.splash){t++;const e=$('#xt');if(e)e.textContent=fmtT(t)}},1000);
  V.cleanup=()=>{alive=false;clearInterval(timer);clearTimeout(enT);if(started&&!done)save()};
  const draw=()=>{if(!alive)return;const s=slot(),inS=new Set(s.cells),hid=hidden();if(s!==lastS){lastS=s;enTap=0;enShow=0;clearTimeout(enT)}let cells='';
    for(let p=0;p<N;p++){if(sol[p]==='#'){cells+=`<div class="xc b"></div>`;continue}const wrong=fill[p]&&fill[p]!==sol[p]&&(auto||bad.has(p));
      cells+=`<button class="xc ${p===cur?'sel':inS.has(p)?'w':''} ${circ.has(p)?'o':''} ${wrong?'bad':''} ${rev.has(p)?'rev':''}" data-a="c" data-p="${p}" aria-label="Case ${p+1}">${num[p]?`<sup>${num[p]}</sup>`:''}${fill[p]}</button>`}
    const star=x=>hid&&x.th?' ★':'';
    let enLine='';if(maxEn&&!done){const stage=enShow||(enTap%maxEn)+1,txt=stage===2?'Réponse : '+s.cl[1]:(s.cl[2]||s.cl[1]);enLine=`<button class="en ${enShow?'':'blur'}" data-a="en" aria-label="${enShow?'':'Afficher l\'anglais'}">${esc(txt)}</button>`}
    const clue=`<div class="clue"><button class="ib" data-a="pv" aria-label="Définition précédente">${I.back}</button><div class="ct"><button class="fr" data-a="tg"><b>${s.num}${s.dir?'↓':'→'}</b> ${esc(s.cl[0])}${star(s)}</button>${enLine}</div><button class="ib" data-a="nx" aria-label="Définition suivante">${I.next}</button></div>`;
    const ban=hid&&P.h?`<div class="banner">Mot caché : ${P.h}. Il relie les réponses marquées ★.</div>`:'';
    let body;const L=(arr,ti)=>`<h3>${ti}</h3>`+arr.map(x=>`<button data-a="jl" data-i="${all.indexOf(x)}" class="${x===s?'on':''} ${x.cells.every(q=>fill[q])?'dn':''}"><b>${x.num}</b> ${esc(x.cl[0])}${star(x)} <span class="muted">(${x.cells.length})</span></button>`).join('');
    if(list){body=`<div class="body" style="align-items:stretch"><div class="clist">${L(A,'Horizontalement')}${L(Dn,'Verticalement')}</div></div>`}
    else body=`<div class="body"><div class="xwrap"><div class="xg" style="--n:${n}">${cells}</div></div>${ban}</div><div class="xside clist">${L(A,'Horizontalement')}${L(Dn,'Verticalement')}</div>`+(done?`<div class="endbar"><div style="width:54px">${starTile(help?'blue':'gold')}</div><b class="tnum">${fmtT(t)}</b><button class="pill fill" data-a="lb" style="padding:14px 44px">Classement</button></div>`:clue+kbHtml(null,false));
    const side=$('.xside'),sTop=side?side.scrollTop:0;
    root.innerHTML=shell(`<span class="sp"></span><span id="xt" class="tnum" style="font-size:18px">${fmtT(t)}</span><span class="sp"></span>`+tool('ls',I.list,'Liste des définitions').replace('class="ib"','class="ib lsbtn"')+tool('aid',I.aid,'Aide')+tool('how',I.help,'Règles'),body,'xgame');
    const ns=$('.xside');if(ns&&ns.offsetParent){ns.scrollTop=sTop;const on=$('.xside button.on');if(on){const a=on.getBoundingClientRect(),b=ns.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)on.scrollIntoView({block:'nearest'})}}};
  const move=(d,stay)=>{const i=all.indexOf(slot());let j=i;for(let k=0;k<all.length;k++){j=(j+d+all.length)%all.length;if(stay||all[j].cells.some(q=>!fill[q]))break}const s=all[j];dir=s.dir;cur=s.cells.find(q=>!fill[q]);if(cur==null)cur=s.cells[0]};
  const check=()=>{if(done)return;for(let p=0;p<N;p++)if(sol[p]!=='#'&&!fill[p])return;for(let p=0;p<N;p++)if(sol[p]!=='#'&&fill[p]!==sol[p]){toast('Presque ! Il reste des erreurs.',2400);return}done=true;clearInterval(timer);save();confetti();toast('Bravo, grille terminée !',2400)};
  let hidSeen=hidden();
  V.key=e=>{if(!started||done||list)return false;const k=e.key,s=slot(),i=s.cells.indexOf(cur);
    if(/^[a-zA-Z]$/.test(k)){if(!rev.has(cur)){fill[cur]=k.toUpperCase();bad.delete(cur)}const nx=s.cells.slice(i+1).find(q=>!fill[q]);if(nx!=null)cur=nx;else if(s.cells.every(q=>fill[q]))move(1);else{const f=s.cells.find(q=>!fill[q]);if(f!=null)cur=f}
      save();check();draw();if(!hidSeen&&hidden()&&!done){hidSeen=true;toast('Mot caché : '+P.h,2800)}}
    else if(k==='Backspace'){if(fill[cur]&&!rev.has(cur))fill[cur]='';else if(i>0){cur=s.cells[i-1];if(!rev.has(cur))fill[cur]=''}bad.delete(cur);save();draw()}
    else if(k==='Tab'){move(e.shiftKey?-1:1,true);draw()}else if(k===' '||k==='Enter'){dir=1-dir;draw()}
    else if(k.startsWith('Arrow')){const dd={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[-n,1],ArrowDown:[n,1]}[k];if(dir!==dd[1])dir=dd[1];else{let q=cur+dd[0];const row=x=>(x/n)|0;while(q>=0&&q<N&&sol[q]==='#'&&(dd[1]||row(q)===row(cur)))q+=dd[0];if(q>=0&&q<N&&sol[q]!=='#'&&(dd[1]||row(q)===row(cur)))cur=q}draw()}
    else return false};
  acts.c=b=>{if(!started)return;const p=+b.dataset.p;if(p===cur)dir=1-dir;else cur=p;draw()};acts.pv=()=>{move(-1,true);draw()};acts.nx=()=>{move(1,true);draw()};acts.tg=()=>{dir=1-dir;draw()};
  acts.en=()=>{clearTimeout(enT);enTap=enTap%maxEn+1;enShow=enTap;draw();enT=setTimeout(()=>{enShow=0;const e=$('.clue .en');if(e&&alive)e.classList.add('blur')},4500)};
  V.onStart=()=>{if(!started){started=true;draw()}};acts.ls=()=>{if(!started)return;list=!list;draw()};acts.jl=b=>{const s=all[+b.dataset.i];dir=s.dir;cur=s.cells.find(q=>!fill[q]);if(cur==null)cur=s.cells[0];list=false;draw()};
  acts.how=()=>{if(started)save();howSheet(g.id,day,howto.x+(th?`<p><b>Titre du jour :</b> « ${esc(th.t)} »</p>`:''))};acts.lb=()=>{V.lbGame=g.id;V.lbDay=day;go('amis')};
  acts.aid=()=>{if(done||!started)return;const s=slot();const mk=(cells,reveal)=>{help=true;cells.forEach(q=>{if(reveal){if(fill[q]!==sol[q]){fill[q]=sol[q];rev.add(q)}bad.delete(q)}else if(fill[q]&&fill[q]!==sol[q])bad.add(q)})};const whole=[];for(let p=0;p<N;p++)if(sol[p]!=='#')whole.push(p);
    const fin=m=>{m.remove();save();check();draw()};
    modal(`<div class="menu"><button data-m="au">${auto?'Désactiver':'Activer'} la correction automatique</button><button data-m="vc">Vérifier la case</button><button data-m="vw">Vérifier le mot</button><button data-m="vg">Vérifier la grille</button><button data-m="rc">Révéler la case</button><button data-m="rw">Révéler le mot</button><button data-m="rg">Révéler la grille</button><button data-m="cl">Effacer la grille</button><button data-m="x">Annuler</button></div><p class="muted center" style="font-size:13px;margin-bottom:0">Avec une aide, l'étoile dorée devient bleue.</p>`,
     {au:(b,m)=>{auto=!auto;if(auto)help=true;fin(m)},vc:(b,m)=>{mk([cur]);fin(m)},vw:(b,m)=>{mk(s.cells);fin(m)},vg:(b,m)=>{mk(whole);fin(m)},rc:(b,m)=>{mk([cur],1);fin(m)},rw:(b,m)=>{mk(s.cells,1);fin(m)},rg:(b,m)=>{mk(whole,1);fin(m)},cl:(b,m)=>{for(const p of whole)if(!rev.has(p))fill[p]='';bad.clear();fin(m)}})};
  draw()}
function resultSheet(g,d,p){const pr=getP(g,d,p);if(!pr||!pr.st)return;const lv=lvOf(g,d,p),mine=getP(g,d),iDone=mine&&mine.st===2,k=starOf(g,pr),gm=GI[g];let body='';
  if(g==='mot'){const ans=D.mot.ans[lv][d][0],show=iDone||lv!==lvOf(g,d);body=`<div class="rgrid">${(pr.gs||[]).map(w=>{const sc=score(w,ans);return`<div>${[...w].map((ch,j)=>`<span class="rt" style="background:var(--${sc[j]})">${show?ch:''}</span>`).join('')}</div>`}).join('')}</div>`+(show?'':'<p class="muted center" style="font-size:14px">Les lettres restent cachées tant que vous n\'avez pas fini votre propre grille.</p>')}
  else if(g==='liens'){let t=[];D.liens[lv][d].forEach((grp,gi)=>grp.slice(1).forEach(()=>t.push(gi)));t=shuffle(t,rng(d*97+lv*13+5));body=`<div class="rgrid">${(pr.hist||[]).map(key=>`<div>${key.split(',').map(i=>`<span class="rt" style="background:var(--g${t[+i]})"></span>`).join('')}</div>`).join('')}</div><p class="muted center" style="font-size:14px">Chaque ligne est un essai, dans l'ordre.</p>`}
  else if(g==='ruche'){const H=hive(d),fw=pr.fw||[];body=`<div class="tally" style="grid-template-columns:1fr auto;margin:16px 0"><span>Rang</span><b>${RANKS[rankOf(d,lv,pr.sc|0)]}</b><span>Points</span><b>${pr.sc|0}</b><span>Mots trouvés</span><b>${fw.length}</b><span>Pangrammes</span><b>${fw.filter(w=>H._m.get(w)&&H._m.get(w).pg).length}</b></div>`}
  else{body=`<div class="tally" style="grid-template-columns:1fr auto;margin:16px 0"><span>Temps</span><b class="tnum">${pr.st===2?fmtT(pr.t|0):'en cours'}</b><span>Aide</span><b>${pr.help?'oui':'non'}</b></div>`}
  modal(`<div class="ahead" style="margin-bottom:6px">${av(p,'lg2')}<div><h2>${PL[p]} · ${gm.nm}</h2><p>${esc(cap(fmtD(d,{weekday:'long',day:'numeric',month:'long'})))} · niveau ${LV[lv]}</p></div></div><div style="display:flex;align-items:center;gap:12px;margin-top:10px"><b style="font-size:20px">${esc(resText(g,pr,d))}</b>${k?`<span style="width:34px">${starTile(k)}</span>`:''}</div>${body}`)}
// ---------- Amis ----------
function amis(){const maxD=clampDay();if(V.lbDay==null||V.lbDay>maxD)V.lbDay=maxD;const d=V.lbDay,g=V.lbGame;
  const rows=Object.keys(PL).map(p=>({p,pr:getP(g,d,p)})).sort((a,b)=>resVal(g,a.pr)-resVal(g,b.pr)||(a.p===S.me?-1:1));
  const tie=resVal(g,rows[0].pr)===resVal(g,rows[1].pr);
  let h=`<div class="scroll pg" style="padding-bottom:230px"><div class="wrap"><h1>Amis</h1><div class="nav"><button class="rd" data-a="dp" ${d<=0?'disabled':''} aria-label="Jour précédent">${I.back}</button><div class="box"><span><b>${esc(cap(fmtD(d,{weekday:'short'})).replace('.',''))}</b>, ${esc(fmtD(d,{day:'numeric',month:'short',year:'numeric'}))}</span></div><button class="rd" data-a="dn" ${d>=maxD?'disabled':''} aria-label="Jour suivant">${I.next}</button></div>
   <div class="lb"><h2>${GI[g].nm}</h2>`;
  rows.forEach((r,i)=>{const on=r.pr&&r.pr.st,st=starOf(g,r.pr);h+=`<${on?`button data-a="vw" data-p="${r.p}" aria-label="Voir le résultat de ${PL[r.p]}"`:'div'} class="lbr" style="${on?'':'opacity:'+(r.p===S.me?1:.55)}"><span class="n">${on?(tie?1:i+1):'•'}</span>${av(r.p,'lg2')}<span class="nm">${PL[r.p]}${r.p===S.me?' <span class="muted">(vous)</span>':''}</span>
    ${!on&&r.p===S.me?`<button class="play" data-a="pl">JOUER</button><button class="gi" data-a="pl" aria-label="Jouer">${I[g]}</button>`:`<span class="r">${esc(resText(g,r.pr,d))}</span>${st?`<span class="st">${starTile(st)}</span>`:''}${on?`<span class="chev">${I.next}</span>`:''}`}</${on?'button':'div'}>`});
  h+=`</div></div></div><div class="picker"><div class="pk">${G.map(x=>`<button data-a="lg" data-g="${x.id}" aria-label="${x.nm}" aria-pressed="${x.id===g}" style="${x.id===g?`background:var(--c-${x.id})`:''}">${I[x.id]}</button>`).join('')}</div><div class="pd">${G.map(x=>`<i class="${x.id===g?'on':''}"></i>`).join('')}</div></div>`;
  acts.dp=()=>{if(V.lbDay>0){V.lbDay--;render()}};acts.dn=()=>{if(V.lbDay<maxD){V.lbDay++;render()}};acts.lg=b=>{V.lbGame=b.dataset.g;render()};acts.pl=()=>openGame(g,d);acts.vw=b=>{if(b.dataset.p===S.me)openGame(g,d);else resultSheet(g,d,b.dataset.p)};return h}
// ---------- Moi ----------
function moi(){const maxD=clampDay();let h=`<div class="scroll pg"><div class="wrap"><div class="center"><button class="avbtn" data-a="ph" aria-label="Changer la photo de profil">${av(S.me,'big')}<span class="edit">✎</span></button><p class="hello">Bonjour, ${PL[S.me]}. Voici vos résultats.</p><button class="pill" style="padding:9px 20px;margin:8px 0 4px" data-a="who">Changer de joueur</button></div>
  <div class="set"><h3>Mon niveau de français</h3><div class="seg">${LV.map((l,i)=>`<button data-a="lv" data-v="${i}" aria-pressed="${i===myLv()}">${l}</button>`).join('')}</div><p class="muted" style="font-size:13px;margin:8px 0 0">S'applique aux parties pas encore commencées.</p></div>`;
  for(const x of[GI.ruche,GI.mot,GI.liens,GI.grande,GI.midi,GI.mini]){const ps=[];for(let i=0;i<=maxD;i++){const p=getP(x.id,i);if(p&&p.st)ps.push(p)}let nums;
    if(x.id==='ruche')nums=[[ps.length,'Ruches'],[ps.reduce((a,p)=>a+(p.fw?p.fw.length:0),0),'Mots'],[ps.reduce((a,p)=>a+(p.pg|0),0),'Pangrammes'],[ps.filter(p=>p.win).length,'Génie']];
    else if(x.n){const dn=ps.filter(p=>p.st===2),ts=dn.map(p=>p.t|0);nums=[[dn.length,'Terminées'],[dn.filter(p=>!p.help).length,'Étoiles d\'or'],[ts.length?fmtT(Math.min(...ts)):'—','Record'],[ts.length?fmtT(Math.round(ts.reduce((a,b)=>a+b,0)/ts.length)):'—','Moyenne']]}
    else{const dn=ps.filter(p=>p.st===2),w=dn.filter(p=>p.win).length;let maxS=0,run=0;for(let i=0;i<=maxD;i++){const p=getP(x.id,i);if(p&&p.st===2&&p.win){run++;if(run>maxS)maxS=run}else if(!(i===maxD&&(!p||p.st<2)))run=0}
      nums=[[dn.length,'Parties'],[dn.length?Math.round(100*w/dn.length)+'%':'—','Réussite'],[run,'Série en cours'],[maxS,'Meilleure série']]}
    h+=`<div class="stat" style="background:var(--c-${x.id})"><div class="sh"><h2>${x.nm}</h2><div class="si">${I[x.id]}</div></div><div class="nums">${nums.map(([v,l])=>`<div><b class="tnum">${v}</b><span>${l}</span></div>`).join('')}</div></div>`}
  let tl='';for(const x of G){let a=0,b=0;for(let i=0;i<=maxD;i++){const pa=getP(x.id,i,'arno'),pb=getP(x.id,i,'ty'),fa=pa&&(pa.st===2||(x.id==='ruche'&&pa.st)),fb=pb&&(pb.st===2||(x.id==='ruche'&&pb.st));if(!fa&&!fb)continue;const va=fa?resVal(x.id,pa):1e9,vb=fb?resVal(x.id,pb):1e9;if(va<vb)a++;else if(vb<va)b++}tl+=`<span>${x.nm}</span><b>${a}</b><b>${b}</b>`}
  h+=`<div class="set"><h3>Journées gagnées cette saison</h3><div class="tally"><span></span><b>Arno</b><b>Ty</b>${tl}</div></div>
  ${V.deskState==='available'||(V.deskState==='installed'&&V.desk&&V.desk.install.open)?`<div class="set"><h3>Application de bureau</h3><div style="display:flex;align-items:center;gap:14px"><img src="appicon.png" alt="" style="width:56px;height:56px;flex:none"><div style="flex:1"><p style="margin:0 0 10px;font-size:14.5px">${V.deskState==='installed'?'Jeux de mots est installé sur cet ordinateur.':'Installez Jeux de mots comme une application, avec sa propre fenêtre et son icône.'}</p><button class="pill" data-a="inst" style="padding:10px 20px">${V.deskState==='installed'?'Ouvrir l\'application':'Installer l\'application'}</button></div></div></div>`:''}
  <div class="set"><h3>Clavier</h3><div class="seg">${['qwerty','azerty'].map(k=>`<button data-a="kb" data-v="${k}" aria-pressed="${S.kb===k}">${k.toUpperCase()}</button>`).join('')}</div></div>
  <div class="set"><h3>Apparence</h3><div class="seg">${[['auto','Automatique'],['light','Clair'],['dark','Sombre']].map(([k,l])=>`<button data-a="th" data-v="${k}" aria-pressed="${S.theme===k}">${l}</button>`).join('')}</div></div>
  ${inClaude?'':`<div class="set"><h3>Synchronisation</h3><p style="font-size:14.5px;margin:0 0 10px">${ghOn()?`Dépôt <b>${esc(GH.repo)}</b>. ${ghState.err?'<span style="color:var(--bad)">Problème : '+esc(ghState.err)+'</span>':ghState.last?'Dernière synchro à '+new Date(ghState.last).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'.':'Synchro en cours…'}`:'Pas encore configurée : la progression reste sur cet appareil et le classement ne voit pas l\'autre joueur.'}</p><div class="row" style="justify-content:flex-start"><button class="pill" data-a="ghset">${ghOn()?'Modifier':'Configurer'}</button>${ghOn()?'<button class="pill" data-a="ghnow">Synchroniser maintenant</button>':''}</div></div>`}
  <p class="muted center" style="font-size:13px;${inClaude?'':'display:none'}">${dbState==='ok'?'Progression enregistrée et synchronisée.':dbState==='err'?'Synchronisation indisponible : progression gardée sur cet appareil.':'Progression gardée sur cet appareil ; synchronisation en attente.'}</p><div class="center"><claude-share></claude-share></div></div></div>`;
  acts.ph=()=>{const has=okPh(S.prof[S.me].ph);const m=modal(`<h2>Photo de profil</h2><div class="center" style="margin:12px 0 20px;display:flex;justify-content:center">${av(S.me,'big')}</div><div class="menu"><label class="pickph" tabindex="0">Choisir une photo<input type="file" accept="image/*" id="phin" hidden></label>${has?'<button data-m="rm">Retirer la photo</button>':''}</div><p class="muted center" style="font-size:13px">La photo est recadrée en carré, réduite, et visible par vous deux.</p>`,{rm:(b,mm)=>{S.prof[S.me].ph='';profChanged();mm.remove();render()}});
    $('#phin',m).addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{S.prof[S.me].ph=await shrink(f);profChanged();m.remove();render();toast('Photo mise à jour')}catch(err){toast('Impossible de lire cette image')}})};
  acts.inst=()=>{const d=V.desk;if(!d||!d.install)return;const p=V.deskState==='installed'&&d.install.open?d.install.open():d.install.request();p.then(r=>{if(r==='installed'){V.deskState='installed';toast('Installation lancée');render()}else if(r==='failed'||r==='unavailable')toast('Installation impossible ici')}).catch(()=>toast('Installation impossible ici'))};
  acts.ghset=()=>ghSheet();acts.ghnow=async()=>{toast('Synchronisation…');await ghPull();await ghPush();render();toast(ghState.err?'Problème : '+ghState.err:'À jour')};
  acts.who=()=>whoModal();acts.lv=b=>{S.prof[S.me].lv=+b.dataset.v;profChanged();render()};acts.kb=b=>{S.kb=b.dataset.v;saveLocal();render()};acts.th=b=>{S.theme=b.dataset.v;saveLocal();applyTheme();render()};return h}
// ---------- render ----------
function render(){acts={};acts.back=()=>go('jouer');if(!D)return;if(!S.me){root.innerHTML=`<div class="scroll"><div class="mast"><div class="wm"><span class="logo">${I.mini}</span><span class="vr"></span><span>Jeux de mots</span></div></div></div>`;if(!$('.modal'))whoModal(true);return}
  if(V.game){const g=GI[V.game];if(g.id==='mot')gMot(V.day);else if(g.id==='liens')gLiens(V.day);else if(g.id==='ruche')gRuche(V.day);else gX(g,V.day);if(V.splash)showSplash();return}
  V.key=null;const sc=$('.scroll'),keep=sc&&root.dataset.tab===V.tab?sc.scrollTop:0;const body=V.tab==='amis'?amis():V.tab==='moi'?moi():home();acts.tab=b=>go(b.dataset.t);
  root.innerHTML=body+`<nav class="tabs" aria-label="Navigation">${[['jouer','Jouer',`<span class="ti">${I.play}</span>`],['amis','Amis',`<span class="ti">${I.amis}</span>`],['moi','Moi',`${av(S.me)}`]].map(([t,l,ic])=>`<button data-a="tab" data-t="${t}" ${V.tab===t?'aria-current="page"':''}>${ic}${l}</button>`).join('')}</nav>`;
  root.dataset.tab=V.tab;if(keep)$('.scroll').scrollTop=keep}
let lastDay=null;setInterval(()=>{const t=todayIdx();if(lastDay!=null&&t!==lastDay&&!V.game&&!$('.modal'))render();lastDay=t},20000);
window.addEventListener('pagehide',()=>{if(V.cleanup)V.cleanup()});
applyTheme();
fetch('data.json').then(r=>r.json()).then(j=>{D=j;D.valid=new Set(j.mot.valid.match(/.{5}/g));lastDay=todayIdx();
  const h=(location.hash||'').slice(1);if(GI[h]&&S.me)openGame(h,clampDay());else{if(h==='amis'||h==='moi')V.tab=h;render()}initDb();initDesktop();if(ghOn())ghPull().then(()=>ghPush())})
 .catch(()=>{root.innerHTML=`<div class="scroll"><div class="note">Impossible de charger les grilles. Rechargez la page.</div></div>`});
})();
