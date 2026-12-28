import { buildModel, buildInterior, dot, circle, loopPose, dressTracks,rigFlight } from './engine/models.js';
import { INTERIOR, NO_INTERIOR } from './data/plans.js';
import { build, insert, view, paint, surface } from './engine/render.js';
import { initMenu, KINDS } from './menu.js';
import { INFO, FAMILY, slug, single, nation, NATION_WORDS, ORDER, fullName, armament, plain, matches } from './data/tanks.js';
import { fillSheet } from './sheet.js';
import { initListe } from './liste.js';
import { initStats } from './stats.js';
import { timeline } from './timeline.js';

const cache={};
let key='willie',male=false,model;
function load(){
  const id=single(key)?key:key+(male?'M':'F');
  model=cache[id]||(cache[id]={faces:buildModel(key,male)});
}
load();

// Poses : angles réels [direction, site] de chaque articulation (positif = vers la gauche du véhicule, tube vers le haut).
// Le curseur donne l'angle réel ; le modèle est dessiné à l'angle j.rest (tube à plat, sauf pièces dessinées relevées) et démarre au milieu de la plage.
const poses=new Map(),UP=[0,1,0],rad=Math.PI/180;
const mid=lim=>lim?(lim[0]+lim[1])/2:0,inRange=(v,lim)=>lim?Math.min(lim[1],Math.max(lim[0],v)):0;
// angle dessiné de chaque articulation : direction 0, site j.rest, sinon milieu de la plage
const drawn=j=>j.rest??mid(j.pitch),home=j=>[inRange(0,j.yaw),inRange(drawn(j),j.pitch)];
let roll=0,version=0;               // roll : longueur de chenille défilée, en unités du modèle
const rodrigues=(v,k,a)=>{
  const c=Math.cos(a),s=Math.sin(a),d=dot(k,v),x=[k[1]*v[2]-k[2]*v[1],k[2]*v[0]-k[0]*v[2],k[0]*v[1]-k[1]*v[0]];
  return v.map((u,i)=>u*c+x[i]*s+k[i]*d*(1-c));
};
// Les joints vont du plus intérieur au plus extérieur ; dans un joint, le site précède la direction
function articulate(pts,n,rig){
  for(const j of rig){
    const [yaw,b]=poses.get(j.id)||home(j),pitch=j.yawOnly?0:b-drawn(j);
    if(!yaw&&!pitch)continue;
    const turn=v=>rodrigues(pitch?rodrigues(v,j.axis,pitch*rad):v,UP,yaw*rad);
    pts=pts.map(p=>turn(p.map((v,i)=>v-j.pivot[i])).map((v,i)=>v+j.pivot[i]));
    n=turn(n);
  }
  return{pts,n};
}
// Pedrail : chaque patin est un bloc rigide qu’on déplace et tourne le long de sa boucle
function walked(f){
  const {loop,s,half}=f.walk,a=loopPose(loop,s,-1,half),b=loopPose(loop,s+roll,-1,half);
  const turn=(x,y)=>{const u=x*a.t[0]+y*a.t[1],v=x*a.n[0]+y*a.n[1];return[u*b.t[0]+v*b.n[0],u*b.t[1]+v*b.n[1]]};
  return{pts:f.pts.map(([x,y,z])=>{const q=turn(x-a.b[0],y-a.b[1]);return[b.b[0]+q[0],b.b[1]+q[1],z]}),n:[...turn(f.n[0],f.n[1]),f.n[2]]};
}
// Vol : pale qui tourne autour de l’axe de l’hélice, ou bord de fuite qui se braque en douceur
function flown(f){
  if(f.prop){
    const [cy,cz]=f.prop,c=Math.cos(roll/14),s=Math.sin(roll/14),turn=(y,z)=>[y*c-z*s,y*s+z*c];
    return{pts:f.pts.map(([x,y,z])=>{const [a,b]=turn(y-cy,z-cz);return[x,cy+a,cz+b]}),n:[f.n[0],...turn(f.n[1],f.n[2])]};
  }
  const {a,b,axis,s,w}=f.ctl,k=Math.tan(Math.sin(roll/w)*.22*s),past=p=>Math.max(0,p[0]-a-b*Math.abs(p[2])),pts=f.pts.map(p=>p.map((v,i)=>i===axis?v+past(p)*k:v));
  // normale recalculée (Newell), dans le même sens qu’au repos
  const n=[0,0,0];pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];n[0]+=(p[1]-q[1])*(p[2]+q[2]);n[1]+=(p[2]-q[2])*(p[0]+q[0]);n[2]+=(p[0]-q[0])*(p[1]+q[1])});
  const l=Math.hypot(...n)*(dot(n,f.n)<0?-1:1)||1;
  return{pts,n:n.map(v=>v/l)};
}
// Patins : la bande claire glisse le long de la face et reboucle ; roues : le décor tourne autour de l'axe
function rolled(f){
  if(f.slide){
    const [a,b,c,d,k,n,wind]=f.slide,pitch=Math.hypot(...b.map((v,i)=>v-a[i]))/n;
    let lo=(((k+roll/pitch*wind)%n)+n)%n+.2,hi=lo+.5;
    if(lo>=n){lo-=n;hi-=n}
    lo/=n;hi=Math.min(hi,n)/n;
    const at=(t,u)=>a.map((v,i)=>(v+(b[i]-v)*t)*(1-u)+(d[i]+(c[i]-d[i])*t)*u);
    return[at(lo,.06),at(hi,.06),at(hi,.94),at(lo,.94)];
  }
  const [cx,cy,r]=f.spin,cs=Math.cos(roll/r),sn=Math.sin(roll/r);
  return f.pts.map(([x,y,z])=>[cx+(x-cx)*cs-(y-cy)*sn,cy+(x-cx)*sn+(y-cy)*cs,z]);
}
let tree,built='',still='',fixed,movers=[];
// Chenilles en volume, calculées une fois par modèle
const shown=t=>(model.ex??=[])[+!!t]??=rigFlight(dressTracks(model.faces,key,!!t),key);
const flying=()=>shown(0).some(f=>f.prop);
function rebuild(t){
  const key=t+':'+version+':'+roll+(roll?':'+yaw+':'+pitch+':'+sheet:'');
  if(key===built)return;built=key;
  const posed=f=>{
    let pts=roll&&(f.slide||f.spin)?rolled(f):f.pts,n=f.n;
    if(roll&&f.walk)({pts,n}=walked(f));
    if(roll&&(f.prop||f.ctl))({pts,n}=flown(f));
    if(roll&&f.spin&&!f.decal){const c=Math.cos(roll/f.spin[2]),q=Math.sin(roll/f.spin[2]);n=[n[0]*c-n[1]*q,n[0]*q+n[1]*c,n[2]]}
    if(f.rig)({pts,n}=articulate(pts,n,f.rig));
    pts=pts.map(p=>p.map((v,i)=>v+f.move[i]*t));
    return{...f,pts,n,d:dot(n,pts[0])};
  };
  // Le fixe n’est trié qu’une fois ; en roulant, seules les pièces mobiles (et les détails de leurs faces) sont reclassées
  const base=t+':'+version+':'+!!roll;
  if(base!==still){
    still=base;
    const list=shown(t),hot=new Set(list.filter(f=>f.decal&&(f.slide||f.spin||f.ctl)).map(f=>f.of));
    const moves=f=>roll&&(f.walk||f.slide||f.spin||f.prop||f.ctl||(f.decal&&(hot.has(f.of)||f.of.prop||f.of.ctl)));
    movers=list.filter(moves);fixed=build(list.filter(f=>!moves(f)).map(posed));
  }
  // les mobiles de dos ne seraient pas dessinées (view) : inutile de les trier
  const a=yaw*Math.PI/180,p=pitch*Math.PI/180,V=[-Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p)];
  tree=insert(fixed,movers.map(posed).filter(f=>sheet||dot(f.n,V)>1e-4),2);
}

// Intérieur : refait à chaque changement de pose, pour que les armes (et leur partie intérieure) suivent leurs articulations
function insideTree(){
  if(!model.inFaces)model.inFaces=buildInterior(key,model.faces);
  const stamp=version+':'+explode;
  if(model.inVer!==stamp){
    model.inVer=stamp;
    model.in=build(model.inFaces.map(f=>{
      let pts=f.pts,n=f.n;
      if(f.rig)({pts,n}=articulate(pts,n,f.rig));
      if(f.ex)pts=pts.map(p=>p.map((v,i)=>v+f.ex[i]*explode));
      return{...f,pts,n,d:dot(n,pts[0])};
    }));
  }
  return model.in;
}
const svg=document.getElementById('s');   // un canvas
let yaw=35,pitch=20,zoom=1,spinning=false,pending=false;
let explode=0,sheet=false,pan=[0,0],inside=false;
function bounds(t){
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  const add=(f,move)=>{for(const p of f.pts)p.forEach((v,i)=>{const q=v+move[i]*t;lo[i]=Math.min(lo[i],q);hi[i]=Math.max(hi[i],q)})};
  for(const f of shown(t))add(f,f.move);
  if(inside&&t)for(const f of model.inFaces||[])add(f,f.ex||f.move);   // l’intérieur éclaté doit tenir dans le cadre
  return{lo,hi};
}
function render(){
  pending=false;
  const W=svg.clientWidth,H=svg.clientHeight;
  if(!W||!H)return;
  let out='';
  const muted=getComputedStyle(svg).getPropertyValue('--muted').trim();
  if(sheet){
    // Mise en page d'un plan : côté, dessus, puis avant et arrière
    rebuild(0);
    const {lo,hi}=bounds(0),G=100;
    const lx=hi[0]-lo[0],ly=hi[1]-lo[1],zh=Math.max(hi[2],-lo[2]),mx=(lo[0]+hi[0])/2;
    const col=Math.max(zh+40,lx/4),width=Math.max(lx,2*(col+zh))+60,height=2*ly+2*zh+3*G;
    const k=Math.min(W/width,H/(height+80))*zoom;
    const X=x=>W/2+pan[0]+(x-mx)*k,Y=y=>H/2+pan[1]+(y+20-height/2)*k;
    const topY=ly+G+zh,endY=ly+2*zh+2*G+hi[1];
    for(const [name,a,p,x,y,tx,ty] of [
      ['Côté',0,0,0,hi[1],mx,ly+G*.6],
      ['Dessus',0,90,0,topY,mx,topY+zh+G*.6],
      ['Avant',90,0,mx-col,endY,mx-col,height-G*.4],
      ['Arrière',-90,0,mx+col,endY,mx+col,height-G*.4]]){
      out+=view(a,p,k,X(x),Y(y),tree,key);
      out+='<text x="'+X(tx)+'" y="'+Y(ty)+'" text-anchor="middle" fill="'+muted+'">'+name+'</text>';
    }
  }else{
    rebuild(explode);
    const {lo,hi}=bounds(explode),c=lo.map((v,i)=>(v+hi[i])/2),lx=hi[0]-lo[0];
    const k=Math.min(W/(lx*1.12+60),H/(Math.max(lx*.4+420,(hi[1]-lo[1])*1.15+(hi[2]-lo[2])*.35)+250*explode))*zoom;
    const a=yaw*Math.PI/180,p=pitch*Math.PI/180;
    const sx=Math.cos(a)*c[0],sy=Math.sin(a)*Math.sin(p)*c[0]+Math.cos(p)*c[1];
    const ox=W/2-sx*k,oy=H/2+sy*k;
    if((pitch>2||roll)&&!(roll&&flying())){   // en vol : ni ombre ni traits au sol
      // Ombre au sol
      const base=bounds(0),mx=(base.lo[0]+base.hi[0])/2,rx=(base.hi[0]-base.lo[0])*.56,rz=Math.max(base.hi[2],-base.lo[2])*1.15,gy=base.lo[1]-6;
      const ring=circle(1,40,(u,v)=>{const q=[mx+u*rx,gy,v*rz];return(ox+(Math.cos(a)*q[0]+Math.sin(a)*q[2])*k).toFixed(1)+' '+(oy-(Math.sin(a)*Math.sin(p)*q[0]+Math.cos(p)*q[1]-Math.cos(a)*Math.sin(p)*q[2])*k).toFixed(1)});
      if(pitch>2)out='<path d="M'+ring.join('L')+'Z" fill="#000" opacity=".16"/>';
      if(roll){
        // Traits au sol qui reculent quand le véhicule avance (l'avant est vers -x)
        const span=(base.hi[0]-base.lo[0])*1.3,step=span/10,pr=(x,z)=>(ox+(Math.cos(a)*x+Math.sin(a)*z)*k).toFixed(1)+' '+(oy-(Math.sin(a)*Math.sin(p)*x+Math.cos(p)*gy-Math.cos(a)*Math.sin(p)*z)*k).toFixed(1);
        let marks='';
        for(const z of [-rz*.8,rz*.8])for(let i=0;i<10;i++){const x=mx-span/2+(((i*step+roll)%span)+span)%span;marks+='M'+pr(x,z)+'L'+pr(Math.min(x+step*.4,mx+span/2),z)}
        out+='<path d="'+marks+'" fill="none" stroke="'+muted+'" stroke-width="2" stroke-linecap="round"/>';
      }
    }
    if(inside){
      // Rayons X : l'intérieur plein dessous, la coque par-dessus en transparence
      const tin=insideTree();
      out+=tin?view(yaw,pitch,k,ox,oy,tin,key):'';
      out+=view(yaw,pitch,k,ox,oy,tree,key,true);
    }else out+=view(yaw,pitch,k,ox,oy,tree,key);
  }
  paint(surface(svg,W,H),out);
}
const draw=()=>{if(!pending){pending=true;requestAnimationFrame(render)}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const setZoom=z=>{zoom=clamp(z,.4,5);draw()};
const spinBtn=document.getElementById('spin'),sheetBtn=document.getElementById('sheet'),slider=document.getElementById('explode');
function setSheet(on){if(on&&inside)setInside(false);sheet=on;pan=[0,0];zoom=1;sheetBtn.setAttribute('aria-pressed',on);if(on){setSpin(false);slider.value=0;explode=0}draw()}
sheetBtn.onclick=()=>setSheet(!sheet);
const insideBtn=document.getElementById('inside'),insideNote=document.getElementById('insideNote');
function setInside(on){
  inside=on;insideBtn.setAttribute('aria-pressed',on);if(on&&sheet)setSheet(false);
  insideNote.textContent=on?(INTERIOR.has(key)?'Intérieur d’après les sources de la fiche.':'Intérieur estimé : gabarit de la coque et place du moteur connus, cotes et aménagements supposés.'):'';
  draw();
}
insideBtn.onclick=()=>setInside(!inside);
slider.oninput=()=>{if(sheet)setSheet(false);explode=slider.value/100;draw()};
function setSpin(on){if(on&&sheet)setSheet(false);spinning=on;spinBtn.setAttribute('aria-pressed',on);if(on)requestAnimationFrame(tick)}
function tick(){if(!spinning)return;yaw+=.4;render();requestAnimationFrame(tick)}
spinBtn.onclick=()=>setSpin(!spinning);
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{setSpin(false);if(sheet)setSheet(false);[yaw,pitch]=b.dataset.v.split(',').map(Number);draw()});
document.getElementById('plus').onclick=()=>setZoom(zoom*1.25);
document.getElementById('minus').onclick=()=>setZoom(zoom/1.25);
const ptr=new Map();
svg.onpointerdown=e=>{setSpin(false);svg.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY])};
svg.onpointermove=e=>{
  const old=ptr.get(e.pointerId);if(!old)return;
  const other=[...ptr].find(([id])=>id!==e.pointerId);
  ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(other){
    const o=other[1],d0=Math.hypot(old[0]-o[0],old[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);
    if(d0>0)setZoom(zoom*d1/d0);
  }else if(sheet){
    pan[0]+=e.clientX-old[0];pan[1]+=e.clientY-old[1];draw();
  }else{
    yaw+=(e.clientX-old[0])*.5;pitch=clamp(pitch+(e.clientY-old[1])*.5,-90,90);draw();
  }
};
svg.onpointerup=svg.onpointercancel=e=>ptr.delete(e.pointerId);
svg.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.001))},{passive:false});
svg.onkeydown=e=>{
  const m={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
  if(m&&!sheet){e.preventDefault();yaw+=m[0];pitch=clamp(pitch+m[1],-90,90);draw()}
};
addEventListener('resize',draw);
// Commandes des éléments mobiles : choix de l'élément, puis direction et site dans ses limites
const aimBox=document.getElementById('aim'),partSel=document.getElementById('part'),rollBtn=document.getElementById('roll');
const sliders=[[document.getElementById('yaw'),'yaw'],[document.getElementById('pitch'),'pitch']];
const joints=()=>(model.faces.joints||[]).filter((j,i,all)=>all.findIndex(o=>o.id===j.id)===i);  // les roues avant partagent une commande
function setupAim(){
  poses.clear();version++;roll=0;setRoll(false);
  for(const j of joints())poses.set(j.id,home(j));
  aimBox.hidden=!joints().length;
  partSel.replaceChildren(...joints().map(j=>new Option(j.label,j.id)));
  rollBtn.hidden=speed.parentElement.hidden=!shown(0).some(f=>f.slide||f.spin||f.walk||f.prop);
  rollBtn.textContent=flying()?'Voler':'Rouler';   // les patins n’existent qu’à l’affichage
  pickPart();
}
function pickPart(){
  const j=joints().find(j=>j.id===+partSel.value);
  if(!j)return;
  sliders.forEach(([el,axis],i)=>{
    const t=drive(j,axis),lim=t&&t[axis];
    el.parentElement.hidden=!lim;
    if(!lim)return;
    [el.min,el.max]=lim;el.value=poses.get(t.id)[i];el.nextElementSibling.value=el.value+'°';
  });
  document.getElementById('limits').textContent='Limites : '+(j.carrier&&j.carrier.yaw?'direction = celle de « '+j.carrier.label+' » ('+j.carrier.src+')'+(j.pitch?' / site : '+j.src:''):j.src);
}
// Joint qui porte l'axe demandé : l'élément lui-même, ou la tourelle qui dirige l'arme montée sous mantelet
const drive=(j,axis)=>j[axis]?j:axis==='yaw'&&j.carrier&&j.carrier.yaw?j.carrier:null;
partSel.onchange=pickPart;
sliders.forEach(([el],i)=>el.oninput=()=>{
  const t=drive(joints().find(j=>j.id===+partSel.value),sliders[i][1]),p=poses.get(t.id);p[i]=+el.value;
  el.nextElementSibling.value=el.value+'°';version++;draw();
});
document.getElementById('rest').onclick=()=>{
  for(const j of joints())poses.set(j.id,home(j));
  version++;pickPart();draw();
};
let rolling=false;
const speed=document.getElementById('speed');
function setRoll(on){rolling=on;rollBtn.setAttribute('aria-pressed',on);if(on)requestAnimationFrame(t=>{last=t;rollTick(t)})}
// Vitesse en unités du modèle par seconde, indépendante de la cadence d'affichage ; négative = marche arrière
let last=0;
function rollTick(now){
  if(!rolling)return;
  roll+=speed.value*6*Math.min(now-last,50)/1000;last=now;draw();requestAnimationFrame(rollTick)
}
rollBtn.onclick=()=>setRoll(!rolling);
const input=document.getElementById('search'),list=document.getElementById('list');
const VERSIONS=Object.keys(INFO).flatMap(m=>(single(m)?[false]:[true,false]).map(male=>{
  const name=fullName(m,male),arms=armament(m,male);
  return{m,male,name,arms,words:plain(name+' '+INFO[m][2]+' '+NATION_WORDS[nation(m)]+' '+arms.replace(/\d+/g,'')).split(/[^a-z0-9*]+/).filter(Boolean)};
}));
VERSIONS.sort((a,b)=>ORDER.indexOf(nation(a.m))-ORDER.indexOf(nation(b.m)));
const current=()=>VERSIONS.find(v=>v.m===key&&(single(key)||v.male===male));
let found=[],active=0;
function fill(q){
  found=VERSIONS.filter(v=>matches(v,q));
  active=Math.max(0,found.indexOf(current()));
  let group='';
  list.innerHTML=found.length?found.map((v,i)=>{
    const n=nation(v.m),head=n===group?'':'<li class="group" role="presentation">'+n+'</li>';group=n;
    return head+'<li id="o'+i+'" role="option" data-i="'+i+'" aria-selected="'+(v===current())+'">'+v.name+'<small>'+v.arms+'</small></li>';
  }).join(''):'<li class="none">Aucune version ne correspond.</li>';
  mark();
}
function mark(){
  list.querySelectorAll('[data-i]').forEach(li=>li.classList.toggle('active',+li.dataset.i===active));
  const el=list.querySelector('.active');
  if(el){input.setAttribute('aria-activedescendant',el.id);if(active===0)list.scrollTop=0;else el.scrollIntoView({block:'nearest'})}
  else input.removeAttribute('aria-activedescendant');
}
function open(q){list.hidden=false;input.setAttribute('aria-expanded','true');fill(q)}
function close(){list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');input.value=current().name}
function choose(i){const v=found[i];if(!v)return;history.replaceState(null,'','#'+slug(v));route();close();input.blur()}
input.onfocus=()=>{input.select();open('')};
input.onclick=()=>{if(list.hidden){input.select();open('')}};
input.oninput=()=>{open(input.value);active=0;mark()};
input.onblur=close;
input.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    if(list.hidden)return open('');
    if(found.length){active=(active+(e.key==='ArrowDown'?1:-1)+found.length)%found.length;mark()}
  }else if(e.key==='Enter'){e.preventDefault();if(!list.hidden)choose(active)}
  else if(e.key==='Escape'){e.preventDefault();close()}
};
list.onmousedown=e=>e.preventDefault();
list.onclick=e=>{const li=e.target.closest('[data-i]');if(li)choose(+li.dataset.i)};
const toggle=document.getElementById('toggle');
toggle.onmousedown=e=>e.preventDefault();
toggle.onclick=()=>{if(list.hidden){if(document.activeElement===input)open('');else input.focus()}else input.blur()};
// courbe des véhicules du catalogue par année, du plus ancien au plus récent
const YEARS=Object.values(INFO).map(v=>v[1]).filter(Boolean),Y0=Math.min(...YEARS),Y1=Math.max(...YEARS);
const PER_YEAR=[];for(const y of YEARS)PER_YEAR[y-Y0]=(PER_YEAR[y-Y0]||0)+1;
function show(){
  load();built='';pan=[0,0];zoom=1;setupAim();setInside(false);insideBtn.hidden=NO_INTERIOR.has(key);
  const title=fullName(key,male);
  document.getElementById('name').textContent=title;
  document.getElementById('arms').textContent=nation(key)+' · '+armament(key,male);
  input.value=title;
  timeline(document.getElementById('time'),PER_YEAR,Y0,Y1,INFO[key][1]||null);
  svg.setAttribute('aria-label','Modèle 3D : '+title);
  fillSheet(document.querySelector('#info dl'),current());
  document.getElementById('info').hidden=false;
  document.getElementById('back').href='#famille/'+(FAMILY[key]||key);
  document.title=title;
  draw();
}

const accueil=document.getElementById('accueil'),menu=document.getElementById('menu'),viewer=document.getElementById('viewer');
const family=document.getElementById('family'),liste=document.getElementById('liste'),soldats=document.getElementById('soldats'),stats=document.getElementById('stats'),scroll=new Map();
let familyId,lastMenu=sessionStorage.getItem('lastMenu'),lastSoldats=sessionStorage.getItem('lastSoldats');
initListe(liste);
initStats(stats,VERSIONS,KINDS);
const showFamily=initMenu(VERSIONS,matches);
function route(){
  if(location.hash==='#armes'){lastMenu=null;location.replace('#vehicules/all/armement');return}   // liste des armes = le menu, filtré
  const v=VERSIONS.find(v=>'#'+slug(v)===location.hash);
  const onMenu=location.hash.startsWith('#vehicules'),onSoldats=location.hash.startsWith('#soldats'),onListe=location.hash==='#liste',onStats=location.hash==='#stats';
  const id=location.hash.startsWith('#famille/')?location.hash.slice(9):location.hash.startsWith('#armes/')||location.hash.startsWith('#soldat/')||location.hash.startsWith('#munition/')?location.hash.slice(1):'';
  for(const page of [accueil,menu,family,liste,soldats,stats])if(!page.hidden)scroll.set(page,page.scrollTop);
  if(id&&id!==familyId&&showFamily(id)){familyId=id;scroll.delete(family)}
  const onFamily=!v&&!!id&&id===familyId;
  viewer.hidden=!v;family.hidden=!onFamily;liste.hidden=!onListe;soldats.hidden=!onSoldats||!!v;stats.hidden=!onStats;menu.hidden=!onMenu||!!v;accueil.hidden=!!v||onMenu||onSoldats||onFamily||onListe||onStats;
  if(onMenu&&!v){const[,n,d]=location.hash.split('/').map(s=>s&&decodeURIComponent(s));if(location.hash!==lastMenu)showFamily.preset(n==='all'?'':n||'',({'blindé':'Blindé',armement:'Armement',aerien:'Aérien',naval:'Naval'})[d]||'');sessionStorage.setItem('lastMenu',lastMenu=location.hash)}
  if(onSoldats&&!v&&location.hash!==lastSoldats){const n=decodeURIComponent(location.hash.split('/')[1]||'');initMenu.soldats(n==='all'?'':n,'');sessionStorage.setItem('lastSoldats',lastSoldats=location.hash)}
  for(const page of [accueil,menu,family,liste,soldats,stats])if(!page.hidden)page.scrollTop=scroll.get(page)||0;
  if(v){key=v.m;male=v.male;show();return}
  setSpin(false);
  document.title=onFamily?family.querySelector('h1').textContent:onSoldats?'Soldats et uniformes':onListe?'Liste des véhicules':onStats?'Statistiques':'Encyclopédie militaire';
}
addEventListener('hashchange',route);
route();
