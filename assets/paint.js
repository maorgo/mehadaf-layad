{
const IMG=new URL('img/',document.currentScript.src).href,W=1200,H=960,$=i=>document.getElementById(i),mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const [RED,ORG,YEL,GRN,BLU,BLK,PNK,BRN]=['#d92632', '#ff8a1c', '#ffd72b', '#4fb03a', '#3b8fe0', '#2f3038', '#ef5fa8', '#8a5230'];
// colour for each part of each model; a trailing 1 means light pressure
const PLAN={house:{1:[GRN],2:[YEL],3:[RED],4:[ORG],5:[BRN],6:[BLU,1],7:[RED],8:[ORG],9:[YEL],10:[GRN],11:[YEL],12:[ORG,1],13:[PNK],14:[ORG],15:[BLU],16:[BLU],17:[BLK],18:[ORG],19:[BRN],20:[GRN],21:[BRN,1],22:[PNK],23:[BLU],24:[RED]},dog:{1:[BRN],2:[ORG,1],3:[BRN],4:[BLK],5:[RED],6:[YEL]},car:{1:[GRN],2:[GRN,1],3:[BLU,1],4:[BLK],5:[YEL,1],6:[YEL],7:[RED],8:[BRN],9:[ORG]}};
const START={house:[3,11],dog:[5],car:[8]};
const load=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
// waxy grain: mostly solid, with gaps where the crayon skips
const grain=document.createElement('canvas');grain.width=grain.height=256;{const g=grain.getContext('2d'),d=g.createImageData(256,256);let n=[];for(let i=0;i<4096;i++)n.push(Math.random());for(let y=0;y<256;y++)for(let x=0;x<256;x++){const a=n[(y>>2)*64+(x>>2)],b=Math.random();d.data[(y*256+x)*4+3]=a*.6+b*.4>.27?240:135}g.putImageData(d,0,0)}
const tint={},wax=c=>tint[c]||(tint[c]=(()=>{const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');g.drawImage(grain,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,256,256);return k})());
const tmp=mk(),T=tmp.getContext('2d');
class Model{
 constructor(img,ids){this.img=img;const c=mk(),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(ids,0,0);const d=g.getImageData(0,0,W,H).data;this.ids=new Uint8Array(W*H);for(let i=0;i<W*H;i++)this.ids[i]=Math.round(d[i*4]/8);this.paint=mk();this.p=this.paint.getContext('2d');this.masks={};this.undo=[]}
 at(x,y){x|=0;y|=0;for(const[a,b]of[[0,0],[5,0],[-5,0],[0,5],[0,-5]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H&&this.ids[Y*W+X])return this.ids[Y*W+X]}return 0}
 mask(id){if(this.masks[id])return this.masks[id];const c=mk(),g=c.getContext('2d'),d=g.createImageData(W,H);let a=W,b=H,e=0,f=0;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x,I=this.ids;if(I[k]===id||I[k-1]===id||I[k+1]===id||I[k-W]===id||I[k+W]===id){d.data[k*4+3]=255;if(x<a)a=x;if(x>e)e=x;if(y<b)b=y;if(y>f)f=y}}g.putImageData(d,0,0);return this.masks[id]={c,b:[a,b,e,f]}}
 line(id,c,w,pts,light){const m=this.mask(id),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.max(0,Math.min(...xs)-w|0),y=Math.max(0,Math.min(...ys)-w|0),X=Math.min(W,Math.max(...xs)+w+1|0),Y=Math.min(H,Math.max(...ys)+w+1|0);if(X<=x||Y<=y)return;
  T.save();T.beginPath();T.rect(x,y,X-x,Y-y);T.clip();T.clearRect(x,y,X-x,Y-y);const e=c==='erase';if(e)T.strokeStyle='#000';else{const p=T.createPattern(wax(c),'repeat');p.setTransform(new DOMMatrix([1,0,0,1,this.ox||0,this.oy||0]));T.strokeStyle=p}
  T.lineWidth=w;T.lineCap=T.lineJoin='round';T.beginPath();pts.forEach((p,i)=>i?T.lineTo(...p):T.moveTo(...p));if(pts.length===1)T.lineTo(pts[0][0]+.1,pts[0][1]);T.stroke();T.globalCompositeOperation='destination-in';T.drawImage(m.c,0,0);T.restore();
  this.p.globalCompositeOperation=e?'destination-out':'source-over';this.p.globalAlpha=light?.42:1;this.p.drawImage(tmp,x,y,X-x,Y-y,x,y,X-x,Y-y);this.p.globalAlpha=1}
 fill(id,c,light){const[a,b,e,f]=this.mask(id).b,big=Math.max(e-a,f-b),w=big>200?20:big>60?11:7;this.ox=id*37;this.oy=id*53;const pts=[];let k=0;for(let s=a-(f-b);s<e+w;s+=w*.72){const j=(Math.random()-.5)*4,A=[s+j,f+w],B=[s+(f-b)+j,b-w];pts.push(...(k++%2?[B,A]:[A,B]))}this.line(id,c,w,pts,light)}
 plan(n,only){for(const[i,[c,l]]of Object.entries(PLAN[n]))if(!only||only.includes(+i)){if(this.ids.includes(+i))this.fill(+i,c,l)}}
 save(){const c=mk();c.getContext('2d').drawImage(this.paint,0,0);this.undo.push(c);if(this.undo.length>10)this.undo.shift()}
 set(c){this.p.globalCompositeOperation='copy';if(c)this.p.drawImage(c,0,0);else this.p.clearRect(0,0,W,H);this.p.globalCompositeOperation='source-over'}
 draw(cv){const g=cv.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.drawImage(this.img,0,0);g.globalCompositeOperation='multiply';g.drawImage(this.paint,0,0)}
}
const cv=$('cv'),all={};let cur,name='house',busy;const say=t=>$('cmsg').textContent=t,show=()=>{cur.draw(cv);$('undo').disabled=!cur.undo.length};
const get=n=>all[n]||(all[n]=Promise.all([load(`${IMG}m_${n}.webp`),load(`${IMG}i_${n}.png`)]).then(([a,b])=>{const m=new Model(a,b);m.plan(n,START[n]);return m}));
const open=async n=>{name=n;say('רגע, הדגם בדרך.');try{const m=await get(n);if(name!==n)return;cur=m;show();say('משרבטים על הדגם עם האצבע או העכבר. הצבע נשאר בתוך החלק שהתחלתם ממנו.')}catch{delete all[n];say('הדגם לא נטען. נסו לבחור אותו שוב.')}};
document.querySelectorAll('[name=m]').forEach(r=>r.addEventListener('change',()=>open(r.value)));
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
// a finger on the model paints; a finger beside it still scrolls the page
cv.addEventListener('touchstart',e=>{const t=e.touches[0];if(e.touches.length===1&&cur&&cur.at(...pos(t)))e.preventDefault()},{passive:false});
let st,raf;const later=()=>raf||(raf=requestAnimationFrame(()=>{raf=0;cur.draw(cv)}));
cv.addEventListener('pointerdown',e=>{if(!cur||e.button)return;const p=pos(e),id=cur.at(...p);if(!id)return;cur.save();cur.ox=Math.random()*256;cur.oy=Math.random()*256;st={id,p,c:document.querySelector('[name=c]:checked').value};cv.setPointerCapture(e.pointerId);cur.line(id,st.c,26,[p]);later()});
cv.addEventListener('pointermove',e=>{if(!st)return;const p=pos(e);cur.line(st.id,st.c,26,[st.p,p]);st.p=p;later()});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{if(st){st=null;show()}});
$('undo').addEventListener('click',()=>{const c=cur?.undo.pop();if(c){cur.set(c);show();say('חזרנו צעד אחד אחורה.')}});
$('clear').addEventListener('click',()=>{if(!cur)return;cur.save();cur.set();show();say('הדגם שוב לבן.')});
$('auto').addEventListener('click',()=>{if(!cur)return;cur.save();cur.set();cur.plan(name);show();say('צבענו. אפשר להמשיך ולצבוע מעל.')});
open('house').then(async()=>{if(!$('done'))return;const[a,b]=await Promise.all([load(IMG+'m_house.webp'),load(IMG+'i_house.png')]),m=new Model(a,b);m.plan('house');m.draw($('done'))});
}
