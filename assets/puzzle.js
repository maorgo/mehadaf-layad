{
const IMG=new URL('img/drawing.webp',document.currentScript.src).href;let W=1200,H=900;const NS='http://www.w3.org/2000/svg',$=i=>document.getElementById(i);
// one edge from A to B with a knob; s = which way it points, 0 = straight
const edge=(ax,ay,bx,by,s,k)=>{if(!s)return`L${bx} ${by}`;const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy),nx=-dy/l*k*s,ny=dx/l*k*s,p=(t,h)=>`${(ax+dx*t+nx*h).toFixed(1)} ${(ay+dy*t+ny*h).toFixed(1)}`,q=k/l*.13,c=k/l;
 return`L${p(.5-q,0)}C${p(.5-q*.45,0)} ${p(.5-q*.6,.07)} ${p(.5-q*.85,.11)}C${p(.5-c*.24,.3)} ${p(.5+c*.24,.3)} ${p(.5+q*.85,.11)}C${p(.5+q*.6,.07)} ${p(.5+q*.45,0)} ${p(.5+q,0)}L${bx} ${by}`};
const cutter=(C,R)=>{const w=W/C,h=H/R,k=Math.min(w,h),V=(c,r)=>c<=0||c>=C?0:(c*7+r*5)%3?1:-1,Z=(c,r)=>r<=0||r>=R?0:(c*5+r*3)%2?1:-1,out=[];
 for(let r=0;r<R;r++)for(let c=0;c<C;c++){const x=c*w,y=r*h,X=x+w,Y=y+h;out.push({c,r,cx:x+w/2,cy:y+h/2,d:`M${x} ${y}`+edge(x,y,X,y,Z(c,r),k)+edge(X,y,X,Y,V(c+1,r),k)+edge(X,Y,x,Y,-Z(c,r+1),k)+edge(x,Y,x,y,-V(c,r),k)+'z'})}
 return out};
let src=IMG,uid=0,url;
const pic=id=>`<image href="${src}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;
// a loose piece shows its thickness; a placed one is flush with its neighbours
const face=(p,id,th=26)=>`<clipPath id="${id}"><path d="${p.d}"/></clipPath><g class="thick"><path d="${p.d}" transform="translate(8 ${th+10})" fill="#1c2a4a" opacity=".22"/>${[1,.75,.5,.25].map(t=>`<path d="${p.d}" transform="translate(0 ${th*t})" fill="${t===1?'#bcc5d2':'#dfe4ec'}"/>`).join('')}</g><path d="${p.d}" fill="#fff"/>${pic(id)}<path class="edge" d="${p.d}" fill="none" stroke="#1c2a4a" stroke-opacity=".5" stroke-width="2.5" stroke-linejoin="round"/>`;
// pieces to take out for each count: ones with something recognisable on them
const OUT={6:[0,5],12:[0,2,9,11],24:[1,8,10,15,18,22]};
const say=t=>$('pmsg').textContent=t;
const build=()=>{let[C,R]=document.querySelector('[name=n]:checked').value.split(',').map(Number);if(H>W)[C,R]=[R,C];const P=cutter(C,R),b=$('board'),h=H/R,n=OUT[P.length].length,full=H+90+h*1.2;
 b.setAttribute('viewBox',`-20 -20 ${W+40} ${full+20}`);
 const loose=new Set(OUT[P.length]);
 uid++;let j=0,left=n;
 // the board: one thick slab, a sunken floor with a faint picture, and the shadow of the pieces around each gap
 b.innerHTML=`<clipPath id="f${uid}"><rect width="${W}" height="${H}" rx="22"/></clipPath><rect x="-6" y="12" width="${W+12}" height="${H+24}" rx="28" fill="#1c2a4a" opacity=".18"/><rect x="-6" y="-6" width="${W+12}" height="${H+32}" rx="28" fill="#bcc5d2"/><rect x="-6" y="-6" width="${W+12}" height="${H+12}" rx="28" fill="#fff"/><g clip-path="url(#f${uid})"><rect width="${W}" height="${H}" fill="#eef1f6"/><g opacity=".2">${pic('f'+uid)}</g>${P.map((p,i)=>loose.has(i)?`<path d="${p.d}" fill="none" stroke="#1c2a4a" stroke-opacity=".45" stroke-width="3" stroke-dasharray="12 9"/>`:'').join('')}${P.map((p,i)=>loose.has(i)?'':`<path d="${p.d}" transform="translate(5 12)" fill="#1c2a4a" opacity=".3"/>`).join('')}</g>`;
 const mk=(p,i)=>{const g=document.createElementNS(NS,'g');g.innerHTML=face(p,`c${uid}_${i}`);b.append(g);return g};
 P.forEach((p,i)=>loose.has(i)||mk(p,i).classList.add('pc','fix'));
 P.forEach((p,i)=>{if(!loose.has(i))return;const g=mk(p,i),step=W/n,s={x:step*(j+.5)-p.cx,y:H+70+h*.58-p.cy,a:(j%2?-1:1)*(5+j*2%7),k:Math.min(.78,step*C/W*.78)};j++;let grab,done=false,moved;
  const put=()=>g.setAttribute('transform',`translate(${s.x} ${s.y}) rotate(${s.a} ${p.cx} ${p.cy}) translate(${p.cx} ${p.cy}) scale(${s.k}) translate(${-p.cx} ${-p.cy})`);put();
  g.classList.add('pc');g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',`חלק ${j} מתוך ${n}, לחיצה מניחה אותו במקום`);
  const home=()=>{if(done)return;done=true;s.x=s.y=s.a=0;s.k=1;put();g.classList.add('fix');g.removeAttribute('tabindex');g.removeAttribute('role');left--;say(left?left===1?'נשאר חלק אחד.':`נשארו ${left} חלקים.`:'כל הכבוד! הציור שלם.')};
  const at=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(b.getScreenCTM().inverse());
  g.addEventListener('pointerdown',e=>{if(done)return;const q=at(e);grab={x:q.x-s.x,y:q.y-s.y,X:e.clientX,Y:e.clientY};moved=false;g.setPointerCapture(e.pointerId);b.append(g)});
  g.addEventListener('pointermove',e=>{if(!grab||done)return;if(Math.hypot(e.clientX-grab.X,e.clientY-grab.Y)>6)moved=true;if(!moved)return;const q=at(e);s.x=q.x-grab.x;s.y=q.y-grab.y;s.a*=.8;s.k+=(1-s.k)*.3;put()});
  g.addEventListener('pointerup',()=>{if(!grab||done)return;grab=null;if(!moved||Math.hypot(s.x,s.y)<h*.32)home()});
  g.addEventListener('pointercancel',()=>grab=null);
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();home()}})});
};
document.querySelectorAll('[name=n]').forEach(r=>r.addEventListener('change',()=>{build();say(`${r.value.split(',').reduce((a,b)=>a*b)} חלקים. גוררים או לוחצים כדי להניח.`)}));
$('file').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),i=new Image;
 i.onload=()=>{if(url)URL.revokeObjectURL(url);url=src=u;[W,H]=i.naturalHeight>i.naturalWidth?[900,1200]:[1200,900];build();say('הנה הציור שלכם. התמונה נשארה במכשיר ולא נשלחה לשום מקום.')};
 i.onerror=()=>{URL.revokeObjectURL(u);say('לא הצלחנו לפתוח את הקובץ הזה. נסו תמונה בפורמט JPG או PNG.')};i.src=u});
build();
// step pictures
if($('cut')){W=1200;H=900;const Q=cutter(4,3);
$('cut').innerHTML=`<rect width="${W}" height="${H}" rx="30" fill="#fff"/><image href="${IMG}" width="${W}" height="${H}"/>`+Q.map(p=>`<path d="${p.d}" fill="none" stroke="#fff" stroke-width="13"/><path d="${p.d}" fill="none" stroke="#1c2a4a" stroke-width="5" stroke-dasharray="20 13"/>`).join('');}
}
