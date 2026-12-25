{
const all=s=>document.querySelectorAll(s),num=(window.TZIURZEL?.whatsapp||'').replace(/\D/g,''),url=document.querySelector('link[rel=canonical]').href;
if(num){all('[data-soon]').forEach(e=>e.hidden=true);all('[data-open]').forEach(e=>e.hidden=false)}
all('[data-share]').forEach(a=>a.href='https://wa.me/?text='+encodeURIComponent(document.querySelector('meta[name=description]').content+'\n'+url));
all('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const o=document.querySelector('[data-copied]');try{await navigator.clipboard.writeText(url);o.textContent='הקישור הועתק.'}catch{o.textContent=url}}));
all('form[data-open]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();
 const what=f.querySelector('[name=want]:checked')?.value||f.dataset.product,n=document.querySelector('[name=n]:checked');
 const pieces=n&&what.includes('פאזל')?` (${n.value.split(',').reduce((a,b)=>a*b)} חלקים)`:'';
 window.open(`https://wa.me/${num}?text=`+encodeURIComponent(`היי ציורזל, אשמח להזמין ${what}${pieces}. מצורף צילום של הציור.`),'_blank','noopener')}));
// combined page: switch between the two demos
const tabs=[...all('[role=tab]')],show=t=>tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on});
tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(t));t.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const o=tabs[1-i];show(o);o.focus()}})});
all('[data-show]').forEach(a=>a.addEventListener('click',()=>show(document.getElementById('tab-'+a.dataset.show))));
}
