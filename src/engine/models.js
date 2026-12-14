// Géométrie des modèles 3D (récupérée de l'artefact « Chars en 3D »).
import { EXTRA } from '../data/tanks.js';
import { loadout } from '../data/weapons.js';
import { ARMS3D } from '../data/arms3d.js';

const P=(x,y,z)=>[x-720,260-y,z];
const faces=[];
let move=[0,0,0];
const part=(x,y,z)=>{move=[x,y,z]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Solide convexe : deux contours de même taille reliés par des faces latérales.
let piece=0;
let armSeq=0; // identifiant d'exemplaire d'arme : un véhicule qui en porte plusieurs ne doit en isoler qu'un
function solid(A,B,color,o={}){
  const own=++piece; // pièce d'origine : le contour extérieur se trace autour d'elle, pas autour de chaque face
  const all=[...A,...B],c=[0,1,2].map(i=>all.reduce((s,p)=>s+p[i],0)/all.length);
  const add=(pts,col,edge)=>{
    let n=[0,0,0];
    pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],k=cross(p,q);n=n.map((v,j)=>v+k[j])});
    const l=Math.hypot(...n);if(l<1e-6)return;
    n=n.map(v=>v/l);
    if(dot(n,sub(pts[0],c))<0)n=n.map(v=>-v);
    faces.push({pts,n,d:dot(n,pts[0]),color:col,piece:own,move,track:o.cap===FRAME?(pts===A||pts===B?'cap':'pad'):o.cap===WOOD&&(pts===A||pts===B)?'spokes':'',edge:edge||pts.map(()=>true)});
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
// Chenilles
const track=[[80,292],[96,265],[132,252],[940,271],[970,295],[985,328],[976,355],[940,388],[850,421],[700,442],[550,453],[420,450],[300,436],[200,408],[135,370],[95,325]];
for(const s of [-1,1]){
  part(0,-30,s*240);
  side(track,s*165,s*253,BELT,{cap:FRAME});
  part(0,-15,s*115);
  box(260,850,285,360,Math.min(s*133,s*165),Math.max(s*133,s*165),HULL2);
}
// Train arrière : plateau, bras, essieu, roues
part(160,70,0);
box(1028,1215,226,266,-150,150,HULL2);
for(const s of [-1,1]){
  part(230,-40,s*50);
  side([[990,250],[1008,238],[1350,290],[1340,312]],s*100,s*122,WOOD);
  part(230,60,s*50);
  side([[1020,125],[1038,115],[1345,292],[1330,305]],s*70,s*86,WOOD);
  part(390,0,s*130);
  solid(circle(116,28,(u,v)=>P(1340+u,297+v,s*162)),circle(116,28,(u,v)=>P(1340+u,297+v,s*212)),BELT,{cap:WOOD});
  part(390,0,s*220);
  solid(circle(24,12,(u,v)=>P(1340+u,297+v,s*212)),circle(24,12,(u,v)=>P(1340+u,297+v,s*228)),BELT);
}
part(390,0,0);
box(1326,1354,283,311,-162,162,BELT);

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
  mg0815:[[.1,.18,1],[.18,.72,.85],[.72,.78,1],[.78,1,.35]],
  marlin:[[.1,.72,.45],[.72,1,.62]],
  m1919:[[.1,.72,.8],[.72,.78,1],[.78,1,.4]],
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
  c76:[[0,.45,1.2],[.45,.88,.9],[.88,1,1.3]],
  tr75:[[0,.5,1.15],[.5,1,.8]],
  c75:[[0,.55,1.1],[.55,.96,.7],[.96,1,.85]],
  c65:[[0,.45,1.15],[.45,1,.85]],
  tsar76:[[0,.4,1.15],[.4,.95,.9],[.95,1,1]],
  vt37:[[0,.4,.95],[.4,.46,1.1],[.46,.97,.6],[.97,1,.72]],
  nordenfelt57:[[0,.5,1.1],[.5,.93,.7],[.93,1,.9]],
  ob155:[[0,.55,1.35],[.55,.9,1.15],[.9,1,1.3]],
  gpf194:[[0,.3,1.4],[.3,.65,1],[.65,1,.75]],
  bl6:[[0,.55,1.45],[.55,1,1.75]],
  bl60:[[0,.5,.95],[.5,.94,1.3],[.94,1,1.5]]
};
const RECUPERATOR=['c75','nordenfelt57','sixShort','tr75']; // cylindre de frein sous le tube
let ARMS={mg:'hotchkiss303',canon:'sixShort'};
// Cylindre à 8 pans entre deux points, en coordonnées du modèle
function rod(a,b,r,col){
  let d=sub(b,a);const l=Math.hypot(...d);d=d.map(v=>v/l);
  let u=cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0]);const m=Math.hypot(...u);u=u.map(v=>v/m);
  const w=cross(d,u);
  const ring=p=>circle(1,8,(c,s)=>p.map((v,i)=>v+r*(c*u[i]+s*w[i])));
  const from=faces.length;
  solid(ring(a),ring(b),col);
  for(const f of faces.slice(from))f.edge=f.edge.map((e,i)=>e&&i%2===0); // pas de trait le long du tube, seulement aux jonctions
}
// Arme depuis la rotule « base » vers la direction « dir » (repère du modèle), longueur L, calibre de dessin R
function weapon(id,base,dir,L,R){
  const l=Math.hypot(...dir),d=dir.map(v=>v/l),at=(t,dy=0)=>base.map((v,i)=>v+d[i]*L*t+(i===1?dy:0)),from=faces.length,seq=++armSeq;
  const mountFrom=faces.length;
  rod(at(-.02),at(.12),R*1.7,BELT);                                  // rotule ou masque
  for(const f of faces.slice(mountFrom))f.armMount=true;
  for(const [from,to,r,dy=0] of SHAPES[id])rod(at(from,dy),at(to,dy),R*r,GUN);
  if(id==='lewis')rod(at(.22,R*.9),at(.22,R*1.6),R*1.7,BELT);       // chargeur tambour
  if(RECUPERATOR.includes(id))rod(at(.08,-R*1.15),at(.45,-R*1.15),R*.55,BELT);
  const back=d.map(v=>-v);                                           // armDir : toujours bouche → arrière, comme fullWeapon
  for(const f of faces.slice(from)){f.arm=true;f.armId=id;f.armSeq=seq;f.armDir=back}  // aucun détail peint ne se pose sur une arme
}
// Arme entière entre sa bouche et son point le plus en arrière (repère du modèle, plan vertical)
function fullWeapon(id,muzzle,rear){
  const from=faces.length,seq=++armSeq,parts=ARMS3D[id],ends=parts.flatMap(([kind,a,b])=>kind==='t'?[b]:kind==='s'?[a[0],b[0]]:a.map(q=>q[0]));
  const d=sub(rear,muzzle),l=Math.hypot(...d),k=l/Math.max(...ends),u=d.map(v=>v/l),v=[-u[1],u[0],0].map(n=>u[0]<0?-n:n);
  const at=(x,y,z)=>muzzle.map((m,i)=>m+k*(x*u[i]+y*v[i]+(i===2?z:0)));
  const COL={steel:GUN,dark:BELT,wood:WOOD,brass:[176,142,70]};
  for(const [kind,a,b,c,y,z,m] of parts){
    if(kind==='t')rod(at(a,y,z),at(b,y,z),c*k,COL[m]);
    else if(kind==='s')rod(at(...a),at(...b),c*k,COL[c===undefined?'steel':y]);
    else solid(a.map(([x,h])=>at(x,h,c-b)),a.map(([x,h])=>at(x,h,c+b)),COL[y]);
  }
  for(const f of faces.slice(from)){f.arm=true;f.armId=id;f.armSeq=seq;f.armDir=u}
}
const AXIS=(axis,len)=>axis===0?[Math.sign(len),0,0]:[0,0,Math.sign(len)];
// Mitrailleuse et canon, en coordonnées « plan » : axis 0 = x, 2 = z ; le signe de len donne le sens
const gun=(x,y,z,axis,len)=>weapon(ARMS.mg,P(x,y,z),AXIS(axis,len),Math.abs(len),13);
const cannon=(x,y,z,len)=>weapon(ARMS.canon,P(x,y,z),[-1,0,0],len,17);
function buildMark(m,male){
  if(m==='mk4')return planMk4(male);
  const star=m==='mk5s',v=m==='mark5'||star,four=m==='mk4',early=!v&&!four;
  const L=star?330:0;                      // le V* est allongé de 6 pieds derrière les sponsons
  const X=x=>x>850?x+L:x;
  const prof=p=>p.map(([x,y])=>[X(x),y]);
  for(const s of [-1,1]){
    part(0,0,s*200);
    side(prof(rhomb),s*128,s*252,BELT,{cap:FRAME});
    part(0,0,s*290);
    if(v)box(X(1055),X(1200),272,412,s*252,s*257,BELT);          // persiennes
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
      box(458,830,296,415,s*252,s*257,HULL2);                    // porte sous le sponson
      part(0,0,s*390);
      sponson([[470,252],[825,252],[825,275],[790,305],[505,305],[470,275]],135,292);
      part(-170,0,s*390);gun(470,213,s*278,0,-75);
      part(0,0,s*540);gun(765,213,s*305,2,s*75);
    }
    if(four||v){                                                 // rails de désembourbage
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
  part(0,0,0);
  side(prof([[240,135],[430,100],[900,100],[1180,185],[1295,260],[1295,400],[1180,455],[450,455],[240,330]]),-128,128,HULL2);
  part(-70,200,0);
  side([[245,45],[395,45],[450,125],[245,150]],-122,122,HULL);
  part(-200,200,0);gun(245,125,37,0,-90);
  if(v){
    part(60,200,0);box(X(737),X(890),27,100,-90,90,HULL);
    part(130,60,0);gun(X(1250),232,12,0,100);
  }
  if(v||four){part(0,150,0);box(435,X(690),62,95,-58,-28,BELT)}  // échappement
  if(m==='mk2'||m==='mk3'){part(0,200,0);box(700,860,62,100,-65,65,HULL)} // trappe surélevée
  if(v||four){part(260,0,0);box(X(1295),X(1360),270,380,-105,105,HULL)}   // caisson / réservoir arrière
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
  for(const s of [-1,1]){part(0,0,s*230);prof(track,s*72,s*123,BELT,{cap:FRAME})}
  // Caisse : sections successives (x, demi-largeur, haut, bas) relevées sur les vues de côté et de dessus
  const sec=[[43,23,218,228],[105,45,193,277],[168,62,168,277],[183,66,123,277],[205,70,123,277],[465,70,123,277],[515,68,141,277],[590,27,162,262]];
  const ring=([x,w,t,b])=>[C(x,t,-w),C(x,t,w),C(x,b,w),C(x,b,-w)];
  const us=m.startsWith('m17'),bs=m==='ft75c',tsf=m==='ftTSF'||m==='m17tsf';
  if(m==='m17a1')sec.splice(-2,2,[545,68,123,277],[595,68,141,277],[670,27,162,262]); // A1 : caisse allongée
  const tail=m==='m17a1'?80:0;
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
  if(tail)for(const f of faces.slice(tailFrom)){f.pts=f.pts.map(([x,y,z])=>[x+tail*FTK,y,z]);f.d=dot(f.n,f.pts[0])}

  const gunType=m.endsWith('c')?'canon':m==='ftR'||m.endsWith('m')||m==='m17a1'||m==='ft31'?'mg':null;
  const gx=x=>x*FTK,gy=y=>580-(335-y)*FTK;
  if(bs){
    // Casemate fixe, relevée sur le plan 5 vues : sections [x, demi-largeur, haut, bas]
    const top=[[75,30,163,205],[105,42,108,193],[168,56,76,168],[183,60,71,123],[230,69,52,123],[309,69,25,123],[412,69,25,123],[465,69,57,123],[515,68,89,141],[576,45,129,160],[590,27,141,162]];
    part(0,340,0);
    for(let i=0;i<top.length-1;i++)solid(ring(top[i]),ring(top[i+1]),HULL,{noA:i>0,noB:i<top.length-2});
    part(120,420,0);prof([[414,18],[424,18],[584,126],[574,130]],-13,13,HULL2);        // volet arrière en long
    // Tourelleau d'observation
    part(0,620,0);
    lathe(362,12,25,37,-18,29,HULL);lathe(362,12,-18,34,-25,33,HULL2);lathe(362,12,-25,33,-34,15,HULL);
    // Rotule, canon et son frein au-dessus
    part(-230,200,0);drum(70,96,147,0,29,HULL2);drum(62,72,147,0,20,HULL2);
    part(-420,200,0);drum(32,70,136,0,6,GUN);
    weapon(ARMS.canon,P(gx(70),gy(153),0),[-1,0,0],gx(64),19);
  }else if(m==='ft75'){
    // Tourelle haute à pans, d'après le profil : rotule décalée à droite, frein de recul au-dessus
    const low=[[178,-35],[178,35],[215,80],[300,80],[316,50],[316,-50],[300,-80],[215,-80]];
    const high=[[205,-30],[205,30],[228,66],[296,66],[308,42],[308,-42],[296,-66],[228,-66]];
    part(0,230,0);lathe(250,24,123,72,118,72,HULL2);
    part(0,340,0);solid(low.map(([x,z])=>C(x,118,z)),high.map(([x,z])=>C(x,27,z)),HULL);
    part(0,560,0);lathe(268,12,27,24,20,20,HULL2);
    part(-280,340,0);drum(176,200,88,-18,23,HULL2);
    part(-420,340,0);drum(132,182,66,-18,7,GUN);
    weapon(ARMS.canon,P(gx(178),gy(90),-18*FTK),[-1,0,0],gx(50),19);
  }else if(tsf){
    const block=(x0,x1,y0,y1,z0,z1)=>{const q=[[x0,z0],[x0,z1],[x1,z1],[x1,z0]];solid(q.map(([x,z])=>C(x,y0,z)),q.map(([x,z])=>C(x,y1,z)),HULL)};
    const round=(r,y0,y1,col)=>solid(circle(r,16,(u,v)=>C(300+u,y0,42+v)),circle(r*.86,16,(u,v)=>C(300+u,y1,42+v)),col);
    part(0,340,0);block(188,356,123,60,-92,92);
    part(0,560,0);block(249,356,60,8,-8,92);round(38,8,-4,HULL);round(32,-4,-12,HULL2);
    prof([[340,8],[345,8],[345,-40],[340,-40]],39,45,BELT);
  }else{
    const round=m==='ftR',girod=m[2]==='G'||m==='ft31',n=round?20:girod?24:8,R=round?75:girod?76:80;
    part(0,230,0);lathe(258,24,123,76,118,76,HULL2);
    part(0,340,0);
    const cast=faces.length;
    if(girod){lathe(258,n,118,R,90,R-5,HULL,{noB:true});lathe(258,n,90,R-5,52,52,HULL)}
    else{lathe(258,n,118,R,64,R*.76,HULL,{noB:true});lathe(258,n,64,R*.76,50,R*.6,HULL,{noA:true})}
    if(round||girod)smooth(cast);
    // Tourelleau « champignon », décalé vers l'arrière
    part(0,560,0);
    lathe(277,16,girod?52:50,31,37,31,HULL2);
    const dome=faces.length;
    lathe(277,16,37,36,27,35,HULL,{noB:true});lathe(277,16,27,35,18,30,HULL,{noA:true,noB:true});lathe(277,16,18,30,12,16,HULL,{noA:true});
    smooth(dome,true);
    // Masque et armement
    const front=girod?186:182;
    part(-280,340,0);
    if(us){prof([[front-4,113],[front+10,68],[front+30,68],[front+30,113]],-27,27,HULL2);drum(front-12,front,92,0,24,HULL2)}
    else prof([[front-4,113],[front+10,68],[front+30,68],[front+30,113]],-31,31,HULL2);
    part(-480,340,0);
    const muzzle=us?front-8:front+4;
    if(gunType==='canon')cannon(gx(muzzle),gy(92),0,140);
    else if(gunType)gun(gx(muzzle),gy(92),0,0,-140);
    if(m==='ftProj'){
      // Mât en treillis posé sur la tourelle, sa tête (détail du profil), projecteur et coffre sur la queue
      const bar=(a,b,r=4)=>rod(C(...a),C(...b),r*FTK,BELT);
      const leg=(x,s,y)=>{const t=(50-y)/270;return[x+(x<255?8:-12)*t,y,s*(34-18*t)]};
      part(0,760,0);
      for(const x of [208,305])for(const s of [-1,1])bar(leg(x,s,50),leg(x,s,-220));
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
      part(420,260,0);
      prof([[605,150],[642,150],[642,172],[605,172]],-24,24,HULL2);
      solid(circle(26,14,(u,v)=>C(668+u,134+v,-20)),circle(26,14,(u,v)=>C(668+u,134+v,20)),HULL);
      bar([668,160,0],[650,172,0],5);
    }
  }
  return faces.splice(0);
}
// Train de roulement du FT dessiné sur le flanc de chaque chenille, relatif à son contour
function ftRunningGear(f,add,solidIdler){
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
  disc(86,246,60,METAL,26);disc(86,246,52,PAD,26);disc(86,246,34,METAL,18);    // roue folle
  if(!solidIdler)for(let k=0;k<8;k++){const a=k*Math.PI/4+.35;disc(86+43*Math.cos(a),246+43*Math.sin(a),6,SLOT,8)}
  disc(86,246,11,FRAME,10);disc(86,246,4,SLOT,8,false);
  poly([[86,241],[214,241],[214,249],[86,249]],FRAME);                          // tendeur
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
  tracksOf(k,[...circle(18,18,(u,v)=>[131+u,209+v]),...circle(21,20,(u,v)=>[253+u,206+v]),[135,227],[244,227]],34,47,170);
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
  // Le plan ne montre, à chaque sabord, que le court tronçon de MG 08 qui dépasse de la casemate (le reste —
  // culasse, poignées — est à l'intérieur) : la longueur du segment donné à gunTo reste celle, visible, du plan.
  for(const s of [-1,1]){
    part(0,120,s*300);
    for(const x of [168,343])k.gunTo([x,82,s*78],[x,82,s*107],3.6);
    part(330,120,s*110);k.gunTo([462,97,s*37],[488,97,s*37],3.6);
    part(0,330,s*120);k.seg([226,152,s*93],[272,124,s*86],2.4,BELT);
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
  part(0,330,0);
  for(const z of [-10,10]){k.seg([F(146),14,z],[F(178),14,z],6,BELT);k.seg([F(178),14,z],[F(210),14,z],5,HULL2)}
  k.slab(k.rect(F(357),F(331),14),18,k.rect(F(357),F(331),14),4,HULL);
  k.lathe(F(298),12,18,11,11,9,HULL2);
  part(-330,150,0);k.gunTo([15,44,16],[-4,44,16],1.7);                      // nez
  for(const d of [-1,1]){
    part(-200,150,d*300);k.gunTo([50,44,d*52],[50,44,d*71],1.7);              // flancs avant
    part(-200,150,d*680);k.gunTo([120,44,d*103],[110,44,d*118],1.7);          // pointe des sponsons
    part(300,150,d*500);k.gunTo([345,44,d*63],[357,44,d*79],1.7);             // arrière des sponsons
  }
  return faces.splice(0);
}

// LK II : capot moteur à l'avant, casemate et tourelle à l'arrière
function planLK(){
  const k=LK();
  tracksOf(k,[[237,160],[242,148],[252,142],[610,172],[617,185],[616,194],[600,210],[570,226],[350,227],[310,217],[250,180],[239,170]],55,77,200);
  part(0,0,0);k.prof([[262,138],[600,168],[612,192],[570,215],[350,215],[262,170]],-47,47,HULL2);
  part(-220,200,0);k.prof([[243,112],[432,104],[434,150],[262,139]],-46,46,HULL);
  part(0,230,0);
  const m=(x,w,t,b)=>[x,w,w,t,b];
  k.loft([m(432,42,106,166),m(442,50,79,167),m(468,60,77,170),m(568,60,77,177),m(590,57,100,180),m(622,48,170,182)],HULL);
  part(0,470,0);
  k.lathe(522,10,77,45,50,44,HULL);k.lathe(522,10,50,44,43,40,HULL2);
  k.lathe(540,12,43,26,32,25,HULL);
  part(-300,470,0);k.gunTo([481,64,0],[447,64,0],4);
  part(330,0,0);k.prof([[612,166],[663,174],[663,178],[606,186]],-9,9,BELT);
  return faces.splice(0);
}

// Fiat 3000 : cotes en pixels du plan du modèle 30 ; le modèle 21 n'en diffère ici que par l'armement
function planFiat(canon){
  const k=FI(),round=(x,z,r0,y0,r1,y1,col)=>{const o=r=>circle(r,18,(u,v)=>[x+u,z+v]);k.slab(o(r0),y0,o(r1),y1,col)};
  tracksOf(k,[[112,610],[130,545],[170,505],[240,470],[330,452],[420,458],[1000,530],[1055,560],[1078,610],[1070,660],[1030,705],[960,740],[850,752],[300,752],[210,725],[145,680]],152,230,230);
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
  part(0,380,0);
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
  return faces.splice(0);
}

// ---- Automitrailleuses : roue commune (pneu, puis jante peinte sur ses deux faces) ----
function roadWheel(k,x,y,r,z0,z1,style){
  const from=faces.length,ring=z=>circle(r,24,(u,v)=>k.at(x+u,y+v,z));
  solid(ring(z0),ring(z1),BELT);
  for(const f of faces.slice(from))if(f.pts.length===24)f.wheel=style;
}
function wheelDecor(f,add){
  const [cx,cy]=[0,1].map(i=>f.pts.reduce((t,p)=>t+p[i],0)/f.pts.length),z=f.pts[0][2],r=Math.hypot(f.pts[0][0]-cx,f.pts[0][1]-cy);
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
    disc(.8,SLOT);disc(.72,PAD);
    for(let i=0;i<16;i++){const a=i*Math.PI/8,c=Math.cos(a),n=Math.sin(a),w=r*.018;add(f,[[cx-w*n,cy+w*c,z],[cx+r*.73*c,cy+r*.73*n,z],[cx+w*n,cy-w*c,z]],SLOT,false)}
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
  prof([[520,462],[900,462],[900,530],[520,530]],-60,60,BELT);
  for(const x of [210,1166]){part(0,-60,0);seg([x,494,-170],[x,494,170],13,BELT)}
  for(const s of [-1,1]){
    part(0,0,s*190);roadWheel(k,210,492,115,s*176,s*222,style);
    roadWheel(k,1166,488,115,s*160,s*196,style);roadWheel(k,1166,488,115,s*204,s*240,style);  // roues arrière jumelées
    part(0,0,s*320);roadWheel(k,800,old?345:340,115,s*180,s*220,style);                       // roues de secours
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
  part(0,420,0);
  const top=old?40:22;
  admiraltyTurret(k,913,187,85,176,old?112:107,top);
  const hatch=[[835,-40],[870,-75],[960,-75],[995,-40],[995,40],[960,75],[870,75],[835,40]];
  slab(hatch,top,hatch,top-10,HULL2);
  if(v==='rr20a'||v==='rr24'){part(0,560,0);k.lathe(935,14,top-10,58,top-52,54,HULL);k.lathe(935,14,top-52,54,top-62,30,HULL2)} // tourelleau du chef
  else seg([990,top,-45],[990,top-30,-45],5,BELT);
  part(-320,420,0);gunTo([728,106,0],[596,106,0],7);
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
  part(0,420,0);
  for(const [y0,r0,y1,r1] of [[412,322,394,322],[394,314,325,308],[325,308,250,278],[250,278,190,222],[190,222,146,128]])lathe(1400,16,y0,r0,y1,r1,HULL);
  part(0,580,0);
  for(const [y0,r0,y1,r1] of [[146,122,126,116],[126,108,92,100],[92,100,64,74],[64,74,48,36]])lathe(1392,14,y0,r0,y1,r1,y0===146?HULL2:HULL);
  for(const [x,z] of [[1160,170],[1160,-170],[1600,222],[1600,-222]]){
    const d=[x-1400,z],l=Math.hypot(...d),p=q=>[1400+d[0]/l*q,300,d[1]/l*q];
    part(d[0]*.6,420,d[1]*.6);seg(p(255),p(306),55,HULL2);seg(p(306),p(318),38,HULL);
  }
  // Mitrailleuses dans les deux rotules avant
  for(const s of [-1,1]){part(-360,420,s*80);gunTo([1112,300,s*170],[955,300,s*170],12)}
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
  part(0,300,0);fullWeapon(id,at(muzzle,y,0),at(muzzle+len,y,0));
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
  part(0,330,0);lathe(723,20,142,124,47,124,HULL);
  prof([[575,70],[620,70],[620,108],[575,108]],-50,50,HULL2);
  for(const z of [-18,18])seg([723,47,z],[723,36,z],3,BELT);seg([723,36,-18],[723,36,18],3,BELT);
  gunTo([600,92,0],[520,92,0],7);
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

// ---- Oberschlesien II : cotes en pixels de la coupe de côté agrandie deux fois ----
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
  part(-300,300,0);lathe(562,18,412,120,262,120,HULL);lathe(562,18,262,120,248,108,HULL2);lathe(562,18,248,108,238,72,HULL2);
  // Chaque mitrailleuse : masque percé sur la tourelle, manchon rond sur pivot, bouche
  const mount=(face,y,end,tip)=>{
    const d=Math.sign(end-face),from=faces.length;
    prof([[face-d*12,y-27],[face+d*8,y-27],[face+d*8,y+27],[face-d*12,y+27]],-40,40,HULL2);
    const arm=faces.length;
    seg([face,y,0],[end,y,0],15,HULL);seg([end-d*10,y,0],[end,y,0],18,HULL2);seg([end,y,0],[tip,y,0],6,GUN);
    seg([face+d*14,y,-21],[face+d*14,y,21],6,BELT);
    const seq=++armSeq;for(const f of faces.slice(arm)){f.arm=true;f.armId=ARMS.mg;f.armSeq=seq}
  };
  mount(442,357,342,322);
  part(300,300,0);lathe(951,18,402,121,300,121,HULL);lathe(951,18,300,121,286,108,HULL2);lathe(951,18,286,108,276,72,HULL2);
  mount(1072,324,1168,1186);
  // Tourelle principale, canon, volet arrière et tourelleau
  part(0,520,0);lathe(762,20,232,183,82,183,HULL);
  prof([[566,128],[596,128],[596,228],[566,228]],-56,56,HULL2);
  gunTo([585,178,0],[425,178,0],13,true);
  prof([[938,115],[950,115],[950,220],[938,220]],-56,56,HULL2);
  part(0,720,0);lathe(830,12,82,54,52,54,HULL);lathe(830,12,52,54,38,45,HULL);lathe(830,12,38,45,30,24,HULL2);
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
  part(0,0,-340);for(const [a,b] of [[-157,-199],[-203,-245]])roadWheel(k,698,408,130,a,b,'disc');
  seg([698,408,-150],[698,408,-160],40,BELT);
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
  part(0,380,0);lathe(1022,24,192,208,160,208,HULL2);lathe(1022,24,160,204,52,204,HULL);lathe(1022,24,52,204,26,78,HULL);
  for(const s of [-1,1]){
    part(-240,380,s*130);
    prof([[838,64],[880,64],[880,150],[838,150]],s*92,s*146,HULL2);
    gunTo([850,126,s*118],[712,126,s*118],8);
  }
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
  };
  // Tourelle basse à deux mitrailleuses, sur sa couronne
  part(0,420,0);lathe(1262,24,320,256,280,256,HULL2);lathe(1262,24,280,242,160,242,HULL);lathe(1262,24,160,242,133,118,HULL);
  for(const s of [-1,1]){part(-260,420,s*140);mg(1050,238,s*140,906)}
  // Tourelle haute à toit incliné, une mitrailleuse
  part(0,640,0);
  const ring=y=>Array.from({length:18},(_,i)=>{const a=(i+.5)*Math.PI/9,x=1266+112*Math.cos(a);return at(x,y(x),112*Math.sin(a))});
  solid(ring(()=>135),ring(x=>Math.max(14,50-(x-1160)*.2)),HULL);
  part(-260,640,0);mg(1160,116,0,1008);
  // Crochet et feu arrière
  part(300,0,0);for(const s of [-1,1])seg([1740,720,s*110],[1830,725,s*110],12,BELT);
  return faces.splice(0);
}

// ---- Automitrailleuse White et White-Laffly AMD 50 : même caisse, cotes du plan de 1918 (côté, quatre fois, miroir) ----
const WH=()=>planKit(110,1795,895);
// Tôle de garde-boue qui suit une ligne brisée
const fender=(k,pts,z0,z1,e=14)=>{for(let i=0;i<pts.length-1;i++){const [[a,ya],[b,yb]]=[pts[i],pts[i+1]];k.prof([[a,ya],[b,yb],[b,yb+e],[a,ya+e]],z0,z1,HULL2)}};
function planWhite(amd50){
  const k=WH(),{prof,loft,seg,gunTo,lathe,at}=k;
  part(0,-130,0);
  for(const s of [-1,1])prof([[150,700],[1780,700],[1780,735],[150,735]],s*70,s*110,BELT);
  seg([325,722,-215],[325,722,215],14,BELT);seg([1625,722,-200],[1625,722,200],16,BELT);seg([1625,722,-35],[1625,722,35],44,BELT);seg([900,745,0],[1625,722,0],13,BELT);
  prof([[1090,710],[1330,710],[1310,762],[1120,762]],-75,75,HULL2);
  for(const s of [-1,1]){
    part(0,0,s*260);roadWheel(k,325,722,176,s*215,s*282,'disc');
    roadWheel(k,1625,722,176,s*196,s*260,'disc');roadWheel(k,1625,722,176,s*266,s*330,'disc');
    part(0,0,s*400);
    fender(k,[[150,598],[230,533],[350,508],[440,540],[510,620],[540,745]],s*195,s*308);
    fender(k,[[1420,745],[1440,630],[1520,542],[1625,515],[1740,542],[1820,620],[1835,700]],s*175,s*356);
  }
  part(-280,0,0);prof([[110,672],[145,672],[145,712],[110,712]],-300,300,HULL2);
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
  part(0,330,0);lathe(1253,24,292,272,278,272,HULL2);lathe(1253,16,280,250,196,250,HULL);
  const ring=(a,b,y)=>Array.from({length:16},(_,i)=>{const t=(i+.5)*Math.PI/8;return at(1253+a*Math.cos(t),y,b*Math.sin(t))});
  solid(ring(250,250,196),ring(66,205,38),HULL);
  for(const s of [-1,1]){part(0,520,s*90);prof([[1203,28],[1303,28],[1303,38],[1203,38]],s*14,s*150,HULL2)}   // trappes du toit
  // Canon de 37 vers l'avant, mitrailleuse à l'opposé
  part(-300,330,0);prof([[992,200],[1018,200],[1018,262],[992,262]],-34,34,HULL2);
  gunTo([1005,218,0],[882,218,0],14,true);
  {const from=faces.length,seq=++armSeq;seg([1005,245,0],[890,245,0],7,GUN);for(const f of faces.slice(from)){f.arm=true;f.armId=ARMS.mg;f.armSeq=seq}}
  part(300,330,0);prof([[1488,206],[1514,206],[1514,258],[1488,258]],-30,30,HULL2);gunTo([1500,232,0],[1722,232,0],8);
  return faces.splice(0);
}
// ---- Laffly-Vincennes AMD 80 : cotes en pixels de son plan ----
const L80=()=>planKit(178,1130,586);
function planLaffly80(){
  const k=L80(),{prof,slab,loft,seg,gunTo,at}=k;
  part(0,-110,0);
  for(const s of [-1,1])prof([[200,430],[1255,430],[1255,458],[200,458]],s*60,s*90,BELT);
  seg([320,487,-165],[320,487,165],10,BELT);seg([1094,486,-165],[1094,486,165],11,BELT);seg([1094,486,-26],[1094,486,26],30,BELT);seg([600,478,0],[1094,486,0],9,BELT);
  for(const s of [-1,1]){
    part(0,0,s*200);roadWheel(k,320,487,102,s*157,s*207,'disc');roadWheel(k,1094,486,102,s*157,s*207,'disc');
    part(0,0,s*320);
    fender(k,[[208,405],[262,362],[320,348],[392,372],[440,425],[455,505]],s*150,s*212,9);
    fender(k,[[945,492],[952,432],[995,365],[1048,326],[1095,318],[1150,328],[1200,365],[1235,412],[1248,458]],s*140,s*215,9);
    // Marchepied et coffres
    prof([[515,490],[945,490],[945,499],[515,499]],s*125,s*215,HULL2);
    prof([[525,436],[703,436],[703,490],[525,490]],s*135,s*212,HULL2);prof([[860,434],[940,434],[940,490],[860,490]],s*135,s*212,HULL2);
    // Tiges de gabarit des garde-boue
    seg([322,348,s*190],[314,285,s*190],3,BELT);
  }
  part(-250,0,0);prof([[178,433],[190,433],[190,463],[178,463]],-175,175,BELT);
  // Capot étroit, compartiment de combat en losange, arrière effilé
  loft([[215,60,60,382,432],[250,66,66,298,432],[440,100,72,298,432],[642,134,120,254,432]],HULL);
  part(0,70,0);loft([[642,134,120,254,432],[657,140,122,204,432],[758,146,128,204,432],[872,146,128,204,432],[986,126,112,204,432],[1000,122,92,255,432]],HULL);
  part(240,0,0);loft([[1000,122,92,255,432],[1220,70,68,350,430],[1226,70,70,367,428],[1310,70,70,367,428]],HULL);
  // Phares avant et phare arrière
  for(const s of [-1,1]){part(-250,60,s*150);seg([228,340,s*113],[262,340,s*113],25,HULL2);seg([224,340,s*113],[228,340,s*113],19,METAL)}
  seg([1228,352,150],[1252,352,150],22,HULL2);
  // Roue de secours couchée sur la plage arrière
  part(250,200,0);
  const spare=(d,r)=>Array.from({length:24},(_,i)=>{const t=i*Math.PI/12;return at(1122+r*.9*Math.cos(t)+.43*d,278+r*.43*Math.cos(t)-.9*d,r*Math.sin(t))});
  solid(spare(-22,100),spare(20,100),BELT);solid(spare(20,58),spare(24,58),HULL2);
  // Tourelle à pans, décalée vers la droite
  const T=-25,plan=(x0,x1,x2,x3,x4,a,b,c)=>[[x0,T-a],[x1,T-b],[x2,T-b],[x3,T-c],[x4,T],[x3,T+c],[x2,T+b],[x1,T+b],[x0,T+a]];
  part(0,300,0);slab(plan(712,775,868,925,965,74,116,86),202,plan(716,780,862,908,932,58,92,68),86,HULL);
  for(const x of [800,908])seg([x,86,T],[x,78,T],14,HULL2);
  // Canon-mitrailleuse de 13,2 mm vers l'avant
  part(-300,300,0);prof([[692,140],[716,140],[716,176],[692,176]],T-42,T+12,HULL2);
  {const from=faces.length,seq=++armSeq;seg([712,155,T-15],[640,155,T-15],11,BELT);seg([640,155,T-15],[540,155,T-15],7,GUN);seg([540,155,T-15],[516,155,T-15],12,GUN);seg([712,168,T-15],[655,168,T-15],4,BELT);for(const f of faces.slice(from)){f.arm=true;f.armId=ARMS.mg;f.armSeq=seq}}
  // Mitrailleuse arrière
  part(300,300,0);seg([925,145,T+30],[950,145,T+36],18,HULL2);gunTo([940,145,T+34],[1024,143,T+52],6);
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
  seg([455,492,-170],[455,492,170],10,BELT);seg([1315,492,-180],[1315,492,180],12,BELT);seg([1315,492,-28],[1315,492,28],34,BELT);seg([800,505,0],[1315,492,0],10,BELT);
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
  prof([[354,246],[412,266],[340,420],[282,396]],-78,78,HULL2);
  part(0,80,0);loft([[710,125,125,215,485],[890,160,150,88,485],[1250,160,150,88,485],[1445,158,150,275,485]],HULL);
  part(0,0,300);seg([780,205,168],[780,440,168],5,BELT);prof([[740,205],[850,222],[850,232],[740,215]],160,172,BELT);
  // Tourelle d'un seul servant, projecteur à droite
  part(0,300,0);lathe(1115,18,88,118,-6,118,HULL);lathe(1115,18,-6,112,-14,104,HULL2);
  part(0,480,-90);seg([1090,-10,-72],[1090,-40,-72],7,BELT);seg([1068,-60,-72],[1108,-60,-72],33,HULL2);seg([1064,-60,-72],[1068,-60,-72],26,METAL);
  part(-260,300,0);prof([[984,18],[1004,18],[1004,62],[984,62]],-28,28,HULL2);gunTo([992,40,0],[905,40,0],7);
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
    for(const s of [-1,1])seg([560,370,s*135],[120,-20,0],13,HULL2);
    seg([120,-20,0],[120,150,0],4,BELT);seg([120,150,0],[120,185,0],16,BELT);
    seg([120,-20,0],[860,360,0],4,BELT);seg([860,360,-40],[860,360,40],34,BELT);
  }else{
    // Deux kiosques sur l'avant des chenilles
    for(const s of [-1,1]){
      part(-150,220,s*200);prof([[372,368],[476,12],[668,12],[668,356]],s*150,s*252,HULL);
      // Roues du canon, déposées et accrochées aux flancs
      part(0,0,s*430);roadWheel(k,826,330,145,s*262,s*300,'wood');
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
    seg([320,240,-52],[320,226,-52],5,BELT);seg([320,228,-76],[320,228,-28],6,BELT);
    for(const f of faces.slice(from)){f.arm=true;f.armId=ARMS.canon;f.armSeq=seq}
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
  for(const x of [118,868]){part(0,-60,0);seg([x,398,-150],[x,398,150],10,BELT)}
  for(const s of [-1,1]){
    part(0,0,s*150);roadWheel(k,118,398,87,s*150,s*178,'wire');
    roadWheel(k,868,398,87,s*124,s*148,'wire');roadWheel(k,868,398,87,s*154,s*178,'wire');
  }
  part(0,0,260);roadWheel(k,645,278,87,134,162,'wire');          // roue de secours, à gauche seulement
  // Avant incliné (moteur à côté du pilote), puis poste de combat
  part(-150,60,0);loft([[130,108,108,248,372],[150,110,110,240,372],[388,132,132,170,360]],HULL);
  part(0,120,0);prof([[388,170],[442,170],[442,330],[388,330]],-132,132,HULL);
  prof([[442,130],[700,130],[700,315],[442,315]],-132,132,HULL);
  const back=[[700,-132],[744,-95],[763,-40],[763,40],[744,95],[700,132]];slab(back,315,back,130,HULL);
  part(0,360,0);admiraltyTurret(k,606,136,60,130,94,28);
  const hatch=[[566,-42],[648,-42],[648,42],[566,42]];slab(hatch,28,hatch,22,HULL2);
  part(-300,360,0);gunTo([474,76,0],[372,76,0],6);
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
  part(0,0,320);seg([302,300,168],[302,366,168],26,HULL2);seg([302,290,168],[302,300,168],18,METAL);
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
  for(const x of [545,1327]){part(0,-60,0);seg([x,402,-150],[x,402,150],10,BELT)}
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
  part(0,200,-80);seg([800,160,-55],[830,230,-55],5,METAL);seg([796,157,-55],[804,166,-55],34,BELT);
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
    prof([[722,400],[1220,400],[1220,412],[722,412]],s*112,s*172,HULL2);
  }
  // Pont arrière et roue de secours à plat, sanglée
  part(300,0,0);prof([[1272,300],[1450,300],[1450,372],[1272,372]],-108,108,HULL);
  prof([[1330,266],[1400,266],[1400,300],[1330,300]],-40,40,HULL2);
  part(300,150,0);k.lathe(1362,24,266,88,240,88,BELT);k.lathe(1362,16,240,60,236,60,HULL2);k.lathe(1362,10,236,18,230,18,METAL);
  for(const s of [-1,1])seg([1300,233,s*70],[1425,233,-s*70],4,METAL);
  seg([1420,300,60],[1465,462,60],5,BELT);
  // Projecteur et phare
  part(-200,200,0);seg([770,150,-45],[748,150,-45],28,HULL2);seg([748,150,-45],[744,150,-45],22,METAL);seg([775,150,-45],[782,215,-45],6,BELT);
  part(-240,0,-60);seg([534,300,-50],[512,300,-50],27,HULL2);seg([512,300,-50],[508,300,-50],21,METAL);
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
  for(const s of [-1,1])for(const x of [126,822]){part(0,0,s*200);roadWheel(k,x,401,92,s*136,s*170,'wood')}
  // Calandre inclinée et capot
  part(-220,0,0);prof([[44,345],[76,222],[100,222],[100,345]],-76,76,HULL);
  part(-120,40,0);prof([[100,222],[262,222],[262,345],[100,345]],-74,74,HULL);
  loft([[262,74,74,222,345],[320,117,117,218,345]],HULL);
  // Cabine et visière
  part(0,130,0);prof([[320,152],[505,152],[505,345],[320,345]],-117,117,HULL);
  part(0,230,0);prof([[305,156],[375,103],[505,95],[505,152],[320,152]],-117,117,HULL);
  // Base élargie des deux tourelles
  part(0,60,0);prof([[505,122],[690,122],[690,283],[505,283]],-196,196,HULL);
  prof([[505,283],[690,283],[690,345],[505,345]],-196,196,HULL2);
  // Arrière, terminé en étrave
  part(160,60,0);prof([[690,122],[842,122],[842,350],[690,350]],-117,117,HULL);
  part(330,60,0);solid([at(842,350,-117),at(950,350,0),at(842,350,117)],[at(842,122,-117),at(950,200,0),at(842,122,117)],HULL);
  // Les deux tourelles côte à côte, chacune sa Maxim sous fourreau
  for(const s of [-1,1]){
    const round=(r,y0,y1,col)=>{const o=circle(r,20,(u,v)=>[598+u,s*105+v]);slab(o,y0,o,y1,col)};
    part(0,430,s*60);round(97,122,14,HULL);round(28,14,6,HULL2);round(10,6,0,BELT);
    part(-300,430,s*60);prof([[381,45],[503,45],[503,88],[381,90]],s*88,s*122,HULL2);
    gunTo([505,67,s*105],[345,67,s*105],6);
  }
  part(0,330,0);prof([[500,64],[540,64],[540,112],[500,112]],-32,32,HULL2);
  // Garde-boue, coffres de marchepied et lanternes
  for(const s of [-1,1]){
    part(0,0,s*320);
    mudguard(k,[[44,296],[85,282],[170,282],[220,300],[262,345],[340,404]],s*130,s*198);
    mudguard(k,[[712,404],[728,335],[772,296],[835,290],[900,318],[935,405]],s*128,s*196);
    prof([[262,345],[580,345],[580,398],[510,418],[262,418]],s*88,s*148,HULL2);
    part(-150,150,s*200);seg([300,222,s*148],[300,262,s*148],5,BELT);seg([286,244,s*148],[308,244,s*148],13,METAL);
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
  for(const s of [-1,1]){
    part(0,0,s*160);roadWheel(k,848,718,66,s*102,s*136,'wood');
    if(!track)roadWheel(k,1352,718,66,s*100,s*134,'wood');
    else{prof(hull2d([...circle(63,16,(u,v)=>[1145+u,722+v]),...circle(63,16,(u,v)=>[1460+u,722+v])]),s*84,s*130,BELT,{cap:FRAME})}
  }
  if(!track){part(0,0,-320);roadWheel(k,1352,718,66,-166,-136,'wood')}   // roue de secours, à droite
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
    part(0,380,s*60);round(75,512,424,HULL);round(24,424,417,HULL2);
    part(-300,380,s*60);prof([[cx-145,450],[cx-70,450],[cx-70,495],[cx-135,495]],s*38,s*74,HULL2);
    gunTo([cx-68,472,s*56],[cx-172,472,s*56],4.5);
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
  part(0,330,0);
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
    part(-320,330,0);prof([[202,138],[214,138],[214,226],[202,226]],-29,29,HULL2);
    prof([[155,174],[204,174],[204,210],[155,210]],-19,19,HULL);seg([156,192,0],[153,192,0],12,SLOT);
  }else{
    slab(ring(138),215,ring(106),105,HULL);
    part(0,480,0);cupola(437,50,45,105,38);
    part(-320,330,0);prof([[246,135],[280,130],[280,210],[250,210]],-42,42,HULL2);
    gunTo([258,172,0],[92,172,0],12,true);seg([262,148,0],[160,148,0],10,HULL2);
  }
  // Compartiment moteur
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
  part(220,360,0);const rt=r=>circle(r,12,(u,v)=>[1050+u,v]);slab(rt(80),255,rt(58),190,HULL);cupola(1052,0,34,190,126);
  part(380,360,0);gunTo([1115,232,0],[1195,232,0],5);
  // Mitrailleuses de caisse (supprimées sur le 2C bis)
  if(v!=='bis'){
    part(-300,0,0);gunTo([192,290,-37],[132,290,-37],5);
    for(const s of [-1,1]){const x=s>0?268:298;part(-200,0,s*340);gunTo([x,348,s*188],[x-88,348,s*196],5)}
  }
  // Queue ajourée (absente des profils des variantes)
  if(!v){
    for(const s of [-1,1]){
      part(450,0,s*90);const z=s*56,bar=(a,b)=>seg([...a,z],[...b,z],8,HULL2);
      bar([1262,305],[1478,305]);bar([1280,422],[1360,402]);bar([1360,402],[1440,350]);bar([1440,350],[1478,305]);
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
  for(const s of [-1,1]){part(0,0,s*230);prof(TRACKF,s*140,s*178,BELT,{cap:FRAME})}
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
  prof([[455,520],[900,520],[900,615],[700,615],[670,600],[455,600]],-90,90,BELT);
  for(const [x,y] of [[250,618],[1147,590]]){part(0,-80,0);seg([x,y,-250],[x,y,250],18,BELT)}
  for(const s of [-1,1]){part(0,0,s*260);roadWheel(k,250,618,112,s*210,s*270,'wood');roadWheel(k,1147,590,135,s*215,s*290,'wood')}
  part(-220,40,0);prof([[50,450],[50,292],[250,190],[250,450]],-175,175,HULL);
  part(0,140,0);prof([[220,205],[255,115],[480,115],[480,450],[250,450],[250,190]],-250,250,HULL);
  part(0,80,0);prof([[480,122],[600,122],[600,470],[480,470]],-230,230,HULL);
  prof([[600,122],[905,122],[940,200],[940,470],[600,470]],-260,260,HULL);
  part(200,60,0);prof([[940,295],[1448,290],[1440,432],[1000,432],[940,470]],-285,285,HULL);
  // Tourelle arrière : face inclinée tournée vers l'arrière, canon de 76,2 mm dans son berceau
  part(150,420,0);
  slab([[910,-150],[990,-230],[1180,-230],[1265,-110],[1265,110],[1180,230],[990,230],[910,150]],295,[[910,-130],[975,-200],[1110,-200],[1175,-95],[1175,95],[1110,200],[975,200],[910,130]],38,HULL);
  part(420,420,0);prof([[1235,162],[1390,165],[1390,180],[1485,182],[1485,270],[1270,272]],-80,80,HULL2);
  weapon(ARMS.canon,k.at(1440,230,0),[1,0,0],k.len(75),k.len(26));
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
const GEAR={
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
    for(const x of [338,404,464,522,614,670,738])wheel(x,442,22);
    poly([[322,396],[760,396],[842,404],[788,440],[338,440],[316,418]],HULL2);
    for(const x of [338,404,464,522,614,670,738]){disc(x,423,11,METAL,10);disc(x,423,4,SLOT,8)}
  }],
  // Whippet : motifs du flanc tracés en pixels du plan (avant à droite, donc cadre donné de droite à gauche)
  whip:[[168,39,11,71],(poly,disc)=>{
    const bolt=(x,y,r=.7)=>disc(x,y,r,SLOT,6,false);
    const spokes=(x,y,r,n,w)=>{for(let i=0;i<n;i++){const a=(i+.5)*2*Math.PI/n,c=Math.cos(a),q=Math.sin(a);poly([[x-w*q,y+w*c],[x+r*c,y+r*q],[x+w*q,y-w*c]],METAL,false)}};
    // Panneaux des goulottes à boue ; le dernier est coupé en biais vers l'avant
    for(const [x0,x1,y] of [[57.3,75.5,49.3],[78.5,96.5,48.5],[99.8,116.5,47.5]])poly([[x0,y],[x1,y],[x1,61.5],[x0+1.5,61.5],[x0,60]],PLATE);
    poly([[119.8,46.3],[137,46.3],[143.5,48],[143.5,52],[142,54.5],[135,57.5],[125,61.5],[120.5,61.5],[119.8,60]],PLATE);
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
      poly([[a+28,172],[a+55,172],[a+55,182],[a+28,182]],FRAME);
    }
  }],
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
GEAR.c2bis=GEAR.c2L=GEAR.c2;GEAR.sc2=GEAR.sc1;GEAR.gcg=GEAR.gc1;GEAR.a7F=GEAR.a7M=GEAR.a7;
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
  const make=k=>{
    const rect=rectangle,at=(dir,a,b,shape,color)=>k.mark(stamp,dir,a,b,shape,color);
    const both=(x,y,shape,color)=>{at('z+',x,y,shape,color);at('z-',x,y,shape,color)};
    const door=(x,y,w,h)=>{both(x,y,rect(w,h),PLATE);both(x+w*.28,y,ngon(1.8,8),SLOT)};
    return{rect,at,both,door};
  };
  if(id==='gar'||id==='garN'){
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
    at('y+',575,0,rect(220,6),SLOT);at('x+',0,220,rect(70,40),PLATE);at('x+',0,222,rect(40,9),SLOT);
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
  }else if(id.startsWith('pg')){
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
    for(const x of joints)both(x,m2?168:167,rect(2,m2?27:31),PLATE);
    both(px,169,rect(10,10),PLATE);both(px,169,rect(3,6),HOLE);          // regard de flanc
    if(!m2){at('z-',97,171,rect(21,29),PLATE);at('z-',105,171,rect(2,8),SLOT)} // porte, à droite seulement
    at('x-',14,167,rect(10,10),PLATE);                                    // volet de pilotage
    at('x+',-16,192,rect(24,20),PLATE);                                   // porte arrière
    const hatches=m2?[[141,23],[141,-23],[184,23],[184,-23],[285,32],[285,-32],[90,11],[90,-29]]
                    :[[113,25],[113,-25],[147,25],[147,-25],[180,25],[180,-25],[281,-27],[283,0]];
    for(const [x,z] of hatches){at('y+',x,z,rect(17,17),PLATE);at('y+',x+5,z,rect(2,6),SLOT)}
  }else if(id==='a7'||id==='a7F'||id==='a7M'){
    const {rect,at,both,door}=make(AV());
    door(118,100,30,53);
    for(const x of [111,404])both(x,154,rect(66,29),PLATE);
    for(const x of [211,308])both(x,150,rect(30,19),PLATE);
    for(const x of [168,343]){both(x,82,rect(20,12),PLATE);both(x,82,rect(11,3),SLOT)}
    for(const x of [148,224,297,371])both(x,106,rect(3,86),PLATE);
    both(259,58,rect(46,12),PLATE);
    for(const x of [248,270])at('x-',x-259,18,rect(24,10),HOLE);
    // Grilles d'aération du toit
    for(const [a,b] of [[86,196],[336,442]])for(let x=a+10;x<b;x+=20)for(let z=-33;z<=33;z+=11)at('y+',x,z,rect(15,5),SLOT);
    for(let z=-24;z<=24;z+=8)at('x-',z,55,rect(3,12),SLOT);
  }else if(id==='f21'||id==='f30'){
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
  }else if(id==='su18'){
    const {rect,at,both}=make(planKit(12,1470,722));
    const star=r=>Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.4:r;return[d*Math.cos(a),d*Math.sin(a)]});
    both(655,170,star(52),[200,52,40]);
    for(const z of [-38,38]){at('x+',z,130,rect(70,200),PLATE);at('x+',z>0?12:-12,130,rect(8,50),SLOT)}  // portes arrière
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
    for(const x of [105,127,208,250,283])both(x,58,rect(2.5,52),PLATE);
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
  }else if(id==='lk2'){
    const {rect,at,both,door}=make(LK());
    door(490,117,44,64);both(535,100,rect(16,14),PLATE);both(535,100,rect(9,3),SLOT);both(414,146,rect(52,10),SLOT);
    for(let x=250;x<285;x+=7)at('y+',x,0,rect(3,56),SLOT);
    at('y+',350,0,rect(120,44),PLATE);
    both(525,60,rect(14,5),HOLE);
    for(const z of [-30,0,30])at('x-',z,96,rect(15,5),HOLE);
    for(let y=117;y<=134;y+=4.2)at('x-',0,y,rect(70,2.4),SLOT); // calandre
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
    part(0,190,0);prof([[40,86],[690,86],[690,104],[40,104]],-140,140,WOOD);
    for(const s of [-1,1]){part(0,300,s*190);prof([[45,104],[270,104],[270,165],[45,165]],s*130,s*140,HULL);prof([[460,104],[685,104],[685,165],[460,165]],s*130,s*140,HULL)}
    part(-260,330,0);prof([[40,104],[52,104],[52,165],[40,165]],-130,130,HULL);
    part(260,330,0);prof([[678,104],[690,104],[690,165],[678,165]],-130,130,HULL);
    part(0,430,0);prof([[285,104],[445,104],[445,185],[285,185]],-75,75,HULL2);           // capot moteur
    part(0,640,0);
    for(const x of [292,430])for(const z of [-66,60])prof([[x,185],[x+8,185],[x+8,255],[x,255]],z,z+6,BELT);
    prof([[270,255],[460,255],[460,266],[270,266]],-90,90,WOOD);                          // toit du poste de conduite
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
  part(0,250,0);box(330,640,-45,95,-125,125,HULL);                       // poste d'observation
  side([[330,-45],[640,-45],[600,-78],[370,-78]],-100,100,HULL2);
  part(-250,250,0);gun(330,20,0,0,-90);
  part(250,250,0);gun(640,20,0,0,90);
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
    k.prof(pr([[145,55],[840,55],[840,255],[145,255]]),-106,106,HULL);                     // caisse
    k.slab(nose(840,1120,106,74),Y(255),nose(840,848,106,104),Y(92),HULL);                 // glacis
    part(200,0,0);k.slab(nose(900,1045,55,40),Y(388),nose(900,1180,80,58),Y(262),HULL2);   // étrave
    part(280,120,0);k.prof(pr([[1040,342],[1188,182],[1220,184],[1080,347]]),-5,5,BELT);   // coupe-fils
    for(const z of [-48,48]){part(-250,0,z*3);k.prof(pr([[20,318],[140,318],[140,390],[90,380]]),z-14,z+14,HULL2)}
    part(0,380,0);k.slab(k.rect(c(830,0)[0],c(160,0)[0],98),c(0,55)[1],k.rect(c(800,0)[0],c(180,0)[0],45),c(0,40)[1],HULL2);
    for(const z of [-1,1]){
      part(0,460,z*120);k.seg([X(170),Y(30),z*96],[X(650),Y(30),z*96],4,BELT);
      for(const px of [175,330,490,645])k.seg([X(px),Y(56),z*96],[X(px),Y(30),z*96],3,BELT);
      part(280,120,z*90);k.seg([X(1196),Y(190),z*3],[X(1110),Y(256),z*72],3.5,BELT);
    }
    part(-260,260,0);k.seg([X(150),Y(300),80],[X(158),Y(120),80],6,GUN);k.seg([X(158),Y(120),80],[X(196),Y(30),80],6,GUN);  // échappement
    part(0,520,0);k.seg([X(842),Y(40),-30],[X(812),Y(40),-30],13,BELT);                      // phare
    k.lathe(c(740,0)[0],0,c(0,40)[1],40,c(0,18)[1],28,8,HULL);
    // Rotules de mitrailleuse sur les flancs, canon de 75 à l'avant droit
    for(const z of [-1,1]){
      part(0,190,z*260);const x=c(390,0)[0],y=c(0,195)[1];
      k.seg([x,y,z*106],[x,y,z*120],25,HULL2);k.seg([x,y,z*120],[x,y,z*128],15,HULL);k.mg(x,y,z*128,2,z);
    }
    part(-220,190,-260);const x=c(815,0)[0];
    k.prof([[x-25,135],[x+45,135],[x+45,185],[x-25,185]],-120,-106,HULL2);k.shot(x-20,160,-113,-1,0,0,60,9);
  },
  scA(){
    const k=kit(1150);
    for(const s of [-1,1]){
      part(-200,0,s*220);k.prof(k.oval(90,470,48),s*70,s*125,BELT,{cap:FRAME});
      part(200,0,s*220);k.prof(k.oval(710,1090,48),s*70,s*125,BELT,{cap:FRAME});
    }
    part(-200,0,0);k.prof([[60,60],[500,60],[540,130],[40,130]],-70,70,HULL2);
    for(const s of [-1,1]){part(-200,200,s*140);k.prof([[190,130],[390,130],[340,230],[240,230]],s*38,s*60,HULL)}
    part(-200,420,0);k.arm('gpf194',[-10,300,0],[440,172,0]); // véhicule ouvert : le canon est montré entier
    part(200,0,0);k.prof([[680,60],[1110,60],[1130,120],[660,120]],-70,70,HULL2);
    part(200,240,0);k.prof([[670,120],[1130,120],[1130,225],[1060,255],[740,255],[670,215]],-110,110,HULL);
    part(0,100,0);k.seg([540,95,0],[660,95,0],7,BELT);
  },
  fi2(){
    const k=kit(740),s=2.633,c=(px,py)=>[(303-px)*s,(154-py)*s],pr=a=>a.map(p=>c(...p));
    const X=px=>c(px,0)[0],Y=py=>c(0,py)[1];
    k.tracks(hull2d(pr([[22,112],[28,97],[45,90],[283,90],[300,105],[303,120],[290,138],[215,154],[95,154],[40,135]])),98,142,250);
    part(0,0,0);k.prof(pr([[45,84],[275,84],[260,135],[60,135]]),-98,98,HULL2);
    for(const z of [-1,1]){part(0,120,z*330);k.prof(pr([[38,84],[283,84],[290,108],[272,132],[55,132],[33,108]]),z*142,z*152,HULL)} // jupes
    part(0,200,0);k.slab(k.rect(X(262),X(38),152),Y(84),k.rect(X(222),X(68),128),Y(41),HULL);
    part(-220,200,0);k.prof(pr([[228,50],[250,52],[265,62],[283,84],[228,84]]),-48,48,HULL2);   // poste du pilote
    // Tourelle hémisphérique
    part(0,420,0);const t=X(146),r=84,h=Y(41);
    k.lathe(t,0,h,r,h+42,73,16,HULL);k.lathe(t,0,h+42,73,h+68,48,16,HULL);k.lathe(t,0,h+68,48,h+83,18,16,HULL2);
    part(-300,420,0);k.shot(t-70,h+37,0,-1,0,0,42,9);
    // 7 mitrailleuses : 2 aux angles avant, 1 par flanc, 3 à l'arrière
    for(const z of [-1,1]){
      part(-230,200,z*150);k.aim(X(228),260,z*112,-1,z);
      part(0,200,z*290);k.mg(X(132),245,z*138,2,z);
      part(230,200,z*150);k.aim(X(58),245,z*112,1,z);
    }
    part(260,200,0);k.mg(X(50),245,0,0,1);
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
  medB(){
    const k=kit(690);
    k.tracks([[0,125],[35,170],[150,200],[420,190],[665,85],[690,50],[655,10],[540,0],[300,0],[130,35],[20,90]],65,112,240);
    part(0,0,0);k.prof([[60,70],[200,40],[540,40],[600,95],[420,185],[150,195],[60,150]],-65,65,HULL2);
    part(0,240,0);
    const plan=(a,b,w)=>[[a,-w+25],[a+30,-w],[b-30,-w],[b,-w+25],[b,w-25],[b-30,w],[a+30,w],[a,w-25]];
    k.slab(plan(80,310,85),188,plan(95,295,72),260,HULL);
    for(const s of [-1,1]){
      part(0,0,s*380);k.prof([[230,45],[330,45],[330,160],[230,160]],s*112,s*135,HULL2);
      part(0,240,s*230);k.mg(200,228,s*78,2,s);
    }
    part(-220,240,0);k.mg(88,228,0,0,-1);
    part(220,240,0);k.mg(305,228,0,0,1);
  },
};
// Char Tsar, en pixels du plan (vue de côté agrandie 4 fois ; z mesuré sur la vue arrière)
function planTsar(){
  const k=planKit(33,1325,722);
  const ring=(cx,cy,r,n=24)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(i/n*2*Math.PI),cy+r*Math.sin(i/n*2*Math.PI)]);
  for(const s of [-1,1]){
    const z=s*265;
    part(0,0,s*350);
    const out=ring(376,379,343),inn=ring(376,379,316);
    out.forEach((q,i)=>{const j=(i+1)%24;k.prof([q,out[j],inn[j],inn[i]],z-20,z+20,BELT)});   // jante
    // rayons plats, dans deux plans parallèles : des tubes inclinés se découpaient entre eux par dizaines de milliers
    ring(376,379,318,36).forEach(([x,y],i)=>{
      const w=2.6/318,u=(y-379)*w,v=(376-x)*w,d=z+(i%2?9:-9);
      k.prof([[376+u,379+v],[x+u,y+v],[x-u,y-v],[376-u,379-v]],d-2.6,d+2.6,METAL);
    });
    k.prof(ring(376,379,68,16),z-24,z+24,HULL2);k.seg([376,379,z-34],[376,379,z+34],24,BELT);   // moyeu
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
  for(const z of [-55,0,55]){part(500,0,z*3);k.prof(ring(1300,664,58,16),z-23,z+23,BELT,{cap:WOOD})}
  part(500,0,0);k.seg([1300,664,-90],[1300,664,90],9,METAL);
  k.seg([1225,600,0],[1300,664,0],10,HULL2);
  return faces.splice(0);
}
// ---- T-18 et SU-18 : cotes en pixels du plan du T-18 (le SU-18 reprend son châssis) ----
function planT18(spg){
  const k=planKit(12,1470,722),{prof,slab,loft,lathe,seg,gunTo}=k;
  const track=[[12,560],[22,510],[50,465],[90,440],[135,432],[420,410],[600,412],[800,430],[1080,470],[1140,520],[1158,570],[1140,620],[1090,670],[1000,700],[850,722],[250,722],[120,690],[40,630]];
  for(const s of [-1,1]){part(0,0,s*230);prof(track,s*188,s*295,BELT,{cap:FRAME})}
  part(0,0,0);
  loft([[120,100,100,402,440],[215,135,135,390,520],[420,186,186,362,650],[480,186,186,270,650],[960,186,186,270,650],[1065,186,186,282,600],[1100,150,150,420,560]],HULL);
  // Niches au-dessus des chenilles
  for(const s of [-1,1]){part(0,80,s*300);
    const plan=[[500,s*180],[630,s*277],[885,s*277],[975,s*180]];
    slab(plan,372,plan,278,HULL);
    // Garde-boue : tôle mince sur toute la longueur de la chenille, avec sa patte avant
    const fender=[[150,396],[420,362],[665,360],[965,427],[1075,449]];
    for(let i=0;i<fender.length-1;i++){const [[a,ya],[b,yb]]=[fender[i],fender[i+1]];prof([[a,ya],[b,yb],[b,yb+10],[a,ya+10]],s*188,s*296,HULL2)}
    prof([[150,400],[172,398],[172,434],[150,436]],s*272,s*292,HULL2);
  }
  part(160,260,0);prof([[858,270],[893,222],[915,215],[1000,270]],-70,70,HULL2);   // prise d'air du moteur
  // Queue de franchissement
  for(const s of [-1,1]){part(330,0,s*90);
    prof([[1075,398],[1405,396],[1405,418],[1080,422]],s*66,s*86,HULL2);
    prof([[1130,545],[1398,404],[1420,420],[1150,572]],s*66,s*80,HULL2);
    prof([[1150,420],[1170,420],[1195,535],[1175,545]],s*66,s*76,HULL2);
    prof([[1396,398],[1468,312],[1482,320],[1420,420]],s*66,s*86,BELT);
  }
  part(330,0,0);prof([[1330,398],[1405,397],[1405,410],[1330,411]],-66,66,HULL2);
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
    part(0,330,0);
    const low=[[462,0],[515,-183],[750,-183],[855,0],[750,183],[515,183]],high=[[500,0],[540,-142],[730,-142],[815,0],[730,142],[540,142]];
    slab(low,270,high,117,HULL);
    part(0,520,0);lathe(652,16,117,102,78,102,HULL2);
    lathe(652,16,78,118,45,112,HULL);lathe(652,16,45,112,14,70,HULL);
    // Canon à gauche, mitrailleuse jumelée à droite, chacun sur son pan avant
    part(-300,330,120);prof([[462,150],[515,145],[515,235],[466,232]],55,125,HULL2);
    gunTo([495,181,90],[312,181,143],13,true);seg([480,208,95],[372,208,126],12,BELT);
    part(-300,330,-120);seg([505,198,-86],[478,198,-94],30,HULL2);
    for(const dz of [-9,9])gunTo([500,198,-88+dz],[405,198,-116+dz],7);
  }
  return faces.splice(0);
}
// Train de roulement du T-18 : suspension à ressorts verticaux
function t18Gear(f,add){
  const xs=f.pts.map(p=>p[0]),ys=f.pts.map(p=>p[1]),z=f.pts[0][2];
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const at=([x,y])=>[x0+(x-12)/1146*(x1-x0),y1-(y-410)/312*(y1-y0),z];
  const poly=(p,col,line=true)=>add(f,p.map(at),col,line);
  const disc=(x,y,r,col,n=16,line=true)=>poly(circle(r,n,(u,v)=>[x+u,y+v]),col,line);
  const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2;
  add(f,f.pts.map(p=>[cx+(p[0]-cx)*(hx-24)/hx,cy+(p[1]-cy)*(hy-24)/hy,z]),SLOT);
  poly([[230,470],[600,445],[900,460],[1000,540],[960,625],[270,625],[225,560]],HULL2,false);
  for(const [x,y] of [[390,445],[490,442],[590,442],[825,462]]){disc(x,y,26,METAL,14);disc(x,y,8,SLOT,8,false)}
  for(const x of [435,655,880]){poly([[x-14,490],[x+14,490],[x+14,525],[x-14,525]],METAL);poly([[x-28,525],[x+28,525],[x+28,615],[x-28,615]],FRAME);poly([[x-12,615],[x+12,615],[x+12,660],[x-12,660]],METAL)}
  for(const x of [282,377,492,600,715,818,932]){disc(x,673,40,METAL,18);disc(x,673,27,PAD,16);disc(x,673,9,SLOT,8,false)}
  poly([[303,632],[318,642],[418,508],[403,498]],METAL);                                  // tendeur
  poly([[135,553],[300,545],[300,560],[135,568]],FRAME);
  disc(135,560,115,METAL,30);disc(135,560,96,HULL,28);disc(135,560,32,METAL,14);disc(135,560,12,SLOT,8,false);
  poly(circle(1,28,(u,v)=>[u,v]).map(([u,v],i)=>[1052+u*(i%2?80:96),580+v*(i%2?80:96)]),METAL);
  disc(1052,580,66,HULL,22);disc(1052,580,32,METAL,14);disc(1052,580,15,SLOT,8,false);
}

function buildExtra(m){
  if(m==='mkD')return buildMark('mk4',false);
  if(m==='a7M')return buildA7('a7');
  const drawn={sc1:()=>planSaint(false),sc2:()=>planSaint(true),mk8:planMk8,kw:planKW,lk2:planLK,f21:()=>planFiat(false),f30:()=>planFiat(true),rr14:()=>planRolls('rr14'),rr21i:planRollsIndian,pgAC:()=>planPeugeot(true),pgAM:()=>planPeugeot(false),a5p:planBussing,ev4:planEhrhardt,lzm:planLancia,lz1:planLancia1Z,wam:()=>planWhite(false),wam15:()=>planWhite(false),wl50:()=>planWhite(true),wl80:planLaffly80,wh17:planWhiteUS,gc1:()=>planGunCarrier(false),gcg:()=>planGunCarrier(true),obs:planOberschlesien,rr20:()=>planRolls('rr20'),rr20a:()=>planRolls('rr20a'),rr24:()=>planRolls('rr24'),lanch:planLanchester,min14:()=>planMinerva(false),min37:()=>planMinerva(true),au2:planAustin2,au3:planAustin2,auPut:()=>planPutilov(false),auKeg:()=>planPutilov(true),c2:planC2,c2bis:()=>planC2('bis'),c2L:()=>planC2('L'),ford3:planFord,mk9:planMk9,gar:planGarford,garN:planGarford,tsar:planTsar,t18:()=>planT18(false),su18:()=>planT18(true)}[m];
  if(drawn)return drawn();
  BUILD[m]();
  return faces.splice(0);
}
// ---- Style dessin animé et détails peints sur les faces ----
// Un détail est un polygone dans le plan d'une face, placé juste après elle : l'arbre BSP conserve cet ordre.
const INK=[34,36,32],PAD=[118,120,116],SLOT=[62,64,62],PLATE=[1,1,1],RIVET=[2,2,2],METAL=[150,154,150],HOLE=[44,46,44];
const PALETTES={ // coque, coque sombre, chenille, flanc, bois, armes
  'Royaume-Uni':[[168,160,92],[142,136,78],[88,86,80],[156,149,86],[176,132,82],[66,70,76]],
  'France':[[126,160,140],[104,136,120],[82,86,86],[114,148,130],[178,138,90],[62,68,76]],
  'Allemagne':[[148,160,150],[124,136,128],[80,82,84],[136,148,138],[170,132,90],[60,64,72]],
  'Italie':[[184,170,116],[158,144,96],[90,86,78],[172,158,106],[168,122,78],[66,68,72]],
  'États-Unis':[[128,134,88],[108,114,74],[80,82,74],[118,124,80],[170,128,80],[62,64,68]],
  'URSS':[[108,140,86],[90,118,72],[80,82,74],[98,128,78],[176,132,80],[58,62,66]],
  'Belgique':[[150,156,104],[128,134,86],[82,84,76],[138,144,94],[176,134,82],[62,66,70]],
  'Russie':[[112,156,96],[92,132,80],[82,84,78],[102,144,88],[180,134,80],[60,64,68]]
};
const FRAMED=['willie','mk1','mk2','mk3','mk4','mark5','mk5s','mkD','a7U','medB','kw','whip'];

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

function decorate(list,id){
  const extra=new Map();
  const add=(base,pts,color,line=true)=>{
    if(!extra.has(base))extra.set(base,[]);
    extra.get(base).push({pts,n:base.n,d:base.d,color,move:base.move,edge:pts.map(()=>line),decal:true});
  };
  const framed=FRAMED.includes(id)||id==='mk8';
  for(const f of list){
    if(f.wheel){wheelDecor(f,add);
    }else if(f.track==='pad'){
      // Patins : bandes claires en travers de la chenille
      const [a,b,c,d]=f.pts.length===4?f.pts:[];
      if(!a)continue;
      const len=Math.hypot(...sub(b,a)),n=Math.max(1,Math.round(len/46));
      const at=(t,u)=>a.map((v,i)=>(v+(b[i]-v)*t)*(1-u)+(d[i]+(c[i]-d[i])*t)*u);
      for(let k=0;k<n;k++)add(f,[at((k+.2)/n,.06),at((k+.7)/n,.06),at((k+.7)/n,.94),at((k+.2)/n,.94)],PAD);
    }else if(f.track==='spokes'){
      // Roue en bois : jante, jour entre les rayons, moyeu
      const [cx,cy,z]=[0,1,2].map(i=>f.pts.reduce((t,p)=>t+p[i],0)/f.pts.length),r=Math.hypot(f.pts[0][0]-cx,f.pts[0][1]-cy);
      const disc=(q,color)=>add(f,ngon(r*q,20).map(([u,v])=>[cx+u,cy+v,z]),color);
      disc(.82,SLOT);
      for(let i=0;i<12;i++){const a=i*Math.PI/6,c=Math.cos(a),n=Math.sin(a),w=r*.045;add(f,[[cx-w*n,cy+w*c,z],[cx+r*.84*c-w*n,cy+r*.84*n+w*c,z],[cx+r*.84*c+w*n,cy+r*.84*n-w*c,z],[cx+w*n,cy-w*c,z]],WOOD,false)}
      disc(.24,WOOD);
    }else if(f.track==='cap'&&(id==='t18'||id==='su18')){
      t18Gear(f,add);
    }else if(f.track==='cap'&&isFT(id)){
      ftRunningGear(f,add,id.startsWith('m17'));
    }else if(f.track==='cap'&&(GEAR[id]||id==='f21'||id==='f30')){
      planGear(f,add,id);
    }else if(f.track==='cap'){
      const xs=f.pts.map(p=>p[0]),ys=f.pts.map(p=>p[1]),z=f.pts[0][2];
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const cx=(x0+x1)/2,cy=(y0+y1)/2,hx=(x1-x0)/2,hy=(y1-y0)/2,m=Math.min(30,hy*.28);
      const inner=f.pts.map(p=>[cx+(p[0]-cx)*(hx-m)/hx,cy+(p[1]-cy)*(hy-m)/hy,z]);
      add(f,inner,framed?PLATE:SLOT);
      const wheel=(x,y,r)=>{
        add(f,ngon(r,14).map(([u,v])=>[x+u,y+v,z]),framed?METAL:PAD);
        add(f,ngon(r*.32,10).map(([u,v])=>[x+u,y+v,z]),SLOT);
      };
      if(framed){
        inner.forEach((p,i)=>{
          const q=inner[(i+1)%inner.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.floor(l/62);
          for(let k=0;k<n;k++){
            const t=(k+.5)/n,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;
            add(f,ngon(5,6).map(([u,v])=>[x+(cx-x)*.045+u,y+(cy-y)*.07+v,z]),RIVET,false);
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
  if(planDetails(id,stamp))return;
  const flanks=(x,y,shape,color)=>{stamp('z+',x,y,shape,color);stamp('z-',x,y,shape,color)};
  const slit=(x,y,w=34)=>flanks(x,y,rectangle(w,11));
  const door=(x,y,w,h)=>{flanks(x,y,rectangle(w,h),PLATE);flanks(x+w*.3,y,ngon(6,8),SLOT);flanks(x,y-h*.28,rectangle(w*.45,9))};
  const hatch=(x,z,w,h)=>{stamp('y+',x,z,rectangle(w,h),PLATE);stamp('y+',x+w*.3,z,rectangle(7,h*.3),SLOT)};
  const eye=(dir,z,y,w=34,h=13)=>stamp(dir,z,y,rectangle(w,h));
  if(['mk1','mk2','mk3','mk4','mark5','mk5s','mkD'].includes(id)){
    const five=id==='mark5'||id==='mk5s',L=id==='mk5s'?330:0;
    // Cabine de conduite : deux volets (de tailles différentes sur le Mark V)
    stamp('x-',-48,95,rectangle(five?62:48,42),PLATE);stamp('x-',58,95,rectangle(48,42),PLATE);
    eye('x-',-48,90,36,9);eye('x-',58,90,28,9);
    slit(290,100);slit(360,100);
    hatch(320,0,80,100);hatch(560,40,100,70);
    if(five){
      slit(790+L,60);slit(850+L,60);
      for(let k=0;k<8;k++)flanks(1127+L,286+k*16,rectangle(128,7),PAD);
      hub(flanks,955,330,30);
    }else hub(flanks,1050,300,24);
    hub(flanks,95,200,26);hub(flanks,1390+L,420,34);hub(flanks,1300+L,370,24);
    slit(560,175);slit(720,175);
    if(five||id==='mk4'||id==='mkD'){door(560,355,120,90);door(730,355,120,90)}
    if(id==='mk5s')door(990,275,130,200);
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
    if(id==='ft31'){stamp('z+',X(466),Y(150),circle(52,18,(u,v)=>[u,v]),SLOT);stamp('z+',X(466),Y(150),circle(30,14,(u,v)=>[u,v]),METAL)}
    if(id==='ft75c')flanks(X(362),Y(0),rectangle(40,11));
    else if(id!=='ftTSF'&&id!=='m17tsf')flanks(X(262),Y(id==='ft75'?55:88),rectangle(40,10));
    else flanks(X(250),Y(90),rectangle(55,12));
    const rear=id==='m17a1'?558:478;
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
    slit(380,10);slit(470,10);slit(560,10);eye('x-',-60,0);eye('x-',60,0);
    hub(flanks,1330,420,32);hub(flanks,180,240,28);door(500,330,130,150);
  }else if(id==='a7L'){
    for(const x of [160,290,1010,1170])flanks(x,310,rectangle(12,110),SLOT);
  }else{
    // Autres véhicules : [longueur en cm, portes [x,y,l,h], fentes [x,y], trappes [x,z]]
    const T={
      sch:[632,[],[[200,195],[330,195],[520,195]],[[330,0]]],
      sc1:[890,[[390,135,80,100]],[[240,185],[320,185],[640,185]],[[500,0]]],
      sc2:[890,[[390,135,80,100]],[[240,185],[320,185],[640,185]],[]],
      scA:[1150,[[930,175,110,85]],[[760,220],[850,220],[1040,220]],[[900,0]]],
      whip:[609,[],[[360,240],[430,240]],[]],
      medB:[690,[[185,215,55,60]],[[140,235],[240,235]],[[190,0],[480,0]]],
      lk2:[510,[[360,150,70,70]],[[280,205],[420,205],[100,135]],[[130,0],[350,0]]],
      kw:[1298,[[300,200,90,100],[1000,200,90,100]],[[520,278],[920,278],[200,220],[1100,220]],[[330,0],[760,0]]],
      fi2:[740,[],[[570,261],[403,261],[337,261]],[[126,0]]]
    }[id];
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
      stamp('x+',30*S,580-190*S,rectangle(58*S,104*S),PLATE);stamp('x+',30*S,580-151*S,rectangle(28*S,36*S),SLOT);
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
    if(id==='fi2')for(const x of [285,364,443,522])flanks(x*S,580-142*S,rectangle(52*S,18*S),PLATE);
    for(const [x,y,w,h] of doors)door(x*S,580-y*S,w*S,h*S);
    for(const [x,y] of slits)slit(x*S,580-y*S);
    for(const [x,z] of hatches)hatch(x*S,z*S,90,100);
    if(id!=='whip')for(const z of [-28,28])stamp('x-',z*S,580-({sch:180,sc1:170,sc2:170,scA:200,whip:130,medB:215,lk2:140,kw:225,fi2:225}[id])*S,rectangle(30,11));
  }
}

export function buildModel(key, male) {
  ARMS=loadout(key,male);
  if (key==='willieT') return decorate([...willie, ...turret], 'willie');
  const raw = key==='willie'?willie:isFT(key)?buildFT(key):EXTRA[key]?buildExtra(key):key.startsWith('a7')?buildA7(key):buildMark(key,male);
  return decorate(raw, key);
}
export { dot, circle, PALETTES, HULL, HULL2, BELT, FRAME, WOOD, GUN, PLATE, RIVET, INK };

// Une arme seule et entière, pour sa fiche (bouche à gauche).
export function weaponFaces(id) {
  part(0, 0, 0);
  fullWeapon(id, [-130, 0, 0], [130, 0, 0]);
  return faces.splice(0);
}

// Une arme telle que montée sur un véhicule précis (monture comprise), un seul exemplaire même si le véhicule en porte
// plusieurs : chaque appel à weapon()/fullWeapon() marque ses faces du même armSeq, on garde celles du premier.
export function mountedWeaponFaces(key, male, id) {
  let seq;
  return buildModel(key, male).filter(f => f.armId === id && (seq ??= f.armSeq, f.armSeq === seq));
}

// Logo : le FT posé sur un tome d'encyclopédie (dos côté +z, tranche des pages à l'avant).
export function logoFaces() {
  const tank = buildModel('ftOc', false), pts = tank.flatMap(f => f.pts);
  const lo = [0, 1, 2].map(i => Math.min(...pts.map(p => p[i]))), hi = [0, 1, 2].map(i => Math.max(...pts.map(p => p[i])));
  const COVER = [150, 52, 46], PAGES = [236, 228, 204], LINE = [176, 160, 128], GOLD = [222, 180, 84];
  const LABEL = [48, 62, 84], RIBBON = [52, 92, 150];
  const x0 = lo[0] - 50, x1 = hi[0] - 60, z0 = lo[2] - 70, z1 = hi[2] + 70, top = lo[1], bottom = top - 290;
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
  return [...tank, ...faces.splice(0).map(f => ({ ...f, edge: f.edge.map(() => false) }))];
}
