// 새 화면: 랜딩
{
const T=$$('#t b'),show=a=>a.forEach((x,i)=>{const e=T[i];if(e.textContent!==x){e.textContent=x;e.classList.remove('tick');void e.offsetWidth;e.classList.add('tick')}});

// 수익률: 자릿수마다 숫자 띠가 돌다가 멈춘다. 도는 동안 어두운 데서 밝아진다.
const roll=(row,dur=1700)=>{
 const v=row.dataset.v,box=row.querySelector('.num'),txt=(v<0?'−':'+')+Math.abs(v).toFixed(2),end=getComputedStyle(box).color;
 row.setAttribute('aria-label',`${row.querySelector('.nm').textContent} ${txt}%`);box.innerHTML='';box.ariaHidden='true';
 let k=0;
 for(const c of txt){
  if(!/\d/.test(c)){box.append(c);continue}
  const w=document.createElement('span'),i=document.createElement('i'),n=12+k*7;w.className='d';
  for(let j=n;j>=0;j--){const b=document.createElement('b');b.textContent=(+c+j)%10;i.append(b)}
  i.style.backgroundImage=`linear-gradient(#3C4256,#6F7FA8 40%,#fff 78%,${end} ${100-100/(n+1)}%)`;
  w.append(i);box.append(w);
  const to=`translateY(${-100*n/(n+1)}%)`;i.style.transform=to;
  if(!still.matches)i.animate([{transform:'translateY(0)'},{transform:to}],{duration:dur+k*260,easing:'cubic-bezier(.12,.82,.16,1)'});
  k++}
 const u=document.createElement('span');u.className='u';u.textContent='%';box.append(u)};
const rows=$$('.row');
rows.forEach(r=>r.onclick=()=>r.dataset.v&&roll(r,1200));
setInterval(()=>{if(!still.matches&&!document.hidden&&rows[2].classList.contains('on')&&!rows[2].matches(':hover'))roll(rows[2],1500)},10000);

// 누적 수익률 막대: [연도, 분기, Vega, S&P 500]. 왼쪽에 그리고 나머지는 앞으로 채운다.
const bars=QS=>{const el=$('#bars'),n=QS.length,v=QS.flatMap(q=>[q[2],q[3]]),hi=Math.max(...v)*1.03,lo=Math.min(...v)*1.1,Y=x=>(hi-x)/(hi-lo)*100,z=Y(0),L=QS.at(-1),pc=v=>(v<0?'−':'+')+Math.abs(v).toFixed(1)+'%';
 let o=`<div class="zero" style="top:${z}%"></div><div class="w">`;
 QS.forEach((q,i)=>{const up=q[2]>=0;o+=`<div class="q${i===n-1?' now':''}" style="--i:${i}"><div class="bar ${up?'up':'dn'}" style="height:${Math.abs(Y(q[2])-z)}%;${up?'bottom:'+(100-z):'top:'+z}%"></div></div>`});
 o+=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${QS.map((q,i)=>(i+.5)/n*100+','+Y(q[3])).join(' ')}"/></svg></div>`;
 o+=`<span class="lb" style="left:calc(var(--w) + 10px);top:calc(${Y(L[2])}% - 2px);color:var(--ice)">Vega<b>${pc(L[2])}</b></span><span class="lb" style="left:calc(var(--w) + 10px);top:calc(${Y(L[3])}% - 9px)">S&amp;P 500<b>${pc(L[3])}</b></span><span class="lb" style="left:0;top:calc(100% + 7px)">${qn(QS[0][0],QS[0][1])}</span>`;
 el.innerHTML=o;el.ariaLabel=X('cumto',qn(QS[0][0],QS[0][1]),pc(L[2]),pc(L[3]))};

// 밤하늘: 실제 별 목록(히파르코스 목록)의 위치, 밝기, 색. Vega를 기준으로 화면에 투영한다.
const cv=$('#sky'),cx=cv.getContext('2d'),RAD=Math.PI/180,C0=[282.2,36.4],LY=[[279.23,38.78],[281.08,39.67],[281.19,37.6],[283.63,36.9],[284.74,32.69],[282.52,33.36]],LK=[[0,1],[1,2],[2,0],[2,3],[3,4],[4,5],[5,2]];
let SKY=[],W,H,K,O,base,tw=[],P,t0=0,focus=-1,last=0,vis=true;const fo=[0,0,0];
const proj=(ra,de)=>{const a=(ra-C0[0])*RAD,d=de*RAD,d0=C0[1]*RAD,c=Math.sin(d0)*Math.sin(d)+Math.cos(d0)*Math.cos(d)*Math.cos(a),k=2/(1+c)/RAD*K;return[O[0]-k*Math.cos(d)*Math.sin(a),O[1]-k*(Math.cos(d0)*Math.sin(d)-Math.sin(d0)*Math.cos(d)*Math.cos(a))]};
const tint=b=>b<.05?'190,212,255':b<.4?'222,232,255':b<.8?'255,250,240':b<1.2?'255,232,205':'255,212,172';
const ease=x=>x<=0?0:x>=1?1:1-(1-x)**3;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const build=()=>{
 const r=cv.getBoundingClientRect(),q=$('#slot').getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;if(!W)return;
 cv.width=W*dpr;cv.height=H*dpr;K=(q.height-(W<861?70:56))/8.2;O=[q.left-r.left+q.width*(W<861?.5:.52),q.top-r.top+q.height*.53];
 base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;const g=base.getContext('2d');g.scale(dpr,dpr);
 g.fillStyle='#08090D';g.fillRect(0,0,W,H);
 // 하늘은 거문고자리 둘레만 밝고, 글자와 숫자 뒤로 갈수록 비운다. lit은 0(비움)~1(밝음)
 const top=q.top-r.top,end=top+q.height,rx=W<861?W*.6:W*.3,ry=q.height*(W<861?.56:.72),st=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},
  lit=(x,y)=>st((1.45-Math.hypot((x-O[0])/rx,(y-O[1])/ry))/.85)*st((end+14-y)/70);
 // 은하수: 고운 별가루를 띠 모양으로 뿌린다
 seed=7;const L=Math.hypot(W,H),n=Math.min(42000,W*H/24),ux=.42,uy=.907;
 for(let i=0;i<n;i++){const a=(rnd()-.5)*L*1.3,b=(rnd()+rnd()+rnd()-1.5)*Math.max(230,W*.27),x=O[0]+W*.04+a*ux+b*uy,y=O[1]+a*uy-b*ux,e=rnd(),k=lit(x,y),v=rnd();if(k<.02)continue;g.fillStyle=`rgba(${e<.5?'176,192,232':'226,218,214'},${((.05+.32*v**3)*k).toFixed(3)})`;const z=.5+rnd()*.7;g.fillRect(x,y,z,z)}
 tw=[];
 for(const [ra,de,m,bv] of SKY){if(ra===279.23&&m<.5)continue;const [x,y]=proj(ra,de);if(x<-9||y<-9||x>W+9||y>H+9)continue;const k=lit(x,y);if(k<.05||k<.3&&m>5)continue;const dim=.15+.85*k;
  const R=Math.max(.62,3.05-.31*m),al=Math.max(.34,Math.min(1,1.36-.1*m))*dim,c=tint(bv);
  if(m<5.2)tw.push([x,y,R,al,c,rnd()*6.3,.5+rnd()]);
  else{g.fillStyle=`rgba(${c},${al.toFixed(2)})`;g.beginPath();g.arc(x,y,R,0,7);g.fill()}}
 for(let i=0;i<26;i++){const a=(rnd()-.5)*L*1.2,b=(rnd()+rnd()-1)*W*.1,x=O[0]+W*.04+a*ux+b*uy,y=O[1]+a*uy-b*ux,r=L*(.09+.1*rnd()),h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,`rgba(120,134,178,${.05*lit(x,y)})`);h.addColorStop(1,'rgba(120,134,178,0)');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)}
 // 안개가 글자 쪽으로 번진 부분을 바탕색으로 덮는다
 {const g1=g.createLinearGradient(0,end-30,0,end+30);g1.addColorStop(0,'rgba(8,9,13,0)');g1.addColorStop(1,'rgba(8,9,13,.8)');g.fillStyle=g1;g.fillRect(0,end-30,W,H-end+30);
  const g2=W<861?g.createLinearGradient(0,top-60,0,top+20):g.createLinearGradient(W*.42,0,W*.56,0);g2.addColorStop(0,'rgba(8,9,13,.8)');g2.addColorStop(1,'rgba(8,9,13,0)');g.fillStyle=g2;W<861?g.fillRect(0,0,W,top+20):g.fillRect(0,0,W*.56,end)}
 P=LY.map(p=>proj(...p));cv.dpr=dpr};
const glow=(x,y,r,c,a)=>{const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.25,`rgba(${c},${a*.35})`);g.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()};
const draw=now=>{
 if(!base)return;const st=still.matches,t=st?9:(now-t0)/1e3;for(let i=0;i<3;i++)fo[i]+=((focus===i)-fo[i])*(st?1:.12);
 cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.drawImage(base,0,0);cx.setTransform(cv.dpr,0,0,cv.dpr,0,0);
 const dimSky=1-.45*(fo[1]+fo[2]);
 for(const [x,y,R,al,c,ph,sp] of tw){const f=st?1:.78+.22*Math.sin(t*sp*1.7+ph);cx.fillStyle=`rgba(${c},${(al*f*dimSky).toFixed(3)})`;cx.beginPath();cx.arc(x,y,R*(1+.35*fo[0]),0,7);cx.fill()}
 const li=t-1.1;cx.lineCap='round';
 LK.forEach(([a,b],i)=>{const k=ease((li-i*.16)/.55);if(!k)return;const p=P[a],q=P[b],dx=q[0]-p[0],dy=q[1]-p[1],m=Math.hypot(dx,dy),g=11/m,x0=p[0]+dx*g,y0=p[1]+dy*g,x1=p[0]+dx*(g+(1-2*g)*k),y1=p[1]+dy*(g+(1-2*g)*k);
  cx.strokeStyle=`rgba(201,219,255,${.5+.45*fo[1]-.3*fo[0]-.2*fo[2]})`;cx.lineWidth=1.1+.7*fo[1];cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke()});
 P.forEach(([x,y],i)=>{if(!i)return;const k=ease((li-i*.16)/.5);if(!k)return;glow(x,y,(15+9*fo[1])*k,'201,219,255',.55);cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,2.9*k,0,7);cx.fill()});
 // Vega
 const k=ease((t-2.6)/1.1),br=st?1:1+.05*Math.sin(t*1.3),[x,y]=P[0],fl=st?0:Math.max(0,1-Math.abs(t-3)/.6),s=(.35+.65*k)*br*(1+.3*fo[2]);
 glow(x,y,(W<861?92:128)*s*(1+.5*fl),'140,178,255',.42*(.25+.75*k));glow(x,y,34*s,'214,228,255',.95);
 const arm=(W<861?50:74)*s*(1+.8*fl);for(const [ax,ay] of [[1,0],[0,1]]){const g=cx.createLinearGradient(x-ax*arm,y-ay*arm,x+ax*arm,y+ay*arm);g.addColorStop(0,'rgba(201,219,255,0)');g.addColorStop(.5,`rgba(236,243,255,${.9*k})`);g.addColorStop(1,'rgba(201,219,255,0)');cx.strokeStyle=g;cx.lineWidth=1.2;cx.beginPath();cx.moveTo(x-ax*arm,y-ay*arm);cx.lineTo(x+ax*arm,y+ay*arm);cx.stroke()}
 cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,4.6*s,0,7);cx.fill();
 cx.font='500 16px SUIT,sans-serif';cx.fillStyle=`rgba(201,219,255,${k})`;cx.fillText('Vega',x+20,y-14);
 cx.fillStyle=`rgba(200,206,222,${ease((li-1.1)/.6)*.9})`;const m=[(P[3][0]+P[4][0])/2,(P[3][1]+P[4][1])/2];cx.textAlign='right';cx.fillText('Lyra',m[0]-14,m[1]+4);cx.textAlign='left'};
const loop=n=>{if(vis&&!document.hidden&&n-last>30){last=n;draw(n)}requestAnimationFrame(loop)};
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
let rz;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{build();draw(performance.now())},SKY.length?120:0)}).observe($('#hero'));
rows.forEach((r,i)=>{r.addEventListener('pointerenter',()=>focus=i);r.addEventListener('pointerleave',()=>focus=-1);r.addEventListener('focus',()=>focus=i);r.addEventListener('blur',()=>focus=-1)});
const got=call('/pf/now');
got.then(d=>{setTier(d.tier||0);if(!d.ready)return;const P=d.pub,q=P.quarters.at(-1);countdown(P.cur.end,show);if(P.elig)$('#d1').textContent=X('ofn',P.elig.toLocaleString('en-US'));
 if(!q)return;$('#when').textContent=X('when',md(q.start),md(P.last));[q.s,q.l,q.v].forEach((v,i)=>rows[i].dataset.v=(v*100).toFixed(2));
 let v=1,s=1;bars(P.quarters.map(q=>[q.y,q.q,((v*=1+q.v)-1)*100,((s*=1+q.s)-1)*100]))}).catch(()=>{});
Promise.all([fetch(ROOT+'assets/sky.json').then(r=>r.json()).then(d=>SKY=d).catch(()=>{}),document.fonts?.load?.('500 16px SUIT','Vega').catch(()=>{})]).then(()=>{
 build();t0=performance.now();document.body.dataset.state='ok';
 if(still.matches){draw(0);setInterval(()=>draw(0),400)}else requestAnimationFrame(loop);
 got.then(d=>{if(!d.ready||!rows[0].dataset.v)throw 0;const lag=still.matches?0:Math.max(0,250-(performance.now()-t0));
  [0,1250,2550].forEach((w,i)=>setTimeout(()=>{rows[i].classList.add('on');roll(rows[i])},still.matches?0:lag+w));
  setTimeout(()=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();$('#bars').classList.add('on')}},{threshold:.25}).observe($('#bars')),still.matches?0:3300)
 }).catch(e=>{$('#panel').innerHTML='<div class="msg"></div>';const p=document.createElement('p');p.textContent=X(e===0?'prep':'fail');$('#panel .msg').append(p);$('#bars').remove()})});
}
