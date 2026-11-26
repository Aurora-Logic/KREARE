(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fine=matchMedia('(pointer:fine)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- fingerprint hero ---------- */
const cv=$('#fp'), cx=cv.getContext('2d');
let W,H,ridges=[],mx=-9999,my=-9999,tx=-9999,ty=-9999,t0=performance.now();
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
function build(){
  const D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;cx.setTransform(D,0,0,D,0,0);
  ridges=[];const R=rnd(7),cxp=W/2,cyp=H*.47,max=Math.hypot(W,H)*.62,gap=W<700?9:12;
  for(let r=gap*1.4,i=0;r<max;r+=gap,i++){
    const pts=[],n=Math.max(60,Math.floor(r*.9)),ph=R()*6.28,wob=2+R()*3,br=[];
    for(let k=0,nb=1+Math.floor(R()*3);k<nb;k++){const a=R()*6.28;br.push([a,a+.04+R()*.12])}
    for(let j=0;j<=n;j++){const a=j/n*6.283;const skip=br.some(b=>a>b[0]&&a<b[1]);
      const rr=r*(1+.05*Math.sin(a*3+ph)+.03*Math.sin(a*5+i*.3))+wob*Math.sin(a*7+i);
      pts.push({x:cxp+Math.sin(i*.09)*r*.06+Math.cos(a)*rr*.82,y:cyp-r*.08+Math.sin(a)*rr*1.06,skip})}
    ridges.push({pts,i});
  }
}
let heroOn=true,running=false;
function draw(now){
  const t=(now-t0)/1000;mx+=(tx-mx)*.12;my+=(ty-my)*.12;
  cx.clearRect(0,0,W,H);
  const R0=Math.hypot(W,H)*.62*Math.min(1,t/2.4),rad=Math.min(W,H)*.22;
  for(const rg of ridges){
    cx.beginPath();let pen=false,lit=0;
    for(const p of rg.pts){
      const dx0=p.x-W/2,dy0=p.y-H*.47;if(Math.hypot(dx0,dy0)>R0){pen=false;continue}
      let x=p.x,y=p.y;const b=Math.sin(t*1.2-rg.i*.18)*1.6;x+=dx0*b*.002;y+=dy0*b*.002;
      const dx=x-mx,dy=y-my,d=Math.hypot(dx,dy);
      if(d<rad&&d>0){const f=1-d/rad,e=f*f*(3-2*f);x+=dx/d*e*26-dy/d*e*10;y+=dy/d*e*26+dx/d*e*10;lit=Math.max(lit,e)}
      if(p.skip){pen=false;continue}
      if(!pen){cx.moveTo(x,y);pen=true}else cx.lineTo(x,y);
    }
    cx.strokeStyle=`rgba(255,255,255,${Math.min(.85,.12+.05*Math.sin(t*.8+rg.i*.25)+lit*.6)})`;
    cx.lineWidth=lit>.05?1.4:1;cx.stroke();
  }
  if(heroOn&&(!reduce||t<3))requestAnimationFrame(draw);else running=false;
}
const startFP=()=>{if(!running){running=true;requestAnimationFrame(draw)}};
build();
new IntersectionObserver(e=>{heroOn=e[0].isIntersecting;if(heroOn)startFP()}).observe(cv);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{build();startFP();buildMeet()},150)});
const hero=$('#top');
const hp=e=>{const r=cv.getBoundingClientRect(),p=e.touches?e.touches[0]:e;tx=p.clientX-r.left;ty=p.clientY-r.top};
hero.addEventListener('pointermove',hp);hero.addEventListener('touchmove',hp,{passive:true});
hero.addEventListener('pointerleave',()=>{tx=ty=-9999});
if(!fine){(function wander(){const t=performance.now()/1000;if(!hero.dataset.touched){tx=W/2+Math.cos(t*.6)*W*.28;ty=H*.47+Math.sin(t*.9)*H*.2}requestAnimationFrame(wander)})();
  hero.addEventListener('touchstart',()=>{hero.dataset.touched=1},{passive:true})}

/* ---------- two lines meet ---------- */
function buildMeet(){$$('.meet').forEach(m=>{
  const w=m.clientWidth,h=m.clientHeight;if(!w||!h)return;
  const a=m.dataset.a.split(',').map(Number),b=m.dataset.b.split(',').map(Number);
  const A=[a[0]*w,a[1]*h,a[2]*w,a[3]*h],B=[b[0]*w,b[1]*h,b[2]*w,b[3]*h];
  const d=(A[0]-A[2])*(B[1]-B[3])-(A[1]-A[3])*(B[0]-B[2]);
  const t=((A[0]-B[0])*(B[1]-B[3])-(A[1]-B[1])*(B[0]-B[2]))/d;
  const ix=A[0]+t*(A[2]-A[0]),iy=A[1]+t*(A[3]-A[1]);
  m.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><line x1="${A[0]}" y1="${A[1]}" x2="${A[2]}" y2="${A[3]}"/><line x1="${B[0]}" y1="${B[1]}" x2="${B[2]}" y2="${B[3]}"/><circle cx="${ix}" cy="${iy}" r="5"/></svg>`;
})}
buildMeet();

/* ---------- loader ---------- */
{const L=$('#loader'),n=$('#lnum'),bar=$('#lbar');let v=0,done=false,loaded=false,c=0;const s=performance.now();
 const imgs=$$('img:not([loading=lazy])');const mark=()=>{if(++c>=imgs.length)loaded=true};imgs.forEach(i=>i.complete?mark():(i.addEventListener('load',mark),i.addEventListener('error',mark)));
 setTimeout(()=>loaded=true,3500);
 const lm=$('#lmsg');const msgs=JSON.parse(lm.dataset.msgs||'[]');if(!msgs.length)msgs.push('');
 (function f(now){const el=now-s;lm.textContent=msgs[Math.min(msgs.length-1,Math.floor(v/100*(msgs.length-1)+.0001))];const target=loaded?Math.min(100,el/22):Math.min(90,el/22);v+=(target-v)*.08;if(el>2200&&loaded&&v>99.2)v=100;
   n.textContent=Math.round(v);bar.style.transform=`scaleX(${v/100})`;
   if(v>=100&&!done){done=true;setTimeout(()=>{L.classList.add('out');document.body.classList.remove('lock');document.body.classList.add('ready');t0=performance.now();setTimeout(()=>$('#scrawl').classList.add('in'),3200);startFP();setTimeout(()=>L.remove(),1200)},150)}
   else if(!done)requestAnimationFrame(f)})(s);
}

/* ---------- cursor ---------- */
const ring=$('#ring'),ringT=$('#ringT');
if(fine){
  const c=$('#cur');let x=0,y=0,rx=0,ry=0;
  let tc=0;addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;c.style.transform=`translate(${x-3}px,${y-3}px)`;if(++tc%4===0){const el=document.elementFromPoint(x,y);const w=el&&el.closest('.on-white,.pad,.lb img');document.body.classList.toggle('cw',!!(w&&!w.closest('.done')))}});
  (function loop(){rx+=(x-rx)*.18;ry+=(y-ry)*.18;const s=ring.offsetWidth/2;ring.style.transform=`translate(${rx-s}px,${ry-s}px)`;requestAnimationFrame(loop)})();
  $$('a,button').forEach(el=>{el.addEventListener('mouseenter',()=>ring.classList.add('link'));el.addEventListener('mouseleave',()=>ring.classList.remove('link'))});
}
const big=(els,txt)=>{if(!fine)return;els.forEach(el=>{el.addEventListener('mouseenter',()=>{ringT.textContent=txt;ring.classList.add('big')});el.addEventListener('mouseleave',()=>ring.classList.remove('big'))})};
big([$('#top')],'TOUCH');big([$('#sig')],'SIGN');

/* ---------- nav / menu / clock ---------- */
const nav=$('#nav'),menu=$('#menu'),bg=$('#burger');
const setMenu=o=>{menu.classList.toggle('open',o);bg.classList.toggle('x',o);bg.setAttribute('aria-expanded',o);document.body.classList.toggle('lock',o)};
bg.onclick=()=>setMenu(!menu.classList.contains('open'));
$$('#menu a').forEach(a=>a.onclick=()=>setMenu(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);bg.focus()}});
const clock=()=>{try{$('#time').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})}catch(e){}};
clock();setInterval(clock,20000);
const links=$$('#navl a');
const navIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
// Only in-page anchors are watched; Careers is a separate page.
links.forEach(a=>{const h=a.getAttribute('href');if(!h.startsWith('#'))return;const s=$(h);s&&navIO.observe(s)});

/* ---------- split headings ---------- */
$$('.split').forEach(el=>{
  const walk=n=>[...n.childNodes].forEach(ch=>{
    if(ch.nodeType===3){const f=document.createDocumentFragment();ch.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(' ');return}const o=document.createElement('span');o.className='w';const i=document.createElement('span');i.textContent=w;o.append(i);f.append(o)});ch.replaceWith(f)}
    else if(ch.nodeType===1&&!ch.classList.contains('w')){const o=document.createElement('span');o.className='w';ch.replaceWith(o);const i=document.createElement('span');i.append(ch);o.append(i)}});
  walk(el);el.querySelectorAll('.w>span').forEach((s,i)=>s.style.transitionDelay=i*.08+'s');
});

/* ---------- reveals ---------- */
const count=b=>{const end=+b.dataset.count,suf=b.dataset.suf||'',s=performance.now();(function f(n){const p=Math.min(1,(n-s)/1400);b.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(f)})(s)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);const b=e.target.querySelector&&e.target.querySelector('[data-count]');if(b)count(b)}}),{threshold:.15});
$$('.rv,.split,.meet').forEach(el=>io.observe(el));

/* manifesto words */
const mf=$('#mf');if(mf){const keep=[...mf.childNodes];mf.innerHTML='';keep.forEach(n=>{if(n.nodeType===3){n.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){mf.append(' ');return}const s=document.createElement('span');s.textContent=w;mf.append(s)})}else{const s=document.createElement('span');s.append(n);mf.append(s)}})}
const words=mf?[...mf.children]:[];

/* talent rows + lightbox */
let reelHover=false;
const ALL=[];$$('.reel figure').forEach(f=>ALL[+f.dataset.i]=f.querySelector('img').getAttribute('src'));
// seamless rows: one set is measured exactly, then repeated enough times to always cover the screen
const reel=$('.reel');
const rows=[{el:$('#row1'),dir:-1,x:0,w:0},{el:$('#row2'),dir:1,x:0,w:0}].filter(r=>r.el).map(r=>({...r,set:r.el.innerHTML,n:r.el.children.length})).filter(r=>r.n);
const buildRows=()=>rows.forEach(r=>{
  const set=r.set.replaceAll(' loading="lazy"','');
  r.el.innerHTML=set+set;const f=r.el.children;r.w=f[r.n].offsetLeft-f[0].offsetLeft;
  const copies=Math.max(2,Math.ceil((innerWidth*2)/r.w)+1);r.el.innerHTML=set.repeat(copies);
  r.x=r.dir<0?0:-r.w;
});
buildRows();
if(fine&&reel){reel.addEventListener('mouseenter',()=>reelHover=true);reel.addEventListener('mouseleave',()=>reelHover=false)}
let rrz;addEventListener('resize',()=>{clearTimeout(rrz);rrz=setTimeout(buildRows,200)});
if(fine&&reel){reel.addEventListener('mouseover',e=>{if(e.target.closest('figure')){ringT.textContent='VIEW';ring.classList.add('big')}});reel.addEventListener('mouseleave',()=>ring.classList.remove('big'))}
const lb=$('#lb'),lbi=$('#lbi'),lbc=$('#lbc');let li=1;
let lbFrom=null;
const show=i=>{li=(i+ALL.length)%ALL.length;lbi.src=ALL[li];lbc.textContent=`${li+1} / ${ALL.length}`};
reel&&reel.addEventListener('click',e=>{const f=e.target.closest('figure');if(!f)return;lbFrom=f;show(+f.dataset.i);lb.classList.add('on');document.body.classList.add('lock');$('#lbx').focus()});
const closeLb=()=>{lb.classList.remove('on');document.body.classList.remove('lock');lbFrom&&lbFrom.focus&&lbFrom.focus()};
$('#lbx').onclick=closeLb;lb.addEventListener('click',e=>{if(e.target===lb)closeLb()});
$('#lbp').onclick=()=>show(li-1);$('#lbn').onclick=()=>show(li+1);
addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(li-1);if(e.key==='ArrowRight')show(li+1)});
$$('.reel figure').forEach(f=>f.tabIndex=0);
reel&&reel.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('figure'))e.target.click()});
let tsx=0;lb.addEventListener('touchstart',e=>tsx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tsx;if(Math.abs(d)>50)show(li+(d<0?1:-1))});

/* magnetic buttons */
if(fine)$$('.pill').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});

$('#topb').onclick=()=>scrollTo({top:0,behavior:'smooth'});
const EMAIL=$('#copy').dataset.email;
$('#copy').onclick=e=>{e.stopPropagation();const b=e.currentTarget;(navigator.clipboard?navigator.clipboard.writeText(EMAIL):Promise.reject()).then(()=>b.textContent='Copied ✓').catch(()=>b.textContent=EMAIL)};

/* ---------- scroll-driven ---------- */
const prog=$('#prog'),tk=$('#tk'),tk2=$('#tk2'),r1=$('#row1'),r2=$('#row2'),peb=$$('#pebbles .pb'),fimg=$('#fimg'),crop=$('.crop');
let tkx=0,tk2x=null,last=scrollY,vel=0,boostS=1;
function tick(){
  const y=scrollY;vel+=((y-last)-vel)*.1;last=y;
  nav.classList.toggle('solid',y>40);
  if(y>innerHeight*.8&&vel>1.5&&!menu.classList.contains('open'))nav.classList.add('hide');
  if(vel<-1||y<innerHeight*.8)nav.classList.remove('hide');
  prog.style.transform=`scaleX(${y/Math.max(1,document.documentElement.scrollHeight-innerHeight)})`;
  const boostT=reduce?0:1+Math.min(Math.abs(vel)*.12,3);boostS+=(boostT-boostS)*.06;const boost=boostS;
  tkx-=.6*boost;const tw=tk.scrollWidth/2;if(-tkx>tw)tkx+=tw;tk.style.transform=`translateX(${tkx}px)`;
  if(tk2){const tw2=tk2.scrollWidth/2;if(tk2x===null)tk2x=-tw2;tk2x+=.5*boost;if(tk2x>0)tk2x-=tw2;tk2.style.transform=`translateX(${tk2x}px)`}
  if(!reelHover)rows.forEach(r=>{if(!r.w)return;r.x+=r.dir*.4*boost;if(r.x<=-r.w)r.x+=r.w;if(r.x>0)r.x-=r.w;r.el.style.transform=`translate3d(${r.x}px,0,0)`});
  if(mf){const mr=mf.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.85-mr.top)/(mr.height+innerHeight*.3)));
  const on=Math.ceil(p*words.length);words.forEach((w,i)=>w.classList.toggle('on',i<on))}
  if(peb.length){const vr=peb[0].parentNode.getBoundingClientRect(),k=(vr.top+vr.height/2-innerHeight/2)/innerHeight;peb.forEach((b,i)=>{const s=(i%2?1:-1)*(i+1);b.style.transform=`translateY(${k*30*s}px) rotate(${k*12*s}deg)`})}
  if(fimg){const fr=fimg.parentNode.getBoundingClientRect();fimg.style.transform=`translateY(${-(fr.top/innerHeight)*60-60}px)`}
  {const cr=crop.parentNode.getBoundingClientRect();crop.style.transform=`translateY(${cr.top*.12}px) scale(${1+Math.max(0,cr.top)/innerHeight*.15})`}

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ---------- wit ---------- */
const rotate=(el,list,ms)=>{if(!el||list.length<2)return;let i=0;setInterval(()=>{const b=el.querySelector('b');b.classList.add('out');setTimeout(()=>{i=(i+1)%list.length;b.classList.remove('out');b.classList.add('pre');b.textContent=list[i];void b.offsetWidth;b.classList.remove('pre')},380)},ms)};
const words_=el=>el?JSON.parse(el.dataset.words||'[]'):[];
rotate($('#rot'),words_($('#rot')),2400);
rotate($('#rot2'),words_($('#rot2')),2000);
// live chai counter (IST)
const chai=$('#chai')||document.createElement('b');const chaiNow=()=>{try{const d=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}));const m=Math.max(0,(d.getHours()-9)*60+d.getMinutes());return 3+Math.floor(m/19)}catch(e){return 12}};
let cups=chaiNow();chai.textContent=cups;setInterval(()=>{if(Math.random()<.35){cups++;chai.textContent=cups;chai.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:400})}},6000);
// faq
$$('#faqL li').forEach(li=>li.querySelector('button').addEventListener('click',()=>{const o=li.classList.contains('open');$$('#faqL li').forEach(x=>{x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded','false')});if(!o){li.classList.add('open');li.querySelector('button').setAttribute('aria-expanded','true')}}));
// toast helper
const toast=$('#toast');let tt;const say=m=>{toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),2800)};
document.addEventListener('copy',()=>say("copying our words? flattered. let's write yours →"));
// stamp easter egg
let sc=0;$$('.stamp').forEach(st=>st.addEventListener('click',e=>{if(++sc%3===0){e.preventDefault();say(['okay, you found the stamp. it does nothing. (it\'s very proud of that.)','still clicking? you\'d be great in a brainstorm.',`fine. ${EMAIL}. happy now?`][(sc/3-1)%3])}}));
// tab title
const T=document.title;document.addEventListener('visibilitychange',()=>{document.title=document.hidden?'psst… your idea is waiting.':T});
// console
try{console.log('%cKREARE%c\nLooking under the hood? We like curious people.\n'+EMAIL+' — CREATED BY HUMANS.','font:600 28px serif;letter-spacing:6px;color:#8C1919','font:14px sans-serif;color:inherit')}catch(e){}

/* ---------- signature pad ---------- */
const sig=$('#sig'),sx=sig.getContext('2d'),pad=$('#pad');let drawing=false,lx=0,ly=0,lw=2.5,inked=0;
const sizeSig=()=>{const d=Math.min(devicePixelRatio||1,2),r=sig.getBoundingClientRect();sig.width=r.width*d;sig.height=r.height*d;sx.setTransform(d,0,0,d,0,0);sx.lineCap='round';sx.lineJoin='round';sx.strokeStyle='#000'};
sizeSig();addEventListener('resize',sizeSig);
const pos=e=>{const r=sig.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
sig.addEventListener('pointerdown',e=>{drawing=true;sig.setPointerCapture(e.pointerId);[lx,ly]=pos(e);pad.classList.add('signed')});
sig.addEventListener('pointermove',e=>{if(!drawing)return;const[x,y]=pos(e),d=Math.hypot(x-lx,y-ly);lw+=(Math.max(1,4.2-d*.18)-lw)*.35;sx.lineWidth=lw;sx.beginPath();sx.moveTo(lx,ly);sx.lineTo(x,y);sx.stroke();lx=x;ly=y;inked+=d});
['pointerup','pointercancel'].forEach(ev=>sig.addEventListener(ev,()=>drawing=false));
$('#clr').onclick=()=>{sx.clearRect(0,0,sig.width,sig.height);pad.classList.remove('signed','sent','thanked');inked=0};
$('#send').onclick=()=>{if(inked<40){pad.animate([{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'translateX(0)'}],{duration:300});return}pad.classList.add('sent');setTimeout(()=>$('#ef-name').focus({preventScroll:true}),350)};
$('#resign').onclick=()=>$('#clr').click();

/* ---------- enquiry ---------- */
const ef=$('#ef'),ferr=$('#ferr'),efsend=$('#efsend');
const errs=o=>$$('#ef .err').forEach(s=>s.textContent=(o[s.dataset.for]||[])[0]||'');
// Export on white so the signature reads in the admin's dark mode and in mail clients.
const sigPng=()=>{if(inked<40)return'';const c=document.createElement('canvas');c.width=sig.width;c.height=sig.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(sig,0,0);return c.toDataURL('image/png')};
ef.addEventListener('submit',async e=>{
  e.preventDefault();errs({});ferr.textContent='';
  // The static copy of the site before its server is live has nowhere to send this.
  if(!ef.getAttribute('action')){ferr.textContent=`This form opens soon. Until then, write to us at ${EMAIL}.`;return}
  $('#sigdata').value=sigPng();
  efsend.disabled=true;const label=efsend.textContent;efsend.textContent='Sending…';
  try{
    const r=await fetch(ef.action,{method:'POST',body:new FormData(ef),headers:{Accept:'application/json'},credentials:'same-origin'});
    const body=await r.json().catch(()=>({}));
    if(r.ok){$('#ref').textContent=body.reference;$('#pno').textContent=body.reference;pad.classList.add('thanked');ef.reset();return}
    if(r.status===422){errs(body.errors||{});const first=Object.keys(body.errors||{})[0];
      if(first==='signature'){ferr.textContent=body.errors.signature[0]}else{const el=ef.querySelector(`[name="${first}"]`);el&&el.focus()}}
    else if(r.status===429)ferr.textContent="Easy there. That's a lot of signatures. Give it a minute and try again.";
    else if(r.status===419)ferr.textContent='This page has been open a while. Refresh it and send again.';
    else ferr.textContent=`Something broke on our side. Email us at ${EMAIL} instead.`;
  }catch(_){ferr.textContent=`We couldn't reach the server. Check your connection, or email ${EMAIL}.`}
  finally{efsend.disabled=false;efsend.textContent=label}
});
})();
