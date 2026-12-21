// Courbe du nombre de véhicules par année (lissée), de lo à hi, avec un repère à l'année « at » (nulle : pas de repère).
const NS='http://www.w3.org/2000/svg',W=600,H=84,PX=22,TOP=18,BASE=H-18;
const el=(name,attrs,text)=>{const e=document.createElementNS(NS,name);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!==undefined)e.textContent=text;return e};
export function timeline(svg,counts,lo,hi,at,label=''){
  const n=hi-lo+1,K=[1,2,3,2,1],sm=Array.from({length:n},(_,i)=>{
    let s=0,w=0;K.forEach((k,d)=>{const j=i+d-2;if(j>=0&&j<n){s+=k*(counts[j]||0);w+=k}});return s/w});
  const max=Math.max(...sm,1e-9),x=y=>PX+(y-lo)/Math.max(hi-lo,1)*(W-2*PX),yy=v=>BASE-v/max*(BASE-TOP);
  const pts=sm.map((v,i)=>[x(lo+i),yy(v)]),line=pts.map(([a,b],i)=>(i?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)).join('');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.replaceChildren(
    el('path',{class:'area',d:`${line}L${x(hi)} ${BASE}L${x(lo)} ${BASE}Z`}),el('path',{class:'curve',d:line}),
    el('line',{class:'axis',x1:PX,x2:W-PX,y1:BASE,y2:BASE}),
    el('text',{x:PX,y:H-4},lo),el('text',{x:W-PX,y:H-4,'text-anchor':'end'},hi));
  if(at==null||at<lo||at>hi)return;
  const f=at-lo,i=Math.min(Math.floor(f),n-2),v=n<2?sm[0]:sm[i]+(sm[i+1]-sm[i])*(f-i),px=x(at),anchor=px>W*.7?'end':'start';
  svg.append(el('line',{class:'mark',x1:px,x2:px,y1:TOP-6,y2:BASE}),el('circle',{class:'dot',cx:px,cy:yy(v),r:4}),
    el('text',{class:'mark',x:px+(anchor==='end'?-7:7),y:TOP-4,'text-anchor':anchor},label||Math.round(at)));
}
