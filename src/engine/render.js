// Projection 3D vers SVG, sans DOM : utilisé par la page et par tools/vignettes.js.
import { buildModel, dot, PALETTES, HULL, HULL2, BELT, FRAME, WOOD, GUN, PLATE, RIVET, INK } from './models.js';
import { nation } from '../data/tanks.js';

// Arbre BSP : garantit l'ordre d'affichage correct des faces sous tous les angles
function split(f,pl){
  const ds=f.pts.map(p=>dot(pl.n,p)-pl.d),E=.01;
  if(ds.every(d=>Math.abs(d)<=E))return{on:f};
  if(ds.every(d=>d>=-E))return{front:f};
  if(ds.every(d=>d<=E))return{back:f};
  const F={pts:[],edge:[]},B={pts:[],edge:[]};
  const put=(g,p,e)=>{g.pts.push(p);g.edge.push(e)};
  f.pts.forEach((p,i)=>{
    const j=(i+1)%f.pts.length,a=ds[i],b=ds[j],e=f.edge[i];
    if(a>E){put(F,p,e)}else if(a<-E){put(B,p,e)}
    else{put(F,p,b>E?e:false);put(B,p,b<-E?e:false)}
    if((a>E&&b<-E)||(a<-E&&b>E)){
      const t=a/(a-b),q=p.map((v,k)=>v+(f.pts[j][k]-v)*t);
      put(F,q,a>E?false:e);put(B,q,a>E?e:false);
    }
  });
  return{front:{...f,...F},back:{...f,...B}};
}
// Plan de coupe : parmi quelques faces, celle qui en tranche le moins (et équilibre les deux côtés).
// Moins de morceaux = moins de chemins SVG à redessiner à chaque image.
function pivot(list,tries){
  let best=list[list.length>>1],score=Infinity;
  const step=Math.max(1,list.length/tries|0);
  for(let i=step>>1;i<list.length;i+=step){
    const {n,d}=list[i];
    let cuts=0,balance=0;
    for(const f of list){
      let front=false,back=false;
      for(const p of f.pts){const x=n[0]*p[0]+n[1]*p[1]+n[2]*p[2]-d;if(x>.01)front=true;else if(x<-.01)back=true}
      if(front&&back)cuts++;else if(front)balance++;else if(back)balance--;
      if(cuts*8>=score)break;
    }
    const s=cuts*8+Math.abs(balance);
    if(s<score){score=s;best=list[i]}
  }
  return best;
}
export function build(list,tries=8){
  if(!list.length)return null;
  const pl=pivot(list,tries),on=[],fr=[],bk=[];
  for(const f of list){
    // les faces du même plan (une face et ses détails peints) restent dans l'ordre de la liste
    if(f===pl){on.push(f);continue}
    const r=split(f,pl);
    if(r.on)on.push(r.on);if(r.front)fr.push(r.front);if(r.back)bk.push(r.back);
  }
  return{n:pl.n,d:pl.d,on,front:build(fr,tries),back:build(bk,tries)};
}
// Enveloppe convexe 2D (chaîne monotone)
function hull(pts){
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const out=[];
  for(const pass of [pts,[...pts].reverse()]){
    const from=out.length;
    for(const p of pass){
      while(out.length>=from+2){
        const a=out[out.length-2],b=out[out.length-1];
        if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;
        out.pop();
      }
      out.push(p);
    }
    out.pop();
  }
  return out;
}
// ghost : coque vue à travers (translucide, sans gros contour) pour montrer ce qu'elle contient
export function view(yawD,pitchD,k,ox,oy,root,id,ghost,thin=1){
  const a=yawD*Math.PI/180,p=pitchD*Math.PI/180;
  const ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p);
  const R=[ca,0,sa],U=[sa*sp,cp,-ca*sp],V=[-sa*cp,sp,ca*cp];
  const xy=q=>(ox+dot(R,q)*k).toFixed(1)+' '+(oy-dot(U,q)*k).toFixed(1);
  const L=[-.35,.6,.72];
  const pal=PALETTES[nation(id)];
  const colors=new Map([[HULL,pal[0]],[HULL2,pal[1]],[BELT,pal[2]],[FRAME,pal[3]],[WOOD,pal[4]],[GUN,pal[5]],[PLATE,pal[0]],[RIVET,pal[1].map(v=>v*.55)]]);
  let out='',group='',fill='',lines='';
  const pieces=new Map();
  const rgb=(c,l)=>'rgb('+c.map(v=>Math.min(255,v*l|0))+')';
  const flush=()=>{
    if(!group)return;
    out+='<path d="'+fill+'" fill="'+group+'"/>';
    if(lines)out+='<path d="'+lines+'" fill="none" stroke="'+rgb(INK,1)+'" stroke-width=".7" stroke-linecap="round"/>';
    group=fill=lines='';
  };
  (function walk(t){
    if(!t)return;
    const toward=dot(t.n,V)>0;
    walk(toward?t.back:t.front);
    for(const f of t.on){
      if(dot(f.n,V)<=1e-4)continue;
      // Ombrage en aplats : trois tons seulement
      const lit=dot([dot(f.n,R),dot(f.n,U),dot(f.n,V)],L);
      const c=rgb(colors.get(f.color)||f.color,lit>.720001?1.25:lit>.35?1.08:.84);
      const pts=f.pts.map(xy),d='M'+pts.join('L')+'Z';
      let edges='';
      pts.forEach((q,i)=>{if(f.edge[i])edges+='M'+q+'L'+pts[(i+1)%pts.length]});
      if(f.decal){
        if(c!==group){flush();group=c}
        fill+=d;lines+=edges;
        continue;
      }
      flush();
      let shape=pieces.get(f.piece??f);
      if(!shape){pieces.set(f.piece??f,shape=[]);shape.ink=f.ink??1;shape.col=f.tint?rgb(colors.get(f.color)||f.color,f.tint):rgb(INK,1)}   // tint : trait de la couleur de la face, assombrie, au lieu de l'encre noire
      for(const q of f.pts)shape.push([ox+dot(R,q)*k,oy-dot(U,q)*k]);
      out+='<path d="'+d+'" fill="'+c+'" stroke="'+c+'" stroke-width=".5"/>';
      if(edges)out+='<path d="'+edges+'" fill="none" stroke="'+(f.tint?rgb(colors.get(f.color)||f.color,f.tint):rgb(INK,1))+'" stroke-width="'+Math.max(.9,Math.min(2.2,k*3.2))*thin*(f.ink??1)+'" stroke-linecap="round"/>';
    }
    walk(toward?t.front:t.back);
  })(root);
  flush();
  if(ghost)return'<g opacity=".22">'+out+'</g>';
  // Gros contour extérieur, dessiné sous le modèle : l'enveloppe de chaque pièce (convexe) suffit,
  // bien moins coûteux à tracer que le bord de toutes ses faces.
  const outlines=new Map();   // un tracé par épaisseur de contour (ink), voir logoFaces
  for(const shape of pieces.values())outlines.set(shape.ink+'|'+shape.col,{ink:shape.ink,col:shape.col,d:(outlines.get(shape.ink+'|'+shape.col)?.d||'')+'M'+hull(shape).map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z'});
  const w=Math.max(2.5,Math.min(9,k*13))*thin;
  let under='';
  for(const {ink,col,d} of outlines.values())under+='<path d="'+d+'" fill="'+col+'" stroke="'+col+'" stroke-width="'+w*ink+'" stroke-linejoin="round"/>';
  return under+out;
}
// Vignette 3/4, cadrée sur la projection du modèle
export function thumbnail(v,yaw=35,pitch=20,width=300,height=200){
  const faces=v.faces||buildModel(v.m,v.male),a=yaw*Math.PI/180,p=pitch*Math.PI/180;
  const R=[Math.cos(a),0,Math.sin(a)],U=[Math.sin(a)*Math.sin(p),Math.cos(p),-Math.cos(a)*Math.sin(p)];
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const f of faces)for(const q of f.pts){
    const x=dot(R,q),y=-dot(U,q);
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  const k=Math.min((width-10)/(x1-x0),(height-10)/(y1-y0));
  return view(yaw,pitch,k,width/2-(x0+x1)/2*k,height/2-(y0+y1)/2*k,build(faces),v.m,false,v.thin??1);
}
