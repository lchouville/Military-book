// Géométrie des modèles 3D (récupérée de l'artefact « Chars en 3D »).
import { EXTRA, INFO, nation } from '../data/tanks.js';
import { uniform, outfit, eras } from '../data/uniforms.js';
import { loadout, arc, WEAPONS } from '../data/weapons.js';
import { ARMS3D } from '../data/arms3d.js';
import { clearance } from './clearance.js';

const P=(x,y,z)=>[x-720,260-y,z];
const faces=[];
let move=[0,0,0];
// Articulations du modèle en cours : une face porte la liste des joints qui la déplacent, du plus intérieur au plus extérieur
let JOINTS=[],KEY='',MALE=false;
const tag=(from,j)=>{for(const f of faces.slice(from))f.rig=[...(f.rig||[]),j];JOINTS.push(j)};
// Tourelle ou coupole : tourne autour d'un axe vertical passant par pivot
// Élément qui bascule d'avant en arrière autour d'un axe horizontal
const tilt=(from,label,pivot,pitch,src)=>{if(KEY)tag(from,{id:JOINTS.length,label,pivot,axis:[0,0,1],yaw:null,pitch,src})};
const srcOf=j=>[j.yaw&&j.yawSrc,j.pitch&&j.pitchSrc].filter(Boolean).join(' / ');
const turn=(from,label,pivot,yaw,src)=>{
  // Une arme prise dans sa tourelle (canon ou mitrailleuse sous mantelet) ne peut que se lever : c'est la tourelle qui la dirige (sauf débattement sourcé)
  // Elle garde un lien `carrier` vers la tourelle : sa direction est celle de la tourelle (amplitude comprise)
  if(!KEY)return;
  const t={id:JOINTS.length,label,pivot,axis:[0,0,1],yaw,pitch:null,src};
  for(const j of new Set(faces.slice(from).flatMap(f=>f.rig||[])))if(j.weapon){
    if(j.yaw&&j.yawSrc==='logique'){j.yaw=null;j.src=srcOf(j)}
    if(!j.yaw&&!j.carrier)j.carrier=t;
  }
  tag(from,t)};
// Arme : pivote autour de sa rotule, dir = sens du tube
function aim(from,id,pivot,dir){
  if(!KEY)return;
  const a=arc(KEY,MALE,id),h=Math.hypot(dir[0],dir[2])||1;
  if(!a.yaw&&!a.pitch)return; // arme embarquée ou calée : aucun mouvement propre
  tag(from,{id:JOINTS.length,label:WEAPONS[id].name,weapon:id,pivot,rest:Math.atan2(dir[1],h)*180/Math.PI,axis:cross([dir[0]/h,0,dir[2]/h],[0,1,0]),yaw:a.yaw,pitch:a.pitch,yawSrc:a.yawSrc,pitchSrc:a.pitchSrc,
    src:[a.yaw&&a.yawSrc,a.pitch&&a.pitchSrc].filter(Boolean).join(' / ')});
}
const part=(x,y,z)=>{move=[x,y,z]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Solide convexe : deux contours de même taille reliés par des faces latérales.
let piece=0;
let armSeq=0; // identifiant d'exemplaire d'arme : un véhicule qui en porte plusieurs ne doit en isoler qu'un
function solid(A,B,color,o={}){
  const own=++piece; // pièce d'origine : le contour extérieur se trace autour d'elle, pas autour de chaque face
  const wind=o.cap===FRAME?Math.sign(A.reduce((t,p,i)=>{const q=A[(i+1)%A.length];return t+p[0]*q[1]-q[0]*p[1]},0)):0; // sens de la chenille
  const all=[...A,...B],c=[0,1,2].map(i=>all.reduce((s,p)=>s+p[i],0)/all.length);
  const add=(pts,col,edge)=>{
    let n=[0,0,0];
    pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],k=cross(p,q);n=n.map((v,j)=>v+k[j])});
    const l=Math.hypot(...n);if(l<1e-6)return;
    n=n.map(v=>v/l);
    if(dot(n,sub(pts[0],c))<0)n=n.map(v=>-v);
    faces.push({pts,n,d:dot(n,pts[0]),color:col,piece:own,move,wind,track:o.cap===FRAME?(pts===A||pts===B?'cap':'pad'):o.cap===WOOD&&(pts===A||pts===B)?'spokes':'',edge:edge||pts.map(()=>true)});
  };
  A.forEach((p,i)=>{
    if(o.skip&&o.skip.includes(i))return;
    const j=(i+1)%A.length,q=[p,A[j],B[j],B[i]];
    const n=cross(sub(q[1],q[0]),sub(q[2],q[0])),l=Math.hypot(...n)||1;
    if(Math.abs(dot(n,sub(q[3],q[0])))/l<.1)add(q,color);
    else{add([q[0],q[1],q[2]],color,[true,true,false]);add([q[0],q[2],q[3]],color,[false,true,true])}
  });
  if(!o.noA)add(A,o.cap||color);
  if(!o.noB)add(B,o.cap||color);
}
const side=(prof,z0,z1,color,o)=>solid(prof.map(p=>P(...p,z0)),prof.map(p=>P(...p,z1)),color,o);
const box=(x0,x1,y0,y1,z0,z1,color)=>side([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,color);

const HULL=[128,138,112],HULL2=[112,122,99],BELT=[82,85,86],FRAME=[134,140,128],WOOD=[140,122,94];

part(0,170,0);
// Superstructure : octogone vu de dessus (avant et milieu), puis caisson arrière
const plan=[[165,-133],[325,-187],[745,-187],[910,-133],[910,133],[745,187],[325,187],[165,133]];
solid(plan.map(([x,z])=>P(x,35,z)),plan.map(([x,z])=>P(x,215,z)),HULL,{skip:[3]});
solid([[910,-133],[1020,-133],[1020,133],[910,133]].map(([x,z])=>P(x,35,z)),
      [[910,-133],[1020,-133],[1020,133],[910,133]].map(([x,z])=>P(x,215,z)),HULL,{skip:[3]});
// Nez et caisse basse
part(-170,60,0);
side([[72,215],[165,135],[165,215]],-133,133,HULL);
part(0,0,0);
side([[72,215],[1020,215],[1020,300],[940,385],[220,385],[150,300]],-133,133,HULL2);
// Plaque circulaire du toit (emplacement de tourelle)
part(0,310,0);
const circle=(r,n,f)=>Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return f(r*Math.cos(a),r*Math.sin(a))});
solid(circle(151,32,(u,v)=>P(522+u,35,v)),circle(151,32,(u,v)=>P(522+u,17,v)),HULL);
part(0,315,0);
for(let i=0;i<32;i++){const q=(r,j)=>[522+r*Math.cos(j*Math.PI/16),r*Math.sin(j*Math.PI/16)],p=[q(151,i),q(151,i+1),q(143,i+1),q(143,i)];solid(p.map(([x,z])=>P(x,15,z)),p.map(([x,z])=>P(x,17,z)),HULL2)}   // joint de la plaque du toit
// Chenilles
const track=[[80,292],[96,265],[132,252],[940,271],[970,295],[985,328],[976,355],[940,388],[850,421],[700,442],[550,453],[420,450],[300,436],[200,408],[135,370],[95,325]];
for(const s of [-1,1]){
  part(0,-30,s*240);
  side(track,s*165,s*253,BELT,{cap:FRAME});
  part(0,-15,s*115);
  box(260,850,285,360,Math.min(s*133,s*165),Math.max(s*133,s*165),HULL2);
}
const flank=x=>x<165?133:x<325?133+(x-165)*54/160:x<745?187:x<910?187-(x-745)*54/165:133;   // demi-largeur de la superstructure
for(const s of [-1,1]){
  part(0,20,s*140);for(const x of [236,345,455,565,675,800,905])solid([[x,-1],[x+9,-1],[x+9,3],[x,3]].map(([u,d])=>P(u,38,s*(flank(u)+d))),[[x,-1],[x+9,-1],[x+9,3],[x,3]].map(([u,d])=>P(u,212,s*(flank(u)+d))),HULL2);
  part(-200,-40,s*150);solid(circle(22,14,(u,v)=>P(230,135+v,s*(192+u*.8))),circle(22,14,(u,v)=>P(256,135+v,s*(192+u*.8))),FRAME);
  box(240,250,131,139,Math.min(s*150,s*180),Math.max(s*150,s*180),HULL2);   // patte du phare
  part(0,160,s*60);box(830,995,31,35,Math.min(s*20,s*112),Math.max(s*20,s*112),HULL2);
  for(let x=842;x<990;x+=18)box(x,x+7,28,32,Math.min(s*26,s*106),Math.max(s*26,s*106),FRAME);
}
part(260,0,0);solid(circle(28,14,(u,v)=>P(1046+u,80,v)),circle(28,14,(u,v)=>P(1046+u,205,v)),FRAME);
// Train arrière : plateau, bras, essieu, roues
part(160,70,0);
box(1028,1215,226,266,-150,150,HULL2);
for(const s of [-1,1]){
  part(230,-40,s*50);
  side([[990,250],[1008,238],[1350,330],[1340,352]],s*100,s*122,WOOD);
  part(230,60,s*50);
  side([[1020,125],[1038,115],[1345,332],[1330,345]],s*70,s*86,WOOD);
  part(390,0,s*130);
  solid(circle(116,28,(u,v)=>P(1340+u,337+v,s*162)),circle(116,28,(u,v)=>P(1340+u,337+v,s*212)),BELT,{cap:WOOD});
  part(390,0,s*220);
  solid(circle(24,12,(u,v)=>P(1340+u,337+v,s*212)),circle(24,12,(u,v)=>P(1340+u,337+v,s*228)),BELT);
}
part(390,0,0);
box(1326,1354,323,351,-162,162,BELT);

// ---- Série des Mark : base relevée sur le plan du Mark V, puis variantes ----
const willie=faces.splice(0);
// Tourelle de Little Willie sur son emplacement, avec le canon de 2 livres prévu
part(0,480,0);
solid(circle(140,24,(u,v)=>P(522+u,17,v)),circle(128,24,(u,v)=>P(522+u,-95,v)),HULL);
const turretGun=(from,to,r)=>solid(circle(r,10,(u,v)=>P(from,-40+u,v)),circle(r,10,(u,v)=>P(to,-40+u,v)),BELT);
turretGun(400,372,28);turretGun(372,250,19);turretGun(250,235,13);turretGun(235,220,7); // pom-pom : gros manchon d'eau
const turret=faces.splice(0);

const rhomb=[[25,200],[40,170],[70,148],[120,135],[430,95],[730,93],[900,95],[1020,120],[1200,185],[1460,365],[1478,395],[1470,445],[1440,478],[1380,490],[1100,505],[750,508],[550,495],[420,465],[300,420],[150,320],[40,235]];
const GUN=[52,55,60];
// Tube le long d'un axe (0 = x, 2 = z)
function tube(x,y,z,axis,r,from,to,col){
  const ring=d=>circle(r,8,(u,v)=>axis===0?P(x+d,y+u,z+v):P(x+u,y+v,z+d));
  solid(ring(from),ring(to),col);
}
// Silhouettes des armes, d'après les plans : [début, fin (fraction de la longueur), rayon (en calibres du dessin)]
const fins=(from,n,step,r)=>Array.from({length:n},(_,i)=>[from+i*step,from+i*step+step*.5,r]);
const SHAPES={
  // mitrailleuses à eau : gros manchon, bouche courte
  vickers:[[.1,.8,1],[.8,.85,1.15],[.85,1,.35]],
  maxim1910:[[.1,.78,1.15],[.78,.84,.8],[.84,1,.35]],
  mg08:[[.1,.2,1.1],[.2,.74,.9],[.74,.8,1.1],[.8,1,.35,-2]],
  revelli:[[.1,.72,.9],[.72,.77,1],[.77,1,.38]],
  mg14:[[.05,.55,.8],[.55,.85,1],[.85,1,.4]],
  cooper20:[[0,.15,.4],[.15,.6,1],[.6,1,.35]],
  bomb25:[[0,.15,.6],[.15,.65,1],[.65,1,.3]],
  raf112:[[0,.15,.6],[.15,.65,1],[.65,1,.4]],
  raf1650:[[0,.2,.8],[.2,.7,1],[.7,1,.35]],
  mg0815:[[.1,.18,1],[.18,.72,.85],[.72,.78,1],[.78,1,.35]],
  lmg0815:[[.1,.18,1],[.18,.72,.85],[.72,.78,1],[.78,1,.35]],
  marlin:[[.1,.72,.45],[.72,1,.62]],
  m1919:[[.1,.72,.8],[.72,.78,1],[.78,1,.4]],
  schw16:[[0,.06,1],[.06,.6,.4],[.6,1,1]],
  kspm14:[[.1,.66,1.05],[.66,.74,.8],[.74,.92,.35],[.92,1,.55]],
  // à air : manchon de la Lewis, ailettes des Hotchkiss
  lewis:[[.1,.84,.9],[.84,.93,.6],[.93,1,.7]],
  hotchkiss8:[[.1,1,.34],...fins(.26,6,.07,.95),[.94,1,.5]],
  hotchkiss303:[[.1,1,.32],...fins(.22,8,.05,.62),[.93,1,.48]],
  // canons
  sixLong:[[0,.45,1],[.45,.97,.65],[.97,1,.8]],
  kw77:[[0,.35,1.15],[.35,.94,.85],[.94,1,1]],
  trp16:[[0,.4,1.2],[.4,.93,.8],[.93,1,1.05]],
  sixShort:[[0,.5,1.05],[.5,.94,.75],[.94,1,.9]],
  sa18:[[0,.35,1.2],[.35,.9,.85],[.9,1,1]],
  bs75:[[0,.55,1.5],[.55,1,1.15]],
  mac31:[[.1,.6,.62],[.6,.95,.45],[.95,1,.9]],
  fm2429:[[.1,.62,.42],[.62,.9,.6],[.9,1,.7]],
  h132:[[.1,1,.45],...fins(.3,6,.07,1.1),[.9,1,.75]],
  hps:[[0,.35,1.2],[.35,.9,.85],[.9,1,1]],
  fedorov:[[.1,.65,.55],[.65,1,.32]],
  dt:[[.1,.62,.55],[.62,.7,.8],[.7,.94,.4],[.94,1,.7]],
  k20:[[0,.3,1.25],[.3,.92,.8],[.92,1,.9]],
  c76:[[0,.45,1.2],[.45,.88,.9],[.88,1,1.3]],
  tr75:[[0,.5,1.15],[.5,1,.8]],
  c75:[[0,.55,1.1],[.55,.96,.7],[.96,1,.85]],
  sch105:[[0,.6,1.2],[.6,.92,1],[.92,1,1.15]],
  c65:[[0,.45,1.15],[.45,1,.85]],
  tsar76:[[0,.4,1.15],[.4,.95,.9],[.95,1,1]],
  vt37:[[0,.4,.95],[.4,.46,1.1],[.46,.97,.6],[.97,1,.72]],
  nordenfelt57:[[0,.5,1.1],[.5,.93,.7],[.93,1,.9]],
  ob155:[[0,.55,1.35],[.55,.9,1.15],[.9,1,1.3]],
  gpf194:[[0,.3,1.4],[.3,.65,1],[.65,1,.75]],
  ob220:[[0,.4,1.4],[.4,.8,1.1],[.8,1,.8]],mo280:[[0,.4,1.4],[.4,.8,1.2],[.8,1,.9]],
  bl6:[[0,.55,1.45],[.55,1,1.75]],
  bl60:[[0,.5,.95],[.5,.94,1.3],[.94,1,1.5]]
};
const RECUPERATOR=['sa18','c75','nordenfelt57','sixShort','tr75']; // cylindre de frein sous le tube
SHAPES.hotchkiss8T=SHAPES.hotchkiss8;SHAPES.hotchkiss1909=SHAPES.hotchkiss303;
let ARMS={mg:'hotchkiss303',canon:'sixShort'};
// Cylindre à 8 pans entre deux points, en coordonnées du modèle
function rod(a,b,r,col,r2=r,n=8){
  let d=sub(b,a);const l=Math.hypot(...d);d=d.map(v=>v/l);
  let u=cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0]);const m=Math.hypot(...u);u=u.map(v=>v/m);
  const w=cross(d,u);
  const ring=(p,q)=>circle(1,n,(c,s)=>p.map((v,i)=>v+q*(c*u[i]+s*w[i])));
  const from=faces.length;
  solid(ring(a,r),ring(b,r2),col);
  if(n===8)for(const f of faces.slice(from))f.edge=f.edge.map((e,i)=>e&&i%2===0); // pas de trait le long du tube, seulement aux jonctions

}
// Arme depuis la rotule « base » vers la direction « dir » (repère du modèle), longueur L, calibre de dessin R
let WLOG=[];
function weapon(id,base,dir,L,R){
  const l=Math.hypot(...dir),d=dir.map(v=>v/l),at=(t,dy=0)=>base.map((v,i)=>v+d[i]*L*t+(i===1?dy:0)),from=faces.length,seq=++armSeq;
  const mountFrom=faces.length;
  rod(at(-.03),at(.02),R*1.25,BELT);rod(at(.02),at(.08),R*1.7,BELT);rod(at(.08),at(.13),R*1.3,BELT); // rotule en bulbe : bague, boule, collet
  for(const f of faces.slice(mountFrom))f.armMount=true;
  for(const [from,to,r,dy=0] of SHAPES[id])rod(at(from,dy),at(to,dy),R*r,GUN);
  if(id==='lewis')rod(at(.22,R*.9),at(.22,R*1.6),R*1.7,BELT);       // chargeur tambour
  if(RECUPERATOR.includes(id))rod(at(.08,-R*1.15),at(.45,-R*1.15),R*.55,BELT);
  const back=d.map(v=>-v);for(const f of faces.slice(from)){f.arm=true;f.armId=id;f.armSeq=seq;f.armDir=back}                        // aucun détail peint ne se pose sur une arme
  if(KEY)WLOG.push({id,base,d,L,R,face:faces[from]}); // face : sa liste d'articulations (arme puis tourelle) sert à la partie vue de l'intérieur
  const pv=at(.05);aim(from,id,pv,d);                                 // centre de la rotule
  const j=JOINTS[JOINTS.length-1];if(j&&j.pivot===pv)j.mount={base,d,R:R*1.7,dp:L*.05}; // sert à percer l'embrasure dans la plaque
}
// Arme entière entre sa bouche et son point le plus en arrière (repère du modèle, plan vertical)
// anchor : point où poser l'axe des tourillons dessinés (la pièce entière est décalée jusqu'à lui)
// behind : n'ajoute que les éléments situés derrière cette abscisse (cm depuis la bouche) : la partie que l'arme déjà en place ne montre pas
const NOBORE=/^(ammo-|stokes3|lemw|crapouillot|cooper20|raf112|raf1650|bomb25)/;
// [x, rayon, y, z] de chaque bouche : les tubes les plus en avant sur l’axe du tir ; à défaut (canon caché dans la culasse d’un pistolet), la tranche avant
function bores(id,parts){
  if(NOBORE.test(id))return[];
  const tubes=parts.flatMap(([kind,a,b,c,y,z])=>kind==='t'?[[a,c,y,z]]:kind==='c'?[[a,c[0],y,z]]:kind==='s'&&a[1]===b[1]&&a[2]===b[2]?[[Math.min(a[0],b[0]),c,a[1],a[2]]]:[])
    .filter(([,r,y])=>Math.abs(y)<r*.8);
  const front=Math.min(...tubes.map(p=>p[0]),...parts.filter(p=>p[0]==='p'&&p[1].some(q=>q[1]>0)&&p[1].some(q=>q[1]<0)).map(p=>Math.min(...p[1].map(q=>q[0]))));
  const mouths=new Map();   // une bouche par axe (deux pour les armes jumelées)
  for(const [x,r,y,z] of tubes)if(x<=front+.6&&(!mouths.has(z)||x<mouths.get(z)[0]))mouths.set(z,[x,Math.min(r*.6,r<2?.55:r),y,z]);
  return mouths.size?[...mouths.values()]:[[front,.45,0,0]];
}
let NOBELT=false;   // vrai dans les scènes avec tireurs : elles dessinent leur propre bande
function fullWeapon(id,muzzle,rear,pivot,anchor,behind){
  const from=faces.length,seq=++armSeq,parts=ARMS3D[id],ends=parts.flatMap(([kind,a,b])=>kind==='t'||kind==='c'||kind==='h'?[b]:kind==='s'?[a[0],b[0]]:a.map(q=>q[0]));
  const d=sub(rear,muzzle),l=Math.hypot(...d),k=l/Math.max(...ends),u=d.map(v=>v/l),vv=sub([0,1,0],u.map(n=>n*u[1])),v=vv.map(n=>n/(Math.hypot(...vv)||1)),w=u[0]>1e-6?cross(u,v):cross(v,u); // côté : +z pour toute arme dans un plan vertical x-y, comme avant
  const at=(x,y,z)=>muzzle.map((m,i)=>m+k*(x*u[i]+y*v[i]+z*w[i]));
  const COL={steel:GUN,dark:BELT,wood:WOOD,brass:[176,142,70],red:[150,44,38],green:[74,118,66],blue:[58,86,156],black:[34,34,38],olive:[108,110,72],yellow:[196,164,58],bag:[188,170,128]};
  for(let [kind,a,b,c,y,z,m] of parts){
    if(NOBELT&&z==='belt')continue;
    if(behind!==undefined){
      const mid=kind==='t'?(a+b)/2:kind==='s'?(a[0]+b[0])/2:a.reduce((t,q)=>t+q[0],0)/a.length;
      if(kind==='t'){if(b<=behind)continue;a=Math.max(a,behind)}else if(mid<behind)continue;
    }
    if(kind==='c'){const ring=(x,r)=>circle(r,8,(p,q)=>at(x,y+p,z+q));solid(ring(a,c[0]),ring(b,c[1]),COL[m])}   // tronc de cône, rayons [c0, c1]
    else if(kind==='h')for(let i=0;i<8;i++){const wall=(x,r)=>[[r,i],[r,i+1],[r*.8,i+1],[r*.8,i]].map(([q,j])=>at(x,y+q*Math.cos(j*Math.PI/4),z+q*Math.sin(j*Math.PI/4)));solid(wall(a,c[0]),wall(b,c[1]),COL[m])}   // tube creux (bouche d’une douille)
    else if(kind==='t')rod(at(a,y,z),at(b,y,z),c*k,COL[m]);
    else if(kind==='s')rod(at(...a),at(...b),c*k,COL[c===undefined?'steel':y]);
    else solid(a.map(([x,h])=>at(x,h,c-b)),a.map(([x,h])=>at(x,h,c+b)),COL[y]);
  }
  // Bouches à feu : un disque noir sur la tranche avant de chaque canon (mortiers : dessiné avec leur tube incliné)
  if(behind===undefined)for(const [x,r,y,z] of bores(id,parts)){const ring=u=>circle(r,8,(p,q)=>at(u,y+p,z+q));solid(ring(x-.12),ring(x+.02),COL.black)}
  for(const f of faces.slice(from)){f.arm=true;f.armId=id;f.armSeq=seq;f.armDir=d.map(v=>-v)}
  // Pivot : l'axe des tourillons dessinés ; sans tourillons (mitrailleuse), à 40 % de la longueur depuis la bouche
  const tr=parts.find(([kind,a,b])=>kind==='s'&&a[0]===b[0]&&a[1]===b[1]&&a[2]===-b[2]);
  const p0=pivot||(tr?at(tr[1][0],tr[1][1],0):muzzle.map((m,i)=>m+d[i]*.4));
  if(anchor){const shift=sub(anchor,p0);for(const f of faces.slice(from)){f.pts=f.pts.map(p=>p.map((v,i)=>v+shift[i]));f.d=dot(f.n,f.pts[0])}}
  aim(from,id,anchor||p0,d.map(v=>-v));
}
const AXIS=(axis,len)=>axis===0?[Math.sign(len),0,0]:[0,0,Math.sign(len)];
// Mitrailleuse et canon, en coordonnées « plan » : axis 0 = x, 2 = z ; le signe de len donne le sens
const gun=(x,y,z,axis,len)=>weapon(ARMS.mg,P(x,y,z),AXIS(axis,len),Math.abs(len),13);
const cannon=(x,y,z,len)=>weapon(ARMS.canon,P(x,y,z),[-1,0,0],len,17);
function buildMark(m,male){
  if(m==='mk4')return planMk4(male);
  const mother=m==='mother';if(mother){m='mk1';male=true}       // « Mother » : le Mark I mâle à queue, dont il est le prototype
  const two=m==='mk5ss',star=m==='mk5s'||two,v=m==='mark5'||star,four=m==='mk4',early=!v&&!four;
  const L=star?330:0;                      // le V* est allongé de 6 pieds derrière les sponsons
  const X=x=>x>850?x+L:x;
  const prof=p=>p.map(([x,y])=>[X(x),y]);
  // V** : brin inférieur plus courbe et chenilles élargies vers l’intérieur (caisse plus étroite)
  const run=two?[...rhomb.slice(0,12),[1380,478],[1150,503],[880,512],[650,500],[480,470],[320,415],[150,310],[40,235]]:rhomb,w=two?100:128;
  for(const s of [-1,1]){
    part(0,0,s*200);
    side(prof(run),s*w,s*252,BELT,{cap:FRAME});
    part(0,0,s*290);
    if(v&&!two)box(X(1055),X(1200),272,412,s*252,s*257,BELT);          // persiennes
    if(star)box(905,1075,150,400,s*252,s*258,HULL2);             // porte pleine hauteur
    const sponson=(plan,y0,y1)=>solid(plan.map(([x,z])=>P(x,y0,s*z)),plan.map(([x,z])=>P(x,y1,s*z)),HULL);
    if(male){
      part(0,0,s*390);
      const plan=[[455,252],[850,252],[850,300],[775,372],[555,372],[455,305]];
      if(early)sponson(plan,135,415);
      else{
        sponson(plan,135,335);
        sponson2(plan,s);                                        // dessous biseauté
      }
      part(-210,0,s*430);cannon(485,238,s*318,early?270:150);
      part(0,0,s*560);gun(745,213,s*372,2,s*70);
    }else if(early){
      part(0,0,s*390);
      sponson([[465,252],[835,252],[835,300],[790,355],[510,355],[465,300]],135,415);
      part(0,0,s*560);gun(555,225,s*355,2,s*80);gun(745,225,s*355,2,s*80);
    }else{
      part(0,0,s*290);
      box(458,830,296,415,s*244,s*250,HULL2);                    // porte sous le sponson
      part(0,0,s*390);
      sponson([[470,252],[825,252],[825,275],[790,305],[505,305],[470,275]],135,292);
      part(-170,0,s*390);gun(470,213,s*278,0,-75);
      part(0,0,s*540);gun(765,213,s*305,2,s*75);
    }
    if((four||v)&&!two){                                         // rails de désembourbage
      part(0,300,s*110);
      const pts=[[130,128],[255,30],[730,8],[X(905),10],[X(1230),190]];
      pts.slice(1).forEach((b,i)=>{const a=pts[i];side([a,b,[b[0],b[1]+13],[a[0],a[1]+13]],s*128,s*142,WOOD)});
    }
    if(m==='mk1'){                                               // train de direction arrière
      part(330,-20,s*70);
      side([[1270,262],[1285,248],[1690,380],[1675,398]],s*45,s*65,WOOD);
      side([[1270,400],[1270,380],[1685,378],[1690,396]],s*45,s*65,WOOD);
      part(450,0,s*130);
      solid(circle(122,28,(u,w)=>P(1685+u,386+w,s*78)),circle(122,28,(u,w)=>P(1685+u,386+w,s*118)),BELT,{cap:WOOD});
      tube(1685,386,s*118,2,22,0,s*16,BELT);
    }
  }
  if(m==='mk1'){part(450,0,0);box(1672,1698,374,398,-78,78,BELT)}
  if(!four&&!v){
    part(260,0,0);box(1294,1300,272,392,-60,60,HULL2);for(const y of [296,340])box(1299,1303,y,y+8,-44,44,BELT);
    if(male)for(const s of [-1,1]){part(150,0,s*430);                                      // porte sur le pan coupé arrière du sponson
      const q=[.18,.82].map(t=>[850-75*t,300+72*t]),o=([x,z],d)=>[x+.69*d,z+.72*d],door=[o(q[0],-2),o(q[0],5),o(q[1],5),o(q[1],-2)];
      solid(door.map(([x,z])=>P(x,185,s*z)),door.map(([x,z])=>P(x,385,s*z)),HULL2)}
  }
  part(0,0,0);
  side(prof([[240,135],[430,100],[900,100],[1180,185],[1295,260],[1295,400],[1180,455],[450,455],[240,330]]),-w,w,HULL2);
  if(two){                                                       // une seule cabine, moteur reculé
    part(-70,200,0);side([[380,30],[640,30],[690,105],[380,120]],-95,95,HULL);
    part(-200,200,0);gun(380,70,37,0,-90);
  }else{
    part(-70,200,0);
    side([[245,45],[395,45],[450,125],[245,150]],-122,122,HULL);
    part(-200,200,0);gun(245,125,37,0,-90);
  }
  if(v){
    if(!two){part(60,200,0);box(X(737),X(890),27,100,-90,90,HULL)}
    part(130,60,0);gun(X(1250),232,12,0,100);
  }
  if(v||four){part(0,150,0);box(435,X(690),62,101,-58,-28,BELT)}  // échappement
  if(m==='mk2'||m==='mk3'){part(0,200,0);box(700,860,62,100,-65,65,HULL)} // trappe surélevée
  if((v||four)&&!two){part(260,0,0);box(X(1295),X(1360),270,380,-105,105,HULL)}   // caisson / réservoir arrière
  return faces.splice(0);
}
// Dessous biseauté des sponsons mâles tardifs
function sponson2(plan,s){
  solid(plan.map(([x,z])=>P(x,335,s*z)),plan.map(([x,z])=>P(x,415,s*(252+(z-252)*.4))),HULL2);
}

// ---- Renault FT : cotes relevées sur le plan quatre vues (pixels de la vue de côté) ----
const FTK=2.15;
const C=(x,y,z)=>P(x*FTK,580-(335-y)*FTK,z*FTK);
const isFT=id=>id.startsWith('ft')||id.startsWith('m17'); // le M1917 est un FT construit sous licence
function hull2d(pts){
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=list=>{const h=[];for(const p of list){while(h.length>1&&turn(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();return h};
  return[...half(pts),...half([...pts].reverse())];
}
function buildFT(m){
  const prof=(p,z0,z1,col,o)=>solid(p.map(([x,y])=>C(x,y,z0)),p.map(([x,y])=>C(x,y,z1)),col,o);
  // Corps de révolution autour d'un axe vertical placé en x=cx
  const lathe=(cx,n,y0,r0,y1,r1,col,o)=>{
    const f=(r,y)=>circle(r,n,(u,v)=>[u,v]).map(([u,v])=>{const a=Math.PI/n,c=Math.cos(a),s=Math.sin(a);return C(cx+u*c-v*s,y,u*s+v*c)});
    solid(f(r0,y0),f(r1,y1),col,o);
  };
  const smooth=(from,all)=>{for(const f of faces.slice(from))if(f.pts.length===4)f.edge=f.edge.map((e,i)=>all?false:e&&i%2===0)};
  // Chenilles : grande roue folle haute à l'avant, barbotin plus petit à l'arrière
  const track=hull2d([[14,250],[17,226],[27,206],[43,192],[65,180],[95,173],[135,170],[300,190],[500,216],[522,229],[534,250],[535,282],[523,298],[500,311],[450,326],[400,334],[125,334],[85,327],[50,310],[25,290],[16,272]]);
  for(const s of [-1,1]){part(0,0,s*230);prof(track,s*70,s*123,BELT,{cap:FRAME})}
  // Caisse : sections successives (x, demi-largeur, haut, bas) relevées sur les vues de côté et de dessus
  const sec=[[43,23,218,228],[105,45,193,277],[168,62,168,277],[183,66,123,277],[205,70,123,277],[465,70,123,277],[515,68,141,277],[590,27,162,262]];
  const ring=([x,w,t,b])=>[C(x,t,-w),C(x,t,w),C(x,b,w),C(x,b,-w)];
  const us=m.startsWith('m17'),bs=m==='ft75c',tsf=m==='ftTSF'||m==='m17tsf';
  if(m==='m17a1')sec.splice(-2,2,[507,68,123,277],[557,68,141,277],[632,27,162,262]); // A1 : caisse allongée
  const tail=m==='m17a1'?42:0;
  part(0,0,0);
  for(let i=0;i<sec.length-1;i++)solid(ring(sec[i]),ring(sec[i+1]),i<2?HULL2:HULL,{noA:i>0,noB:i<sec.length-2});
  // Capot moteur en crête (la casemate du 75 BS le remplace)
  if(!bs){
  part(150,230,0);
  prof([[420,92],[455+tail,92],[465+tail,97],[465+tail,123],[420,123]],-25,25,HULL2);
  prof([[465+tail,97],[515+tail,121],[515+tail,141],[465+tail,123]],-25,25,HULL2);
  prof([[515+tail,121],[578+tail,150],[578+tail,158],[515+tail,141]],-25,25,HULL2);
  }
  // Coffre latéral et ses sangles
  if(!us&&!bs){
  part(80,60,360);
  prof([[349,123],[451,123],[451,167],[349,167]],70,100,HULL);
  for(const x of [367,419])prof([[x,121],[x+7,121],[x+7,171],[x,171]],100,102,BELT);
  }
  // Pot d'échappement : à droite sur le FT, à gauche sur le M1917
  const side=us?1:-1;
  part(120,60,side*360);
  const drum=(x0,x1,y,z,r,col)=>solid(circle(r,12,(u,v)=>[u,v]).map(([u,v])=>C(x0,y+u,z+v)),circle(r,12,(u,v)=>[u,v]).map(([u,v])=>C(x1,y+u,z+v)),col);
  drum(408+tail,512+tail,150,side*87,17,BELT);drum(512+tail,524+tail,147,side*87,7,GUN);
  // Cric posé sur le pont arrière
  const tx=tsf||m==='ft75'?382:352;
  if(us){part(0,60,300);prof([[196,150],[300,150],[300,155],[196,155]],70,76,BELT);prof([[286,144],[304,144],[304,161],[286,161]],70,79,GUN)} // barre à outil au flanc gauche
  if(!us&&!bs){
  part(80,380,120);
  prof([[tx,111],[455,111],[455,119],[tx,119]],31,37,WOOD);
  prof([[tx,102],[tx+12,102],[tx+12,123],[tx,123]],22,46,BELT);
  prof([[430,105],[442,105],[442,123],[430,123]],27,41,BELT);
  }
  // Queue de franchissement : deux flancs en treillis et patin relevé
  const tailFrom=faces.length;
  for(const s of [-1,1]){
    part(330,0,s*90);
    prof([[590,158],[700,184],[699,192],[590,169]],s*21,s*27,HULL2);
    prof([[588,256],[694,188],[702,196],[592,269]],s*21,s*27,HULL2);
    prof([[597,168],[609,171],[657,222],[647,228]],s*21,s*27,HULL2);
    prof([[694,188],[705,163],[714,163],[704,197]],s*21,s*27,BELT);
  }
  part(330,0,0);
  prof([[699,180],[708,174],[712,180],[703,188]],-40,40,BELT);
  prof([[645,222],[653,217],[657,223],[649,228]],-21,21,BELT);
  if(us){for(const f of faces.slice(tailFrom)){f.pts=f.pts.map(([x,y,z])=>[x+tail*FTK,y,z*1.6]);f.d=dot(f.n,f.pts[0])}
    part(330,0,0);for(const [y0,y1] of [[158,169],[256,268]])prof([[586+tail,y0],[598+tail,y0],[598+tail,y1],[586+tail,y1]],-44,44,HULL2);   // traverses qui portent la queue élargie
    part(0,240,0);for(const s of [-1,1])for(const x of [186,330])prof([[x,112],[x+6,112],[x+6,124],[x,124]],s*68,s*76,BELT)}

  const gunType=m.endsWith('c')?'canon':m==='ftR'||m.endsWith('m')||m==='m17a1'||m==='ft31'?'mg':null;
  const gx=x=>x*FTK,gy=y=>580-(335-y)*FTK;
  if(bs){
    // Casemate fixe, relevée sur le plan 5 vues : sections [x, demi-largeur, haut, bas]
    const top=[[75,30,163,205],[105,42,108,193],[168,56,76,168],[183,60,71,123],[230,69,52,123],[309,69,25,123],[412,69,25,123],[465,69,57,123],[515,68,89,141],[576,45,129,160],[590,27,141,162]];
    part(0,340,0);
    for(let i=0;i<top.length-1;i++)solid(ring(top[i]),ring(top[i+1]),HULL,{noA:i>0,noB:i<top.length-2});
    part(120,420,0);prof([[414,18],[424,18],[584,126],[574,130]],-13,13,HULL2);        // volet arrière en long
    // Tourelleau d'observation
    const q1=faces.length;part(0,620,0);
    lathe(362,12,25,37,-18,29,HULL);lathe(362,12,-18,34,-25,33,HULL2);lathe(362,12,-25,33,-34,15,HULL);turn(q1,'Tourelleau d\'observation',C(362,0,0),[-180,180],'logique');
    // Rotule, canon et son frein au-dessus
    part(-230,200,0);drum(70,96,147,0,29,HULL2);drum(62,72,147,0,20,HULL2);
    part(-420,200,0);drum(32,70,136,0,6,GUN);
    weapon(ARMS.canon,P(gx(70),gy(153),0),[-1,0,0],gx(64),19);
  }else if(m==='ft75'){
    // Tourelle haute à pans, d'après le profil : rotule décalée à droite, frein de recul au-dessus
    const low=[[178,-35],[178,35],[215,80],[300,80],[316,50],[316,-50],[300,-80],[215,-80]];
    const high=[[205,-30],[205,30],[228,66],[296,66],[308,42],[308,-42],[296,-66],[228,-66]];
    part(0,230,0);lathe(250,24,123,72,118,72,HULL2);
    const q2=faces.length;part(0,340,0);solid(low.map(([x,z])=>C(x,118,z)),high.map(([x,z])=>C(x,27,z)),HULL);
    part(0,560,0);lathe(268,12,27,24,20,20,HULL2);
    part(-280,340,0);drum(176,200,88,-18,23,HULL2);
    part(-420,340,0);drum(132,182,66,-18,7,GUN);
    weapon(ARMS.canon,P(gx(178),gy(90),-18*FTK),[-1,0,0],gx(50),19);
    part(300,340,0);prof([[307,40],[312,40],[318,105],[313,105]],-36,36,HULL2);   // panneau arrière encadré
    turn(q2,'Tourelle',C(247,0,0),[-180,180],'logique');
  }else if(tsf){
    const block=(x0,x1,y0,y1,z0,z1)=>{const q=[[x0,z0],[x0,z1],[x1,z1],[x1,z0]];solid(q.map(([x,z])=>C(x,y0,z)),q.map(([x,z])=>C(x,y1,z)),HULL)};
    const round=(r,y0,y1,col)=>solid(circle(r,16,(u,v)=>C(300+u,y0,42+v)),circle(r*.86,16,(u,v)=>C(300+u,y1,42+v)),col);
    part(0,340,0);block(188,356,123,60,-92,92);
    part(0,560,0);block(249,356,60,8,-8,92);round(38,8,-4,HULL);round(32,-4,-12,HULL2);
    prof([[340,8],[345,8],[345,-40],[340,-40]],39,45,BELT);
    prof([[249,57],[341,57],[341,61],[249,61]],-80,-16,HULL2);
    for(const s of [-1,1]){prof([[355,14],[359,14],[359,115],[355,115]],42+s*2,42+s*40,HULL2);for(const y of [28,96])prof([[358,y],[362,y],[362,y+6],[358,y+6]],42+s*36,42+s*44,BELT)}
  }else{
    const round=m==='ftR'||m==='ft31',girod=m[2]==='G',n=round?20:girod?24:8,R=round?75:girod?76:80;
    part(0,230,0);lathe(258,24,123,76,118,76,HULL2);
    part(0,340,0);
    const cast=faces.length,t0=cast;
    if(girod){lathe(258,n,118,R,90,R-5,HULL,{noB:true});lathe(258,n,90,R-5,52,52,HULL)}
    else{lathe(258,n,118,R,64,R*.76,HULL,{noB:true});lathe(258,n,64,R*.76,50,R*.6,HULL,{noA:true})}
    if(round||girod)smooth(cast);
    // Tourelleau « champignon », décalé vers l'arrière
    const c0=faces.length;
    part(0,560,0);
    lathe(277,16,girod?52:50,31,37,31,HULL2);
    const dome=faces.length;
    lathe(277,16,37,36,27,35,HULL,{noB:true});lathe(277,16,27,35,18,30,HULL,{noA:true,noB:true});lathe(277,16,18,30,12,16,HULL,{noA:true});
    smooth(dome,true);
    turn(c0,'Coupole',C(277,0,0),[-180,180],'logique');
    // Masque et armement
    const front=girod?186:182;
    // Porte arrière à deux battants (vues arrière des plans)
    part(300,340,0);
    if(!us)for(const s of [-1,1]){const xa=girod?324:318,xb=girod?336:331,xr=y=>xa+(xb-xa)*(y-74)/40;prof([[xa-3,74],[xa+4,74],[xb+4,114],[xb-3,114]],s*2,s*26,HULL2);for(const y of [80,104])prof([[xr(y)+3,y],[xr(y)+7,y],[xr(y+5)+7,y+5],[xr(y+5)+3,y+5]],s*24,s*30,BELT)}
    part(-280,340,0);
    if(us){prof([[front-4,113],[front+10,68],[front+30,68],[front+30,113]],-27,27,HULL2);drum(front-12,front,92,0,24,HULL2)}
    else prof([[front-4,113],[front+10,68],[front+30,68],[front+30,113]],-31,31,HULL2);
    part(-480,340,0);
    const muzzle=us?front-8:front+4;
    if(gunType==='canon')cannon(gx(muzzle),gy(92),0,140);
    else if(gunType)gun(gx(muzzle),gy(92),0,0,-140);
    if(m==='ft31')drum(front-34,front,92,0,9,GUN);
    const turretEnd=()=>turn(t0,'Tourelle',C(258,0,0),[-180,180],m[0]==='f'?'historique':'logique');
    if(m!=='ftProj')turretEnd();
    if(m==='ftProj'){
      // Mât en treillis posé sur la tourelle, sa tête (détail du profil), projecteur et coffre sur la queue
      const bar=(a,b,r=4)=>rod(C(...a),C(...b),r*FTK,BELT);
      const leg=(x,s,y)=>{const t=(50-y)/270;return[x+(x<255?8:-12)*t,y,s*(34-18*t)]};
      part(0,760,0);
      for(const x of [208,305])for(const s of [-1,1])bar(leg(x,s,64),leg(x,s,-220));
      for(const y of [-60,-140,-220])for(const s of [-1,1]){bar(leg(208,s,y),leg(305,s,y),2.5);bar(leg(208,-1,y),leg(208,1,y),2.5);bar(leg(305,-1,y),leg(305,1,y),2.5)}
      for(const s of [-1,1])for(const [a,b] of [[-60,-140],[-140,-220]]){bar(leg(208,s,a),leg(305,s,b),1.5);bar(leg(305,s,a),leg(208,s,b),1.5)}
      // Partie haute : le profil l'interrompt, sa hauteur réelle n'est donc pas connue
      const top=(side,s,t)=>[side<0?216+28*t:293-27*t,-220-180*t,s*(16-8*t)];
      for(const side of [-1,1])for(const s of [-1,1])bar(top(side,s,0),top(side,s,1),3.5);
      for(const t of [.5,1])for(const s of [-1,1]){bar(top(-1,s,t),top(1,s,t),2);bar(top(-1,-1,t),top(-1,1,t),2);bar(top(1,-1,t),top(1,1,t),2)}
      for(const s of [-1,1])for(const [a,b] of [[0,.5],[.5,1]]){bar(top(-1,s,a),top(1,s,b),1.5);bar(top(1,s,a),top(-1,s,b),1.5)}
      prof([[232,-400],[280,-400],[308,-416],[280,-432],[232,-432]],-14,14,HULL);
      bar([255,-432,0],[255,-448,0],4);
      prof([[218,-455],[290,-455],[290,-447],[218,-447]],-7,7,HULL2);
      turretEnd();
      part(420,260,0);
      prof([[605,150],[642,150],[642,172],[605,172]],-24,24,HULL2);
      solid(circle(26,14,(u,v)=>C(668+u,134+v,-20)),circle(26,14,(u,v)=>C(668+u,134+v,20)),HULL);
      bar([668,158,0],[640,168,0],5);
    }
  }
  return faces.splice(0);
}
// Train de roulement du FT dessiné sur le flanc de chaque chenille, relatif à son contour
function ftRunningGear(f,put,solidIdler){
  let spin=null;
  const add=(b,pts,color,line)=>put(b,pts,color,line,spin&&{spin});
  const xs=f.pts.map(p=>p[0]),ys=f.pts.map(p=>p[1]),z=f.pts[0][2];
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const at=([x,y])=>[x0+(x-14)/521*(x1-x0),y1-(y-170)/164*(y1-y0),z];
  const poly=(p,col,line=true)=>add(f,p.map(at),col,line);
  const disc=(x,y,r,col,n=16,line=true)=>poly(circle(r,n,(u,v)=>[x+u,y+v]),col,line);
  const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2;
  add(f,f.pts.map(p=>[cx+(p[0]-cx)*(hx-28)/hx,cy+(p[1]-cy)*(hy-28)/hy,z]),SLOT);
  poly([[140,196],[446,222],[446,258],[140,258]],HULL2,false);              // flanc de caisse vu à travers
  for(const x of [212,266,326,382])disc(x,196+(x-140)*.088,11,PAD,12);      // galets porteurs
  poly([[128,185],[444,212],[442,223],[128,197]],FRAME);                    // longeron supérieur
  for(let k=0;k<5;k++)poly([[150,200+k*8],[172,198+k*8],[172,202+k*8],[150,204+k*8]],METAL); // ressort
  poly([[180,197],[196,199],[196,258],[180,258]],FRAME);
  poly([[416,258],[430,218],[442,219],[446,262]],FRAME);
  for(const x of [138,167,250,280,323,353,394,423]){disc(x,311,12,METAL,12);disc(x,311,4,SLOT,8,false)} // bogies
  poly([[52,258],[398,257],[398,268],[381,281],[398,296],[404,303],[126,303],[58,276]],FRAME);        // flasque
  for(const x of [150,200,250,300,350])disc(x,297,2.5,SLOT,6,false);
  spin=[...at([86,246]).slice(0,2),60*(x1-x0)/521];
  disc(86,246,60,METAL,26);disc(86,246,52,PAD,26);disc(86,246,34,METAL,18);    // roue folle
  if(!solidIdler)for(let k=0;k<8;k++){const a=k*Math.PI/4+.35;disc(86+43*Math.cos(a),246+43*Math.sin(a),6,SLOT,8)}
  disc(86,246,11,FRAME,10);disc(86,246,4,SLOT,8,false);
  spin=null;
  poly([[86,241],[214,241],[214,249],[86,249]],FRAME);                          // tendeur
  spin=[...at([486,261]).slice(0,2),44*(x1-x0)/521];
  poly(circle(1,28,(u,v)=>[u,v]).map(([u,v],i)=>[486+u*(i%2?36:44),261+v*(i%2?36:44)]),METAL); // barbotin
  disc(486,261,30,SLOT,20);
  for(let k=0;k<6;k++){const a=k*Math.PI/3,c=Math.cos(a),s=Math.sin(a);poly([[486-s*4,261+c*4],[486+c*32-s*3,261+s*32+c*3],[486+c*32+s*3,261+s*32-c*3],[486+s*4,261-c*4]],METAL,false)}
  disc(486,261,13,FRAME,12);disc(486,261,5,SLOT,8,false);
}

// ---- Modèles relevés sur plan : coordonnées en pixels du plan (x depuis l'avant, y vers le bas, z latéral) ----
function planKit(x0,len,ground){
  const K=1500/len,X=x=>(x-x0)*K,Y=y=>580-(ground-y)*K,Z=z=>z*K;
  const D=(x,y,z)=>P(X(x),Y(y),Z(z));
  const prof=(p,z0,z1,col,o)=>solid(p.map(([x,y])=>D(x,y,z0)),p.map(([x,y])=>D(x,y,z1)),col,o);
  const slab=(a,ya,b,yb,col,o)=>solid(a.map(([x,z])=>D(x,ya,z)),b.map(([x,z])=>D(x,yb,z)),col,o);
  const rect=(a,b,w,z=0)=>[[a,z-w],[b,z-w],[b,z+w],[a,z+w]];
  // Sections [x, demi-largeur basse, demi-largeur haute, haut, bas] reliées entre elles
  const loft=(sec,col)=>{
    const ring=([x,wb,wt,t,b])=>[D(x,t,-wt),D(x,t,wt),D(x,b,wb),D(x,b,-wb)];
    for(let i=0;i<sec.length-1;i++)solid(ring(sec[i]),ring(sec[i+1]),col,{noA:i>0,noB:i<sec.length-2});
  };
  const lathe=(cx,n,y0,r0,y1,r1,col,o)=>{
    const f=(r,y)=>circle(r,n,(u,v)=>[u,v]).map(([u,v])=>{const a=Math.PI/n,c=Math.cos(a),s=Math.sin(a);return D(cx+u*c-v*s,y,u*s+v*c)});
    solid(f(r0,y0),f(r1,y1),col,o);
  };
  // Cylindre entre deux points [x,y,z]
  const seg=(a,b,r,col)=>{
    let d=sub(b,a);const l=Math.hypot(...d);d=d.map(v=>v/l);
    let u=cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0]);const m=Math.hypot(...u);u=u.map(v=>v/m);
    const w=cross(d,u);
    const ring=p=>circle(1,8,(c,s)=>D(...p.map((v,i)=>v+r*(c*u[i]+s*w[i]))));
    solid(ring(a),ring(b),col);
  };
  const gunTo=(a,b,r,canon=false)=>{const p=D(...a),d=sub(D(...b),p);weapon(canon?ARMS.canon:ARMS.mg,p,d,Math.hypot(...d),canon?r*K*1.05:r*K*1.9)};
  // Détail posé sur une face : mêmes coordonnées que la géométrie
  const mark=(stamp,dir,a,b,shape,color)=>{
    const s=shape.map(([u,v])=>[u*K,v*K]);
    if(dir[0]==='z')stamp(dir,X(a),Y(b),s,color);
    else if(dir[0]==='x')stamp(dir,Z(a),Y(b),s,color);
    else stamp(dir,X(a),Z(b),s,color);
  };
  return{prof,slab,rect,loft,lathe,seg,gunTo,mark,at:D,len:d=>d*K};
}
const SC=()=>planKit(3,322,227),AV=()=>planKit(43,440,207),M8=()=>planKit(7,313,132),
      M4=()=>planKit(44,302,101),KW=()=>planKit(8,420,115),LK=()=>planKit(237,428,230),FI=()=>planKit(112,1135,753);
const tracksOf=(k,shape,zin,zout,spread=230)=>{for(const s of [-1,1]){part(0,0,s*spread);k.prof(hull2d(shape.map(p=>[...p])),s*zin,s*zout,BELT,{cap:FRAME})}};

// Saint-Chamond : longue caisse débordant largement un train de roulement court.
// pitched = M2 (toit à deux pentes, 75 long) ; sinon M1 (toit plat à kiosques). Relevés sur les plans.
function planSaint(pitched){
  const k=SC(),n=pitched?47:35,T=pitched?154:150;
  tracksOf(k,[...circle(18,18,(u,v)=>[131+u,209+v]),...circle(21,20,(u,v)=>[253+u,206+v]),[135,227],[244,227]],33,47,170);
  part(0,0,0);k.prof([[120,185],[262,185],[254,212],[130,212]],-33,33,HULL2);
  part(0,150,0);
  k.loft([[n,12,12,180,187],[n+12,49,49,166,196],[n+23,49,49,pitched?155:157,201],[n+34,49,49,T,204],[112,49,49,T,204],
          [120,49,49,T,183],[268,49,49,T,183],[277,49,49,T,202],[289,49,49,T,202],[305,49,49,T,180],[308,49,49,T,178],[325,14,14,T,178]],HULL);
  // Garde-boue arqué au-dessus de la chenille
  const arch=[[110,205],[118,190],[134,183],[262,181],[276,190],[286,202]];
  for(const s of [-1,1]){part(0,0,s*170);for(let i=1;i<arch.length;i++)k.seg([...arch[i-1],s*49],[...arch[i],s*49],1.8,HULL2)}
  const box=(a,b,w,z,y0,y1,col=HULL)=>k.slab(k.rect(a,b,w,z),y0,k.rect(a+1,b-1,w-1,z),y1,col);
  // Kiosque ovale du M1
  const cupola=(x,z,rx,rz,top)=>{const o=circle(1,14,(u,v)=>[x+u*rx,z+v*rz]);k.slab(o,T,o,top,HULL)};
  const pipe=pts=>{part(0,480,150);for(let i=1;i<pts.length;i++)k.seg(pts[i-1],pts[i],2.4,BELT)};
  part(0,400,0);
  if(pitched){
    for(const d of [-1,1])k.slab([[72,d*49],[310,d*49],[310,0],[72,0]],154,[[84,d],[303,d],[303,0],[84,0]],139,HULL2);
    box(75,97,12,35,152,129);                                   // capot d'observation, à gauche
    box(199,272,23,0,142,134);                                  // capot moteur
    k.seg([163,136,9],[193,136,9],4,BELT);
    pipe([[190,137,7],[203,142,-30],[216,147,-43],[318,148,-43]]);
  }else{
    cupola(80,35,14,12,137);cupola(80,-31,14,12,137);cupola(76,0,10,9,141);cupola(280,35,14,12,137);
    box(191,271,27,0,150,143);
    box(228,236,29,0,143,140,BELT);
    k.seg([153,146,11],[188,146,11],4,BELT);
    pipe([[188,147,11],[192,147,-12],[210,147,-39],[322,147,-39]]);
  }
  const gunZ=pitched?-12:-11,mgX=pitched?141:133;
  part(-300,150,0);
  k.prof([[pitched?14:12,172],[n+14,172],[n+14,178],[pitched?20:18,178]],gunZ-3,gunZ+3,BELT);
  k.gunTo([n+13,168,gunZ],[3,168,gunZ],3.4,true);
  // 4 mitrailleuses : avant droit, deux flancs, arrière droit
  part(-300,150,200);k.gunTo([n+11,167,-36],[n-6,167,-36],2);
  part(330,150,0);k.gunTo([315,167,-33],[334,167,-33],2);
  for(const s of [-1,1]){part(0,150,s*280);k.gunTo([mgX,169,s*49],[mgX,169,s*68],2)}
  return faces.splice(0);
}

// ---- FCM 1A : cotes en pixels du plan d'usine « Cuirassé d'assaut » (côté) ; largeurs d'après la photo de face (2,84 m) ----
const FCM=()=>planKit(196,1070,568);
const TRACKFCM=[[196,410],[215,378],[245,366],[300,368],[1130,408],[1180,412],[1222,445],[1232,470],[1215,505],[1140,540],[1050,562],[400,566],[330,560],[270,535],[225,485],[200,440]];
// late : configuration tardive, canon long et tourelleau rond à dôme
function planFCM(late){
  const k=FCM(),{prof,slab,seg,gunTo,lathe,at}=k;
  tracksOf(k,TRACKFCM,100,182,230);
  // Caisse étroite entre les chenilles, puis superstructure au-dessus d'elles
  part(0,0,0);prof([[262,372],[1165,372],[1165,490],[1100,535],[330,535],[262,450]],-100,100,HULL2);
  part(0,130,0);prof([[318,325],[1172,330],[1172,372],[318,372]],-101,101,HULL);
  // Caissons arrière débordant sur les chenilles, et plage qui dépasse à l'arrière
  for(const s of [-1,1]){part(160,60,s*200);prof([[990,328],[1172,328],[1172,385],[946,385]],s*101,s*140,HULL)}
  part(220,190,0);prof([[1172,322],[1262,322],[1262,330],[1172,330]],-100,100,HULL2);
  // Élargissements arrondis de la caisse sous la couronne de tourelle
  for(const s of [-1,1]){part(-60,80,s*160);prof([[445,340],[542,340],[538,360],[515,370],[470,370],[448,360]],s*101,s*122,HULL)}
  // Pot d'échappement couché sur la plage arrière, à gauche
  part(250,260,0);
  seg([820,300,40],[950,300,40],27,BELT);for(const x of [825,860,900,945])seg([x,300,40],[x+7,300,40],30,HULL2);
  seg([950,300,40],[1010,302,40],9,BELT);for(const x of [840,930])prof([[x,310],[x+16,310],[x+16,330],[x,330]],22,58,HULL2);
  // Tourelle tronconique à pans, toit descendant vers l'avant
  const r=faces.length;part(0,420,0);
  const base=[[372,-45],[410,-90],[470,-101],[570,-101],[642,-50],[642,50],[570,101],[470,101],[410,90],[372,45]];
  const roof=[[398,-35],[425,-72],[475,-86],[560,-86],[612,-42],[612,42],[560,86],[475,86],[425,72],[398,35]];
  solid(base.map(([x,z])=>at(x,325,z)),roof.map(([x,z])=>at(x,236-(x-398)*14/214,z)),HULL);
  if(late){
    part(0,620,0);lathe(528,14,230,42,190,40,HULL2);lathe(528,14,190,40,178,24,HULL);
    part(-300,420,0);seg([405,285,0],[365,285,0],26,HULL2);gunTo([380,285,0],[238,285,0],8,true);
  }else{
    part(0,620,0);
    prof([[497,232],[563,228],[560,196],[497,196]],10,75,HULL2);prof([[488,196],[566,196],[560,184],[495,184]],5,80,HULL);
    part(-300,420,0);seg([405,285,0],[378,285,0],24,HULL2);gunTo([395,285,0],[345,285,0],13,true);
  }
  // Mitrailleuse de tourelle, en rotule à droite du canon
  part(-300,420,-200);seg([400,272,-55],[378,272,-55],17,HULL2);gunTo([385,272,-55],[335,272,-55],4);
  turn(r,'Tourelle',k.at(507,0,0),[-180,180],'logique');
  // Mitrailleuse de caisse, rotule basse à l'avant gauche ; phares
  part(-320,0,120);seg([266,405,32],[252,405,32],18,HULL2);gunTo([258,405,32],[215,405,32],4);
  for(const z of [-72,72]){part(-200,0,z*2);seg([264,405,z],[246,405,z],19,BELT);seg([246,405,z],[242,405,z],13,METAL)}
  return faces.splice(0);
}

// A7V : prisme à flancs inclinés, proue et poupe en étrave, kiosque central
function planA7(female){
  const k=AV(),w=y=>92-(170-y)*24/128;
  tracksOf(k,[[80,170],[437,170],[428,185],[398,207],[130,207],[98,194]],46,81,190);
  part(0,0,0);k.prof([[95,160],[420,160],[395,192],[125,192]],-44,44,HULL2);
  part(0,180,0);
  const sec=(x,t,b=170)=>[x,92,w(t),t,b];
  k.loft([[47,12,10,96,150],sec(77,65),sec(217,42),sec(295,42),sec(447,65),[472,10,9,100,141]],HULL);
  part(0,450,0);
  k.slab(k.rect(222,295,64),42,k.rect(231,286,55),6,HULL);
  k.slab(k.rect(240,278,34),6,k.rect(244,274,30),2,HULL2);
  part(0,520,0);
  for(const s of [-1,1])for(const [x0,d] of [[231,-1],[286,1]]){const x=y=>x0+d*9*(y-6)/36+d*1.5;
    solid([[14,16],[34,16],[34,31],[14,31]].map(([z,y])=>k.at(x(y)-d*3,y,s*z)),[[14,16],[34,16],[34,31],[14,31]].map(([z,y])=>k.at(x(y),y,s*z)),HULL2)}
  for(const s of [-1,1]){
    part(-280,180,0);k.prof([[46,150],[54,130],[60,150]],s*27,s*32,BELT);k.prof([[48,82],[55,82],[55,104],[48,104]],s*17,s*31,HULL2);
    part(280,180,0);k.prof([[460,150],[466,130],[474,150]],s*27,s*32,BELT);
  }
  part(280,120,0);solid(circle(10,14,(u,v)=>k.at(468,136+v*.7,u)),circle(10,14,(u,v)=>k.at(475,136+v*.7,u)),HULL2);
  // Le plan ne montre, à chaque sabord, que le court tronçon de MG 08 qui dépasse de la casemate (le reste —
  // culasse, poignées — est à l'intérieur) : la longueur du segment donné à gunTo reste celle, visible, du plan.
  for(const s of [-1,1]){
    part(0,120,s*300);
    for(const x of [168,343])k.gunTo([x,82,s*78],[x,82,s*107],3.6);
    part(330,120,s*110);k.gunTo([462,97,s*37],[488,97,s*37],3.6);
    const plate=(pts,col,a=-2,b=1.2)=>solid(pts.map(([x,y])=>k.at(x,y,s*(w(y)+a))),pts.map(([x,y])=>k.at(x,y,s*(w(y)+b))),col);
    const box2=(x0,x1,y0,y1,col,b)=>plate([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],col,-2,b+2.6);   // assez saillant pour passer devant la tôle
    if(female)plate([[70,166],[452,166],[428,186],[402,191],[130,191],[92,184]],HULL);     // jupe basse de l'A7V femelle
    part(0,330,s*120);if(!female)k.seg([226,152,s*93],[272,124,s*86],2.4,BELT);
  }
  part(-300,180,0);
  if(female)for(const s of [-1,1])k.gunTo([54,92,s*24],[20,92,s*30],3.6);
  else{
    k.prof([[50,72],[60,68],[62,100],[50,100]],-14,14,HULL2);
    k.gunTo([54,87,0],[6,87,0],5,true);
  }
  return faces.splice(0);
}

// Mark VIII « Liberty »
function planMk8(){
  const k=M8();
  tracksOf(k,[[7,57],[14,47],[30,43],[70,39],[100,37],[240,36],[252,42],[298,85],[309,102],[307,112],[298,122],[275,129],[100,129],[75,124],[50,107],[25,85],[10,68]],33,55,200);
  part(0,0,0);k.prof([[33,62],[55,46],[97,40],[245,39],[298,88],[300,116],[270,122],[100,122],[55,104],[33,80]],-33,33,HULL2);
  part(0,300,0);
  k.slab(k.rect(97,157,32),40,k.rect(104,150,27),8,HULL);
  part(300,0,0);k.prof([[298,85],[320,85],[320,112],[298,112]],-31,31,HULL);
  part(0,600,0);k.prof([[108,8],[109,-7],[123,-7],[124,8]],-10,10,HULL);
  part(-150,200,0);k.prof([[66,47],[68,28],[99,28],[99,47]],-19,19,HULL);
  for(const s of [-1,1]){
    part(150,200,s*40);k.seg([190,37,s*24],[285,66,s*24],3,BELT);
    part(0,0,s*700);const c=[[28,48],[60,74],[110,100],[160,108],[210,100],[255,78],[285,56]];
    c.slice(1).forEach((b,i)=>k.seg([...c[i],s*56.5],[...b,s*56.5],1.4,BELT));
  }
  for(const s of [-1,1]){
    part(0,0,s*480);
    const plan=[[68,55],[79,76],[86,90],[117,90],[126,84],[128,55]].map(([x,z])=>[x,s*z]);
    const low=plan.map(([x,z])=>[x,s*(55+(Math.abs(z)-55)*.35)]);
    k.slab(plan,50,plan,103,HULL);k.slab(plan,103,low,116,HULL2);
    part(-250,0,s*520);k.gunTo([79,65,s*72],[53,65,s*72],3.4,true);
    part(0,0,s*620);k.gunTo([150,63,s*55],[150,63,s*73],1.8);
    part(0,300,s*110);k.gunTo([128,22,s*29],[128,22,s*41],1.8);
  }
  part(-250,300,0);k.gunTo([101,24,-14],[88,24,-14],1.8);k.gunTo([101,24,14],[88,24,14],1.8);
  part(250,300,0);k.gunTo([153,24,0],[167,24,0],1.8);
  return faces.splice(0);
}

// Mark IV : losange, rails de désembourbage, poutre en bois et sponsons
function planMk4(male){
  const k=M4();
  tracksOf(k,[[47,42],[53,33],[120,19],[250,19],[330,57],[345,73],[340,88],[293,97],[233,101],[143,100],[100,90],[53,57],[47,50]],28,48,190);
  part(0,0,0);k.prof([[72,45],[90,34],[130,24],[250,24],[318,62],[318,80],[285,92],[110,92],[72,62]],-28,28,HULL2);
  part(-150,250,0);k.prof([[86,48],[91,9],[122,9],[122,36]],-25,25,HULL);
  part(300,0,0);k.prof([[312,64],[326,66],[326,84],[312,84]],-24,24,HULL);
  for(const s of [-1,1]){
    part(0,0,s*420);
    const m=plan=>plan.map(([x,z])=>[x,s*z]);
    if(male){
      const plan=[[141,48],[152,73],[207,73],[213,48]];
      k.slab(m(plan),27,m(plan),66,HULL);
      k.slab(m(plan),66,m(plan.map(([x,z])=>[x,48+(z-48)*.35])),80,HULL2);
      part(-240,0,s*450);k.gunTo([152,45,s*66],[125,45,s*68],3,true);
      part(0,0,s*580);k.gunTo([194,46,s*72],[194,46,s*99],2.2);
    }else{
      k.slab(m([[142,48],[150,62],[205,62],[213,48]]),27,m([[142,48],[150,62],[205,62],[213,48]]),58,HULL);
      part(0,0,s*300);k.prof([[146,62],[208,62],[208,86],[146,86]],s*48,s*50,HULL2);
      part(0,0,s*580);for(const x of [158,196])k.gunTo([x,43,s*60],[x,43,s*80],2.2);
    }
    // Rails portés au-dessus des chenilles
    part(0,330,s*90);
    const rail=[[64,30],[93,8],[197,3],[267,8],[333,58]];
    rail.slice(1).forEach((b,i)=>k.seg([...rail[i],s*24],[...b,s*24],1.8,WOOD));
    for(const [x,y] of [[93,8],[197,3],[267,8]])k.seg([x,y,s*24],[x,y<5?24:28,s*24],1.5,BELT);
  }
  part(100,520,0);k.prof([[277,7],[288,7],[288,17],[277,17]],-57,59,WOOD);   // poutre de désembourbage
  part(0,230,0);k.seg([138,18,7],[178,18,7],4,BELT);k.seg([178,18,7],[262,23,7],2,BELT);
  part(-330,250,0);k.gunTo([88,27,0],[66,27,0],2.2);
  return faces.splice(0);
}

// K-Wagen : caisse géante et sponsons en saillie arrondie (plan retourné pour placer l'avant à gauche)
function planKW(){
  const k=KW(),F=x=>436-x;
  tracksOf(k,[[9,77],[10,43],[18,28],[32,18],[410,18],[422,28],[428,50],[410,80],[397,100],[353,115],[50,116],[27,103],[15,80]].map(([x,y])=>[F(x),y]),29,52,230);
  part(0,0,0);k.prof([[12,45],[35,21],[405,21],[425,52],[400,95],[355,108],[55,108],[18,75]].map(([x,y])=>[F(x),y]),-29,29,HULL2);
  for(const s of [-1,1]){
    part(0,0,s*480);
    for(const plan of [[[77,52],[105,74],[230,75],[230,52]],[[230,52],[230,75],[288,104],[320,104],[343,80],[368,52]]]){
      const m=plan.map(([x,z])=>[F(x),s*z]);k.slab(m,19,m,86,HULL);
    }
    part(-300,0,s*620);k.gunTo([F(350),57,s*75],[F(382),57,s*101],3.4,true);
    part(300,0,s*620);k.gunTo([F(246),57,s*80],[F(210),57,s*108],3.4,true);
  }
  part(0,160,0);k.prof([[12,42],[19,23],[32,12],[410,12],[424,23],[431,53],[405,32],[34,32],[20,42]].map(([x,y])=>[F(x),y]),-54,54,HULL);   // toit et tôles d’extrémité pleine largeur
  part(0,330,0);
  for(const z of [-10,10]){k.seg([F(146),14,z],[F(178),14,z],6,BELT);k.seg([F(178),14,z],[F(210),14,z],5,HULL2)}
  k.lathe(F(344),12,22,14,4,13,HULL);
  k.lathe(F(298),12,22,11,11,9,HULL2);
  part(-330,150,0);k.gunTo([10,44,16],[-4,44,16],1.7);                      // nez
  for(const d of [-1,1]){
    part(-200,150,d*300);k.gunTo([50,44,d*52],[50,44,d*71],1.7);              // flancs avant
    part(-200,150,d*680);k.gunTo([120,44,d*103],[110,44,d*118],1.7);          // pointe des sponsons
    part(300,150,d*500);k.gunTo([345,44,d*63],[357,44,d*79],1.7);             // arrière des sponsons
  }
  return faces.splice(0);
}

// LK II : capot moteur à l'avant, casemate et tourelle à l'arrière
// sw : Strv m/21 (21), son n° 5 à canon de 37 mm (37) ou m/21-29 (29), LK II assemblé en Suède ; formes propres relevées sur photos, positions estimées
function planLK(sw){
  const k=LK();
  tracksOf(k,[[237,160],[242,148],[252,142],[610,172],[617,185],[616,194],[600,210],[570,226],[350,227],[310,217],[250,180],[239,170]],55,77,200);
  part(0,0,0);k.prof([[262,138],[600,168],[612,192],[570,215],[350,215],[262,170]],-47,47,HULL2);
  part(-220,200,0);
  if(sw){ // capot à pans des Strv : bande centrale plate, deux pans inclinés, face avant hexagonale (photos)
    k.loft([[243,46,22,112,124],[432,46,22,104,116]],HULL);
    k.loft([[243,46,46,124,126],[262,46,46,123.2,139],[432,46,46,116,150]],HULL);
    const on=(x,f,s)=>{const u=(x-243)/189,t=112-8*u,m=124-8*u;return[x,t+(m-t)*f-1.2,s*(22+24*f)]};
    for(const s of [-1,1]){ // trappe moteur de chaque pan, et trois lames de persienne
      const p=[[300,.12],[386,.12],[386,.92],[300,.92]].map(([x,f])=>on(x,f,s));
      p.forEach((a,i)=>k.seg(a,p[(i+1)%4],1.4,HULL2));
      for(const y of [126,134,142])k.prof([[390,y],[438,y],[438,y+4],[390,y+4]],s*45,s*50,HULL2);
    }
  }else k.prof([[243,112],[432,104],[434,150],[262,139]],-46,46,HULL);
  part(0,230,0);
  const m=(x,w,t,b)=>[x,w,w,t,b];
  k.loft([m(432,42,106,166),m(442,50,79,167),m(468,60,77,170),m(568,60,77,177),m(590,57,100,180),m(622,48,170,182)],HULL);
  const r1=faces.length;part(0,470,0);
  k.lathe(522,10,77,45,50,44,HULL);k.lathe(522,10,50,44,43,40,HULL2);
  k.lathe(540,12,43,26,32,25,HULL);
  if(sw){ // boîte à face plate à l’avant de la tourelle, puis manchon rond
    k.prof([[465,51],[484,51],[484,76],[465,76]],-17,17,HULL);
    k.seg([466,64,0],[453,64,0],10,HULL);
    if(sw!==29)k.lathe(573,8,78,8,50,8,HULL2);   // réservoir d’acétylène de l’éclairage, à l’arrière de la tourelle
  }
  part(-300,470,0);if(sw===37)k.gunTo([465,64,0],[436,64,0],4,true);else if(sw)k.gunTo([467,64,0],[436,64,0],4);else k.gunTo([481,64,0],[447,64,0],4);turn(r1,'Tourelle',k.at(522,0,0),[-180,180],'logique');
  if(sw){ // mitrailleuse de caisse (deux sources ; emplacement estimé) et phares électriques du m/21-29
    part(-300,300,100);k.gunTo([439,92,24],[418,92,24],3);
    if(sw===29){part(-300,200,0);for(const z of [-30,30])k.seg([250,119,z],[238,119,z],7,GUN)}
  }
  return faces.splice(0);
}

// ---- Orion-Wagen : « pedrail » (patins sur ressorts au lieu de chenilles) ; largeur ≈ 2 m, longueur ≈ 7 m (source unique) ----
const ORION1=()=>planKit(10,1945,653),ORION2=()=>planKit(18,785,445);   // px d'un profil moderne (×3) et d'un tracé sur photo
// Pose sur une boucle en piste de stade (brins droits de x0 à x1, demi-tours de rayon r) à l'abscisse s :
// pied b sur l'axe, tangente t (sens d'avance), normale n vers l'extérieur. down : +1 si y descend (px du plan), -1 s'il monte (modèle)
export function loopPose(loop,s,down,half){
  if(half){   // patin rigide posé en corde : ses bouts sont sur le contour, deux voisins se rejoignent même dans un angle
    const a=loopPose(loop,s-half,down).b,c=loopPose(loop,s+half,down).b,l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,t=[(c[0]-a[0])/l,(c[1]-a[1])/l];
    return{b:[(a[0]+c[0])/2,(a[1]+c[1])/2],t,n:[t[1],-t[0]],l};
  }
  if(loop.poly){   // contour d’une chenille, sommets parcourus brin du bas vers l’arrière (y vers le haut)
    const {poly,cum,P}=loop;s=((s%P)+P)%P;
    let i=0;while(cum[i+1]<s)i++;
    const a=poly[i],b=poly[(i+1)%poly.length],l=cum[i+1]-cum[i],t=[(b[0]-a[0])/l,(b[1]-a[1])/l];
    return{b:[a[0]+t[0]*(s-cum[i]),a[1]+t[1]*(s-cum[i])],t,n:[t[1],-t[0]]};
  }
  const {x0,x1,y,r}=loop;
  const L=x1-x0,A=Math.PI*r,P=2*(L+A);s=((s%P)+P)%P;
  if(s<L)return{b:[x0+s,y],t:[1,0],n:[0,down]};
  if(s<L+A){const a=(s-L)/r,c=Math.cos(a),q=Math.sin(a);return{b:[x1,y],t:[c,-q*down],n:[q,c*down]}}
  if(s<2*L+A)return{b:[x1-(s-L-A),y],t:[-1,0],n:[0,-down]};
  const a=(s-2*L-A)/r,c=Math.cos(a),q=Math.sin(a);return{b:[x0,y],t:[-c,q*down],n:[-q,-c*down]};
}
// Pedrail d'un flanc : n patins à ressort qui font le tour d'un rail, roues d'extrémité (barbotin denté à l'arrière).
// R : rayon au bas des semelles ; z0..z1 : largeur des patins. Les patins portent walk et défilent en « Rouler » (main.js)
function orionGear(k,{x0,x1,y,R,n,z0,z1,core,drop=170}){
  const {prof,seg,at}=k,loop={x0,x1,y,r:R*.8},P=2*(x1-x0+Math.PI*loop.r),pitch=P/n,w=pitch*.46;
  const X=x=>at(x,0,0)[0],u=X(1)-X(0),model={x0:X(x0),x1:X(x1),y:at(0,y,0)[1],r:loop.r*u};
  for(const s of [-1,1]){
    const zc=s*(z0+z1)/2,hw=(z1-z0)/2,cyl=(a,b,za,zb,r,col)=>seg([a,b,za],[a,b,zb],r,col);
    part(0,-drop,s*330);
    for(let i=0;i<n;i++){
      const at0=pitch*(i+.5),o=loopPose(loop,at0,1),Q=(a,v)=>[o.b[0]+o.t[0]*a+o.n[0]*v*R,o.b[1]+o.t[1]*a+o.n[1]*v*R];
      const from=faces.length,plate=(pts,za,zb,col)=>prof(pts.map(([a,v])=>Q(a,v)),za,zb,col);
      const box=(a,v0,v1,za,zb,col)=>plate([[-a,v0],[a,v0],[a,v1],[-a,v1]],za,zb,col),mid=k=>[zc-hw*k,zc+hw*k];
      // empilés sans se traverser : l'arbre de tri reste léger pendant le défilement
      plate([[-w,.86],[w,.86],[w*.62,.97],[w*.25,1],[-w*.25,1],[-w*.62,.97]],s*z0,s*z1,GUN);          // semelle bombée
      box(w*.45,.8,.86,...mid(.6),PLATE);                                                            // talon
      box(w*.2,.74,.8,...mid(.3),HULL);box(w*.14,.68,.74,...mid(.2),BELT);box(w*.2,.62,.68,...mid(.3),HULL); // ressort
      box(w*.5,.54,.62,...mid(.4),BELT);                                                             // chariot
      for(const a of [-w*.25,w*.25])plate(Array.from({length:6},(_,i)=>[a+Math.cos(i*Math.PI/3)*R*.07,.47+Math.sin(i*Math.PI/3)*.07]),...mid(.55),PLATE); // galets
      for(const f of faces.slice(from))f.walk={loop:model,s:at0*u};
    }
    // Rail fermé sur lequel roulent les galets, entretoisé à la caisse
    const Rr=R*.37,pts=[];
    for(let a=0;a<=5;a++){const t=Math.PI*a/5;pts.push([x1+Math.sin(t)*Rr,y+Math.cos(t)*Rr])}
    for(let a=0;a<=5;a++){const t=Math.PI*a/5;pts.push([x0-Math.sin(t)*Rr,y-Math.cos(t)*Rr])}
    pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];seg([p[0],p[1],zc],[q[0],q[1],zc],R*.035,HULL2)});
    for(const x of [x0,(x0+x1)/2,x1])seg([x,y,s*core],[x,y,zc],R*.06,BELT);
    seg([(x0+x1)/2,y-Rr,zc],[(x0+x1)/2,y+Rr,zc],R*.05,BELT);
    // Roues d'extrémité : moyeu, rayons, jante ; dents au barbotin arrière
    for(const [x,drive] of [[x0,false],[x1,true]]){
      const rw=R*.3,za=zc-hw*.25,zb=zc+hw*.25;
      const disc=(r,n)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*r,y+Math.sin(i*2*Math.PI/n)*r]);
      prof(disc(rw,12),za,zb,HULL);                                                        // voile de roue
      cyl(x,y,za-s*4,zb+s*4,R*.09,BELT);
      for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(x+Math.cos(a)*rw*.6,y+Math.sin(a)*rw*.6,za-s*2,zb+s*2,R*.045,BELT)}   // trous d’allègement
      if(drive)for(let i=0;i<10;i++){const a=i*Math.PI/5;seg([x+Math.cos(a)*rw*.9,y+Math.sin(a)*rw*.9,zc],[x+Math.cos(a)*rw*1.28,y+Math.sin(a)*rw*1.28,zc],R*.035,GUN)}
    }
  }
  part(0,-drop,0);for(const x of [x0,x1])seg([x,y,-core],[x,y,core],R*.07,BELT);                       // arbres transversaux
}
function planOrion1(){
  const k=ORION1(),{prof,seg,at}=k;
  const flank=[[395,390],[1730,390],[1730,515],[1600,575],[1450,588],[950,585],[680,570],[395,490]];
  part(0,0,0);prof(flank,-155,155,HULL2);
  for(const s of [-1,1]){
    part(0,40,s*720);prof(flank,s*262,s*268,HULL2);
    for(const x of [655,950,1190,1435,1565])prof([[x,397],[x+36,397],[x+36,566],[x,566]],s*268,s*272,PLATE);   // montants rivetés
    for(const x of [673,968,1208,1453,1583])for(const y of [430,520])seg([x,y,s*272],[x,y,s*278],9,BELT);        // boulons
    prof([[755,437],[825,437],[825,505],[755,505]],s*268,s*274,HULL);prof([[1180,455],[1240,455],[1240,498],[1180,498]],s*268,s*280,HULL); // trappes
  }
  part(0,140,0);prof([[15,418],[215,275],[1955,275],[1945,395],[430,395]],-262,262,HULL);
  prof([[1730,395],[1945,395],[1930,435],[1730,515]],-262,262,HULL);
  // Dos de tortue : flancs rentrants jusqu'à l'arête du toit
  part(0,300,0);const zy=y=>262-110*(275-y)/175,deck=(a,b)=>solid([at(a[0],275,-262),at(b[0],275,-262),at(b[0],275,262),at(a[0],275,262)],[at(a[0],a[1],-zy(a[1])),at(b[0],b[1],-zy(b[1])),at(b[0],b[1],zy(b[1])),at(a[0],a[1],zy(a[1]))],HULL);
  deck([215,243],[1115,100]);deck([1115,100],[1400,100]);deck([1400,100],[1855,203]);
  solid([at(1855,275,-262),at(1955,275,-262),at(1955,275,262),at(1855,275,262)],[at(1855,203,-zy(203)),at(1870,215,-zy(215)),at(1870,215,zy(215)),at(1855,203,zy(203))],HULL);
  part(0,480,0);prof([[1115,100],[1115,42],[1380,34],[1400,100]],-90,90,HULL);                    // poste du conducteur, à l'arrière
  prof([[1070,62],[1115,38],[1115,52],[1075,72]],-80,80,HULL2);prof([[1380,32],[1450,72],[1444,80],[1380,46]],-80,80,HULL2);
  // Avant-train : caisson, châssis et roue directrice unique
  part(-240,0,0);prof([[35,418],[395,418],[395,495],[35,495]],-150,150,HULL2);
  for(const s of [-1,1])prof([[60,495],[345,495],[345,525],[60,525]],s*40,s*62,BELT);
  part(-380,-80,0);roadWheel(k,200,538,115,-36,36,'wire');seg([200,538,-60],[200,538,60],16,BELT);
  part(0,-220,0);orionGear(k,{x0:520,x1:1640,y:528,R:125,n:18,z0:168,z1:256,core:155});
  return faces.splice(0);
}
// turreted : projet (superstructure blindée et tourelle arrière) ; sinon le prototype découvert de la photo
function planOrion2(turreted){
  const k=ORION2(),{prof,seg,gunTo,lathe}=k;
  const side=[[18,268],[800,265],[800,360],[645,420],[145,420],[18,358]];
  part(0,0,0);prof(side,-48,48,HULL2);
  part(0,90,0);prof([[18,265],[800,262],[800,274],[18,278]],-114,114,HULL);                         // pont
  for(const s of [-1,1]){
    part(0,0,s*520);prof(side,s*109,s*113,HULL);
    prof([[80,300],[130,285],[720,285],[755,320],[720,355],[640,385],[170,385],[80,340]],s*113,s*115,HULL2);   // tracé des rivets du chemin de patins
  }
  part(0,160,0);prof(turreted?[[18,268],[60,228],[310,228],[310,265]]:[[18,268],[52,246],[68,265]],-108,108,HULL2);                       // plage avant
  prof([[745,265],[745,228],[775,228],[800,265]],-108,108,HULL2);                                   // tableau arrière
  if(turreted){
    part(0,300,0);prof([[310,266],[310,208],[600,208],[600,266]],-100,100,HULL);prof([[600,266],[600,228],[775,228],[800,265]],-106,106,HULL);
    for(const s of [-1,1])for(let y=218;y<256;y+=10)prof([[340,y],[450,y],[450,y+4],[340,y+4]],s*100,s*102,GUN);
    const r=faces.length;part(0,520,0);lathe(491,16,208,100,200,100,HULL2);lathe(491,16,200,96,128,96,HULL);lathe(491,16,128,70,115,60,HULL2);
    for(const [dx,dz] of [[-1,0],[0,-1],[0,1],[1,0]]){seg([491+dx*85,165,dz*85],[491+dx*104,165,dz*104],13,HULL2);gunTo([491+dx*100,165,dz*100],[491+dx*155,165,dz*155],5)}
    turn(r,'Tourelle',k.at(491,0,0),[-180,180],'logique');
  }else{
    part(-60,260,0);prof([[318,265],[318,232],[355,228],[470,232],[470,265]],-70,70,HULL2);          // capot du moteur et persiennes
    for(let x=372;x<460;x+=14)prof([[x,233],[x+7,233],[x+7,238],[x,238]],-60,60,GUN);
    part(120,300,0);seg([560,268,30],[560,215,30],4,GUN);seg([555,213,12],[555,213,48],4,GUN);       // direction et siège, à découvert
    prof([[600,252],[650,252],[650,262],[600,262]],8,52,WOOD);prof([[646,208],[660,208],[652,252],[642,252]],8,52,WOOD);
    seg([625,262,30],[625,268,30],6,BELT);
    for(const s of [-1,1])seg([512,268,s*90],[512,215,s*90],5,BELT);
  }
  part(0,-200,0);orionGear(k,{x0:200,x1:600,y:365,R:80,n:18,z0:56,z1:104,core:48,drop:360});
  return faces.splice(0);
}

// LK I : pas de plan ; en cm (x depuis l'avant, y = 252 - hauteur), proportions lues sur la photo du Bundesarchiv, cotes 508 × 195 × 252
const LK1=()=>planKit(0,508,252);
function planLK1(){
  const k=LK1(),{prof,seg,gunTo,lathe,at}=k,H=p=>p.map(([x,h])=>[x,252-h]);
  tracksOf(k,H([[0,35],[8,66],[32,82],[130,80],[430,74],[490,68],[508,45],[495,16],[462,0],[75,0],[20,12]]),79,97,220);
  // Armature avant entre les chenilles : deux bras et une traverse
  part(-200,0,0);seg([18,212,-80],[18,212,80],4,BELT);
  for(const s of [-1,1]){seg([18,212,s*80],[150,205,s*55],4,BELT);seg([45,196,s*80],[150,190,s*55],3,BELT)}
  part(0,0,0);prof(H([[135,35],[480,35],[480,80],[135,60]]),-79,79,HULL2);
  // Capot haut, radiateur incliné vers le pilote
  part(-160,120,0);prof(H([[135,55],[275,60],[275,156],[165,150]]),-56,56,HULL);
  // Caisse de combat, plus haute, puis tourelle ronde à l'arrière
  part(0,180,0);prof(H([[275,60],[478,60],[478,185],[292,185],[275,156]]),-64,64,HULL);
  const r=faces.length;part(0,420,0);lathe(410,18,67,50,7,50,HULL);lathe(410,18,7,42,0,40,HULL2);
  part(-280,420,0);seg([366,35,0],[352,35,0],13,HULL2);gunTo([360,35,0],[318,35,0],3);
  turn(r,'Tourelle',k.at(410,0,0),[-180,180],'logique');
  return faces.splice(0);
}

// Fiat 3000 : cotes en pixels du plan du modèle 30 ; le modèle 21 n'en diffère ici que par l'armement
function planFiat(canon){
  const k=FI(),round=(x,z,r0,y0,r1,y1,col)=>{const o=r=>circle(r,18,(u,v)=>[x+u,z+v]);k.slab(o(r0),y0,o(r1),y1,col)};
  tracksOf(k,[[112,610],[130,545],[170,505],[240,470],[330,452],[420,458],[1000,530],[1055,560],[1078,610],[1070,660],[1030,705],[960,740],[850,752],[300,752],[210,725],[145,680]],140,230,230);
  part(0,0,0);k.prof([[365,440],[1000,440],[1000,640],[940,700],[365,700]],-140,140,HULL2);
  // Nez effilé
  part(-220,0,0);k.loft([[140,45,55,580,640],[260,60,100,500,690],[366,75,135,440,700]],HULL);
  // Poste de pilotage et capot moteur
  part(0,150,0);k.prof([[350,445],[366,382],[680,382],[680,445]],-137,137,HULL);
  part(150,150,0);k.prof([[680,357],[955,357],[985,385],[1010,445],[680,445]],-137,137,HULL);
  for(const s of [-1,1]){part(100,100,s*300);k.seg([695,420,s*180],[925,420,s*180],26,HULL2);k.seg([925,420,s*180],[965,432,s*150],10,BELT)}
  // Caisson du radiateur et queue en forme de benne
  part(300,0,0);k.prof([[995,468],[1062,468],[1062,655],[995,655]],-82,82,HULL);
  k.seg([1060,470,0],[1062,368,0],11,BELT);k.seg([1062,372,0],[1062,360,0],18,BELT);
  for(const s of [-1,1]){part(420,0,s*120);k.prof([[1050,505],[1245,468],[1215,555],[1150,605],[1060,622]],s*66,s*82,HULL2)}
  part(420,60,0);k.prof([[1108,436],[1230,455],[1220,500],[1100,492]],-66,66,HULL);
  k.seg([1215,555,-66],[1215,555,66],9,BELT);k.seg([1150,605,-66],[1150,605,66],9,BELT);
  // Tourelle octogonale et tourelleau décalé à gauche
  const r2=faces.length;part(0,380,0);
  const base=[[375,-45],[420,-125],[515,-150],[610,-120],[678,-45],[678,45],[610,120],[515,150],[420,125],[375,45]];
  k.slab(base,382,base.map(([x,z])=>[532+(x-532)*.85,z*.86]),232,HULL);
  part(0,560,0);round(573,48,48,232,48,196,HULL2);const dome=faces.length;round(573,48,66,196,60,184,HULL);round(573,48,60,184,40,172,HULL);round(573,48,40,172,16,167,HULL);
  for(const f of faces.slice(dome))if(f.pts.length<=4)f.edge=f.edge.map(()=>false); // dôme lisse
  // Masque et armement
  part(-300,380,0);
  if(canon){
    k.prof([[362,278],[396,276],[398,345],[366,345]],-82,-14,HULL2);
    k.prof([[318,278],[372,278],[372,292],[318,292]],-60,-36,BELT);
    k.gunTo([370,317,-48],[135,317,-48],12,true);
  }else{
    k.prof([[368,288],[396,286],[397,348],[370,348]],-48,48,HULL2);
    for(const z of [-20,20])k.gunTo([374,319,z],[226,319,z],8.5);
  }
  turn(r2,'Tourelle',k.at(527,0,0),[-180,180],canon?'historique':'logique');
  return faces.splice(0);
}

// ---- Automitrailleuses : roue commune (pneu, puis jante peinte sur ses deux faces) ----
let WHEELS=[];
function roadWheel(k,x,y,r,z0,z1,style,spare){
  const from=faces.length,ring=z=>circle(r,24,(u,v)=>k.at(x+u,y+v,z));
  solid(ring(z0),ring(z1),BELT);
  for(const f of faces.slice(from))if(f.pts.length===24){f.wheel=style;f.spare=spare}
  WHEELS.push({faces:faces.slice(from),spare});
}
function wheelDecor(f,put){
  const [cx,cy]=[0,1].map(i=>f.pts.reduce((t,p)=>t+p[i],0)/f.pts.length),z=f.pts[0][2],r=Math.hypot(f.pts[0][0]-cx,f.pts[0][1]-cy);
  const add=(b,pts,color,line)=>put(b,pts,color,line,f.spare?undefined:{spin:[cx,cy,r]});
  const disc=(q,color,dx=0,dy=0,n=24,line=true)=>add(f,ngon(r*q,n).map(([u,v])=>[cx+dx+u,cy+dy+v,z]),color,line);
  if(f.wheel==='disc'){
    disc(.8,METAL);disc(.72,HULL);
    for(let i=0;i<8;i++){const a=i*Math.PI/4+.4;disc(.06,SLOT,r*.54*Math.cos(a),r*.54*Math.sin(a),8,false)}
    disc(.3,METAL);disc(.1,SLOT);
  }else if(f.wheel==='wood'||f.wheel==='steel'){
    const spoke=f.wheel==='wood'?WOOD:HULL;
    disc(.8,METAL);disc(.72,SLOT);
    for(let i=0;i<12;i++){const a=i*Math.PI/6,c=Math.cos(a),n=Math.sin(a),w=r*.07;add(f,[[cx-w*n,cy+w*c,z],[cx+r*.73*c-w*n*.6,cy+r*.73*n+w*c*.6,z],[cx+r*.73*c+w*n*.6,cy+r*.73*n-w*c*.6,z],[cx+w*n,cy-w*c,z]],spoke,false)}
    disc(.24,spoke);disc(.1,SLOT);
  }else{ // fils
    // roue à fils : le fond est vide (on voit à travers), les rayons fins sont clairs, deux fois plus nombreux, décalés comme des fils croisés
    disc(.8,SLOT);disc(.72,HOLE);
    for(let i=0;i<32;i++){const a=i*Math.PI/16,c=Math.cos(a),n=Math.sin(a),w=r*.012,off=i%2?.1:-.1;add(f,[[cx-w*n+off*r*.2*c,cy+w*c+off*r*.2*n,z],[cx+r*.73*c,cy+r*.73*n,z],[cx+w*n+off*r*.2*c,cy-w*c+off*r*.2*n,z]],METAL,false)}
    disc(.22,METAL);disc(.08,SLOT);
  }
}
// Tourelle « Amirauté » : cylindre coupé par deux pans de toit inclinés vers les côtés
function admiraltyTurret(k,cx,R,F,base,sh,top){
  const side=[.999,.91,.78,.62].map(q=>q*R),zs=[...side.map(z=>-z),-F,-F/2,0,F/2,F,...side.reverse()];
  const xs=z=>Math.sqrt(R*R-z*z),roof=z=>Math.abs(z)<=F?top:top+(sh-top)*(Math.abs(z)-F)/(R-F);
  const outline=zz=>[...zz.map(z=>[cx-xs(z),z]),...[...zz].reverse().map(z=>[cx+xs(z),z])];
  solid(outline(zs).map(([x,z])=>k.at(x,base,z)),outline(zs).map(([x,z])=>k.at(x,roof(z),z)),HULL,{noB:true});
  for(const [a,b] of [[0,5],[4,9],[8,13]]){
    const pts=outline(zs.slice(a,b));
    solid(pts.map(([x,z])=>k.at(x,roof(z),z)),pts.map(([x,z])=>k.at(x,roof(z)+3,z)),HULL,{noB:true});
  }
}
// ---- Rolls-Royce : cotes en pixels de la vue de côté gauche du plan du modèle 1920 ----
const RR=()=>planKit(58,1327,603);
function planRolls(v){
  const k=RR(),{prof,slab,loft,seg,gunTo,at}=k,old=v==='rr14',style=old?'wire':'disc';
  // Châssis et trains
  part(0,-120,0);
  for(const s of [-1,1])prof([[120,430],[1340,430],[1340,462],[120,462]],s*70,s*98,BELT);
  prof([[520,462],[900,462],[900,530],[520,530]],-72,72,BELT);
  for(const x of [210,1166]){part(0,-60,0);seg([x,494,-178],[x,494,178],13,BELT)}
  for(const x of [210,1166])for(const s of [-1,1]){part(0,-80,0);prof([[x-22,460],[x+22,460],[x+22,494],[x-22,494]],s*70,s*98,BELT)}   // ressorts, du châssis à l'essieu
  for(const s of [-1,1]){
    part(0,0,s*190);roadWheel(k,210,492,115,s*176,s*222,style);
    roadWheel(k,1166,488,115,s*160,s*196,style);roadWheel(k,1166,488,115,s*204,s*240,style);  // roues arrière jumelées
    part(0,0,s*320);roadWheel(k,800,old?345:340,115,s*174,s*220,style,true);                       // roues de secours
  }
  // Radiateur blindé : deux volets en V, puis capot à arête
  part(-260,0,0);
  slab([[128,0],[168,-98],[205,-100],[205,100],[168,98]],440,[[128,0],[168,-98],[205,-100],[205,100],[168,98]],262,HULL);
  part(-150,60,0);
  loft([[200,100,100,270,430],[553,114,114,262,430]],HULL);
  const ridge=(x,w,y)=>[at(x,y+40,-w),at(x,y,0),at(x,y+40,w)];
  solid(ridge(200,100,232),ridge(553,114,222),HULL2);
  seg([205,230,0],[550,221,0],7,BELT);                                                          // charnière du capot
  // Auvent puis poste de combat
  part(0,130,0);
  loft([[553,114,114,232,430],[700,175,175,185,430]],HULL);
  prof([[700,184],[1030,184],[1030,430],[700,430]],-175,175,HULL);
  const tail=[[1030,-175],[1143,0],[1030,175]];slab(tail,215,tail,184,HULL);
  prof([[1030,215],[1060,215],[1060,300],[1030,430]],-140,140,HULL2);
  // Tourelle : cylindre coupé par deux pans de toit inclinés vers les côtés
  const r3=faces.length;part(0,420,0);
  const top=old?40:22;
  admiraltyTurret(k,913,187,85,184,old?112:107,top);
  const hatch=[[835,-40],[870,-75],[960,-75],[995,-40],[995,40],[960,75],[870,75],[835,40]];
  slab(hatch,top,hatch,top-10,HULL2);
  if(v==='rr20a'||v==='rr24'){const rc=faces.length;part(0,560,0);k.lathe(935,14,top-10,58,top-52,54,HULL);k.lathe(935,14,top-52,54,top-62,30,HULL2);turn(rc,'Tourelleau du chef',k.at(935,0,0),[-180,180],'logique')} // tourelleau du chef
  else seg([990,top,-45],[990,top-30,-45],5,BELT);
  part(-320,420,0);gunTo([728,106,0],[596,106,0],7);turn(r3,'Tourelle',k.at(913,0,0),[-180,180],'logique');
  // Garde-boue avant en arc, puis marchepied
  const arc=[[88,362],[140,338],[215,333],[285,352],[335,395],[378,490]];
  for(const s of [-1,1]){
    part(0,0,s*330);
    for(let i=0;i<arc.length-1;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];prof([[a,ya],[b,yb],[b,yb+13],[a,ya+13]],s*130,s*245,HULL2)}
    prof([[375,481],[1000,481],[1000,495],[375,495]],s*165,s*232,HULL2);
    part(-260,60,s*120);seg([88,340,s*120],[130,340,s*120],34,HULL2);seg([86,340,s*120],[90,340,s*120],27,METAL);  // phares
  }
  // Coffre long du marchepied : à droite seulement
  part(0,0,-300);prof([[373,388],[995,388],[995,481],[373,481]],-228,-178,HULL);
  // Plateau arrière : plancher, coffres, ridelles ajourées et montants
  part(330,0,0);prof([[1030,370],[1380,370],[1380,388],[1030,388]],-215,215,HULL2);
  for(const s of [-1,1]){
    part(330,90,s*150);prof([[1030,215],[1380,215],[1380,282],[1030,282]],s*138,s*215,HULL);
    prof([[978,286],[1385,286],[1385,298],[978,298]],s*205,s*222,HULL2);
    part(330,0,s*150);
    if(old)prof([[1040,298],[1376,298],[1376,370],[1040,370]],s*196,s*207,HULL);
    for(const x of [1068,1190,1320,1364])prof([[x,298],[x+16,298],[x+16,370],[x,370]],s*206,s*218,HULL2);
    prof([[998,298],[1018,298],[1018,515],[998,515]],s*205,s*222,HULL2);
    prof([[1320,388],[1340,388],[1340,515],[1320,515]],s*80,s*98,BELT);
  }
  return faces.splice(0);
}

// ---- Rolls-Royce 1921 Indian Pattern : cotes en pixels de la vue gauche agrandie cinq fois ----
const RRI=()=>planKit(15,2020,1108);
function planRollsIndian(){
  const k=RRI(),{prof,slab,loft,seg,gunTo,lathe,at}=k;
  // Châssis, essieux et roues à disque
  part(0,-150,0);
  for(const s of [-1,1])prof([[90,900],[1930,900],[1930,945],[90,945]],s*130,s*175,BELT);
  for(const [x,y] of [[240,930],[1740,927]]){
    seg([x,y,-262],[x,y,262],22,BELT);
    for(const s of [-1,1]){part(0,-60,s*220);roadWheel(k,x,y,178,s*262,s*372,'disc')}
    part(0,-150,0);
  }
  for(const s of [-1,1]){part(-200,-100,s*80);seg([40,925,s*150],[110,925,s*150],20,BELT)}
  // Radiateur blindé, bouchon, capot à arête
  part(-300,0,0);prof([[205,630],[232,630],[232,865],[205,865]],-130,130,HULL);
  seg([262,590,0],[262,525,0],16,HULL2);
  part(-160,40,0);loft([[230,135,135,628,862],[775,172,172,640,862]],HULL);
  const ridge=(x,w,e,t)=>[at(x,e,-w),at(x,t,0),at(x,e,w)];
  solid(ridge(230,135,628,578),ridge(775,172,640,574),HULL2);
  // Phares et feux de position
  for(const s of [-1,1]){
    part(-340,0,s*140);seg([228,658,s*186],[170,658,s*186],50,HULL2);seg([170,658,s*186],[166,658,s*186],40,METAL);
    seg([228,668,s*280],[200,668,s*280],22,HULL2);seg([200,668,s*280],[197,668,s*280],15,METAL);
    seg([215,668,s*130],[215,668,s*280],7,BELT);
  }
  // Auvent évasé puis caisse de combat et arrière en pente
  part(0,110,0);loft([[775,172,172,575,862],[900,212,212,520,862],[1010,242,242,505,862],[1085,262,262,412,862]],HULL);
  const body=[[1085,-262],[1260,-302],[1450,-316],[1640,-316],[1640,316],[1450,316],[1260,302],[1085,262]];
  slab(body,862,body,412,HULL);
  part(180,110,0);prof([[1640,412],[1770,414],[1850,460],[1985,700],[1975,862],[1640,862]],-212,212,HULL);
  prof([[1850,452],[1884,440],[2040,688],[2004,706]],-186,186,HULL2);                       // volet arrière rapporté
  part(260,0,0);prof([[1890,862],[1975,862],[1975,990],[1890,990]],-206,206,HULL2);
  // Tourelle en dôme, quatre rotules et coupole
  const r5=faces.length;part(0,420,0);
  for(const [y0,r0,y1,r1] of [[412,322,394,322],[394,314,325,308],[325,308,250,278],[250,278,190,222],[190,222,146,128]])lathe(1400,16,y0,r0,y1,r1,HULL);
  const r4=faces.length;part(0,580,0);
  for(const [y0,r0,y1,r1] of [[146,122,126,116],[126,108,92,100],[92,100,64,74],[64,74,48,36]])lathe(1392,14,y0,r0,y1,r1,y0===146?HULL2:HULL);turn(r4,'Coupole',k.at(1392,0,0),[-180,180],'logique');
  for(const [x,z] of [[1160,170],[1160,-170],[1600,222],[1600,-222]]){
    const d=[x-1400,z],l=Math.hypot(...d),p=q=>[1400+d[0]/l*q,300,d[1]/l*q];
    part(d[0]*.6,420,d[1]*.6);seg(p(255),p(306),55,HULL2);seg(p(306),p(318),38,HULL);
  }
  // Mitrailleuses dans les deux rotules avant
  for(const s of [-1,1]){part(-360,420,s*80);gunTo([1112,300,s*170],[955,300,s*170],12)}turn(r5,'Tourelle',k.at(1400,0,0),[-180,180],'logique');
  for(const s of [-1,1]){
    // Garde-boue en arc, avant et arrière
    for(const arc of [[[50,830],[105,752],[175,708],[255,696],[345,714],[420,768],[482,850],[540,912]],
                      [[1515,900],[1560,765],[1640,680],[1740,652],[1840,678],[1925,762],[1978,880]]]){
      part(0,0,s*360);
      for(let i=0;i<arc.length-1;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];prof([[a,ya],[b,yb],[b,yb+22],[a,ya+22]],s*192,s*386,HULL2)}
    }
    // Long coffre de marchepied et coffre posé dessus
    part(0,-40,s*340);prof([[545,865],[1500,865],[1500,1005],[545,1005]],s*232,s*384,HULL2);
    part(0,60,s*340);prof([[650,778],[980,778],[980,865],[650,865]],s*232,s*362,HULL);
  }
  // Porte-bagages ajouré, à gauche seulement
  part(220,0,300);
  for(const y of [532,590,645])seg([1630,y,370],[1900+(y-532)*.5,y,370],7,HULL2);
  for(const x of [1635,1710,1785,1895])seg([x,532,370],[x,672,370],7,HULL2);
  for(const y of [532,645])seg([1900+(y-532)*.5,y,214],[1900+(y-532)*.5,y,370],7,HULL2);
  seg([1935,545,214],[1955,645,370],5,HULL2);seg([1955,645,214],[1935,545,370],5,HULL2);
  return faces.splice(0);
}

// ---- Peugeot 148 : cotes en pixels de la vue de côté du plan agrandi trois fois ----
const PG=()=>planKit(65,2060,1095);
function planPeugeot(canon){
  const k=PG(),{prof,slab,loft,seg,gunTo,at}=k;
  // Châssis, essieu avant coudé et roues à rayons (jumelées à l'arrière)
  part(0,-150,0);
  for(const s of [-1,1])prof([[180,830],[2000,830],[2000,880],[180,880]],s*150,s*195,BELT);
  prof([[880,825],[1090,825],[1090,905],[880,905]],-55,55,BELT);                      // boîte de vitesses
  seg([1085,870,0],[1752,903,0],16,BELT);seg([1700,903,0],[1805,903,0],48,BELT);       // arbre et pont arrière
  seg([260,905,-280],[260,945,-120],16,BELT);seg([260,945,-120],[260,945,120],16,BELT);seg([260,945,120],[260,905,280],16,BELT);
  seg([1752,903,-330],[1752,903,330],18,BELT);
  for(const s of [-1,1])for(const [a,m,b] of [[[135,868],[262,936],[420,868]],[[1590,868],[1752,903],[1905,868]]]){
    seg([...a,s*162],[...m,s*162],9,BELT);seg([...m,s*162],[...b,s*162],9,BELT);
  }
  for(const s of [-1,1]){
    part(0,0,s*220);roadWheel(k,262,905,190,s*272,s*345,'wire');
    roadWheel(k,1752,903,190,s*250,s*304,'wire');roadWheel(k,1752,903,190,s*314,s*368,'wire');
    // Moyeux : tambour côté essieu, entretoise entre les roues jumelées
    part(0,0,s*150);seg([262,905,s*240],[262,905,s*276],46,BELT);seg([1752,903,s*214],[1752,903,s*254],58,BELT);
    part(0,0,s*260);seg([1752,903,s*302],[1752,903,s*316],70,BELT);
  }
  // Radiateur à volets, capot, phares
  part(-260,0,0);prof([[275,565],[740,550],[740,830],[275,830]],-187,187,HULL);
  seg([308,562,0],[308,540,0],22,HULL2);
  for(const s of [-1,1]){part(-380,0,s*180);seg([300,722,s*212],[235,722,s*212],60,HULL2);seg([235,722,s*212],[230,722,s*212],48,METAL);seg([270,722,s*180],[270,722,s*212],10,BELT)}
  // Poste de conduite évasé, à glacis en deux pentes
  part(0,90,0);loft([[740,188,188,550,830],[1000,252,252,340,830],[1355,322,322,265,830]],HULL);
  seg([1292,252,-320],[1292,252,320],26,HULL2);                                       // bâche roulée
  seg([760,548,-255],[760,548,255],4,HULL2);for(const s of [-1,1])seg([760,548,s*255],[760,385,s*255],3,HULL2);
  // Compartiment de combat ouvert : plancher et tôles
  // Les roues jumelées se logent dans une arche découpée selon la courbe du garde-boue
  const arch=[[1530,790],[1580,712],[1660,645],[1752,625],[1765,627],[1850,640],[1940,712],[1992,790]];
  const wz=x=>x>1765?322-(x-1765)*126/355:322,w=wz(1992),deck=q=>slab(q,830,q,790,HULL2),start=faces.length;
  part(220,0,0);
  deck([[1355,-322],[1530,-322],[1530,322],[1355,322]]);deck([[1530,-236],[1992,-236],[1992,236],[1530,236]]);deck([[1992,-w],[2120,-196],[2120,196],[1992,w]]);
  const back=[[2104,-184],[2120,-196],[2120,196],[2104,184]];part(220,60,0);slab(back,790,back,265,HULL);
  for(const s of [-1,1]){
    part(220,60,s*190);
    const line=[[1355,790],...arch.slice(0,5),...arch.slice(5),[2120,790]];
    for(let i=0;i<line.length-1;i++){
      const [[a,ya],[b,yb]]=[line[i],line[i+1]],side=d=>[at(a,265,s*(wz(a)-d)),at(b,265,s*(wz(b)-d)),at(b,yb,s*(wz(b)-d)),at(a,ya,s*(wz(a)-d))];
      solid(side(0),side(16),HULL);
    }
    prof([...arch,[1992,830],[1530,830]],s*228,s*242,HULL2);                          // flanc intérieur du passage
    for(let i=0;i<arch.length-1;i++){
      const [[a,ya],[b,yb]]=[arch[i],arch[i+1]],top=d=>[at(a,ya+d,s*236),at(b,yb+d,s*236),at(b,yb+d,s*wz(b)),at(a,ya+d,s*wz(a))];
      solid(top(0),top(8),HULL2);
    }
  }
  // Les tronçons de l'arche ne font qu'une tôle : pas de trait à leurs raccords
  const joints=arch.filter(([x])=>x!==1765).map(([x])=>at(x,0,0)[0]),on=q=>joints.findIndex(x=>Math.abs(q[0]-x)<1e-6);
  for(const f of faces.slice(start))f.edge=f.edge.map((e,i)=>{const n=on(f.pts[i]);return e&&(n<0||n!==on(f.pts[(i+1)%f.pts.length]))});
  part(220,0,0);prof([[1860,830],[2120,830],[2120,882],[1860,882]],-196,196,HULL2);
  // Bouclier couvert : plaque d'embrasure, deux pans en pointe, retours et toit
  part(0,420,0);
  prof([[1355,86],[1373,86],[1373,265],[1355,265]],-92,92,HULL2);
  const tri=(x,y,z)=>at(x,y,z);
  for(const s of [-1,1]){
    const q=d=>[tri(1356+d,265,s*92),tri(1712+d,265,s*322),tri(1712+d,5,s*322),tri(1356+d,88,s*92)];
    part(0,420,s*120);solid(q(0),q(16),HULL);
    prof([[1712,5],[1762,10],[1762,265],[1712,265]],s*306,s*322,HULL);
  }
  part(0,560,0);
  const roof=d=>[tri(1356,88+d,-92),tri(1712,5+d,-322),tri(1712,5+d,322),tri(1356,88+d,92)];
  solid(roof(0),roof(10),HULL);
  const cap=[[1712,-322],[1762,-322],[1762,322],[1712,322]];slab(cap,15,cap,5,HULL);
  // Arme entière sur son pied : 4,34 px par cm
  const [id,muzzle,y,len,pivot]=canon?[ARMS.canon,1182,196,443,1408]:[ARMS.mg,1140,180,551,1440];
  part(0,300,0);fullWeapon(id,at(muzzle,y,0),at(muzzle+len,y,0),at(pivot,y,0));
  part(0,120,0);seg([pivot,790,0],[pivot,y+62,0],22,HULL2);seg([pivot,792,0],[pivot,770,0],70,HULL2);
  for(const s of [-1,1])seg([pivot,y+62,0],[pivot,y,s*44],11,HULL2);
  // Garde-boue, et coffre sous la porte gauche seulement
  const front=[[100,628],[262,640],[390,650],[470,790],[550,930]],rear=[[1508,880],[1530,790],[1580,712],[1660,645],[1752,618],[1850,640],[1940,712],[2005,810],[2036,915]];
  for(const s of [-1,1])for(const [arc,z0,z1] of [[front,184,380],[rear,322,380]]){
    part(0,0,s*340);
    for(let i=0;i<arc.length-1;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];// À l'arrière, le bord intérieur suit la paroi sans la traverser
      const zi=x=>arc===rear?(x>1765?322-(x-1765)*126/355:322):z0,end=(x,y,z)=>[at(x,y,s*z),at(x,y+20,s*z)];
      solid([...end(a,ya,zi(a)),...end(a,ya,z1).reverse()],[...end(b,yb,zi(b)),...end(b,yb,z1).reverse()],HULL2)}
  }
  part(0,-40,300);prof([[975,826],[1355,826],[1355,970],[975,970]],232,345,HULL);
  return faces.splice(0);
}

// ---- Büssing A5P : cotes en pixels de la vue de côté du rendu agrandi quatre fois ----
const A5P=()=>planKit(0,1440,582);
function planBussing(){
  const k=A5P(),{prof,seg,gunTo,lathe,at}=k;
  // Châssis, essieux sur ressorts, ponts reliés par l'arbre (quatre roues motrices)
  part(0,-130,0);prof([[20,430],[1390,430],[1340,465],[20,465]],-105,105,HULL2);
  seg([297,477,0],[1150,477,0],7,BELT);
  for(const x of [297,1150]){
    seg([x,480,-140],[x,480,140],9,BELT);seg([x,480,-24],[x,480,24],24,BELT);
    for(const s of [-1,1])prof([[x-45,462],[x+45,462],[x+45,476],[x-45,476]],s*80,s*104,BELT);
    for(const s of [-1,1]){part(0,0,s*200);roadWheel(k,x,480,103,s*135,s*178,'disc')}
    part(0,-130,0);
  }
  // Deux capots identiques, à l'avant et à l'arrière
  part(-220,0,0);prof([[0,420],[75,268],[335,242],[335,430],[20,430]],-114,114,HULL);
  part(220,0,0);prof([[1440,420],[1370,268],[1105,242],[1105,430],[1420,430]],-114,114,HULL);
  // Caisse : son bas suit les ailes, les roues ne la traversent pas
  part(0,140,0);
  const top=[[335,182],[520,142],[915,142],[1110,182]],bot=[[335,355],[345,358],[385,390],[405,430],[1043,430],[1060,390],[1100,358],[1110,355]];
  const lerp=(l,x)=>{const i=Math.max(1,l.findIndex(p=>p[0]>=x)),[[a,ya],[b,yb]]=[l[i-1],l[i]];return ya+(yb-ya)*(x-a)/(b-a)};
  const xs=[...new Set([...top,...bot].map(p=>p[0]))].sort((a,b)=>a-b),start=faces.length;
  for(let i=0;i<xs.length-1;i++){const [a,b]=[xs[i],xs[i+1]];prof([[a,lerp(top,a)],[b,lerp(top,b)],[b,lerp(bot,b)],[a,lerp(bot,a)]],-158,158,HULL)}
  // Les tronçons ne font qu'une tôle : pas de trait vertical à leurs raccords
  const joints=xs.slice(1,-1).map(x=>at(x,0,0)[0]),on=q=>joints.findIndex(x=>Math.abs(q[0]-x)<1e-6);
  const folds=top.slice(1,-1).map(([x])=>xs.indexOf(x)-1);                            // vraies arêtes du toit
  for(const f of faces.slice(start))f.edge=f.edge.map((e,i)=>{const p=f.pts[i],q=f.pts[(i+1)%f.pts.length],n=on(p);return e&&(n<0||n!==on(q)||(folds.includes(n)&&Math.abs(p[2]-q[2])>1e-6))});
  for(const [a,b] of [[335,405],[1043,1110]])prof([[a,355],[b,355],[b,430],[a,430]],-112,112,HULL2);
  // Ailes
  for(const [cx,s] of [297,1150].flatMap(x=>[[x,-1],[x,1]])){
    part(0,0,s*260);
    const arc=[[-107,440],[-87,390],[-47,358],[0,348],[48,358],[88,390],[108,440]];
    for(let i=0;i<arc.length-1;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];prof([[cx+a,ya],[cx+b,yb],[cx+b,yb+12],[cx+a,ya+12]],s*114,s*183,HULL2)}
  }
  // Tourelle, masque et mitrailleuse
  const r6=faces.length;part(0,330,0);lathe(723,20,142,124,47,124,HULL);
  prof([[575,70],[620,70],[620,108],[575,108]],-50,50,HULL2);
  for(const z of [-18,18])seg([723,47,z],[723,36,z],3,BELT);seg([723,36,-18],[723,36,18],3,BELT);
  gunTo([600,92,0],[520,92,0],7);turn(r6,'Tourelle',k.at(723,0,0),[-180,180],'logique');
  // Mitrailleuses de flanc : celle de gauche est sur le rendu, la droite est la troisième des sources
  for(const s of [-1,1]){part(0,140,s*240);prof([[795,195],[835,195],[835,229],[795,229]],s*158,s*170,HULL2);gunTo([815,212,s*150],[815,212,s*230],7)}
  // Phares aux deux bouts, marchepieds sous les portes (décalés d'un flanc à l'autre)
  part(-300,0,0);seg([70,283,0],[36,283,0],14,HULL2);part(300,0,0);seg([1378,292,0],[1407,292,0],14,HULL2);
  for(const [x,s] of [[550,1],[820,-1]]){
    part(0,-60,s*220);
    for(const dx of [0,62])prof([[x+dx,430],[x+dx+8,430],[x+dx+8,486],[x+dx,486]],s*150,s*158,BELT);
    prof([[x,478],[x+70,478],[x+70,486],[x,486]],s*150,s*186,BELT);
  }
  return faces.splice(0);
}

// ---- Ehrhardt E-V/4 de 1917 : cotes en pixels de la vue gauche du plan agrandi huit fois ----
const EV4=()=>planKit(80,1250,768);
function planEhrhardt(){
  const k=EV4(),{prof,loft,seg,gunTo,lathe}=k;
  // Châssis, essieux et roues à bâtons (jumelées à l'arrière, hors de la caisse)
  part(0,-130,0);prof([[150,600],[1300,600],[1300,660],[150,660]],-90,90,BELT);
  for(const x of [197,1140]){
    part(0,-130,0);seg([x,648,-200],[x,648,200],14,BELT);seg([x,648,-26],[x,648,26],34,BELT);
    for(const s of [-1,1]){
      part(0,0,s*220);
      if(x<600)roadWheel(k,x,648,121,s*164,s*226,'steel');
      else{roadWheel(k,x,648,121,s*166,s*196,'steel');roadWheel(k,x,648,121,s*200,s*230,'steel');seg([x,648,s*194],[x,648,s*202],40,BELT)}
    }
  }
  // Capot, calandre blindée et garde-boue avant
  part(-230,0,0);prof([[150,348],[465,348],[465,602],[150,602]],-105,105,HULL);
  prof([[140,362],[152,362],[152,690],[140,690]],-102,102,HULL2);
  seg([157,350,0],[157,330,0],12,HULL2);
  for(const s of [-1,1]){
    part(-230,0,s*240);prof([[115,480],[242,480],[242,494],[115,494]],s*105,s*230,HULL2);
    prof([[242,480],[465,634],[465,648],[242,494]],s*105,s*230,HULL2);
  }
  // Caisse aux angles abattus, élargie sous la tourelle
  part(0,150,0);
  loft([[465,105,105,348,645],[505,135,135,228,645],[545,158,158,222,645],[725,158,158,198,645],[888,185,185,198,645],[1050,158,158,198,645],[1260,158,158,228,645],[1315,105,105,350,645]],HULL);
  // Marchepieds sous les portes avant, jupes des roues arrière
  const skirt=[[995,645],[1005,560],[1040,505],[1100,478],[1185,478],[1250,510],[1290,560],[1305,645]];
  for(const s of [-1,1]){
    part(0,-60,s*220);prof([[545,642],[725,642],[725,656],[545,656]],s*150,s*195,HULL2);
    part(0,0,s*350);prof(skirt,s*232,s*240,HULL);
    for(let i=0;i<skirt.length-1;i++){const [[a,ya],[b,yb]]=[skirt[i],skirt[i+1]];prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*156,s*232,HULL2)}
  }
  // Tourelle tournante sur son chemin, une mitrailleuse
  part(0,360,0);lathe(888,18,200,162,186,162,HULL2);lathe(888,12,188,142,80,142,HULL);
  prof([[728,112],[752,112],[752,158],[728,158]],-30,30,HULL2);gunTo([745,135,0],[655,135,0],7);
  // Une mitrailleuse à une trappe de chaque flanc (celle de droite est ouverte sur le plan)
  for(const [x,s] of [[987,-1],[968,1]]){part(0,150,s*240);gunTo([x,305,s*155],[x,305,s*235],7)}
  // Roue de secours et arceau au dos de la caisse
  part(330,0,0);
  for(const [r,w,col] of [[118,13,BELT],[74,8,HULL2]]){
    const q=[...Array(9)].map((_,i)=>{const a=(-25+i*28.75)*Math.PI/180;return[1328,490-r*Math.sin(a),r*Math.cos(a)]});
    for(let i=0;i<8;i++)seg(q[i],q[i+1],w,col);
  }
  for(const z of [-64,64])seg([1312,453,z],[1330,453,z],8,BELT);
  // Manche d'outil sur le flanc gauche
  part(0,150,260);seg([962,345,178],[962,520,178],5,BELT);
  return faces.splice(0);
}

// ---- Oberschlesien : cotes en pixels de la coupe de côté agrandie deux fois ----
const TRACKOBS=[[35,590],[55,515],[110,470],[175,458],[330,442],[440,425],[560,412],[1450,412],[1500,460],[1600,495],[1655,555],[1655,620],[1600,690],[1450,745],[1200,794],[700,794],[450,778],[200,745],[90,700],[40,640]];
const OBS=()=>planKit(35,1620,797);
function planOberschlesien(){
  const k=OBS(),{prof,slab,seg,gunTo,lathe}=k;
  // Chenilles à découvert à l'avant et à l'arrière, sous les flancs ailleurs
  tracksOf(k,TRACKOBS,182,280,260);
  const flank=[[135,505],[440,418],[560,400],[1450,400],[1555,465],[1560,575],[1440,690],[220,690],[135,610]];
  for(const s of [-1,1]){
    part(0,0,s*430);prof(hull2d(flank.map(p=>[...p])),s*282,s*290,HULL);
    prof([[660,690],[1195,690],[1202,755],[652,755]],s*282,s*292,HULL2);                 // carter des galets
    part(0,150,s*300);
    for(const [a,ya,b,yb] of [[440,418,560,400],[560,400,1450,400]])prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*172,s*282,HULL);
  }
  // Caisse centrale entre les chenilles, compartiment moteur à l'arrière
  part(0,0,0);prof([[135,540],[190,482],[330,442],[560,400],[1075,400],[1075,655],[200,655],[135,610]],-172,172,HULL);
  part(280,0,0);prof([[1075,345],[1370,370],[1500,392],[1550,450],[1560,560],[1460,655],[1075,655]],-172,172,HULL);
  // Superstructure à épaules obliques et couronne de la tourelle
  part(0,160,0);
  slab([[616,-289],[865,-289],[921,-172],[921,172],[865,289],[616,289],[560,172],[560,-172]],400,
       [[616,-223],[865,-223],[906,-138],[906,138],[865,223],[616,223],[575,138],[575,-138]],288,HULL);
  part(0,300,0);lathe(762,20,288,215,232,190,HULL);
  // Deux tourelles de mitrailleuse sur l'axe, à l'avant et à l'arrière
  const r7=faces.length;part(-300,300,0);lathe(562,18,412,120,262,120,HULL);lathe(562,18,262,120,248,108,HULL2);lathe(562,18,248,108,238,72,HULL2);
  // Chaque mitrailleuse : masque percé sur la tourelle, manchon rond sur pivot, bouche
  const mount=(face,y,end,tip)=>{
    const d=Math.sign(end-face),from=faces.length;
    prof([[face-d*12,y-27],[face+d*8,y-27],[face+d*8,y+27],[face-d*12,y+27]],-40,40,HULL2);
    const arm=faces.length;
    seg([face,y,0],[end,y,0],15,HULL);seg([end-d*10,y,0],[end,y,0],18,HULL2);seg([end,y,0],[tip,y,0],6,GUN);
    seg([face+d*14,y,-21],[face+d*14,y,21],6,BELT);
    const seq=++armSeq;for(const f of faces.slice(arm)){f.arm=true;f.armId=ARMS.mg;f.armSeq=seq}
    aim(arm,ARMS.mg,k.at(face,y,0),sub(k.at(end,y,0),k.at(face,y,0)));
  };
  mount(442,357,342,322);turn(r7,'Tourelle avant',k.at(562,0,0),[-180,180],'logique');
  const r8=faces.length;part(300,300,0);lathe(951,18,402,121,300,121,HULL);lathe(951,18,300,121,286,108,HULL2);lathe(951,18,286,108,276,72,HULL2);
  mount(1072,324,1168,1186);turn(r8,'Tourelle arrière',k.at(951,0,0),[-180,180],'logique');
  // Tourelle principale, canon, volet arrière et tourelleau
  const r9=faces.length;part(0,520,0);lathe(762,20,232,183,82,183,HULL);
  prof([[566,128],[596,128],[596,228],[566,228]],-56,56,HULL2);
  gunTo([585,178,0],[425,178,0],13,true);
  prof([[938,115],[950,115],[950,220],[938,220]],-56,56,HULL2);
  const r10=faces.length;part(0,720,0);lathe(830,12,82,54,52,54,HULL);lathe(830,12,52,54,38,45,HULL);lathe(830,12,38,45,30,24,HULL2);turn(r10,'Tourelleau',k.at(830,0,0),[-180,180],'logique');turn(r9,'Tourelle principale',k.at(762,0,0),[-180,180],'logique');
  // Extérieur d'après l'illustration : disques des roues motrices (à la place de la roue de la coupe), goulottes à boue
  const disc=Array.from({length:20},(_,i)=>[948+114*Math.cos(i*Math.PI/10),537+114*Math.sin(i*Math.PI/10)]);
  for(const s of [-1,1]){
    part(0,0,s*520);prof(disc,s*290,s*297,HULL2);seg([948,537,s*297],[948,537,s*308],26,HULL);
    for(const x of [300,1235]){
      const plan=d=>[[x,s*290],[x+170,s*290],[x+170,s*(290+d)],[x,s*(290+d)]];
      slab(plan(4),525,plan(30),590,HULL);
    }
  }
  // Pot d'échappement sur la plage arrière gauche
  part(260,150,260);seg([1160,370,228],[1410,370,228],30,HULL2);seg([1160,370,228],[1115,362,160],19,HULL2);seg([1410,370,228],[1440,378,228],17,BELT);
  for(const x of [1200,1370])prof([[x-10,385],[x+10,385],[x+10,401],[x-10,401]],208,248,BELT);
  // Grille du moteur en relief
  part(280,120,0);
  for(let x=1100;x<=1330;x+=38){const y=345+(x-1075)*25/295;prof([[x,y-6],[x+18,y-5],[x+18,y+3],[x,y+1]],-128,128,HULL2)}
  // Deux capots d'observation du pilote
  for(const s of [-1,1]){part(-420,150,s*130);seg([395,450,s*108],[395,394,s*108],40,HULL);seg([395,394,s*108],[395,380,s*108],32,HULL2)}
  return faces.splice(0);
}

// ---- Ansaldo-Lancia 1ZM : cotes en pixels de la vue de côté du plan, agrandie quatre fois ----
const LZ=()=>planKit(38,1450,685);
function planLancia(){
  const k=LZ(),{prof,slab,loft,seg,gunTo,lathe,at}=k;
  // Châssis, essieux, roues (jumelées à l'arrière) et roues de secours à droite
  part(0,-130,0);
  for(const s of [-1,1])prof([[140,545],[1450,545],[1450,590],[140,590]],s*60,s*95,BELT);
  seg([252,558,-195],[252,558,195],13,BELT);seg([1172,556,-215],[1172,556,215],14,BELT);seg([1172,556,-30],[1172,556,30],34,BELT);
  seg([540,566,0],[1172,556,0],12,BELT);
  for(const s of [-1,1]){
    part(0,0,s*240);roadWheel(k,252,555,130,s*188,s*232,'disc');
    roadWheel(k,1172,555,130,s*160,s*205,'disc');roadWheel(k,1172,555,130,s*209,s*254,'disc');
  }
  part(0,0,-340);for(const [a,b] of [[-157,-199],[-203,-245]])roadWheel(k,698,408,130,a,b,'disc',true);
  seg([698,408,-150],[698,408,-210],40,BELT);
  prof([[700,545],[782,545],[782,592],[700,592]],-150,-95,HULL2);
  // Capot, phare, garde-boue avant
  part(-240,0,0);loft([[205,100,100,330,545],[505,106,106,325,545]],HULL);
  seg([205,360,0],[165,352,0],9,HULL2);seg([168,352,0],[122,352,0],36,HULL2);seg([122,352,0],[118,352,0],28,METAL);
  for(const s of [-1,1]){
    part(-240,0,s*250);
    const guard=[[130,408],[190,386],[262,383],[335,420],[425,494],[512,545]];
    for(let i=0;i<guard.length-1;i++){const [[a,ya],[b,yb]]=[guard[i],guard[i+1]];prof([[a,ya],[b,yb],[b,yb+12],[a,ya+12]],s*150,s*242,HULL2)}
    prof([[262,395],[335,432],[425,505],[500,545],[262,545]],s*102,s*152,HULL2);         // joue sous le garde-boue
    // Rails coupe-fil, de la proue au toit
    part(-260,220,s*130);
    seg([42,600,s*105],[205,288,s*105],7,HULL2);seg([205,288,s*105],[292,262,s*105],7,HULL2);seg([292,262,s*105],[668,200,s*148],7,HULL2);
    seg([292,262,s*105],[292,330,s*103],5,HULL2);seg([668,200,s*148],[668,220,s*148],6,HULL2);
  }
  // Caisse : glacis, flancs, toit à pans et arrière effilé
  part(0,100,0);
  loft([[505,106,106,325,545],[668,155,155,213,545],[1270,155,155,213,545],[1475,106,106,213,525]],HULL);
  part(0,230,0);
  loft([[668,155,155,213,214],[780,155,103,165,213],[1260,155,103,165,213],[1475,106,103,212,213]],HULL);
  // Soubassement de tourelle débordant, avec les portes
  // À l'arrière, son bas suit l'arche du garde-boue : les roues ne le traversent pas
  const front=[[848,-154],[866,-200],[1018,-200],[1018,200],[866,200],[848,154]],tail=[[1135,-200],[1160,-200],[1178,-154],[1178,154],[1160,200],[1135,200]];
  part(0,160,0);const base=faces.length;
  slab(front,545,front,190,HULL);slab(tail,402,tail,190,HULL);
  const arc=[[1018,500],[1045,448],[1085,415],[1135,402]];
  for(let i=0;i<3;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];prof([[a,190],[b,190],[b,yb],[a,ya]],-200,200,HULL)}
  const joints=arc.map(([x])=>at(x,0,0)[0]),on=q=>joints.findIndex(x=>Math.abs(q[0]-x)<1e-6);
  for(const f of faces.slice(base))f.edge=f.edge.map((e,i)=>{const n=on(f.pts[i]);return e&&(n<0||n!==on(f.pts[(i+1)%f.pts.length]))});
  // Garde-boue arrière : toit en arche et joue découpée autour du moyeu
  const out=[[1018,625],[1018,500],[1045,448],[1085,415],[1135,400],[1210,400],[1258,416],[1302,450],[1325,502],[1330,625]];
  const inn=[[1062,625],[1080,562],[1090,520],[1112,490],[1145,474],[1198,474],[1232,490],[1254,520],[1264,562],[1285,625]];
  for(const s of [-1,1]){
    part(0,0,s*340);const start=faces.length;
    for(let i=0;i<out.length-1;i++){
      prof([out[i],out[i+1],inn[i+1],inn[i]],s*256,s*264,HULL);
      const [[a,ya],[b,yb]]=[out[i],out[i+1]];if(i>0&&i<8)prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*150,s*256,HULL2);
    }
    // une seule tôle : pas de trait aux raccords des morceaux
    const key=p=>p[0].toFixed(2)+' '+p[1].toFixed(2),rim=new Set([out,inn].flatMap(l=>l.map(([x,y])=>key(at(x,y,0)))));
    for(const f of faces.slice(start))f.edge=f.edge.map((e,i)=>{const p=f.pts[i],q=f.pts[(i+1)%f.pts.length];return e&&Math.abs(p[2]-q[2])<1e-6&&rim.has(key(p))&&rim.has(key(q))&&Math.hypot(p[0]-q[0],p[1]-q[1])>1&&out.some(([x,y],j)=>j<9&&[[out[j],out[j+1]],[inn[j],inn[j+1]]].some(([m,n])=>[key(at(...m,0)),key(at(...n,0))].sort().join()===[key(p),key(q)].sort().join()))});
  }
  // Tourelle ronde à toit conique, deux mitrailleuses en avant
  const r11=faces.length;part(0,380,0);lathe(1022,24,192,208,160,208,HULL2);lathe(1022,24,160,204,52,204,HULL);lathe(1022,24,52,204,26,78,HULL);
  for(const s of [-1,1]){
    part(-240,380,s*130);
    prof([[838,64],[880,64],[880,150],[838,150]],s*92,s*146,HULL2);
    gunTo([850,126,s*118],[712,126,s*118],8);
  }
  turn(r11,'Tourelle',k.at(1022,0,0),[-180,180],'logique');
  // La troisième mitrailleuse, en rotule à l'arrière
  part(300,100,0);seg([1470,250,0],[1492,250,0],26,HULL2);gunTo([1482,250,0],[1608,250,0],8);
  // Coffre et crochet arrière
  part(300,0,0);prof([[1475,462],[1494,462],[1494,502],[1475,502]],-82,82,HULL2);
  for(const s of [-1,1])seg([1440,520,s*120],[1495,545,s*120],11,BELT);
  return faces.splice(0);
}

// ---- Ansaldo-Lancia 1Z : cotes en pixels de la vue de côté de son plan, agrandie quatre fois ----
const LZ1=()=>planKit(30,1800,903);
function planLancia1Z(){
  const k=LZ1(),{prof,slab,loft,seg,gunTo,lathe,at}=k;
  // Raccords d'une tôle faite de plusieurs morceaux : pas de trait entre eux
  const seamless=(from,xs)=>{const J=xs.map(x=>at(x,0,0)[0]),on=q=>J.findIndex(x=>Math.abs(q[0]-x)<1e-6);
    for(const f of faces.slice(from))f.edge=f.edge.map((e,i)=>{const n=on(f.pts[i]);return e&&(n<0||n!==on(f.pts[(i+1)%f.pts.length]))})};
  // Châssis, essieux, roues (jumelées à l'arrière)
  part(0,-130,0);
  for(const s of [-1,1]){prof([[140,748],[1770,748],[1770,790],[140,790]],s*55,s*92,BELT);prof([[560,750],[830,750],[830,828],[600,815]],s*92,s*150,HULL2)}
  seg([302,760,-200],[302,760,200],13,BELT);seg([1442,758,-240],[1442,758,240],15,BELT);seg([1442,758,-32],[1442,758,32],38,BELT);seg([830,772,0],[1442,758,0],13,BELT);
  for(const s of [-1,1]){
    part(0,0,s*260);roadWheel(k,302,760,143,s*187,s*234,'disc');
    roadWheel(k,1442,758,145,s*205,s*248,'disc');roadWheel(k,1442,758,145,s*252,s*295,'disc');
    part(0,-70,s*200);for(const x of [878,955])prof([[x,748],[x+10,748],[x+10,797],[x,797]],s*130,s*178,BELT);prof([[878,788],[965,788],[965,797],[878,797]],s*130,s*200,BELT);
  }
  // Capot, phare, glacis évasé du poste de conduite
  part(-260,0,0);loft([[272,106,106,492,748],[605,108,108,470,748]],HULL);
  seg([272,515,0],[190,515,0],14,HULL2);seg([186,515,0],[132,515,0],45,HULL2);seg([132,515,0],[128,515,0],35,METAL);
  part(-60,80,0);loft([[605,108,108,488,748],[815,180,180,343,748]],HULL);
  // Caisse : cabine, partie centrale et arrière effilé, avec leurs toits à pans
  part(0,90,0);prof([[815,343],[1600,343],[1600,748],[815,748]],-180,180,HULL);
  part(220,90,0);loft([[1600,180,180,343,720],[1822,130,130,345,715]],HULL);
  part(0,230,0);
  const cab=(a,b,c,d,w)=>slab([[a,-180],[b,-180],[b,180],[a,180]],343,[[c,-w],[d,-w],[d,w],[c,w]],278,HULL);
  cab(815,1062,995,1012,120);cab(1440,1600,1515,1575,120);
  part(220,230,0);loft([[1575,180,120,278,343],[1822,130,120,342,344]],HULL);
  // Flancs débordants sous la tourelle : à l'arrière leur bas suit l'arche des roues
  part(0,170,0);const base=faces.length;
  const front=[[1042,-180],[1062,-243],[1248,-243],[1248,243],[1062,243],[1042,180]];slab(front,748,front,318,HULL);
  const arc=[[1248,690],[1275,640],[1308,598],[1355,564],[1435,548]];
  for(let i=0;i<4;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];prof([[a,318],[b,318],[b,yb],[a,ya]],-243,243,HULL)}
  const tail=[[1435,-243],[1442,-243],[1462,-180],[1462,180],[1442,243],[1435,243]];slab(tail,548,tail,318,HULL);
  seamless(base,arc.map(([x])=>x));
  // Caches des quatre roues : joue découpée autour du moyeu et toit en arche
  const guard=(out,cx,cy,zin,zout)=>{
    const inn=out.map(([x,y],i)=>{if(i===0||i===out.length-1)return[cx+(i?1:-1)*68,y];const l=Math.hypot(x-cx,y-cy);return[cx+(x-cx)*98/l,cy+(y-cy)*98/l]});
    for(const s of [-1,1]){
      part(0,0,s*380);const from=faces.length;
      for(let i=0;i<out.length-1;i++){
        prof([out[i],out[i+1],inn[i+1],inn[i]],s*(zout-8),s*zout,HULL);
        const [[a,ya],[b,yb]]=[out[i],out[i+1]];if(i>0&&i<out.length-2)prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*zin,s*(zout-8),HULL2);
      }
      const rim=[out,inn].map(l=>new Set(l.map(([x,y])=>at(x,y,0).slice(0,2).map(v=>v.toFixed(2)).join())));
      for(const f of faces.slice(from))f.edge=f.edge.map((e,i)=>{const key=q=>q.slice(0,2).map(v=>v.toFixed(2)).join(),p=f.pts[i],q=f.pts[(i+1)%f.pts.length];
        return e&&rim.some(r=>r.has(key(p))&&r.has(key(q)))&&key(p)!==key(q)});
    }
  };
  guard([[105,840],[108,695],[140,640],[192,592],[255,568],[345,568],[412,595],[465,645],[493,705],[497,840]],302,760,180,260);
  guard([[1248,826],[1252,692],[1278,642],[1312,598],[1362,562],[1442,550],[1522,562],[1578,600],[1615,648],[1636,705],[1640,826]],1442,750,184,320);
  for(const s of [-1,1]){part(-260,0,s*200);seg([302,575,s*100],[302,575,s*190],10,BELT)}   // supports des garde-boue avant
  // Rails coupe-fil
  for(const s of [-1,1]){
    part(-280,220,s*130);
    seg([38,815,s*108],[238,420,s*108],7,HULL2);seg([238,420,s*108],[282,412,s*108],7,HULL2);seg([282,412,s*108],[815,330,s*172],7,HULL2);
    seg([282,412,s*108],[282,500,s*106],5,HULL2);seg([815,330,s*172],[815,360,s*176],7,HULL2);
  }
  // Mitrailleuse à manchon : masque, long manchon à eau, bouche (le tout hors des détails peints)
  const mg=(face,y,z,end)=>{
    prof([[face-14,y-34],[face+30,y-34],[face+30,y+34],[face-14,y+34]],z-30,z+30,HULL2);
    const from=faces.length;
    seg([face,y,z],[end,y,z],17,BELT);seg([end,y,z],[end+26,y,z],21,METAL);seg([end,y,z],[end-20,y,z],7,GUN);
    const seq=++armSeq;for(const f of faces.slice(from)){f.arm=true;f.armId=ARMS.mg;f.armSeq=seq}
    aim(from,ARMS.mg,k.at(face,y,z),sub(k.at(end,y,z),k.at(face,y,z)));
  };
  // Tourelle basse à deux mitrailleuses, sur sa couronne
  const r12=faces.length;part(0,420,0);lathe(1262,24,320,256,280,256,HULL2);lathe(1262,24,280,242,160,242,HULL);lathe(1262,24,160,242,133,118,HULL);
  for(const s of [-1,1]){part(-260,420,s*140);mg(1050,238,s*140,906)}turn(r12,'Tourelle basse',k.at(1262,0,0),[-180,180],'logique');
  // Tourelle haute à toit incliné, une mitrailleuse
  const r13=faces.length;part(0,640,0);
  const ring=y=>Array.from({length:18},(_,i)=>{const a=(i+.5)*Math.PI/9,x=1266+112*Math.cos(a);return at(x,y(x),112*Math.sin(a))});
  solid(ring(()=>135),ring(x=>Math.max(14,50-(x-1160)*.2)),HULL);
  part(-260,640,0);mg(1160,116,0,1008);turn(r13,'Tourelle haute',k.at(1266,0,0),[-180,180],'logique');
  // Crochet et feu arrière
  part(300,0,0);for(const s of [-1,1])seg([1740,720,s*110],[1830,725,s*110],12,BELT);
  return faces.splice(0);
}

// ---- Automitrailleuse White et White-Laffly AMD 50 : même caisse, cotes du plan de 1918 (côté, quatre fois, miroir) ----
const WH=()=>planKit(110,1795,895);
// Tôle de garde-boue qui suit une ligne brisée
const fender=(k,pts,z0,z1,e=14)=>{for(let i=0;i<pts.length-1;i++){const [[a,ya],[b,yb]]=[pts[i],pts[i+1]];k.prof([[a,ya],[b,yb],[b,yb+e],[a,ya+e]],z0,z1,HULL2)}};
function planWhite(amd50,wheel='disc'){
  const k=WH(),{prof,loft,seg,gunTo,lathe,at}=k;
  part(0,-130,0);
  for(const s of [-1,1])prof([[150,700],[1780,700],[1780,735],[150,735]],s*70,s*110,BELT);
  seg([325,722,-215],[325,722,215],14,BELT);seg([1625,722,-270],[1625,722,270],16,BELT);seg([1625,722,-35],[1625,722,35],44,BELT);seg([900,745,0],[1625,722,0],13,BELT);
  prof([[1090,710],[1330,710],[1310,762],[1120,762]],-75,75,HULL2);
  for(const s of [-1,1]){
    part(0,0,s*260);roadWheel(k,325,722,176,s*215,s*282,wheel);
    roadWheel(k,1625,722,176,s*196,s*260,wheel);roadWheel(k,1625,722,176,s*266,s*330,wheel);
    part(0,0,s*400);
    fender(k,[[150,598],[230,533],[350,508],[440,540],[510,620],[540,745]],s*195,s*308);
    fender(k,[[1420,745],[1440,630],[1520,542],[1625,515],[1740,542],[1820,620],[1835,700]],s*175,s*356);
  }
  if(amd50)for(const s of [-1,1]){part(0,0,s*260);seg([350,515,s*140],[350,515,s*205],8,BELT)}   // supports des garde-boue avant
  part(-280,0,0);prof([[110,672],[151,672],[151,712],[110,712]],-300,300,HULL2);
  // Capot, compartiment de combat et arrière en pente
  loft([[200,145,145,410,710],[822,198,198,375,710]],HULL);
  part(0,90,0);loft([[822,198,198,375,710],[885,198,198,292,710],[1385,198,198,292,710],[1625,166,166,292,710],[1775,148,148,470,710]],HULL);
  part(280,90,0);loft([[1775,148,148,470,665],[1880,146,146,470,665]],HULL);
  part(280,-60,0);seg([1848,722,-105],[1848,722,105],54,HULL2);
  // Coffres arrière, au-dessus des roues
  for(const s of [-1,1]){part(100,120,s*340);prof([[1432,400],[1735,400],[1735,510],[1432,510]],s*172,s*292,HULL2)}
  // Rangement du flanc gauche
  part(0,0,330);
  if(amd50){
    prof([[762,447],[1027,447],[1027,532],[762,532]],197,250,HULL2);
    seg([722,426,222],[982,426,222],18,BELT);seg([705,598,212],[1035,598,212],8,BELT);
    prof([[700,568],[790,568],[790,634],[700,634]],197,214,BELT);
  }else prof([[755,420],[1040,420],[1040,512],[755,512]],196,272,HULL2);
  // Phares : un sur le radiateur (AMD 50), deux aux angles du capot (White)
  const lamp=(x,y,z,r)=>{seg([x,y,z],[x+55,y,z],r,HULL2);seg([x-4,y,z],[x,y,z],r*.75,METAL)};
  part(-280,150,0);
  if(amd50){seg([225,412,0],[225,372,0],8,HULL2);lamp(190,362,0,40)}
  else for(const s of [-1,1]){part(-280,40,s*200);lamp(222,478,s*190,46)}
  // Tourelle : couronne, ceinture et toit en arête transversale
  const r14=faces.length;part(0,330,0);lathe(1253,24,292,272,278,272,HULL2);lathe(1253,16,280,250,196,250,HULL);
  const ring=(a,b,y)=>Array.from({length:16},(_,i)=>{const t=(i+.5)*Math.PI/8;return at(1253+a*Math.cos(t),y,b*Math.sin(t))});
  solid(ring(250,250,196),ring(66,205,38),HULL);
  for(const s of [-1,1]){part(0,520,s*90);prof([[1203,28],[1303,28],[1303,38],[1203,38]],s*14,s*150,HULL2)}   // trappes du toit
  // Canon de 37 vers l'avant, mitrailleuse à l'opposé
  part(-300,330,0);prof([[992,200],[1018,200],[1018,262],[992,262]],-34,34,HULL2);
  gunTo([1005,218,0],[882,218,0],14,true);
  {const from=faces.length,seq=++armSeq;seg([1005,245,0],[890,245,0],7,GUN);for(const f of faces.slice(from)){f.arm=true;f.armId=ARMS.mg;f.armSeq=seq}}
  part(300,330,0);prof([[1488,206],[1514,206],[1514,258],[1488,258]],-30,30,HULL2);gunTo([1500,232,0],[1722,232,0],8);turn(r14,'Tourelle',k.at(1253,0,0),[-180,180],'logique');
  return faces.splice(0);
}
// ---- Laffly-Vincennes AMD 80 : cotes en pixels de son plan ----
const L80=()=>planKit(178,1130,586);
function planLaffly80(){
  const k=L80(),{prof,slab,loft,seg,gunTo,at}=k;
  part(0,-110,0);
  for(const s of [-1,1])prof([[200,430],[1255,430],[1255,458],[200,458]],s*60,s*90,BELT);
  seg([320,487,-165],[320,487,165],10,BELT);seg([1094,486,-165],[1094,486,165],11,BELT);seg([1094,486,-26],[1094,486,26],30,BELT);seg([600,478,0],[1094,486,0],9,BELT);
  for(const x of [320,1094])for(const s of [-1,1]){part(0,-80,0);prof([[x-22,455],[x+22,455],[x+22,487],[x-22,487]],s*60,s*90,BELT)}   // ressorts, du châssis à l'essieu
  for(const s of [-1,1]){
    part(0,0,s*200);roadWheel(k,320,487,102,s*157,s*207,'disc');roadWheel(k,1094,486,102,s*157,s*207,'disc');
    part(0,0,s*320);
    fender(k,[[208,405],[262,362],[320,348],[392,372],[440,425],[520,492]],s*150,s*212,9);
    fender(k,[[945,492],[952,432],[995,365],[1048,326],[1095,318],[1150,328],[1200,365],[1235,412],[1248,458]],s*140,s*215,9);
    seg([320,478,s*75],[320,478,s*165],6,BELT);seg([1094,478,s*75],[1094,478,s*165],6,BELT);
    // Marchepied et coffres
    prof([[515,490],[945,490],[945,499],[515,499]],s*125,s*215,HULL2);
    prof([[525,430],[703,430],[703,490],[525,490]],s*108,s*212,HULL2);prof([[860,434],[940,434],[940,490],[860,490]],s*135,s*212,HULL2);
    // Tiges de gabarit des garde-boue
    seg([322,348,s*190],[314,285,s*190],3,BELT);
  }
  part(-250,0,0);prof([[178,433],[202,433],[202,463],[178,463]],-175,175,BELT);
  // Capot étroit, compartiment de combat en losange, arrière effilé
  loft([[215,60,60,382,432],[250,66,66,298,432],[440,100,72,298,432],[642,134,120,254,432]],HULL);
  part(0,70,0);loft([[642,134,120,254,432],[657,140,122,204,432],[758,146,128,204,432],[872,146,128,204,432],[986,126,112,204,432],[1000,122,92,255,432]],HULL);
  part(240,0,0);loft([[1000,122,92,255,432],[1220,70,68,350,430],[1226,70,70,367,428],[1310,70,70,367,428]],HULL);
  // Phares avant et phare arrière
  for(const s of [-1,1]){part(-250,60,s*150);seg([228,340,s*113],[262,340,s*113],25,HULL2);seg([224,340,s*113],[228,340,s*113],19,METAL);seg([250,340,s*55],[250,340,s*113],6,BELT)}
  seg([1228,352,150],[1252,352,150],22,HULL2);seg([1224,352,40],[1224,352,155],6,BELT);
  // Roue de secours couchée sur la plage arrière
  part(250,200,0);
  const spare=(d,r)=>Array.from({length:24},(_,i)=>{const t=i*Math.PI/12;return at(1122+r*.9*Math.cos(t)+.43*d,278+r*.43*Math.cos(t)-.9*d,r*Math.sin(t))});
  solid(spare(-22,100),spare(20,100),BELT);solid(spare(20,58),spare(24,58),HULL2);
  // Tourelle à pans, décalée vers la droite
  const r15=faces.length;const T=-25,plan=(x0,x1,x2,x3,x4,a,b,c)=>[[x0,T-a],[x1,T-b],[x2,T-b],[x3,T-c],[x4,T],[x3,T+c],[x2,T+b],[x1,T+b],[x0,T+a]];
  part(0,300,0);slab(plan(712,775,868,925,965,74,116,86),202,plan(716,780,862,908,932,58,92,68),86,HULL);
  for(const x of [800,908])seg([x,86,T],[x,78,T],14,HULL2);
  // Canon-mitrailleuse de 13,2 mm vers l'avant
  part(-300,300,0);prof([[692,140],[716,140],[716,176],[692,176]],T-42,T+12,HULL2);
  {const from=faces.length,seq=++armSeq;seg([712,155,T-15],[640,155,T-15],11,BELT);seg([640,155,T-15],[540,155,T-15],7,GUN);seg([540,155,T-15],[516,155,T-15],12,GUN);seg([712,168,T-15],[655,168,T-15],4,BELT);for(const f of faces.slice(from)){f.arm=true;f.armId=ARMS.canon;f.armSeq=seq}aim(from,'h132',k.at(712,155,T-15),[-1,0,0])}
  // Mitrailleuse arrière
  part(300,300,0);seg([925,145,T+30],[950,145,T+36],18,HULL2);gunTo([940,145,T+34],[1024,143,T+52],6);turn(r15,'Tourelle',k.at(838,0,T),[-180,180],'logique');
  // Crochets arrière
  for(const s of [-1,1]){part(300,0,s*100);seg([1250,440,s*80],[1290,445,s*80],9,BELT)}
  return faces.splice(0);
}
// ---- White modèle 1917 de l'US Army : cotes du plan d'Hubert Cance (côté, sept fois) ----
const WUS=()=>planKit(280,1170,605);
function planWhiteUS(){
  const k=WUS(),{prof,loft,seg,gunTo,lathe}=k;
  part(0,-110,0);
  for(const s of [-1,1])prof([[340,478],[1440,478],[1440,505],[340,505]],s*55,s*85,BELT);
  seg([455,492,-170],[455,492,170],10,BELT);seg([1315,492,-220],[1315,492,220],12,BELT);seg([1315,492,-28],[1315,492,28],34,BELT);seg([800,505,0],[1315,492,0],10,BELT);
  for(const s of [-1,1]){
    part(0,0,s*220);roadWheel(k,455,492,112,s*165,s*212,'disc');
    roadWheel(k,1315,492,112,s*164,s*210,'disc');roadWheel(k,1315,492,112,s*216,s*262,'disc');
    part(0,0,s*330);
    fender(k,[[332,428],[380,362],[450,330],[540,346],[600,400],[638,478]],s*105,s*218,9);
    fender(k,[[1172,478],[1200,402],[1260,348],[1330,332],[1448,332]],s*155,s*270,9);
    prof([[930,405],[1040,405],[1040,482],[930,482]],s*160,s*195,HULL2);prof([[1046,405],[1165,405],[1165,482],[1046,482]],s*160,s*188,HULL2);
  }
  // Volet blindé du radiateur, capot, caisse
  part(-250,0,0);loft([[340,92,92,430,480],[445,105,105,215,480],[710,112,112,215,480]],HULL);
  prof([[360,246],[418,266],[346,420],[288,396]],-78,78,HULL2);
  part(0,80,0);loft([[710,125,125,215,485],[890,160,150,88,485],[1250,160,150,88,485],[1445,158,150,275,485]],HULL);
  part(0,0,300);seg([780,205,168],[780,440,168],5,BELT);prof([[740,205],[850,222],[850,232],[740,215]],125,172,BELT);
  part(0,0,-300);seg([780,205,-141],[780,440,-141],5,BELT);prof([[762,380],[798,380],[794,440],[766,440]],-146,-136,BELT);   // pelle
  // Tourelle d'un seul servant, projecteur à droite
  const r16=faces.length;part(0,300,0);lathe(1115,18,88,118,-6,118,HULL);lathe(1115,18,-6,112,-14,104,HULL2);
  part(0,480,-90);seg([1090,-10,-72],[1090,-40,-72],7,BELT);seg([1068,-60,-72],[1108,-60,-72],33,HULL2);seg([1064,-60,-72],[1068,-60,-72],26,METAL);
  part(-260,300,0);prof([[984,18],[1004,18],[1004,62],[984,62]],-28,28,HULL2);gunTo([992,40,0],[905,40,0],7);turn(r16,'Tourelle',k.at(1115,0,0),[-180,180],'logique');
  return faces.splice(0);
}

// ---- Gun Carrier Mark I : cotes en pixels de la coupe de son plan, agrandie sept fois ----
const GC=()=>planKit(130,1715,632);
const TRACKGC=[[130,455],[152,408],[205,378],[300,364],[1000,342],[1220,344],[1500,366],[1700,405],[1800,446],[1846,500],[1838,550],[1795,580],[1700,600],[1400,628],[900,628],[600,603],[300,570],[180,535],[135,500]];
function planGunCarrier(crane){
  const k=GC(),{prof,seg,lathe}=k;
  tracksOf(k,TRACKGC,147,254,260);
  // Plancher incliné du canon et traverses avant
  part(0,-120,0);prof([[300,455],[1000,505],[1000,565],[300,490]],-147,147,HULL2);
  prof([[305,380],[335,380],[335,420],[305,420]],-147,147,HULL2);
  // Caisse arrière blindée, débordant sur les chenilles, et compartiment moteur
  part(250,0,0);prof([[1000,342],[1692,342],[1692,565],[1000,565]],-147,147,HULL);
  part(250,180,0);prof([[1000,72],[1692,72],[1692,372],[1500,360],[1220,338],[1000,336]],-254,254,HULL);
  part(250,400,0);seg([1320,36,0],[1495,36,0],24,HULL2);seg([1495,36,0],[1700,52,0],8,BELT);
  for(const x of [1345,1470])prof([[x,50],[x+14,50],[x+14,72],[x,72]],-14,14,BELT);
  part(300,0,0);for(const s of [-1,1])seg([1692,395,s*90],[1812,395,s*90],7,BELT);
  if(crane){
    // Version de relevage : plus de kiosques, plate-forme couverte et chèvre à main
    part(0,150,0);prof([[305,364],[1000,342],[1000,380],[305,402]],-147,147,HULL);
    part(-200,300,0);
    const q4=faces.length;for(const s of [-1,1])seg([560,370,s*135],[120,-20,0],13,HULL2);
    seg([120,-20,0],[120,150,0],4,BELT);seg([120,150,0],[120,185,0],16,BELT);tilt(q4,'Chèvre de levage',k.at(560,370,0),[-10,20],'logique');
    seg([120,-20,0],[860,360,0],4,BELT);seg([860,360,-40],[860,360,40],34,BELT);
  }else{
    // Deux kiosques sur l'avant des chenilles
    for(const s of [-1,1]){
      part(-150,220,s*200);prof([[372,368],[476,12],[668,12],[668,356]],s*150,s*252,HULL);
      // Roues du canon, déposées et accrochées aux flancs
      part(0,0,s*430);roadWheel(k,826,330,145,s*262,s*300,'wood',true);
      prof([[672,372],[980,366],[980,384],[672,390]],s*254,s*308,HULL2);
    }
    // Rampes de chargement relevées : elles dépassent à l'avant et portent l'affût
    for(const z of [-120,92]){part(-200,0,Math.sign(z)*60);prof([[-65,297],[730,482],[718,532],[-80,356]],z,z+28,HULL2)}
    part(-200,0,0);seg([-62,318,-120],[-62,318,120],11,BELT);
    // Affût : flasques, essieu et flèche couchée vers l'arrière
    part(-120,60,0);
    for(const s of [-1,1]){prof([[280,385],[345,276],[455,285],[500,420]],s*50,s*74,HULL);seg([430,400,s*55],[1010,548,s*40],20,HULL2)}
    seg([400,345,-92],[400,345,92],20,BELT);
    // Obusier de 6 pouces : tube court et épais, culasse, berceau et frein de recul, volant de pointage
    part(-320,200,0);
    const from=faces.length,seq=++armSeq;
    seg([117,256,0],[150,256,0],27,BELT);seg([150,256,0],[330,256,0],24,GUN);seg([330,256,0],[480,256,0],32,GUN);
    prof([[480,222],[548,222],[548,292],[480,292]],-36,36,BELT);
    seg([128,304,0],[480,304,0],19,BELT);prof([[300,276],[345,276],[345,300],[300,300]],-26,26,BELT);
    seg([320,240,-52],[320,226,-52],5,BELT);seg([320,228,-76],[320,228,-28],6,BELT);seg([320,238,-52],[320,238,-18],5,BELT);
    for(const f of faces.slice(from)){f.arm=true;f.armId=ARMS.canon;f.armSeq=seq}
    aim(from,'bl6',k.at(330,256,0),[-1,0,0]);
  }
  // Auvent à poulie, au-dessus de la plate-forme
  part(0,430,0);
  for(const s of [-1,1]){seg([832,40,s*100],[1190,40,s*100],10,HULL2);seg([1010,40,s*100],[1010,80,s*100],8,HULL2);seg([1180,40,s*100],[1180,80,s*100],8,HULL2)}
  seg([838,40,-110],[838,40,110],12,BELT);
  return faces.splice(0);
}

// ---- Lanchester : cotes en pixels du plan agrandi trois fois ----
const LAN=()=>planKit(30,955,486);
function planLanchester(){
  const k=LAN(),{prof,slab,loft,seg,gunTo}=k;
  part(0,-110,0);
  for(const s of [-1,1])prof([[130,315],[900,315],[900,372],[130,372]],s*60,s*90,BELT);
  for(const x of [118,868]){part(0,-60,0);seg([x,398,-160],[x,398,160],10,BELT)}
  for(const x of [118,868])for(const s of [-1,1]){part(0,-80,0);prof([[x-22,370],[x+22,370],[x+22,398],[x-22,398]],s*60,s*90,BELT)}   // ressorts, du châssis à l'essieu
  for(const s of [-1,1]){
    part(0,0,s*150);roadWheel(k,118,398,87,s*150,s*178,'wire');
    roadWheel(k,868,398,87,s*124,s*148,'wire');roadWheel(k,868,398,87,s*154,s*178,'wire');
  }
  part(0,0,260);roadWheel(k,645,278,87,134,162,'wire',true);          // roue de secours, à gauche seulement
  // Avant incliné (moteur à côté du pilote), puis poste de combat
  part(-150,60,0);loft([[130,108,108,248,372],[150,110,110,240,372],[388,132,132,170,360]],HULL);
  part(0,120,0);prof([[388,170],[442,170],[442,330],[388,330]],-132,132,HULL);
  prof([[442,130],[700,130],[700,315],[442,315]],-132,132,HULL);
  const back=[[700,-132],[744,-95],[763,-40],[763,40],[744,95],[700,132]];slab(back,315,back,130,HULL);
  const r19=faces.length;part(0,360,0);admiraltyTurret(k,606,136,60,130,94,28);
  const hatch=[[566,-42],[648,-42],[648,42],[566,42]];slab(hatch,28,hatch,22,HULL2);
  part(-300,360,0);gunTo([474,76,0],[372,76,0],6);turn(r19,'Tourelle',k.at(606,0,0),[-180,180],'logique');
  for(const s of [-1,1]){
    part(0,0,s*260);
    const arc=[[40,300],[80,280],[135,272],[190,290],[225,330],[242,422]];
    for(let i=0;i<arc.length-1;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*110,s*190,HULL2)}
    prof([[240,374],[742,374],[742,425],[240,425]],s*146,s*188,HULL);
    part(-220,60,s*150);seg([112,240,s*150],[148,240,s*150],30,HULL2);seg([110,240,s*150],[114,240,s*150],24,METAL);
    // Coffres arrière et garde-boue en caisson
    part(300,60,s*100);prof([[748,210],[965,210],[965,283],[748,283]],s*112,s*194,HULL);
    prof([[748,283],[965,283],[965,298],[748,298]],s*112,s*194,BELT);
  }
  part(300,0,0);prof([[763,300],[965,300],[965,318],[763,318]],-112,112,HULL2);
  // Réservoir, avertisseur et batteries : à gauche
  part(0,0,320);seg([302,300,148],[302,366,148],26,HULL2);seg([302,290,148],[302,300,148],18,METAL);
  seg([218,302,150],[270,302,150],7,BELT);seg([218,302,150],[232,302,150],18,BELT);
  prof([[345,325],[475,325],[475,372],[345,372]],140,180,HULL2);
  return faces.splice(0);
}
// ---- Minerva 1914 : caisse ouverte à bouclier, cotes en pixels du plan agrandi trois fois ----
const MIN=()=>planKit(455,1010,490);
function planMinerva(canon){
  const k=MIN(),{prof,slab,loft,seg,at}=k;
  part(0,-110,0);
  for(const s of [-1,1])prof([[540,360],[1420,360],[1420,400],[540,400]],s*60,s*90,BELT);
  for(const x of [545,1327]){part(0,-60,0);seg([x,402,-160],[x,402,160],10,BELT)}
  for(const x of [545,1327])for(const s of [-1,1]){part(0,-80,0);prof([[x-22,398],[x+22,398],[x+22,402],[x-22,402]],s*60,s*90,BELT)}   // ressorts, du châssis à l'essieu
  for(const s of [-1,1]){
    part(0,0,s*170);roadWheel(k,545,402,88,s*134,s*174,'wire');
    roadWheel(k,1327,402,88,s*128,s*152,'wire');roadWheel(k,1327,402,88,s*156,s*180,'wire');
  }
  // Capot à arête
  part(-170,0,0);loft([[532,80,80,243,372],[782,112,112,243,372]],HULL);
  solid([at(532,243,-80),at(532,222,0),at(532,243,80)],[at(782,243,-112),at(782,205,0),at(782,243,112)],HULL2);
  // Caisse ouverte : paroi par paroi, plus large côté conducteur
  const out=[[782,-130],[920,-132],[1225,-112],[1272,-70],[1272,70],[1225,112],[782,112]];
  const c=[1010,0],inner=out.map(([x,z])=>[x+(c[0]-x)*.04,z*.9]);
  out.forEach((p,i)=>{
    const j=(i+1)%out.length,mx=(p[0]+out[j][0])/2-c[0],mz=(p[1]+out[j][1])/2,l=Math.hypot(mx,mz)||1;
    part(mx/l*140,0,mz/l*140);
    const wall=[p,out[j],inner[j],inner[i]];slab(wall,325,wall,112,HULL);
  });
  part(0,-40,0);slab(inner,340,inner,320,SLOT);
  for(const s of [-1,1]){
    part(0,260,s*60);prof([[828,230],[915,230],[915,262],[828,262]],s*14,s*88,BELT);prof([[915,165],[930,165],[930,262],[915,262]],s*14,s*88,BELT);
    prof([[850,262],[900,262],[900,322],[850,322]],s*30,s*70,BELT);
  }
  part(0,200,-80);seg([818,160,-55],[848,230,-55],5,METAL);seg([814,157,-55],[822,166,-55],34,BELT);
  part(0,-60,0);prof([[782,325],[1220,325],[1220,400],[782,400]],-100,100,HULL2);
  // Coffres : disposition différente à gauche et à droite
  part(0,0,320);prof([[853,240],[1013,240],[1013,320],[853,320]],112,188,HULL2);prof([[1018,222],[1208,222],[1208,400],[1018,400]],112,150,HULL);
  part(0,0,-320);prof([[992,345],[1157,345],[1157,405],[992,405]],-170,-112,HULL2);
  prof([[722,332],[782,332],[782,405],[722,405]],-170,-120,BELT);
  // Garde-boue et marchepieds
  for(const s of [-1,1]){
    part(0,0,s*250);
    for(const arc of [[[458,325],[500,300],[545,292],[620,312],[665,350],[722,402]],[[1220,402],[1245,330],[1290,296],[1345,282],[1450,292]]])
      for(let i=0;i<arc.length-1;i++){const [[a,ya],[b,yb]]=[arc[i],arc[i+1]];prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*128,s*182,HULL2)}
    prof([[722,400],[1220,400],[1220,412],[722,412]],s*98,s*172,HULL2);
  }
  // Pont arrière et roue de secours à plat, sanglée
  part(300,0,0);prof([[1272,300],[1450,300],[1450,372],[1272,372]],-108,108,HULL);
  prof([[1330,266],[1400,266],[1400,300],[1330,300]],-40,40,HULL2);
  part(300,150,0);k.lathe(1362,24,266,88,240,88,BELT);k.lathe(1362,16,240,60,236,60,HULL2);k.lathe(1362,10,236,18,230,18,METAL);
  for(const s of [-1,1])seg([1300,233,s*70],[1425,233,-s*70],4,METAL);
  seg([1420,300,60],[1465,462,60],5,BELT);
  // Projecteur et phare
  part(-200,200,0);seg([770,150,45],[748,150,45],28,HULL2);seg([748,150,45],[744,150,45],22,METAL);seg([775,150,45],[782,215,45],6,BELT);
  
  // Bouclier et arme entière, au repos vers l'arrière
  part(150,420,0);prof([[1194,18],[1226,18],[1226,112],[1194,112]],-55,55,HULL);
  seg([1160,80,0],[1160,320,0],9,BELT);
  fullWeapon(ARMS[canon?'canon':'mg'],at(canon?1375:1378,68,0),at(canon?1100:1090,74,0));
  return faces.splice(0);
}

// ---- Austin 2e série : cotes en pixels du plan agrandi deux fois ----
const AU=()=>planKit(20,960,492);
// Arc de garde-boue en tronçons de tôle
const mudguard=(k,pts,z0,z1)=>{for(let i=0;i<pts.length-1;i++){const [[a,ya],[b,yb]]=[pts[i],pts[i+1]];k.prof([[a,ya],[b,yb],[b,yb+9],[a,ya+9]],z0,z1,HULL2)}};
function planAustin2(){
  const k=AU(),{prof,slab,loft,seg,gunTo,lathe,at}=k;
  part(0,-110,0);
  for(const s of [-1,1])prof([[60,345],[965,345],[965,380],[60,380]],s*55,s*85,BELT);
  for(const x of [126,822]){part(0,-60,0);seg([x,401,-140],[x,401,140],10,BELT)}
  for(const x of [126,822])for(const s of [-1,1]){part(0,-80,0);prof([[x-22,378],[x+22,378],[x+22,401],[x-22,401]],s*55,s*85,BELT)}   // ressorts, du châssis à l'essieu
  for(const s of [-1,1])for(const x of [126,822]){part(0,0,s*200);roadWheel(k,x,401,92,s*136,s*170,'wood')}
  // Calandre inclinée et capot
  part(-220,0,0);prof([[44,345],[76,222],[100,222],[100,345]],-76,76,HULL);
  part(-120,40,0);prof([[100,222],[262,222],[262,345],[100,345]],-74,74,HULL);
  loft([[262,74,74,222,345],[320,117,117,218,345]],HULL);
  // Cabine et visière
  part(0,130,0);prof([[320,152],[505,152],[505,345],[320,345]],-117,117,HULL);
  part(0,230,0);prof([[305,156],[375,103],[505,95],[505,152],[320,152]],-117,117,HULL);
  // Base élargie des deux tourelles
  part(0,60,0);const base=[[505,-110],[520,-160],[565,-196],[631,-196],[676,-160],[690,-110],[690,110],[676,160],[631,196],[565,196],[520,160],[505,110]];slab(base,283,base,122,HULL);
  slab(base,345,base,283,HULL2);
  // Arrière, terminé en étrave
  part(160,60,0);prof([[690,122],[842,122],[842,350],[690,350]],-117,117,HULL);
  part(330,60,0);solid([at(842,350,-117),at(950,350,0),at(842,350,117)],[at(842,122,-117),at(950,200,0),at(842,122,117)],HULL);
  // Les deux tourelles côte à côte, chacune sa Maxim sous fourreau
  for(const s of [-1,1]){
    const round=(r,y0,y1,col)=>{const o=circle(r,20,(u,v)=>[598+u,s*105+v]);slab(o,y0,o,y1,col)};
    const r17=faces.length;part(0,430,s*60);round(97,122,16,HULL2);round(89,16,14,HULL);round(28,14,6,HULL2);round(10,6,0,BELT);
    part(-300,430,s*60);prof([[381,45],[503,45],[503,88],[381,90]],s*88,s*122,HULL2);
    gunTo([505,67,s*105],[345,67,s*105],6);turn(r17,'Tourelle ' + (s<0?'droite':'gauche') + '',k.at(598,0,s*105),[-180,180],'logique');
  }
  part(0,330,0);prof([[500,64],[540,64],[540,112],[500,112]],-32,32,HULL2);
  // Garde-boue, coffres de marchepied et lanternes
  for(const s of [-1,1]){
    part(0,0,s*320);
    mudguard(k,[[44,296],[85,282],[170,282],[220,300],[262,345],[340,404]],s*130,s*198);
    mudguard(k,[[712,404],[728,335],[772,296],[835,290],[900,318],[935,405]],s*115,s*196);
    prof([[262,345],[580,345],[580,398],[510,418],[262,418]],s*88,s*148,HULL2);
    part(-150,150,s*200);seg([300,222,s*148],[300,262,s*148],5,BELT);seg([300,250,s*90],[300,250,s*148],4,BELT);seg([286,244,s*148],[308,244,s*148],13,METAL);
  }
  return faces.splice(0);
}
// ---- Austin-Putilov et Austin-Kégresse : cotes en pixels du plan du Putilov agrandi trois fois ----
const PUT=()=>planKit(765,705,788);
function planPutilov(track){
  const k=PUT(),{prof,slab,loft,seg,gunTo}=k;
  part(0,-110,0);
  for(const s of [-1,1])prof([[800,665],[1460,665],[1460,692],[800,692]],s*45,s*72,BELT);
  part(0,-60,0);seg([848,718,-115],[848,718,115],8,BELT);seg([1352,718,-105],[1352,718,105],8,BELT);
  for(const x of [848,1352])for(const s of [-1,1]){part(0,-80,0);prof([[x-22,688],[x+22,688],[x+22,718],[x-22,718]],s*45,s*72,BELT)}   // ressorts, du châssis à l'essieu
  for(const s of [-1,1]){
    part(0,0,s*160);roadWheel(k,848,718,66,s*102,s*136,'wood');
    if(!track)roadWheel(k,1352,718,66,s*100,s*134,'wood');
    else{prof(hull2d([...circle(63,16,(u,v)=>[1145+u,722+v]),...circle(63,16,(u,v)=>[1460+u,722+v])]),s*84,s*130,BELT,{cap:FRAME})}
  }
  if(!track){part(0,0,-320);roadWheel(k,1352,718,66,-166,-136,'wood',true);seg([1352,700,-150],[1352,640,-90],6,BELT)}   // roue de secours, à droite
  part(-220,0,0);prof([[782,665],[826,590],[862,590],[862,665]],-66,66,HULL);
  part(-130,40,0);loft([[862,66,66,590,665],[975,75,75,588,665]],HULL);
  part(0,100,0);loft([[975,75,75,588,668],[1022,92,92,540,668]],HULL);
  loft([[1022,92,92,512,668],[1405,95,95,512,668]],HULL);
  part(200,60,0);loft([[1405,95,95,512,668],[1450,88,88,598,665]],HULL);
  // Élargissements en diagonale sous les tourelles, puis tourelles : l'avant à droite, l'arrière à gauche
  for(const [cx,s] of [[1190,-1],[1315,1]]){
    part(0,40,s*150);
    const plan=[[cx-70,s*92],[cx-52,s*132],[cx+60,s*132],[cx+75,s*92]];slab(plan,640,plan,512,HULL);
    const round=(r,y0,y1,col)=>{const o=circle(r,20,(u,v)=>[cx+u,s*56+v]);slab(o,y0,o,y1,col)};
    const r18=faces.length;part(0,380,s*60);round(75,512,426,HULL2);round(67,426,424,HULL);round(24,424,417,HULL2);
    part(-300,380,s*60);prof([[cx-145,450],[cx-70,450],[cx-70,495],[cx-135,495]],s*38,s*74,HULL2);
    gunTo([cx-68,472,s*56],[cx-172,472,s*56],4.5);turn(r18,'Tourelle ' + (cx<1250?'avant':'arrière') + '',k.at(cx,0,s*56),[-180,180],'logique');
  }
  for(const s of [-1,1]){
    part(0,0,s*300);
    prof([[975,692],[1115,692],[1115,740],[995,740]],s*60,s*98,HULL2);
    if(track){
      // Rouleaux de franchissement et leurs bras
      for(const [x,y,r] of [[760,738,28],[748,690,28],[1060,740,16]]){roadWheel(k,x,y,r,s*70,s*96,'disc');seg([x,y,s*100],[848,720,s*100],4,BELT)}
      roadWheel(k,1558,730,17,s*92,s*118,'disc');seg([1555,730,s*100],[1460,722,s*134],4,BELT);
      prof([[1085,655],[1525,655],[1525,664],[1085,664]],s*80,s*134,HULL2);
    }
  }
  return faces.splice(0);
}

// ---- Char 2C : cotes en pixels du plan agrandi trois fois ----
const C2=()=>planKit(22,1460,525);
const disk=(k,cx,z,r,y0,y1,col,n=16)=>{const o=circle(r,n,(u,v)=>[cx+u,z+v]);k.slab(o,y0,o,y1,col)};
const TRACK2C=[[22,385],[35,340],[70,305],[130,285],[230,272],[700,268],[950,278],[1100,300],[1230,350],[1295,400],[1305,440],[1285,490],[1220,515],[700,525],[300,520],[150,497],[60,450]];
// v : '' (série), 'bis' (obusier de 155) ou 'L' (Lorraine surblindé)
function planC2(v=''){
  const k=C2(),{prof,slab,seg,gunTo}=k;
  const cupola=(x,z,r,base,top)=>{disk(k,x,z,r+5,base,base-12,HULL2);disk(k,x,z,r,base-12,top+26,HULL);disk(k,x,z,r-2,top+26,top+18,SLOT);disk(k,x,z,r,top+18,top+8,HULL);disk(k,x,z,r*.6,top+8,top,HULL2)};
  for(const s of [-1,1]){part(0,0,s*260);prof(TRACK2C,s*105,s*185,BELT,{cap:FRAME})}
  part(0,0,0);prof([[150,300],[200,255],[1180,265],[1250,340],[1200,470],[250,470]],-105,105,HULL);
  part(-60,130,0);prof([[190,275],[215,235],[300,215],[540,215],[540,275]],-105,105,HULL);
  part(-150,0,0);seg([205,250,0],[183,250,0],15,HULL2);seg([183,250,0],[180,250,0],10,METAL);   // phare
  // Tourelle avant
  const r20=faces.length;part(0,330,0);
  const ring=r=>circle(r,14,(u,v)=>[398+u,v]);if(v!=='bis')slab(ring(142),250,ring(140),215,HULL2);
  if(v==='bis'){
    // Casemate en D, tambour ovale derrière elle et tourelleau dans l'axe
    const dee=f=>[[f,-90],[330,-90],[375,-75],[400,-45],[408,0],[400,45],[375,75],[330,90],[f,90]];
    slab(dee(228),244,dee(212),222,HULL2);slab(dee(212),222,dee(215),148,HULL);slab(dee(215),148,dee(232),124,HULL);
    const oval=[[411,-60],[425,-88],[450,-101],[490,-101],[515,-88],[529,-60],[529,60],[515,88],[490,101],[450,101],[425,88],[411,60]];
    part(60,330,0);slab(oval,244,oval,139,HULL);
    for(const s of [-1,1])seg([522,160,s*103],[465,226,s*103],3,HULL2);
    part(0,480,0);cupola(470,0,38,139,74);
    // Manchon blindé de l'obusier et sa bouche
    part(-320,330,0);const og=faces.length;prof([[202,138],[214,138],[214,226],[202,226]],-29,29,HULL2);
    prof([[155,174],[204,174],[204,210],[155,210]],-19,19,HULL);seg([156,192,0],[153,192,0],12,SLOT);
    aim(og,'ob155',k.at(214,182,0),[-1,0,0]);
  }else{
    slab(ring(138),215,ring(106),105,HULL);
    const r21=faces.length;part(0,480,0);cupola(437,50,45,105,38);turn(r21,'Coupole',k.at(437,0,50),[-180,180],'logique');
    part(-320,330,0);prof([[246,135],[280,130],[280,210],[250,210]],-42,42,HULL2);
    gunTo([258,172,0],[92,172,0],12,true);seg([262,148,0],[160,148,0],10,HULL2);
  }
if(v!=='bis')turn(r20,'Tourelle avant',k.at(398,0,0),[-180,180],'logique');  // Compartiment moteur
  part(0,230,0);prof([[540,180],[962,180],[962,280],[540,280]],-105,105,HULL);
  for(const s of [-1,1]){part(0,230,s*80);prof([[630,196],[800,196],[800,276],[630,276]],s*105,s*118,HULL2)}
  if(v==='L'){
    // Toit blindé débordant à deux pans, pointu à l'avant et évasé à l'arrière
    part(0,380,0);
    k.loft([[470,83,83,126,142],[527,135,106,111,142],[801,135,106,111,142],[954,135,128,142,150]],HULL);
    k.loft([[470,83,83,142,150],[527,105,135,142,182],[801,105,135,142,182],[954,105,135,150,182]],HULL);
    // Un échappement par flanc, évasé à son extrémité
    for(const s of [-1,1]){
      part(0,230,s*150);const pipe=[[790,196],[935,196],[975,262],[1085,268],[1155,302]].map(([x,y])=>[x,y,s*122]);
      for(let i=0;i<pipe.length-1;i++)seg(pipe[i],pipe[i+1],10,HULL2);
      seg(pipe[4],[1190,318,s*122],16,HULL2);
    }
    // Antenne couchée, à droite
    part(220,420,0);seg([962,200,-72],[1002,190,-72],8,HULL2);seg([1002,190,-72],[1250,132,-72],2,BELT);
  }else{
    part(0,230,0);for(const x of [618,745])for(const z of [-46,46])disk(k,x,z,50,180,174,SLOT);
    part(0,380,0);
    for(const x of [688,812]){seg([x,155,-108],[x,155,95],16,HULL2);seg([x+10,155,-100],[x+10,190,-100],9,HULL2)}
    seg([688,150,-100],[612,158,-100],9,HULL2);seg([612,158,-100],[612,182,-100],9,HULL2);
    disk(k,887,38,36,180,166,HULL2);prof([[852,168],[904,168],[904,180],[852,180]],-74,-20,HULL2);
    seg([857,180,86],[857,128,86],10,HULL2);seg([857,128,86],[857,18,86],3,BELT);
  }
  // Plage arrière, ses deux coffres et la tourelle de mitrailleuse
  part(220,120,0);prof([[962,245],[1160,255],[1230,300],[1230,330],[962,330]],-105,105,HULL);
  for(const s of [-1,1])prof([[1142,243],[1215,262],[1215,292],[1142,285]],s*30,s*82,HULL2);
  const r22=faces.length;part(220,360,0);const rt=r=>circle(r,12,(u,v)=>[1050+u,v]);slab(rt(80),255,rt(58),190,HULL);cupola(1052,0,34,190,126);
  part(380,360,0);gunTo([1115,232,0],[1195,232,0],5);turn(r22,'Tourelle arrière',k.at(1050,0,0),[-180,180],'logique');
  // Mitrailleuses de caisse (supprimées sur le 2C bis)
  if(v!=='bis'){
    part(-300,0,0);gunTo([192,290,-37],[132,290,-37],5);
    for(const s of [-1,1]){const x=s>0?268:298;part(-200,0,s*340);gunTo([x,348,s*188],[x-88,348,s*196],5)}
  }
  // Queue ajourée (absente des profils des variantes)
  if(!v){
    for(const s of [-1,1]){
      part(450,0,s*90);const z=s*56,bar=(a,b)=>seg([...a,z],[...b,z],8,HULL2);
      bar([1215,305],[1478,305]);bar([1215,422],[1360,402]);bar([1360,402],[1440,350]);bar([1440,350],[1478,305]);
      for(const [a,b] of [[[1300,305],[1300,418]],[[1370,305],[1370,396]],[[1425,305],[1425,360]],[[1300,305],[1370,396]],[[1370,305],[1425,360]]])bar(a,b);
    }
    part(450,0,0);for(const [x,y] of [[1478,305],[1370,305],[1280,422]])seg([x,y,-56],[x,y,56],6,HULL2);
    seg([1275,305,56],[1365,305,-56],5,HULL2);seg([1365,305,-56],[1450,305,56],5,HULL2);
  }
  return faces.splice(0);
}
// ---- Ford 3 tonnes : cotes en pixels du plan agrandi quatre fois ----
const FORD=()=>planKit(80,875,398);
const TRACKF=[[78,252],[100,196],[135,162],[205,148],[350,152],[540,180],[690,218],[734,248],[748,282],[726,348],[640,376],[540,398],[280,398],[165,362],[100,314]];
function planFord(){
  const k=FORD(),{prof,loft,seg,gunTo}=k;
  for(const s of [-1,1]){part(0,0,s*230);prof(TRACKF,s*132,s*178,BELT,{cap:FRAME})}
  for(const s of [-1,1]){part(0,0,s*330);prof([[270,288],[598,288],[625,345],[248,345]],s*179,s*183,HULL)}   // jupe des galets (plan)
  // Caisse avant : glacis, plaque haute puis plaque basse en retrait
  part(-120,40,0);prof([[227,217],[227,145],[300,112],[430,112],[430,217]],-133,133,HULL);
  prof([[215,217],[430,217],[430,320],[215,320]],-133,133,HULL2);
  part(0,0,0);prof([[430,150],[620,150],[620,320],[430,320]],-133,133,HULL);
  // Arrière effilé et capot moteur à pans
  part(180,0,0);loft([[620,133,133,150,320],[695,65,65,172,312]],HULL);
  loft([[695,65,65,172,312],[790,62,62,262,288]],HULL);
  part(0,200,0);loft([[430,133,58,112,150],[665,133,50,114,152]],HULL);
  part(150,200,0);loft([[665,133,50,114,152],[715,72,50,170,176]],HULL);
  for(const s of [-1,1]){
    part(220,0,s*120);prof([[630,180],[700,196],[700,313],[630,313]],s*84,s*133,HULL2);
    part(0,260,s*90);seg([300,112,s*128],[300,84,s*128],5,HULL2);
  }
  // Barre transversale avant
  part(-240,0,0);seg([186,222,-140],[186,222,140],6,HULL2);
  for(const z of [-110,110])seg([186,222,z],[232,205,z],4,HULL2);   // bras jusqu’à la caisse
  // Coupole du pilote, à droite, et son tuyau
  part(0,380,0);disk(k,362,-67,44,112,90,HULL2);disk(k,362,-67,57,90,76,HULL);disk(k,362,-67,46,76,64,HULL);disk(k,362,-67,28,64,55,HULL2);
  seg([405,92,-67],[420,96,-67],6,BELT);seg([420,96,-67],[420,114,-67],6,BELT);
  // Affût de la mitrailleuse, à gauche : cadre et deux joues
  part(-260,100,60);prof([[212,125],[230,125],[230,215],[212,215]],5,128,HULL2);
  for(const z of [22,82])prof([[190,138],[214,132],[214,212],[190,204]],z,z+14,HULL);
  gunTo([204,170,52],[112,170,52],5);
  // Béquille arrière : deux longerons à bout relevé, bras en V
  for(const s of [-1,1]){
    part(320,0,s*100);const z=s*110,bar=(a,b,r=6)=>seg([...a,z],[...b,z],r,HULL2);
    bar([715,168],[870,246]);bar([655,200],[870,246],5);bar([750,305],[870,248],8);
    const tip=[[870,246],[920,226],[945,202],[957,174]];
    for(let i=0;i<tip.length-1;i++){const [[a,ya],[b,yb]]=[tip[i],tip[i+1]];prof([[a,ya],[b,yb],[b+4,yb+9],[a,ya+10]],s*88,s*134,HULL2)}
    part(320,0,s*40);seg([702,170,0],[870,246,s*96],6,HULL2);seg([795,266,0],[795,266,s*70],5,HULL2);
  }
  part(320,0,0);for(const s of [-1,1])seg([706,168,0],[796,280,s*60],5,HULL2);
  seg([760,306,-112],[760,306,112],7,BELT);
  return faces.splice(0);
}
// ---- Mark IX, transport de troupes : cotes en pixels du plan agrandi quatre fois ----
const M9=()=>planKit(78,1500,520);
const TRACK9=[[80,325],[112,280],[200,232],[430,165],[1250,160],[1335,178],[1490,298],[1578,400],[1562,452],[1445,490],[1200,520],[700,520],[450,505],[250,462],[100,382]];
function planMk9(){
  const k=M9(),{prof,seg,gunTo}=k;
  for(const s of [-1,1]){part(0,0,s*250);prof(TRACK9,s*112,s*196,BELT,{cap:FRAME})}
  part(0,0,0);prof([[180,300],[290,205],[1330,190],[1470,300],[1470,440],[250,450]],-112,112,HULL);
  part(0,200,0);prof([[285,205],[300,135],[640,128],[1260,135],[1330,190]],-82,82,HULL);
  // Rampes et poutre de désembourbement
  for(const s of [-1,1]){
    part(0,260,s*90);const z=s*86,rail=[[190,282],[300,175],[420,112],[1250,115],[1360,165],[1565,385]];
    for(let i=0;i<rail.length-1;i++){const [[a,ya],[b,yb]]=[rail[i],rail[i+1]];k.prof([[a,ya],[b,yb],[b,yb+17],[a,ya+17]],z-s*9,z+s*9,HULL)}
    seg([385,128,z],[400,62,z],7,HULL2);seg([445,128,z],[430,62,z],7,HULL2);
  }
  part(0,430,0);prof([[385,48],[445,48],[445,92],[385,92]],-210,210,WOOD);
  part(-120,330,0);prof([[300,135],[318,106],[375,106],[375,135]],-78,78,HULL);
  part(0,330,0);prof([[700,106],[900,106],[900,130],[700,130]],-60,60,HULL2);
  part(-300,0,-40);gunTo([185,300,-30],[120,300,-30],5);
  part(300,0,40);gunTo([1468,320,47],[1535,320,47],5);
  return faces.splice(0);
}
// ---- Garford-Putilov : profil seul, largeur tirée de la fiche (2,30 m) ----
const GAR=()=>planKit(25,1465,725);
function planGarford(){
  const k=GAR(),{prof,slab,seg,gunTo}=k;
  part(0,-150,0);
  for(const s of [-1,1])prof([[50,455],[1430,430],[1430,520],[50,530]],s*110,s*150,BELT);
  prof([[455,520],[900,520],[900,615],[700,615],[670,600],[455,600]],-112,112,BELT);
  for(const [x,y] of [[250,618],[1147,590]]){part(0,-80,0);seg([x,y,-250],[x,y,250],18,BELT)}
  for(const [x,y] of [[250,618],[1147,590]])for(const s of [-1,1]){part(0,-80,0);prof([[x-30,515],[x+30,515],[x+30,y],[x-30,y]],s*110,s*150,BELT)}   // ressorts
  for(const s of [-1,1]){part(0,0,s*260);roadWheel(k,250,618,112,s*210,s*270,'wood');roadWheel(k,1147,590,135,s*215,s*290,'wood')}
  part(-220,40,0);prof([[50,450],[50,292],[250,190],[250,450]],-175,175,HULL);
  part(0,140,0);prof([[255,115],[480,115],[480,450],[250,450],[250,190]],-250,250,HULL);prof([[220,205],[255,115],[250,190]],-250,250,HULL);
  part(0,80,0);prof([[480,122],[600,122],[600,470],[480,470]],-230,230,HULL);
  prof([[600,122],[905,122],[940,200],[940,470],[600,470]],-260,260,HULL);
  part(200,60,0);prof([[940,295],[1448,290],[1440,432],[1000,432],[940,470]],-285,285,HULL);
  // Tourelle arrière : face inclinée tournée vers l'arrière, canon de 76,2 mm dans son berceau
  const r23=faces.length;part(150,420,0);
  slab([[910,-150],[990,-230],[1180,-230],[1265,-110],[1265,110],[1180,230],[990,230],[910,150]],295,[[910,-130],[975,-200],[1110,-200],[1175,-95],[1175,95],[1110,200],[975,200],[910,130]],38,HULL);
  part(420,420,0);prof([[1210,162],[1390,165],[1390,180],[1485,182],[1485,270],[1245,272]],-80,80,HULL2);
  weapon(ARMS.canon,k.at(1440,230,0),[1,0,0],k.len(75),k.len(26));turn(r23,'Tourelle arrière',k.at(1090,0,0),[-135,135],'Wikipédia (en) : 270°');
  part(420,560,0);gunTo([1195,98,0],[1280,90,0],6);
  for(const s of [-1,1]){part(-200,80,s*360);seg([555,215,s*230],[555,215,s*275],38,HULL2);gunTo([555,215,s*270],[470,222,s*290],6)}
  for(const s of [-1,1]){
    part(0,-40,s*220);prof([[505,482],[700,482],[700,540],[505,540]],s*150,s*195,HULL2);
    prof([[875,525],[905,508],[1030,510],[1030,640],[890,590]],s*150,s*205,HULL2);
  }
  part(-300,150,200);seg([168,200,150],[168,265,150],22,BELT);
  return faces.splice(0);
}

// Train de roulement ou flanc dessiné sur la face de chaque chenille, relatif à son contour
let SCHX=[338,404,464,522,614,670,738];   // galets du Schneider CA1
const GEAR={
  // Flanc des automoteurs Saint-Chamond : moyeux, caissons évidés, galets, trappe de visite
  scA:[[115,380,1040,590],(poly,disc)=>{
    const box=(a,b,c,d,col,line)=>poly([[a,b],[c,b],[c,d],[a,d]],col,line);
    box(450,440,870,500,SLOT);for(const x of [560,665,765])box(x,440,x+14,500,PLATE,false);
    for(const [x,y,r] of [[200,468,28],[405,490,22]]){disc(x,y,r,PLATE);disc(x,y,r*.35,SLOT,8)}
    box(895,448,945,490,PLATE);box(905,466,935,472,SLOT,false);
    for(let x=255;x<=870;x+=56){disc(x,545,13,PLATE,10);disc(x,545,4,SLOT,6)}
    box(255,542,870,548,PLATE,false);
    disc(650,425,32,PLATE);disc(650,425,10,SLOT,8);
  },true],
  // Flanc du Medium B : goulottes à boue, persiennes du radiateur (à gauche seulement), moyeux (cotes de planMedB)
  medB:[[0,335,1666,757],(poly,disc,z)=>{
    const box=(a,b,c,d,col,line)=>poly([[a,b],[c,b],[c,d],[a,d]],col,line);
    box(185,500,440,522,PLATE);
    box(440,385,693,470,SLOT);box(780,385,950,470,SLOT);
    box(430,520,444,720,PLATE);box(1075,390,1090,720,PLATE);
    if(z>0){box(1100,470,1252,578,PLATE);for(let y=484;y<570;y+=15)box(1112,y,1240,y+6,SLOT,false)}
    else box(1100,470,1252,578,PLATE);
    poly([[1330,440],[1450,490],[1430,522],[1330,480]],SLOT);
    for(const [x,y,r] of [[1346,545,30],[1425,540,28],[1606,615,24]]){disc(x,y,r,PLATE);disc(x,y,r*.35,SLOT,8)}
    box(1478,578,1535,625,SLOT);
    for(let x=300;x<=1050;x+=75)box(x,668+Math.max(0,500-x)*.1,x+40,678+Math.max(0,500-x)*.1,SLOT,false);
  },true],
  // Flanc du Medium C : goulottes à boue, porte, moyeux (cotes de planMedC)
  medC:[[0,300,1464,624],(poly,disc)=>{
    const chute=(a,b)=>{poly([[a,350],[b-30,350],[b,372],[b,396],[a+12,396]],SLOT);poly([[a+14,384],[b-6,384],[b-6,391],[a+14,391]],PLATE,false)};
    chute(246,605);chute(782,962);chute(992,1160);
    poly([[639,340],[761,340],[761,551],[639,551]],SLOT);poly([[645,346],[755,346],[755,545],[645,545]],PLATE);poly([[728,430],[742,430],[742,466],[728,466]],SLOT);poly([[660,372],[700,372],[700,382],[660,382]],SLOT);
    disc(823,477,43,SLOT);disc(823,477,37,PLATE);disc(823,477,13,SLOT,8);disc(1212,470,22,PLATE);disc(1212,470,8,SLOT,8);disc(370,455,18,PLATE);
    poly([[1312,470],[1405,470],[1405,516],[1312,516]],SLOT);
    poly([[60,358],[150,358],[150,384],[60,384]],PLATE);disc(82,371,11,SLOT,8);
    for(let x=300;x<=1240;x+=94)poly([[x,556],[x+52,556],[x+52,566],[x,566]],SLOT,false);
  },true],
  // flanc de chenille : tôles rivetées et axes des galets
  gc1:[[130,342,1846,628],(poly,disc)=>{
    for(const x of [430,670,840,1000,1290,1600])poly([[x,395],[x+5,395],[x+5,575],[x,575]],SLOT,false);
    for(let x=260;x<=1720;x+=75){const y=x<600?500+(x-260)*.14:x<1400?560:560-(x-1400)*.12;disc(x,y,10,METAL,8)}
    disc(240,462,34,METAL,16);disc(240,462,11,SLOT,8,false);disc(1750,495,48,METAL,18);disc(1750,495,15,SLOT,8,false);
  },true],
  obs:[[35,412,1655,794],(poly,disc)=>{
    const inset=d=>TRACKOBS.map(([x,y])=>[x+(845-x)*d/810,y+(603-y)*d/191]);
    // Maillons tout le long du contour, chacun avec son axe
    TRACKOBS.forEach(([x,y],i)=>{
      const [u,v]=TRACKOBS[(i+1)%TRACKOBS.length],l=Math.hypot(u-x,v-y),tx=(u-x)/l,ty=(v-y)/l,n=Math.max(1,Math.round(l/48));
      let nx=-ty,ny=tx;if(nx*(845-x)+ny*(603-y)<0){nx=-nx;ny=-ny}
      for(let j=0;j<n;j++){
        const t=(j+.5)*l/n,cx=x+tx*t+nx*20,cy=y+ty*t+ny*20,h=l/n/2-4;
        poly([[-h,-13],[h,-13],[h,13],[-h,13]].map(([a,b])=>[cx+tx*a+nx*b,cy+ty*a+ny*b]),METAL);
        disc(cx,cy,5,SLOT,6,false);
      }
    });
    poly(inset(44),HULL2);                                                                // flasque entre les deux brins
    for(const x of [190,1495]){
      disc(x,600,74,METAL,20);disc(x,600,56,HULL2,20);disc(x,600,18,METAL,10);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;disc(x+38*Math.cos(a),600+38*Math.sin(a),6,SLOT,6,false)}
    }
    for(let x=300;x<=1420;x+=56){disc(x,722,17,METAL,10);disc(x,722,5,SLOT,6,false)}      // galets porteurs
  }],
  c2:[[22,268,1305,525],(poly,disc,z,v)=>{
    const left=z>0,box=(x0,y0,x1,y1,col,line)=>poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],col,line);
    TRACK2C.forEach((p,i)=>{const q=TRACK2C[(i+1)%TRACK2C.length],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/26));
      for(let j=0;j<n;j++){const x=p[0]+(q[0]-p[0])*(j+.5)/n,y=p[1]+(q[1]-p[1])*(j+.5)/n;disc(x+(660-x)*.012,y+(398-y)*.06,5,SLOT,6,false)}});
    poly([[80,330],[190,312],[900,300],[1130,332],[1195,385],[1190,445],[900,472],[300,472],[105,430]],FRAME);
    const cap=[[34,388],[46,342],[92,308],[168,300],[196,330],[196,452],[150,488],[66,446]];
    poly(cap,SLOT);const c=[115,394];poly(cap.map(([x,y])=>[c[0]+(x-c[0])*.95,c[1]+(y-c[1])*.95]),HULL);   // carénage de la roue avant
    for(const [x,y] of [[70,350],[120,320],[170,340],[170,440],[110,450],[60,420]])disc(x,y,4,RIVET,6,false);
    if(v==='L'){ // plaques de surblindage, persiennes couvertes
      for(const x of left?[447,565,684,803]:[450,569,688]){box(x+2,312,x+116,466,HULL);box(x+2,355,x+116,359,SLOT,false);box(x+50,372,x+68,378,SLOT,false)}
    }else for(const x of left?[467,586,705,825]:[458,575,695]){box(x,325,x+103,354,SLOT);for(let i=8;i<103;i+=12)box(x+i,327,x+i+3,352,METAL,false)}
    for(const x of left?[458,579,698,818,934]:[446,570,690,806,923])box(x,360,x+3,468,SLOT,false);
    for(const x of [405,681,979])box(x,478,x+5,512,SLOT,false);
    const [dx,dy]=left?[298,332]:[814,356];
    box(dx,dy,dx+86,dy+102,METAL);box(dx+4,dy+4,dx+82,dy+98,HULL);box(dx+38,dy+20,dx+48,dy+34,SLOT);
    if(!left){box(203,318,322,378,HULL);disc(758,394,9,SLOT,10)}
    disc(left?262:296,348,24,METAL,14);disc(left?262:296,348,10,SLOT,8);
    // Roue arrière à rayons et son bâti triangulaire
    poly([[1130,378],[1222,414],[1222,440],[1130,448]],METAL);poly([[1142,394],[1205,420],[1142,434]],SLOT);
    disc(1241,428,54,METAL,22);disc(1241,428,42,SLOT,20);
    for(let i=0;i<10;i++){const a=i*Math.PI/5,c=Math.cos(a),s=Math.sin(a);poly([[1241-s*5,428+c*5],[1241+c*44,428+s*44],[1241+s*5,428-c*5]],METAL,false)}
    disc(1241,428,14,FRAME,10);
    for(const [x,y] of [[172,304],[1009,304],[1073,316],[1140,336]]){disc(x,y,18,METAL,12);disc(x,y,6,SLOT,8,false)}
    for(const x of [330,428,559,694,803])box(x-22,292,x+22,306,METAL,false);
    for(let x=110;x<1190;x+=45)disc(x,x<300||x>900?466:474,4,RIVET,6,false);
  },true],
  ford3:[[78,148,748,398],(poly,disc)=>{
    // Maillons de la chenille le long de son contour
    TRACKF.forEach((p,i)=>{const q=TRACKF[(i+1)%TRACKF.length],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/24));
      for(let j=0;j<n;j++){const x=p[0]+(q[0]-p[0])*(j+.5)/n,y=p[1]+(q[1]-p[1])*(j+.5)/n;disc(x+(420-x)*.025,y+(275-y)*.07,5,SLOT,8,false)}});
    poly([[250,184],[545,196],[545,202],[250,190]],METAL,false);
    disc(185,250,84,METAL,32);disc(185,250,76,HULL,30);disc(185,250,33,METAL,16);disc(185,250,25,HULL,14);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;disc(185+15*Math.cos(a),250+15*Math.sin(a),3,SLOT,6,false)}
    poly(circle(1,30,(u,v)=>[u,v]).map(([u,v],i)=>[676+u*(i%2?50:58),288+v*(i%2?50:58)]),METAL);disc(676,288,42,HULL,22);
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5-Math.PI/2,c=Math.cos(a),s=Math.sin(a);poly([[676-s*4,288+c*4],[676+c*34,288+s*34],[676+s*4,288-c*4]],SLOT,false);disc(676+c*34,288+s*34,4,SLOT,6,false)}
    // Rouleaux porteurs et leur balancier à ressort
    poly([[368,198],[430,228],[470,228],[524,212],[524,224],[472,240],[428,240],[362,208]],SLOT);
    for(const [x,y] of [[368,187],[524,213]]){disc(x,y,23,SLOT,16);disc(x,y,15,METAL,12);disc(x,y,6,SLOT,8,false)}
    // Trois galets par bogie, à demi cachés par la jupe
    for(const x of [288,339,390,475,527,578]){disc(x,350,28,SLOT,18);disc(x,350,20,METAL,16);disc(x,350,8,SLOT,8,false)}
    poly([[270,288],[598,288],[625,345],[248,345]],HULL);
    for(let x=282;x<595;x+=26)disc(x,294,3,RIVET,6,false);
    poly([[412,266],[458,266],[458,290],[412,290]],METAL);poly([[432,312],[440,312],[440,345],[432,345]],SLOT,false);
    for(const [x,y] of [[578,188],[600,200],[630,196]])disc(x,y,9,SLOT,8);
  },true],
  mk9:[[80,160,1578,520],(poly,disc)=>{
    for(const x of [645,945]){
      const oval=r=>[...circle(75-r,24,(u,v)=>[u,v])].map(([u,v])=>[x+75+u,(v<0?262:332)+v]);
      poly(oval(0),METAL);poly(oval(8),HULL);poly([[x+70,225],[x+80,225],[x+80,252],[x+70,252]],SLOT);
    }
    for(const x of [330,470,590,930,1140,1280])poly([[x,200],[x+4,200],[x+4,440],[x,440]],SLOT,false);
    for(const x of [270,420,520,580,650,750,830,910,990,1080,1160,1240]){disc(x,455,13,METAL,10);disc(x,455,6,SLOT,8,false)}
    for(const [x,y] of [[1360,305],[1425,340],[1375,362],[1530,408],[1350,185]]){disc(x,y,19,METAL,12);disc(x,y,7,SLOT,8,false)}
  },true],
  // chenille souple Kégresse : deux grandes roues à rayons, quatre galets, deux rouleaux
  auKeg:[[97,292,597,425],(poly,disc)=>{
    for(const x of [164,524]){disc(x,357,62,METAL,24);disc(x,357,52,SLOT,22);
      for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);poly([[x-s*4,357+c*4],[x+c*54,357+s*54],[x+s*4,357-c*4]],METAL,false)}
      disc(x,357,14,FRAME,12)}
    for(const x of [267,323,371,426]){disc(x,394,23,METAL,16);disc(x,394,7,SLOT,8,false)}
    for(const x of [296,398]){disc(x,328,14,METAL,12);poly([[x-4,328],[x+4,328],[x+4,380],[x-4,380]],FRAME)}
    poly([[164,372],[524,372],[524,380],[164,380]],FRAME);
  }],
  // relevé sur photo de profil, avant à droite : la bbox est donnée à l’envers (x croît vers l’arrière dans le modèle)
  pg18:[[718,290,356,428],(poly,disc)=>{
    // barbotin à rayons à l’arrière
    disc(398,360,36,METAL);disc(398,360,29,SLOT);for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),n=Math.sin(a);poly([[398-4*n,360+4*c],[398+c*29,360+n*29],[398+4*n,360-4*c]],METAL,false)}disc(398,360,8,FRAME,8);
    // grande roue avant pleine, chape en triangle sur son axe
    disc(660,355,44,METAL,20);disc(660,355,36,PLATE,18);disc(660,355,13,SLOT,12);
    poly([[646,381],[660,348],[666,348],[674,381],[667,381],[662,360],[653,381]],FRAME);
    poly([[438,322],[570,315],[594,323],[598,366],[586,377],[438,374]],PLATE);                        // tôle de protection
    poly([[572,388],[690,378],[690,385],[572,396]],FRAME);                                            // longeron vers l’axe avant
    // ressort vertical derrière la roue avant
    poly([[606,326],[612,326],[612,384],[606,384]],FRAME);
    for(let y=330;y<374;y+=8)poly([[600,y],[618,y],[618,y+4],[600,y+4]],METAL,false);
    // deux chariots : balancier à bouts ronds, quatre petits galets
    for(const x of [468,562]){
      poly([[x-42,394],[x+42,394],[x+42,400],[x-42,400]],FRAME);for(const d of [-30,-10,10,30])disc(x+d,408,8,METAL,10);
      poly([[x-30,384],[x+26,391],[x+26,395],[x-30,388]],METAL);disc(x-30,386,6,METAL,10);disc(x+26,393,6,METAL,10);
    }
  }],
  // quatre chariots à deux galets et les galets de bout, au ras de la jupe (bbox à l’envers : avant à droite sur le plan)
  fi2:[[1448,430,108,725],(poly,disc)=>{
    const roller=(x,y,r)=>{disc(x,y,r,METAL,14);disc(x,y,r*.35,SLOT,8);poly([[x-r*.8,y-3],[x+r*.8,y-3],[x+r*.8,y+3],[x-r*.8,y+3]],SLOT,false)};
    for(const x of [495,692,882,1070]){
      poly([[x-90,645],[x+90,645],[x+55,668],[x-55,668]],METAL);
      for(const d of [-1,1])poly([[x+d*12,670],[x+d*82,670],[x+d*88,696],[x+d*8,696]],HULL2);
      for(const d of [-1,1])roller(x+d*48,698,22);
    }
    roller(335,655,30);roller(1205,655,30);
  }],
  get fi34(){return this.fi2},
  md:[[25,248,1610,620],(poly,disc,z,L)=>{
    // Grandes roues à rayons à découvert aux deux bouts
    for(const [x,y,r] of [[140,435,80],[1495,365,80]]){
      disc(x,y,r,METAL);disc(x,y,r*.84,SLOT);
      for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),n=Math.sin(a);poly([[x-8*n,y+8*c],[x+c*r*.86,y+n*r*.86],[x+8*n,y-8*c]],METAL,false)}
      disc(x,y,r*.2,FRAME,10);
    }
    // axe de la roue avant tenu par une jambe de force ; ressort à boudin derrière (photo du Light Infantry)
    poly([[136,426],[270,394],[278,410],[144,446]],FRAME);
    if(L)for(let y=392;y<470;y+=14)poly([[232,y],[272,y],[272,y+8],[232,y+8]],METAL,false);
    if(L)for(let x=360;x<=1330;x+=108){const y=x<550?528:x>1150?522:556;poly([[x-30,490],[x+30,490],[x+18,y],[x-18,y]],HULL2);disc(x+54,y,26,METAL,12);disc(x+54,y,9,SLOT,8)}   // suspension apparente
  }],
  sc1:[[108,184,271,227],(poly,disc)=>{
    for(const [x,y,r] of [[126,208,13],[250,205,17]]){
      disc(x,y,r,METAL);disc(x,y,r*.78,SLOT);
      for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);poly([[x-s,y+c],[x+c*r*.8,y+s*r*.8],[x+s,y-c]],METAL,false)}
      disc(x,y,r*.25,FRAME);
    }
    poly([[128,200],[238,200],[238,207],[128,207]],FRAME);
    for(const x of [150,176,210])poly([[x,190],[x+5,190],[x+5,212],[x,212]],FRAME);
    for(const [a,b] of [[138,162],[166,196],[204,232]]){
      for(let x=a+4;x<b;x+=8)disc(x,218,4,METAL,10);
      poly([[a,209],[b,209],[b,216],[a,216]],HULL2);
    }
  }],
  sch:[[895,295,190,470],(poly,disc)=>{
    const wheel=(x,y,r)=>{disc(x,y,r,METAL);disc(x,y,r*.78,SLOT)};
    // Barbotin denté à l'arrière, roue tendeuse à rayons à l'avant
    poly(circle(1,36,(u,v)=>[u,v]).map(([u,v],i)=>[256+u*(i%2?56:66),372+v*(i%2?56:66)]),METAL);
    disc(256,372,46,SLOT);disc(256,372,17,METAL);disc(256,372,7,FRAME,8);
    wheel(812,386,55);
    for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),n=Math.sin(a);poly([[812-5*n,386+5*c],[812+44*c,386+44*n],[812+5*n,386-5*c]],METAL,false)}
    disc(812,386,11,FRAME,10);
    // Ressorts, bielle et poutre porte-galets
    for(const [a,b] of [[352,386],[470,522],[690,724]])for(let y=352;y<396;y+=9)poly([[a,y+3],[b,y],[b,y+5],[a,y+8]],METAL,false);
    poly([[398,392],[470,346],[480,353],[408,398]],FRAME);
    poly([[352,317],[748,328],[748,347],[352,336]],FRAME);
    for(const x of [365,450,546,642,732])disc(x,327+(x-365)*.033,9,METAL,10);
    for(const x of SCHX)wheel(x,442,22);
    poly([[322,396],[760,396],[842,404],[788,440],[338,440],[316,418]],HULL2);
    for(const x of SCHX){disc(x,423,11,METAL,10);disc(x,423,4,SLOT,8)}
  }],
  // Whippet : motifs du flanc tracés en pixels du plan (avant à droite, donc cadre donné de droite à gauche)
  whip:[[168,39,11,71],(poly,disc)=>{
    const bolt=(x,y,r=.7)=>disc(x,y,r,SLOT,6,false);
    const spokes=(x,y,r,n,w)=>{for(let i=0;i<n;i++){const a=(i+.5)*2*Math.PI/n,c=Math.cos(a),q=Math.sin(a);poly([[x-w*q,y+w*c],[x+r*c,y+r*q],[x+w*q,y-w*c]],METAL,false)}};
    // Panneaux des goulottes à boue ; le dernier est coupé en biais vers l'avant
    const chute=p=>{poly(p,PLATE);p.forEach((a,i)=>{const b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/d*.35,v=(b[0]-a[0])/d*.35;poly([[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]],SLOT,false)})};
    for(const [x0,x1,y] of [[57.3,75.5,49.3],[78.5,96.5,48.5],[99.8,116.5,47.5]])chute([[x0,y],[x1,y],[x1,61.5],[x0+1.5,61.5],[x0,60]]);
    chute([[119.8,46.3],[137,46.3],[143.5,48],[143.5,52],[142,54.5],[135,57.5],[125,61.5],[120.5,61.5],[119.8,60]]);
    // Auvents à l'angle avant de chaque panneau, avec leur rebord
    for(const [x,y] of [[69.3,47.5],[90.3,46.5],[110.3,45.5],[136.3,44.3]]){
      poly([[x,y],[x+8.5,y],[x+8.5,y+5],[x+3,y+5],[x+.5,y+2.5]],PLATE);
      poly([[x,y],[x+8.5,y],[x+8.5,y+1.3],[x,y+1.3]],SLOT);bolt(x+4.2,y+1.8);
    }
    for(const x of [77.2,98.2,118.2])for(const y of [53,56,59])bolt(x,y);
    // Arrière : moyeu boulonné, roue à croisillons, plaque ronde
    disc(22,56.4,3.9,PLATE);disc(22,56.4,1.4,SLOT,8);for(let i=0;i<6;i++){const a=i*Math.PI/3;bolt(22+2.7*Math.cos(a),56.4+2.7*Math.sin(a),.75)}
    disc(41.4,52.3,4.9,METAL);disc(41.4,52.3,3.9,SLOT);spokes(41.4,52.3,4.1,8,.8);disc(41.4,52.3,1.2,METAL,8);
    disc(51.1,55.9,4.7,PLATE,10);for(let i=0;i<5;i++){const a=i*2*Math.PI/5-1.57;bolt(51.1+3.7*Math.cos(a),55.9+3.7*Math.sin(a))}
    // Tringles de tension et galets étoilés
    for(const [x0,x1,y] of [[36.3,62,62.4],[102,114,65.2],[116,128,65]]){
      poly([[x0,y-.6],[x1,y+.4],[x1,y+1.4],[x0,y+.4]],BELT);
      for(const x of [x0+1,(x0+x1)/2,x1-1])disc(x,y+.2+(x-x0)/(x1-x0),1.1,BELT,8);
    }
    for(const x of [65.5,71.8,78.5,85.5,92.5,99.5]){disc(x,66.2,3.4,METAL);disc(x,66.2,2.5,SLOT,12);spokes(x,66.2,2.6,6,.9);disc(x,66.2,.8,FRAME,6)}
    // Avant : joint, support et bande d'identification
    poly([[145.3,42.5],[146,42.5],[146,62],[145.3,62]],SLOT,false);
    poly([[148,50.3],[152,50.3],[152,52],[148,52]],BELT);
    poly([[152,42.3],[159.5,42.3],[159.5,57.2],[152,59.8]],HOLE);
  },true],  // true : flanc en tôle (et non train de roulement apparent)
  // Fiat 3000 : poutre porteuse, rail supérieur, roue arrière à rayons, tendeur sous carter
  fiat:[[112,452,1078,752],(poly,disc)=>{
    poly([[385,540],[890,568],[890,655],[345,655]],FRAME);
    disc(258,588,88,FRAME,24);disc(258,588,62,PAD,20);disc(240,592,20,SLOT,10);
    disc(975,622,86,METAL,28);disc(975,622,72,SLOT,28);
    for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,c=Math.cos(a),s=Math.sin(a);poly([[975-5*s,622+5*c],[975+76*c-5*s,622+76*s+5*c],[975+76*c+5*s,622+76*s-5*c],[975+5*s,622-5*c]],METAL,false)}
    disc(975,622,18,METAL);disc(975,622,7,SLOT,8);
    for(const x of [335,405,490,560,655,725,820,890]){disc(x,722,24,METAL,14);disc(x,722,8,SLOT,8)}
    poly([[175,608],[245,608],[345,655],[975,650],[975,672],[885,714],[345,714],[185,634]],FRAME);
    for(const x of [428,595,722,858]){poly([[x-11,652],[x+11,652],[x+11,712],[x-11,712]],METAL);for(const y of [664,698])disc(x,y,5,SLOT,6,false)}
    poly([[372,478],[882,535],[876,558],[368,502]],FRAME);
    for(const x of [380,492,605,722,838]){const y=492+(x-380)*.125;disc(x,y,22,METAL,14);disc(x,y,7,SLOT,8)}
    poly([[420,500],[448,502],[448,575],[420,575]],METAL);
  }],
  a7:[[80,170,437,207],(poly,disc)=>{
    for(const [x,y] of [[108,180],[410,180]]){disc(x,y,13,METAL);disc(x,y,9,SLOT);disc(x,y,3,FRAME,8)}
    for(const a of [130,217,303]){
      for(let i=0;i<5;i++)disc(a+10+i*16,196,6,METAL,10);
      poly([[a,182],[a+83,182],[a+83,193],[a,193]],HULL2);
      for(let i=0;i<5;i++)disc(a+10+i*16,188,2,SLOT,6,false);
      for(const dx of [20,34,49,63]){for(let k=0;k<4;k++)poly([[a+dx-5,171+k*3],[a+dx+5,171+k*3],[a+dx+5,173+k*3],[a+dx-5,173+k*3]],k%2?FRAME:METAL,false)}
    }
  }],
  // Flanc du LK I : tôles verticales rivetées, trou d'évidage à l'avant ; pas de goulottes à boue
  lk1:[[0,170,508,252],(poly,disc)=>{
    for(let x=70;x<=440;x+=46)poly([[x,183],[x+3,183],[x+3,242],[x,242]],SLOT,false);
    disc(52,215,8,SLOT,10);disc(25,217,7,METAL,10);disc(490,207,9,METAL,10);
  },true],
  lk2:[[237,142,617,227],(poly,disc)=>{
    poly([[248,152],[600,180],[606,192],[590,204],[565,218],[352,219],[314,209],[255,174]],HULL);
    for(const p of [[[342,174],[352,168],[425,170],[432,176],[432,190],[342,192]],[[450,178],[458,172],[550,176],[552,192],[450,192]]]){
      poly(p,HULL2);const [x0,x1]=[p[0][0],p[3][0]];
      for(const x of [x0+22,x1-16])poly([[x,170],[x+6,171],[x+6,188],[x,188]],FRAME);
    }
    poly([[300,164],[318,170],[316,192],[300,184]],SLOT);
    disc(594,192,11,FRAME);disc(594,192,5,SLOT,10);disc(259,166,7,SLOT,10);
    for(let x=340;x<580;x+=26)disc(x,212,3,SLOT,6,false);
  }]
};
GEAR.md2=GEAR.mdL=GEAR.mdT=GEAR.md;GEAR.strv21=GEAR.strv29=GEAR.strv21c=GEAR.lk2;
// La maquette a des extrémités pleines : mêmes disques, sans rayons
GEAR.md0=[GEAR.md[0],(poly,disc,z,L)=>GEAR.md[1]((p,col,l)=>col===METAL||poly(p,col,l),(x,y,r,col,...a)=>disc(x,y,r,col===SLOT||col===METAL?HULL2:col,...a),z,L),...GEAR.md.slice(2)];GEAR.sch2=GEAR.sch;
// Le CA3 a un huitième galet (4 + 4 sur le plan et la coupe)
GEAR.sch3=GEAR.sch3t=[GEAR.sch[0],(...a)=>{const s=SCHX;SCHX=[338,394,450,506,572,626,682,738];GEAR.sch[1](...a);SCHX=s},...GEAR.sch.slice(2)];GEAR.sc220=GEAR.sc280=GEAR.scA;GEAR.c2bis=GEAR.c2L=GEAR.c2;GEAR.sc2=GEAR.sc1;
GEAR.sc25=[[0,0,100,40],(poly,disc)=>{for(let x=14;x<=86;x+=9)disc(x,31,1.1,METAL,8)},true];
// Flanc du FCM 1A : caisson des galets, six rouleaux porteurs sur leurs supports, trappe ronde
GEAR.fcm1a=GEAR.fcm1a75=[[196,366,1232,568],(poly,disc)=>{
  poly([[243,388],[330,430],[1180,465],[1180,487],[1100,522],[420,524],[300,505],[232,432]],FRAME);
  [385,516,648,778,910,1042].forEach((x,i)=>{const y=388+i*11;poly([[x-12,y],[x+12,y],[x+16,y+38],[x-16,y+38]],PLATE);disc(x,y,15,METAL);disc(x,y,6,SLOT,8)});
  disc(785,492,24,PLATE);disc(785,492,7,SLOT,8);
},true];GEAR.gcg=GEAR.gc1;GEAR.a7F=GEAR.a7M=GEAR.a7;
function planGear(f,add,id){
  const [[bx0,by0,bx1,by1],draw,plated]=GEAR[id]||GEAR.fiat;
  const xs=f.pts.map(p=>p[0]),ys=f.pts.map(p=>p[1]),z=f.pts[0][2];
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const at=([x,y])=>[x0+(x-bx0)/(bx1-bx0)*(x1-x0),y1-(y-by0)/(by1-by0)*(y1-y0),z];
  const poly=(p,col,line=true)=>add(f,p.map(at),col,line);
  const disc=(x,y,r,col,n=16,line=true)=>poly(circle(r,n,(u,v)=>[x+u,y+v]),col,line);
  const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2;
  add(f,f.pts.map(p=>[cx+(p[0]-cx)*(hx-20)/hx,cy+(p[1]-cy)*(hy-20)/hy,z]),plated?PLATE:SLOT);
  draw(poly,disc,z,id.endsWith('L')?'L':'');
}

// Volets, portes, grilles et trappes des modèles relevés sur plan
function planDetails(id,stamp){
  const CERNE=new Set(['ev4','lz1','lzm','wam','wam15','wl50','wl80','a5p','pgAC','pgAM','wh17','gar','garN']);
  const make=k=>{
    // PLATE est de la teinte de la caisse : sur les modèles CERNE, chaque panneau reçoit un trait sombre (joint mince : le trait seul)
    const rect=rectangle,at=(dir,a,b,shape,color)=>{
      if(color===PLATE&&CERNE.has(id)){
        if(Math.min(...[0,1].map(i=>2*Math.max(...shape.map(p=>Math.abs(p[i])))))<=12)color=SLOT;
        else k.mark(stamp,dir,a,b,shape.map(p=>p.map(v=>v+3*Math.sign(Math.round(v)))),SLOT);
      }
      k.mark(stamp,dir,a,b,shape,color)};
    const both=(x,y,shape,color)=>{at('z+',x,y,shape,color);at('z-',x,y,shape,color)};
    const door=(x,y,w,h)=>{both(x,y,rect(w,h),PLATE);both(x+w*.28,y,ngon(1.8,8),SLOT)};
    return{rect,at,both,door};
  };
  if(id.startsWith('fcm1a')){
    const {rect,at,both}=make(FCM());
    for(const z of [-47,47]){at('x-',z,350,rect(24,20),SLOT);at('x-',z,338,rect(26,4),PLATE)}   // volets de vision
    at('x+',0,358,rect(108,48),SLOT);for(let y=344;y<380;y+=12)at('x+',0,y,rect(100,3),PLATE);      // grille du radiateur
    for(const x of [357,410,575]){both(x,347,ngon(17,12),SLOT);both(x,347,ngon(13,12),PLATE);both(x,347,rect(16,4),SLOT)}   // volets ronds des flancs (photos)
  }
  if(id==='lk1'){
    const {rect,at,both}=make(LK1());
    for(let y=108;y<=182;y+=11)at('x-',0,y,rect(98,4),SLOT);      // persiennes du radiateur
    both(225,135,rect(36,24),PLATE);both(225,132,rect(30,5),SLOT);  // volet d'aération du capot
    for(const x of [350,412])both(x,135,rect(3,100),SLOT);          // porte
  }
  if(SPG[id]){
    const {rect,at}=make(SK(id));
    at('x-',0,440,rect(110,110),PLATE);for(const z of [-45,45])at('x-',z,440,rect(8,70),SLOT);
    at('x-',0,440,ngon(34,6),SLOT);
  }else if(id==='medB'){
    const {rect,at,both}=make(MB());
    for(const z of [-65,65])at('x-',z,222,ngon(28,12),PLATE);
    at('x-',0,292,rect(76,88),PLATE);at('x-',0,262,rect(34,8),SLOT);at('x-',0,168,rect(30,6),SLOT);
    both(548,232,ngon(29,12),PLATE);for(const x of [480,640])both(x,225,rect(24,7),SLOT);
    both(583,455,ngon(28,12),PLATE);both(583,530,ngon(20,10),PLATE);both(583,530,ngon(6,8),SLOT);both(566,430,rect(18,26),SLOT);
    at('x+',-60,232,rect(40,8),SLOT);
    at('y+',860,0,rect(180,170),PLATE);
  }else if(id==='medC'){
    const {rect,at,both}=make(MC());
    for(const z of [-64,64])at('x-',z,196,ngon(25,12),PLATE);
    at('x-',0,262,rect(84,82),SLOT);at('x-',0,262,rect(78,76),PLATE);at('x-',0,262,rect(30,7),SLOT);
    for(const z of [-24,24])at('x-',z,168,rect(24,6),SLOT);
    both(450,205,ngon(26,12),PLATE);for(const x of [330,540])both(x,200,rect(26,7),SLOT);
    for(const x of [668,768]){both(x,266,rect(88,52),PLATE);for(let y=250;y<=282;y+=10.5)both(x,y,rect(74,4),SLOT)}  // persiennes
    both(1000,285,rect(5,90),PLATE);both(1120,290,rect(16,10),SLOT);
    at('x+',-58,298,rect(90,82),SLOT);at('x+',-58,298,rect(84,76),PLATE);for(const y of [275,322])at('x+',-28,y,rect(22,6),SLOT);                   // porte arrière
    at('x+',106,292,ngon(20,10),PLATE);at('x+',106,292,ngon(8,8),SLOT);
    at('y+',370,50,rect(110,80),PLATE);at('y+',1000,-45,rect(150,76),PLATE);
  }else if(id==='jep'||id==='jepCh'){
    const {rect,at,both}=make(JEP()),shutter=(d,x,y)=>at(d,x,y,rect(14,40),SLOT);
    shutter('z+',815,170);shutter('z-',780,170);                                              // fentes entre les battants
    // porte à cinq côtés à droite (ru.wikipedia ; contour d'après zolochiv-1917), traits coupés au joint de tôle x = 570
    for(const [x,w] of [[525,90],[600,60]])at('z-',x,440,rect(w,6),SLOT);
    at('z-',562,170,rect(14,6),SLOT);at('z-',600,170,rect(60,6),SLOT);
    for(const y of [279,387])at('z-',480,y,rect(6,108),SLOT);at('z-',630,305,rect(6,270),SLOT);at('z-',500,330,rect(8,28),SLOT);
    for(const y of [230,390])at('z-',642,y,rect(14,30),SLOT);                                // charnières (la porte s'ouvre contre la marche)
    for(const x of [690,912])both(x,260,rect(4,370),PLATE);both(1190,430,rect(540,5),PLATE);
    for(let x=940;x<=1440;x+=62)both(x,436,ngon(5,6),SLOT);for(let y=110;y<=430;y+=58){both(704,y,ngon(5,6),SLOT);both(898,y,ngon(5,6),SLOT)}   // rivets
    at('x+',0,170,rect(70,70),PLATE);at('x+',0,170,rect(44,14),SLOT);                       // embrasure arrière
    for(const z of [20,62])at('y+',538,z,rect(52,18),SLOT);                                  // fentes du conducteur
  }else if(id==='gar'||id==='garN'){
    const {rect,at,both}=make(GAR()),port=(x,y)=>{both(x,y,ngon(16,10),PLATE);both(x,y+2,rect(8,14),SLOT)};
    both(330,298,rect(158,286),PLATE);both(322,293,rect(32,24),SLOT);both(434,318,rect(10,155),SLOT);
    for(const y of [218,382])both(252,y,rect(16,34),SLOT);
    port(363,192);port(870,245);port(1080,90);
    for(const [x,y,h] of [[600,232,215],[800,270,150],[1033,165,255],[1078,362,132]])both(x,y,rect(5,h),PLATE);
    both(655,342,rect(310,5),PLATE);both(870,205,rect(140,5),PLATE);
    for(const x of [558,642])both(x,375,rect(30,60),PLATE);
    both(600,505,rect(40,8),SLOT);
    at('x-',0,360,rect(230,150),PLATE);for(let y=310;y<=410;y+=25)at('x-',0,y,rect(190,6),SLOT);
    for(const z of [-110,110])at('x-',z,170,rect(90,12),HOLE);
  }else if(id.startsWith('c2')){
    const {rect,at,both}=make(C2());
    for(const [x,w] of [[582,70],[900,92]]){both(x,222,rect(w,46),PLATE);both(x,222,rect(10,6),SLOT)}
    both(715,236,rect(150,5),PLATE);
    if(id!=='c2bis'){both(420,190,rect(18,22),PLATE);both(420,190,rect(5,12),SLOT)}
    both(1048,235,rect(12,18),SLOT);
    for(const z of [-56,56])at('x-',z,365,rect(28,80),PLATE);
    at('x-',0,425,ngon(14,10),SLOT);
    for(const z of [-55,55])at('x+',z,268,rect(52,34),PLATE);
    if(id==='c2'){at('x+',0,354,rect(130,104),PLATE);at('x+',0,330,rect(10,16),SLOT)}
    else for(const z of [-55,55])at('x+',z,356,rect(52,60),PLATE);
    if(id==='c2bis'){at('x-',-80,285,ngon(14,10),SLOT);at('x-',76,285,rect(24,16),PLATE)}
    if(id==='c2L'){
      for(const x of [596,728])for(let d=-36;d<=36;d+=9)at('y+',x,d-4,rect(122,4),SLOT);
      for(const x of [580,650,720])for(const z of [-76,76])at('y+',x,z,rect(3,56),PLATE);
    }
    if(id!=='c2L')for(const x of [618,745])for(const z of [-46,46])for(const d of [-30,-15,0,15,30]){
      const l=2*Math.sqrt(44*44-d*d);at('y+',x+d,z,rect(2,l),FRAME);at('y+',x,z+d,rect(l,2),FRAME)}
    }else if(id==='ford3'){
    const {rect,at}=make(FORD());
    at('x-',-65,166,rect(126,96),PLATE);at('x-',-65,140,rect(40,7),HOLE);   // volet du pilote
    for(const z of [-100,-40,20,80])at('x-',z,208,ngon(4,6),SLOT);
    for(const z of [-100,0,100])at('x-',z,262,ngon(7,8),SLOT);
    at('x-',0,292,rect(250,4),PLATE);
    at('y+',305,0,rect(3,264),PLATE);at('y+',262,0,rect(74,3),PLATE);at('y+',550,0,rect(244,3),SLOT);
    at('y+',425,0,rect(18,22),SLOT);at('y+',345,65,rect(70,105),PLATE);
  }else if(id==='mk9'){
    const {rect,at,both}=make(M9());
    for(const x of [440,835,935,1190])both(x,245,ngon(11,8),SLOT);
    for(const x of [300,540,1250])both(x,300,rect(26,12),HOLE);
    for(const z of [-40,40])at('x-',z,122,rect(44,9),HOLE);
    for(const x of [560,780,920])at('y+',x,0,rect(130,5),PLATE);
    at('y+',1130,0,rect(110,100),PLATE);at('y+',1160,0,rect(12,36),SLOT);
    at('x+',20,390,rect(100,90),PLATE);at('x+',-10,390,rect(8,30),SLOT);
    at('x-',45,330,rect(60,50),PLATE);
  }else if(id==='au2'||id==='au3'){
    const {rect,at,both,door}=make(AU());
    both(376,250,rect(108,180),PLATE);if(id==='au2')both(376,190,rect(96,58),SLOT);else both(376,186,rect(60,12),HOLE);
    both(420,274,ngon(6,8),SLOT);both(738,170,ngon(9,10),PLATE);both(738,170,ngon(3,8),SLOT);
    if(id==='au2'){at('x+',0,160,rect(76,48),SLOT);at('x+',0,160,rect(70,42),PLATE);at('x+',0,151,rect(46,8),HOLE);for(const z of [-55,55])at('x+',z,265,ngon(9,8),SLOT)}
    at('x-',0,265,rect(112,112),PLATE);at('x-',0,128,rect(220,8),HOLE);
    at('y+',470,0,rect(66,62),PLATE);
  }else if(id==='auPut'||id==='auKeg'){
    const {rect,at,both}=make(PUT());
    for(const x of [1060,1170,1245,1390])both(x,590,rect(3,148),PLATE);
    at('z+',1102,590,rect(60,130),PLATE);at('z+',1122,590,rect(14,5),SLOT);
    at('z-',1322,590,rect(60,130),PLATE);at('z-',1302,590,rect(14,5),SLOT);   // porte en plus à droite
    both(1062,535,ngon(8,10),PLATE);both(1062,535,ngon(3,8),SLOT);
    for(const x of [890,935])both(x,630,rect(22,5),SLOT);
    at('x-',0,630,rect(80,56),PLATE);for(const z of [-42,42])at('x-',z,550,rect(58,14),HOLE);
  }else if(id==='lanch'){
    const {rect,at,both}=make(LAN());
    both(503,156,rect(20,20),HOLE);both(566,180,rect(24,26),PLATE);
    at('x-',0,76,rect(40,60),HOLE);at('x+',0,70,rect(92,66),PLATE);
    for(const z of [-70,70])at('x-',z,146,rect(42,9),HOLE);
    for(const z of [-35,35]){at('x+',z,215,rect(70,140),PLATE);at('x+',z*.8,185,rect(18,28),HOLE)}
  }else if(id==='min14'||id==='min37'){
    const {rect,at,both}=make(MIN());
    both(898,158,rect(48,18),HOLE);
    at('z+',1014,220,rect(4,200),PLATE);at('z-',1000,220,rect(4,200),PLATE);
    for(const z of [-38,38])at('x-',z,300,rect(70,80),PLATE);   // volets du radiateur
    at('x-',-50,300,ngon(28,12),SLOT);at('x-',-50,300,ngon(21,12),METAL);   // phare de calandre
    at('x+',0,170,rect(40,18),HOLE);
  }else if(id==='obs'){
    const {rect,at,both}=make(OBS());
    for(const z of [-80,80]){at('y+',232,z,rect(112,150),PLATE);at('y+',232,z,rect(40,10),SLOT)}  // trappes d'accès
    both(520,550,rect(6,266),PLATE);for(const x of [745,1140])both(x,545,rect(6,280),PLATE); // joints des flancs
    for(let i=0;i<10;i++){const a=i*Math.PI/5;both(948+92*Math.cos(a),537+92*Math.sin(a),ngon(7,6),SLOT)}
    both(385,605,rect(160,22),HOLE);both(1320,605,rect(160,22),HOLE);                     // bouches des goulottes
    for(const z of [-108,108])at('x-',z,410,rect(26,9),SLOT);                             // fentes des capots du pilote
    for(const d of ['z+','z-'])at(d,562,300,rect(34,12),SLOT);
    at('x-',0,357,rect(52,40),HOLE);at('x+',0,324,rect(52,40),HOLE);                      // ouvertures des mitrailleuses
    at('y+',720,60,ngon(44,12),PLATE);                                                    // trappe de tourelle
    both(815,668,rect(1190,5),PLATE);                                                    // longeron
    both(235,570,rect(26,30),PLATE);both(1500,570,rect(26,30),PLATE);                     // tendeurs
    both(830,60,rect(18,16),HOLE);
  }else if(id==='lz1'){
    const {rect,at,both}=make(LZ1()),visor=(x,y,w)=>{both(x,y,rect(w,34),PLATE);both(x,y+3,rect(w*.6,8),SLOT)};
    both(920,532,rect(188,350),PLATE);visor(920,377,96);visor(1245,368,94);visor(1517,362,50);visor(1712,370,96);
    both(1247,422,rect(38,24),SLOT);
    for(let y=360;y<=730;y+=34)both(1080,y,ngon(7,6),SLOT);
    for(let y=360;y<=540;y+=34)both(1420,y,ngon(7,6),SLOT);
    for(const y of [606,651,696])both(515,y,rect(150,26),PLATE);                          // volets du capot
    for(const z of [-52,52])for(let y=575;y<=720;y+=29)at('x-',z,y,rect(78,12),SLOT);     // volets du radiateur
    at('x-',0,650,rect(6,170),SLOT);
    for(const z of [-75,75])at('x-',z,372,rect(54,16),SLOT);                              // volets du pilote
    at('x+',0,392,rect(134,58),PLATE);at('x+',0,395,rect(80,9),SLOT);at('x+',0,472,rect(52,30),SLOT);
    for(const z of [-140,140])at('x-',z,236,rect(36,48),HOLE);at('x-',0,114,rect(36,48),HOLE);
  }else if(id==='wam'||id==='wam15'||id==='wl50'){
    const {rect,at,both}=make(WH());
    for(const x of [930,1575]){both(x,335,ngon(38,12),PLATE);both(x,345,rect(38,7),SLOT)}
    both(1254,500,rect(248,410),PLATE);both(1160,490,rect(12,50),SLOT);both(1254,625,rect(248,8),PLATE);
    for(const x of [982,822,662])at('z-',x,555,rect(5,300),PLATE);
    both(518,505,rect(5,190),PLATE);both(347,450,rect(5,70),PLATE);                       // au-dessus des garde-boue
    both(1253,235,ngon(30,12),PLATE);both(1253,130,rect(80,56),PLATE);                    // hublots de tourelle
    at('x-',0,545,rect(180,200),PLATE);for(const y of [520,580,640])at('x-',0,y,rect(170,8),SLOT);
    for(const z of [-72,72])at('x-',z,322,rect(125,34),PLATE);                            // volets des conducteurs
    at('x+',0,350,rect(190,40),PLATE);at('x+',0,352,rect(120,10),SLOT);
    at('x-',0,232,rect(34,80),HOLE);at('x+',0,232,rect(30,66),HOLE);
  }else if(id==='wl80'){
    const {rect,at,both}=make(L80());
    both(815,310,rect(115,205),PLATE);both(800,310,rect(24,7),SLOT);
    for(const x of [695,950]){both(x,248,rect(38,38),PLATE);both(x,248,rect(24,8),SLOT)}
    for(let y=335;y<=420;y+=17)at('x-',0,y,rect(110,7),SLOT);                             // volets du radiateur
    for(const z of [-60,60])at('x-',z,228,rect(78,18),SLOT);                              // volets du pilote
    at('y+',365,0,rect(95,80),PLATE);at('x+',0,320,rect(70,24),PLATE);
  }else if(id==='wh17'){
    const {rect,at,both}=make(WUS());
    for(const [x,y0,y1] of [[722,230,470],[895,100,470],[1075,100,470],[1235,100,470]])for(let y=y0;y<=y1;y+=24)both(x,y,ngon(5,6),SLOT);
    both(857,180,rect(40,30),SLOT);both(1125,158,rect(46,32),SLOT);both(1348,285,rect(55,40),PLATE);
    for(const x of [500,575,650])both(x,268,rect(46,16),PLATE);
    at('y+',575,0,rect(220,6),SLOT);
    for(const z of [-42,42]){at('x+',z,380,rect(76,184),PLATE);at('x+',z/4,370,rect(8,34),SLOT)}   // portes arrière, seul accèsat('x+',0,220,rect(70,40),PLATE);at('x+',0,222,rect(40,9),SLOT);
    for(const z of [-70,70])at('x-',z,150,rect(60,16),SLOT);
  }else if(id==='gc1'||id==='gcg'){
    const {rect,at,both}=make(GC());
    for(const x of [1010,1295,1680])for(let y=90;y<=320;y+=26)both(x,y,ngon(6,6),SLOT);
    for(const x of [1120,1440]){both(x,160,rect(110,34),PLATE);both(x,162,rect(66,8),SLOT)}
    both(1590,205,rect(120,200),PLATE);both(1560,200,rect(10,30),SLOT);
    for(const z of [-110,110]){at('x+',z,205,rect(110,220),PLATE);at('x+',z,150,rect(60,10),SLOT)}
    for(const z of [-160,160])at('x-',z,150,rect(90,20),SLOT);
    if(id==='gc1'){both(575,62,rect(70,24),PLATE);both(575,64,rect(48,7),SLOT);for(const z of [-200,200])at('x-',z,70,rect(60,14),SLOT)}
    at('y+',1180,-150,rect(150,80),PLATE);at('y+',1180,150,rect(150,80),PLATE);
  }else if(id==='lzm'){
    const {rect,at,both}=make(LZ()),visor=x=>{both(x,236,rect(78,30),PLATE);both(x,239,rect(48,8),SLOT)};
    visor(712);visor(1082);visor(1378);
    both(944,358,rect(148,290),PLATE);both(1000,305,rect(10,24),SLOT);                    // portes
    at('z+',700,430,rect(5,220),PLATE);both(1300,370,rect(5,290),PLATE);
    for(let y=412;y<=500;y+=22)both(412,y,rect(150,9),SLOT);                             // volets du capot
    for(const z of [-46,46])for(let y=398;y<=500;y+=24)at('x-',z,y,rect(72,10),SLOT);    // volets du radiateur
    at('x-',0,362,ngon(34,14),PLATE);at('x-',0,455,rect(6,150),SLOT);
    for(const z of [-72,72])at('x-',z,240,rect(52,18),SLOT);                             // volets du pilote
    at('x+',0,258,rect(108,74),PLATE);at('x+',0,360,rect(10,10),SLOT);
    for(const z of [-118,118])at('x-',z,106,rect(40,74),HOLE);                           // embrasures de tourelle
    at('y+',1022,0,ngon(52,14),PLATE);
  }else if(id==='ev4'){
    const {rect,at,both}=make(EV4());
    const port=(dir,a,b,w,h)=>{at(dir,a,b,rect(w,h),PLATE);at(dir,a,b+3,rect(w*.55,7),SLOT)};
    for(const d of ['z+','z-']){
      port(d,632,300,90,52);port(d,1150,300,88,52);port(d,817,302,98,66);
      at(d,1142,426,rect(100,98),PLATE);at(d,1180,426,rect(8,50),SLOT);                 // portillon sur la jupe
      for(const x of [545,725,1055,1240])at(d,x,432,rect(4,390),PLATE);
      at(d,632,516,rect(176,4),PLATE);at(d,806,516,rect(150,4),PLATE);at(d,975,516,rect(140,4),PLATE);
      at(d,352,458,rect(150,100),PLATE);at(d,352,458,rect(118,64),HULL);                 // trappes du capot
      at(d,248,430,rect(4,160),PLATE);
    }
    port('z+',968,302,98,66);at('z-',987,305,rect(58,50),HOLE);                          // trappe droite ouverte
    for(const x of [922,1047])at('z-',x,305,rect(42,60),PLATE);
    for(const z of [-58,58]){port('x-',z,288,96,62);port('x+',z,298,92,62)}             // volets de conduite
    for(let y=380;y<=520;y+=20)at('x-',0,y,rect(150,7),SLOT);                            // volets de calandre
    for(let y=556;y<=660;y+=34)at('x-',0,y,rect(180,4),PLATE);
    for(const d of ['x-','x+'])port(d,0,135,56,46);port('z+',888,135,64,50);port('z-',888,135,64,50);
  }else if(id==='a5p'){
    const {rect,at,both}=make(A5P()),WHITE=[236,236,228];
    // Croix pattée sur carré blanc
    const arm=(dx,dy)=>[[dy*5,dx*5],[-dy*5,-dx*5],[dx*40-dy*17,dy*40-dx*17],[dx*40+dy*17,dy*40+dx*17]];
    const cross=(dir,a,b)=>{at(dir,a,b,rect(94,92),WHITE);for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])at(dir,a,b,arm(x,y),HOLE)};
    cross('z+',966,266);cross('z-',966,266);cross('x-',0,345);
    at('z+',590,288,rect(110,224),PLATE);at('z-',850,288,rect(110,224),PLATE);          // portes
    at('z+',628,300,rect(6,22),SLOT);at('z-',888,300,rect(6,22),SLOT);
    both(720,288,rect(5,280),PLATE);
    both(234,333,rect(142,56),PLATE);both(1245,333,rect(60,56),PLATE);                  // volets des capots
    at('x-',-83,213,rect(48,22),HOLE);at('x+',-83,213,rect(48,22),HOLE);                // fentes de conduite
    at('x-',0,89,rect(80,20),HOLE);                                                     // embrasure de la tourelle
    at('x+',0,368,rect(130,74),PLATE);
  }else if(id==='pgAC'||id==='pgAM'){
    const {rect,at,both}=make(PG()),stud=(x,y)=>both(x,y,ngon(17,4),SLOT);
    at('x-',0,170,rect(66,110),PLATE);at('x-',0,185,rect(22,70),HOLE);        // embrasure : fente de pointage du canon
    both(1015,584,rect(6,478),PLATE);both(1356,545,rect(6,540),PLATE);
    for(const y of [350,385,420])for(const x of [1500,1915])both(x,y,ngon(8,6),SLOT);
    for(const y of [383,730]){stud(1030,y);stud(1348,y)}
    both(1770,445,rect(5,355),PLATE);both(600,690,rect(10,56),SLOT);
    for(let y=600;y<=815;y+=40)at('x-',0,y,rect(352,7),SLOT);                 // volets du radiateur
    for(const y of [322,405])at('x-',0,y,rect(340,5),PLATE);
    at('x+',0,420,rect(232,50),PLATE);for(const z of [-80,80])at('x+',z,420,ngon(12,4),SLOT);
    at('x+',0,745,rect(380,6),PLATE);
    at('y+',1668,150,ngon(40,12),PLATE);
    for(let x=1790;x<=2080;x+=36)at('y+',x,0,rect(7,300),SLOT);               // caillebotis du plancher
    for(let z=-135;z<=135;z+=45)at('y+',1935,z,rect(300,5),SLOT);
  }else if(id==='rr21i'){
    const {rect,at,both}=make(RRI()),visor=(x,y)=>{both(x,y,rect(62,58),PLATE);both(x,y,ngon(14,3),SLOT)};
    both(1192,640,rect(206,430),PLATE);both(1196,640,rect(196,420),HULL);both(1268,690,ngon(9,8),SLOT);
    for(const y of [525,790])both(1092,y,rect(30,112),SLOT);
    visor(1198,520);visor(1390,478);visor(1762,486);
    for(const x of [1300,1622])both(x,636,rect(5,445),PLATE);
    for(const x of [668,712,756])both(x,718,rect(12,100),SLOT);
    for(const x of [360,640])both(x,668,rect(14,40),SLOT);
    for(const x of [345,478,610,735])for(const z of [-44,44])at('y+',x,z,ngon(15,4),SLOT);
    // Radiateur : deux volets à fentes ; fentes de conduite sous la tourelle
    for(const z of [-66,66]){at('x-',z,736,rect(92,132),PLATE);for(const y of [712,760])at('x-',z,y,rect(44,13),SLOT)}
    at('x-',0,750,rect(5,224),SLOT);
    for(const z of [-100,100])at('x-',z,462,rect(110,14),HOLE);
    // Visières de la tourelle et du dôme ; volet et coffre arrière
    visor(1400,262);for(const d of ['x-','x+']){at(d,0,262,rect(58,56),PLATE);at(d,0,262,ngon(14,3),SLOT)}
    at('x+',-82,540,rect(112,70),PLATE);at('x+',-82,540,rect(70,12),SLOT);at('x+',90,540,rect(58,56),PLATE);at('x+',90,540,ngon(14,3),SLOT);
    at('x+',0,615,rect(6,150),SLOT);
    at('x+',0,925,rect(300,112),PLATE);at('x+',0,896,ngon(9,8),SLOT);
  }else if(id.startsWith('rr')){
    const {rect,at,both}=make(RR());
    at('x-',0,100,rect(46,64),HOLE);                                    // embrasure de la Vickers
    at('x+',0,95,rect(110,78),PLATE);at('x+',30,95,rect(10,30),SLOT);   // porte arrière de tourelle
    for(const z of [-45,45])at('x-',z,350,rect(52,90),PLATE);           // volets du radiateur
    at('x-',-50,196,rect(70,10),HOLE);at('x-',60,208,rect(70,10),HOLE); // fentes de visée, décalées
    for(const x of [262,490])both(x,290,rect(12,34),SLOT);              // loquets du capot
    for(const x of [235,355])both(x+850,250,rect(4,60),PLATE);
    for(const z of [-62,62])at('x+',z,320,rect(104,190),PLATE);         // portes arrière
  }else if(id==='sc1'||id==='sc2'){
    const {rect,at,both}=make(SC()),m2=id==='sc2',joints=m2?[95,113,140,180,220,260]:[94,135,175,217,259],px=m2?139:131;
    for(const x of joints)both(x,m2?168:167,rect(.8,m2?27:31),SLOT);
    both(px,169,rect(10,10),PLATE);both(px,169,rect(3,6),HOLE);          // regard de flanc
    // kiosques du M1 : même teinte que le toit, donc cernés pour se lire de dessus
    if(!m2)for(const [x,z,rx,rz] of [[80,35,14,12],[80,-31,14,12],[76,0,10,9],[280,35,14,12]]){const o=d=>circle(1,14,(u,v)=>[u*(rx-d),v*(rz-d)]);at('y+',x,z,o(.5),SLOT);at('y+',x,z,o(2),PLATE)}
    if(!m2){at('z-',97,171,rect(23,31),SLOT);at('z-',97,171,rect(21,29),PLATE);at('z-',105,171,rect(2,8),SLOT)} // porte, à droite seulement
    at('x-',14,167,rect(10,10),PLATE);                                    // volet de pilotage
    at('x+',-16,192,rect(24,20),PLATE);                                   // porte arrière
    const hatches=m2?[[141,23],[141,-23],[184,23],[184,-23],[285,32],[285,-32],[90,11],[90,-29]]
                    :[[113,25],[113,-25],[147,25],[147,-25],[180,25],[180,-25],[281,-27],[283,0]];
    for(const [x,z] of hatches){at('y+',x,z,rect(19,19),SLOT);at('y+',x,z,rect(17,17),PLATE);at('y+',x+5,z,rect(2,6),SLOT)}
  }else if(id==='a7'||id==='a7F'||id==='a7M'){
    const {rect,at,both,door}=make(AV());
    // panneau cerné d'un trait, avec ses deux charnières
    const flap=(dir,x,y,w,h)=>{at(dir,x,y,rect(w,h),SLOT);at(dir,x,y,rect(w-3,h-3),PLATE);for(const d of [-1,1])at(dir,x+d*w*.3,y-h/2,rect(5,6),SLOT)};
    flap('z+',118,108,31,54);flap('z-',420,108,31,54);                  // portes : avant gauche, arrière droite
    for(const d of ['z+','z-']){const y=id==='a7F'?148:154;for(const x of [114,411])flap(d,x,y,68,28);for(const x of [200,315])flap(d,x,y+1,31,24)}   // 200 : ne pas chevaucher la jointure de tôle à 217 ; A7V femelle : au-dessus de la jupe
    for(const x of [168,343]){both(x,82,rect(20,12),PLATE);both(x,82,rect(11,3),SLOT)}
    for(const x of [148,224,297,371])both(x,106,rect(3,86),PLATE);
    for(const d of ['z+','z-'])flap(d,259,60,46,14);               // double trappe haute
    // Grilles d'aération du toit
    for(const [a,b] of [[86,196],[336,442]])for(let x=a+10;x<b;x+=20)for(let z=-33;z<=33;z+=11)at('y+',x,z,rect(15,5),SLOT);
    for(let z=-24;z<=24;z+=8)at('x-',z,55,rect(3,12),SLOT);
  }else if(id==='f21'||id==='f30'||id==='f30m'){
    const {rect,at,both}=make(FI());
    for(const x of [445,525,662])both(x,413,rect(8,58),PLATE);
    both(590,300,rect(66,92),PLATE);for(const y of [275,330])both(560,y,rect(14,20),SLOT);   // porte de tourelle
    both(440,292,rect(10,34),HOLE);
    at('x+',0,310,rect(110,110),PLATE);at('x+',0,285,rect(30,10),HOLE);
    at('x+',0,562,rect(146,168),PLATE);
    at('x-',0,412,rect(130,56),PLATE);for(const z of [-35,35])at('x-',z,402,rect(30,9),HOLE); // volet du pilote
    at('y+',805,0,ngon(17,14),PLATE);at('y+',865,0,rect(32,190),SLOT);
    for(let z=-84;z<=84;z+=21)at('y+',865,z,rect(40,6),PLATE);
    for(const z of [-62,62]){at('y+',760,z,ngon(12,10),SLOT);at('y+',900,z,ngon(12,10),SLOT)}
  }else if(id==='su18'||id==='t18'||id==='t1829'||id==='t1830'||id==='t1845'||id==='t18m'){
    const {rect,at,both}=make(planKit(12,1470,722));
    const star=r=>Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.4:r;return[d*Math.cos(a),d*Math.sin(a)]});
    const cerne=(d,a,b,w,h)=>{at(d,a,b,rect(w+8,h+8),SLOT);at(d,a,b,rect(w,h),PLATE)};
    if(id!=='su18')for(const z of [-42,42]){cerne('y+',318,z,100,66);at('y+',300,z,rect(8,30),SLOT)}  // volets du pilote
    at('x-',0,420,rect(70,12),HOLE);                                                        // visière
    for(const z of [-232,232]){at('y+',760,z,ngon(30,12),SLOT);at('y+',760,z,ngon(24,12),PLATE)}
    cerne('x+',0,480,150,100);for(const z of [-55,55])for(const y of [446,514])at('x+',z,y,ngon(5,8),SLOT);
    if(id==='su18'){both(655,170,star(52),[200,52,40]);
      for(const z of [-40,40]){cerne('x+',z,130,68,196);at('x+',z>0?14:-14,130,rect(8,50),SLOT)}}  // portes arrière
  }else if(id==='mk8'){
    const {rect,at,both}=make(M8());
    for(const [x,y] of [[40,86],[49,93],[57,100],[67,108],[78,112]])both(x,y,ngon(3,8),SLOT);
    both(126,22,ngon(4,8),SLOT);
    both(148,72,rect(24,46),PLATE);both(150,63,ngon(9,14),PLATE);both(190,77,rect(7,7),PLATE);
    for(const z of [-13,13])at('x-',z,22,rect(14,8),HOLE);
    for(let z=-24;z<=24;z+=8)at('y+',204,z,rect(60,3),SLOT);
    for(let x=256;x<290;x+=9)at('y+',x,0,rect(4,48),SLOT);
  }else if(id==='mk4'||id==='mkD'){
    const {rect,at,both}=make(M4());
    for(const x of [105,127,250])both(x,58,rect(2.5,52),PLATE);
    both(208,42,rect(2.5,20),PLATE);   // écourté : plus bas, il pend sous le sponson femelle
    both(160,38,rect(25,22),PLATE);hub(both,195,41,4);
    for(const [x,y,r] of [[103,48,4],[232,55,5],[242,62,5],[312,70,4],[330,78,5],[56,45,4]])hub(both,x,y,r);
    for(const z of [-12,12])at('x-',z,22,rect(13,6),HOLE);
    // Bandes d'identification à l'avant des chenilles
    both(70,43,rect(9,17),[236,236,228]);both(62,43,rect(7,14),[196,62,52]);
  }else if(id==='kw'){
    const {rect,at,both,door}=make(KW()),F=x=>436-x;
    both(F(240),54,rect(30,40),PLATE);both(F(357),55,rect(22,40),PLATE);
    for(const x of [75,175,230,300,370])both(F(x),52,rect(3,66),PLATE);
    for(const x of [88,320,400])both(F(x),52,ngon(3,8),SLOT);
    for(const [x,r] of [[240,10],[298,11],[343,13]])at('y+',F(x),0,ngon(r,16),PLATE);
    for(const x of [145,175])for(const z of [-38,38])at('y+',F(x),z,rect(7,22),SLOT);
    for(const z of [-18,0,18])at('x-',z,30,rect(9,4),HOLE);
  }else if(id==='lk2'||id==='strv21'||id==='strv29'||id==='strv21c'){
    const {rect,at,both,door}=make(LK()),sw=id!=='lk2';
    both(490,117,rect(48,68),SLOT);door(490,117,44,64);at('x+',0,128,rect(50,62),SLOT);at('x+',0,128,rect(46,58),PLATE);at('x+',0,112,rect(22,12),SLOT);both(535,100,rect(16,14),PLATE);both(535,100,rect(9,3),SLOT);if(!sw)both(414,146,rect(52,10),SLOT);
    if(!sw)for(let x=250;x<285;x+=7)at('y+',x,0,rect(3,56),SLOT);
    at('y+',350,0,rect(120,44),PLATE);
    both(525,60,rect(14,5),HOLE);
    for(const z of sw?[-30,0]:[-30,0,30])at('x-',z,96,rect(15,5),HOLE);
    if(!sw)for(let y=117;y<=134;y+=4.2)at('x-',0,y,rect(70,2.4),SLOT); // calandre (nez plein sur les Strv)
  }else return false;
  return true;
}

// ---- A7V et dérivés (7,34 m de long, 3,06 m de large, 3,30 m de haut) ----
function buildA7(m){
  if(m==='a7U')return buildA7U();
  if(m==='a7'||m==='a7F')return planA7(m==='a7F');
  // Coordonnées en cm (x depuis l'avant, y depuis le sol), 2 unités par cm
  const D=(x,y,z)=>P(x*2,580-y*2,z*2);
  const prof=(p,z0,z1,col,o)=>solid(p.map(([x,y])=>D(x,y,z0)),p.map(([x,y])=>D(x,y,z1)),col,o);
  const slab=(a,ya,b,yb,col)=>solid(a.map(([x,z])=>D(x,ya,z)),b.map(([x,z])=>D(x,yb,z)),col);
  const rect=(x0,x1,w)=>[[x0,-w],[x1,-w],[x1,w],[x0,w]];
  const oct=(a,b,c,d,w0,w1,w2)=>[[a,-w0],[b,-w1],[c,-w1],[d,-w2],[d,w2],[c,w1],[b,w1],[a,w0]];
  const mgAt=(x,y,z,axis,len)=>gun(2*x,580-2*y,2*z,axis,len);
  // Châssis chenillé, commun aux deux types de caisse
  const track=hull2d([...circle(42,18,(u,v)=>[165+u,42+v]),...circle(42,18,(u,v)=>[545+u,42+v]),[230,0],[480,0]]);
  for(const s of [-1,1]){part(0,0,s*240);prof(track,s*72,s*122,BELT,{cap:FRAME})}
  part(0,0,0);prof([[160,40],[560,40],[560,86],[160,86]],-72,72,HULL2);
  if(m==='a7L'){
    for(const s of [-1,1]){
      part(0,0,s*380);
      for(const x of [165,545]){
        const disc=(r,z,col)=>solid(circle(r,16,(u,v)=>D(x+u,42+v,s*122)),circle(r,16,(u,v)=>D(x+u,42+v,s*z)),col);
        disc(36,125,FRAME);disc(29,127,SLOT);disc(8,130,FRAME);
        for(let n=0;n<8;n++){const a=n*Math.PI/4,c=Math.cos(a),q=Math.sin(a);prof([[x-q*3,42+c*3],[x+c*31-q*2,42+q*31+c*2],[x+c*31+q*2,42+q*31-c*2],[x+q*3,42-c*3]],s*126,s*129,FRAME)}
      }
      for(let x=232;x<490;x+=50)prof([[x+8,58],[x+12,58],[x+12,92],[x+8,92]],s*118,s*127,METAL);
      for(let x=232;x<490;x+=50)for(let n=0;n<4;n++)prof([[x,58+n*7],[x+20,58+n*7],[x+20,62+n*7],[x,62+n*7]],s*118,s*127,METAL);
    }
    part(0,190,0);prof([[40,86],[690,86],[690,104],[40,104]],-140,140,WOOD);
    // D'après une photo de mai 1918 : ridelles continues, capot et silencieux à l'air libre
    for(const s of [-1,1]){part(0,300,s*190);prof([[45,104],[685,104],[685,200],[45,200]],s*130,s*140,HULL)}
    part(-260,330,0);prof([[40,104],[52,104],[52,200],[40,200]],-130,130,HULL);
    part(260,330,0);prof([[678,104],[690,104],[690,200],[678,200]],-130,130,HULL);
    part(0,430,0);prof([[285,104],[445,104],[445,198],[285,198]],-75,75,HULL2);           // capot moteur
    part(0,640,0);const D2=(x,y,z)=>[x*2,580-y*2,z*2];
    rod(P(...D2(290,221,0)),P(...D2(420,221,0)),48,GUN);                                   // silencieux
    return faces.splice(0);
  }
  const mid=oct(0,120,600,734,62,153,70);
  part(0,200,0);
  slab(oct(75,140,590,680,55,150,62),62,mid,170,HULL2);
  slab(mid,170,oct(92,160,575,655,48,134,56),260,HULL);
  part(0,420,0);slab(rect(280,452,86),260,rect(284,448,82),312,HULL);
  slab(rect(284,448,82),312,rect(305,428,60),330,HULL2);
  for(const s of [-1,1]){
    part(0,200,s*300);mgAt(255,188,s*149,2,s*70);mgAt(470,188,s*149,2,s*70);
    part(330,200,s*80);mgAt(712,188,s*36,0,80);
  }
  if(m==='a7F'){
    for(const s of [-1,1]){part(-320,200,s*80);mgAt(30,192,s*28,0,-90)}
  }else{
    part(-320,200,0);
    cannon(44,580-2*192,0,180);
  }
  return faces.splice(0);
}
// A7V-U : chenilles enveloppantes à la britannique et canons en sponsons
function buildA7U(){
  const shape=[[40,190],[70,135],[150,105],[330,85],[850,92],[1180,175],[1420,330],[1450,400],[1420,470],[1320,500],[420,505],[260,450],[90,320]];
  for(const s of [-1,1]){
    part(0,0,s*220);side(shape,s*140,s*255,BELT,{cap:FRAME});
    part(0,0,s*400);
    const plan=[[640,255],[1010,255],[1010,300],[940,365],[720,365],[640,305]];
    solid(plan.map(([x,z])=>P(x,150,s*z)),plan.map(([x,z])=>P(x,395,s*z)),HULL);
    part(-260,0,s*430);cannon(665,262,s*315,165);
    part(0,0,s*580);gun(920,230,s*364,2,s*75);
  }
  part(0,0,0);side([[160,140],[340,92],[850,98],[1170,185],[1300,300],[1300,440],[430,470],[170,300]],-140,140,HULL2);
  part(0,120,0);
  for(const [x0,x1,y0,y1] of [[668,748,90,94],[760,840,94,98],[880,1100,104,166]]){
    const q=(a,ya,b,yb,w,col,lift)=>solid([[a,ya,-w],[b,yb,-w],[b,yb,w],[a,ya,w]].map(p=>P(...p)),[[a,ya,-w],[b,yb,-w],[b,yb,w],[a,ya,w]].map(([x,y,z])=>P(x,y-lift,z)),col);
    q(x0,y0,x1,y1,105,HULL2,5);
    for(let i=1;i<6;i++){const t=i/6,u=t+.04;q(x0+(x1-x0)*t,y0+(y1-y0)*t,x0+(x1-x0)*u,y0+(y1-y0)*u,95,BELT,7)}
  }
  for(const s of [-1,1]){part(0,0,s*520);for(const [x,y] of [[120,285],[150,335],[190,375],[240,415],[305,440],[375,455]])solid(circle(13,10,(u,v)=>P(x+u,y+v*1.3,s*252)),circle(13,10,(u,v)=>P(x+u,y+v*1.3,s*258)),BELT)}
  part(0,250,0);side([[322,95],[358,-45],[612,-45],[648,95]],-125,125,HULL);        // poste d'observation
  for(const s of [-1,1]){
    part(-260,0,s*80);side([[153,170],[161,168],[167,232],[159,234]],s*22,s*72,HULL2);
    part(150,0,s*430);box(1008,1015,185,365,Math.min(s*262,s*294),Math.max(s*262,s*294),HULL2);
  }
  part(260,0,0);box(1297,1307,315,425,-48,48,HULL2);for(const y of [335,395])box(1305,1311,y,y+12,-44,-20,BELT);
  for(const s of [-1,1]){part(-260,0,s*80);for(const y of [182,215])side([[151,y],[157,y],[159,y+9],[153,y+9]],s*58,s*76,BELT)}
  side([[330,-45],[640,-45],[600,-78],[370,-78]],-100,100,HULL2);
  part(-250,250,0);gun(340,20,0,0,-90);
  part(250,250,0);gun(630,20,0,0,90);
  return faces.splice(0);
}

// ---- Autres véhicules : dimensions publiées, formes simplifiées ----
// Coordonnées en cm (x depuis l'avant, y depuis le sol, z latéral)
function kit(length){
  const S=1500/length;
  const D=(x,y,z)=>P(x*S,580-y*S,z*S);
  const prof=(p,z0,z1,col,o)=>solid(p.map(([x,y])=>D(x,y,z0)),p.map(([x,y])=>D(x,y,z1)),col,o);
  const slab=(a,ya,b,yb,col)=>solid(a.map(([x,z])=>D(x,ya,z)),b.map(([x,z])=>D(x,yb,z)),col);
  const rect=(x0,x1,w,z=0)=>[[x0,z-w],[x1,z-w],[x1,z+w],[x0,z+w]];
  const lathe=(x,z,y0,r0,y1,r1,n,col)=>{
    const f=r=>circle(r,n,(u,v)=>[u,v]).map(([u,v])=>{const a=Math.PI/n,c=Math.cos(a),s=Math.sin(a);return[x+u*c-v*s,z+u*s+v*c]});
    slab(f(r0),y0,f(r1),y1,col);
  };
  // Cylindre entre deux points
  const seg=(a,b,r,col)=>{
    let d=sub(b,a);const l=Math.hypot(...d);d=d.map(v=>v/l);
    let u=cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0]);const m=Math.hypot(...u);u=u.map(v=>v/m);
    const w=cross(d,u);
    const ring=p=>circle(1,8,(c,s)=>D(...p.map((v,i)=>v+r*(c*u[i]+s*w[i]))));
    solid(ring(a),ring(b),col);
  };
  const mg=(x,y,z,axis,dir)=>gun(x*S,580-y*S,z*S,axis,dir*90);
  const aim=(x,y,z,dx,dz,dy=0,len=90)=>weapon(ARMS.mg,D(x,y,z),[dx,dy,dz],len,13);
  const shot=(x,y,z,dx,dy,dz,len,r)=>{
    const p=D(x,y,z),d=sub(D(x+dx,y+dy,z+dz),p);
    weapon(ARMS.canon,p,d,len*S,r*S*1.1);
  };
  const tracks=(shape,zin,zout,out=220)=>{for(const s of [-1,1]){part(0,0,s*out);prof(shape,s*zin,s*zout,BELT,{cap:FRAME})}};
  const oval=(x0,x1,r)=>hull2d([...circle(r,16,(u,v)=>[x0+u,r+v]),...circle(r,16,(u,v)=>[x1+u,r+v])]);
  const arm=(id,a,b)=>fullWeapon(id,D(...a),D(...b));
  return{prof,slab,rect,lathe,seg,mg,aim,shot,tracks,oval,arm};
}
// Medium Mark D et dérivés : profil relevé sur la photo de la maquette en bois (presque de côté, avant à gauche), longueur 9,7 m ; casemates d’après la photo de chaque version
function medD(v){
  const L=970,k=kit(L),s=.616,S=1500/L,X=px=>(px-25)*s,Y=py=>(620-py)*s,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
  const outer=v==='md'||v==='md2'?135:113,inner=outer-48,w=inner-4;
  // à l’avant, la chenille s’enroule autour de la grande roue (photos) : arc centré sur son axe
  const arc=Array.from({length:7},(_,i)=>{const a=(90+i*30)*Math.PI/180;return[140+108*Math.cos(a),435-108*Math.sin(a)]});
  k.tracks(hull2d(pr([...arc,[400,320],[900,290],[1200,262],[1500,248],[1590,255],[1610,330],[1590,420],[1500,520],[1300,590],[900,620],[500,610],[200,560]])),inner,outer);
  // DM et D** construits : flanc profond qui suit la courbe de la chenille (photos) ; la maquette garde la plaque courte
  const deep=v==='md'||v==='md2';   // ferrures et disque arrière : DM et D** seulement
  const skirt=deep||v==='mdT'?[[240,405],[900,345],[1430,305],[1470,380],[1440,500],[1300,556],[900,586],[520,574],[300,520],[235,455]]:v==='mdL'?[[300,385],[1430,362],[1470,420],[1420,480],[320,490]]:[[300,395],[400,385],[1380,360],[1450,415],[1400,515],[1280,575],[500,590],[340,540],[290,465]];
  for(const z of [-1,1]){
    part(0,0,z*230);k.prof(pr(skirt),z*outer,z*(outer+3),HULL);
    if(v==='mdT')k.seg([X(560),Y(455),z*(outer+3)],[X(560),Y(455),z*(outer+6)],17,BELT);          // hublot du Tropical
    if(v==='md')k.seg([X(700),Y(450),z*(outer+3)],[X(700),Y(450),z*(outer+7)],33,HULL2);      // trappe ronde du flanc
    if(deep){
      // coque boulonnée sur la roue arrière, et ferrures des galets au bas du flanc
      k.prof(pr([[1420,330],[1455,292],[1505,280],[1550,300],[1570,345],[1555,400],[1500,455],[1435,468]]),z*(outer+3),z*(outer+6),HULL2);
      for(const [px,py] of [[1462,318],[1530,322],[1545,385],[1480,432]])k.seg([X(px),Y(py),z*(outer+6)],[X(px),Y(py),z*(outer+8)],9,BELT);
      for(let px=420;px<=1300;px+=80)k.seg([X(px),Y(553-((px-900)/500)**2*40),z*(outer+3)],[X(px),Y(553-((px-900)/500)**2*40),z*(outer+7)],11,BELT);
    }
    if(v==='mdL')for(const px of [720,1140])k.prof(pr([[px,420],[px+70,418],[px+70,458],[px,460]]),z*(outer+3),z*(outer+4),BELT);
  }
  part(0,0,0);k.prof(pr([[120,380],[400,345],[900,330],[1500,300],[1540,420],[1300,540],[400,550],[150,460]]),-inner,inner,HULL2);
  part(200,200,0);k.prof(pr([[720,335],[730,298],[960,292],[960,335]]),-w*.7,w*.7,HULL);      // capot moteur
  const front=(n,m)=>[[X(340),-n],[X(450),-m],[X(450),m],[X(340),n]];
  part(0,400,0);
  const cupola=(px,z,py)=>{k.lathe(X(px),z,Y(py),29,Y(py-60),29,14,HULL);k.lathe(X(px),z,Y(py-60),31,Y(py-72),31,14,HULL2)};
  const gunY=Y(245),sides=()=>{for(const z of [-1,1])k.mg(X(560),gunY,z*w,2,z)},nose=()=>k.aim(X(342),gunY,0,-1,0);
  if(v==='mdT'){                                                                               // Tropical : petite casemate, long cadre arrière ouvert
    k.prof(pr([[350,345],[350,205],[610,205],[610,335]]),-w,w,HULL);
    k.prof(pr([[470,205],[470,155],[580,155],[580,205]]),-w*.6,w*.6,HULL2);
    for(let py=232;py<=322;py+=22)k.prof(pr([[343,py],[351,py],[351,py+8],[343,py+8]]),-w*.8,w*.8,BELT);   // lames de la face avant
    for(const s of [-1,1])k.seg([X(480),Y(265),s*w],[X(480),Y(265),s*(w+4)],15,BELT);                       // hublot de casemate
    for(const z of [-w,w]){k.seg([X(610),Y(225),z],[X(1150),Y(225),z],8,HULL2);for(const px of [850,1150])k.seg([X(px),Y(225),z],[X(px),Y(310),z],6,HULL2)}
    return;
  }
  k.slab(front(26,w),Y(350),front(26,w),Y(190),HULL);                                          // face avant à pans
  if(v==='mdL'){
    k.prof(pr([[450,345],[450,190],[600,180],[720,170],[720,340]]),-w,w,HULL);
    k.slab(front(26,w),Y(190),front(14,w*.7),Y(172),HULL2);
    cupola(660,0,175);
    part(200,300,0);k.prof(pr([[780,320],[800,272],[880,272],[900,320]]),w*.1,w*.7,HULL2);     // coffre du pont
    part(0,400,0);
  }else if(v==='md2'){
    k.prof(pr([[450,345],[450,190],[490,175],[680,125],[730,115],[730,340]]),-w,w,HULL);   // toit remontant vers l'arrière
    k.slab(front(26,w),Y(190),[[X(420),-12],[X(450),-w],[X(450),w],[X(420),12]],Y(172),HULL2);
  }else{
    k.prof(pr([[450,345],[450,190],[490,165],[680,115],[725,112],[725,340]]),-w,w,HULL);       // toit remontant vers l’arrière
    k.slab(front(26,w),Y(190),front(14,w*.7),Y(172),HULL2);
    if(v==='md')for(const z of [-34,34])cupola(625,z,135);
  }
  nose();sides();
  if(v==='md0')return;                                                                         // la maquette n'a pas de silencieux
  part(300,400,0);                                                                             // échappement sur le pont arrière
  const ez=-w*.5;k.seg([X(900),Y(262),ez],[X(1200),Y(248),ez],14,BELT);
  for(const px of [940,1150])k.seg([X(px),Y(262),ez],[X(px),Y(310),ez],4,BELT);
  k.seg([X(1200),Y(248),ez],[X(1330),Y(285),ez],7,BELT);
}
const BUILD={
  sch(){
    // Cotes relevées en pixels sur le plan (avant à droite) : c = pixels -> cm
    const k=kit(632),s=.529,c=(px,py)=>[(1215-px)*s,(480-py)*s],pr=a=>a.map(p=>c(...p));
    k.tracks(hull2d(pr([[190,340],[200,310],[250,295],[780,308],[880,345],[895,400],[845,450],[740,470],[340,470],[235,450],[200,400]])),55,98);
    part(0,0,0);k.prof(pr([[190,300],[900,300],[880,390],[220,390]]),-55,55,HULL2);
    // Vu de dessus, le nez se rétrécit vers l'avant ; deux queues encadrent l'arrière
    const X=px=>c(px,0)[0],Y=py=>c(0,py)[1];
    const nose=(from,to,w0,w1)=>[[X(to),-w1],[X(from),-w0],[X(from),w0],[X(to),w1]];
    part(0,190,0);
    k.prof(pr([[140,255],[840,255],[840,315],[140,315]]),-102,102,HULL2);                  // ceinture
    k.slab(nose(840,1000,102,84),Y(315),nose(840,1110,102,74),Y(255),HULL2);
    // Caisse, avec l'encoche du canon à l'angle avant droit (toit et plancher la referment)
    k.prof(pr([[145,55],[760,55],[760,255],[145,255]]),-106,106,HULL);
    k.prof(pr([[760,55],[840,55],[840,255],[760,255]]),-60,106,HULL);
    k.prof(pr([[760,55],[840,55],[840,100],[760,100]]),-106,-60,HULL);
    k.prof(pr([[760,215],[840,215],[840,255],[760,255]]),-106,-60,HULL);
    const gl=(to,right,left)=>[[X(to),-right[1]],[X(840),-right[0]],[X(840),left[0]],[X(to),left[1]]];
    k.slab(gl(1120,[60,54],[106,74]),Y(255),gl(848,[60,60],[106,104]),Y(92),HULL);         // glacis, en retrait côté canon
    part(200,0,0);k.slab(nose(880,1045,55,40),Y(388),nose(880,1180,80,58),Y(262),HULL2);   // étrave
    part(280,120,0);k.prof(pr([[1040,342],[1188,182],[1220,184],[1080,347]]),-5,5,BELT);   // coupe-fils
    for(const z of [-48,48]){part(-250,0,z*3);k.prof(pr([[20,298],[150,298],[150,375],[90,365]]),z-14,z+14,HULL2)}
    part(0,380,0);k.slab(k.rect(c(830,0)[0],c(160,0)[0],98),c(0,55)[1],k.rect(c(800,0)[0],c(180,0)[0],45),c(0,40)[1],HULL2);
    for(const z of [-1,1]){
      part(0,460,z*120);k.seg([X(170),Y(30),z*96],[X(650),Y(30),z*96],4,BELT);
      for(const px of [175,330,490,645])k.seg([X(px),Y(56),z*96],[X(px),Y(30),z*96],3,BELT);
      part(280,120,z*90);k.seg([X(1196),Y(190),z*3],[X(1110),Y(256),z*72],3.5,BELT);
    }
    part(-260,260,0);k.seg([X(150),Y(300),80],[X(158),Y(120),80],6,GUN);k.seg([X(158),Y(120),80],[X(196),Y(30),80],6,GUN);  // échappement
    part(0,520,0);k.seg([X(842),Y(40),30],[X(812),Y(40),30],13,BELT);                      // phare
    k.lathe(c(740,0)[0],0,c(0,40)[1],40,c(0,18)[1],28,8,HULL);
    // Rotules de mitrailleuse sur les flancs, canon de 75 à l'avant droit
    for(const z of [-1,1]){
      part(0,190,z*260);const x=c(390,0)[0],y=c(0,195)[1];
      k.seg([x,y,z*106],[x,y,z*120],25,HULL2);k.seg([x,y,z*120],[x,y,z*128],15,HULL);k.mg(x,y,z*128,2,z);
    }
    part(-220,190,-260);const x=c(772,0)[0],S=1500/632,r=faces.length;
    k.lathe(x,-86,Y(215),18,Y(100),18,12,HULL2);
    // Au repos, le canon est braqué de 33° vers la droite (vue de dessus) : il balaie de l’axe à 60° à droite
    const dx=-Math.cos(33*Math.PI/180),dz=-Math.sin(33*Math.PI/180),slot=[[18,-4],[19.5,-4],[19.5,4],[18,4]].map(([a,b])=>[x+dx*a-dz*b,-86+dz*a+dx*b]);
    k.slab(slot,Y(205),slot,Y(115),BELT);                                                    // fente du masque
    k.shot(x+dx*8,155,-86+dz*8,dx,0,dz,42,8);
    turn(r,'Masque du canon de 75',P(x*S,580-155*S,-86*S),[-30,30],'historique');              // masque en demi-cylindre et 75 court
  },
  // CA2 : châssis du CA1 (mêmes pixels de plan), caisse reconstituée d'après les photos : sans bec avant, basse, tourelle ronde et plate à l'arrière
  sch2(){
    const L=463,k=kit(L),s=.529,S=1500/L,X=px=>(895-px)*s,Y=py=>(480-py)*s,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
    k.tracks(hull2d(pr([[190,340],[200,310],[250,295],[780,308],[880,345],[895,400],[845,450],[740,470],[340,470],[235,450],[200,400]])),55,98);
    part(0,0,0);k.prof(pr([[190,300],[860,300],[840,390],[220,390]]),-55,55,HULL2);
    part(0,190,0);
    k.prof(pr([[140,250],[860,250],[860,315],[140,315]]),-102,102,HULL2);              // ceinture
    k.prof(pr([[145,130],[760,130],[850,190],[855,250],[145,250]]),-106,106,HULL);     // caisse basse
    for(const z of [-48,48]){part(-250,0,z*3);k.prof(pr([[20,298],[150,298],[150,375],[90,365]]),z-14,z+14,HULL2)} // queues arrière
    part(0,380,0);const r=faces.length,x=X(400),top=Y(130);
    k.lathe(x,0,top,62,top+38,60,12,HULL);k.lathe(x,0,top+38,60,top+44,34,12,HULL2);
    k.aim(x-55,top+20,0,-1,0);
    turn(r,'Tourelle',P(x*S,580-top*S,0),[-180,180],'logique');
    part(0,460,0);k.prof(pr([[535,130],[542,118],[598,118],[605,130]]),-30,30,HULL2);   // trappe d’accès, basse : la tourelle et son arme passent au-dessus
  },
  // CA3 : relevé sur le plan de projet (avant à gauche, 0,65 cm par pixel : cotes du plan illisibles, échelle estimée)
  sch3(){
    const L=545,k=kit(L),s=.65,X=px=>(px-52)*s,Y=py=>(382-py)*s,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
    k.tracks(hull2d(pr([[55,285],[75,245],[130,225],[640,225],[700,255],[716,300],[690,355],[600,380],[140,380],[70,340]])),55,100);
    part(0,0,0);k.prof(pr([[110,205],[868,205],[868,235],[715,320],[140,320]]),-55,55,HULL2);
    part(0,200,0);k.prof(pr([[105,205],[640,205],[640,215],[105,215]]),-106,106,HULL2);   // ceinture
    const tail=(xa,xb,wa=104,wb=70)=>[[xa,-wa],[xb,-wb],[xb,wb],[xa,wa]];
    k.slab(tail(X(640),X(875),106,72),Y(215),tail(X(640),X(875),106,72),Y(205),HULL2);
    k.prof(pr([[180,48],[640,48],[640,205],[180,205]]),-106,106,HULL);
    k.prof(pr([[58,125],[180,48],[180,205],[112,205]]),-92,92,HULL);                      // avant incliné
    k.slab(tail(X(640),X(868)),Y(205),tail(X(640),X(815),104,78),Y(115),HULL);
    k.slab(tail(X(640),X(815),104,78),Y(115),tail(X(640),X(642),104,104),Y(48),HULL);        // toit arrière en pente
    part(300,200,0);k.seg([X(845),Y(152),-66],[X(845),Y(152),66],11,BELT);                  // silencieux transversal
    part(0,330,0);k.prof(pr([[177,12],[278,12],[278,48],[177,48]]),-100,-20,HULL2);        // poste surélevé
    for(const [px,z] of [[595,-57],[405,53]]){part(0,420,z*2);k.lathe(X(px),z,Y(48),29,Y(20),24,10,HULL);k.lathe(X(px),z,Y(20),24,Y(14),12,10,HULL2)}
    part(-260,200,-30);k.shot(X(70),Y(142),-12,-1,0,0,42,9);
    part(-240,300,-200);k.seg([X(115),Y(88),-82],[X(135),Y(88),-82],12,HULL2);k.aim(X(100),Y(88),-82,-1,0);
    for(const [px,z] of [[335,1],[555,-1]]){
      part(0,200,z*260);const x=X(px),y=Y(92);
      k.seg([x,y,z*106],[x,y,z*118],22,HULL2);k.mg(x,y,z*120,2,z);
    }
  },
  // CA3 à tourelle : coupe d'usine « canon de 75 en tourelle » (avant à gauche, px d'un agrandissement ×4) ; même échelle que sch3, largeurs reprises de sch3
  sch3t(){
    const L=545,k=kit(L),S=1500/L,s=.341,X=px=>(px-35)*s,Y=py=>(965-py)*s,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
    k.tracks(hull2d(pr([[41,780],[79,704],[184,665],[1155,665],[1269,723],[1300,812],[1250,945],[1079,965],[203,965],[70,888]])),55,100);
    part(0,0,0);k.prof(pr([[145,627],[1557,627],[1300,840],[145,840]]),-55,55,HULL2);
    part(0,200,0);k.prof(pr([[136,612],[1560,612],[1560,627],[136,627]]),-106,106,HULL2);      // ceinture
    k.prof(pr([[270,455],[1475,455],[1562,612],[145,612]]),-106,106,HULL);                    // caisse basse
    k.prof(pr([[145,612],[65,690],[105,770],[190,800],[190,612]]),-92,92,HULL);               // bec
    part(-260,200,-80);k.seg([X(215),Y(575),-40],[X(175),Y(590),-40],14,HULL2);k.aim(X(160),Y(592),-40,-1,0); // mitrailleuse avant
    part(0,330,0);const x=X(620);k.lathe(x,0,Y(455),86,Y(405),86,16,HULL2);                   // couronne
    const r=faces.length;part(0,480,0);
    k.lathe(x,0,Y(405),79,Y(195),79,16,HULL);k.lathe(x,0,Y(195),79,Y(135),62,16,HULL);k.lathe(x,0,Y(135),62,Y(120),24,16,HULL2);
    part(-260,480,0);k.seg([X(400),Y(280),0],[X(370),Y(280),0],24,HULL2);k.shot(X(385),Y(280),0,-1,0,0,90,9);
    turn(r,'Tourelle',P(x*S,580-Y(280)*S,0),[-180,180],'logique');
    part(0,420,0);k.prof(pr([[985,455],[985,285],[1060,295],[1125,350],[1150,455]]),-32,32,HULL2); // trappe bombée arrière
    part(300,200,0);k.seg([X(1550),Y(498),-92],[X(1550),Y(498),92],11,BELT);                  // silencieux
    for(const z of [-70,70])k.seg([X(1500),Y(520),z],[X(1550),Y(498),z],4,BELT);
  },
  // Saint-Chamond 25 t, projet de 1917 : relevé sur les plans (avant à droite, 1,09 cm par pixel, échelle calée sur les chenilles de 60 cm)
  sc25(){
    const L=830,k=kit(L),s=1.09,S=1500/L,X=px=>(778-px)*s,Y=py=>(322-py)*s,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
    k.tracks(hull2d(pr([[18,262],[60,222],[110,185],[330,111],[560,112],[745,133],[775,150],[778,170],[720,240],[640,290],[500,320],[60,300],[28,285]])),70,130);
    for(const z of [-1,1]){part(0,0,z*230);k.prof(pr([[40,262],[75,230],[120,200],[330,126],[560,126],[740,147],[758,160],[752,182],[710,230],[640,286],[500,314],[65,295]]),z*130,z*133,HULL);
      k.prof(pr([[238,185],[296,185],[296,265],[238,265]]),z*133,z*136,HULL2)}   // tôle de flanc et panneaux d’accès
    part(0,0,0);k.prof(pr([[90,175],[170,140],[290,119],[650,122],[700,150],[705,185],[650,230],[560,271],[110,271],[90,240]]),-70,70,HULL);
    part(0,380,0);const r75=faces.length;                                                    // guérite de commandement et de conduite
    k.prof(pr([[564,48],[634,48],[636,124],[566,124]]),-64,64,HULL);
    k.prof(pr([[561,16],[637,16],[637,48],[561,48]]),-66,66,HULL2);
    k.prof(pr([[636,88],[690,97],[692,122],[636,124]]),-55,55,HULL2);
    part(-150,420,0);k.seg([X(357),Y(96),30],[X(555),Y(96),30],9,BELT);                      // silencieux sur le toit
    k.prof(pr([[448,82],[492,82],[492,121],[448,121]]),10,50,HULL2);
    for(const px of [370,540])k.seg([X(px),Y(96),30],[X(px),Y(122),30],4,BELT);
    part(300,200,0);k.prof(pr([[68,134],[124,134],[124,185],[100,190],[68,175]]),-40,40,HULL2); // poste du guetteur
    // Casemates latérales décalées : la droite est plus en avant que la gauche ; deux tourelles cylindriques à une mitrailleuse chacune, arcs de 90° et 180° (vue de dessus)
    for(const [z,x0,x1,drums] of [[1,375,560,[[413,131,50,90],[506,168,53,180]]],[-1,430,628,[[478,168,53,180],[569,131,48,90]]]]){
      part(0,0,z*260);k.prof(pr([[x0,230],[x1,230],[x1-22,280],[x0,280]]),z*130,z*178,HULL2);
      k.prof(pr([[x0,124],[x1,124],[x1,230],[x0,230]]),z*130,z*142,HULL);
      for(const [px,zc,rad,arc] of drums){
        const r=faces.length;
        k.lathe(X(px),z*zc,Y(230),rad,Y(132),rad,16,HULL);k.lathe(X(px),z*zc,Y(132),rad-6,Y(124),rad-14,16,HULL2);
        // vue de dessus : arme désaxée vers l’extérieur, braquée vers l’arrière à gauche, vers l’avant à droite
        k.aim(X(px)+z*(rad-5),158,z*(zc+20),z,0);
        turn(r,`Tourelle de mitrailleuse ${z>0?'gauche':'droite'}, ${arc}°`,P(X(px)*S,580-158*S,z*zc*S),[-arc,0],'historique');
      }
    }
    part(-300,200,0);k.seg([X(680),156,0],[X(694),156,0],32,HULL2);k.shot(X(694),156,0,-1,0,0,80,9);
  },
  // Char léger Peugeot (1918) : reconstitué d’après les photos (vue de côté droit, avant à droite) ; cotes estimées, environ 4 m sur 2,05 m
  pg18(){
    const L=400,k=kit(L),sx=1.105,sy=.88,X=px=>(718-px)*sx,Y=py=>(428-py)*sy,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
    k.tracks(hull2d(pr([[356,345],[368,318],[400,305],[560,290],[665,290],[705,310],[718,345],[705,385],[660,418],[590,428],[400,420],[362,395]])),55,88);
    part(0,0,0);k.prof(pr([[372,310],[420,285],[610,282],[708,345],[690,395],[620,410],[400,405],[372,380]]),-55,55,HULL2);
    for(const z of [-28,28]){part(120,60,z*4);k.prof(pr([[622,282],[634,282],[714,341],[702,345]]),z-24,z+24,HULL)}   // les deux volets rivetés du nez
    // Superstructure fixe : pan arrière incliné, face avant arrondie (à pans)
    part(0,300,0);k.prof(pr([[420,285],[476,213],[492,197],[560,196],[560,285]]),-55,55,HULL);
    const face=(x0,x1,w,n)=>[[X(x1),-n],[X(x0),-w],[X(x0),w],[X(x1),n]];
    const cast=faces.length;
    k.slab(face(560,612,55,34),Y(285),face(560,608,55,34),Y(230),HULL);
    k.slab(face(560,608,55,34),Y(230),face(560,585,50,24),Y(197),HULL);
    for(const f of faces.slice(cast))f.edge=f.edge.map(()=>false);   // bloc coulé : ni arêtes ni rivets
    part(0,420,0);k.prof(pr([[500,196],[500,190],[560,190],[560,196]]),-26,26,HULL2);        // trappe de toit
    for(const z of [-1,1]){part(0,300,z*200);k.prof(pr([[492,215],[548,215],[548,282],[492,282]]),z*55,z*57,HULL2)}   // portes latérales
    for(const z of [-22,22]){part(-200,330,z*6);k.slab([[X(436),z-14],[X(431),z-14],[X(431),z+14],[X(436),z+14]],Y(264),[[X(478),z-14],[X(473),z-14],[X(473),z+14],[X(478),z+14]],Y(210),HULL2)}   // portes arrière sur le pan
    part(-280,200,0);k.seg([X(392),Y(284),-50],[X(392),Y(284),50],24,HULL);                  // réservoir cylindrique
    // Poste de pilotage à droite (volet et fente), phare à droite, canon sur tourillon décalé à gauche
    part(200,380,-120);k.prof(pr([[603,218],[614,218],[614,238],[603,238]]),-34,-14,HULL2);
    part(260,300,-260);k.seg([X(635),Y(285),-50],[X(635),Y(240),-50],3,BELT);k.seg([X(624),Y(237),-50],[X(644),Y(237),-50],13,BELT);
    part(300,250,100);k.seg([X(604),Y(247),18],[X(617),Y(247),18],21,HULL2);
    k.shot(X(617),Y(247),18,-1,0,0,34,6);
    k.seg([X(617),Y(237),18],[X(646),Y(237),18],3,BELT);                 // petit tube au-dessus (photos)
  },
  md(){medD('md')},md0(){medD('md0')},md2(){medD('md2')},mdL(){medD('mdL')},mdT(){medD('mdT')},
  // Mark VI (projet de 1917) : d’après la photo de la maquette en bois ; cotes estimées (environ 8 m), flanc droit supposé symétrique
  mk6(){
    const L=800,k=kit(L),out=[[0,120],[20,175],[90,215],[250,232],[520,228],[660,200],[760,140],[800,90],[780,55],[680,18],[500,0],[200,0],[80,28],[18,70]];
    k.tracks(out,60,135);
    for(const z of [-1,1]){
      part(0,0,z*230);k.prof(out.map(([x,y])=>[400+(x-400)*.88,112+(y-112)*.82]),z*135,z*138,HULL);
      for(const x of [190,330,450,560])k.prof([[x,32],[x+4,32],[x+4,200],[x,200]],z*138,z*139,HULL2);                 // joints verticaux
      for(const [x0,y0,x1,y1] of [[555,188,645,108],[655,162,712,115]])k.prof([[x0,y0],[x0+8,y0],[x1+8,y1],[x1,y1]],z*138,z*141,HULL2);
    }
    part(0,0,0);k.prof([[80,60],[120,175],[250,212],[600,205],[740,120],[680,45],[150,45]],-60,60,HULL2);
    part(0,350,0);                                                                            // superstructure carrée et poste de guet
    k.prof([[250,212],[270,245],[510,245],[525,212]],-76,76,HULL2);
    const oct=[[280,-44],[310,-72],[470,-72],[500,-44],[500,44],[470,72],[310,72],[280,44]];
    k.slab(oct,240,oct,295,HULL);
    k.prof([[285,295],[285,365],[385,365],[385,295]],-40,40,HULL);
    for(const [x,z] of [[295,-1],[295,1],[485,-1],[485,1]]){const dx=x<400?-1:1;k.aim(x+dx*2,266,z*60,dx,z,0,55)}
    for(const z of [-1,1]){                                                                    // portes latérales : mitrailleuse en saillie et déflecteur
      part(0,100,z*300);
      k.seg([240,135,z*138],[240,135,z*150],24,HULL2);k.mg(240,135,z*150,2,z);
      k.prof([[215,80],[285,80],[285,95],[215,95]],z*138,z*160,HULL2);
    }
    part(-300,0,0);k.seg([78,100,0],[95,100,0],26,HULL2);k.shot(78,100,0,-1,0,0,90,7);
  },
  // Mark VII (1918) : relevé sur la photo, presque de côté (avant à gauche) ; cotes estimées (environ 8,4 m)
  mk7(){
    const L=840,k=kit(L),s=.639,X=px=>(px-40)*s,Y=py=>(468-py)*.72,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
    const out=pr([[40,225],[75,180],[170,162],[450,135],[800,150],[960,190],[1335,372],[1355,415],[1320,450],[1000,468],[620,466],[470,448],[250,385],[65,268]]);
    k.tracks(hull2d(out),70,130);
    for(const z of [-1,1]){part(0,0,z*230);k.prof(pr([[95,240],[180,190],[450,162],[800,178],[950,215],[1290,385],[1280,420],[990,442],[500,432],[260,365],[100,262]]),z*130,z*133,HULL)}
    part(0,0,0);k.prof(pr([[90,215],[170,180],[450,150],[800,165],[1300,390],[1000,445],[500,440],[250,370]]),-70,70,HULL2);
    part(0,520,0);
    for(const z of [-66,66]){const r=pr([[200,200],[330,75],[850,100],[1010,215]]);for(let i=1;i<r.length;i++)k.seg([...r[i-1],z],[...r[i],z],9,HULL2)}
    for(const z of [-1,1]){
      part(0,0,z*232);
      for(const [px,a,b] of [[200,200,340],[360,185,400],[890,195,430],[955,215,432],[1050,265,432],[1150,318,428]])k.prof(pr([[px,a],[px+7,a],[px+7,b],[px,b]]),z*133,z*134,HULL2);   // joints des tôles
      for(const [px,py,r] of [[925,372,21],[1005,352,15],[1190,402,13],[1232,400,13]])k.seg([X(px),Y(py),z*133],[X(px),Y(py),z*137],r*2*s,HULL2);                              // trappes rondes
    }
    part(0,380,0);                                                                             // cabine de conduite basse et trappe
    k.prof(pr([[300,165],[350,108],[600,108],[650,165]]),-60,60,HULL);
    k.prof(pr([[480,108],[520,85],[620,78],[600,108]]),-40,40,HULL2);
    for(const z of [-1,1]){
      part(0,100,z*330);                                                                       // sponson : caisson, bouclier cylindrique et canon de 6 livres
      k.prof(pr([[560,325],[840,325],[820,385],[590,385]]),z*133,z*182,HULL2);
      k.prof(pr([[520,250],[560,250],[560,325],[520,325]]),z*133,z*150,HULL2);
      const x=X(655);
      k.lathe(x,z*152,Y(325),34,Y(190),34,14,HULL);k.lathe(x,z*152,Y(190),36,Y(182),30,14,HULL2);
      k.shot(x-34,Y(235),z*158,-1,0,0,75,7);
      k.seg([X(795),Y(238),z*133],[X(795),Y(238),z*142],14,HULL2);k.mg(X(795),Y(238),z*142,2,z);
    }
  },
  // cotes relevées sur le plan agrandi (vue de côté, avant à droite) : 7,40 m entre les bouts de chenille, 3,81 m à la coupole
  fi34(){BUILD.fi2(true)},
  fi2(g34){
    const k=kit(740),s=.5522,X=px=>(1448-px)*s,Y=py=>(735-py)*s,pr=a=>a.map(([x,y])=>[X(x),Y(y)]);
    k.tracks(hull2d(pr([[108,545],[125,490],[170,450],[250,430],[1320,430],[1385,450],[1440,500],[1448,565],[1420,620],[1340,660],[1050,725],[500,725],[200,650],[125,590]])),96,138,250);
    // caisse entre les chenilles, puis les deux jupes qui descendent jusqu’aux chariots
    part(0,0,0);k.prof(pr([[200,402],[1340,402],[1372,440],[1340,600],[1260,640],[300,640],[225,590],[215,450]]),-96,96,HULL2);
    for(const z of [-1,1]){
      part(0,120,z*330);k.prof(pr([[190,402],[1340,402],[1372,440],[1372,575],[1310,610],[1200,628],[350,628],[230,600],[175,580],[170,450]]),z*142,z*152,HULL);
      const on=(pts,col,d=0)=>k.prof(pts,z*(152+d),z*(153.5+d),col),ring=(px,py,r,col,d)=>on(circle(r,12,(u,v)=>[X(px)+u,Y(py)+v]),col,d);
      for(const px of [522,690,848,1010]){on(pr([[px-55,456],[px+55,456],[px+55,492],[px-55,492]]),PLATE);on(pr([[px-40,470],[px+40,470],[px+40,478],[px-40,478]]),SLOT,1.5)}   // volets du flanc
      on(pr([[220,515],[232,508],[250,515],[250,565],[232,572],[220,565]]),PLATE);
      for(const [px,py,r] of [[1152,552,19],[1320,550,13]]){ring(px,py,r,PLATE);ring(px,py,r*.4,SLOT,1.5)}
    }
    // casemate à flancs inclinés
    part(0,200,0);k.slab(k.rect(X(1190),X(190),150),Y(402),k.rect(X(1060),X(318),123),Y(197),HULL);
    // capot du pilote, avec sa trappe
    part(-220,200,0);k.prof(pr([[1105,270],[1190,262],[1270,295],[1340,388],[1340,402],[1180,402]]),-55,55,HULL2);
    k.prof(pr([[1195,262],[1268,293],[1268,287],[1195,256]]),-30,30,PLATE);
    // coupole hémisphérique et canon
    part(0,420,0);const t=X(692),h=Y(197),r=faces.length;
    k.lathe(t,0,h,82,h+43,71,16,HULL);k.lathe(t,0,h+43,71,h+68,48,16,HULL);k.lathe(t,0,h+68,48,h+82,22,16,HULL);k.lathe(t,0,h+82,22,h+86,8,16,HULL2);
    part(-300,420,0);k.shot(t-74,h+35,0,-1,0,0,30,9);
    turn(r,'Coupole du canon de 65',P(t*1500/740,580-h*1500/740,0),[-180,180],'historique');
    // 7 mitrailleuses sous masque : 2 aux angles avant, 1 par flanc, 3 à l'arrière, chacune dans son boîtier
    const box=(x0,x1,z0,z1)=>k.prof([[x0,248],[x1,248],[x1,284],[x0,284]],z0,z1,HULL2),mg=66;
    for(const z of [-1,1]){
      part(-230,200,z*150);box(X(1100),X(1020),z*82,z*122);
      // en 1934, les deux mitrailleuses avant deviennent des canons de 37/40 Vickers-Terni
      if(g34){const c=ARMS.canon;ARMS.canon='vt37';k.shot(X(1100),266,z*102,-1,0,0,110,7);ARMS.canon=c}else k.aim(X(1100),266,z*102,-1,0,0,mg);
      part(0,200,z*290);box(X(690),X(585),z*122,z*140);k.aim(X(637),266,z*140,0,z,0,mg);
      part(230,200,z*150);box(X(360),X(285),z*82,z*122);k.aim(X(285),266,z*102,1,0,0,mg);
    }
    part(260,200,0);box(X(305),X(268),-20,20);k.aim(X(268),266,0,1,0,0,mg);
    // regards de tir des flancs et grille arrière
    for(const z of [-1,1]){part(0,200,z*200);for(const px of [465,800,912])k.prof(pr([[px-14,252],[px+14,252],[px+14,272],[px-14,272]]),z*128,z*133,SLOT)}
    part(320,0,0);for(let y=82;y<175;y+=13)k.prof([[X(215)-2,y],[X(215)+5,y],[X(215)+5,y+8],[X(215)-2,y+8]],-64,64,BELT);
  },
  whip(){
    // Cotes en pixels du plan (flanc droit, avant à droite). Moteur à l'avant, casemate à l'arrière.
    const k=kit(609),s=3.91,c=(px,py)=>[(167-px)*s,(71-py)*s],pr=a=>a.map(p=>c(...p)),Y=py=>c(0,py)[1];
    k.tracks(hull2d(pr([[11,55],[14,49],[20,46],[30,45],[150,36.5],[160,39],[166,45],[168,52],[163,59],[150,64],[122,71],[55,71],[30,68],[17,64],[12,60]])),80,131);
    part(0,0,0);k.prof(pr([[28,45],[150,40],[145,62],[35,62]]),-80,80,HULL2);
    part(-200,230,0);k.prof(pr([[95,44],[95,26],[147,27],[150,33],[150,41]]),-62,62,HULL);        // capot moteur
    part(250,150,0);k.prof(pr([[30,46],[30,37],[46,37],[46,46]]),-70,70,HULL);
    for(const z of [-45,45])k.seg([535,Y(37),z],[560,Y(40),z],5,BELT);                             // crochets
    // Casemate dissymétrique [x, z] : la moitié gauche (z>0) avance, grand pan coupé à l'arrière droit
    const body=x=>[[x,-47],[x+29,-72],[455,-72],[481,-25],[481,63],[455,106],[x,106]];
    const nib=(f,r)=>[[f,9],[r,3],[r,106],[f,75]];
    const levels=[[Y(42),282,312],[Y(26),282,312],[Y(15),313,330],[Y(3),322,338]];                // hauteur, saillie, retrait
    part(80,300,0);
    for(let i=1;i<levels.length;i++){
      const [y0,f0,r0]=levels[i-1],[y1,f1,r1]=levels[i];
      k.slab(body(r0),y0,body(r1),y1,HULL);k.slab(nib(f0,r0),y0,nib(f1,r1),y1,HULL);
    }
    part(80,420,0);k.lathe(405,42,Y(3),34,Y(3)+8,31,12,HULL2);                                     // trappe décalée à gauche
    // Rotule bombée posée sur la face (normale nx, nz), canon d'environ 60 cm relevé de « dy »
    const mount=(x,y,z,nx,nz,dy)=>{
      const out=d=>[x+nx*d,y,z+nz*d];
      k.seg(out(0),out(8),16,HULL2);k.seg(out(8),out(14),11,HULL2);
      k.aim(...out(9),nx,nz,dy,128);
    };
    part(-200,300,0);mount(314,Y(15),45,-1,0,.23);
    part(300,300,0);mount(481,Y(15),30,1,0,.28);
    for(const [z,d] of [[-72,-1],[106,1]]){part(80,300,d*240);mount(c(57,0)[0],Y(15),z,0,d,.18)}
  },
};
// Char Tsar, en pixels du plan (vue de côté agrandie 4 fois ; z mesuré sur la vue arrière)
function planTsar(){
  const k=planKit(33,1325,722);
  const ring=(cx,cy,r,n=24)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(i/n*2*Math.PI),cy+r*Math.sin(i/n*2*Math.PI)]);
  // en roulant, toutes les faces d’une roue tournent autour de son axe
  const spins=(x,y,r,draw)=>{const from=faces.length,[cx,cy]=k.at(x,y,0),spin=[cx,cy,k.at(x+r,y,0)[0]-cx];draw();for(const f of faces.slice(from))f.spin=spin};
  for(const s of [-1,1]){
    const z=s*265;
    part(0,0,s*350);
    spins(376,379,343,()=>{
    const out=ring(376,379,343),inn=ring(376,379,316);
    out.forEach((q,i)=>{const j=(i+1)%24;k.prof([q,out[j],inn[j],inn[i]],z-20,z+20,BELT)});   // jante
    // rayons plats, dans deux plans parallèles : des tubes inclinés se découpaient entre eux par dizaines de milliers
    ring(376,379,318,36).forEach(([x,y],i)=>{
      const w=2.6/318,u=(y-379)*w,v=(376-x)*w,d=z+(i%2?9:-9);
      k.prof([[376+u,379+v],[x+u,y+v],[x-u,y-v],[376-u,379-v]],d-2.6,d+2.6,METAL);
    });
    k.prof(ring(376,379,68,16),z-24,z+24,HULL2);k.seg([376,379,z-34],[376,379,z+34],24,BELT);   // moyeu
    });
    // Poutres en treillis de part et d'autre de la roue
    part(0,0,s*560);
    for(const w of [z-34,z+34]){
      const top=x=>366-(x-420)*.2,low=x=>394+(x-420)*.29;
      k.seg([400,368,w],[640,top(640),w],7,HULL);k.seg([400,392,w],[640,low(640),w],7,HULL);
      for(let x=450;x<640;x+=47){k.seg([x,top(x),w],[x,low(x),w],4,HULL2);k.seg([x,top(x),w],[x+47,low(x+47),w],4,HULL2)}
    }
    k.prof([[636,322],[732,300],[732,460],[636,455]],z-48,z+48,HULL2);
  }
  part(0,0,0);k.seg([376,379,-265],[376,379,265],21,METAL);                                      // essieu
  // Caisse en travers, effilée vers les nacelles latérales
  k.prof([[730,298],[865,298],[865,460],[730,460]],-215,215,HULL);
  for(const s of [-1,1]){
    part(0,0,s*500);
    k.slab([[730,s*215],[865,s*215],[832,s*385],[732,s*385]],298,[[730,s*215],[865,s*215],[832,s*385],[732,s*385]],460,HULL);
    // nacelle en demi-rond avec son canon, petite coupole dessous
    const nose=[[732,s*385],[832,s*385],[828,s*430],[808,s*460],[782,s*470],[756,s*460],[736,s*430]];
    k.slab(nose,302,nose,440,HULL2);
    k.seg([782,440,s*425],[782,458,s*425],24,BELT);
    k.gunTo([782,368,s*455],[782,368,s*548],9,true);
    for(const y of [330,408])k.seg([782,y,s*467],[782,y,s*472],9,BELT);
    // jambes de force vers la poutre arrière
    part(300,0,s*200);k.seg([862,450,s*210],[1022,450,s*70],7,HULL2);
    k.seg([862,330,s*210],[1022,450,s*70],6,HULL2);for(const t of [.33,.66]){const x=862+160*t,z=s*(210-140*t);k.seg([x,450,z],[x,330+120*t,z],4,HULL2)}
  }
  // Tourelle haute : collier, col étroit, cylindre à regards, calotte
  part(0,330,0);
  k.lathe(800,12,298,79,258,79,HULL2);k.lathe(800,12,258,55,208,55,HULL);
  k.lathe(800,12,208,60,196,87,HULL2);k.lathe(800,12,196,87,125,87,HULL);k.lathe(800,12,125,70,101,26,HULL2);
  // Tourelle basse, sous la caisse
  part(0,-250,0);k.lathe(800,12,460,57,566,57,HULL);
  for(const [y,r,n] of [[163,87,6],[513,57,4]])for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,c=Math.cos(a),q=Math.sin(a);
    part(0,y<300?330:-250,0);k.seg([800+c*(r-6),y,q*(r-6)],[800+c*(r+1),y,q*(r+1)],11,BELT);
  }
  part(-220,330,0);k.gunTo([722,163,0],[678,163,0],3.5);                              // 1 en haut à l'avant
  part(-220,-250,0);k.gunTo([750,520,0],[718,520,0],4);part(220,-250,0);k.gunTo([850,520,0],[882,520,0],4); // 2 en bas
  // Poutre arrière et son triple rouleau
  part(350,0,0);
  k.loft([[865,60,60,305,458],[1015,60,60,426,540],[1075,22,22,474,578],[1225,22,22,595,652]],HULL);
  for(const z of [-55,0,55]){part(500,0,z*3);spins(1300,664,58,()=>k.prof(ring(1300,664,58,16),z-23,z+23,BELT,{cap:WOOD}))}
  part(500,0,0);k.seg([1300,664,-90],[1300,664,90],9,METAL);
  k.seg([1225,600,0],[1300,664,0],10,HULL2);
  return faces.splice(0);
}
// ---- T-18 et SU-18 : cotes en pixels du plan du T-18 (le SU-18 reprend son châssis) ----
function planT18(spg,g45,m30,m29,m18){
  const k=planKit(12,1470,722),{prof,slab,loft,lathe,seg,gunTo}=k;
  const track=[[12,560],[22,510],[50,465],[90,440],[135,432],[420,410],[600,412],[800,430],[1080,470],[1140,520],[1158,570],[1140,620],[1090,670],[1000,700],[850,722],[250,722],[120,690],[40,630]];
  for(const s of [-1,1]){part(0,0,s*230);prof(track,s*188,s*295,BELT,{cap:FRAME})}
  part(0,0,0);
  loft([[120,100,100,402,440],[215,135,135,390,520],[m18?412:420,186,186,362,650],[m18?430:480,186,186,270,650],[960,186,186,270,650],[1065,186,186,282,600],[1100,150,150,420,560]],HULL);
  // Niches au-dessus des chenilles
  for(const s of [-1,1]){part(0,80,s*300);
    const plan=[[500,s*180],[630,s*277],[885,s*277],[975,s*180]];
    slab(plan,372,plan,278,HULL);
    // Garde-boue : tôle mince sur toute la longueur de la chenille, avec sa patte avant
    const fender=[[150,396],[420,362],[665,360],[965,427],[1075,449],...m18?[[1136,471]]:[]];
    for(let i=0;i<fender.length-1;i++){const [[a,ya],[b,yb]]=[fender[i],fender[i+1]];prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*188,s*296,HULL2)}
    prof([[150,400],[172,398],[172,434],[150,436]],s*272,s*292,HULL2);
  }
  if(m18){ // T-18M, profil seul : caisson arrière et volet incliné à la place de la prise d'air, plus de queue (largeurs estimées)
    part(160,260,0);prof([[874,300],[885,251],[980,251],[1000,300],[1000,414],[874,414]],-150,150,HULL2);
    prof([[1000,300],[1045,300],[1105,425],[1070,432]],-140,140,HULL2);
  }else{
  part(160,260,0);prof([[858,270],[893,222],[915,215],[1000,270]],-70,70,HULL2);   // prise d'air du moteur
  // Queue de franchissement
  for(const s of [-1,1]){part(330,0,s*90);
    prof([[1075,398],[1405,396],[1405,418],[1080,422]],s*66,s*86,HULL2);
    prof([[1130,545],[1398,404],[1420,420],[1150,572]],s*66,s*80,HULL2);
    prof([[1150,420],[1170,420],[1195,535],[1175,545]],s*66,s*76,HULL2);
    prof([[1396,398],[1468,312],[1482,320],[1420,420]],s*66,s*86,BELT);
  }
  part(330,0,0);prof([[1330,398],[1405,397],[1405,410],[1330,411]],-66,66,HULL2);
  }
  if(spg){
    // Casemate : pan avant évasé puis flanc arrière en triangle (arête en diagonale sur le plan couleur)
    part(0,380,0);
    slab([[220,-110],[220,110],[520,190],[817,190],[817,-190],[520,-190]],278,[[330,-80],[330,80],[630,160],[631,160],[631,-160],[630,-160]],-10,HULL);
    // Armature ouverte qui porte la casemate à l'avant : deux montants par côté et une traverse
    for(const s of [-1,1]){part(0,150,s*110);
      prof([[218,278],[248,278],[246,390],[216,392]],s*86,s*106,HULL2);
      prof([[398,278],[430,278],[430,368],[398,374]],s*86,s*106,HULL2);
    }
    part(-60,150,0);prof([[218,278],[248,278],[248,296],[218,296]],-86,86,HULL2);
    part(-300,260,0);
    // Jonction : collerette sur le pan incliné, manchon, tube plus fin et berceau relié sous le manchon
    seg([300,150,0],[240,150,0],50,HULL2);
    seg([252,134,0],[178,134,0],31,GUN);seg([178,134,0],[84,134,0],20,GUN);seg([84,134,0],[-2,134,0],25,BELT);
    seg([258,185,0],[96,185,0],15,BELT);
    prof([[182,140],[212,140],[212,184],[182,184]],-11,11,BELT);
    weapon(ARMS.canon,k.at(290,134,0),[-1,0,0],k.len(290),1);
  }else{
    const r24=faces.length;part(0,330,0);
    const low=[[462,0],[515,-183],[750,-183],[855,0],[750,183],[515,183]],high=[[500,0],[540,-142],[730,-142],[815,0],[730,142],[540,142]];
    if(m30){ // tourelle à niche arrière, cotes du plan du modèle 1930
      slab([[441,0],[510,-174],[760,-174],[847,-120],[847,120],[760,174],[510,174]],270,[[452,0],[519,-164],[760,-164],[840,-115],[840,115],[760,164],[519,164]],219,HULL);
      slab([[452,0],[519,-164],[750,-164],[905,-144],[905,144],[750,164],[519,164]],219,[[473,0],[535,-144],[750,-144],[905,-144],[905,144],[750,144],[535,144]],117,HULL);
    }else slab(low,270,high,117,HULL);
    part(0,520,0);
    if(m18){lathe(652,16,117,145,105,145,HULL2);lathe(652,16,105,138,69,100,HULL)} // couvercle conique du T-18M
    else{lathe(652,16,117,102,78,102,HULL2);
    lathe(652,16,78,118,45,112,HULL);lathe(652,16,45,112,14,70,HULL)}
    // Canon à gauche, mitrailleuse jumelée à droite, chacun sur son pan avant
    if(g45){ // canon de 45 mm sous mantelet en caisson, niche arrière (photo d’archive et profil)
      part(300,520,0);prof([[800,128],[895,138],[895,232],[805,245]],-105,105,HULL);
      part(-300,330,0);prof([[405,138],[535,132],[535,218],[410,214]],-70,70,HULL2);
      seg([405,170,0],[345,170,0],30,HULL2);
      gunTo([370,170,0],[70,170,0],15,true);turn(r24,'Tourelle',k.at(652,0,0),[-180,180],'logique');
    }else if(m30){ // 37 mm à gauche, mitrailleuse DT en rotule à droite ; porte sur le flanc droit
      part(-300,330,120);prof([[445,160],[520,160],[520,238],[450,238]],28,132,HULL2);
      gunTo([495,181,73],[305,181,73],13,true);seg([470,212,73],[390,212,73],12,BELT);
      part(-300,330,-120);seg([505,210,-77],[468,210,-77],28,HULL2);gunTo([478,210,-77],[425,210,-77],7);
      part(0,330,-200);prof([[632,154],[696,154],[696,218],[632,218]],-163,-150,HULL2);prof([[640,157],[688,157],[688,165],[640,165]],-167,-160,BELT); // porte et sa poignée
      part(300,330,0);prof([[903,128],[909,128],[909,208],[903,208]],-70,70,HULL2); // trappe de la niche : deux charnières, une poignée
      for(const z of [-45,45])prof([[904,122],[913,122],[913,142],[904,142]],z-9,z+9,BELT);prof([[907,182],[914,182],[914,190],[907,190]],-18,18,BELT);
      turn(r24,'Tourelle',k.at(652,0,0),[-180,180],'logique');
    }else{
    part(-300,330,120);prof([[462,150],[515,145],[515,235],[466,232]],55,125,HULL2);
    gunTo([495,181,90],[312,181,143],13,true);seg([480,208,95],[372,208,126],12,BELT);
    part(-300,330,-120);seg([505,198,-86],[478,198,-94],30,HULL2);
    if(m29)gunTo([500,198,-88],[405,198,-116],7);else for(const dz of [-9,9])gunTo([500,198,-88+dz],[405,198,-116+dz],7);turn(r24,'Tourelle',k.at(652,0,0),[-180,180],'logique');
    }
  }
  return faces.splice(0);
}
// Train de roulement du T-18 : suspension à ressorts verticaux
function t18Gear(f,add,m18){
  const xs=f.pts.map(p=>p[0]),ys=f.pts.map(p=>p[1]),z=f.pts[0][2];
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const at=([x,y])=>[x0+(x-12)/1146*(x1-x0),y1-(y-410)/312*(y1-y0),z];
  const poly=(p,col,line=true)=>add(f,p.map(at),col,line);
  const disc=(x,y,r,col,n=16,line=true)=>poly(circle(r,n,(u,v)=>[x+u,y+v]),col,line);
  const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2;
  add(f,f.pts.map(p=>[cx+(p[0]-cx)*(hx-24)/hx,cy+(p[1]-cy)*(hy-24)/hy,z]),SLOT);
  poly([[230,470],[600,445],[900,460],[1000,540],[960,625],[270,625],[225,560]],HULL2,false);
  for(const [x,y] of m18?[[449,432],[687,432]]:[[390,445],[490,442],[590,442],[825,462]]){disc(x,y,26,METAL,14);disc(x,y,8,SLOT,8,false)} // T-18M : deux rouleaux
  if(m18)poly([[449,450],[520,466],[616,466],[687,450],[616,476],[520,476]],FRAME);
  for(const x of [435,655,880]){poly([[x-14,490],[x+14,490],[x+14,525],[x-14,525]],METAL);poly([[x-28,525],[x+28,525],[x+28,615],[x-28,615]],FRAME);poly([[x-12,615],[x+12,615],[x+12,660],[x-12,660]],METAL)}
  for(const x of [282,377,492,600,715,818,932]){disc(x,673,40,METAL,18);disc(x,673,27,PAD,16);disc(x,673,9,SLOT,8,false)}
  poly([[303,632],[318,642],[418,508],[403,498]],METAL);                                  // tendeur
  poly([[135,553],[300,545],[300,560],[135,568]],FRAME);
  disc(135,560,115,METAL,30);disc(135,560,96,m18?FRAME:HULL,28);
  if(m18)for(let i=0;i<6;i++){const a=i*Math.PI/3,u=Math.cos(a),v=Math.sin(a);poly([[135-v*9,560+u*9],[135+u*98-v*9,560+v*98+u*9],[135+u*98+v*9,560+v*98-u*9],[135+v*9,560-u*9]],METAL,false)} // roue à six rayons
  disc(135,560,32,METAL,14);disc(135,560,12,SLOT,8,false);
  poly(circle(1,28,(u,v)=>[u,v]).map(([u,v],i)=>[1052+u*(i%2?80:96),580+v*(i%2?80:96)]),METAL);
  if(!m18)disc(1052,580,66,HULL,22);
  if(m18)for(let i=0;i<8;i++)disc(1052+44*Math.cos(i*Math.PI/4),580+44*Math.sin(i*Math.PI/4),13,BELT,8,false); // barbotin ajouré (pas en SLOT : dressTracks le prendrait pour un maillon peint)
  disc(1052,580,m18?22:32,METAL,14);disc(1052,580,m18?10:15,SLOT,8,false);
}

// Medium Mark C, en pixels de la coupe de 1918 (x retourné depuis l'avant ; 1,86 px par cm).
// Largeurs : vue de dessus (chenilles de 52 cm, 149 cm entre elles) ; habillage extérieur d'après photos.
const MC=()=>planKit(0,1464,624);
const MC_TRACK=[[77,302],[1025,300],[1437,475],[1464,520],[1452,565],[1377,600],[1097,624],[617,624],[377,598],[197,550],[80,488],[17,430],[0,378],[17,335]];
function planMedC(){
  const k=MC();
  tracksOf(k,MC_TRACK,138,235,240);
  part(0,0,0);k.prof([[110,420],[212,300],[1277,340],[1417,455],[1330,545],[330,545]],-137,137,HULL2);   // caisse basse, nez et arrière
  part(150,230,0);k.prof([[582,235],[1207,232],[1277,262],[1277,345],[582,345]],-132,132,HULL);          // capot moteur
  // Casemate avant à coins coupés, toit à deux pentes
  const cab=[[257,-90],[300,-118],[582,-118],[582,118],[300,118],[257,90]];
  part(-120,330,0);k.slab(cab,320,cab,150,HULL);
  for(const s of [-1,1])k.slab([[257,0],[257,s*90],[300,s*118],[582,s*118],[582,0]],150,[[270,0],[270,s*76],[306,s*98],[575,s*98],[575,0]],135,HULL2);
  k.prof([[212,300],[212,228],[257,228],[257,300]],-62,62,HULL);                                           // volet du pilote
  const q3=faces.length;k.lathe(517,12,135,44,88,44,HULL);k.lathe(517,12,88,48,80,40,HULL2);turn(q3,'Tourelleau de guet',k.at(517,0,0),[-180,180],'logique');                                     // tourelleau de guet
  part(200,340,0);k.prof([[672,235],[672,205],[762,205],[762,235]],-72,72,HULL2);                          // sortie d'air du radiateur
  // Pot d'échappement et tuyau, à gauche, le long de la pente arrière
  part(260,320,120);
  k.seg([835,195,42],[1117,240,42],24,GUN);k.seg([760,200,42],[835,195,42],11,GUN);
  k.seg([1117,240,42],[1285,262,44],11,GUN);k.seg([1285,262,44],[1432,455,78],11,GUN);
  // Rotules : deux à l'avant, une par flanc de la casemate (armées), une à l'arrière gauche (vide)
  for(const z of [-64,64]){part(-300,330,z*2);k.seg([262,196,z],[246,196,z],17,HULL2);k.gunTo([250,196,z],[188,198,z],7)}
  for(const s of [-1,1]){part(-100,340,s*260);k.seg([450,205,s*115],[450,205,s*131],18,HULL2);k.gunTo([450,205,s*127],[450,207,s*190],7)}
  part(300,300,80);k.seg([1275,292,106],[1290,292,106],15,HULL2);
  for(const z of [-122,122]){part(-320,200,z);k.seg([196,318,z],[182,318,z],13,GUN)}                       // phares
  return faces.splice(0);
}
// Medium Mark B, en pixels de la coupe d'époque (x retourné depuis l'avant ; 2,39 px par cm).
// Largeurs : vue de dessus d'époque ; habillage extérieur d'après photos (série à arceau, sans arme de sponson).
const MB=()=>planKit(0,1666,757);
const MB_TRACK=[[73,372],[303,335],[1063,350],[1593,550],[1648,580],[1666,630],[1653,680],[1583,712],[1463,722],[1063,757],[663,748],[463,730],[263,680],[163,630],[83,570],[18,490],[6,455],[23,410]];
function planMedB(){
  const k=MB();
  tracksOf(k,MB_TRACK,156,279,250);
  part(0,0,0);k.prof([[143,515],[303,345],[1073,350],[1343,450],[1343,630],[1100,652],[350,652]],-155,155,HULL2);  // caisse, nez et pont arrière
  part(200,230,0);k.prof([[708,350],[708,290],[1003,290],[1073,350]],-150,150,HULL);                                 // capot moteur
  // Casemate à pans, plus large que l'intervalle des chenilles
  const box=(w,f)=>[[338,-f],[420,-w],[708,-w],[708,w],[420,w],[338,f]];
  part(-100,330,0);k.slab(box(165,95),345,box(195,120),312,HULL2);k.slab(box(195,120),312,box(195,120),150,HULL);
  k.prof([[338,150],[708,155],[473,122]],-120,120,HULL2);                                                           // toit à deux pentes
  k.prof([[560,138],[640,140],[640,112],[560,112]],-45,45,HULL);                                                    // trappe de toit
  // Silencieux transversal et tuyau sur la pente arrière
  part(260,300,0);k.seg([1045,318,-110],[1045,318,55],30,GUN);k.seg([1060,318,-50],[1230,385,-50],12,GUN);k.seg([1230,385,-50],[1530,505,-50],12,GUN);
  // Rotules : deux de face et une par flanc (armées), une à l'arrière (vide)
  for(const z of [-65,65]){part(-300,320,z*2);k.seg([342,222,z],[326,222,z],19,HULL2);k.gunTo([330,222,z],[268,224,z],7)}
  for(const s of [-1,1]){part(-60,330,s*300);k.seg([548,232,s*192],[548,232,s*208],19,HULL2);k.gunTo([548,232,s*204],[548,234,s*270],7)}
  part(240,330,0);k.seg([706,235,0],[728,235,0],20,HULL2);
  for(const s of [-1,1]){part(-250,0,s*380);k.seg([55,495,s*296],[185,495,s*296],24,HULL2)}                            // tendeurs de chenille
  for(const s of [-1,1]){
    // Sponsons-portes, avec leur rotule sans arme
    const door=(x0,x1,x2,x3)=>[[x0,s*279],[x1,s*321],[x2,s*321],[x3,s*279]];
    part(0,0,s*470);k.slab(door(511,535,630,655),385,door(511,535,630,655),590,HULL);
    k.slab(door(511,535,630,655),590,door(530,556,610,636),640,HULL2);
    k.seg([583,455,s*318],[583,455,s*330],20,HULL2);
    // Arceau qui empêche l'arme de sponson de heurter la chenille
    part(0,260,s*330);
    const arc=[[400,345],[470,312],[583,300],[700,312],[775,348]];
    for(let i=0;i<4;i++)k.seg([...arc[i],s*272],[...arc[i+1],s*272],7,BELT);
  }
  return faces.splice(0);
}
// Automoteurs Saint-Chamond sur affût-chenilles, en pixels du plan du 194 (2× la capture ; x vers l'arrière).
// Le 220 et le 280 partagent ce châssis ; leur pièce est reconstituée d'après photos.
const SPG={scA:[-444,3130],sc220:[100,1245],sc280:[20,1325]};
const SK=id=>planKit(...SPG[id],590);
const SPG_TRACK=[[115,500],[135,440],[180,398],[250,380],[920,380],[990,400],[1035,450],[1040,500],[1000,545],[930,575],[860,590],[250,590],[170,570],[125,535]];
// Châssis décalé de dx : chenilles, caisse, plate-forme, queue relevée et garde-corps
function spgChassis(k,dx,rails){
  const X=p=>p.map(([x,y])=>[x+dx,y]);
  tracksOf(k,X(SPG_TRACK),127,233,240);
  part(0,0,0);k.prof(X([[150,355],[1000,355],[1000,520],[170,520]]),-120,120,HULL2);
  k.prof(X([[1000,355],[1310,355],[1295,405],[1095,505],[1000,520]]),-127,127,HULL);
  part(0,150,0);k.prof(X([[130,335],[1320,335],[1320,362],[130,362]]),-248,248,HULL);
  for(const s of [-1,1]){
    part(0,200,s*320);
    for(const x of rails)k.seg([x+dx,335,s*244],[x+dx,160,s*244],3.5,HULL2);
    k.seg([rails[0]+dx,160,s*244],[rails[rails.length-1]+dx,160,s*244],3.5,HULL2);
    part(0,0,s*240);for(const x of [250,610,930])k.seg([x+dx,345,s*243],[x+dx,455,s*243],9,HULL2);  // jambes de la plate-forme
  }
}
function planSPG(id){
  const k=SK(id),big=id!=='scA';
  spgChassis(k,0,[140,330,570,830,1050,1310]);
  // Flasques de l'affût et rampes de recul
  for(const s of [-1,1]){
    part(0,260,s*160);k.prof(big?[[250,265],[720,240],[735,335],[250,335]]:[[370,335],[420,125],[535,125],[560,335]],s*72,s*115,HULL2);
    if(big)k.prof([[490,265],[535,175],[600,175],[660,250]],s*50,s*72,HULL);
    part(-150,0,s*150);k.seg([180,335,s*103],[180,440,s*103],14,BELT);                          // vérins avant
    part(250,-100,s*150);k.seg([1160,420,s*103],[1235,550,s*103],16,BELT);                      // béquilles arrière
    k.prof([[1165,590],[1180,545],[1250,545],[1295,590]],s*72,s*135,HULL2);
    part(280,260,s*220);
    if(s>0)k.prof([[1180,200],[1250,175],[1290,335],[1180,335]],105,235,HULL);                   // coffre arrière gauche
    else k.seg([1220,260,-110],[1220,260,-238],75,HULL);                                         // tambour arrière droit
  }
  // Volant de pointage latéral et grue à obus (côté gauche)
  // Volant de pointage : sur la face extérieure de la joue gauche, au niveau du support des tourillons
  part(0,0,130);
  const [wx,wy,wr]=big?[560,290,46]:[478,255,72],wz=big?118:120;
  const wheel=circle(wr,12,(u,v)=>[wx+u,wy+v]);
  k.seg([wx,wy,big?100:115],[wx,wy,wz+22],10,BELT);                                          // axe depuis la joue
  wheel.forEach((a,i)=>k.seg([...a,wz+18],[...wheel[(i+1)%12],wz+18],6,BELT));
  for(let i=0;i<6;i++)k.seg([wx,wy,wz+18],[...wheel[i*2],wz+18],4,BELT);
  part(100,200,230);
  k.prof([[945,322],[1005,322],[1005,335],[945,335]],200,250,BELT);                                  // semelle sur le pont
  k.seg([975,335,225],[975,110,225],16,HULL2);k.seg([860,112,225],[1050,112,225],14,BELT);
  k.seg([975,112,225],[975,112,120],12,BELT);k.seg([975,290,225],[975,150,150],7,BELT);              // potence et jambe de force vers l'intérieur
  // Pièce entière : véhicule ouvert
  part(-100,430,0);
  if(id==='scA')fullWeapon('gpf194',k.at(-444,90,0),k.at(790,90,0));
  else{
    // [longueur, longueur devant les tourillons, site en degrés]
    const [len,front,deg]=id==='sc220'?[535,396,55]:[620,444,30];
    const a=deg*Math.PI/180,T=[560,185],at=d=>k.at(T[0]+d*Math.cos(a),T[1]+d*Math.sin(a),0);
    fullWeapon(id==='sc220'?'ob220':'mo280',at(-front),at(len-front),undefined,k.at(T[0],T[1],0)); // tourillons posés sur le palier des flasques
  }
  if(id==='scA'){
    // Véhicule à munitions (groupe électrogène), remorqué derrière
    const dx=1345;
    spgChassis(k,dx,[140,1310]);
    part(300,300,0);
    k.prof([[180+dx,100],[740+dx,100],[740+dx,335],[180+dx,335]],-200,200,HULL2);               // coffre à obus
    for(const x of [180,370,560,740])for(const s of [-1,1])k.seg([x+dx,335,s*206],[x+dx,70,s*206],8,BELT);
    k.prof([[1110+dx,70],[1230+dx,70],[1260+dx,335],[1090+dx,335]],-150,60,HULL);               // radiateur et poste de conduite
    k.prof([[900+dx,230],[1000+dx,230],[1000+dx,335],[900+dx,335]],60,180,HULL2);
    part(150,0,0);k.seg([1320,380,0],[130+dx,380,0],12,BELT);                                    // barre d'attelage
  }
  return faces.splice(0);
}
// Jeffery-Poplavko : relevé en pixels sur la photo de côté de Zolochiv (1917) agrandie ×3, retournée avant à gauche ;
// 1440 px = 4,52 m. Largeur 2 m ; plan et dessus d'après les photos plongeantes (reconstruction).
const JEP=()=>planKit(30,1440,722);
function planPoplavko(proto){
  const k=JEP(),{prof,loft,seg,gunTo}=k;
  part(0,-130,0);prof([[260,560],[1340,560],[1340,600],[260,600]],-90,90,BELT);
  for(const x of [488,1300]){
    seg([x,604,-260],[x,604,260],16,BELT);seg([x,604,-30],[x,604,30],40,BELT);
    for(const s of [-1,1]){part(0,0,s*260);roadWheel(k,x,604,118,s*232,s*296,'disc')}
  }
  // Caisse : nez fuyant, pan du conducteur, casemate aux flancs en deux pans, puis partie arrière basse et fermée
  part(0,150,0);
  loft([[92,200,200,440,450],[150,218,215,235,450],[440,262,255,215,450],[570,292,280,68,450],[690,318,307,68,450],[912,295,278,68,450]],HULL);
  part(330,100,0);loft([[912,288,235,300,450],[1470,255,200,335,450]],HULL);
  // Bas de caisse entre les roues, sous le nez et sous l'arrière
  part(0,0,0);
  prof([[92,450],[330,450],[330,650],[70,530]],-200,200,HULL2);
  loft([[130,205,205,540,560],[335,310,310,520,645]],HULL);                              // tôles évasées du nez aux garde-boue
  prof([[330,450],[912,450],[912,610],[700,662],[330,650]],-225,225,HULL2);
  prof([[912,450],[1470,450],[1440,520],[1130,640],[912,610]],-222,222,HULL2);
  for(const s of [-1,1]){
    part(0,0,s*330);
    prof([[640,450],[912,450],[912,605],[700,662],[640,655]],s*225,s*296,HULL);
    prof([[912,450],[1140,450],[1140,640],[912,610]],s*222,s*282,HULL);
    fender(k,[[335,645],[330,560],[370,480],[440,447],[540,480],[600,560],[640,655]],s*220,s*312);
    fender(k,[[1130,640],[1150,530],[1220,460],[1305,440],[1390,465],[1440,540]],s*215,s*306);
  }
  // Volet du radiateur, relevé sur le nez au-dessus de son ouverture ; capots de vision du conducteur
  part(-120,0,0);prof([[134,300],[102,419],[94,417],[126,298]],-130,130,SLOT);
  part(-250,0,0);
  if(proto)k.slab([[132,-160],[147,-160],[147,160],[132,160]],282,[[20,-90],[35,-90],[35,90],[20,90]],392,HULL2);   // volet en trapèze, pendu à ses charnières
  else prof([[132,278],[147,296],[-45,412],[-58,396]],-160,160,HULL2);
  part(-150,300,0);prof([[478,176],[512,137],[484,140],[464,162]],5,80,HULL2);prof([[492,160],[545,99],[524,101],[482,148]],95,165,HULL2);
  // Pan coupé de la porte droite : en volume, un trait peint serait rogné par la facette
  part(0,200,-260);seg([480,227,-264],[526,192,-274],3.5,BELT);seg([526,192,-274],[556,171,-280],3.5,BELT);
  // Volets d'embrasure à deux battants, en relief sur les flancs
  for(const [x,s,z] of [[630,1,297],[815,1,303],[780,-1,304]]){
    part(0,200,s*260);for(const d of [-42,16])prof([[x+d,139],[x+d+26,139],[x+d+26,201],[x+d,201]],s*(z-16),s*(z+10),HULL2);
  }
  // Deux Maxim : pan avant droit et flanc gauche
  part(-260,300,-150);gunTo([505,152,-110],[385,152,-110],7);
  part(-100,200,450);gunTo([630,170,292],[566,170,398],7);
  if(proto){
    // « Tcharodeï » : projecteur sur le toit et avant-bec en cornières pour franchir les barbelés
    part(-100,420,0);seg([615,70,0],[615,30,0],9,HULL2);seg([625,12,0],[585,12,0],36,HULL2);seg([585,12,0],[580,12,0],29,METAL);
    part(-450,0,0);
    for(const s of [-1,1]){seg([185,262,s*190],[-260,262,s*20],9,HULL2);seg([80,515,s*180],[-260,262,s*20],9,HULL2);seg([125,340,s*170],[-130,365,s*85],8,HULL2)}
    seg([-260,262,-24],[-260,262,24],11,BELT);
  }
  return faces.splice(0);
}
function buildExtra(m){
  if(m==='mkD')return buildMark('mk4',false);
  if(m==='a7M')return buildA7('a7');
  const drawn={sc1:()=>planSaint(false),sc2:()=>planSaint(true),fcm1a:()=>planFCM(false),fcm1a75:()=>planFCM(true),mk8:planMk8,scA:()=>planSPG('scA'),sc220:()=>planSPG('sc220'),sc280:()=>planSPG('sc280'),medB:planMedB,medC:planMedC,kw:planKW,lk2:()=>planLK(),strv21:()=>planLK(21),strv29:()=>planLK(29),strv21c:()=>planLK(37),lk1:planLK1,orion1:planOrion1,orion2:()=>planOrion2(false),orion2t:()=>planOrion2(true),f21:()=>planFiat(false),f30:()=>planFiat(true),f30m:()=>planFiat(false),rr14:()=>planRolls('rr14'),rr21i:planRollsIndian,pgAC:()=>planPeugeot(true),pgAM:()=>planPeugeot(false),a5p:planBussing,ev4:planEhrhardt,lzm:planLancia,lz1:planLancia1Z,wam:()=>planWhite(false),wam15:()=>planWhite(false,'steel'),wl50:()=>planWhite(true),wl80:planLaffly80,wh17:planWhiteUS,gc1:()=>planGunCarrier(false),gcg:()=>planGunCarrier(true),obs:planOberschlesien,rr20:()=>planRolls('rr20'),rr20a:()=>planRolls('rr20a'),rr24:()=>planRolls('rr24'),lanch:planLanchester,min14:()=>planMinerva(false),min37:()=>planMinerva(true),au2:planAustin2,au3:planAustin2,auPut:()=>planPutilov(false),auKeg:()=>planPutilov(true),c2:planC2,c2bis:()=>planC2('bis'),c2L:()=>planC2('L'),ford3:planFord,mk9:planMk9,gar:planGarford,garN:planGarford,jep:()=>planPoplavko(false),jepCh:()=>planPoplavko(true),tsar:planTsar,t18:()=>planT18(false),t1829:()=>planT18(false,false,false,true),t1830:()=>planT18(false,false,true),t1845:()=>planT18(false,true),t18m:()=>planT18(false,false,false,true,true),su18:()=>planT18(true)}[m];
  if(drawn)return drawn();
  BUILD[m]();
  return faces.splice(0);
}
// ---- Style dessin animé et détails peints sur les faces ----
// Un détail est un polygone dans le plan d'une face, placé juste après elle : l'arbre BSP conserve cet ordre.
const INK=[34,36,32],PAD=[118,120,116],SLOT=[62,64,62],PLATE=[1,1,1],RIVET=[2,2,2],METAL=[150,154,150],HOLE=[44,46,44];
const PALETTES={
  'Suède':[[104,110,78],[86,92,64],[66,68,62],[96,102,72],[150,120,80],[52,56,58]], // vert olive, choisi : teinte de service non sourcée // coque, coque sombre, chenille, flanc, bois, armes
  'Royaume-Uni':[[168,160,92],[142,136,78],[88,86,80],[156,149,86],[176,132,82],[66,70,76]],
  'France':[[126,160,140],[104,136,120],[82,86,86],[114,148,130],[178,138,90],[62,68,76]],
  'Allemagne':[[148,160,150],[124,136,128],[80,82,84],[136,148,138],[170,132,90],[60,64,72]],
  // gris-vert du Fiat 2000 présenté en 1934
  'fi34':[[118,132,108],[100,113,92],[84,84,78],[108,122,98],[168,122,78],[66,68,72]],
  'Italie':[[184,170,116],[158,144,96],[90,86,78],[172,158,106],[168,122,78],[66,68,72]],
  'États-Unis':[[128,134,88],[108,114,74],[80,82,74],[118,124,80],[170,128,80],[62,64,68]],
  'URSS':[[108,140,86],[90,118,72],[80,82,74],[98,128,78],[176,132,80],[58,62,66]],
  'Belgique':[[150,156,104],[128,134,86],[82,84,76],[138,144,94],[176,134,82],[62,66,70]],
  'Autriche-Hongrie':[[136,148,150],[114,126,128],[80,82,84],[124,136,138],[176,132,82],[62,66,70]],
  'Russie':[[112,156,96],[92,132,80],[82,84,78],[102,144,88],[180,134,80],[60,64,68]]
};
const FRAMED=['willie','mother','mk1','mk2','mk3','mk4','mark5','mk5s','mk5ss','mk6','mk7','mkD','a7U','medB','medC','scA','sc220','sc280','kw','whip'];

function inside(pt,poly,i,j){
  let sign=0;
  for(let k=0;k<poly.length;k++){
    const a=poly[k],b=poly[(k+1)%poly.length];
    const c=(b[i]-a[i])*(pt[j]-a[j])-(b[j]-a[j])*(pt[i]-a[i]);
    if(Math.abs(c)<1e-6)continue;
    if(sign&&Math.sign(c)!==sign)return false;
    sign=Math.sign(c);
  }
  return true;
}
const ngon=(r,n)=>circle(r,n,(u,v)=>[u,v]);
const rectangle=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
// Trappe ronde boulonnée : « put » pose une forme aux deux flancs
const hub=(put,x,y,r)=>{put(x,y,ngon(r,12),PLATE);put(x,y,ngon(r*.3,8),SLOT)};

// Roues dessinées en décalques : un disque régulier ou une roue dentée tourne, et avec lui tout ce qui est ensuite tracé dans son cercle
function spun(add){
  const wheels=[];
  return(base,pts,color,line,more)=>{
    const n=pts.length,c=[0,1].map(i=>pts.reduce((t,q)=>t+q[i],0)/n),d=pts.map(q=>Math.hypot(q[0]-c[0],q[1]-c[1])),hi=Math.max(...d);
    let spin=more?.spin;
    if(!spin){
      spin=wheels.find(w=>pts.every(q=>Math.hypot(q[0]-w[0],q[1]-w[1])<=w[2]*1.001));
      if(!spin&&n>=8&&Math.min(...d)>hi*.7){
        const a=pts.map(q=>Math.atan2(q[1]-c[1],q[0]-c[0])).sort((x,y)=>x-y).map((v,i,l)=>(l[(i+1)%n]-v+2*Math.PI)%(2*Math.PI));
        if(Math.max(...a)<Math.min(...a)*1.6)wheels.push(spin=[...c,hi]);
      }
    }
    add(base,pts,color,line,spin?{...more,spin}:more);
  };
}
function decorate(list,id){
  const extra=new Map();
  const add=(base,pts,color,line=true,more)=>{
    if(!extra.has(base))extra.set(base,[]);
    extra.get(base).push({pts,n:base.n,d:base.d,color,move:base.move,rig:base.rig,of:base,edge:pts.map(()=>line),decal:true,...more});
  };
  const framed=FRAMED.includes(id)||id==='mk8';
  for(const f of list){
    if(f.wheel){wheelDecor(f,add);
    }else if(f.track==='pad'){   // remplacés à l’affichage (dressTracks)
    }else if(f.track==='spokes'){
      // Roue en bois : jante, jour entre les rayons, moyeu
      const [cx,cy,z]=[0,1,2].map(i=>f.pts.reduce((t,p)=>t+p[i],0)/f.pts.length),r=Math.hypot(f.pts[0][0]-cx,f.pts[0][1]-cy);
      const disc=(q,color)=>add(f,ngon(r*q,20).map(([u,v])=>[cx+u,cy+v,z]),color);
      disc(.82,SLOT);
      for(let i=0;i<12;i++){const a=i*Math.PI/6,c=Math.cos(a),n=Math.sin(a),w=r*.045;add(f,[[cx-w*n,cy+w*c,z],[cx+r*.84*c-w*n,cy+r*.84*n+w*c,z],[cx+r*.84*c+w*n,cy+r*.84*n-w*c,z],[cx+w*n,cy-w*c,z]],WOOD,false)}
      disc(.24,WOOD);
    }else if(f.track==='cap'&&(id==='t18'||id==='t1829'||id==='t1830'||id==='t1845'||id==='t18m'||id==='su18')){
      t18Gear(f,spun(add),id==='t18m');
    }else if(f.track==='cap'&&isFT(id)){
      ftRunningGear(f,add,id.startsWith('m17'));
    }else if(f.track==='cap'&&(GEAR[id]||id==='f21'||id==='f30'||id==='f30m')){
      planGear(f,spun(add),id);
    }else if(f.track==='cap'){
      const wheels=spun(add);
      const xs=f.pts.map(p=>p[0]),ys=f.pts.map(p=>p[1]),z=f.pts[0][2];
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2,m=Math.min(30,hy*.28);
      const inner=f.pts.map(p=>[cx+(p[0]-cx)*(hx-m)/hx,cy+(p[1]-cy)*(hy-m)/hy,z]);
      wheels(f,inner,framed?PLATE:SLOT);
      const wheel=(x,y,r)=>{
        wheels(f,ngon(r,14).map(([u,v])=>[x+u,y+v,z]),framed?METAL:PAD);
        wheels(f,ngon(r*.32,10).map(([u,v])=>[x+u,y+v,z]),SLOT);
        // trous : sans eux la rotation d’un disque ne se voit pas
        for(let i=0;i<4;i++)wheels(f,ngon(r*.15,8).map(([u,v])=>[x+r*.64*Math.cos(i*Math.PI/2)+u,y+r*.64*Math.sin(i*Math.PI/2)+v,z]),SLOT);
      };
      if(framed){
        inner.forEach((p,i)=>{
          const q=inner[(i+1)%inner.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.floor(l/62);
          for(let k=0;k<n;k++){
            const t=(k+.5)/n,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;
            wheels(f,ngon(5,6).map(([u,v])=>[x+(cx-x)*.045+u,y+(cy-y)*.07+v,z]),RIVET,false);
          }
        });
      }else{
        const r=Math.min(hy*.38,hx*.14),n=Math.max(2,Math.floor((hx*2-2*m)/(r*2.5)));
        for(let k=0;k<n;k++){
          const x=x0+m+r*1.3+k*((x1-x0-2*m-r*2.6)/(n-1)),y=y0+m+r*.9,e=r*.8;
          // pas de galet qui déborde d'une chenille aux extrémités effilées
          if([[x-e,y],[x+e,y],[x,y-e]].every(p=>inside(p,f.pts,0,1)))wheel(x,y,e);
        }
      }
    }else if((f.color===HULL||f.color===HULL2)){
      // Rivets le long des arêtes des grandes plaques
      const c=[0,1,2].map(i=>f.pts.reduce((s,p)=>s+p[i],0)/f.pts.length);
      const drop=f.n.map(Math.abs).indexOf(Math.max(...f.n.map(Math.abs))),[i,j]=[0,1,2].filter(k=>k!==drop);
      f.pts.forEach((p,e)=>{
        const q=f.pts[(e+1)%f.pts.length],len=Math.hypot(...sub(q,p));
        if(!f.edge[e]||len<130)return;
        const u=sub(q,p).map(v=>v/len),v=cross(f.n,u),side=dot(v,sub(c,p))<0?-1:1;
        const n=Math.floor((len-30)/70);
        for(let k=0;k<n;k++){
          const t=(k+.5)*(len-30)/n+15;
          const o=p.map((w,m)=>w+u[m]*t+v[m]*side*13);
          if(!inside(o,f.pts,i,j))continue;
          add(f,ngon(4.5,6).map(([a,b])=>o.map((w,m)=>w+u[m]*a+v[m]*b)),RIVET,false);
        }
      });
    }
  }
  // Pose un détail sur la première face rencontrée depuis un côté : 'z+' 'z-' flancs, 'x-' avant, 'x+' arrière, 'y+' dessus
  const stamp=(dir,a,b,shape,color=HOLE)=>{
    const k='xyz'.indexOf(dir[0]),s=dir[1]==='+'?1:-1,[i,j]=k===0?[2,1]:k===1?[0,2]:[0,1];
    const pt=[0,0,0];
    pt[i]=k===0?a:a-720;pt[j]=k===1?b:260-b;
    let best=null,depth=-1e9;
    for(const f of list){
      if(f.track==='pad'||f.arm||f.color===GUN||f.n[k]*s<.3||!inside(pt,f.pts,i,j))continue;
      const h=(f.d-f.n[i]*pt[i]-f.n[j]*pt[j])/f.n[k];
      if(h*s>depth){depth=h*s;best=f}
    }
    if(!best)return;
    add(best,shape.map(([u,v])=>{
      const p=[0,0,0];p[i]=pt[i]+u;p[j]=pt[j]+v;
      p[k]=(best.d-best.n[i]*p[i]-best.n[j]*p[j])/best.n[k];return p;
    }),color);
  };
  details(id,stamp);
  return list.flatMap(f=>[f,...(extra.get(f)||[])]);
}

function details(id,stamp){
  if(AIR.has(id))return airDetails(id,stamp);
  if(CAMEL.has(id))return camelDetails(id,stamp);
  if(SPAD.has(id))return spadDetails(id,stamp);
  if(GOTHA.has(id))return gothaDetails(id,stamp);
  if(HP.has(id))return hpDetails(stamp);
  if(D7.has(id))return d7Details(id,stamp);
  if(D3.has(id))return d3Details(stamp,id);
  if(N17.has(id))return n17Details(id,stamp);
  if(planDetails(id,stamp))return;
  const flanks=(x,y,shape,color)=>{stamp('z+',x,y,shape,color);stamp('z-',x,y,shape,color)};
  const slit=(x,y,w=34)=>flanks(x,y,rectangle(w,11));
  const door=(x,y,w,h)=>{flanks(x,y,rectangle(w,h),PLATE);flanks(x+w*.3,y,ngon(6,8),SLOT);flanks(x,y-h*.28,rectangle(w*.45,9))};
  const hatch=(x,z,w,h)=>{stamp('y+',x,z,rectangle(w,h),PLATE);stamp('y+',x+w*.3,z,rectangle(7,h*.3),SLOT)};
  const eye=(dir,z,y,w=34,h=13)=>stamp(dir,z,y,rectangle(w,h));
  if(['mother','mk1','mk2','mk3','mk4','mark5','mk5s','mk5ss','mkD'].includes(id)){
    const two=id==='mk5ss',star=id==='mk5s'||two,five=id==='mark5'||star,L=star?330:0;
    // Cabine de conduite : deux volets (de tailles différentes sur le Mark V)
    stamp('x-',-48,95,rectangle(five?62:48,42),PLATE);stamp('x-',58,95,rectangle(48,42),PLATE);
    eye('x-',-48,90,36,9);eye('x-',58,90,28,9);
    slit(290,100);slit(360,100);
    hatch(320,0,80,100);hatch(560,40,100,70);
    if(five){
      slit(790+L,60);slit(850+L,60);
      if(!two)for(let k=0;k<8;k++)flanks(1127+L,286+k*16,rectangle(128,7),PAD);
      hub(flanks,955,330,30);
    }else hub(flanks,1050,300,24);
    hub(flanks,95,200,26);hub(flanks,1390+L,420,34);hub(flanks,1300+L,370,24);
    slit(560,175);slit(720,175);
    if(five||id==='mk4'||id==='mkD'){door(560,355,120,90);door(730,355,120,90)}
    if(star)door(990,275,130,200);
  }else if(id==='willie'){
    slit(215,80,18);slit(450,85,18);slit(560,85,18);
    door(660,140,130,110);
    hub(flanks,560,336,18);hub(flanks,815,330,22);hub(flanks,905,330,22);
    flanks(385,335,rectangle(225,50),SLOT);flanks(675,335,rectangle(170,50),SLOT);
    eye('x-',-65,90,56,44);eye('x-',65,90,56,44);
  }else if(isFT(id)){
    const X=x=>x*FTK,Y=y=>580-(335-y)*FTK,Z=z=>z*FTK;
    if(id!=='ft75c'){
    stamp('x-',Z(0),Y(143),rectangle(36,11));                                   // volet du pilote
    for(const s of [-1,1]){stamp('x-',Z(s*48),Y(143),rectangle(30,9));stamp('x-',Z(s*13),Y(184),rectangle(9,34))}
    if(id.startsWith('m17'))for(const s of [-1,1])stamp('x-',Z(s*30),Y(160),rectangle(20,8)); // fentes en plus
    }
    stamp('x+',Z(0),Y(215),rectangle(110,170),PLATE);                           // porte arrière
    if(id==='ft31'||id==='ftR'||id==='ftOc'){stamp('z+',X(466),Y(150),circle(52,18,(u,v)=>[u,v]),SLOT);stamp('z+',X(466),Y(150),circle(30,14,(u,v)=>[u,v]),METAL)}
    if(id==='ft75c')flanks(X(362),Y(0),rectangle(40,11));
    else if(id!=='ftTSF'&&id!=='m17tsf')flanks(X(262),Y(id==='ft75'?55:88),rectangle(40,10));
    else flanks(X(250),Y(90),rectangle(55,12));
    const rear=id==='m17a1'?520:478;
    for(let k=0;k<4;k++)stamp('y+',X(rear+k*10),Z(48),rectangle(10,70),SLOT);    // persiennes du moteur
    for(let k=0;k<4;k++)stamp('y+',X(rear+k*10),Z(-48),rectangle(10,70),SLOT);
    stamp('z+',X(260),Y(133),rectangle(110,14),PLATE);
  }else if(id==='a7'||id==='a7F'||id==='a7M'){
    const S=2,at=(x,y)=>[x*S,580-y*S];
    door(...at(365,165),110,190);
    for(const x of [170,560])door(...at(x,150),90,80);
    for(const x of [210,310,420,520])slit(...at(x,215));
    for(const x of [315,365,415])slit(...at(x,292),30);
    for(const z of [-50,50])stamp('x-',z*S,at(0,235)[1],rectangle(48,13));
    hatch(at(190,0)[0],0,90,110);hatch(at(540,0)[0],0,90,110);
  }else if(id==='a7U'){
    flanks(470,10,ngon(17,12),SLOT);   // un sabord par flanc
    eye('x-',-60,0);eye('x-',60,0);
    hub(flanks,1330,420,32);hub(flanks,180,240,28);door(500,330,130,150);
  }else if(id==='a7L'){
    for(let x=190;x<=1260;x+=153)flanks(x,276,rectangle(12,180),SLOT);
  }else{
    // Autres véhicules : [longueur en cm, portes [x,y,l,h], fentes [x,y], trappes [x,z]]
    const T={
      sch:[632,[],[[200,195],[330,195],[520,195]],[[330,0]]],
      sc1:[890,[[390,135,80,100]],[[240,185],[320,185],[640,185]],[[500,0]]],
      sc2:[890,[[390,135,80,100]],[[240,185],[320,185],[640,185]],[]],
      whip:[609,[],[[360,240],[430,240]],[]],
      lk2:[510,[[360,150,70,70]],[[280,205],[420,205],[100,135]],[[130,0],[350,0]]],
      kw:[1298,[[300,200,90,100],[1000,200,90,100]],[[520,278],[920,278],[200,220],[1100,220]],[[330,0],[760,0]]]
    }[id.startsWith('strv')?'lk2':id];
    if(!T)return;
    const [len,doors,slits,hatches]=T,S=1500/len;
    // Goulottes à boue sur les flancs du Whippet
    if(id==='whip'){
      const X=px=>(167-px)*3.91*S,Y=py=>580-(71-py)*3.91*S,u=3.91*S;
      for(const py of [33.5,35.7,37.9]){flanks(X(120),Y(py),rectangle(6*u,1.1*u),SLOT);flanks(X(136),Y(py),rectangle(17*u,1.1*u),SLOT)} // persiennes
      flanks(X(103),Y(33.5),rectangle(15*u,6*u),PLATE);flanks(X(103),Y(32),rectangle(9*u,1.2*u),SLOT);   // coffre
      stamp('x-',0,580-115*S,rectangle(34*S,70*S),SLOT);          // radiateur
      // regards de tir : volet couleur caisse percé d'une fente
      flanks(X(70),Y(16.7),ngon(1.8*u,10),PLATE);flanks(X(70),Y(16.7),rectangle(2*u,.7*u),SLOT);
      stamp('x+',-52*S,580-222*S,ngon(7*S,10),PLATE);stamp('x+',-52*S,580-222*S,rectangle(8*S,3*S),SLOT);
      // porte arrière, sa trappe et sa rotule
      stamp('x+',30*S,580-190*S,rectangle(64*S,110*S),SLOT);stamp('x+',30*S,580-190*S,rectangle(58*S,104*S),PLATE);stamp('x+',30*S,580-151*S,rectangle(28*S,36*S),SLOT);
      // face avant, moitié droite : joint en biais et volet du pilote
      stamp('x-',-23*S,580-204*S,[[-23*S,12*S],[23*S,-6*S],[23*S,-10*S],[-23*S,8*S]],SLOT);
      stamp('x-',-23*S,580-232*S,rectangle(40*S,14*S),PLATE);
      for(let k=0;k<4;k++)for(const z of [-30,30])stamp('y+',(486+k*13)*S,z*S,rectangle(5*S,46*S),SLOT); // grilles arrière
    }
    if(id==='sch'){
      const X=px=>(1215-px)*.529*S,Y=py=>580-(480-py)*.529*S;
      for(const px of [300,330,572,760])flanks(X(px),Y(158),rectangle(5,Y(255)-Y(62)),SLOT);   // joints
      flanks(X(480),Y(112),rectangle(52,30),PLATE);flanks(X(480),Y(112),rectangle(34,7));      // volet de visée
      for(let k=0;k<5;k++)stamp('x-',0,Y(150+k*17),rectangle(300-k*26,8),SLOT);                // grille avant
      for(const z of [-36,36]){stamp('x+',z*S,Y(158),rectangle(62*S,88*S),PLATE);stamp('x+',z*S*.35,Y(165),rectangle(10,50),SLOT)}
      for(const px of [420,610])stamp('y+',X(px),0,rectangle(170,120),PLATE);                  // trappes de toit
    }
    for(const [x,y,w,h] of doors)door(x*S,580-y*S,w*S,h*S);
    for(const [x,y] of slits)slit(x*S,580-y*S);
    for(const [x,z] of hatches)hatch(x*S,z*S,90,100);
    if(id!=='whip'&&id!=='fi2'&&id!=='fi34')for(const z of [-28,28])stamp('x-',z*S,580-({sch:180,sc1:170,sc2:170,whip:130,lk2:140,strv21:140,strv29:140,strv21c:140,kw:225}[id])*S,rectangle(30,11));
  }
}

// Embrasure : trou sombre dans la plaque, autour de la rotule, assez large pour le débattement de l'arme (après réduction des collisions).
// shortcut: demi-axes = rotule + écart du tube au plan de la plaque ; centré sur la rotule même si la plage est asymétrique
function openings(list){
  const plates=list.filter(f=>!f.arm&&!f.decal&&!f.wheel&&f.pts.length>2);
  for(const j of list.joints){
    if(!j.mount||!j.yaw)continue;
    const {base,d,R,dp}=j.mount,dn=d.map(v=>v/Math.hypot(...d));
    // plaque de la rotule : au plus une demi-rotule devant elle, ou jusqu à 60 derrière (rotule dessinée à l'intérieur, le tube traverse la plaque) ; le point tombe dans son contour
    // 2e passe : paroi sur laquelle la rotule est posée, tube parallèle (mitrailleuse de flanc tirant vers l'avant)
    let best=null,bestGap=Infinity;
    for(const minAl of [.5,-.2])for(const f of best?[]:plates){
      if(dot(f.n,dn)<minAl)continue;
      const off=dot(f.n,base)-f.d;
      if(off>=Math.max(R*.6+3,25)||off<-60||Math.abs(off)>=bestGap)continue;
      const c=base.map((v,i)=>v-f.n[i]*off);
      // sens de parcours du contour par rapport à la normale : le test d'intérieur en dépend
      const wind=Math.sign(f.pts.reduce((t,p,i)=>t+dot(cross(p,f.pts[(i+1)%f.pts.length]),f.n),0))||1;
      if(f.pts.every((p,i)=>wind*dot(cross(sub(f.pts[(i+1)%f.pts.length],p),sub(c,p)),f.n)>=-R*.5*Math.hypot(...sub(f.pts[(i+1)%f.pts.length],p)))){best={f,c,off};bestGap=Math.abs(off)}
    }
    if(!best){if(j.yawSrc==='logique'){j.yaw=null;j.src=srcOf(j)} continue} // pas de plaque percée : pas de direction inventée
    const {f,c,off}=best,right=cross([0,1,0],f.n),lr=Math.hypot(...right)||1,r=right.map(v=>v/lr),u=cross(f.n,r);
    // Le tube, en balayant, déplace son axe de (distance rotule-plaque) × tan(angle) : le trou couvre ce balayage autour de la boule
    const tan=deg=>Math.tan(Math.min(deg,75)*Math.PI/180),sw=Math.max(...j.yaw.map(Math.abs)),dist=Math.max(Math.abs(off),dp);
    const ball=R*1.15,cap=v=>Math.min(v,ball*3),a=cap(ball+dist*tan(sw)),b=cap(ball+dist*tan(j.pitch?Math.max(...j.pitch.map(v=>Math.abs(v-j.rest))):0)); // plafond : au-delà, un masque couvrirait le reste
    const ring=(ka,kb,n=16)=>circle(1,n,(x,y)=>c.map((v,i)=>v+r[i]*x*a*ka+u[i]*y*b*kb));
    const put=(pts,color)=>list.push({pts,n:f.n,d:f.d,color,move:f.move,rig:f.rig,of:f,edge:pts.map(()=>color===METAL),decal:true});
    put(ring(1.22,1.22),METAL);                                      // liseré : cadre rapporté autour de l'embrasure
    put(ring(1,1),HOLE);                                             // ouverture
    for(let k=0;k<8;k++){const t=(k+.5)/8*2*Math.PI,x=Math.cos(t)*1.11,y=Math.sin(t)*1.11;            // boulons du cadre
      put(circle(1,6,(p,q)=>c.map((v,i)=>v+r[i]*(x*a+p*2.2)+u[i]*(y*b+q*2.2))),SLOT)}
    j.opening=true;
  }
  return list;
}

// ---- Aéronefs : triplan Fokker Dr.I (cm : x depuis l'hélice vers la queue, y depuis le sol, z latéral) ----
// Silhouette relevée sur les dessins d'époque (plans/historique/fokker-dr1), échelle tirée des cotes 7,60 × 5,80 m
// qu'ils portent ; envergure et longueur modernes : 7,19 × 5,77 m. Les cordes et les envergures médiane et basse sont mesurées sur ces dessins.
const AIR=new Set(['dr1','redbaron']);
const SEAT=[84,62,44],LINEN=[206,192,152],RED=[176,28,26],AIRWOOD=[154,108,64],ALU=[170,174,176],CROSSBLACK=[26,26,26],CROSSWHITE=[238,236,228];
const AIRFOIL=[[0,0],[1,0],[1,.08],[.7,.6],[.3,1],[.08,.85],[0,.4]]; // profil d'aile : x en part de corde, y en part d'épaisseur
// Dr.I : peinture d'usine en traînées olive sur le dessus, bleu clair dessous, champs des croix restés en toile
const STREAKS=[[108,108,64],[90,94,54],[118,112,70],[82,88,52]],SKYBLUE=[150,184,192];
function buildAir(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580);
  const red=id==='redbaron',cowl=red?RED:[112,112,86],skin=red?RED:STREAKS[0];
  const paint=(n,i,field,under)=>{for(const f of faces.slice(n)){
    if(red){f.color=RED;continue}
    f.color=f.n[1]<-.6?(field==='under'?LINEN:SKYBLUE):field==='side'&&Math.abs(f.n[2])>.6||field==='top'&&f.n[1]>.6?LINEN:STREAKS[(i*7+3)%11%4];
  }};
  // Découpe en traînées : tous les « step », sans couper un champ de croix
  const cuts=(x0,x1,step,field)=>{const out=[x0,x1,...(field||[]).filter(v=>v>x0&&v<x1)];
    for(let x=x0+step;x<x1-step/2;x+=step)if(!field||x<field[0]||x>field[1])out.push(x);
    return[...new Set(out)].sort((a,b)=>a-b)};
  // Fuselage : tronçons convexes entre sections [x, largeur, haut, bas]
  const sec=(x,w,yt,yb)=>{const ym=yb+(yt-yb)*.85;return[[-w/2,yb],[w/2,yb],[w/2,ym],[w/4,yt],[-w/4,yt],[-w/2,ym]].map(([z,y])=>D(x,y,z))};
  const FUS0=[[60,62,188,118],[140,64,186,112],[210,56,182,114],[270,42,179,117],[420,20,165,124],[520,3,152,130]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const field=[275,345],xs=[...new Set([...FUS0.map(q=>q[0]),150,156,209,215,...cuts(60,520,17,field)])].filter(x=>!(x>field[0]&&x<field[1]&&x!==270)).sort((a,b)=>a-b);
  part(0,0,0);
  for(let i=0;i<xs.length-1;i++){
    const a=at(xs[i]),b=at(xs[i+1]),n=faces.length,inField=a[0]>=270&&b[0]<=345?'side':0;
    if(a[0]<156||a[0]>=209){solid(sec(...a),sec(...b),skin);paint(n,i,inField);continue}
    // Poste de pilotage : plancher, deux parois (le dessus reste ouvert) et fond de cuir
    solid(sec(a[0],a[1],128,a[3]),sec(b[0],b[1],128,b[3]),skin);
    for(const sg of [-1,1]){
      const wall=([x,W,yt,yb])=>[[20,128],[W/2,128],[W/2,yb+(yt-yb)*.85],[W/2-6,yt],[20,yt]].map(([z,y])=>D(x,y,sg*z));
      solid(wall(a),wall(b),skin);
    }
    paint(n,i);
    k.slab(k.rect(a[0],b[0],20),128,k.rect(a[0],b[0],20),130,SEAT);
  }
  // Bord rembourré du poste
  if(!red)for(const s of [-1,1])k.seg([156,184,s*24],[209,181,s*23],3,SEAT);
  // Capot en fer à cheval ouvert en bas : le moteur rotatif (9 cylindres) se voit
  part(-40,0,0);
  const arc=(x0,x1,r0,r1,from,to,n,col)=>{for(let i=0;i<n;i++){
    const t0=from+(to-from)*i/n,t1=from+(to-from)*(i+1)/n,q=(x,r,t)=>D(x,157+r*Math.cos(t),r*Math.sin(t));
    solid([q(x0,r0,t0),q(x0,r1,t0),q(x0,r1,t1),q(x0,r0,t1)],[q(x1,r0,t0),q(x1,r1,t0),q(x1,r1,t1),q(x1,r0,t1)],col)}};
  const open=Math.PI*.69;
  arc(13,58,29,33,-open,open,16,cowl);           // flancs et dessus
  arc(7,13,28,31,-open,open,16,cowl);            // lèvre arrondie
  arc(9,12,8,28,-Math.PI/2,Math.PI/2,10,cowl);   // face avant : demi-disque supérieur
  solid(circle(33,16,(u,v)=>D(58,157+u,v)),circle(31,16,(u,v)=>D(63,157+u,v)),cowl);   // cloison pare-feu
  for(let i=0;i<9;i++){const t=(i+.5)/9*2*Math.PI;k.seg([30,157+9*Math.cos(t),9*Math.sin(t)],[30,157+26*Math.cos(t),26*Math.sin(t)],4.5,CYL)}
  solid(circle(10,12,(u,v)=>D(24,157+u,v)),circle(10,12,(u,v)=>D(40,157+u,v)),DARK);
  solid(circle(7,10,(u,v)=>D(-6,157+u,v)),circle(7,10,(u,v)=>D(26,157+u,v)),ALU);
  const blade=[[129,-4],[129,4],[75,11],[14,6],[-14,6],[-75,11],[-129,4],[-129,-4],[-75,-11],[-14,-6],[14,-6],[75,-11]];
  propel(()=>solid(blade.map(([y,z])=>D(-4,157+y,z)),blade.map(([y,z])=>D(-1,157+y,z)),WALNUT));
  // Trois ailes, en bandes de traînées
  const foil=(x0,y0,c,t,z,s=1)=>AIRFOIL.map(([u,v])=>D(x0+c*(.5+(u-.5)*s),y0+v*t*s,z));
  const wing=(x0,y0,c,t,half,lift,gap=0,mark,fz)=>{
    part(0,lift,0);
    const m=half*.9;
    for(const s of [-1,1]){
      const zs=cuts(gap,m,21,fz);
      for(let i=0;i<zs.length-1;i++){const n=faces.length;solid(foil(x0,y0,c,t,s*zs[i]),foil(x0,y0,c,t,s*zs[i+1]),skin);
        paint(n,i+(s>0?5:0),fz&&zs[i]>=fz[0]&&zs[i+1]<=fz[1]?mark:0)}
      const n=faces.length;solid(foil(x0,y0,c,t,s*m),foil(x0,y0,c,t,s*half,.7),skin);paint(n,s+3);
    }
  };
  wing(65,250,113,12,332,90,0,'top',[200,290]);   // aile supérieure (les cornes d’aileron vont jusqu’à 359,5)
  wing(90,178,108,10,311.5,45,34);                  // aile médiane
  wing(104,107,108,8,271,-55,0,'under',[180,246]);    // aile inférieure (envergure mesurée sur le dessin)
  part(0,90,0);
  for(const s of [-1,1]){const horn=[[126,318],[186,318],[186,359.5],[126,359.5]].map(([x,z])=>[x,s*z]);if(s<0)horn.reverse();const n=faces.length;k.slab(horn,249,horn,253,skin);paint(n,2)}   // ailerons à corne débordante
  part(0,-55,0);
  for(const s of [-1,1]){k.seg([122,106,s*250],[146,88,s*256],2,WALNUT);k.seg([146,88,s*256],[178,105,s*250],2,WALNUT)}   // patins de bout d’aile
  // Mâts : une large lame entre les plans, cabane
  const st=(a,b,r=2.4,col=DARK)=>k.seg(a,b,r,col);
  part(0,70,0);
  for(const s of [-1,1]){
    const z=s*246;
    k.prof([[88,262],[104,262],[147,108],[131,108]],z-1.5,z+1.5,cowl);
    st([80,186,s*30],[84,252,s*82]);
    st([150,186,s*30],[130,252,s*82]);
    st([92,186,s*30],[130,252,s*82],1.8);
  }
  // Train : jambes en V, essieu dans une petite aile, roues à pneus noirs
  part(0,-30,0);
  for(const s of [-1,1]){
    st([52,118,s*22],[76,40,s*75],2.6);
    st([160,108,s*22],[84,40,s*75],2.6);
    for(const [z0,z1,r,col] of [[72,80,35,BLACKTYRE],[71,81,28,cowl],[69,83,6,ALU]])
      solid(circle(r,20,(u,v)=>D(78+u,35+v,s*z0)),circle(r,20,(u,v)=>D(78+u,35+v,s*z1)),col);
  }
  const axle=[[52,37],[60,43],[100,39],[108,36],[60,32]].map(([x,y])=>[x,y]);
  {const n=faces.length;k.prof(axle,-72,72,skin);paint(n,1)}
  // Empennage, haubans de la profondeur et béquille
  part(60,0,0);
  const TAIL=[[412,0],[520,-138],[548,-120],[560,-60],[568,0],[560,60],[548,120],[520,138]];
  {const n=faces.length;k.slab(TAIL,156,TAIL,160,skin);paint(n,2)}
  k.prof([[522,132],[555,140],[574,162],[578,190],[566,214],[545,223],[522,214],[510,192]],-1.2,1.2,LINEN);   // gouverne blanche, jusqu’au bas de l’étambot
  for(const s of [-1,1])st([505,130,0],[525,156,s*80],1.6);
  st([505,128,0],[525,108,0],2.4,WALNUT);
  // Pilote assis derrière l'aile, mains sur le manche, jambes vers le palonnier
  part(0,40,0);
  const nat='Allemagne',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to));
  makePerson(n=>n*S,outfit(nat,era,'Aviateur'))(D(186,134,0),D(184,184,0),[-1,0],[[D(150,146,10),D(122,124,10)],[D(150,146,-10),D(122,124,-10)]],[D(162,154,6),D(162,154,-6)]);
  // Deux LMG 08/15 sur le dessus du fuselage, fixes
  part(0,0,0);
  for(const s of [-1,1])fullWeapon('lmg0815',D(70,190,s*9),D(155,190,s*9));
  return faces.splice(0);
}
// Croix noires à liseré blanc (forme simplifiée) : ailes, flancs et gouvernail
function airDetails(id,stamp){
  const X=(dir,a,b,r)=>id==='redbaron'?balken(stamp,dir,a,b,r):pattee(stamp,dir,a,b,r);
  const S=1500/580,u=cm=>cm*S;
  for(const s of [-1,1]){
    X('y+',u(121),s*u(245),u(40));            // dessus de l'aile supérieure
    X('y-',u(158),s*u(213),u(30));            // dessous de l'aile inférieure
  }
  for(const d of ['z+','z-']){X(d,u(310),580-u(148),u(27));X(d,u(540),580-u(186),u(28))}   // fuselage et gouvernail
  for(const s of [-1,1])stamp('x-',s*u(17),580-u(166),ngon(u(5),10),SLOT);                  // ouïes du capot
  for(const s of [-1,1]){for(let z=236;z<318;z+=9)stamp('y+',u(150),s*u(z+4.5),rectangle(u(2),u(9.4)),SLOT);stamp('y+',u(528),s*u(62),rectangle(u(2),u(118)),SLOT)}   // charnières
  return true;
}
// Croix pattée : quatre bras évasés, liseré blanc
function pattee(stamp,dir,a,b,r){
  for(const [col,q,w0,w1] of [[CROSSWHITE,1.14,.3,.55],[CROSSBLACK,1,.17,.42]])
    for(const [c,s] of [[1,0],[0,1],[-1,0],[0,-1]])
      stamp(dir,a,b,[[0,-w0],[1,-w1],[1,w1],[0,w0]].map(([x,y])=>[(x*c-y*s)*r*q,(x*s+y*c)*r*q]),col);
}

// ---- Sopwith Camel (mêmes unités que le Dr.I) ----
// F.1 relevée sur le plan plans/moderne/sopwith-camel/camel-f1.jpg ; 2F.1 : envergure du schéma de réglage de 1918 (plans/historique/sopwith-camel).
// Les quatre autres versions sont déduites de la F.1 d'après les descriptions : aucun plan d'elles.
const CAMEL=new Set(['camel','camel2f','camelComic','camelTaper','camelTF1','camelTrainer']);
const PC10=[96,74,38],DOPED=[214,202,164],WOODRED=[150,66,14],STRUT=[185,140,35],TYRE=[142,128,106],CYL=[120,120,120],DARK=[52,52,54],
  RBLUE=[68,88,112],RWHITE=[236,236,232],RRED=[196,52,36];
function buildCamel(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580);
  const comic=id==='camelComic',taper=id==='camelTaper',tf=id==='camelTF1',trainer=id==='camelTrainer',ship=id==='camel2f';
  const ring=(x,y,r,n=14)=>circle(r,n,(u,v)=>D(x,y+u,v));
  // Fuselage : tronçons entre sections [x, largeur, haut, bas], ouverts au droit des postes de pilotage
  const FUS0=[[56,90,204,105],[135,66,213,108],[250,60,205,109],[330,52,197,116],[464,16,177,128],[513,3,172,134]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const sec=([x,w,yt,yb],top=yt)=>{const ym=Math.min(top,yb+(yt-yb)*.85);return[[-w/2,yb],[w/2,yb],[w/2,ym],[w/4,top],[-w/4,top],[-w/2,ym]].map(([z,y])=>D(x,y,z))};
  const holes=comic?[[164,218]]:trainer?[[136,184],[222,278]]:[[136,190]];
  const cuts=[...new Set([...FUS0.map(q=>q[0]),...holes.flat(),110])].sort((a,b)=>a-b);   // 110 : fin des tôles de capotage
  part(0,0,0);
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]),skin=a[0]<110?ALU:a[0]<135?WOODRED:PC10;
    if(!holes.some(h=>a[0]>=h[0]&&a[0]<h[1])){solid(sec(a),sec(b),skin);continue}
    solid(sec(a,132),sec(b,132),PC10);
    for(const sg of [-1,1]){
      const wall=([x,W,yt,yb])=>[[18,132],[W/2,132],[W/2,yb+(yt-yb)*.85],[W/2-5,yt],[18,yt]].map(([z,y])=>D(x,y,sg*z));
      solid(wall(a),wall(b),WOODRED);
    }
    k.slab(k.rect(a[0],b[0],18),132,k.rect(a[0],b[0],18),134,SEAT);
  }
  if(!trainer&&!comic&&!tf)k.prof([[95,205],[136,212],[136,220],[112,218]],-24,24,ALU);   // bosse des culasses
  // Capot ouvert à l'avant, moteur rotatif à 9 cylindres, hélice bipale
  part(-40,0,0);
  solid(ring(16,151,52),ring(56,151,50),ALU);
  solid(ring(15,151,39),ring(16,151,39),DARK);
  for(let i=0;i<9;i++){const t=i/9*2*Math.PI;k.seg([13,151+10*Math.cos(t),10*Math.sin(t)],[13,151+36*Math.cos(t),36*Math.sin(t)],4,CYL)}
  solid(ring(5,151,9,10),ring(15,151,9,10),ALU);
  const blade=[[130,-5],[130,5],[60,12],[-60,12],[-130,5],[-130,-5],[-60,-12],[60,-12]];
  propel(()=>solid(blade.map(([y,z])=>D(2,151+y,z)),blade.map(([y,z])=>D(6,151+y,z)),WOODRED));
  // Ailes : supérieure à plat, inférieure avec dièdre ; dessus kaki, dessous en toile claire
  const half=ship?410:427;
  const foil=(x0,y,c,z,s=1)=>AIRFOIL.map(([u,v])=>D(x0+c*(.5+(u-.5)*s),y+v*11*s,z));
  const panel=(A,B)=>{const n=faces.length;solid(A,B,PC10);for(const f of faces.slice(n))if(f.n[1]<-.6)f.color=DOPED};
  // chord(z) : [bord d'attaque, corde] ; la version à ailes effilées s'amincit vers les bouts
  const wing=(x0,y,z0,lift)=>{
    part(0,lift,0);
    const chord=z=>taper?[x0-8+28*z/half,156-56*z/half]:[x0,140],Y=z=>y(z);
    for(const s of [-1,1]){
      const end=half-27,[a0,c0]=chord(z0),[a1,c1]=chord(end);
      panel(foil(a0,Y(z0),c0,s*z0),foil(a1,Y(end),c1,s*end));
      panel(foil(a1,Y(end),c1,s*end),foil(a1,Y(half-12),c1,s*(half-12),.88));
      panel(foil(a1,Y(half-12),c1,s*(half-12),.88),foil(a1,Y(half),c1,s*half,.6));
    }
  };
  const lowY=z=>106+Math.max(0,z-33)*38/394;
  wing(50,()=>260,37,90);
  panel(foil(taper?42:50,260,taper?114:103,-37),foil(taper?42:50,260,taper?114:103,37));   // section centrale échancrée devant le pilote
  wing(97,lowY,33,-55);
  panel(foil(97,106,140,-33),foil(97,106,140,33));
  // Mâts et haubans
  const st=(a,b,r=2.6,col=STRUT)=>k.seg(a,b,r,col);
  part(0,60,0);
  for(const s of [-1,1]){
    const z=s*(half-133);
    if(taper)k.prof([[128,lowY(Math.abs(z))+10],[160,lowY(Math.abs(z))+10],[108,261],[76,261]],z-1.5,z+1.5,STRUT);
    else{st([65,262,z],[113,lowY(Math.abs(z))+9,z]);st([136,262,z],[189,lowY(Math.abs(z))+9,z])}
    st([63,262,s*72],[65,204,s*34]);st([137,262,s*72],[150,212,s*34]);                       // cabane
     
  }
  // Train : deux jambes en V, essieu, roues pleines
  part(0,-30,0);
  for(const s of [-1,1]){
    st([60,110,s*33],[80,36,s*58],taper?4.5:2.8);st([158,110,s*33],[102,36,s*58],taper?4.5:2.8);
    for(const [z0,z1,r,col] of [[62,73,36,TYRE],[61,74,27,PC10]])
      solid(circle(r,20,(u,v)=>D(91+u,36+v,s*z0)),circle(r,20,(u,v)=>D(91+u,36+v,s*z1)),col);
  }
  st([91,36,-70],[91,36,70],3,PC10);
  // Empennage : plan fixe, dérive, gouvernail tricolore, béquille
  part(60,0,0);
  const TAIL=[[452,-15],[457,-52],[483,-55],[512,-57],[546,-56],[557,-48],[558,-16],[551,0],[558,16],[557,48],[546,56],[512,57],[483,55],[457,52],[452,15]]
    .map(([x,z])=>[x,z*2.08]);
  for(const s of [-1,1]){const h=TAIL.filter(q=>q[1]*s>0);h.push([551,0],[452,0]);k.slab(h,169,h,172,PC10)}
  k.prof([[463,178],[451,188],[450,195],[457,208],[470,216],[490,226],[513,231],[513,172]],-1.5,1.5,PC10);
  for(const [p,c] of [[[[513,172],[513,231],[532,232],[532,134]],RBLUE],[[[532,134],[532,232],[550,224],[550,137]],RWHITE],
    [[[550,137],[550,224],[562,212],[569,185],[565,154],[558,141]],RRED]])k.prof(p,-1.6,1.6,c);
  st([497,134,0],[524,121,0],2.4);
  // Pilote (et élève du biplace), mains sur le manche
  part(0,40,0);
  const nat='Royaume-Uni',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to));
  for(const h of holes){const x=h[0]-136;
    makePerson(n=>n*S,outfit(nat,era,'Aviateur'))(D(180+x,154,0),D(176+x,210,0),[-1,0],[[D(148+x,166,10),D(120+x,138,10)],[D(148+x,166,-10),D(120+x,138,-10)]],[D(152+x,164,3),D(152+x,164,-3)])}
  // Armes
  part(0,0,0);
  const vickers=z=>{const b=NOBELT;NOBELT=true;fullWeapon('vickers',D(34,213,z),D(138,213,z));NOBELT=b};   // sans bande : elle traversait le flanc
  const overwing=z=>{fullWeapon('lewis',D(48,283,z),D(176,283,z));k.seg([72,271,z],[72,281,z],1.5,DARK);k.seg([140,271,z],[140,281,z],1.5,DARK)};
  if(id==='camel'||taper)for(const s of [-1,1])vickers(s*13);
  if(ship){vickers(13);overwing(0)}
  if(comic)for(const s of [-1,1])overwing(s*14);
  if(id==='camel')for(const z of [-24,-9,9,24])fullWeapon('cooper20',D(150,97,z),D(212,97,z));
  if(tf){overwing(0);for(const s of [-1,1])fullWeapon('lewis',D(84,98,s*14),D(194,138,s*14))}   // angle vers le bas estimé
  return faces.splice(0);
}
function camelDetails(id,stamp){
  const S=1500/580,u=cm=>cm*S,half=id==='camel2f'?410:427;
  const roundel=(dir,a,b,r)=>{for(const [q,c] of [[1.04,RWHITE],[1,RBLUE],[.62,RWHITE],[.22,RRED]])stamp(dir,a,b,ngon(u(r*q),24),c)};
  for(const s of [-1,1]){roundel('y+',u(120),s*u(half-120),60);roundel('y-',u(167),s*u(half-120),56)}
  for(const d of ['z+','z-'])roundel(d,u(297),580-u(153),32);
  // trappe ovale des flancs, sur la tôle de l’avant (plan F.1)
  const oval=(q)=>ngon(1,20).map(([a,b])=>[a*u(19)*q,b*u(24)*q]);
  for(const d of ['z+','z-']){stamp(d,u(82),580-u(155),oval(1),SLOT);stamp(d,u(82),580-u(155),oval(.92),ALU)}
  return true;
}

// ---- SPAD S.XIII (mêmes unités que le Dr.I) ----
// S.XIII relevée sur le plan plans/moderne/spad-s13 (1,566 px/cm). S.XVII, S.XXI et S.XXII déduites des descriptions, sans plan.
const SPAD=new Set(['spad13','spad17','spad21','spad22']);
const CREAM=[222,208,160],WALNUT=[140,80,40],BLACKTYRE=[36,36,36];
function buildSpad(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580);
  const s17=id!=='spad13',s22=id==='spad22',half=s22?490:id==='spad21'?421:410,low=half-24;   // envergures des fiches (8,25 ; 8,43 ; 9,80 m)
  const ring=(x,y,r,n=16)=>circle(r,n,(u,v)=>D(x,y+u,v));
  // Fuselage [x, largeur, haut, bas], poste de pilotage ouvert ; la S.XVII est plus ronde à l'arrière
  const fat=s17?8:0,FUS0=[[45,92,194,104],[95,94,199,100],[178,96,198,98],[286,82,196,106],[414,44+fat,193,125-fat],[465,20+fat/2,190,137-fat/2],[567,4,186,155]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const sec=([x,w,yt,yb],top=yt)=>{const m=yb+(yt-yb)*.8,n=yb+(yt-yb)*.2;return[[-w/4,yb],[w/4,yb],[w/2,n],[w/2,Math.min(top,m)],[w/4,top],[-w/4,top],[-w/2,Math.min(top,m)],[-w/2,n]].map(([z,y])=>D(x,y,z))};
  const hole=[160,226],cuts=[...new Set([...FUS0.map(q=>q[0]),...hole])].sort((a,b)=>a-b);
  part(0,0,0);
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]);
    if(a[0]<hole[0]||a[0]>=hole[1]){solid(sec(a),sec(b),CREAM);continue}
    solid(sec(a,128),sec(b,128),CREAM);
    for(const sg of [-1,1]){
      const wall=([x,W,yt,yb])=>[[20,128],[W/2,128],[W/2,yb+(yt-yb)*.8],[W/4,yt],[20,yt]].map(([z,y])=>D(x,y,sg*z));
      solid(wall(a),wall(b),CREAM);
    }
    k.slab(k.rect(a[0],b[0],20),128,k.rect(a[0],b[0],20),130,SEAT);
  }
  k.prof([[226,194],[232,210],[252,210],[330,195],[226,192]].slice(0,4),-13,13,CREAM);   // appuie-tête profilé
  // Nez : radiateur rond à volets, hélice en bois, deux longs échappements
  part(-40,0,0);
  const r=s17?50:47;
  solid(ring(15,149,r-7),ring(45,149,r),CREAM);
  const rr=s17?38:33;
  solid(ring(14,149,rr),ring(15,149,rr),DARK);
  for(let y=-rr+6;y<rr-3;y+=7){const w=Math.sqrt(rr*rr-y*y)-2;k.seg([13,149+y,-w],[13,149+y,w],.9,CYL)}
  solid(ring(4,149,9,10),ring(14,149,9,10),ALU);
  const blade=[[98,-5],[98,5],[50,12],[-50,12],[-98,5],[-98,-5],[-50,-12],[50,-12]];
  propel(()=>solid(blade.map(([y,z])=>D(0,151+y,z)),blade.map(([y,z])=>D(4,151+y,z)),WALNUT));
  for(const s of [-1,1]){k.seg([42,176,s*50],[62,167,s*51],4,DARK);k.seg([62,167,s*51],[205,167,s*51],6,DARK);k.seg([205,167,s*51],[228,167,s*50],3,DARK)}
  // Bossage du capot (à droite de l’appareil), carénage au-dessus de l’échappement, pare-brise, viseur
  solid(circle(9,12,(u,v)=>D(24,180+u,v-34)),circle(9,12,(u,v)=>D(48,176+u,v-30)),CREAM);
  for(const s of [-1,1])k.seg([50,180,s*44],[170,180,s*48],4,CREAM);
  k.prof([[150,196],[156,196],[164,209],[160,209]],-10,10,ALU);
  k.seg([96,213,0],[160,213,0],2,DARK);for(const x of [106,146])k.seg([x,213,0],[x,222,0],1.5,DARK);
  // Ailes plates, saumons presque carrés ; la S.XXII a les ailes en flèche (angle estimé)
  const foil=(x0,y,c,z,s=1)=>AIRFOIL.map(([u,v])=>D(x0+c*(.5+(u-.5)*s),y+v*11*s,z));
  const wing=(x0,y,c,z0,h,sweep,lift)=>{
    part(0,lift,0);
    for(const s of [-1,1]){
      const X=z=>x0+sweep*(z-z0)/h;
      solid(foil(X(z0),y,c,s*z0),foil(X(h-12),y,c,s*(h-12)),CREAM);
      solid(foil(X(h-12),y,c,s*(h-12)),foil(X(h),y,c,s*h,.88),CREAM);
    }
  };
  wing(74,221,137,46,half,s22?28:0,90);
  // section centrale : échancrure en demi-cercle au bord de fuite
  const notch=z=>137-62*Math.sqrt(Math.max(0,1-(z/46)**2));
  for(let i=0;i<8;i++){const a=-46+i*11.5,b=a+11.5;solid(foil(74,221,notch(a),a),foil(74,221,notch(b),b),CREAM)}
  wing(s22?115:87,110,122,40,low,s22?-28:0,-55);
  solid(foil(s22?115:87,110,122,-40),foil(s22?115:87,110,122,40),CREAM);
  // Mâts : deux paires par côté (milieu et bout), cabane
  const st=(a,b,r=2.8,col=WALNUT)=>k.seg(a,b,r,col);
  // fente d’aileron sur le dessus de l’aile basse (XXI, XXII) : les détails peints ne touchent que la face la plus haute
  if(id==='spad21'||id==='spad22'){part(0,-55,0);for(const s of [-1,1])k.seg([s22?184:180,s22?119:116,s*52],[s22?164:180,s22?119:116,s*(low-24)],1.2,DARK)}
  part(0,60,0);
  for(const s of [-1,1]){
    for(const z of [172,314]){const du=s22?28*z/half:0,dl=s22?28-28*z/low:0;st([112+du,222,s*z],[112+dl,120,s*z]);st([180+du,222,s*z],[172+dl,120,s*z])}
    st([96,224,s*36],[96,196,s*30]);st([150,224,s*36],[168,196,s*40]);
  }
  // Train : jambes, essieu, roues à flasques
  part(0,-30,0);
  for(const s of [-1,1]){
    st([74,110,s*50],[75,34,s*70],4,CREAM);st([149,110,s*50],[82,34,s*70],3.5,CREAM);
    solid(circle(33,20,(u,v)=>D(75+u,33+v,s*74)),circle(33,20,(u,v)=>D(75+u,33+v,s*84)),BLACKTYRE);
    solid(circle(26,20,(u,v)=>D(75+u,33+v,s*72)),circle(26,20,(u,v)=>D(75+u,33+v,s*86)),CREAM);
  }
  st([75,34,-80],[75,34,80],3.5,CREAM);
  // Empennage et béquille ; gouvernail tricolore (modifié sur la S.XVII : arrondi estimé)
  part(60,0,0);
  const TAIL=[[473,10],[497,83],[523,125],[555,137],[578,131],[593,109],[594,83],[585,45],[560,8]];
  for(const s of [-1,1]){const h=TAIL.map(([x,z])=>[x,z*s]);h.push([560,0],[473,0]);k.slab(h,184,h,187,CREAM)}
  k.prof([[446,190],[567,250],[567,185]],-1.5,1.5,CREAM);
  const top=s17?252:259;
  for(const [p,c] of [[[[567,151],[567,250],[585,top],[585,155]],[72,76,200]],[[[585,155],[585,top],[603,top+2],[603,161]],RWHITE],
    [[[603,161],[603,top+2],[617,top+2],[625,220],[623,181],[605,161]],[204,24,24]]])k.prof(p,-1.6,1.6,c);
  st([515,152,0],[535,120,0],3);
  // Pilote
  part(0,40,0);
  const nat='France',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to));
  makePerson(n=>n*S,outfit(nat,era,'Aviateur'))(D(204,150,0),D(198,206,0),[-1,0],[[D(172,162,10),D(144,134,10)],[D(172,162,-10),D(144,134,-10)]],[D(176,160,3),D(176,160,-3)]);
  // Armes : S.XIII et S.XXI deux Vickers, S.XVII une seule ; deux supposées sur la S.XXII (comme la S.XXI)
  part(0,0,0);
  const guns=id==='spad17'?[14]:[14,-14];
  for(const z of guns)fullWeapon('vickers',D(50,206,z),D(162,206,z));
  if(id==='spad13')for(const z of [-24,-9,9,24])fullWeapon('cooper20',D(150,91,z),D(212,91,z));
  return faces.splice(0);
}
function spadDetails(id,stamp){
  const S=1500/580,u=cm=>cm*S;
  const roundel=(dir,a,b,r)=>{for(const [q,c] of [[1,[204,24,24]],[.64,RWHITE],[.28,[72,76,200]]])stamp(dir,a,b,ngon(u(r*q),24),c)};
  const up=id==='spad22'?20:0;
  for(const s of [-1,1]){roundel('y+',u(140+up),s*u(279),52);roundel('y-',u(id==='spad22'?159:148),s*u(270),48)}
  // ailerons : aile haute (XIII, XVII), les deux (XXI), aile basse (XXII)
  if(id!=='spad22')for(const s of [-1,1])stamp('y+',u(180),s*u(280),rectangle(u(2),u(150)),SLOT);
  if(id==='spad21'||id==='spad22')for(const s of [-1,1])stamp('y-',u(180),s*u(id==='spad22'?260:280),rectangle(u(2),u(id==='spad22'?380:150)),SLOT);
  for(const d of ['z+','z-'])for(let i=0;i<6;i++)stamp(d,u(52+i*6),580-u(114),rectangle(u(3),u(6)),SLOT);   // ouïes basses du nez
  const ray=id==='spad13'?36.5:40.5;
  for(let i=0;i<6;i++){const a=(i-2.5)*.25;stamp('x-',u(ray*Math.sin(a)),580-u(149-ray*Math.cos(a)),ngon(u(2.6),8),SLOT)}   // ouïes en arc sous le radiateur
  for(const d of ['z+','z-'])for(const [y,x0] of [[146,62],[135,70]])for(let i=0;i<7;i++)stamp(d,u(x0+i*8),580-u(y),rectangle(u(3),u(7)),SLOT);
  return true;
}

// ---- Gotha G.V (mêmes unités que le Dr.I) ----
// Pas de plan : reconstruit d'après les photos officielles américaines de 1918 (face, arrière, côté) et une carte Sanke (plans/historique/gotha-g5).
// Envergure 23,7 m, longueur 12,36 m ; cordes, flèche et vue de dessus estimées. G.Va (queue biplan, roues avant) et G.Vb (train en tandem) déduits des descriptions.
const GOTHA=new Set(['gotha5','gotha5a','gotha5b']);
const NIGHT=[88,94,82],PALE=[160,160,142],LIGHTSTRUT=[168,168,156];
function buildGotha(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580),va=id!=='gotha5',vb=id==='gotha5b';
  const FUS0=[[va?30:0,80,235,190],[va?55:35,130,267,181],[100,136,266,165],[200,136,266,148],[480,130,245,126],[700,100,215,142],[956,60,181,118],[1180,10,160,108]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const box4=([x,w,yt,yb])=>[[-w/2,yb],[w/2,yb],[w/2,yt],[-w/2,yt]].map(([z,y])=>D(x,y,z));
  const holes=[[60,125],[150,225],[505,600]],cuts=[...new Set([...FUS0.map(q=>q[0]),...holes.flat()])].sort((a,b)=>a-b);
  part(0,0,0);
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]);
    if(!holes.some(h=>a[0]>=h[0]&&a[0]<h[1])){solid(box4(a),box4(b),NIGHT);continue}
    const low=([x,w,yt,yb])=>[x,w,yt-55,yb];
    solid(box4(low(a)),box4(low(b)),NIGHT);
    for(const s of [-1,1]){const wall=([x,w,yt])=>[[w/2-9,yt-55],[w/2,yt-55],[w/2,yt],[w/2-9,yt]].map(([z,y])=>D(x,y,s*z));solid(wall(a),wall(b),NIGHT)}
  }
  // Postes des mitrailleurs : pont percé d'une ouverture ronde (la couronne de tourelle la borde)
  for(const [x0,x1,cx,r] of [[60,125,92,30],[505,600,552,42]]){
    const hw=Math.min(at(x0)[1],at(x1)[1])/2,N=16;
    const rim=i=>{const a=(i%N)/N*2*Math.PI,c=Math.cos(a),s=Math.sin(a),t=Math.min(((c>0?x1-cx:cx-x0))/Math.abs(c),hw/Math.abs(s));return{a,in:[cx+r*c,r*s],out:[cx+t*c,t*s]}};
    const corners=[[x1,hw],[x0,hw],[x0,-hw],[x1,-hw]].map(([x,z])=>({p:[x,z],a:(Math.atan2(z,x-cx)+2*Math.PI)%(2*Math.PI)}));
    for(let i=0;i<N;i++){
      const a=rim(i),b=rim(i+1),end=i===N-1?2*Math.PI:b.a;
      const pts=[a.in,a.out,...corners.filter(k=>k.a>a.a+1e-6&&k.a<end-1e-6).map(k=>k.p),b.out,b.in];
      const deck=dy=>pts.map(([x,z])=>D(x,at(x)[2]+dy,z));
      solid(deck(-3),deck(.5),NIGHT);
    }
  }
  // Ailes : flèche légère et fort dièdre ; ailerons hauts débordants
  const half=1185,lowHalf=1130;
  const le=z=>205+70*Math.abs(z)/half,upY=z=>340+80*Math.abs(z)/half,loY=z=>126+70*Math.max(0,Math.abs(z)-227)/(lowHalf-227);
  const foil=(x0,y,c,z)=>AIRFOIL.map(([u,v])=>D(x0+c*u,y+v*16,z));
  const panel=(Y,z0,z1,c)=>{const n=faces.length;solid(foil(le(z0),Y(z0),c,z0),foil(le(z1),Y(z1),c,z1),NIGHT);for(const f of faces.slice(n))if(f.n[1]<-.6)f.color=PALE};
  const wing=(Y,h,lift,stops)=>{part(0,lift,0);for(const s of [-1,1])for(let i=0;i<stops.length-1;i++)panel(Y,s*stops[i],s*stops[i+1],stops[i+1]===h?200:230)};
  wing(upY,half,150,[0,227,475,750,1040,half]);
  wing(loY,lowHalf,-55,[0,227,475,750,1040,lowHalf]);
  part(0,150,0);
  for(const s of [-1,1])for(const [z0,z1] of [[750,1040],[1040,1205]]){
    const tab=z=>{const x=le(z)+(z>1040?200:230),y=upY(z);return[[x,y],[x+38,y],[x+38,y+3],[x,y+5]].map(([a,b])=>D(a,b,s*z))};
    solid(tab(z0),tab(z1),NIGHT);
  }
  // Réservoir d’appoint sur le plan central supérieur
  part(0,150,0);k.prof([[275,354],[345,354],[345,374],[290,374]],-45,45,NIGHT);
  // Mâts : trois paires par aile, mâts des fuseaux et cabane
  const st=(a,b,r=4.5,col=LIGHTSTRUT)=>k.seg(a,b,r,col);
  part(0,90,0);
  for(const s of [-1,1]){
    for(const z of [475,750,1040])for(const d of [35,185])st([le(z)+d,loY(z)+10,s*z],[le(z)+d,upY(z)+2,s*z]);
    for(const d of [35,185]){st([le(227)+d,305,s*227],[le(227)+d,upY(227)+2,s*227]);st([le(227)+d,loY(227)+10,s*227],[le(227)+d,195,s*227])}
    for(const x of [245,400])st([x,262,s*60],[x,upY(60)+2,s*85]);
  }
  // Fuseaux moteurs, hélices propulsives (Mercedes D.IVa)
  for(const s of [-1,1]){
    part(0,70,s*90);
    const nac=([x,w,yt,yb])=>[[-w/4,yb],[w/4,yb],[w/2,yb+25],[w/2,yt-25],[w/4,yt],[-w/4,yt],[-w/2,yt-25],[-w/2,yb+25]].map(([z,y])=>D(x,y,s*227+z));
    const N=[[190,66,295,205],[220,92,305,185],[385,90,300,188],[440,40,272,222]];
    for(let i=0;i<N.length-1;i++)solid(nac(N[i]),nac(N[i+1]),NIGHT);
    k.prof([[187,215],[190,215],[190,288],[187,288]],s*227-28,s*227+28,[52,52,54]);        // radiateur
    for(let z=-20;z<=20;z+=10)st([186,217,s*227+z],[186,286,s*227+z],1,ALU);                  // lamelles verticales
    for(let i=0;i<6;i++)st([235+i*26,298,s*227],[235+i*26,330,s*227],9,[70,70,72]);          // six cylindres
    st([232,330,s*227],[372,330,s*227],3,ALU);
    st([230,285,s*(227+50)],[390,285,s*(227+50)],6,[60,52,48]);                              // échappement
    st([440,247,s*227],[466,247,s*227],8,ALU);
    const blade=[[155,-6],[155,6],[75,17],[-75,17],[-155,6],[-155,-6],[-75,-17],[75,-17]];
    propel(()=>solid(blade.map(([y,z])=>D(462,247+y,s*227+z)),blade.map(([y,z])=>D(468,247+y,s*227+z)),WALNUT));
  }
  // Train : deux roues par fuseau ; G.Vb : deux trains en tandem ; G.Va : roues avant de secours
  part(0,-90,0);
  const wheel=(x,y,z,r)=>{solid(circle(r,20,(u,v)=>D(x+u,y+v,z-8)),circle(r,20,(u,v)=>D(x+u,y+v,z+8)),BLACKTYRE);
    solid(circle(r*.6,16,(u,v)=>D(x+u,y+v,z-10)),circle(r*.6,16,(u,v)=>D(x+u,y+v,z+10)),LIGHTSTRUT)};
  for(const s of [-1,1])for(const x of vb?[195,365]:[270]){
    for(const z of [177,277]){wheel(x,44,s*z,44);st([x,44,s*z],[x-35,134,s*z],5);st([x,44,s*z],[x+55,134,s*z],5)}
    st([x,44,s*177],[x,44,s*277],5,DARK);st([x,44,s*227],[x,128,s*227],4);
  }
  if(va)for(const s of [-1,1]){wheel(95,62,s*42,32);st([95,62,s*42],[75,191,s*50],4);st([95,62,s*42],[160,165,s*55],4)}
  // Empennage
  part(90,0,0);
  if(va){
    for(const y of [128,232])for(const s of [-1,1])k.slab([[1055,0],[1055,s*225],[1085,s*252],[1185,s*252],[1185,0]],y,[[1055,0],[1055,s*225],[1085,s*252],[1185,s*252],[1185,0]],y+7,NIGHT);
    for(const s of [-1,1]){
      k.prof([[1112,105],[1205,105],[1230,135],[1230,262],[1195,285],[1150,285],[1112,262]],s*130-2,s*130+2,NIGHT);
      for(const x of [1075,1165])st([x,135,s*235],[x,232,s*235],3);
    }
  }else{
    const TP=[[1000,0],[1000,26],[1150,250],[1215,250],[1215,0]];
    for(const s of [-1,1]){const h=TP.map(([x,z])=>[x,z*s]);k.slab(h,122,h,129,NIGHT)}
    k.prof([[956,181],[1130,250],[1130,135]],-2,2,NIGHT);
    k.prof([[1140,100],[1175,88],[1212,100],[1230,140],[1230,252],[1130,252],[1130,130]],-2.5,2.5,NIGHT);   // gouverne haute et arrondie, sous le fuselage
    k.prof([[1100,252],[1236,252],[1236,284],[1231,296],[1221,304],[1208,306],[1134,306],[1117,302],[1105,292],[1100,280]],-2.5,2.5,NIGHT);
    for(const s of [-1,1])st([1150,226,0],[1185,129,s*120],2,LIGHTSTRUT);
  }
  st([945,118,0],[975,85,0],5,DARK);
  // Équipage : mitrailleur avant, pilote (à gauche), mitrailleur arrière
  part(0,120,0);
  const nat='Allemagne',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to)),man=makePerson(n=>n*S,outfit(nat,era,'Aviateur'));
  const crew=(x,y,z,d,hand)=>man(D(x,y,z),D(x+d*4,y+62,z),[-d,0],[[D(x-d*20,y-4,z+10),D(x-d*22,y-34,z+10)],[D(x-d*20,y-4,z-10),D(x-d*22,y-34,z-10)]],[D(x-d*26,y+hand,z+6),D(x-d*26,y+hand,z-6)]);
  crew(192,206,26,1,28);
  // Mitrailleurs : arme à l'épaule droite (corps décalé de 10 cm), les deux mains sur la poignée
  const gunner=(x,y,d,grip,gy)=>{const z=d*10;man(D(x,y,z),D(x+d*4,y+62,z),[-d,0],[[D(x-d*20,y-4,z+d*10),D(x-d*22,y-34,z+d*10)],[D(x-d*20,y-4,z-d*10),D(x-d*22,y-34,z-d*10)]],[D(grip,gy,d*3),D(grip,gy,-d*3)])};
  gunner(96,208,1,66,270);gunner(550,204,-1,583,256);
  // Trois Parabellum MG 14 : avant, arrière, et sous le fuselage (tunnel)
  part(0,0,0);
  const gun=(a,b)=>fullWeapon('mg14',D(...a),D(...b));
  gun([-45,280,0],[82,280,0]);gun([687,266,0],[560,266,0]);gun([738,118,0],[628,164,0]);
  // Couronnes de tourelle sur le bord des postes, et pivot de chaque arme
  for(const [cx,r,x0,y0,x1,y1] of [[92,32,60,267,52,278],[552,44,596,232,603,263]]){
    const ring=circle(r,16,(u,v)=>[cx+u,at(cx+u)[2]+3,v]);
    ring.forEach((p,i)=>st(p,ring[(i+1)%ring.length],2.5,DARK));
    st([x0,y0,0],[x1,y1,0],2,DARK);
  }
  // 14 bombes de 25 kg, à l'extérieur
  part(0,-190,0);
  const bomb=(x,z)=>fullWeapon('bomb25',D(x,116,z),D(x+90,116,z));
  for(const x of [215,315,415])for(const z of [-13,13])bomb(x,z);
  for(const s of [-1,1])for(const z of [95,115,150,170])bomb(235,s*z);
  return faces.splice(0);
}
function gothaDetails(id,stamp){
  const S=1500/580,u=cm=>cm*S;
  for(const s of [-1,1]){
    balken(stamp,'y+',u(345),s*u(895),u(72));
    balken(stamp,'y-',u(345),s*u(895),u(66));
  }
  const va=id!=='gotha5';
  for(const d of ['z+','z-'])balken(stamp,d,u(va?1171:1178),580-u(va?200:212),u(va?30:36));
  // ailerons des deux ailes (légende de la photo arrière), réservoir et hublots exclus
  for(const s of [-1,1])for(let z=760;z<1120;z+=40){const x=205+70*(z+20)/1185+168;stamp('y+',u(x),s*u(z+20),rectangle(u(3),u(41)),SLOT);stamp('y-',u(x),s*u(z+20),rectangle(u(3),u(41)),SLOT)}
  return true;
}
// ---- Handley Page Type O (mêmes unités que le Gotha) ----
// O/100 : cotes relevées sur le plan allemand de 1918 (plans/historique/handley-page). O/400 : même cellule, fuseaux courts et radiateurs de face d'après les photos.
const HP=new Set(['hp100','hp400']);
function buildHP(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580),o4=id==='hp400';
  const FUS0=[[0,42,300,244],[8,68,306,232],[20,84,309,224],[45,94,312,224],[190,120,368,190],[300,136,376,178],[400,140,376,172],[640,145,378,170],[750,142,378,176],[1260,105,381,240],[1780,66,385,325],[1911,46,368,352]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const box4=([x,w,yt,yb])=>[[-w/2,yb],[w/2,yb],[w/2,yt],[-w/2,yt]].map(([z,y])=>D(x,y,z));
  const holes=[[8,85],[105,205],[700,820]],cuts=[...new Set([...FUS0.map(q=>q[0]),...holes.flat()])].sort((a,b)=>a-b);
  part(0,0,0);
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]);
    if(!holes.some(h=>a[0]>=h[0]&&a[0]<h[1])){solid(box4(a),box4(b),PC10);continue}
    const low=([x,w,yt,yb])=>[x,w,yt-55,yb];
    solid(box4(low(a)),box4(low(b)),PC10);
    for(const s of [-1,1]){const wall=([x,w,yt])=>[[w/2-8,yt-55],[w/2,yt-55],[w/2,yt],[w/2-8,yt]].map(([z,y])=>D(x,y,s*z));solid(wall(a),wall(b),PC10)}
  }
  // Postes ronds des mitrailleurs (nez et dos)
  for(const [x0,x1,cx,r] of [[8,85,46,32],[700,820,758,46]]){
    const hw=Math.min(at(x0)[1],at(x1)[1])/2,N=16;
    const rim=i=>{const a=(i%N)/N*2*Math.PI,c=Math.cos(a),s=Math.sin(a),t=Math.min((c>0?x1-cx:cx-x0)/Math.abs(c),hw/Math.abs(s));return{a,in:[cx+r*c,r*s],out:[cx+t*c,t*s]}};
    const corners=[[x1,hw],[x0,hw],[x0,-hw],[x1,-hw]].map(([x,z])=>({p:[x,z],a:(Math.atan2(z,x-cx)+2*Math.PI)%(2*Math.PI)}));
    for(let i=0;i<N;i++){
      const a=rim(i),b=rim(i+1),end=i===N-1?2*Math.PI:b.a;
      const pts=[a.in,a.out,...corners.filter(q=>q.a>a.a+1e-6&&q.a<end-1e-6).map(q=>q.p),b.out,b.in];
      const deck=dy=>pts.map(([x,z])=>D(x,at(x)[2]+dy,z));
      solid(deck(-3),deck(.5),PC10);
    }
  }
  // Ailes : envergures inégales (30,5 m en haut, 21,4 m en bas), dièdre hors de la partie centrale
  const LE=365,C=305,half=1524,lowHalf=1068;
  const upY=z=>505+75*Math.max(0,Math.abs(z)-247)/(1430-247),loY=z=>165+57*Math.max(0,Math.abs(z)-247)/(lowHalf-247);
  const foil=(y,c,z)=>AIRFOIL.map(([u,v])=>D(LE+c*u,y+v*22,z));
  const wing=(Y,h,lift,stops,tip)=>{part(0,lift,0);for(const s of [-1,1])for(let i=0;i<stops.length-1;i++){
    const z0=s*stops[i],z1=s*stops[i+1],n=faces.length;solid(foil(Y(z0),C,z0),foil(Y(z1),stops[i+1]===h?tip:C,z1),PC10);
    for(const f of faces.slice(n))if(f.n[1]<-.6)f.color=PALE}};
  wing(upY,half,150,[0,247,552,918,1430,half],200);
  wing(loY,lowHalf,-55,[0,247,552,918,lowHalf],230);
  part(0,150,0);
  for(const s of [-1,1]){
    const tab=z=>{const x=LE+C,y=upY(z);return[[x,y],[x+60,y],[x+60,y+3],[x,y+6]].map(([a,b])=>D(a,b,s*z))};
    solid(tab(930),tab(1430),PC10);
  }
  // Mâts : deux rangs par travée, pyramides de haubanage, cabane
  const st=(a,b,r=5,col=LIGHTSTRUT)=>k.seg(a,b,r,col);
  part(0,90,0);
  for(const s of [-1,1]){
    for(const z of [247,552,918])for(const x of [432,597])st([x,loY(z)+14,s*z],[x,upY(z)+2,s*z]);
    for(const x of [432,597]){st([515,670,s*918],[x,upY(918)+20,s*918],3);st([x,376,s*66],[x,507,0])}
  }
  // Fuseaux moteurs (Rolls-Royce Eagle), hélices tractives à quatre pales
  for(const s of [-1,1]){
    part(0,60,s*90);
    const zc=s*247;
    const nac=([x,w,yt,yb])=>{const h=(yt-yb)/4;return[[-w/4,yb],[w/4,yb],[w/2,yb+h],[w/2,yt-h],[w/4,yt],[-w/4,yt],[-w/2,yt-h],[-w/2,yb+h]].map(([z,y])=>D(x,y,zc+z))};
    const N=o4?[[272,88,374,258],[330,96,378,256],[480,90,370,262],[570,30,342,290]]:[[272,80,368,264],[320,92,374,262],[480,88,370,264],[600,62,358,282],[780,8,322,306]];
    for(let i=0;i<N.length-1;i++)solid(nac(N[i]),nac(N[i+1]),PC10);
    if(o4){
      k.prof([[268,266],[272,266],[272,366],[268,366]],zc-36,zc+36,ALU);              // radiateur de face
      for(let i=-3;i<=3;i++)st([267,268,zc+i*10],[267,364,zc+i*10],1.5,DARK);
    }else for(const e of [-1,1])k.prof([[332,268],[388,268],[388,344],[332,344]],zc+e*46,zc+e*56,[52,52,54]);   // radiateurs latéraux
    for(const e of [-1,1]){st([330,372,zc+e*24],[470,372,zc+e*24],9,[70,70,72]);st([300,356,zc+e*48],[520,356,zc+e*48],5,[60,52,48])}
    st([250,313,zc],[272,313,zc],11,ALU);
    for(const [dy,dz] of [[1,0],[0,1]]){
      const blade=[[168,-7],[168,7],[80,18],[-80,18],[-168,7],[-168,-7],[-80,-18],[80,-18]].map(([a,b])=>[a*dy+b*dz,a*dz+b*dy]);
      propel(()=>solid(blade.map(([y,z])=>D(254+dz*6,313+y,zc+z)),blade.map(([y,z])=>D(260+dz*6,313+y,zc+z)),WALNUT));
    }
    for(const x of [432,597]){st([x,loY(247)+14,zc],[x,270,zc],4);st([x,370,zc],[x,upY(247)+2,zc],4);st([x,loY(247)+14,s*70],[x,270,zc],3)}
  }
  // Train : deux paires de roues sous les fuseaux (voie 3,15 m entre centres)
  part(0,-90,0);
  const wheel=(x,y,z,r)=>{solid(circle(r,20,(u,v)=>D(x+u,y+v,z-9)),circle(r,20,(u,v)=>D(x+u,y+v,z+9)),BLACKTYRE);
    solid(circle(r*.6,16,(u,v)=>D(x+u,y+v,z-11)),circle(r*.6,16,(u,v)=>D(x+u,y+v,z+11)),LIGHTSTRUT)};
  for(const s of [-1,1]){
    for(const z of [92,222])wheel(428,43,s*z,43);
    st([428,43,s*92],[428,43,s*222],6,DARK);
    st([428,52,s*240],[428,172,s*247],10,DARK);st([428,43,s*222],[428,43,s*240],5,DARK);
    st([428,43,s*157],[370,176,s*70],6);st([428,43,s*157],[600,178,s*70],6);st([428,43,s*157],[432,170,s*247],6);st([428,43,s*157],[370,170,s*245],5);
  }
  // Empennage biplan, deux dérives, béquille
  part(90,0,0);
  for(const y of [325,508])for(const s of [-1,1]){const h=[[1650,0],[1650,s*285],[1675,s*303],[1825,s*303],[1825,0]];k.slab(h,y,h,y+7,PC10)}
  for(const s of [-1,1]){
    k.prof([[1650,332],[1730,332],[1730,508],[1650,508]],s*232-2.5,s*232+2.5,PC10);
    k.prof([[1745,348],[1832,330],[1885,376],[1885,466],[1832,510],[1745,510]],s*232-2,s*232+2,PC10);
    st([1700,385,s*45],[1700,508,s*45],4);
  }
  st([1700,322,0],[1680,262,0],6,DARK);st([1650,270,0],[1760,248,0],5,DARK);st([1750,335,0],[1680,262,0],4,DARK);
  // Équipage : pilote et observateur côte à côte, mitrailleurs avant et dorsal
  part(0,140,0);
  const nat='Royaume-Uni',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to)),man=makePerson(n=>n*S,outfit(nat,era,'Aviateur'));
  const crew=(x,y,z,d,hand)=>man(D(x,y,z),D(x+d*4,y+62,z),[-d,0],[[D(x-d*20,y-4,z+10),D(x-d*22,y-34,z+10)],[D(x-d*20,y-4,z-10),D(x-d*22,y-34,z-10)]],[D(x-d*26,y+hand,z+6),D(x-d*26,y+hand,z-6)]);
  crew(170,304,21,1,30);   // pilote seul au poste : l’observateur est le mitrailleur avant
  const gunner=(x,y,d,grip,gy)=>{const z=d*10;man(D(x,y,z),D(x+d*4,y+62,z),[-d,0],[[D(x-d*20,y-4,z+d*10),D(x-d*22,y-34,z+d*10)],[D(x-d*20,y-4,z-d*10),D(x-d*22,y-34,z-d*10)]],[D(grip,gy,d*3),D(grip,gy,-d*3)])};
  gunner(60,266,1,30,322);gunner(744,320,-1,777,382);gunner(720,214,-1,762,196);   // le troisième : mitrailleur ventral, dans le fuselage
  // Lewis : O/400 2 à l'avant, 2 sur le dos, 1 sous le fuselage ; O/100 une par poste du plan
  part(0,0,0);
  const gun=(a,b)=>fullWeapon('lewis',D(...a),D(...b));
  if(o4){gun([-70,328,6],[46,328,6]);gun([-70,328,-13],[46,328,-13]);gun([882,392,0],[755,392,0]);gun([900,400,-52],[780,400,-52]);st([790,378,-52],[800,400,-52],3,DARK)}
  else{gun([-70,328,0],[46,328,0]);gun([882,392,0],[755,392,0])}
  gun([870,158,0],[762,194,0]);   // ventrale : sous le poste dorsal (plan, « M.G. Schützen untereinander »)
  for(const [cx,r,x1,y1] of [[46,34,30,326],[758,48,790,390]]){
    const ring=circle(r,16,(u,v)=>[cx+u,at(cx+u)[2]+3,v]);
    ring.forEach((p,i)=>st(p,ring[(i+1)%ring.length],2.5,DARK));
    st([cx+(x1<cx?-r:r),at(cx)[2]+3,0],[x1,y1,0],2.5,DARK);
  }
  return faces.splice(0);
}
function hpDetails(stamp){
  const S=1500/580,u=cm=>cm*S;
  const roundel=(dir,a,b,r)=>{for(const [q,c] of [[1.04,RWHITE],[1,RBLUE],[.62,RWHITE],[.22,RRED]])stamp(dir,a,b,ngon(u(r*q),24),c)};
  for(const s of [-1,1]){roundel('y+',u(517),s*u(1260),105);roundel('y-',u(517),s*u(840),95);roundel('y-',u(517),s*u(1260),95)}
  stamp('y-',u(805),0,rectangle(u(80),u(40)),SLOT);   // trappe de la mitrailleuse ventrale
  for(const d of ['z+','z-'])roundel(d,u(1080),580-u(297),40);
  return true;
}
// ---- Caproni Ca.3 (mêmes unités que le Gotha) ----
// Pas de plan : reconstruit d'après les photos (plans/historique/caproni-ca3). Longueur 11,05 m, envergure 22,74 m, hauteur 3,70 m ; le reste estimé.
const CAPRONI=new Set(['ca33','ca36']);
const IGREEN=[52,112,72],IRED=[170,52,40];
function buildCaproni(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580);
  // Nacelle centrale : nez en tambour, postes ouverts
  const FUS0=[[0,70,238,160],[25,112,238,148],[70,130,236,135],[200,132,228,122],[330,128,222,122],[455,110,215,135],[500,80,208,150]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const box4=([x,w,yt,yb])=>[[-w/2,yb],[w/2,yb],[w/2,yt],[-w/2,yt]].map(([z,y])=>D(x,y,z));
  // Ca.33 : cellule claire d’après les photos d’époque ; bois rouge verni et roues à rayons : Ca.36 du musée
  const museum=id==='ca36',wood=museum?WOODRED:DOPED;
  const holes=[[20,110],[200,300]],cuts=[...new Set([...FUS0.map(q=>q[0]),...holes.flat()])].sort((a,b)=>a-b);
  part(0,0,0);
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]),col=cuts[i]<150?DOPED:wood;
    if(!holes.some(h=>a[0]>=h[0]&&a[0]<h[1])){solid(box4(a),box4(b),col);continue}
    const low=([x,w,yt,yb])=>[x,w,yt-60,yb];
    solid(box4(low(a)),box4(low(b)),col);
    for(const s of [-1,1]){const wall=([x,w,yt])=>[[w/2-6,yt-60],[w/2,yt-60],[w/2,yt],[w/2-6,yt]].map(([z,y])=>D(x,y,s*z));solid(wall(a),wall(b),col)}
  }
  // Ailes droites à six paires de mâts ; dessous de l'aile basse : rouge à gauche, vert à droite
  const LE=300,C=220,half=1137,lowHalf=1050;
  const foil=(y,z,c)=>AIRFOIL.map(([u,v])=>D(LE+c*u,y+v*18,z));
  const wing=(y,h,lift,lower)=>{part(0,lift,0);for(const s of [-1,1]){const stops=[0,230,520,810,h-60,h];for(let i=0;i<stops.length-1;i++){
    const n=faces.length;solid(foil(y,s*stops[i],C),foil(y,s*stops[i+1],i===stops.length-2?C-60:C),DOPED);
    if(lower&&stops[i]>=230)for(const f of faces.slice(n))if(f.n[1]<-.6)f.color=s>0?IRED:IGREEN}}};
  wing(345,half,150,false);wing(115,lowHalf,-55,true);
  const st=(a,b,r=5,col=STRUT)=>k.seg(a,b,r,col);
  part(0,90,0);
  for(const s of [-1,1]){
    for(const z of [70,230,520,810,1040])for(const d of [30,180])st([LE+d,128,s*z],[LE+d,347,s*z]);
    for(const d of [30,180])st([LE+d,130,s*1040],[LE+d,345,s*1125],3,DARK);
  }
  // Poutres et moteurs avant (tractifs), moteur central (propulsif) : Isotta Fraschini V.4B, radiateurs verticaux
  const prop=(x,y,z,r)=>{const blade=[[r,-6],[r,6],[r*.45,16],[-r*.45,16],[-r,6],[-r,-6],[-r*.45,-16],[r*.45,-16]];
    propel(()=>solid(blade.map(([a,b])=>D(x,y+a,z+b)),blade.map(([a,b])=>D(x+6,y+a,z+b)),WALNUT))};
  const engine=(x0,y,z)=>{
    k.prof([[x0,y],[x0+95,y],[x0+95,y+26],[x0,y+26]],z-20,z+20,CYL);
    for(let i=0;i<6;i++)st([x0+10+i*15,y+24,z],[x0+10+i*15,y+62,z],6.5,DARK);
    st([x0+5,y+64,z],[x0+90,y+64,z],3,ALU);
  };
  for(const s of [-1,1]){
    part(0,60,s*90);
    const zc=s*230,sec=([x,w,yt,yb])=>[[-w/2,yb],[w/2,yb],[w/2,yt],[-w/2,yt]].map(([z,y])=>D(x,y,zc+z));
    const N=[[305,60,210,133],[440,66,205,133],[620,50,192,145],[960,22,180,160],[1090,16,178,164]];
    for(let i=0;i<N.length-1;i++)solid(sec(N[i]),sec(N[i+1]),i<2?wood:DOPED);
    engine(312,208,zc);
    k.prof([[418,204],[434,204],[434,312],[418,312]],zc-30,zc+30,ALU);
    for(let i=-2;i<=2;i++)st([416,212,zc+i*11],[416,308,zc+i*11],1.5,DARK);
    st([281,228,zc],[312,228,zc],9,ALU);
    prop(276,228,zc,128);
  }
  part(0,60,0);
  engine(488,200,0);
  k.prof([[470,215],[488,215],[488,305],[470,305]],-32,32,ALU);
  st([581,230,0],[605,230,0],9,ALU);
  prop(606,230,0,130);
  // Poste du mitrailleur arrière : plateforme et cage devant l'hélice
  part(0,200,0);
  k.slab(k.rect(520,592,42),296,k.rect(520,592,42),300,DARK);
  const cage=[[520,-42],[592,-42],[592,42],[520,42]];
  cage.forEach(([x,z],i)=>{const [x1,z1]=cage[(i+1)%4];st([x,372,z],[x1,372,z1],2,DARK);st([x,300,z],[x,372,z],2,DARK);st([x,210,z*.4],[x,300,z],2.5,DARK)});
  // Train : roues doubles sous les moteurs avant et sous le nez ; béquilles sous les poutres
  part(0,-90,0);
  const wheel=(x,y,z,r)=>{
    if(museum)return roadWheel({at:D},x,y,r,z-6,z+6,'wire',true);   // « secours » : pas de braquage sur un avion
    solid(circle(r,20,(u,v)=>D(x+u,y+v,z-6)),circle(r,20,(u,v)=>D(x+u,y+v,z+6)),BLACKTYRE);
    solid(circle(r*.72,16,(u,v)=>D(x+u,y+v,z-8)),circle(r*.72,16,(u,v)=>D(x+u,y+v,z+8)),DOPED)};
  for(const s of [-1,1]){
    for(const z of [200,260])wheel(370,40,s*z,40);
    st([370,40,s*200],[370,40,s*260],4,DARK);
    for(const x of [330,430])st([370,40,s*230],[x,133,s*230],5,DARK);
    wheel(72,40,s*22,40);
    st([72,40,s*34],[40,150,s*44],5,DARK);st([72,40,s*34],[170,132,s*56],4,DARK);
    st([990,162,s*230],[1025,100,s*230],4,DARK);st([990,100,s*230],[1060,82,s*230],4,DARK);
  }
  st([72,40,-22],[72,40,22],4,DARK);
  // Ca.36 : patins inclinés sous les bouts de l’aile basse
  if(museum)for(const s of [-1,1]){const z=s*(lowHalf-60);st([LE+60,116,z],[LE+150,62,z],5,WALNUT);st([LE+180,116,z],[LE+138,70,z],3,DARK)}
  // Empennage : un plan et trois dérives aux couleurs italiennes
  part(90,0,0);
  const tp=[[950,-330],[950,330],[1100,310],[1100,-310]];
  k.slab(tp,176,tp,182,DOPED);
  for(const z of [-230,0,230]){
    const band=(p,col)=>k.prof(p,z-3,z+3,col);
    band([[975,182],[1022,182],[1022,312],[1000,308],[975,285]],IGREEN);
    band([[1022,182],[1064,182],[1064,312],[1022,312]],RWHITE);
    band([[1064,182],[1105,182],[1105,285],[1085,308],[1064,312]],IRED);
  }
  // Équipage : mitrailleur avant, deux pilotes côte à côte, mitrailleur arrière
  part(0,140,0);
  const nat='Italie',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to)),man=makePerson(n=>n*S,outfit(nat,era,'Aviateur'));
  const crew=(x,y,z,d,hand)=>man(D(x,y,z),D(x+d*4,y+62,z),[-d,0],[[D(x-d*20,y-4,z+10),D(x-d*22,y-34,z+10)],[D(x-d*20,y-4,z-10),D(x-d*22,y-34,z-10)]],[D(x-d*26,y+hand,z+6),D(x-d*26,y+hand,z-6)]);
  crew(255,192,26,1,30);crew(255,192,-26,1,30);
  const gunner=(x,y,d,grip,gy)=>{const z=d*10;man(D(x,y,z),D(x+d*4,y+62,z),[-d,0],[[D(x-d*20,y-4,z+d*10),D(x-d*22,y-34,z+d*10)],[D(x-d*20,y-4,z-d*10),D(x-d*22,y-34,z-d*10)]],[D(grip,gy,d*3),D(grip,gy,-d*3)])};
  gunner(72,192,1,44,248);
  man(D(548,330,-10),D(544,392,-10),[1,0],[[D(548,316,-20),D(548,300,-20)],[D(548,316,0),D(548,300,0)]],[D(566,394,-3),D(566,394,3)]);
  part(0,0,0);
  const gun=(a,b)=>fullWeapon('revelli',D(...a),D(...b));
  gun([-45,262,0],[60,256,0]);gun([682,412,0],[578,398,0]);
  st([30,238,0],[30,256,0],3,DARK);st([590,372,0],[600,402,0],3,DARK);
  return faces.splice(0);
}
// ---- Fokker D.VII (mêmes unités que le Dr.I) ----
// Cotes relevées sur la photo officielle de côté (A.E.F.) et le dessin trois vues de Serge Desmet ; ailes en toile à losanges, fuselage en traînées.
const D7=new Set(['d7','d7f']);
const LOZENGE=[[88,94,60],[108,82,104],[62,88,96],[140,122,74],[72,70,92]],LOZUNDER=[[150,164,130],[166,140,156],[136,162,170],[186,170,124],[140,138,160]];
function buildD7(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580),olive=[92,96,60];
  const tint=(n,i,under)=>{for(const f of faces.slice(n))f.color=(f.n[1]<-.6?under:LOZENGE)[(i%5+5)%5]};
  // Fuselage [x, largeur, haut, bas], traînées vertes, champ de la croix laissé uni
  const FUS0=[[32,62,230,182],[80,78,234,150],[160,86,224,118],[280,86,198,92],[330,78,188,86],[500,46,152,68],[632,8,128,54]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const box4=([x,w,yt,yb])=>[[-w/2,yb],[w/2,yb],[w/2,yt],[-w/2,yt]].map(([z,y])=>D(x,y,z));
  const xs=[...FUS0.map(q=>q[0]),272,332,420,500];
  for(let x=102;x<620;x+=19)if(x<420||x>500)xs.push(x);
  const cuts=[...new Set(xs)].sort((a,b)=>a-b);
  part(0,0,0);
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]),col=a[0]<160?olive:a[0]>=420&&b[0]<=500?STREAKS[0]:STREAKS[(i*7+3)%11%4];
    if(a[0]<272||a[0]>=332){solid(box4(a),box4(b),col);continue}
    const low=([x,w,yt,yb])=>[x,w,yt-50,yb];
    solid(box4(low(a)),box4(low(b)),col);
    for(const s of [-1,1]){const wall=([x,w,yt])=>[[w/2-7,yt-50],[w/2,yt-50],[w/2,yt],[w/2-7,yt]].map(([z,y])=>D(x,y,s*z));solid(wall(a),wall(b),col)}
  }
  for(const s of [-1,1])k.seg([272,200,s*30],[332,190,s*28],3,SEAT);
  // Moteur en ligne apparent, radiateur de face, hélice
  part(-40,0,0);
  k.prof([[24,178],[32,178],[32,238],[24,238]],-30,30,[60,62,58]);
  for(let i=-3;i<=3;i++)k.seg([23,184,i*8],[23,234,i*8],1.3,ALU);
  for(let i=0;i<6;i++)k.seg([62+i*19,226,0],[62+i*19,252,0],7,DARK);
  k.seg([55,254,0],[165,252,0],3.5,ALU);
  k.seg([60,240,-30],[175,232,-42],4,[120,90,70]);
  k.seg([2,200,0],[24,200,0],9,ALU);
  const blade=[[135,-4],[135,4],[78,12],[14,6],[-14,6],[-78,12],[-135,4],[-135,-4],[-78,-12],[-14,-6],[14,-6],[78,-12]];
  propel(()=>solid(blade.map(([y,z])=>D(8,200+y,z)),blade.map(([y,z])=>D(13,200+y,z)),WALNUT));
  // Ailes cantilever en losanges : damier de panneaux, champs des croix unis
  const FRONT=[[0,0],[.5,0],[.5,.8],[.3,1],[.08,.85],[0,.4]],REAR=[[.5,0],[1,0],[1,.08],[.7,.6],[.5,.8]];
  const foil=(shape,x0,y,c,t,z)=>shape.map(([u,v])=>D(x0+c*u,y+v*t,z));
  const wing=(x0,y,c,t,half,lift,field)=>{
    part(0,lift,0);
    for(const s of [-1,1]){
      const zs=[...new Set([0,...field,half-22])];
      for(let z=34;z<half-34;z+=34)if(z<field[0]-12||z>field[1]+12)zs.push(z);
      zs.sort((a,b)=>a-b);
      for(let i=0;i<zs.length-1;i++){
        const uni=zs[i]>=field[0]&&zs[i+1]<=field[1];
        for(const [j,shape] of (uni?[[0,AIRFOIL]]:[[0,FRONT],[1,REAR]])){
          const n=faces.length;solid(foil(shape,x0,y,c,t,s*zs[i]),foil(shape,x0,y,c,t,s*zs[i+1]),olive);tint(n,uni?0:i*2+j*3+(s>0?1:0),LOZUNDER);
        }
      }
      const n=faces.length;solid(foil(AIRFOIL,x0,y,c,t,s*(half-22)),foil(AIRFOIL,x0+c*.08,y+2,c*.84,t*.7,s*half),olive);tint(n,2,LOZUNDER);
    }
  };
  wing(105,258,155,17,445,90,[272,350]);
  for(const s of [-1,1]){const horn=[[198,436],[248,436],[248,464],[198,464]].map(([x,z])=>[x,s*z]);if(s<0)horn.reverse();k.slab(horn,261,horn,265,STREAKS[1])}   // cornes d’aileron, dans le plan de l’aile
  k.seg([650,121,-138],[650,121,138],1,DARK);   // charnière de profondeur
  wing(166,106,115,12,348,-55,[218,286]);
  // Mâts en N et cabane
  const st=(a,b,r=3,col=olive)=>k.seg(a,b,r,col);
  part(0,70,0);
  for(const s of [-1,1]){
    const z=s*300;
    st([186,116,z],[128,260,z]);st([186,116,z],[222,261,z]);st([250,114,z],[222,261,z]);
    st([70,216,s*40],[125,260,s*62]);st([165,150,s*43],[125,260,s*62]);st([165,150,s*43],[222,261,s*62]);
  }
  // Train : jambes en V, essieu dans une petite aile, roues à pneus
  part(0,-30,0);
  for(const s of [-1,1]){
    st([66,155,s*36],[100,42,s*78]);st([172,116,s*40],[106,42,s*78]);st([66,155,s*36],[172,116,s*40],2);st([66,155,s*36],[104,44,-s*78],.8,DARK);
    for(const [z0,z1,r,col] of [[86,94,42,BLACKTYRE],[85,95,33,olive],[83,97,7,ALU]])
      solid(circle(r,20,(u,v)=>D(102+u,42+v,s*z0)),circle(r,20,(u,v)=>D(102+u,42+v,s*z1)),col);
  }
  k.prof([[76,46],[88,54],[124,44],[88,38]],-86,86,olive);
  // Empennage arrondi, dérive et gouvernail ovale, béquille
  part(60,0,0);
  const TP=[[560,0],[598,-78],[626,-124],[648,-144],[668,-142],[678,-118],[682,-70],[681,-28],[668,0],[681,28],[682,70],[678,118],[668,142],[648,144],[626,124],[598,78]];
  k.slab(TP,116,TP,120,STREAKS[1]);
  k.prof([[570,128],[640,185],[655,128]],-2,2,STREAKS[2]);
  k.prof(circle(1,20,(u,v)=>[666+u*30,140+v*56]),-1.5,1.5,LINEN);
  for(const s of [-1,1])st([620,70,0],[650,116,s*90],1.8,DARK);
  st([590,60,0],[615,28,0],3,WALNUT);st([615,28,0],[640,24,0],2.5,DARK);
  // Pilote et deux LMG 08/15
  part(0,40,0);
  const nat='Allemagne',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to));
  makePerson(n=>n*S,outfit(nat,era,'Aviateur'))(D(312,152,0),D(308,206,0),[-1,0],[[D(276,160,10),D(248,138,10)],[D(276,160,-10),D(248,138,-10)]],[D(284,176,6),D(284,176,-6)]);
  part(0,0,0);
  for(const s of [-1,1])fullWeapon('lmg0815',D(150,230,s*16),D(228,224,s*16));
  return faces.splice(0);
}
function d7Details(id,stamp){
  const S=1500/580,u=cm=>cm*S;
  for(const s of [-1,1]){balken(stamp,'y+',u(182),s*u(311),u(30));balken(stamp,'y-',u(224),s*u(252),u(27))}
  for(const d of ['z+','z-']){balken(stamp,d,u(460),580-u(117),u(24));balken(stamp,d,u(668),580-u(150),u(23))}
  // ailerons de l’aile haute seule, charnière de profondeur, persiennes du capot (plus nombreuses sur le D.VII F, disposition estimée)
  for(const s of [-1,1]){for(let z=292;z<440;z+=17)stamp('y+',u(222),s*u(z+8.5),rectangle(u(2),u(17.4)),SLOT);}
  for(const d of ['z+','z-'])for(const y of id==='d7f'?[206,186]:[198])for(let i=0;i<6;i++)stamp(d,u(100+i*7.5),580-u(y),rectangle(u(3),u(14)),SLOT);
  return true;
}
// ---- Nieuport 17 (mêmes unités que le Dr.I) ----
// Relevé sur le trois vues de NiD.29 (0,65 cm par pixel). 17 bis, 21 et 23 déduits des descriptions, sans plan.
const N17=new Set(['n17','n17uk','n17bis','n21','n23']);
const DOPE=[180,182,178],STRUTWOOD=[176,132,44],HUB=[140,124,100];
function buildN17(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580),bis=id==='n17bis';
  // Fuselage [x, largeur, haut, bas] ; le 17 bis a les flancs arrondis
  const FUS0=[[65,104,192,112],[110,92,189,104],[157,76,188,100],[204,70,200,100],[276,54,188,107],[350,39,190,124],[420,24,191,140],[495,12,187,156]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const sec=([x,w,yt,yb])=>{const e=bis?Math.min(w*.18,12):0;return(bis?[[-w/2,yb],[w/2,yb],[w/2+e,(yt+yb)/2],[w/2,yt],[-w/2,yt],[-w/2-e,(yt+yb)/2]]:[[-w/2,yb],[w/2,yb],[w/2,yt],[-w/2,yt]]).map(([z,y])=>D(x,y,z))};   // flanc plat : une seule face, pour les détails
  part(0,0,0);
  const cuts=[65,110,150,157,204,276,350,420,495];
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]);
    if(a[0]<150||a[0]>=204){solid(sec(a),sec(b),DOPE);continue}
    // Poste de pilotage : plancher et deux parois
    const low=([x,w,yt,yb])=>[x,w,yt-48,yb];
    solid(sec(low(a)),sec(low(b)),DOPE);
    for(const s of [-1,1]){const wall=([x,w,yt])=>[[w/2-6,yt-48],[w/2,yt-48],[w/2,yt],[w/2-6,yt]].map(([z,y])=>D(x,y,s*z));solid(wall(a),wall(b),DOPE)}
  }
  for(const s of [-1,1])k.seg([150,189,s*33],[204,200,s*28],3,WOODRED);
  if(id!=='n21'){const hr=([x,w,yb,yt])=>[[-w/2,yb],[w/2,yb],[w/4,yt],[-w/4,yt]].map(([z,y])=>D(x,y,z));solid(hr([204,30,198,217]),hr([283,14,187,201]),DOPE)}
  // Capot rond (en fer à cheval sur le 21) et moteur rotatif neuf cylindres
  part(-40,0,0);
  const arc=(x0,x1,r0,r1,open,col)=>{const n=20;for(let i=0;i<n;i++){
    const t0=-open+2*open*i/n,t1=-open+2*open*(i+1)/n,q=(x,r,t)=>D(x,151+r*Math.cos(t),r*Math.sin(t));
    solid([q(x0,r0,t0),q(x0,r1,t0),q(x0,r1,t1),q(x0,r0,t1)],[q(x1,r0,t0),q(x1,r1,t0),q(x1,r1,t1),q(x1,r0,t1)],col)}};
  const open=id==='n21'?Math.PI*.7:Math.PI;
  arc(23,65,45,55,open,ALU);
  arc(18,23,43,51,open,ALU);
  solid(circle(46,20,(u,v)=>D(58,151+u,v)),circle(46,20,(u,v)=>D(65,151+u,v)),DARK);
  for(let i=0;i<9;i++){const t=(i+.5)/9*2*Math.PI;k.seg([34,151+12*Math.cos(t),12*Math.sin(t)],[34,151+41*Math.cos(t),41*Math.sin(t)],6,CYL)}
  solid(circle(16,14,(u,v)=>D(24,151+u,v)),circle(16,14,(u,v)=>D(42,151+u,v)),DARK);
  solid(circle(9,12,(u,v)=>D(-2,151+u,v)),circle(9,12,(u,v)=>D(26,151+u,v)),ALU);
  solid(circle(10,12,(u,v)=>D(40,151+u,v)),circle(10,12,(u,v)=>D(59,151+u,v)),DARK); // arbre du moteur
  const blade=[[120,-4],[120,4],[72,11],[14,6],[-14,6],[-72,11],[-120,4],[-120,-4],[-72,-11],[-14,-6],[14,-6],[72,-11]];
  propel(()=>solid(blade.map(([y,z])=>D(3,151+y,z)),blade.map(([y,z])=>D(9,151+y,z)),WOODRED));
  // Sesquiplan : grande aile en haut, aile basse étroite avec du dièdre
  const foil=(le,te,y,t,z)=>AIRFOIL.map(([u,v])=>D(le+(te-le)*u,y+v*t,z));
  part(0,90,0);
  const upper=z=>[57+z/408*14,z<38?150:184+z/408*24];
  for(const s of [-1,1]){
    for(const [z0,z1] of [[0,38],[38,38.1],[38.1,136],[136,238],[238,370],[370,408]]){
      let a=z0<38?[57,150]:upper(z0),b=z1<=38?[58,150]:z1===408?[76,200]:upper(z1);
      if(z0===238)a=b=upper(304);   // panneau plan sous la cocarde
      if(z0===38)continue;
      solid(foil(a[0],a[1],234,9,s*z0),foil(b[0],b[1],234,9,s*z1),DOPE);
    }
  }
  part(0,0,0);
  const low=z=>[124+z/382*8,205-z/382*4,105+z/382*17];
  for(const s of [-1,1]){
    const zs=[0,36,150,250,340,382];
    for(let i=0;i<zs.length-1;i++){let a=low(zs[i]),b=low(zs[i+1]);
      if(i===3){const m=low(295);a=[m[0],m[1],a[2]];b=[m[0],m[1],b[2]]}
      solid(foil(a[0],a[1],a[2],8,s*zs[i]),foil(i===4?b[0]+12:b[0],b[1],b[2],i===4?5:8,s*zs[i+1]),DOPE)}
  }
  // Mâts en V et cabane
  const st=(a,b,r=2.6,col=DARK)=>k.seg(a,b,r,col);
  part(0,70,0);
  for(const s of [-1,1]){
    const z=s*278;
    k.prof([[72,237],[90,237],[161,120],[149,120]],z-2,z+2,STRUTWOOD);
    k.prof([[150,237],[166,237],[164,120],[151,120]],z-2,z+2,STRUTWOOD);
    st([70,188,s*42],[68,236,s*38],3,DOPE);st([144,188,s*38],[157,236,s*38],3,DOPE);st([70,188,s*42],[120,236,s*38],2);
  }
  // Train en V, essieu, roues à flasques
  part(0,-30,0);
  for(const s of [-1,1]){
    st([68,113,s*30],[73,36,s*74],3,DOPE);st([142,101,s*28],[79,36,s*74],3,DOPE);
    for(const [z0,z1,r,col] of [[78,85,34,HUB],[77,86,28,DOPE],[75,88,5,DARK]])
      solid(circle(r,20,(u,v)=>D(75+u,34+v,s*z0)),circle(r,20,(u,v)=>D(75+u,34+v,s*z1)),col);
  }
  st([75,34,-80],[75,34,80],2.5);
  // Empennage : plan fixe, deux volets arrondis, gouvernail tricolore, béquille
  part(60,0,0);
  k.slab([[442,-94],[485,-124],[485,124],[442,94]],186,[[442,-94],[485,-124],[485,124],[442,94]],189,DOPE);
  for(const s of [-1,1]){const el=[[486,12],[486,124],[524,150],[540,140],[542,82],[532,46],[508,18]].map(([x,z])=>[x,s*z]);if(s<0)el.reverse();k.slab(el,186,el,189,DOPE)}
  for(const [pts,col] of [[[[484,208],[489,233],[501,245],[517,249],[517,166],[484,156]],RBLUE],[[[517,249],[549,253],[549,177],[517,166]],RWHITE],[[[549,253],[568,250],[580,237],[583,218],[577,200],[564,187],[549,177]],RRED]])
    k.prof(pts,-1.5,1.5,col);
  st([447,141,0],[490,115,0],3,WOODRED);st([462,152,0],[470,128,0],2,WOODRED);
  // Pilote
  part(0,40,0);
  const nat=id==='n17uk'?'Royaume-Uni':'France',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to));
  makePerson(n=>n*S,outfit(nat,era,'Aviateur'))(D(182,122,0),D(182,176,0),[-1,0],[[D(146,146,10),D(118,122,10)],[D(146,146,-10),D(118,122,-10)]],[D(156,162,6),D(156,162,-6)]);
  // Armes : Vickers synchronisée devant le pilote (décalée à droite sur le 23), Lewis sur l’aile supérieure
  part(0,0,0);
  const vz=id==='n23'?-12:0;
  if(id==='n17'||id==='n21'||id==='n23'||bis)fullWeapon('vickers',D(30,212,vz),D(144,212,vz));
  if(id==='n17uk'||bis){
    fullWeapon('lewis',D(46,258,0),D(164,258,0));
    for(const x of [66,134])k.seg([x,243,0],[x,255,0],2,DARK);
    if(id==='n17uk')for(const [a,b] of [[[128,257],[150,250]],[[150,250],[158,236]],[[158,236],[160,222]]])k.seg([...a,5],[...b,5],1.6,DARK);   // rail Foster
  }
  return faces.splice(0);
}
// Cocardes : rouge à l’extérieur (France) ou bleu à l’extérieur (Royaume-Uni)
function n17Details(id,stamp){
  const S=1500/580,u=cm=>cm*S;
  const rings=id==='n17uk'?[[1,RBLUE],[.65,RWHITE],[.3,RRED]]:[[1,RRED],[.67,RWHITE],[.33,RBLUE]];
  const roundel=(dir,a,b,r)=>{for(const [q,c] of rings)stamp(dir,a,b,ngon(u(r*q),24),c)};
  for(const s of [-1,1]){roundel('y+',u(132),s*u(304),62);roundel('y-',u(167),s*u(295),36)}
  // ailerons de l’aile haute, moitié extérieure (plan du 17)
  for(const s of [-1,1]){stamp('y+',u(155),s*u(305),rectangle(u(2),u(176)),SLOT);for(let x=155;x<196;x+=6)stamp('y+',u(x+3),s*u(217),rectangle(u(6.4),u(2)),SLOT)}   // décrochement, facette par facette
  // flancs : trappe ovale, hublot, marchepied, joints de tôle. Un détail ne tient que sur une face : on le coupe
  // au raccord des tronçons (x = 110). Flanc arrondi du 17 bis : ni trappe ni joints (pas de plan de cette version)
  const clip=(p,i,v,s)=>p.flatMap((a,n)=>{const b=p[(n+1)%p.length],da=(a[i]-v)*s,db=(b[i]-v)*s,o=da>=0?[a]:[];if(da*db<0)o.push([0,1].map(k=>a[k]+(b[k]-a[k])*da/(da-db)));return o});
  const side=(d,pts,col)=>{const parts=[clip(pts,0,110,1),clip(pts,0,110,-1)];
    for(const p of parts)if(p.length>2){const [cx,cy]=[0,1].map(k=>p.reduce((n,q)=>n+q[k],0)/p.length);stamp(d,u(cx),580-u(cy),p.map(([x,y])=>[u(x-cx),-u(y-cy)]),col)}};
  const oval=(cx,cy,rx,ry,n=20)=>ngon(1,n).map(([a,b])=>[cx+a*rx,cy+b*ry]),box=(x,y,w,h)=>[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
  for(const d of ['z+','z-']){
    if(id!=='n17bis'){side(d,oval(103,136,15,18),SLOT);side(d,oval(103,136,13.5,16.2),DOPE)}
    side(d,oval(97,167,4,4,12),SLOT);
    side(d,oval(214,118,9,9,16),SLOT);
    if(id!=='n17bis')for(const x of [70,194])side(d,box(x,150,2,62),SLOT);
  }
  return true;
}
// ---- Albatros D.III (mêmes unités que le Dr.I) ----
// Relevé sur la planche d'usine cotée (longueur 7,33 m, envergure 9 m). Teintes des ailes supposées.
// Oeffag (séries 53, 153, 253) : cellule de la planche allemande, nez et gouvernail d'après photos.
const D3=new Set(['d3','d3oaw','oe53','oe153','oe253']);
const PLYWOOD=[190,146,88],D3WING=[[100,110,70],[112,90,112]],NOSE=[150,154,150];
function buildD3(id){
  const S=1500/580,D=(x,y,z)=>P(x*S,580-y*S,z*S),k=kit(580),oaw=id==='d3oaw',oef=id.startsWith('oe'),round=oef&&id!=='oe53';
  // Fuselage en contreplaqué, section ovale : [x, largeur, haut, bas]
  const FUS0=[[33,70,199,128],[70,80,205,119],[114,88,207,112],[190,90,214,112],[232,88,220,112],[308,78,222,115],[414,62,208,126],[540,44,195,142],[677,8,173,165]];
  const at=x=>{const i=FUS0.findIndex((q,j)=>j<FUS0.length-1&&x<=FUS0[j+1][0]),a=FUS0[i],b=FUS0[i+1],t=(x-a[0])/(b[0]-a[0]);return[x,...[1,2,3].map(j=>a[j]+(b[j]-a[j])*t)]};
  const oval=([x,w,yt,yb])=>{const h=yt-yb;return[[-.25,0],[.25,0],[.5,.25],[.5,.75],[.25,1],[-.25,1],[-.5,.75],[-.5,.25]].map(([z,y])=>D(x,yb+y*h,z*w))};
  part(0,0,0);
  const cuts=[33,70,114,190,232,308,414,430,492,540,677];
  for(let i=0;i<cuts.length-1;i++){
    const a=at(cuts[i]),b=at(cuts[i+1]),col=a[0]<114?NOSE:PLYWOOD;
    if(a[0]!==232){solid(oval(a),oval(b),col);continue}
    // Poste de pilotage : plancher et deux parois
    const low=([x,w,yt,yb])=>[x,w,yt-45,yb];
    solid(oval(low(a)),oval(low(b)),col);
    for(const s of [-1,1]){const wall=([x,w,yt])=>[[w/2-6,yt-45],[w/2,yt-45],[w/2,yt-18],[w/4,yt],[w/4-6,yt-4]].map(([z,y])=>D(x,y,s*z));solid(wall(a),wall(b),col)}
  }
  for(const s of [-1,1])k.seg([232,214,s*22],[308,216,s*20],3,WALNUT);
  // Casserole d'hélice, hélice, moteur en ligne apparent et échappement
  part(-40,0,0);
  const disc=(x,r)=>circle(r,16,(u,v)=>D(x,164+u,v));
  if(round){solid(disc(8,7),disc(14,7),DARK);solid(disc(14,20),disc(21,30),NOSE);solid(disc(21,30),disc(33,35),NOSE)}
  else{solid(disc(4,9),disc(16,25),NOSE);solid(disc(16,25),disc(33,35),NOSE)}
  const blade=[[135,-4],[135,4],[78,12],[30,6],[-30,6],[-78,12],[-135,4],[-135,-4],[-78,-12],[-30,-6],[30,-6],[78,-12]];
  const px=round?9:17;
  propel(()=>solid(blade.map(([y,z])=>D(px,164+y,z)),blade.map(([y,z])=>D(px+5,164+y,z)),WALNUT));
  for(let i=0;i<6;i++)k.seg([86+i*19,200,0],[86+i*19,232,0],7,DARK);
  k.seg([80,235,0],[188,235,0],3.5,ALU);
  k.seg([84,222,-18],[205,218,-44],4,[120,90,70]);
  // Ailes : grande aile à bouts obliques, aile basse étroite (sesquiplan)
  const foil=(le,te,y,t,z)=>AIRFOIL.map(([u,v])=>D(le+(te-le)*u,y+v*t,z));
  const tint=(n,i)=>{for(const f of faces.slice(n))f.color=f.n[1]<-.6?SKYBLUE:D3WING[i%2]};
  part(0,90,0);
  for(const s of [-1,1])[[0,45,[126,255],[126,255]],[45,240,[126,280],[126,280]],[240,300,[126,292],[126,292]],[300,400,[126,292],[126,292]],[400,435,[126,292],[200,292]],[435,450,[200,292],[238,288]]]
    .forEach(([z0,z1,a,b],i)=>{const n=faces.length;solid(foil(a[0],a[1],254,10,s*z0),foil(b[0],b[1],254,10,s*z1),D3WING[0]);tint(n,i+(s>0?1:0))});
  // Radiateur d'aile : au centre sur les premiers, décalé à droite ensuite
  {const z=oaw?-28:0,rad=[[150,z-18],[200,z-18],[200,z+18],[150,z+18]];k.slab(rad,261,rad,266,DARK)}
  part(0,0,0);
  const low=z=>115+13*z/436;
  for(const s of [-1,1])[[0,60,[150,258],[150,258]],[60,200,[150,258],[150,258]],[200,320,[150,258],[150,258]],[320,400,[150,258],[150,258]],[400,436,[150,258],[190,248]]]
    .forEach(([z0,z1,a,b],i)=>{const n=faces.length;solid(foil(a[0],a[1],low(z0),8,s*z0),foil(b[0],b[1],low(z1),8,s*z1),D3WING[0]);tint(n,i+(s>0?0:1))});
  // Mâts en V et cabane
  const st=(a,b,r=2.8,col=DARK)=>k.seg(a,b,r,col);
  part(0,70,0);
  for(const s of [-1,1]){
    const z=s*306;
    st([189,128,z],[133,256,z]);st([189,128,z],[211,256,z]);
    st([117,202,s*40],[136,256,s*95]);st([189,208,s*42],[136,256,s*95]);st([189,208,s*42],[211,256,s*95]);
  }
  // Train en V, essieu, roues à flasques
  part(0,-30,0);
  for(const s of [-1,1]){
    st([108,120,s*32],[141,42,s*80],3);st([223,113,s*30],[145,42,s*80],3);
    for(const [z0,z1,r,col] of [[84,92,39,BLACKTYRE],[83,93,31,NOSE],[81,95,6,DARK]])
      solid(circle(r,20,(u,v)=>D(141+u,39+v,s*z0)),circle(r,20,(u,v)=>D(141+u,39+v,s*z1)),col);
  }
  st([141,39,-86],[141,39,86],3);
  // Empennage en demi-disque, dérive, gouvernail (arrondi sur les OAW), quille ventrale et béquille
  part(60,0,0);
  const stab=[[529,-28],[548,-62],[580,-94],[622,-115],[668,-122],[687,-112],[687,112],[668,122],[622,115],[580,94],[548,62],[529,28]];
  const elev=[[687,-112],[702,-118],[724,-104],[735,-72],[737,0],[735,72],[724,104],[702,118],[687,112]];
  k.slab(stab,166,stab,171,D3WING[0]);k.slab(elev,166,elev,171,D3WING[1]);
  k.prof([[524,198],[545,224],[575,248],[610,262],[640,266],[640,182]],-2,2,PLYWOOD);
  k.prof(oaw||oef?[[640,182],[640,268],[668,270],[688,256],[697,228],[694,200],[680,184]]:[[640,182],[640,266],[668,262],[680,250],[682,190],[672,182]],-1.6,1.6,LINEN);
  k.prof([[528,140],[628,112],[642,160]],-2,2,PLYWOOD);
  st([630,128,0],[658,98,0],3,WALNUT);
  // Pilote et deux LMG 08/15
  part(0,40,0);
  const nat=oef?'Autriche-Hongrie':'Allemagne',era=Math.max(0,eras(nat).findIndex(e=>INFO[id][1]<=e.to));
  makePerson(n=>n*S,outfit(nat,era,'Aviateur'))(D(268,166,0),D(266,216,0),[-1,0],[[D(232,172,10),D(204,148,10)],[D(232,172,-10),D(204,148,-10)]],[D(240,192,6),D(240,192,-6)]);
  part(0,0,0);
  // Oeffag : Schwarzlose noyées sous le capot, remontées sur le pont à la fin de la série 253
  const gy=id==='oe253'?216:oef?207:214;
  const nobelt=NOBELT;NOBELT=true;   // la bande du Schwarzlose traversait le flanc
  for(const s of [-1,1])fullWeapon(oef?'schw16':'lmg0815',D(108,gy,s*14),D(oef?218:198,gy+4,s*14));
  NOBELT=nobelt;
  return faces.splice(0);
}
function d3Details(stamp,id){
  const S=1500/580,u=cm=>cm*S;
  for(const s of [-1,1]){pattee(stamp,'y+',u(205),s*u(350),u(40));pattee(stamp,'y-',u(204),s*u(360),u(34))}
  for(const d of ['z+','z-']){if(!id.startsWith('oe'))pattee(stamp,d,u(461),580-u(167),u(26));pattee(stamp,d,u(660),580-u(226),u(17))}
  return true;
}
// Croix noire à liseré blanc (forme simplifiée)
function balken(stamp,dir,a,b,r){
  for(const [c,q] of [[CROSSWHITE,1.15],[CROSSBLACK,1]]){
    stamp(dir,a,b,rectangle(2*r*q,.56*r*q+(q>1?.12*r:0)),c);
    stamp(dir,a,b,rectangle(.56*r*q+(q>1?.12*r:0),2*r*q),c);
  }
}

// ---- Chenilles : contour, crampons en relief (toutes les vues), système complet (vue éclatée) ----
const zMean=f=>f.pts.reduce((t,p)=>t+p[2],0)/f.pts.length;
// Une entrée par bloc de chenille : flancs intérieur et extérieur, contour (y vers le haut), longueur développée
function trackOutlines(list){
  const byPiece=new Map();
  for(const f of list)if(f.track==='cap'&&!f.decal)(byPiece.get(f.piece)||byPiece.set(f.piece,[]).get(f.piece)).push(f);
  return[...byPiece].flatMap(([own,caps])=>{
    if(caps.length<2)return[];
    const [inner,outer]=[...caps].sort((a,b)=>Math.abs(zMean(a))-Math.abs(zMean(b)));
    let poly=outer.pts.map(p=>[p[0],p[1]]);
    if(poly.reduce((t,p,i)=>{const q=poly[(i+1)%poly.length];return t+p[0]*q[1]-q[0]*p[1]},0)<0)poly.reverse();
    const cum=[0];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];cum.push(cum[i]+Math.hypot(q[0]-p[0],q[1]-p[1]))});
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),za=zMean(inner),zb=zMean(outer),h=Math.max(...ys)-Math.min(...ys);
    return za===zb||!h?[]:[{own,outer,poly,loop:{poly,cum,P:cum[poly.length]},x0:Math.min(...xs),x1:Math.max(...xs),h,za,zb}];
  });
}
// Prisme en travers de la chenille ; la face d’appui (arête 0) n’est jamais vue : on ne la crée pas
const across=(pts,z0,z1,col)=>solid(pts.map(([x,y])=>[x,y,z0]),pts.map(([x,y])=>[x,y,z1]),col,{skip:[0]});
// Crampon d’un maillon à l’abscisse at : posé à la distance lift du contour, il défile avec walk
function cleat(loop,at,pitch,lift,high,z0,z1,half){
  const o=loopPose(loop,at,0,half),Q=(a,v)=>[o.b[0]+o.t[0]*a+o.n[0]*v,o.b[1]+o.t[1]*a+o.n[1]*v],from=faces.length;
  across([Q(-pitch*.3,lift),Q(pitch*.3,lift),Q(pitch*.17,lift+high),Q(-pitch*.17,lift+high)],z0,z1,PAD);
  for(const f of faces.slice(from))f.walk={loop,s:at,half};
}
// ---- Vol : les pales tournent (f.prop = axe), le bord de fuite des ailerons, de la profondeur et de la direction bat (f.ctl) ----
function propel(draw){
  const from=faces.length;draw();
  const made=faces.slice(from),pts=made.flatMap(f=>f.pts),mid=i=>(Math.min(...pts.map(p=>p[i]))+Math.max(...pts.map(p=>p[i])))/2,axis=[mid(1),mid(2)];
  for(const f of made)f.prop=axis;
}
// Une seule charnière droite par gouverne ; faces et insignes sont coupés le long de cette ligne, pour se plier ensemble sans se recouvrir.
// shortcut: gouvernes trouvées à la forme des pièces (minces, à l’arrière ou en bout d’aile), sans débattement ni contour réel par appareil
// Ailerons à l’aile haute seulement, sauf Camel, SPAD et Caproni (ailerons sur les deux plans)
function clipHalf(f,side){   // moitié d’une face (ou d’un détail) d’un côté de la charnière ; l’arête de coupe n’est pas tracée
  const pts=[],edge=[];
  f.pts.forEach((p,i)=>{
    const q=f.pts[(i+1)%f.pts.length],a=side(p),b=side(q),cut=()=>p.map((v,k)=>v+(q[k]-v)*a/(a-b));
    if(a>=0){pts.push(p);edge.push(f.edge?.[i])}
    if((a>0&&b<0)||(a<0&&b>0)){pts.push(cut());edge.push(a>0?false:f.edge?.[i])}
  });
  return{...f,pts,edge};
}
export function rigFlight(list,id=''){
  if(!list.some(f=>f.prop))return list;
  const box=pts=>[0,1,2].map(i=>{const v=pts.map(p=>p[i]);return[Math.min(...v),Math.max(...v)]});
  const pieces=new Map();
  for(const f of list)if(!f.decal&&!f.prop&&!f.arm)(pieces.get(f.piece)||pieces.set(f.piece,[]).get(f.piece)).push(f);
  const [[X0,X1],[Y0,Y1],[,H]]=box(list.filter(f=>!f.arm).flatMap(f=>f.pts)),L=X1-X0;
  const wings=[],tail=[],fins=[];
  for(const [piece,group] of pieces){
    const [[x0,x1],[y0,y1],[z0,z1]]=box(group.flatMap(f=>f.pts)),dx=x1-x0,dy=y1-y0,dz=z1-z0,p={piece,x0,x1,dx,cy:(y0+y1)/2,cz:(z0+z1)/2,area:dx*dz,move:group[0].move.join()};
    if(dx<L*.035)continue;
    if(dy<dx*.22&&dz>H*.02){
      if(x1>X1-L*.12&&(x0+x1)/2>X0+L*.72)tail.push(p);
      else if(Math.abs(p.cz)>H*.55)wings.push(p);
    }else if(dz<dx*.15&&dy>L*.07&&(x0+x1)/2>X0+L*.75&&Math.abs(p.cz)<H*.45)fins.push(p);
  }
  const ctl=new Map(),set=(group,c)=>{for(const p of group)ctl.set(p.piece,c)};
  const both=/^(camel|ca3|spad21|gotha)/.test(id),top=Math.max(...wings.map(p=>p.cy));
  const low=id==='spad22';   // S.XXII : ailerons à l’aile basse seulement
  const groups=new Map();
  for(const p of wings)if(both||(p.cy>top-(Y1-Y0)*.2)!==low){const key=p.move+' '+Math.sign(p.cz);(groups.get(key)||groups.set(key,[]).get(key)).push(p)}
  for(const group of groups.values()){
    // droite de charnière x = a + b·|z|, ajustée sur les 70 % de corde de chaque tronçon
    const sum=(f)=>group.reduce((t,p)=>t+p.area*f(p),0),W=sum(()=>1),mz=sum(p=>Math.abs(p.cz))/W,mx=sum(p=>p.x1-p.dx*.3)/W,
      vz=sum(p=>(Math.abs(p.cz)-mz)**2),b=vz>1?sum(p=>(Math.abs(p.cz)-mz)*(p.x1-p.dx*.3-mx))/vz:0;
    set(group,{a:mx-b*mz,b,axis:1,s:Math.sign(group[0].cz),w:90});   // ailerons, en opposition
  }
  const big=l=>l.reduce((a,p)=>p.area>a.area?p:a);
  if(tail.length){const p=big(tail);set(tail,{a:p.x1-p.dx*.35,b:0,axis:1,s:1,w:130})}                        // profondeur
  if(fins.length){const end=Math.max(...fins.map(p=>p.x1)),rear=fins.filter(p=>p.x1>end-L*.03);for(const p of rear)set([p],{a:p.x1-p.dx*.45,b:0,axis:2,s:1,w:170})}   // direction
  const out=[],halves=new Map(),backs=new Map();
  const cut=(f,c)=>{const side=p=>p[0]-c.a-c.b*Math.abs(p[2]);return[clipHalf(f,p=>-side(p)),clipHalf(f,side)].map(g=>g.pts.length>2?g:null)};
  for(const f of list){
    const c=!f.decal&&!f.prop&&!f.arm&&ctl.get(f.piece);
    if(!c){if(!f.decal)out.push(f);continue}
    const [front,back]=cut(f,c);
    if(!back){out.push(f);continue}
    back.ctl=c;
    if(front)out.push(front);
    out.push(back);halves.set(f,[front,back]);(backs.get(f.piece)||backs.set(f.piece,[]).get(f.piece)).push(back);
  }
  // un insigne chevauche plusieurs bandes d’aile : chaque bande mobile qu’il couvre en reçoit sa part, sinon elle le recouvre
  const movers=[...backs.values()].flat(),span=(pts,k)=>[Math.min(...pts.map(q=>q[k])),Math.max(...pts.map(q=>q[k]))];
  for(const f of list)if(f.decal){
    const own=!f.prop&&!f.arm&&f.of&&ctl.get(f.of.piece);
    let placed=false;
    if(!f.prop&&!f.arm)for(const host of movers){
      const c=host.ctl;
      if(dot(host.n,f.n)<.9||Math.abs(dot(host.n,f.pts[0])-dot(host.n,host.pts[0]))>12)continue;
      const [z0,z1]=span(host.pts,2),back=cut(f,c)[1];
      if(!back)continue;
      const part=clipHalf(clipHalf(back,q=>q[2]-z0),q=>z1-q[2]);
      if(part.pts.length>2){out.push({...part,of:host,ctl:c});placed=true}
    }
    if(!own){out.push(f);continue}
    const [front,back]=cut(f,own),[of0,of1]=halves.get(f.of)||[f.of,null];   // moitié fixe, moitié mobile de la face porteuse
    if(front)out.push({...front,of:of0||of1});
    if(back&&!placed)out.push(of1?{...back,of:of1,ctl:own}:back);
  }
  return out;
}
// ---- Affichage : le bloc d’une chenille (flanc dessiné) devient son système en volume ----
// buildModel garde le bloc, qui sert à l’intérieur et aux gabarits ; seul l’affichage l’habille. En éclaté, le système descend.
// Le flanc plein disparaît : il cacherait ce qu’il recouvre ; la boucle de maillons, les roues et le châssis descendent dessous.
// shortcut: derrière une caisse, roues déduites du contour (folle, barbotin, galets fixes), pas relevées engin par engin ; à préciser si un plan du train est trouvé.
// Train à découvert : la plaque de flanc disparaît. Ailleurs (Mark, 2C…) le flanc est la caisse et reste.
const OPEN_GEAR=/^(ft.*|m17.*|sch.*|pg18|f21|f30|f30m|t18|t1829|t1830|t1845|t18m|su18|ford3|auKeg|sc1|sc2|a7|a7F|a7M|a7L|fi2|fi34|md.*)$/;
export function dressTracks(list,id,exploded=false){
  const tracks=trackOutlines(list);
  if(!tracks.length)return list;
  const gone=new Set(),made=[],keep=faces.splice(0),zOf=f=>f.pts.reduce((t,p)=>t+p[2],0)/f.pts.length;
  for(const {own,outer,poly,loop,x0,x1,h,za,zb} of tracks){
    const w=Math.abs(zb-za),zm=(za+zb)/2,side=Math.sign(zb)||1,P=loop.P;
    const n=Math.max(24,Math.min(40,Math.round(P/(h*.2)))),pitch=P/n,th=Math.min(pitch*.34,h*.07);
    // éléments dessinés sur le flanc (roues, châssis, ressorts) : mis en volume à leur place ; les grands fonds et les rivets partent avec la plaque
    const area=f=>Math.abs(f.pts.reduce((t,p,i)=>{const q=f.pts[(i+1)%f.pts.length];return t+p[0]*q[1]-q[0]*p[1]},0))/2;
    const drawn=list.filter(f=>f.decal&&f.of?.piece===own&&Math.abs(zMean(f)-zb)<1&&f.color!==RIVET&&area(f)<(x1-x0)*h*.2);
    // ni fonds de caisse vus en trompe-l’œil, ni maillons peints le long du contour (la vraie boucle est là)
    const far=pt=>Math.min(...poly.map((a,i)=>{const b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((pt[0]-a[0])*dx+(pt[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(pt[0]-a[0]-dx*t,pt[1]-a[1]-dy*t)}));
    const backdrop=f=>f.pts.length<10&&(f.color===HULL||f.color===HULL2)&&area(f)>(x1-x0)*h*.08;
    const painted=f=>f.color===SLOT&&area(f)<th*th*3&&far(f.pts[0])<th*2.5;
    for(let i=drawn.length-1;i>=0;i--)if(backdrop(drawn[i])||painted(drawn[i]))drawn.splice(i,1);
    // rien ne mord sur la chenille : chaque pièce reste à l’intérieur des patins ; une roue est rentrée, puis réduite s’il le faut
    const clear=th*1.15,near=pt=>poly.reduce((best,a,i)=>{
      const b=poly[(i+1)%poly.length],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey)||1,t=Math.max(0,Math.min(1,((pt[0]-a[0])*ex+(pt[1]-a[1])*ey)/(l*l))),q=[a[0]+ex*t,a[1]+ey*t],dist=Math.hypot(pt[0]-q[0],pt[1]-q[1]);
      return !best||dist<best.dist?{dist,q,n:[-ey/l,ex/l]}:best;
    },null),depth=(pt,e=near(pt))=>(pt[0]-e.q[0])*e.n[0]+(pt[1]-e.q[1])*e.n[1]<0?-e.dist:e.dist;
    const fits=new Map();
    for(const f of drawn)if(f.spin){const key=f.spin.map(Math.round).join(),R=Math.max(...f.pts.map(p=>Math.hypot(p[0]-f.spin[0],p[1]-f.spin[1])));fits.set(key,{spin:f.spin,R:Math.max(R,fits.get(key)?.R||0)})}
    for(const w of fits.values()){
      let c=[w.spin[0],w.spin[1]];
      for(let k=0;k<6;k++){const e=near(c),need=w.R+clear-depth(c,e);if(need<.5)break;c=[c[0]+e.n[0]*need,c[1]+e.n[1]*need]}
      w.k=Math.min(1,Math.max(0,depth(c)-clear)/w.R);w.c=c;
    }
    const source=new Map();
    for(let i=0;i<drawn.length;i++){
      const f=drawn[i],w=f.spin&&fits.get(f.spin.map(Math.round).join());
      const pts=f.pts.map(p=>{
        if(w)return[w.c[0]+(p[0]-w.spin[0])*w.k,w.c[1]+(p[1]-w.spin[1])*w.k,p[2]];
        const e=near(p);return depth(p,e)<clear?[e.q[0]+e.n[0]*clear,e.q[1]+e.n[1]*clear,p[2]]:p;
      });
      drawn[i]={...f,pts,...(w&&{spin:[...w.c,f.spin[2]*w.k]})};source.set(drawn[i],f);
    }
    const gear=OPEN_GEAR.test(id)&&drawn.some(f=>f.spin),plate=!gear;
    for(const f of list)if((f.of||f).piece===own&&!(plate&&(f.of||f).track==='cap'))gone.add(f);
    move=[outer.move[0],outer.move[1]-h*1.25,outer.move[2]];
    const prism=(pts,z0,z1,col)=>solid(pts.map(([x,y])=>[x,y,z0]),pts.map(([x,y])=>[x,y,z1]),col);
    // maillons : semelle, crampon, dent de guidage
    for(let i=0;i<n;i++){
      const at=pitch*(i+.5),half=pitch/2,o=loopPose(loop,at,0,half),Q=(a,v)=>[o.b[0]+o.t[0]*a+o.n[0]*v,o.b[1]+o.t[1]*a+o.n[1]*v],from=faces.length,l=o.l*.52;
      prism([Q(-l,0),Q(l,0),Q(l,-th),Q(-l,-th)],za,zb,BELT);
      across([Q(-l*.35,-th),Q(l*.35,-th),Q(l*.15,-th*2),Q(-l*.15,-th*2)],zm-w*.08,zm+w*.08,PLATE);
      for(const f of faces.slice(from))f.walk={loop,s:at,half};
      cleat(loop,at,pitch,0,th*.6,za+(zb-za)*.05,zb-(zb-za)*.05,half);
    }
    // hauteur libre du contour à l’abscisse x
    const span=x=>{const hit=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];if((p[0]-x)*(q[0]-x)<=0&&p[0]!==q[0])hit.push(p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]))});return[Math.min(...hit),Math.max(...hit)]};
    const wheel=(cx,cy,r,teeth)=>{
      const ring=(rr,k,a0=0)=>Array.from({length:k},(_,i)=>[cx+Math.cos(a0+i*2*Math.PI/k)*rr,cy+Math.sin(a0+i*2*Math.PI/k)*rr]),from=faces.length;
      prism(ring(r,14),zm-w*.28,zm+w*.28,HULL2);
      const discs=faces.slice(from).filter(f=>f.pts.length===14);
      if(teeth)for(let i=0;i<12;i++){const a=i*Math.PI/6,c=Math.cos(a),q=Math.sin(a),e=r*.09;prism([[cx+c*r*.97-q*e,cy+q*r*.97+c*e],[cx+c*r*1.17,cy+q*r*1.17],[cx+c*r*.97+q*e,cy+q*r*.97-c*e]],zm-w*.12,zm+w*.12,BELT)}
      for(const f of discs){
        const mark=(pts,color)=>faces.push({pts:pts.map(p=>[...p,f.pts[0][2]]),n:f.n,d:f.d,color,move:f.move,of:f,decal:true,edge:pts.map(()=>false),spin:[cx,cy,r]});
        for(let i=0;i<4;i++){const a=i*Math.PI/2;mark([0,1,2,3,4,5,6,7].map(j=>{const b=j*Math.PI/4;return[cx+Math.cos(a)*r*.56+Math.cos(b)*r*.17,cy+Math.sin(a)*r*.56+Math.sin(b)*r*.17]}),SLOT)}
        mark(ring(r*.22,10),BELT);mark(ring(r*.09,8),METAL);
      }
    };
    // essieu : traverse jusqu’à la caisse, là où était le flanc intérieur
    const axle=(x,y)=>prism([[x-th,y-th],[x+th,y-th],[x+th,y+th],[x-th,y+th]],za,za+(zb-za)*.45,BELT);
    // bouts de boucle : le plus grand cercle qui tient, au plus près de l’extrémité (folle devant, barbotin derrière)
    const endFit=(dir,inset)=>{
      let best={r:0};
      for(let k=1;k<=24;k++){
        const x=(dir>0?x0:x1)+dir*(x1-x0)*k/80,[lo,hi]=span(x),y=(lo+hi)/2,r=Math.min(h*.24,depth([x,y])-inset);
        if(r>best.r*1.04)best={x,y,r};
        if(r>=h*.2)break;
      }
      return best;
    };
    if(gear){
      const axles=new Map();
      for(const f of drawn){
        const from=faces.length,at=z=>f.pts.map(p=>[p[0],p[1],z]);
        solid(at(za+(zb-za)*.62),at(zb),f.color);
        if(f.spin){for(const g of faces.slice(from))g.spin=f.spin;axles.set(Math.round(f.spin[0])+' '+Math.round(f.spin[1]),f.spin)}
      }
      // longeron caché derrière les roues, qui les tient toutes
      const c=[...axles.values()].sort((a,b)=>a[0]-b[0]),beam=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=-dy/l*th*.7,v=dx/l*th*.7;across([[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]],za+(zb-za)*.3,za+(zb-za)*.64,FRAME)};
      // chaque axe rejoint le plus proche déjà relié : un arbre, pas un zigzag qui remplirait la chenille
      const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),done=c.slice(0,1),rest=c.slice(1);
      while(rest.length){
        let best;for(const a of done)rest.forEach((b,i)=>{if(!best||gap(a,b)<best[0])best=[gap(a,b),a,b,i]});
        beam(best[1],best[2]);done.push(best[2]);rest.splice(best[3],1);
      }
      for(const a of c)axle(a[0],a[1]);
      // bout sans roue dessinée : folle ou barbotin ajouté, pour que la chenille s’enroule sur quelque chose
      // shortcut: taille et place déduites du contour ; à relever si un plan montre le bout sous la tôle
      for(const dir of [1,-1]){
        const end=endFit(dir,clear);
        if(!end.r||[...fits.values()].some(w=>Math.abs(w.c[0]-end.x)<end.r+w.R*w.k*.5&&Math.abs(w.c[1]-end.y)<end.r+w.R*w.k*.5))continue;
        wheel(end.x,end.y,dir<0?end.r/1.17:end.r,dir<0);axle(end.x,end.y);
        if(c.length)beam([end.x,end.y],c.reduce((b,a)=>gap(a,[end.x,end.y])<gap(b,[end.x,end.y])?a:b));
      }
      // chaque pièce fixe (ressort, patte…) est reprise sur l’axe le plus proche
      for(const f of drawn)if(!f.spin){
        const m=[0,1].map(i=>f.pts.reduce((t,p)=>t+p[i],0)/f.pts.length),near=c.reduce((b,a)=>Math.hypot(a[0]-m[0],a[1]-m[1])<Math.hypot(b[0]-m[0],b[1]-m[1])?a:b);
        beam(m,near);
      }
    }else{
      // blindage conservé : les roues qui y étaient peintes ressortent en tambours, leurs détails reportés sur la face avant
      const wheels=new Map();
      for(const f of drawn)if(f.spin){const key=f.spin.map(Math.round).join();wheels.set(key,[...wheels.get(key)||[],f])}
      const down=move;
      for(const list of wheels.values()){
        const drum=list.reduce((a,b)=>area(b)>area(a)?b:a),z=zb+(zb-za)*.12,at=(f,z)=>f.pts.map(p=>[p[0],p[1],z]),from=faces.length;
        move=drum.move;
        solid(at(drum,zb),at(drum,z),drum.color);
        const front=faces.slice(from).find(g=>g.pts.every(p=>p[2]===z));
        for(const g of faces.slice(from))g.spin=drum.spin;
        for(const f of list){gone.add(source.get(f));if(f!==drum)faces.push({...f,pts:at(f,z),n:front.n,d:front.d,move:front.move,of:front})}
      }
      move=down;
    }
    if(!gear&&exploded){   // derrière le flanc, des roues génériques : visibles quand la boucle descend
    const inset=th*2.1,[front,rear]=[endFit(1,inset),endFit(-1,inset)];
    wheel(front.x,front.y,front.r,false);wheel(rear.x,rear.y,rear.r/1.17,true);
    // galets au ras du brin inférieur ; le longeron les relie de proche en proche, donc suit la forme de la chenille
    const sprung=/^a7/.test(id),rw=h*(sprung?.13:.09),from=front.x+front.r*.5+rw*2,to=rear.x-rear.r*.5-rw*2,count=Math.max(0,Math.floor((to-from)/(rw*2.3))+1),road=[];
    for(let i=0;i<count;i++){const x=count>1?from+(to-from)*i/(count-1):(from+to)/2,[lo]=span(x);road.push([x,lo+inset+rw]);wheel(x,lo+inset+rw,rw,false)}
    const bar=(a,b,t,col)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=-dy/l*t,v=dx/l*t;prism([[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]],zm-side*w*.4,zm-side*w*.26,col)};
    const axles=[[front.x,front.y],...road,[rear.x,rear.y]];
    for(let i=1;i<axles.length;i++)bar(axles[i-1],axles[i],th*.55,FRAME);
    for(const a of axles)axle(a[0],a[1]);
    // A7V : châssis suspendu, un ressort au-dessus de chaque paire de galets
    if(sprung)for(let i=0;i+1<road.length;i+=2){
      const cx=(road[i][0]+road[i+1][0])/2,cy=(road[i][1]+road[i+1][1])/2,zf=zm+side*w*.3;
      for(let c=0;c<4;c++){const y=cy+rw*(.5+c*.42),half=rw*(c%2?.35:.65);prism([[cx-half,y],[cx+half,y],[cx+half,y+rw*.3],[cx-half,y+rw*.3]],zm-side*w*.4,zf,c%2?BELT:HULL)}
    }
    }
    made.push(...faces.splice(0));
  }
  faces.push(...keep);
  return[...list.filter(f=>!gone.has(f)),...made];
}
export function buildModel(key, male) {
  ARMS=loadout(key,male);KEY=key;MALE=male;JOINTS=[];WHEELS=[];WLOG=[];
  try {
    const out = key==='willieT' ? decorate([...willie, ...turret], 'willie') : decorate(
      key==='willie'?willie:AIR.has(key)?buildAir(key):CAMEL.has(key)?buildCamel(key):SPAD.has(key)?buildSpad(key):GOTHA.has(key)?buildGotha(key):HP.has(key)?buildHP(key):D7.has(key)?buildD7(key):D3.has(key)?buildD3(key):N17.has(key)?buildN17(key):CAPRONI.has(key)?buildCaproni(key):isFT(key)?buildFT(key):EXTRA[key]?buildExtra(key):key.startsWith('a7')?buildA7(key):buildMark(key,male), key);
    // Plusieurs armes identiques : on les numérote
    for (const j of JOINTS) {
      const same = JOINTS.filter(o => o.weapon && o.weapon === j.weapon);
      if (same.length > 1) j.label += ' n°' + (same.indexOf(j) + 1);
    }
    // Véhicule à roues : les roues avant (hors roues de secours) braquent ensemble, sur une seule commande
    const live = WHEELS.filter(w => !w.spare).map(w => { const pts = w.faces.flatMap(f => f.pts); return { ...w, c: [0, 1, 2].map(i => pts.reduce((t, p) => t + p[i], 0) / pts.length) }; });
    if (live.length && !out.some(f => f.track)) {
      const front = Math.min(...live.map(w => w.c[0])), id = JOINTS.length;
      for (const w of live.filter(w => w.c[0] < front + 5)) {
        const j = { id, label: 'Direction (roues avant)', pivot: w.c, axis: [0, 0, 1], yaw: [-30, 30], pitch: null, src: 'logique' }, own = new Set(w.faces);
        JOINTS.push(j);
        for (const f of out) if (own.has(f.of || f)) f.rig = [...(f.rig || []), j];
      }
    }
    // Avions : les écarts saisis sont trop faibles pour se voir, on les porte au quart de la longueur de l’appareil
    if([AIR,CAMEL,SPAD,GOTHA,HP,D7,D3,N17,CAPRONI].some(set=>set.has(key))){
      let x0=Infinity,x1=-Infinity,far=1;
      for(const f of out){for(const p of f.pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])}far=Math.max(far,Math.hypot(...f.move))}
      const gain=Math.max(1,(x1-x0)*.25/far);
      for(const f of out)f.move=f.move.map(v=>v*gain);
    }
    out.joints = JOINTS;out.weapons = WLOG;
    return openings(clearance(out));
  } finally { KEY = ''; }
}
// ---- Intérieur (vue en transparence) ----
// Disposition ESTIMÉE : le gabarit vient de la coque dessinée, la place du moteur de ce qu'on sait du véhicule ;
// les cotes des éléments sont des proportions plausibles, pas des relevés. Les intérieurs sourcés sont listés dans data/plans.js.
const INSIDE={iron:[84,88,90],engine:[62,80,68],tank:[136,72,54],wood:[160,120,78],seat:[120,78,58],brass:[180,148,72],steel:[112,116,118],crew:[86,108,140],skin:[214,170,140],boots:[58,46,38]};
// Intérieurs relevés sur une coupe d'époque (plans/historique) : [x0,x1,y0,y1 en pixels de l'image, demi-largeur en part de la caisse, couleur, paire de chaque côté ?].
// avant : bord droit de l'image ; px : bouts de chenille (cote hors tout) ; sol : ligne du sol. Les cotes sont lues à l'œil sur l'image, à quelques pour cent près.
const COUPES={
  // parts : ['drum', cx, cy, rayon, demi-largeur, couleur]  cylindre d'axe transversal (volant, réducteur, réservoir)
  //         ['rod', x0, y0, x1, y1, rayon, couleur, z]       tige (levier, pédale, collecteur) ; z en part de la demi-largeur de caisse
  //         ['chair', x arrière, y assise, longueur, y haut du dossier, y du sol, z]  siège à dossier et pied, tourné vers l'avant
  medB:{px:[100,1785],sol:752,floor:632,deck:345,boxes:[
    [240,335,490,635,.45,'tank',1],[430,610,500,620,.6,'steel'],[830,1000,400,590,.42,'engine'],
    [1010,1100,370,620,.4,'steel'],[420,1450,632,644,.88,'iron']],
  parts:[
    ['chair',1310,505,75,395,632,0],
    ['rod',1405,545,1430,385,3.5,'steel',-.08],['rod',1425,550,1458,400,3.5,'steel',.08],               // leviers de conduite
    ['rod',1470,525,1522,452,5,'steel',-.07],['rod',1475,535,1528,465,5,'steel',.07],                   // pédales d'embrayage et de frein
    ...[0,1,2,3].map(i=>['box',840+i*42,872+i*42,345,400,.3,'steel']),['rod',815,338,1005,338,7,'iron',0], // culasses et collecteur d'échappement
    ['drum',1070,490,70,.32,'steel'],['drum',1165,480,58,.36,'steel'],                                    // volant moteur, embrayage
    ['drum',510,555,60,.55,'steel'],['drum',590,540,45,.5,'steel']]},                                     // réducteurs vers les barbotins
  medC:{px:[112,1578],sol:625,floor:535,deck:310,boxes:[
    [470,760,300,520,.42,'engine'],[790,920,150,390,.5,'steel'],[780,990,430,515,.4,'steel'],
    [1000,1300,305,317,.85,'iron'],[420,1250,535,547,.85,'iron']],
  parts:[
    ['drum',290,450,88,.5,'tank'],                                                                       // réservoir d'essence cylindrique
    ...[0,1,2,3,4,5].map(i=>['box',520+i*38,550+i*38,295,385,.25,'steel']),                              // six cylindres
    ['drum',785,455,48,.35,'steel'],['drum',970,475,45,.35,'steel'],                                      // volant, boîte de vitesses
    ['chair',1225,420,70,330,535,0],
    ['rod',1300,510,1345,405,3.5,'steel',-.08],['rod',1320,515,1370,420,3.5,'steel',.08],               // leviers
    ['rod',1380,515,1425,470,5,'steel',-.07],['rod',1385,525,1430,480,5,'steel',.07],                   // pédales
    ['chair',1070,305,55,215,310,-.35],['chair',1190,305,55,215,310,.35]]}                              // servants dans le compartiment de combat
};
// Longueur hors tout réelle (m) : fixe l'échelle des aménagements intérieurs, car les modèles n'ont pas tous la même unité
const LEN_M={willie:8,willieT:8,mother:9.9,mk1:9.9,mk2:9.9,mk3:9.9,mk4:8.05,mkD:8.05,mark5:8.05,mk5s:9.8,mk5ss:9.8,mk8:10.4,mk9:9.7,fcm1a:8.35,fcm1a75:8.35,
  ftR:5,ftOm:5,ftOc:5,ftGm:5,ftGc:5,ft75:5,ft75c:5,ft31:5,ftProj:5,ftTSF:5,m17m:5,m17c:5,m17tsf:5,m17a1:5,
  a7:7.35,a7F:7.35,a7U:7.35,a7M:7.35,a7L:8,medB:6.45,medC:6.6,whip:6.1,sch:6.3,sch2:4.63,sch3:5.45,sch3t:5.45,sc25:8.3,mk6:8,mk7:8.4,md:9.7,md0:9.7,md2:9.7,mdL:9.7,mdT:9.7,pg18:4,sc1:8.8,sc2:8.8,scA:8.9,sc220:8.9,sc280:8.9,
  lk2:5.1,strv21:5.7,strv29:5.7,strv21c:5.7,lk1:5.08,orion1:7,orion2:7,orion2t:7,kw:13,obs:8,fi2:4.9,fi34:4.9,f21:5,f30:5,f30m:5,t18:3.5,t1829:3.5,t1830:3.5,t1845:3.5,t18m:3.5,su18:3.5,ford3:4.1,
  rr14:4.9,rr20:4.9,rr20a:4.9,rr21i:4.9,rr24:4.9,lanch:5,min14:5,min37:5,au2:4.9,au3:4.9,auPut:5,auKeg:5,pgAC:4.5,pgAM:4.5,
  lzm:4.8,lz1:4.8,wam:5,wam15:5,wl50:5,wl80:5,wh17:5,gc1:8.5,gcg:9,ev4:6,a5p:6.5,c2:10.3,c2bis:12,c2L:10.3,gar:5.5,garN:5.5,jep:4.52,jepCh:4.52,tsar:17.8};
// Renault FT (char mitrailleur) : coupe de profil, avant à gauche ; coordonnées en pixels de plans/historique/renault-ft/ft-coupe.jpg agrandie ×3
const FT_CUT={px:[2,1045],sol:625,floor:510,deck:300,front:'left',standing:true,boxes:[
    [135,1060,505,515,.9,'iron'],[622,632,175,505,.98,'iron'],                       // plancher, cloison pare-feu
    [635,750,175,340,.5,'tank'],                                                    // réservoir d'essence derrière le tireur
    [775,850,160,420,.7,'steel'],[868,1050,300,500,.42,'engine'],[880,975,245,300,.34,'steel'],   // radiateur et ventilateur, moteur, culasse
    [940,1000,440,500,.25,'steel']],                                                // réservoir d'huile
  people:[   // bassin, épaules, jambes [genou, pied] × 2 (gauche/droite), main : pixels de la coupe
    {hip:[360,445],shoulder:[385,335],legs:[[[225,420],[125,440]],[[225,420],[125,440]]],hand:[270,350]},   // conducteur adossé, jambes tendues vers les pédales
    {hip:[502,288],shoulder:[506,186],legs:[[[482,400],[470,488]],[[522,400],[528,488]]],hand:[430,150],turret:true}    // tireur debout derrière la mitrailleuse
  ],
  parts:[
    ['drum',725,398,70,.3,'steel'],['drum',1085,405,38,.3,'steel'],                  // boîte de vitesses (grand pignon), volant moteur et embrayage
    ['rod',395,470,240,452,17,'seat',-.1],['rod',395,470,240,452,17,'seat',.1],['rod',398,470,388,385,9,'seat',-.1],['rod',398,470,388,385,9,'seat',.1],  // coussin incliné et dossier
    ['rod',230,505,225,345,3.5,'steel',-.24],['rod',230,505,225,345,3.5,'steel',.24],   // leviers de direction
    ['rod',135,455,163,432,5,'steel',-.12],['rod',139,462,167,440,5,'steel',.12]]};  // pédales d'embrayage et de frein
const REAR_ENGINE=/^(fcm|ft|m17|t18|su18|f21|f30|lk2|kw)/;
const enginePlace=(key,tracked)=>REAR_ENGINE.test(key)?'rear':/^(whip|lk)/.test(key)?'front':tracked?'center':'front';
const area3=pts=>{let n=[0,0,0];pts.forEach((p,i)=>{const k=cross(p,pts[(i+1)%pts.length]);n=n.map((v,j)=>v+k[j])});return Math.hypot(...n)/2};
function wmedian(items){ // médiane pondérée [valeur, poids]
  const t=items.reduce((a,[,w])=>a+w,0);let acc=0;
  for(const [v,w] of items.sort((a,b)=>a[0]-b[0])){acc+=w;if(acc>=t/2)return v}
}
const ibox=(x0,x1,y0,y1,z0,z1,color)=>{
  if(x1-x0<1||y1-y0<1||z1-z0<1)return;
  solid([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],color);
};
// Enveloppe convexe 2D d'un nuage de points, et intervalle [min,max] qu'elle occupe sur la droite de coordonnée c (axe 0 = x, 1 = y de l'enveloppe)
function convex(pts){
  pts=[...new Map(pts.map(p=>[p.join(','),p])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),out=[];
  for(const pass of [pts,[...pts].reverse()]){const n=out.length;for(const p of pass){while(out.length>n+1&&cr(out[out.length-2],out[out.length-1],p)<=0)out.pop();out.push(p)}out.pop()}
  return out;
}
function span(poly,axis,c){ // coupe de l'enveloppe par la droite coord[axis]=c : renvoie [min,max] de l'autre coordonnée
  const o=1-axis;let lo=Infinity,hi=-Infinity;
  poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length];if((a[axis]-c)*(b[axis]-c)>0)return;const d=b[axis]-a[axis],t=d?(c-a[axis])/d:0,v=a[o]+(b[o]-a[o])*t;lo=Math.min(lo,v);hi=Math.max(hi,v)});
  return lo<=hi?[lo,hi]:null;
}
// Homme en tenue (UNI) : c(n) donne n cm réels en unités du modèle. Renvoie person(bassin, épaules, regard, jambes, main).
function makePerson(c,UNI){
  // Deux os (L1 puis L2) de la racine a vers la cible t : l'articulation plie du côté de 'pole' ; angle intérieur borné
  // (coude et genou entre 35° et 172° : ni plié sur lui-même, ni bloqué ni hyper-étendu), donc la cible est ramenée à la portée réelle du membre
  const ik=(a,t,L1,L2,pole)=>{
    const dv=sub(t,a),D0=Math.hypot(...dv)||1e-6,rad=Math.PI/180,len=th=>Math.sqrt(L1*L1+L2*L2-2*L1*L2*Math.cos(th*rad));
    const D=Math.min(len(172),Math.max(len(35),D0)),u=dv.map(v=>v/D0),pu=pole.reduce((s,v,i)=>s+v*u[i],0);
    let p=pole.map((v,i)=>v-u[i]*pu);const pn=Math.hypot(...p);p=pn>1e-6?p.map(v=>v/pn):[0,1,0];
    const x=(L1*L1-L2*L2+D*D)/(2*D),h=Math.sqrt(Math.max(0,L1*L1-x*x));
    return[a.map((v,i)=>v+u[i]*x+p[i]*h),a.map((v,i)=>v+u[i]*D)];
  };
  // homme : bassin P, épaules S (donnent l'inclinaison du tronc, bornée à 40° de la verticale), regard dans le sens f = [fx, fz],
  // jambes [[genou, pied] × 2] (le genou n'indique que le côté où plie la jambe), main H ; points du modèle
  const person=(P,S,f,legs,H,maxTilt=40,toe)=>{
    const add=(a,b)=>a.map((v,i)=>v+b[i]),F=[f[0],0,f[1]],pl=[-f[1],0,f[0]],N=12,k=(v,s)=>v.map(x=>x*s),{tunic,trousers,boots,head}=UNI;
    let U=sub(S,P);const tilt=Math.min(Math.atan2(Math.hypot(U[0],U[2]),U[1]),maxTilt*Math.PI/180),az=Math.atan2(U[2],U[0]);   // tronc : angle avec la verticale
    U=[Math.sin(tilt)*Math.cos(az),Math.cos(tilt),Math.sin(tilt)*Math.sin(az)];
    const d=F.reduce((t,v,i)=>t+v*U[i],0),G=sub(F,k(U,d)),fw=k(G,1/Math.hypot(...G));      // avant, dans le plan du tronc
    const atT=(h,s=0,dd=0)=>add(add(P,k(U,c(h))),add(k(pl,c(s)),k(fw,c(dd))));             // h cm le long du tronc, s cm de côté, dd cm en avant
    // couché, la tête se relève : au-delà de 56 cm (cou), l'axe de la tête passe peu à peu du tronc à la verticale et le visage regarde devant
    const w=Math.max(0,Math.min(1,(tilt*180/Math.PI-40)/40)),UH0=U.map((v,i)=>v*(1-w)+[0,1,0][i]*w),UH=k(UH0,1/Math.hypot(...UH0)),dH=F.reduce((t,v,i)=>t+v*UH[i],0),GH=sub(F,k(UH,dH)),fwH=k(GH,1/Math.hypot(...GH));
    const at=(h,s=0,dd=0)=>h<56?atT(h,s,dd):add(add(atT(56),k(UH,c(h-56))),add(k(pl,c(s)),k(fwH,c(dd))));
    const limb=(a,b,r0,r1,cl=tunic)=>rod(a,b,c(r0),cl,c(r1),N);
    // tronc : bassin large, taille fine, poitrine, épaules ; cou ; tête ovale
    limb(at(0,0,-2),at(14),16,14);limb(at(14),at(34,0,1),14,17.5);limb(at(34,0,1),at(50,0,2),17.5,19);limb(at(50,0,2),at(53,0,2),19,6);
    limb(at(53,0,2),at(57,0,3),5,5,INSIDE.skin);
    limb(at(56,0,3),at(61,0,4),6,8.5,INSIDE.skin);limb(at(61,0,4),at(69,0,4),8.5,9,INSIDE.skin);limb(at(69,0,4),at(75,0,3),9,5.5,INSIDE.skin);
    // détails de la tenue (UNI.kit), posés sur la surface réelle du tronc : centre cz(h) et rayon R0(h) suivent les cônes empilés ci-dessus
    const kit=UNI.kit||[],LE=UNI.leather||[86,58,36],dark=(col,f)=>col.map(v=>Math.round(v*f)),BRASS=[190,160,74],BTN=tunic.reduce((s,v)=>s+v,0)<150?[170,170,170]:BRASS;
    const cz=h=>h<14?-2+h/7:h<34?(h-14)/20:h<50?1+(h-34)/16:2;
    const R0=h=>h<14?16-2*h/14:h<34?14+3.5*(h-14)/20:h<50?17.5+1.5*(h-34)/16:Math.max(6,19-13*(h-50)/3);
    const surf=(h,t,off=0)=>{const r=.966*R0(h)-.3+off;return at(h,r*Math.sin(t),cz(h)+r*Math.cos(t))};   // point à l'angle t (0 = devant, π = dos), off cm hors du tronc (12 pans : apothème .966 R)
    const patch=(h0,h1,t0,t1,th,col,n=4)=>{   // plaque courbe qui épouse le tronc, épaisse de th
      const ring=off=>{const o=[];for(let i=0;i<=n;i++)o.push(surf(h0,t0+(t1-t0)*i/n,off));for(let i=n;i>=0;i--)o.push(surf(h1,t0+(t1-t0)*i/n,off));return o};
      solid(ring(0),ring(th),col);
    };
    const around=(h,s,w,ht,th,col,t=0)=>{const R=.966*R0(h);patch(h-ht/2,h+ht/2,t+(s-w/2)/R,t+(s+w/2)/R,th,col,3)};   // plaque de w × ht cm, s cm à côté de l'angle t
    const band=(pts,r,col)=>{for(let i=0;i<pts.length-1;i++)rod(pts[i],pts[i+1],c(r),col,c(r),6)};
    if(UNI.rank)for(const sg of [-1,1])for(let n=0;n<UNI.rank;n++){const h=48.2-n*1.8,R=.966*R0(h);band([surf(h,sg*Math.asin(7/R),.4),surf(h,sg*Math.asin(15/R),.4)],.7,[196,164,70])}   // barrettes
    if(kit.includes('collar'))limb(at(50.5,0,2),at(54,0,3),8.8,7.2,dark(tunic,.82));
    if(kit.includes('scarf')){limb(at(50.5,0,2.5),at(55.5,0,3),9.6,7.6,[232,228,214]);around(43,1.5,6,14,1.6,[232,228,214])}   // écharpe blanche d'aviateur
    if(kit.includes('buttons'))for(const hh of [23,30,37,44])band([surf(hh,0,-.2),surf(hh,0,.9)],.55,BTN);
    if(kit.includes('pockets')){for(const s of [-7.5,7.5]){around(38,s,7.5,8,1,dark(tunic,.88));around(41.5,s,7.8,2.2,1.4,dark(tunic,.78))}for(const t of [-.62,.62])patch(3.5,13,t-.17,t+.17,1,dark(tunic,.88),3)}   // poches de poitrine (avec rabat) et de basque
    for(const sg of [-1,1]){const R=.966*R0(49),a=Math.asin(7/R),b=Math.asin(17/R);band([0,1,2,3,4].map(i=>surf(49,sg*(a+(b-a)*i/4),.6)),1.2,dark(tunic,.9))}   // bretelles d'épaule
    if(UNI.belt){const pts=[0,1,2,3,4,5].map(i=>{const h=21+27*i/5,R=.966*R0(h);return surf(h,Math.asin(13*i/5/R),.9)});band(pts,1.1,UNI.belt)}   // baudrier de cuir en bandoulière
    if(kit.includes('belt')){limb(at(15,0,cz(15)),at(19,0,cz(19)),R0(15)*.966+.8,R0(19)*.966+.8,UNI.belt||LE);around(17,0,5.5,4.2,1.6,BRASS)}   // ceinturon et boucle
    if(kit.includes('pouches'))for(const s of [-12,-6.5,6.5,12])around(17.2,s,5.2,6.6,2,dark(LE,.95));   // cartouchières
    if(kit.includes('canteen')){const R=.966*R0(10);band([surf(3,1.35,1.8),surf(15,1.35,1.8)],3.6,dark(LE,.88))}   // bidon sur la hanche
    if(kit.includes('haversack'))patch(15,35,Math.PI-.55,Math.PI+.55,4.5,dark(LE,.92),6);   // musette dans le dos
    if(kit.includes('holster'))patch(6,19,-1.75,-1.35,3.6,[36,28,24],3);   // étui de pistolet sur la cuisse gauche
    // visage : yeux, nez, oreilles (la face est du côté 'en avant')
    for(const sg of [-1,1]){limb(at(66,sg*3.3,12.4),at(66,sg*3.3,13.3),.9,.9,[26,22,22]);limb(at(64,sg*9,3),at(64,sg*9.8,3),2.6,2.6,INSIDE.skin)}
    limb(at(64.5,0,12.4),at(63,0,15),1.4,1.1,INSIDE.skin);
    // coiffure de la tenue : le casque a une jugulaire de cuir sous le menton, la casquette un bandeau, une visière plate et un insigne
    const hc=head.color,STRAP=[44,32,24],BAND=[30,28,28],GOLD=[200,168,72];
    const visor=(h,len,wid,drop,col)=>{   // visière plate : demi-ellipse en avant du front, inclinée vers le bas
      const top=[],bot=[];
      for(let i=0;i<=12;i++){const t=-Math.PI/2+i*Math.PI/12,x=Math.cos(t),s=Math.sin(t);top.push(at(h-drop*x,s*wid,4+x*len));bot.push(at(h-.9-drop*x,s*wid,4+x*len))}
      solid(top,bot,col);
    };
    const strap=()=>{for(const sg of [-1,1]){limb(at(65,sg*10,3),at(56.5,sg*5.5,6),.8,.8,STRAP)}limb(at(56.5,-5.5,6),at(56.5,5.5,6),.8,.8,STRAP)};   // jugulaire sous le menton
    ({
      adrian:()=>{limb(at(66,0,4),at(72,0,4),10.5,10,hc);limb(at(72,0,4),at(79,0,3),10,3,hc);visor(66.5,9,8.5,1.5,hc);strap();limb(at(70,0,13),at(70,0,14.4),2.6,2.6,GOLD)},   // bombe à cimier, visière, jugulaire, insigne
      brodie:()=>{limb(at(66,0,4),at(67.5,0,4),15,15,hc);limb(at(67,0,4),at(75,0,4),10.5,6.5,hc);limb(at(75,0,4),at(77,0,4),6.5,1,hc);strap()},   // bol à large bord plat, jugulaire
      stahlhelm:()=>{limb(at(65,0,4),at(75,0,4),11.5,8.5,hc);limb(at(75,0,4),at(77,0,4),8.5,2,hc);visor(66.5,4.5,8.5,.6,hc);limb(at(60.5,0,-3),at(66,0,-1),9.5,11.5,hc);strap()},   // visière courte, protège-nuque, jugulaire
      cap:()=>{limb(at(66,0,4),at(72.5,0,4),9.8,9.8,hc);limb(at(72.5,0,4),at(74,0,4),10.8,10.8,hc);limb(at(66,0,4),at(68,0,4),10.1,10.1,BAND);visor(66.5,8,8.5,1.2,hc)},   // coiffe plate, bandeau, visière
      tank:()=>{limb(at(61,0,4),at(72,0,4),10,10.5,hc);limb(at(72,0,4),at(77,0,4),10.5,5,hc);limb(at(60.5,0,4),at(65,0,4),10.5,10,INSIDE.steel);for(const sg of [-1,1])limb(at(62,sg*9.8,3.5),at(66,sg*9.8,3.5),3,3,hc);strap()},   // casque matelassé, oreillettes, jugulaire
      flight:()=>{limb(at(61,0,4),at(72,0,4),10,10.2,hc);limb(at(72,0,4),at(77,0,4),10.2,6,hc);limb(at(66,0,4),at(69,0,4),10.4,10.4,BAND);for(const sg of [-1,1])limb(at(67.5,sg*3.6,12.6),at(67.5,sg*3.6,14),3,3,[150,165,168])},   // calotte de cuir, lunettes sur le front
      peaked:()=>{limb(at(66,0,4),at(74,0,4),10.5,11.5,hc);limb(at(74,0,4),at(75.5,0,4),12.5,12.5,hc);limb(at(66,0,4),at(69.5,0,4),10.9,11.2,BAND);visor(66.5,11,9.5,2,BAND);limb(at(67.8,0,14.4),at(67.8,0,15.6),1.8,1.8,GOLD)},   // haut fond, bandeau noir, visière noire, cocarde
      beret:()=>{limb(at(67,0,4),at(72,0,4),10.5,12,hc);limb(at(72,0,4),at(73.5,0,4),12,11,hc);limb(at(69,0,14),at(69,0,15),1.8,1.8,GOLD)}
    })[head.kind]();
    // Jambes : cuisse 42 cm, mollet 40 cm, botte (genou borné par ik) ; les genoux restent écartés d'au moins 14,5 cm
    const dot3=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],cm=c(1),SIDES=[-1,1];
    const leg=SIDES.map((sg,j)=>{
      const hip=add(add(P,[0,c(3),0]),k(pl,c(10*sg))),[kn,ft]=legs[j].map(p=>add(p,k(pl,c(10*sg))));
      const [knee,foot]=ik(hip,ft,c(42),c(40),sub(kn,hip));
      return {hip,knee,foot};
    });
    const gap=Math.abs(dot3(sub(leg[0].knee,leg[1].knee),pl))/cm;
    if(gap<14.5)SIDES.forEach((sg,j)=>{leg[j].knee=add(leg[j].knee,k(pl,c((14.5-gap)/2*sg)))});
    for(const {hip,knee,foot} of leg){
      limb(hip,knee,9,6.5,trousers);limb(knee,foot,6.5,4.5,trousers);limb(foot,add(foot,k(toe||F,c(12))),5,4,boots);
      const at2=t=>add(knee,k(sub(foot,knee),t)),cr=t=>6.5-2*t;   // le mollet, de t = 0 (genou) à 1 (cheville)
      if(kit.includes('puttees'))for(let t=.3,n=0;t<.93;t+=.1,n++)limb(at2(t),at2(t+.1),cr(t)+.8,cr(t+.1)+.8,dark(trousers,n%2?.8:.92));   // bandes molletières enroulées
      if(kit.includes('gaiters'))limb(at2(.55),at2(.98),cr(.55)+.7,cr(.98)+.7,dark(LE,1.05));   // guêtres de toile
      if(kit.includes('tall')){limb(at2(.2),at2(.98),cr(.2)+.5,cr(.98)+.5,boots);limb(at2(.2),at2(.26),cr(.2)+1.3,cr(.2)+1.3,dark(boots,1.25))}   // bottes montantes, pantalon rentré
    }
    // Obstacles des bras : tronc (ellipse de 18 cm de large sur 12 de profond, du bassin aux épaules), cuisses et mollets, tête
    const segs=leg.flatMap(({hip,knee,foot})=>[[hip,knee,9.5],[knee,foot,7]]),headC=at(66,0,4),headR=head.kind==='brodie'?15:12.5;
    const near=(p,a,b)=>{const ab=sub(b,a),t=Math.max(0,Math.min(1,dot3(sub(p,a),ab)/dot3(ab,ab)));return add(a,k(ab,t))};
    const clear=(p,rp)=>{   // repousse le point p (membre de rayon rp cm) hors de ces volumes
      for(let it=0;it<3;it++){
        const rel=sub(p,P),h=dot3(rel,U)/cm,s=dot3(rel,pl)/cm,dd=dot3(rel,fw)/cm,A=18+rp,B=12+rp;
        if(h>-6&&h<54){const q=(s/A)**2+(dd/B)**2;if(q<1){const f=q>1e-6?1/Math.sqrt(q):0,s2=f?s*f:A;p=add(add(P,k(U,h*cm)),add(k(pl,s2*cm),k(fw,dd*f*cm)))}}
        for(const [a,b,r] of segs){const n=near(p,a,b),d=Math.hypot(...sub(p,n)),R=c(r+rp);if(d<R)p=add(n,k(d>1e-6?k(sub(p,n),1/d):pl,R))}
        const d=Math.hypot(...sub(p,headC)),R=c(headR+rp);if(d<R)p=add(headC,k(sub(p,headC),R/(d||1)));
      }
      return p;
    };
    // Bras : bras 29 cm, avant-bras 26 cm ; épaule à 21 cm de l'axe, coude et main tenus hors des volumes ci-dessus
    SIDES.forEach((sg,j)=>{
      const sh=at(48,sg*21,2),raw=Array.isArray(H[0])?H[j]:add(H,k(pl,c(6*sg))),raised=raw[1]>sh[1]-c(5),hand=clear(raw,raised?8:3.5);   // main levée : la main (8 cm) ne doit pas entrer dans la tête
      let [elbow,h]=ik(sh,hand,c(29),c(26),raised?[pl[0]*sg,.25,pl[2]*sg]:[pl[0]*sg*.5,-.85,pl[2]*sg*.5]);   // main levée (salut) : coude écarté
      const mid=k(add(sh,elbow),.5),moved=sub(clear(mid,5.5),mid);   // le milieu du bras ne traverse pas le corps : le coude suit
      elbow=clear(add(elbow,k(moved,2)),5);
      const mid2=k(add(elbow,h),.5);elbow=clear(add(elbow,k(sub(clear(mid2,4.5),mid2),2)),5);   // l'avant-bras non plus
      const fore=sub(h,elbow);h=add(elbow,k(fore,Math.min(1,c(26)/(Math.hypot(...fore)||1))));
      const along=k(sub(h,elbow),c(4)/(Math.hypot(...sub(h,elbow))||1));   // la main (8 cm) est centrée sur le poignet calculé
      const fdir=k(sub(h,elbow),1/(Math.hypot(...sub(h,elbow))||1));
      limb(sh,elbow,5.5,4.5);limb(elbow,h,4.5,3.5);limb(sub(h,k(fdir,c(7))),sub(h,k(fdir,c(4))),4.4,4.2,dark(tunic,.8));limb(sub(h,along),add(h,along),3.5,3,INSIDE.skin);   // manchette
    });
  };
  return person;
}
const add3=(a,b)=>a.map((v,i)=>v+b[i]);
export function buildInterior(key,ext){
  faces.length=0;move=[0,0,0];KEY='';
  const hull=ext.filter(f=>(f.color===HULL||f.color===HULL2)&&!f.arm&&!f.decal&&f.pts.length>2);
  if(!hull.length)return[];
  const inPlace=ext.filter(f=>f.arm&&!f.decal).map(f=>({...f,move:[0,0,0],ex:f.move})); // ex : déplacement en éclaté ; armes déjà dessinées (avec leurs articulations), en plein dans cette vue
  const ex=i=>hull.flatMap(f=>f.pts.map(p=>p[i]));
  const x0=Math.min(...ex(0)),x1=Math.max(...ex(0)),Lh=x1-x0;
  const tracked=ext.some(f=>f.track);
  const axles=[...new Map(ext.filter(f=>f.wheel&&!f.spare&&f.pts.length===24).map(f=>{const m=[0,1,2].map(i=>f.pts.reduce((t,p)=>t+p[i],0)/24);return[Math.round(m[0]),{x:m[0],y:m[1],z:Math.abs(m[2])}]})).values()];   // un essieu par abscisse de roue
  const ib2=(...a)=>ibox(...a);
  const allx=ext.filter(f=>!f.arm).flatMap(f=>f.pts.map(p=>p[0])),U=(Math.max(...allx)-Math.min(...allx))/((LEN_M[key]||5)*100),c=n=>n*U;   // U : unités de modèle par cm réel ; c(n) : n cm réels en unités
  const person=makePerson(c,uniform(INFO[key]&&nation(key),INFO[key]?.[1]));   // tenue de l'équipage : nation et année du véhicule
  // homme assis (cotes réelles) : bassin P, cuisses vers l'avant, mains vers 'hand'
  const man=(P,f,hand)=>{
    const knee=add3(P,[f[0]*c(42),c(3),f[1]*c(42)]),foot=[knee[0],Math.max(yF,knee[1]-c(38)),knee[2]];
    person(P,add3(P,[0,1,0]),f,[[knee,foot],[knee,foot]],hand);
  };
  const wide=Math.max(...ex(2));
  const inner=tracked?Math.min(...ext.filter(f=>f.track==='cap').flatMap(f=>f.pts.map(p=>Math.abs(p[2]))),wide):wide*.82;
  const W=Math.min(inner,wide)*.9;
  const roofY=Math.max(...ex(1));
  const cut=COUPES[key]||(/^(ft(R|Om|Oc|Gm|Gc|75|75c|31|TSF|Proj)|m17)/.test(key)?FT_CUT:null);
  let X,Y,PX;
  if(cut){
    const tr=ext.filter(f=>f.track).flatMap(f=>f.pts),tx0=Math.min(...tr.map(p=>p[0])),tx1=Math.max(...tr.map(p=>p[0])),gy=Math.min(...tr.map(p=>p[1]));
    const sc=(tx1-tx0)/(cut.px[1]-cut.px[0]);X=cut.front==='left'?px=>tx0+(px-cut.px[0])*sc:px=>tx1-(px-cut.px[0])*sc;Y=py=>gy+(cut.sol-py)*sc;PX=sc;
  }
  const up=hull.filter(f=>f.n[1]>.9),down=hull.filter(f=>f.n[1]<-.9);
  // sol : la plus basse des grandes plaques de dessous (pas le dessous d'une tourelle ou d'un sponson)
  const bigDown=Math.max(0,...down.map(f=>area3(f.pts))),lowDown=down.filter(f=>area3(f.pts)>=bigDown*.3).map(f=>f.pts[0][1]);
  const roof=wmedian(up.map(f=>[f.pts[0][1],area3(f.pts)]))??Math.min(...ex(1))+(Math.max(...ex(1))-Math.min(...ex(1)))*.7;
  const belly=lowDown.length?Math.min(...lowDown):Math.min(...ex(1));
  const yF=cut?Y(cut.floor):belly+28,h=Math.max(60,(cut?Y(cut.deck):roof)-yF),xa=x0+Lh*.15,xb=x1-Lh*.13;
  const at=(t,len)=>{const a=xa+(xb-xa-len)*t;return[a,a+len]}; // t : 0 avant, 1 arrière
  // Silhouette de la caisse (de côté et de dessus) : une pièce estimée est rognée pour y tenir ; strict : supprimée si elle dépasse trop
  const sideP=convex(hull.flatMap(f=>f.pts.map(p=>[p[0],p[1]]))),topP=convex(hull.flatMap(f=>f.pts.map(p=>[p[0],p[2]])));
  const ib=(a0,a1,y0,y1,z0,z1,col,strict)=>{
    const s0=span(sideP,1,y0+1),s1=span(sideP,1,y1-1);
    if(!s0||!s1)return;
    const lo=Math.max(s0[0],s1[0])+3,hi=Math.min(s0[1],s1[1])-3,x0=Math.max(a0,lo),x1=Math.min(a1,hi);
    const tz=span(topP,0,(x0+x1)/2);
    if(!tz)return;
    const zl=Math.max(z0,tz[0]+3),zh=Math.min(z1,tz[1]-3);
    if(strict&&(x0-a0>6||a1-x1>6||zl-z0>6||z1-zh>6))return;
    ibox(x0,x1,y0,y1,zl,zh,col);
  };
  // éclaté de l’intérieur : chaque bloc (moteur, transmission, conduite, poste d’arme) part d’un seul tenant ; une arme suit sa tourelle
  let mark=faces.length,way=[0,0,0];
  const bloc=next=>{
    const made=faces.slice(mark);
    if(made.length){
      const pts=made.flatMap(f=>f.pts),mid=i=>pts.reduce((t,p)=>t+p[i],0)/pts.length;
      const ex=way||[(mid(0)-(x0+x1)/2)*.9,Math.max(0,mid(1)-yF)*.6+h*1.1,mid(2)*1.6];
      for(const f of made)f.ex=ex;
    }
    way=next;mark=faces.length;
  };
  // plancher
  if(!cut)ib(xa,xb,yF-8,yF,-W*.88,W*.88,INSIDE.iron);
  if(cut){
    for(const q of cut.people||[]){
      bloc();
      const M=p=>[X(p[0]),Y(p[1]),0],n0=faces.length;person(M(q.hip),M(q.shoulder),[-1,0],q.legs.map(l=>l.map(M)),M(q.hand));
      if(q.turret){const rig=[...new Set((ext.joints||[]).map(j=>j.carrier).filter(Boolean))];if(rig.length)for(const f of faces.slice(n0))f.rig=rig}   // l'homme debout dans la tourelle tourne avec elle
    }
    for(const p of cut.parts||[]){
      bloc();
      const [kind]=p;
      if(kind==='drum'){const [,cx,cy,r,hw,col]=p;rod([X(cx),Y(cy),-hw*W],[X(cx),Y(cy),hw*W],r*PX,INSIDE[col])}
      else if(kind==='rod'){const [,x0,y0,x1,y1,r,col,z,r2=r]=p;rod([X(x0),Y(y0),z*W],[X(x1),Y(y1),z*W],r*PX,INSIDE[col],r2*PX,12)}
      else if(kind==='box'){const [,a,b,c,d,hw,col]=p;ibox(Math.min(X(a),X(b)),Math.max(X(a),X(b)),Math.min(Y(c),Y(d)),Math.max(Y(c),Y(d)),-W*hw,W*hw,INSIDE[col])}
      else if(kind==='chair'){
        const [,xb,yp,len,yt,yf,z]=p,zc=z*W,hw=W*.14;
        const xs=(a,b)=>[Math.min(X(a),X(b)),Math.max(X(a),X(b))],dir=Math.sign(len)||1;
        ibox(...xs(xb+len,xb),Y(yp+12),Y(yp),zc-hw,zc+hw,INSIDE.seat);                    // assise
        ibox(...xs(xb,xb-dir*12),Y(yp),Y(yt),zc-hw,zc+hw,INSIDE.seat);                    // dossier, côté arrière
        ibox(...xs(xb+len/2+8,xb+len/2-8),Y(yf),Y(yp+12),zc-W*.03,zc+W*.03,INSIDE.steel); // pied
      }
    }
    bloc();
    for(const [a,b,c,d,hw,col,pair] of cut.boxes)for(const sg of pair?[-1,1]:[0])
      ibox(Math.min(X(a),X(b)),Math.max(X(a),X(b)),Math.min(Y(c),Y(d)),Math.min(Math.max(Y(c),Y(d)),roofY-4),sg?Math.min(sg*W*.9,sg*W*(.9-hw)):-W*hw,sg?Math.max(sg*W*.9,sg*W*(.9-hw)):W*hw,INSIDE[col]);
  }else{
  // moteur, radiateur, réservoirs
  bloc();
  const place=enginePlace(key,tracked),Le=Math.min(Lh*.26,Lh*.3),t=place==='front'?.1:place==='rear'?.97:.5;
  const [e0,e1]=at(t,Le),ey1=yF+h*.5;
  ib(e0,e1,yF,ey1,-W*.42,W*.42,INSIDE.engine);                       // bloc
  ib(e0+Le*.12,e1-Le*.12,ey1,ey1+h*.1,-W*.34,W*.34,INSIDE.steel);    // culasse
  for(let i=0;i<4;i++){const c0=e0+Le*(.14+.2*i);ib(c0,c0+Le*.13,ey1+h*.1,ey1+h*.2,-W*.3,W*.3,INSIDE.steel)}   // quatre cylindres
  rod([place==='rear'?e0-6:e1+6,yF+h*.25,-W*.3],[place==='rear'?e0-6:e1+6,yF+h*.25,W*.3],Math.min(h*.16,22),INSIDE.steel);   // volant moteur
  const rad=place==='rear'?[e0-26,e0]:[e1,e1+26];                         // radiateur côté bout de caisse le plus proche
  const radx=place==='front'?[e0-26,e0]:rad;
  ib(radx[0],radx[1],yF+h*.04,yF+h*.6,-W*.7,W*.7,INSIDE.steel);
  const ty0=roof-h*.3,ty1=roof-h*.1,tl=Lh*.07;
  for(const sgn of [-1,1])ib(e0+Le*.1,e0+Le*.1+tl,ty0,ty1,sgn*W*.78,sgn*W*.98>W?sgn*W:sgn*W*.98,INSIDE.tank);   // réservoirs d'essence
  bloc();
  // transmission : arbre le long du plancher vers le bout de caisse opposé au radiateur
  const toRear=place!=='rear';
  const ts=span(sideP,1,yF+h*.16);
  if(place==='rear'){            // moteur au fond : boîte de vitesses collée au volant, cloison pare-feu devant le radiateur, pas d'arbre jusqu'à l'avant
    ib(e0-78,e0-30,yF,yF+h*.3,-W*.22,W*.22,INSIDE.steel);
    ib(e0-34,e0-30,yF,roof-h*.1,-W*.98,W*.98,INSIDE.iron);
  }else if(!tracked&&axles.length>1){   // roues : arbre de transmission du moteur au différentiel de l'essieu arrière, ponts transversaux
    const ra=axles.reduce((m,q)=>q.x>m.x?q:m),fa=axles.reduce((m,q)=>q.x<m.x?q:m);
    rod([e1,yF+c(8),0],[ra.x,ra.y,0],c(4),INSIDE.steel);                                  // arbre incliné, de la sortie de boîte au différentiel
    ib2(ra.x-c(16),ra.x+c(16),ra.y-c(13),ra.y+c(13),-c(22),c(22),INSIDE.steel);               // différentiel
    for(const q of [ra,fa])rod([q.x,q.y,-q.z],[q.x,q.y,q.z],c(3),INSIDE.steel);                // essieux
  }else if(ts)rod([Math.max(toRear?e1:xa,ts[0]+4),yF+h*.16,0],[Math.min(toRear?xb:e0,ts[1]-4),yF+h*.16,0],9,INSIDE.steel);
  bloc();
  // poste de conduite : siège et colonne de direction, à l'avant
  const dx=place==='front'?Math.max(xa+Lh*.12,e1+c(35)):xa+Lh*.12;   // moteur à l'avant : le conducteur s'assoit derrière lui
  // cotes réelles (cm) × U : assise à 35 cm du sol, 40 × 40 cm, dossier de 40 cm, volant de 35 cm de diamètre
  const sh=Math.min(c(35),h*.45),hw=Math.min(c(20),W*.3);
  ib(dx,dx+c(40),yF+sh-c(4),yF+sh,-hw,hw,INSIDE.seat);                          // assise
  ib(dx+c(36),dx+c(40),yF+sh,yF+sh+Math.min(c(40),h*.4),-hw,hw,INSIDE.seat);    // dossier
  ib(dx+c(15),dx+c(25),yF,yF+sh-c(4),-c(4),c(4),INSIDE.steel);                  // pied
  rod([dx-c(45),yF+c(25),0],[dx-c(12),yF+c(75),0],c(2.5),INSIDE.steel);         // colonne de direction
  rod([dx-c(12),yF+c(75),-c(17)],[dx-c(12),yF+c(75),c(17)],c(1.5),INSIDE.steel); // volant
  man([dx+c(22),yF+sh+c(4),0],[-1,0],[dx-c(12),yF+c(75),0]);
  for(const z of [-1,1]){
    rod([dx-c(5),yF+sh+c(2),z*(hw+c(8))],[dx-c(25),yF+c(70),z*(hw+c(8))],c(1.5),INSIDE.steel);   // leviers de vitesse et de frein
    rod([dx-c(55),yF+c(3),z*c(10)],[dx-c(40),yF+c(15),z*c(10)],c(2.5),INSIDE.brass);             // pédales
  }
  }
  // armes entières (culasse, poignées, alimentation), au même calibre que le tube dessiné dehors ; support, siège et caisse à munitions
  const seen=[],outer=ext.filter(f=>f.arm&&!f.decal);
  bloc();
  for(const wp of ext.weapons||[]){
    const {id,base:p,d,L}=wp,parts=ARMS3D[id]||null,car=(ext.joints||[]).some(j=>j.mount&&j.mount.base===p&&j.carrier);
    if(seen.some(q=>Math.hypot(q[0]-p[0],q[2]-p[2])<30&&Math.abs(q[1]-p[1])<30))continue;seen.push(p);
    const gapTo=f=>Math.hypot(...p.map((v,i)=>v-f.pts[0][i]));
    bloc(outer.length?outer.reduce((a,f)=>gapTo(f)<gapTo(a)?f:a).move:null);
    const hx=Math.hypot(d[0],d[2])||1,u=[d[0]/hx,d[2]/hx];
    // échelle : la distance rotule-bouche dessinée dehors fixe celle de l'arme entière (la rotule est aux tourillons, sinon à 40 % de la longueur)
    // arme sans modèle entier : pas de partie ajoutée, mais son servant et son siège sont quand même là (arrière supposé à 30 cm de la rotule)
    const ends=!parts?[100]:parts.flatMap(([kind,a,b])=>kind==='t'?[b]:kind==='s'?[a[0],b[0]]:a.map(q=>q[0])),lcm=Math.max(...ends);
    const tr=!parts?null:parts.find(([kind,a,b])=>kind==='s'&&a[0]===b[0]&&a[1]===b[1]&&a[2]===-b[2]),pcm=tr?tr[1][0]:lcm*.4;
    const reach=L*Math.max(...(SHAPES[id]||[[0,1]]).map(q=>q[1])),k=reach/pcm,M=p.map((v,i)=>v+d[i]*reach);
    const n0=faces.length;
    if(parts)fullWeapon(id,M,M.map((v,i)=>v-d[i]*k*lcm),undefined,undefined,pcm);
    if(wp.face&&wp.face.rig)for(const f of faces.slice(n0))f.rig=wp.face.rig;   // la partie ajoutée suit la direction, le site et la tourelle de l'arme
    const back=parts?k*lcm-reach:c(30),rx=p[0]-u[0]*back,rz=p[2]-u[1]*back;          // arrière de l'arme
    const out=Math.abs(p[2])>W,sg=Math.sign(p[2])||1,yS=out?Math.max(yF,Math.min(p[1]-h*.5,roof-h*.45)):yF;
    // Schneider CA : parois droites, le plancher du servant s’arrête au flanc (demi-largeur 106 cm)
    const side=z=>key.startsWith('sch')?Math.max(-c(104),Math.min(c(104),z)):z;
    if(out)ib(p[0]-(car?c(45):c(110)),p[0]+(car?c(45):c(110)),yS-c(4),yS,side(car?p[2]-c(45):sg*W*.88),side(p[2]+(car?c(45):sg*c(40))),INSIDE.iron);     // sol du servant
    const bx=p[0]-u[0]*c(30),bz=p[2]-u[1]*c(30);
    if(!(cut&&cut.standing))ib(bx-c(4),bx+c(4),out?yS:p[1]-c(25),p[1]-c(10),bz-c(4),bz+c(4),INSIDE.steel,true);                                               // support : montant jusqu'au sol sur pivot extérieur, simple console sous un mantelet ou une tourelle
    let sx=rx-u[0]*c(35),sz=rz-u[1]*c(35);const n1=faces.length;
    const turret=wp.face?.rig?.find(j=>!j.weapon&&/^Tourelle/.test(j.label));   // pas un mantelet : le servant est derrière lui
    if(turret){   // servant de tourelle : il reste sous elle, même si l'arrière de l'arme entière demanderait de reculer davantage
      const behind=(x,z)=>(turret.pivot[0]-x)*u[0]+(turret.pivot[2]-z)*u[1];
      const wall=Math.max(...ext.filter(f=>!f.arm&&!f.decal&&f.rig?.includes(turret)).flatMap(f=>f.pts.map(q=>behind(q[0],q[2]))));
      const over=behind(sx,sz)-(wall-c(30));
      if(over>0){sx+=u[0]*over;sz+=u[1]*over}
    }
    if(!cut||!cut.standing){
    {   // siège : assise à ~45 cm sous l'axe de l'arme (au moins 12 cm au-dessus du sol), dossier côté opposé à l'arme, fût mince jusqu'au sol
      const ys=Math.max(yS+c(25),p[1]-c(40)),a=c(17),b=c(2);
      ib(sx-a,sx+a,ys,ys+c(4),sz-a,sz+a,INSIDE.seat,true);
      ib(sx-u[0]*a-Math.abs(u[1])*a-b,sx-u[0]*a+Math.abs(u[1])*a+b,ys+c(4),ys+c(40),sz-u[1]*a-Math.abs(u[0])*a-b,sz-u[1]*a+Math.abs(u[0])*a+b,INSIDE.seat,true);
      ib(sx-c(3),sx+c(3),yS,ys,sz-c(3),sz+c(3),INSIDE.steel,true);
      man([sx,ys+c(4),sz],[u[0],u[1]],p);
    }}
    if(wp.face&&wp.face.rig)for(const f of faces.slice(n1))f.rig=wp.face.rig.map(j=>j.weapon?{...j,yawOnly:true}:j);   // siège et servant suivent la tourelle et la direction de l'arme, pas son site
    if(!(cut&&cut.standing))ib(p[0]-u[0]*c(10)-c(18),p[0]-u[0]*c(10)+c(18),yS,yS+c(25),p[2]-u[1]*c(10)+(sg>0?-c(50):c(20)),p[2]-u[1]*c(10)+(sg>0?-c(20):c(50)),INSIDE.brass,true); // munitions
  }
  bloc();
  return [...inPlace,...faces.splice(0)];
}
export { dot, circle, PALETTES, HULL, HULL2, BELT, FRAME, WOOD, GUN, PLATE, RIVET, INK };

// Soldat debout, sans arme, en tenue de parade : dos droit, regard devant, poses réglementaires selon le rôle.
// 1 unité = 1 cm, face à -x ; cm : x vers l'arrière, y vers le haut, z de côté ; mains [z positif, z négatif].
const ATTENTION = { spread: 0, hands: [[0, 73, 21], [0, 73, -21]] };            // garde-à-vous : talons joints, mains le long des coutures
const POSES = {
  Fantassin: ATTENTION,
  Aviateur: ATTENTION,
  Tankiste: { spread: 7, hands: [[12, 90, 6], [12, 90, -6]] },                   // repos : pieds écartés, mains croisées dans le dos
  Officier: { spread: 0, hands: [[0, 73, 21], [-7, 148, -9]] }                   // garde-à-vous, la main droite au salut (bord de la coiffure)
};
export function soldierFaces(uni, role = 'Fantassin') {
  part(0, 0, 0);
  const { spread, hands } = POSES[role] || POSES.Fantassin;
  makePerson(n => n, uni)([0, 83, 0], [0, 132, 0], [-1, 0], [[[-1, 46, spread], [0, 4, spread]], [[-1, 46, -spread], [0, 4, -spread]]], hands);
  return faces.splice(0);
}

// Une arme seule et entière, pour sa fiche (bouche à gauche).
export function weaponFaces(id) {
  part(0, 0, 0);
  fullWeapon(id, [-130, 0, 0], [130, 0, 0]);
  if (id === 'mg08') { const k = 260 / 118; schlitten(-130 + 68 * k, 0, k); }   // posée sur son affût
  return faces.splice(0);
}

// Affût Schlitten 08 déployé (photos ICM / musée) : deux grandes plaques en quart de rond de chaque côté du manchon, un long traîneau en gouttière qui descend vers l'arrière (rails, plancher, mécanisme de pointage),
// deux jambes avant coudées issues des plaques, deux jambes arrière courbes issues de la queue du traîneau, pieds à patins plats. Tout est rattaché : chaque pièce part d'un point d'une autre.
// (hx, y) : pivot des plaques et axe de l'arme, k : échelle ; le sol est à 72 cm sous l'axe.
function schlitten(hx, y, k = 1) {
  const P = (dx, dy, dz) => [hx + k * dx, y + k * dy, k * dz], bar = (a, b, r) => rod(P(...a), P(...b), r * k, GUN, r * k, 6);
  const slab = (pts, z0, z1, col) => solid(pts.map(([dx, dy]) => P(dx, dy, z0)), pts.map(([dx, dy]) => P(dx, dy, z1)), col);   // polygone du plan (dx, dy) extrudé en z
  const PL = [74, 80, 66], SH = [58, 62, 54], R = 32, th = 25 * Math.PI / 180, u = [Math.cos(th), -Math.sin(th)], n = [-Math.sin(th), -Math.cos(th)], C = [16, -9];   // u : pente du traîneau, n : sa perpendiculaire vers l'avant-bas
  const B = [C[0] + .7 * R * n[0], C[1] + .7 * R * n[1]], E = B, tail = B[0] + 50, fl = dx => B[1] - .33 * (dx - B[0]);   // fl : hauteur du plancher, dans le prolongement du bord droit de la plaque
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  rod(P(-3, 0, 0), P(4, 0, 0), 8.4 * k, GUN, 8.4 * k, 18);                                  // collier sur le manchon
  bar([0, -5, -10], [0, -5, 10], 2.2);                                                        // axe entre les deux plaques, à travers le collier
  const arc = Array.from({ length: 10 }, (_, i) => { const t = i * 10 * Math.PI / 180; return [C[0] + R * (-Math.cos(t) * u[0] + Math.sin(t) * .7 * n[0]), C[1] + R * (-Math.cos(t) * u[1] + Math.sin(t) * .7 * n[1])]; });   // quart de rond : coin au bout avant du traîneau, bord haut dans le prolongement des rails (vers l'avant), bord avant perpendiculaire, courbe vers l'avant-bas
  for (const s of [-1, 1]) {
    slab([C, ...arc], 8 * s, 11 * s, PL);
    for (let i = 0; i < arc.length - 1; i++) bar([arc[i][0], arc[i][1], 11.8 * s], [arc[i + 1][0], arc[i + 1][1], 11.8 * s], 1.3);   // bourrelet de la tranche arrondie                                              // plaque
    bar([E[0], E[1], 9.5 * s], [tail, fl(tail), 9.5 * s], 1.8);                                  // rail, depuis le bas-arrière de la plaque
    const top = [arc[4][0], arc[4][1], 12.4 * s], kn = [top[0] - 14, -42, 20 * s], ft = [top[0] - 34, -71, 32 * s];   // jambe avant : part du milieu de l'arc
    bar(top, kn, 2.4); bar(kn, ft, 2.2); slab([[ft[0] - 5, -72], [ft[0] + 5, -72], [ft[0] + 5, -70.5], [ft[0] - 5, -70.5]], ft[2] - 5, ft[2] + 5, SH);
    const rt = [tail, fl(tail), 9.5 * s], rk = [tail + 10, fl(tail) - 10, 25 * s], rf = [tail + 20, -71, 38 * s];   // jambe arrière : part du bout du rail
    bar(rt, rk, 2.3); bar(rk, rf, 2.2); slab([[rf[0] - 5, -72], [rf[0] + 5, -72], [rf[0] + 5, -70.5], [rf[0] - 5, -70.5]], rf[2] - 5, rf[2] + 5, SH);
  }
  slab([[E[0], E[1]], [tail, fl(tail)], [tail, fl(tail) - 1.6], [E[0], E[1] - 1.6]], -9.5, 9.5, PL);   // plancher entre les rails
  const leg = lerp([arc[4][0], arc[4][1], 12.4], [arc[4][0] - 14, -42, 20], .8); bar([leg[0], leg[1], -leg[2]], [leg[0], leg[1], leg[2]], 1.6);   // entretoise : de jambe à jambe
  slab([[28, fl(28) + 1.6], [50, fl(50) + 1.6], [50, fl(50) + 10], [28, fl(28) + 10]], -7, 7, [64, 68, 58]);   // boîtier de pointage posé sur le plancher
  bar([34, fl(34) + 10, 0], [18, -6, 0], 1.4);                                              // bras de pointage : du boîtier au dessous de l'arme
}

// Tireur et son arme, pour la fiche d'une arme. mode : 'main' (à la hanche), 'bipied' (couché), 'trepied' (à genoux), 'traineau' (couché, affût Schlitten),
// 'roues' (à genoux, affût à roues) ; len = longueur de l'arme en cm ; crew : ajoute le servant (chargeur, pourvoyeur) avec la caisse de munitions.
// Même repère que soldierFaces ; face à -x, sol à y = 0. La bouche est à gauche.
export const wielderFaces = (...args) => { NOBELT = true; try { return wielderInner(...args); } finally { NOBELT = false; } };
function wielderInner(uni, id, mode, len, crew = false, water = false) {
  part(0, 0, 0);
  const person = makePerson(n => n, uni), L = len, TAN = [150, 130, 70];
  const bar = (a, b, r = 1.6, col = GUN) => rod(a, b, r, col, r, 6);
  const box = (x0, x1, y0, y1, z0, z1, col) => {
    const q = z => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
    solid(q(z0), q(z1), col);
  };
  const hold = (R, M, drop, grip = 0.3) => [0, 1].map(j => {   // mains sur l'arme, en 65 % et grip (30 %) depuis la crosse, sous l'axe
    const t = [0.65, grip][j];
    return [R[0] + (M[0] - R[0]) * t, R[1] - drop[j], R[2] + [4, -4][j]];
  });
  const can = (at, jacket) => {   // bidon d'eau en cuivre posé au sol, tuyau vers le manchon de refroidissement
    rod(at, [at[0], 28, at[2]], 9, [170, 98, 52], 9, 12); rod([at[0], 28, at[2]], [at[0], 30, at[2]], 4, [170, 98, 52], 4, 8);
    bar([at[0], 30, at[2]], [at[0], 44, at[2] * 0.7 + jacket[2] * 0.3], 0.9, [40, 36, 30]); bar([at[0], 44, at[2] * 0.7 + jacket[2] * 0.3], jacket, 0.9, [40, 36, 30]);
  };
  const chain = (A, E, H) => {   // bande de cartouches tendue de la caisse A à l'arme E, passant par la main H
    const C = H.map((v, i) => 2 * v - (A[i] + E[i]) / 2), at = u => A.map((v, i) => (1 - u) ** 2 * v + 2 * (1 - u) * u * C[i] + u * u * E[i]);
    for (let n = 0; n < 40; n++) {   // cartouches côte à côte, axe parallèle à celui de l'arme (balle vers la bouche)
      const [x, y, z] = at(n / 40);
      bar([x - 2.9, y, z], [x + 2.9, y, z], .66, [176, 142, 70]); bar([x - 5.6, y, z], [x - 2.9, y, z], .46, [120, 120, 126]);
    }
  };
  const rifle = (butt, muzzle) => {   // fusil sommaire : crosse de bois, canon d'acier
    const mid = butt.map((v, i) => v + (muzzle[i] - v) * 0.3);
    bar(butt, mid, 2.2, WOOD); bar(mid, muzzle, 0.9);
  };
  const guard = (P, f) => {   // guetteur à genoux, fusil au port, qui couvre les autres en regardant vers l'extérieur (f = [fx, fz])
    const pt = (d, y, s = 0) => [P[0] + f[0] * d - f[1] * s, y, P[2] + f[1] * d + f[0] * s];
    const butt = pt(-12, P[1] + 34), muzzle = pt(95, P[1] + 40);
    rifle(butt, muzzle);
    person(P, pt(22, P[1] + 48), f, [[pt(20, 44), pt(36, 4)], [pt(18, 6), pt(-28, 8)]],
      [pt(80, P[1] + 38), pt(25, P[1] + 34)].map(h => [h[0], h[1] - 5, h[2]]));
  };
  const kneel = (R, hands, P = [32, 48, 0]) => person(P, [P[0] - 22, P[1] + 48, 0], [-1, 0], [[[12, 44, 0], [-4, 4, 0]], [[14, 6, 0], [60, 8, 0]]], hands);
  const lie = (R, hands) => {
    const P = [72, 17, 0];
    person(P, [P[0] - 52, P[1] + 9, 0], [-1, 0], [[[110, 10, 0], [147, 5, 0]], [[110, 10, 0], [147, 5, 0]]], hands, 80, [1, 0, 0]);
  };
  const parts = ARMS3D[id], span = Math.max(...parts.flatMap(([k, a, b]) => k === 't' ? [b] : k === 's' ? [a[0], b[0]] : a.map(q => q[0])));
  const gw = parts.filter(q => q[0] === 'p' && q[4] === 'wood').map(q => q[1].map(v => v[0])).filter(xs => Math.max(...xs) - Math.min(...xs) < 8).flat();
  const gf = gw.length ? gw.reduce((t, v) => t + v, 0) / gw.length / span : .7;   // poignée-pistolet : sa position, en fraction de la longueur depuis la bouche
  if (mode === 'main' && L < 50) {   // arme de poing : bras tendu, la main sur la poignée (7 cm sous l'axe), l'autre bras le long du corps
    const M = [-50 - gf * L, 135, 5], R = [M[0] + L, M[1], M[2]];
    fullWeapon(id, M, R);
    person([0, 83, 0], [0, 132, 0], [-1, 0], [[[-1, 46, 6], [0, 4, 6]], [[-1, 46, -6], [0, 4, -6]]], [[M[0] + gf * L, M[1] - 7, M[2]], [-2, 90, -17]]);
    return faces.splice(0);
  }
  if (mode === 'epaule') {   // carabine : crosse à l'épaule, une main à la poignée, l'autre sous le canon
    const R = [-8, 140.5, 14], M = [R[0] - L, R[1], R[2]];   // plaque de crosse (7 cm sous l'axe) dans le creux de l'épaule droite, à hauteur d'épaule : la joue repose sur le haut de la crosse
    fullWeapon(id, M, R);
    person([0, 83, 0], [0, 132, 0], [-1, 0], [[[-1, 46, 6], [0, 4, 6]], [[-1, 46, -6], [0, 4, -6]]], [[M[0] + gf * L, R[1] - 7, R[2]], [M[0] + .4 * L, R[1] - 4.5, R[2]]]);
    return faces.splice(0);
  }
  if (mode === 'main') {
    const R = [-22, 106, 0], M = [-22 - L, 106, 0];
    fullWeapon(id, M, R);
    if (id === 'mg0815') {   // tambour de bande (Gurttrommel) : axe parallèle au canon, accolé au flanc droit du boîtier derrière le manchon ; face ronde vers la bouche, pan coupé côté boîtier (photos)
      const x0 = M[0] + L * 0.585, zc = -12.1, y = R[1] - 2.5, rx = 8.5, ry = 8.5;   // face intérieure plaquée contre le boîtier (demi-largeur 3,6 cm)
      const prof = [];   // dessus et côté extérieur arrondis ; dessous et côté collé à l'arme plats ; pan coupé en haut côté boîtier
      for (let phi = 80; phi <= 270; phi += 22.5) { const t = phi * Math.PI / 180; prof.push([Math.cos(t) * rx, Math.sin(t) * ry]); }
      prof.push([rx, -ry], [rx, 1.5]);
      const at = (x, k = 1) => prof.map(([u, v]) => [x, y + v * k, zc + u * k]);
      solid(at(x0), at(x0 + 9), [96, 98, 78]);                   // corps du tambour
      solid(at(x0 - 1.2, .9), at(x0, .9), [112, 114, 90]);       // couvercle en léger relief, face avant
      for (const [dz, dy] of [[1, 0], [0, 1], [.7, .7], [.7, -.7]]) rod([x0 - 1.2, y - dy * 7, zc - dz * 7], [x0 - 1.2, y + dy * 7, zc + dz * 7], .55, BELT, .55, 6);   // nervures
      rod([x0 - 1.2, y, zc], [x0 - 2.4, y, zc], 2.2, BELT, 2.2, 10);   // moyeu
    }
    person([0, 83, 0], [0, 132, 0], [-1, 0], [[[-1, 46, 6], [0, 4, 6]], [[-1, 46, -6], [0, 4, -6]]], hold(R, M, [7, 6], id === 'mg0815' ? 0.25 : 0.3));
    return faces.splice(0);
  }
  let R, M, feed;   // crosse, bouche, point d'alimentation de l'arme
  if (mode === 'bipied') {
    const own = { mg0815: 26.5, fm2429: 22.5 }[id], y = own || 29;   // arme à bipied propre : l'axe est à la hauteur des jambes dessinées
    R = [22, y, -19]; M = [22 - L, y, -19];
    fullWeapon(id, M, R);
    if (!own) { const A = [M[0] + L * 0.22, y - 3, -19]; for (const s of [-1, 1]) bar(A, [A[0] - 12, 1, -19 + 14 * s], 1.1); }   // bipied
    lie(R, [[R[0] - 0.25 * L, y - 7, -13], [R[0] - 18, y - 6, -19]]);
    if (water) can([M[0] + 24, 0, -40], [M[0] + 14, y - 3, -19]);
    feed = [R[0] - 0.3 * L, y + 4, -19 - 8];   // alimentation du côté droit de l'arme, côté du servant
  } else {
    const y = mode === 'trepied' ? 76 : mode === 'traineau' ? 72 : 62;
    R = [-14, y, 0]; M = [-14 - L, y, 0];
    fullWeapon(id, M, R);
    const T = [R[0] - L * 0.45, y - 6, 0];
    bar([T[0] + 6, y - 2, 0], T, 2.4);                                    // berceau sous l'arme
    if (mode === 'trepied') {   // trépied tubulaire (photo) : deux jambes avant écartées, une arrière, chacune sur un patin rond ; tête en berceau à deux flasques
      const feet = [[T[0] - 30, 38], [T[0] - 30, -38], [T[0] + 42, 0]];
      for (const [fx, fz] of feet) { bar(T, [fx, 3, fz], 2.3); rod([fx, 0, fz], [fx, 2.2, fz], 5.5, GUN, 5.5, 14); }
      for (const s of [-1, 1]) { const q = z => [[T[0] - 6, y - 14, z], [T[0] + 8, y - 14, z], [T[0] + 8, y - 2, z], [T[0] - 6, y - 2, z]]; solid(q(5 * s), q(7 * s), [64, 68, 58]); }
    }
    else if (mode === 'traineau') {
      schlitten(T[0] + 3, y);
    } else {   // affût à roues : essieu, deux roues, flèche arrière au sol
      bar([T[0], 28, -40], [T[0], 28, 40], 1.6);
      for (const s of [-1, 1]) rod([T[0], 28, 36 * s], [T[0], 28, 41 * s], 28, GUN, 28, 16);
      bar([T[0], 28, 0], T, 2); bar([T[0], 28, 0], [T[0] + 80, 2, 0], 1.8);
    }
    kneel(R, [[R[0] + 6, y - 2, 8], [R[0] + 4, y - 2, -8]]);
    if (water) can([T[0] - 4, 0, -38], [M[0] + 14, y - 4, -3]);
    feed = [R[0] - 0.12 * L, y + 6, -6];
  }
  if (crew) {   // servant, du côté de l'alimentation (à droite de l'arme, loin du tireur) : il l'alimente depuis la caisse posée au sol
    if (mode === 'bipied') {
      box(-62, -34, 0, 14, -54, -34, [88, 84, 62]);
      const P = [60, 17, -40];
      person(P, [P[0] - 52, P[1] + 9, -40], [-1, 0], [[[98, 10, -40], [135, 5, -40]], [[98, 10, -40], [135, 5, -40]]], [[R[0] - 0.3 * L, 34, -27], [-48, 16, -46]], 80, [1, 0, 0]);
      if (id === 'lewis') { rod([-48, 14, -40], [-48, 19, -40], 9, GUN, 9, 14); rod([-48, 22, -49], [-48, 22, -43], 9, GUN, 9, 14); }   // chargeur tambour : un sur la caisse, un en main
      else chain([-48, 15, -44], feed, [-24, 28, -16]);                        // bande de la caisse à l'arme
      guard([120, 48, 58], [0, 1]);                                          // le troisième homme couvre le flanc opposé
    } else {
      box(-30, -8, 0, 14, -50, -32, [88, 84, 62]);
      const P = [4, 48, -55];
      person(P, [P[0], P[1] + 48, -33], [0, 1], [[[0, 44, -43], [0, 4, -25]], [[0, 8, -47], [0, 8, -90]]],
        [[-14, 50, -24], [-30, 68, -12]]);
      chain([-19, 15, -41], feed, [-14, 50, -24]);                                        // bande sortant de la caisse
      guard([95, 48, 62], [0, 1]);                                                        // le troisième homme couvre le flanc opposé
    }
  }
  return faces.splice(0);
}

// Déplacement d'une pièce lourde : trois hommes en colonne, l'un porte l'arme, l'autre l'affût (support 'trepied' ou 'traineau'), le dernier deux caisses de munitions.
export const carryFaces = (...args) => { NOBELT = true; try { return carryInner(...args); } finally { NOBELT = false; } };
function carryInner(uni, id, len, support) {
  part(0, 0, 0);
  const person = makePerson(n => n, uni), L = len, bar = (a, b, r = 1.6, col = GUN) => rod(a, b, r, col, r, 6);
  const legs = (x, ph) => [[[x - 10, 46, 0], [x - 22 * ph, ph > 0 ? 4 : 10, 0]], [[x + 8, 44, 0], [x + 22 * ph, ph > 0 ? 10 : 4, 0]]];
  const walker = (x, hands, ph) => person([x, 80, 0], [x, 129, 0], [-1, 0], legs(x, ph), hands);
  const free = x => [x, 73, 21];
  // 1 : l'arme sur l'épaule
  fullWeapon(id, [30 - L, 146, -19], [30, 146, -19]);
  walker(0, [free(0), [-8, 141, -27]], 1);
  // 2 : l'affût sur l'épaule
  const x = 100;
  if (support === 'trepied') { for (const [y, z] of [[148, -15], [148, -23], [144, -19]]) bar([x + 25, y, z], [x - 55, y - 3, z], 1.6); bar([x - 52, 148, -19], [x - 60, 148, -19], 4); }
  else {   // Schlitten replié sur l'épaule : trois jambes jointes, collier et plaques à l'avant
    for (const [y, z] of [[148, -19], [143, -23], [143, -15]]) bar([x + 36, y, z], [x - 36, y, z], 1.9);
    rod([x - 28, 147, -19], [x - 22, 147, -19], 8, GUN, 8, 16);
    for (const z of [-11.5, -26.5]) solid([[x - 36, 150, z], [x - 10, 150, z], [x - 10, 139, z], [x - 22, 129, z], [x - 30, 132, z]], [[x - 36, 150, z - 1.6], [x - 10, 150, z - 1.6], [x - 10, 139, z - 1.6], [x - 22, 129, z - 1.6], [x - 30, 132, z - 1.6]], [74, 80, 66]);
  }
  walker(x, [free(x), [x - 8, 141, -27]], -1);
  // 3 : deux caisses de munitions
  const y = 200;
  const crate = z => { const q = zz => [[y - 14, 52, zz], [y + 14, 52, zz], [y + 14, 72, zz], [y - 14, 72, zz]]; solid(q(z - 6), q(z + 6), [88, 84, 62]); };
  crate(27); crate(-27);
  walker(y, [[y, 73, 27], [y, 73, -27]], 1);
  return faces.splice(0);
}

// Charrette à bras à deux roues : l'arme, les caisses et le bidon d'eau sur le plateau, un homme à la flèche, un autre qui pousse, un troisième à côté avec deux caisses.
export const cartFaces = (...args) => { NOBELT = true; try { return cartInner(...args); } finally { NOBELT = false; } };
function cartInner(uni, id, len) {
  part(0, 0, 0);
  const person = makePerson(n => n, uni), L = len, WOOD2 = [126, 112, 78], PAINTED = [92, 100, 80];
  const bar = (a, b, r = 1.6, col = PAINTED) => rod(a, b, r, col, r, 6);
  const crate = (x, y, z, col = [88, 84, 62]) => { const q = zz => [[x - 14, y, zz], [x + 14, y, zz], [x + 14, y + 14, zz], [x - 14, y + 14, zz]]; solid(q(z - 9), q(z + 9), col); };
  const legs = (x, ph) => [[[x - 10, 46, 0], [x - 22 * ph, ph > 0 ? 4 : 10, 0]], [[x + 8, 44, 0], [x + 22 * ph, ph > 0 ? 10 : 4, 0]]];
  const R0 = 45, AX = 45;   // roues de 90 cm, essieu à 45 cm
  for (const s of [-1, 1]) {   // roues à rayons
    const z = 40 * s, pt = a => [0, AX + R0 * Math.sin(a), z + 0 + R0 * 0, 0].slice(0, 3);
    const at = a => [R0 * Math.cos(a), AX + R0 * Math.sin(a), z];
    for (let n = 0; n < 20; n++) bar(at(n * Math.PI / 10), at((n + 1) * Math.PI / 10), 2.6, WOOD2);
    for (let n = 0; n < 12; n++) bar([0, AX, z], at(n * Math.PI / 6), 1.4, WOOD2);
    rod([0, AX, z - 4], [0, AX, z + 4], 5, BELT, 5, 10);
  }
  bar([0, AX, -44], [0, AX, 44], 2.2, BELT);   // essieu
  const bed = (y0, y1) => { const q = z => [[-48, y0, z], [48, y0, z], [48, y1, z], [-48, y1, z]]; solid(q(-30), q(30), PAINTED); };
  bed(52, 76);
  bar([-48, 62, -14], [-175, 90, -12], 2.2); bar([-48, 62, 14], [-175, 90, 12], 2.2); bar([-175, 90, -22], [-175, 90, 22], 2.4, WOOD2);   // timons et traverse de traction
  bar([-110, 70, 0], [-110, 1, 0], 1.8);                                                                                                     // béquille
  crate(-30, 76, 18); crate(-4, 76, 18); crate(-30, 76, -18); crate(26, 76, 20, [150, 130, 70]);
  fullWeapon(id, [-L / 2 - 6, 102, 0], [L / 2 - 6, 102, 0]);
  rod([34, 78, -18], [34, 100, -18], 8, [170, 98, 52], 8, 12);   // bidon d'eau
  person([-172, 80, 0], [-172, 129, 0], [-1, 0], legs(-172, 1), [[-158, 88, 12], [-158, 88, -12]]);   // à la flèche, mains sur la traverse
  person([86, 80, 0], [86, 129, 0], [-1, 0], legs(86, -1), [[55, 75, 14], [55, 75, -14]]);             // pousse à l'arrière
  const y = 10;
  const box = z => { const q = zz => [[y - 14, 52, zz], [y + 14, 52, zz], [y + 14, 72, zz], [y - 14, 72, zz]]; solid(q(z - 6), q(z + 6), [88, 84, 62]); };
  box(-86 + 27); box(-86 - 27);
  person([y, 80, -86], [y, 129, -86], [-1, 0], legs(y, 1).map(l => l.map(p => [p[0], p[1], -86])), [[y, 73, -86 + 27], [y, 73, -86 - 27]]);
  return faces.splice(0);
}

// Pièce d'artillerie en batterie, avec ses servants. cat : campagne, obusier, montagne, antichar, mortier ou aa ; trail : 'mono' (flèche unique) ou 'split' (flèches écartées).
// L'arme est dessinée à ses cotes (cm) ; l'affût, les roues et les hommes sont génériques par catégorie (ordres de grandeur, pas des plans).
export function batteryFaces(uni, id, cat, trail, crew = true) {
  part(0, 0, 0);
  const person = makePerson(n => n, uni), PAINTED = [92, 100, 80], WOOD2 = [126, 112, 78], BRASS = [176, 142, 70];
  const bar = (a, b, r = 2, col = PAINTED) => rod(a, b, r, col, r, 6);
  const parts = ARMS3D[id], len = Math.max(...parts.flatMap(([kind, a, b]) => kind === 't' ? [b] : kind === 's' ? [a[0], b[0]] : a.map(q => q[0])));
  const tr = parts.find(([kind, a, b]) => kind === 's' && a[0] === b[0] && a[1] === b[1] && a[2] === -b[2]), tx = tr ? tr[1][0] : len * .7;
  const E = { campagne: 7, obusier: 35, montagne: 10, antichar: 3, mortier: 62, aa: 38 }[cat] * Math.PI / 180, f = [-Math.cos(E), Math.sin(E)];
  const heavy = len > 400, wheeled = cat !== 'mortier' && cat !== 'aa';
  const Rw = !wheeled ? 0 : cat === 'montagne' ? 38 : cat === 'antichar' ? 44 : heavy ? 85 : len > 240 ? 68 : 58, zt = Math.max(Rw * .9, 40);
  const yT = Math.max(cat === 'mortier' ? 55 : cat === 'aa' ? 105 : Rw + 28, 25 + Math.sin(E) * (len - tx));   // tourillons : assez haut pour que la culasse reste au-dessus du sol
  const muzzle = [f[0] * tx, yT + f[1] * tx, 0], rear = [-f[0] * (len - tx), yT - f[1] * (len - tx), 0];
  fullWeapon(id, muzzle, rear);
  if (wheeled) {
    for (const s of [-1, 1]) {   // roues à rayons
      const z = zt * s, at = a => [Rw * Math.cos(a), Rw + Rw * Math.sin(a), z];
      for (let n = 0; n < 24; n++) bar(at(n * Math.PI / 12), at((n + 1) * Math.PI / 12), heavy ? 4 : 3, WOOD2);
      for (let n = 0; n < 14; n++) bar([0, Rw, z], at(n * Math.PI / 7), 1.6, WOOD2);
      rod([0, Rw, z - 5], [0, Rw, z + 5], 6, BELT, 6, 10);
      bar([0, Rw, 9 * s], [0, yT, 9 * s], 4);                                              // flasque, de l'essieu aux tourillons
    }
    bar([0, Rw, -zt], [0, Rw, zt], 3, BELT);                                                // essieu
    const tl = Math.min(Math.max(len * .5, 110), 330), spade = (x, z) => { const q = zz => [[x - 6, 0, zz], [x + 8, 0, zz], [x + 8, 16, zz], [x - 6, 16, zz]]; solid(q(z - 14), q(z + 14), BELT); };
    if (trail === 'split') {
      for (const s of [-1, 1]) { bar([10, Rw - 4, 12 * s], [tl, 4, 48 * s], 4.5); spade(tl, 48 * s); }
      bar([tl * .55, Rw * .45, -26], [tl * .55, Rw * .45, 26], 2.5);
    } else { bar([8, Rw, 0], [tl, 4, 0], 5.5); spade(tl, 0); }
    if (!heavy && cat !== 'obusier') {                                                      // bouclier
      const w = Math.min(zt - 10, 50), y0 = yT - 16, y1 = yT + (cat === 'antichar' ? 30 : 38), q = x => [[x, y0, -w], [x, y0, w], [x, y1, w], [x, y1, -w]];
      solid(q(-16), q(-18), PAINTED);
    }
  } else if (cat === 'mortier') {   // plate-forme de bois et flasques
    const q = y => [[-90, y, -70], [130, y, -70], [130, y, 70], [-90, y, 70]];
    solid(q(0), q(16), WOOD2);
    for (const s of [-1, 1]) { bar([0, 16, 34 * s], [0, yT, 16 * s], 4.5); bar([-40, 16, 34 * s], [0, yT, 16 * s], 3); }
  } else {   // antiaérien : socle central et trois pieds
    bar([0, 40, 0], [0, yT, 0], 6);
    for (const [x, z] of [[-80, 0], [50, 70], [50, -70]]) bar([0, 46, 0], [x, 2, z], 3.5);
    rod([-80, 0, -6], [-80, 3, 6], 6, BELT, 6, 8);
  }
  const hy = Math.max(rear[1], 62), stand = (x, z, hands, ph) => crew && person([x, 80, z], [x, 129, z], [-1, 0],
    [[[x - 10, 46, z], [x - 22 * ph, ph > 0 ? 4 : 10, z]], [[x + 8, 44, z], [x + 22 * ph, ph > 0 ? 10 : 4, z]]], hands);
  const bx = rear[0];
  stand(bx + 26, 32, [[bx + 8, hy - 12, 16], [bx + 2, hy - 2, 5]], 1);                       // pointeur, à la culasse
  stand(bx + 32, -32, [[bx + 2, hy + 2, -4], [bx + 8, hy - 8, -14]], -1);                    // chargeur
  const bearer = (x, z, ph) => { if (!crew) return; const h = [[x - 10, 96, z + 10], [x + 8, 88, z - 12]]; bar(h[0], h[1], 3.6, BRASS); stand(x, z, h, ph); };
  bearer(bx + 96, -24, 1);                                                                    // pourvoyeur, un obus dans les bras
  if (len > 120) stand(bx + 130, 50, [[bx + 130, 73, 71], [bx + 130, 73, 29]], -1);           // chef de pièce
  if (len > 400) bearer(bx + 160, 40, 1);
  const crate = (x, z) => { const qq = zz => [[x - 14, 0, zz], [x + 14, 0, zz], [x + 14, 20, zz], [x - 14, 20, zz]]; solid(qq(z - 9), qq(z + 9), [88, 84, 62]); };
  crate(bx + 120, -62); crate(bx + 150, -62);
  return faces.splice(0);
}

// Une arme telle que montée sur un véhicule précis (monture comprise), un seul exemplaire même si le véhicule en porte
// plusieurs : chaque appel à weapon()/fullWeapon() marque ses faces du même armSeq, on garde celles du premier.
export function mountedWeaponFaces(key, male, id) {
  let seq;
  return buildModel(key, male).filter(f => f.armId === id && (seq ??= f.armSeq, f.armSeq === seq));
}

// Logo : le FT posé sur un tome d'encyclopédie (dos côté +z, tranche des pages à l'avant).
const LOGO = { tint: .45, gunInk: .6, gunK: 2.6, gunRot: -25 * Math.PI / 180, minArea: 30, gunX: -420, manRot: 0, manX: -620, planeK: .6, planeRot: 244.5 * Math.PI / 180, planeX: 120, planeZ: 120, planeLift: 400, planeInk: .6, planeMin: 700 };
// extra : { gun, soldier } = faces d'une pièce et d'un soldat (en cm), posés sur le livre à côté du char.
export function logoFaces(extra = {}) {
  const tank = buildModel('ftOc', false), pts = tank.flatMap(f => f.pts);
  const lo = [0, 1, 2].map(i => Math.min(...pts.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...pts.map(p => p[i])));
  const COVER = [150, 52, 46], PAGES = [236, 228, 204], LINE = [176, 160, 128], GOLD = [222, 180, 84];
  const LABEL = [48, 62, 84], RIBBON = [52, 92, 150];
  const SIDE = extra.gun || extra.soldier ? 900 : 0;   // largeur de livre ajoutée du côté du dos, où se tiennent les figurants
  const x0 = lo[0] - 50, x1 = hi[0] - 60, z0 = lo[2] - 70, z1 = hi[2] + 70 + SIDE, top = lo[1], bottom = top - 290;
  const spine = z1 - 45, mid = (top + bottom) / 2;
  const cuboid = (ax, bx, ay, by, az, bz, color, outline = true) => {
    const ring = y => [[ax, y, az], [bx, y, az], [bx, y, bz], [ax, y, bz]], from = faces.length;
    solid(ring(ay), ring(by), color);
    if (!outline) for (const f of faces.slice(from)) f.edge = f.edge.map(() => false);
  };
  part(0, 0, 0);
  cuboid(x0, x1, top - 40, top, z0, spine, COVER);                            // plat supérieur
  cuboid(x0, x1, bottom, bottom + 40, z0, spine, COVER);                      // plat inférieur
  cuboid(x0 + 35, x1 - 35, bottom + 40, top - 40, z0 + 35, spine, PAGES);     // pages en retrait
  for (let y = bottom + 70; y < top - 55; y += 34) cuboid(x0 + 33, x0 + 35, y, y + 6, z0 + 35, spine, LINE, false);
  // Dos arrondi, découpé en tronçons : cuir, nerfs dorés et pièce de titre
  const round = (x, g) => [[bottom, spine], [bottom, z1 - 5], [bottom + 55, z1 + 28 + g], [mid, z1 + 40 + g],
    [top - 55, z1 + 28 + g], [top, z1 - 5], [top, spine]].map(([y, z]) => [x, y, z]);
  const w = x1 - x0;
  let x = x0;
  for (const [end, color, g] of [[.07, COVER, 0], [.1, GOLD, 9], [.14, COVER, 0], [.17, GOLD, 9], [.3, COVER, 0], [.32, GOLD, 4],
    [.68, LABEL, 4], [.7, GOLD, 4], [.83, COVER, 0], [.86, GOLD, 9], [.9, COVER, 0], [.93, GOLD, 9], [1, COVER, 0]]) {
    solid(round(x, g), round(x0 + end * w, g), color);
    x = x0 + end * w;
  }
  // Titre suggéré par des traits dorés sur la pièce bleue
  for (const [from, to] of [[.36, .42], [.44, .54], [.56, .64]]) cuboid(x0 + from * w, x0 + to * w, mid - 22, mid + 22, z1 + 44, z1 + 48, GOLD, false);
  // Coins dorés du plat supérieur
  for (const [cx, dx] of [[x0, 1], [x1, -1]]) for (const [cz, dz] of [[z0, 1], [spine, -1]]) {
    const corner = y => [[cx, y, cz], [cx + dx * 105, y, cz], [cx, y, cz + dz * 105]];
    solid(corner(top), corner(top + 7), GOLD);
  }
  // Marque-page qui dépasse des pages
  const rz = z0 + (spine - z0) * .45;
  cuboid(x0 - 10, x0 - 2, bottom - 90, bottom + 40, rz, rz + 65, RIBBON);
  cuboid(x0 - 2, x0 + 33, bottom + 40, bottom + 52, rz, rz + 65, RIBBON);
  // Pas de traits noirs sur le livre : les aplats ombrés suffisent, seul le contour extérieur reste.
  const book = faces.splice(0).map(f => ({ ...f, edge: f.edge.map(() => false) }));
  // Pose des figurants (cm → unités du char), pieds sur le plat supérieur, tournés de rot autour de la verticale.
  const area = f => { let n = [0, 0, 0]; f.pts.forEach((p, i) => { n = n.map((v, j) => v + cross(p, f.pts[(i + 1) % f.pts.length])[j]); }); return Math.hypot(...n) / 2; };
  const put = (fs, k, rot, cx, cz, ink = 1, minArea = LOGO.minArea) => {
    fs = fs.filter(f => area(f) >= minArea);   // l'icône reste lisible sans rayons ni rivets : fichier bien plus léger
    const all = fs.flatMap(f => f.pts), c = Math.cos(rot), s = Math.sin(rot);
    const mx = (Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[0]))) / 2, my = Math.min(...all.map(p => p[1])), mz = (Math.min(...all.map(p => p[2])) + Math.max(...all.map(p => p[2]))) / 2;
    const T = p => { const x = (p[0] - mx) * k, z = (p[2] - mz) * k; return [cx + x * c + z * s, top + (p[1] - my) * k, cz - x * s + z * c]; };
    return fs.map(f => { const pts = f.pts.map(T), n = [f.n[0] * c + f.n[2] * s, f.n[1], -f.n[0] * s + f.n[2] * c]; return { ...f, pts, n, d: dot(n, pts[0]), ink }; });
  };
  const cast = [];
  if (extra.gun) cast.push(...put(extra.gun, LOGO.gunK, LOGO.gunRot, LOGO.gunX, hi[2] + 70 + SIDE * .77 - 180, LOGO.gunInk));
  if (extra.plane) cast.push(...put(buildModel('redbaron', false), LOGO.planeK, LOGO.planeRot, x1 - LOGO.planeX, z1 - LOGO.planeZ, LOGO.planeInk, LOGO.planeMin).map(f => ({ ...f, pts: f.pts.map(p => [p[0], p[1] + LOGO.planeLift, p[2]]), d: f.d + f.n[1] * LOGO.planeLift })));   // le triplan vole au-dessus du livre
  if (extra.soldier) cast.push(...put(extra.soldier, 4, LOGO.manRot, LOGO.manX, hi[2] + 400));
  return [...tank, ...book, ...cast].map(f => ({ ...f, tint: LOGO.tint }));   // traits de bordure : la couleur de la face, assombrie
}
