// 새 화면: 종목
{
const ko=md;
let D,t,S,hot=-1;const tier=()=>TIER;

// 원형 차트: 여섯 항목의 후보 가운데 위치(0~1)를 점으로 찍고 잇는다.
const cv=$('#sky'),cx=cv.getContext('2d');let W,H,dpr,base,ct,R,t0=0,vis=true,last=0;const hv=Array(6).fill(0);
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,ease=x=>x<=0?0:x>=1?1:1-(1-x)**3,ang=i=>-Math.PI/2+i*Math.PI/3;
const build=()=>{const r=cv.getBoundingClientRect(),m=$('#star').getBoundingClientRect();W=r.width;H=r.height;if(!W)return;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;ct=[m.left-r.left+m.width/2,m.top-r.top+m.height/2];R=Math.min(m.height/2-46,m.width/2-(W<861?82:104));
 base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;const g=base.getContext('2d');g.scale(dpr,dpr);g.fillStyle='#08090D';g.fillRect(0,0,W,H);seed=5+[...t].reduce((a,c)=>a*31+c.charCodeAt()&65535,1);
 for(let i=0,n=Math.min(26000,W*H/34);i<n;i++){const a=(rnd()-.5)*W*1.6,b=(rnd()+rnd()+rnd()-1.5)*H*.5;g.fillStyle=`rgba(${rnd()<.5?'176,192,232':'226,218,214'},${(.05+.3*rnd()**3).toFixed(3)})`;const z=.5+rnd()*.7;g.fillRect(ct[0]+a*.42+b*.9,ct[1]+a*.9-b*.42,z,z)}
 for(let i=0,n=W*H/5200;i<n;i++){g.fillStyle=`rgba(214,226,255,${.15+.5*rnd()**2})`;g.beginPath();g.arc(rnd()*W,rnd()*H,.4+rnd()*.8,0,7);g.fill()}
 {const h=g.createRadialGradient(...ct,0,...ct,R*2);h.addColorStop(0,'rgba(96,122,190,.16)');h.addColorStop(1,'rgba(96,122,190,0)');g.fillStyle=h;g.fillRect(0,0,W,H)}
 {const h=g.createLinearGradient(0,H-120,0,H);h.addColorStop(0,'rgba(8,9,13,0)');h.addColorStop(1,'#08090D');g.fillStyle=h;g.fillRect(0,H-120,W,120)}
 if(S.sig){g.strokeStyle='rgba(166,180,214,.16)';g.lineWidth=1;for(const k of [.25,.5,.75,1]){g.strokeStyle=`rgba(166,180,214,${k===1?.3:.13})`;g.beginPath();g.arc(...ct,R*k,0,7);g.stroke()}g.strokeStyle='rgba(166,180,214,.1)';for(let i=0;i<6;i++){g.beginPath();g.moveTo(...ct);g.lineTo(ct[0]+Math.cos(ang(i))*R,ct[1]+Math.sin(ang(i))*R);g.stroke()}
  $$('.tip').forEach((e,i)=>{const a=ang(i),x=Math.cos(a),y=Math.sin(a);e.style.left=m.width/2+x*(R+14)+'px';e.style.top=m.height/2+y*(R+17)-10+'px';e.style.transform=`translateX(${x>.3?0:x<-.3?-100:-50}%)`})}};
const glow=(x,y,r,c,a)=>{const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.28,`rgba(${c},${a*.35})`);g.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()};
const draw=now=>{if(!base)return;const st=still.matches,T=st?9:(now-t0)/1e3;cx.setTransform(1,0,0,1,0,0);cx.drawImage(base,0,0);cx.setTransform(dpr,0,0,dpr,0,0);if(!S.sig){glow(...ct,R*1.1,'140,178,255',.22);return}
 const [x,y]=ct,P=S.sig.slice(0,6).map(([p],i)=>{hv[i]+=((hot===i)-hv[i])*(st?1:.14);const r=R*p*ease((T-.15-i*.05)/.9),a=ang(i);return[x+Math.cos(a)*r,y+Math.sin(a)*r]});
 const path=()=>{cx.beginPath();P.forEach((q,i)=>i?cx.lineTo(...q):cx.moveTo(...q));cx.closePath()};
 const g=cx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(150,180,250,.1)');g.addColorStop(1,'rgba(176,200,255,.42)');cx.fillStyle=g;path();cx.fill();
 cx.lineJoin='round';cx.strokeStyle='rgba(201,219,255,.92)';cx.lineWidth=1.6;path();cx.stroke();
 P.forEach((q,i)=>{const no=0,p=S.sig[i][0],h=hv[i];if(no){cx.fillStyle='#10131D';cx.strokeStyle='rgba(166,180,214,.9)';cx.lineWidth=1.2;cx.beginPath();cx.arc(...q,3.6+2*h,0,7);cx.fill();cx.stroke();return}
  if(p>.75||h>.05)glow(...q,(p>.75?15:4)+14*h,'176,204,255',.75);cx.fillStyle='#fff';cx.beginPath();cx.arc(...q,3+1.6*h,0,7);cx.fill()})};
const loop=n=>{if(vis&&!document.hidden&&n-last>30){last=n;draw(n)}requestAnimationFrame(loop)};
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
const setHot=i=>{if(i===hot)return;hot=i;$$('.tip').forEach((e,j)=>e.classList.toggle('on',i===j));$$('#sig div').forEach(e=>e.classList.toggle('on',+e.dataset.i===i));if(still.matches)draw(0)};
$('#star').addEventListener('pointermove',e=>{if(!S?.sig)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left-ct[0],y=e.clientY-r.top-ct[1],d=Math.hypot(x,y);setHot(d<14||d>R+60?-1:(Math.round((Math.atan2(y,x)+Math.PI/2)/(Math.PI/3))+6)%6)});
$('#star').addEventListener('pointerleave',()=>setHot(-1));
$('#sig').addEventListener('pointerover',e=>{const d=e.target.closest('[data-i]');if(d)setHot(+d.dataset.i)});$('#sig').addEventListener('pointerleave',()=>setHot(-1));

const rank=p=>p>=.5?X('top',Math.max(1,Math.round((1-p)*100))):X('bot',Math.max(1,Math.round(p*100)));
// 이번 분기: 가로는 분기 전체 거래일로 고정, 하루에 한 칸씩 채운다. 2024년부터: 가격, 들어 있던 분기는 밝게.
const qe=(y,q)=>`${y}-${['03-31','06-30','09-30','12-31'][q-1]}`,qs=(y,q)=>q>1?qe(y,q-1):qe(y-1,4);
const ticks=(lo,hi,n)=>{const k=10**Math.floor(Math.log10((hi-lo)/4)),t=[1,2,2.5,5,10].map(x=>x*k).find(x=>(hi-lo)/x<=n),o=[];for(let v=Math.ceil(lo/t)*t;v<=hi;v+=t)o.push(Math.abs(v)<1e-9?0:v);return o};
const path=(A,X,Y,f=0,g=A.length-1)=>{let o='',m=1;for(let i=f;i<=g;i++){if(A[i]==null){m=1;continue}o+=(m?'M':'L')+X(i).toFixed(1)+' '+Y(A[i]).toFixed(1);m=0}return o};
const cross=(el,o,w,h,X,n,pl,pr,pt,pb,y,html)=>{el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(TX.pricechart.replace('{0}',S.n))}">${o}<g class="cr" opacity="0"><path stroke="#C9DBFF" stroke-opacity=".5"/><circle r="4" fill="#fff"/></g></svg><div class="rd"></div>`;const c=el.querySelector('.cr'),e=el.querySelector('.rd');
 el.onpointermove=el.onpointerdown=ev=>{const i=Math.max(0,Math.min(n,Math.round((ev.clientX-el.getBoundingClientRect().left-pl)/(X(1)-X(0)))));if(y(i)==null)return;const x=X(i);c.setAttribute('opacity',1);c.firstChild.setAttribute('d',`M${x} ${pt}V${h-pb}`);c.lastChild.setAttribute('cx',x);c.lastChild.setAttribute('cy',y(i));e.innerHTML=html(i);e.style.opacity=1;e.style.left=Math.max(0,Math.min(w-e.offsetWidth,x-e.offsetWidth/2))+'px';e.style.top=y(i)>90?'0':h-pb-60+'px'};
 el.onpointerleave=()=>{c.setAttribute('opacity',0);e.style.opacity=0}};
const now=()=>{const el=$('#c1'),w=el.clientWidth,h=el.clientHeight,ph=w<700,pl=46,pr=ph?74:100,pt=16,pb=30,N=D.qa.length,a=[0,...S.q],s=[0,...D.sq],n=a.length-1,d=[D.qa[0],...D.qa],raw=[S.o,...D.qd.map(x=>S.at.get(x)??S.px)];
 let hi=Math.max(...a,...s),lo=Math.min(...a,...s);if(hi-lo<6){const m=(hi+lo)/2;hi=Math.max(m+3,hi);lo=Math.min(m-3,lo)}const p=(hi-lo)*.07;hi+=p;lo-=p;
 const X=i=>pl+i/N*(w-pr-pl),Y=v=>pt+(hi-v)/(hi-lo)*(h-pt-pb),A=a[n],B=s[n];let o=`<defs><linearGradient id="gr" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${pt}" y2="${h-pb}"><stop stop-color="#7FA2F0" stop-opacity=".22"/><stop offset="1" stop-color="#7FA2F0" stop-opacity=".02"/></linearGradient></defs>`;
 for(const v of ticks(lo,hi,6))o+=`<path d="M${pl} ${Y(v)}H${w-pr}" stroke="${v?'#1B1E29':'#4A526B'}"/><text x="0" y="${Y(v)+4}">${v?(v<0?'−':'+')+Math.abs(v)+'%':'0%'}</text>`;
 let pm='';d.forEach((x,i)=>{const m=x.slice(5,7);if(m!==pm)o+=`<text x="${X(i)}" y="${h-6}">${EN?MON[m-1]:+m+'월'}</text>`;pm=m});
 let ya=Y(A)+5,yb=Y(B)+5;if(Math.abs(ya-yb)<38){const m=(ya+yb)/2,u=ya<=yb?-1:1;ya=m+19*u;yb=m-19*u}
 const lb=(y,k,v,c)=>`<text x="${X(n)+15}" y="${y-8}" style="font-size:13px;fill:#A6ABBD">${esc(k)}</text><text x="${X(n)+15}" y="${y+9}" style="fill:${c}">${sg(v,ph?1:2)}</text>`,lv=S.end?'':' class="live"';
 o+=`<path d="${path(a,X,Y)}L${X(n)} ${Y(0)}L${pl} ${Y(0)}Z" fill="url(#gr)"/><path d="${path(s,X,Y)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/><path d="${path(a,X,Y)}" fill="none" stroke="#C9DBFF" stroke-width="2" stroke-linejoin="round"/>${S.end?'':`<circle class="halo" cx="${X(n)}" cy="${Y(A)}" r="13" fill="#9DBBFF"/>`}<circle${lv} cx="${X(n)}" cy="${Y(A)}" r="4" fill="#fff"/><g class="e">${lb(ya,t,S.r,'#C9DBFF')+lb(yb,'S&P 500',B,'#F1F3FA')}</g>`;
 cross(el,o,w,h,X,n,pl,pr,pt,pb,i=>Y(a[i]),i=>`<b>${usd(raw[i])} ${sg(a[i],1)}</b>${ko(d[i])+(i?'':EN?' open':' 시가')}, S&amp;P 500 ${sg(s[i],1)}`)};
const seen=()=>S.h;
const past=()=>{const el=$('#c2'),w=el.clientWidth,h=el.clientHeight,ph=w<700,i0=S.c.findIndex(v=>v!=null),d=D.d.slice(i0),a=S.c.slice(i0),v0=a.filter(v=>v!=null),H=seen(),st=H.length?(ph?78:48):0,pl=0,pr=ph?46:64,pt=12,pb=30+st,hi0=Math.max(...v0),lo0=Math.min(...v0),p=(hi0-lo0)*.06,hi=hi0+p,lo=Math.max(0,lo0-p),X=i=>i/(d.length-1)*(w-pr),Y=v=>pt+(hi-v)/(hi-lo)*(h-pt-pb);
 let o=`<defs><linearGradient id="bd" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#C9DBFF" stop-opacity="0"/><stop offset="1" stop-color="#C9DBFF" stop-opacity=".15"/></linearGradient></defs>`;
 for(const v of ticks(lo,hi,6))o+=`<path d="M0 ${Y(v)}H${w-pr}" stroke="#1B1E29"/><text x="${w-pr+10}" y="${Y(v)+4}">$${v>=1000?v.toLocaleString('en-US'):+v.toFixed(2)}</text>`;
 o+=`<path d="${path(a,X,Y)}" fill="none" stroke="#6B7590" stroke-width="1.4"/>`;
 for(const q of H){const f=Math.max(0,d.findLastIndex(x=>x<=qs(q[0],q[1]))),g=d.findLastIndex(x=>x<=qe(q[0],q[1])),v=q[2];if(g<=f)continue;const x0=X(f),bw=X(g)-x0,mx=x0+bw/2,c=v?'#C9DBFF':'#93A4CF',nm=v?'Vega':'Lyra',r=sg(q[3],1),y1=h-30;
  o+=`<rect x="${x0+1}" y="${pt}" width="${Math.max(1,bw-2)}" height="${y1-pt}" fill="url(#bd)" opacity="${v?1:.5}"/><path d="${path(a,X,Y,f,g)}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
  o+=bw>54?`<text x="${mx}" y="${y1-25}" text-anchor="middle" style="fill:${c}">${nm}</text><text x="${mx}" y="${y1-8}" text-anchor="middle" style="fill:${q[3]<0?'#8E95AB':'#F1F3FA'}">${r}</text>`:`<text transform="translate(${mx+4} ${y1-6}) rotate(-90)" style="font-size:12px;fill:${c}">${nm}<tspan dx="5" style="fill:${q[3]<0?'#8E95AB':'#F1F3FA'}">${r}</tspan></text>`}
 let pq='';d.forEach((x,i)=>{const y=x.slice(0,4);if(y!==pq&&X(i)<w-pr-34&&!d.slice(i,i+20).some(z=>z.slice(0,4)!==y&&X(d.indexOf(z))-X(i)<44))o+=`<text x="${X(i)}" y="${h-6}">${y+(EN?'':'년')}</text>`;pq=y});
 cross(el,o,w,h,X,d.length-1,pl,pr,pt,30,i=>a[i]==null?null:Y(a[i]),i=>`<b>${usd(a[i])}</b>${ymd(d[i])}`)};

// 실적: 막대를 누르거나 올리면 그 분기 숫자로 바뀐다
const mon=v=>{if(v==null)return X('nodata');const a=Math.abs(v),c=S.f.u==='USD'?'$':S.f.u==='EUR'?'€':S.f.u+' ';return(v<0?'−':'')+c+(a>=1e3?(a/1e3).toFixed(a>=1e4?1:2)+'B':a.toFixed(a>=100?0:1)+'M')};
const qt=e=>X('qto',e.slice(0,4),EN?'':+e.slice(5),EN?MON[+e.slice(5)-1]:'');
const fin=()=>{const N=[[X('rev'),'rev'],[X('opi'),'opi'],[X('fcf'),'fcf']],E=S.f.e;$('#fin').innerHTML=N.map(([n,k])=>{const A=S.f[k],v=A.map(x=>x??0),hi=Math.max(0,...v),lo=Math.min(0,...v),z=hi-lo||1;return`<div data-f="${k}"><p><span>${n}</span><span></span></p><strong></strong><div class="bs"><hr style="top:${hi/z*100}%">${A.map((x,i)=>`<button type="button" data-j="${i}" aria-label="${qt(E[i])} ${n} ${mon(x)}">${x==null?'':`<span class="${x<0?'n':''}" style="top:${(x>0?hi-x:hi)/z*100}%;height:max(2px,${Math.abs(x)/z*100}%)"></span>`}</button>`).join('')}</div></div>`}).join('');
 $$('#fin>div').forEach(b=>{const set=i=>{b.querySelector('strong').textContent=mon(S.f[b.dataset.f][i]);b.querySelector('p span:last-child').textContent=qt(E[i]);b.querySelectorAll('.bs button').forEach((e,j)=>e.classList.toggle('on',i===j))};set(E.length-1);b.onpointerover=e=>{const q=e.target.closest('[data-j]');if(q)set(+q.dataset.j)};b.onclick=b.onpointerover;b.onpointerleave=()=>set(E.length-1)})};

// 뽑힌 이유: 여섯 항목의 위치(0~1)와 실제 수치를 한 문장으로
const p1=v=>(Math.abs(v)*100).toFixed(1)+'%',p0=v=>Math.round(Math.abs(v)*100)+'%',big=v=>v>=1e9?'$'+(v/1e9).toFixed(1)+'B':'$'+Math.round(v/1e6)+'M',gr=v=>v==null?X('nodata'):v>=1?X('s_gx',(1+v).toFixed(1)):X(v>=0?'s_gp':'s_gm',p0(v));
const reasons=w=>[[w.eff[0],X('s_eff',(w.eff[1]*100).toFixed(0)+'%')],[w.own[0],Math.abs(w.own[1])<5e6?X('s_own0'):X(w.own[1]>0?'s_ownp':'s_ownm',big(Math.abs(w.own[1])))],[w.disc[0],Math.abs(w.disc[1])<.01?X('s_dis0'):X(w.disc[1]>0?'s_disp':'s_dism',p0(w.disc[1]))],
 [w.cash[0],X(w.cash[2]?'s_est':'s_fcf',(w.cash[1]*100).toFixed(1)+'%')],[w.trend[0],X(w.trend[1]>=0?'s_up':'s_dn',p0(w.trend[1]))],[w.rnd[0],!(w.rnd[1]>0)?X('s_rd0'):w.rnd[1]<.001?X('s_rds'):X('s_rd',p1(w.rnd[1]))],[w.rev[0],gr(w.rev[1])],[w.revq[0],gr(w.revq[1])]];
// 자료 셋을 합친다: 회원 자료(now, stock) + 누구나 보는 종목 자료(주가 2년, 실적)
const SEC=new Map((TX.sec||'').split('|').map(x=>x.split(':'))),short=n=>{for(let i=0;i<3;i++)n=n.replace(/,?\s+(Inc\.?|Incorporated|Corporation|Corp\.?|Company|Co\.?|plc|PLC|Ltd\.?|Limited|Holdings?|N\.V\.|S\.A\.|Group|Common Stock|\(The\)|International)$/,'').trim();return n};
const shape=(d,s,b)=>{const ly=d.lyra,n=s.now,m=b?.m||{},H=s.hist||(b?.px?{d:b.px.d,c:b.px.c}:{d:[],c:[]}),nx=s.name||{},V=new Set(s.vega||[]),k=q=>[q.y,q.q,V.has(q.y+'Q'+q.q)?1:0,pct(q.r),pct(q.s),q.sp];
 const Q=(b?.fin?.quarterly||[]).slice(-8),mm=v=>v==null?null:v/1e6,L=ly?.L||[];
 D={n:ly?.scored,sig:TX.sig.split('|'),qa:ly?.dates||[],qd:(ly?.dates||[]).slice(0,n?.path?.length||0),sq:(ly?.spy||[]).map(pct),sr:pct(n?.s),d:H.d,B:L.map(x=>({t:x[0],n:pick(ly.names[x[0]])||x[0],v:(ly.vega||[]).includes(x[0])}))};
 S={n:pick(nx)||(EN?short(m.n||t):m.ko||short(m.n||t)),ds:nx.ds?.[EN?1:0]||'',ind:nx.ind?.[EN?1:0]||(EN?m.ind||m.sec:SEC.get(m.sec)||m.sec)||'–',vg:!!n&&V.has(n.y+'Q'+n.q),rk:s.why?.rank,now:n,on:!!n&&n.r!=null&&n.path?.length>0,r:pct(n?.r),o:n?.open,px:n?.px??H.c.at(-1),mc:m.mcap,end:s.end,c:H.c,at:new Map(H.d.map((x,i)=>[x,H.c[i]])),q:(n?.path||[]).map(pct),sig:s.why?reasons(s.why):null,
  f:Q.length?{u:b.fin.cur||'USD',e:Q.map(x=>x.end.slice(0,7)),rev:Q.map(x=>mm(x.rev)),opi:Q.map(x=>mm(x.opi)),fcf:Q.map(x=>x.cfo!=null&&x.capex!=null?mm(x.cfo-Math.abs(x.capex)):null)}:null,h:[...(n?.r!=null?[k(n)]:[]),...[...s.past].reverse().map(k)]}};
const show=()=>{const g=S.on,B=document.body;document.title=S.n+' | '+TX.brand;B.classList.toggle('in-now',g);B.classList.toggle('has-why',!!S.sig);hot=-1;hv.fill(0);
 $('#nm').textContent=S.n;$('#id').innerHTML=`<b>${esc(t)}</b>${esc(S.ds)}${S.end?`<br>${endTag(S.end,1)}`:''}`;
 const c=S.c,yr=c.length>1?c.at(-1)/c.at(-2)*100-100:null,row=(a,b,v='')=>`<div><dt>${X(a)}</dt><dd class="${v}">${b}</dd></div>`;
 $('#big').className='big'+((g?S.r:yr)<0?' m':'');$('#big').innerHTML=g?sg(S.r):S.px==null?'':usd(S.px);
 $('#deck').innerHTML=(g?row('price',`${usd(S.o)} → ${usd(S.px)}`)+`<div><dt>S&amp;P 500</dt><dd>${sg(D.sr)}</dd></div>`:(S.end?'':row('d1',sg(yr)))+(S.mc?row('mcap',S.mc>=1e12?'$'+(S.mc/1e12).toFixed(2)+'T':'$'+(S.mc/1e9).toFixed(1)+'B'):'')+row('ind',esc(S.ind)))+(S.now?row('held',S.vg?'Portfolio Vega':'Portfolio Lyra',S.vg?'v':''):'')+(S.rk?row('srank',X('rankof',S.rk,D.n)):'');
 $('#star').innerHTML=S.sig?D.sig.slice(0,6).map(n=>`<span class="tip">${n}</span>`).join(''):`<div class="gate">${!tier()?GATE.login('g_pick'):tier()===1?GATE.open('l_pick'):!S.now?GATE.plain('notnow'):GATE.vega('v_why')}</div>`;
 if(S.sig){const I=[0,1,2,3,4,5].sort((a,b)=>S.sig[b][0]-S.sig[a][0]),J=[6,7,...innerWidth<861?I:I.flatMap((_,i)=>i%2?I[3+(i>>1)]:I[i>>1])];
  $('#sig').innerHTML=J.map(i=>{const [p,f]=S.sig[i];return`<div data-i="${i}" class="${p<.5?'lo':''}" style="--p:${p*100}%;--g:${p>.5?p:0}"><span><b>${D.sig[i]}</b><small>${esc(f)}</small></span><i></i><em>${rank(p)}</em></div>`}).join('')}
 const H=S.h;$('#hist').classList.toggle('none',c.length<2&&!H.length);$('#c2').classList.toggle('none',c.length<2);$('#money').classList.toggle('none',!S.f);
 if(g)now();if(c.length>1)past();if(S.f)fin();
 $('#hh').textContent=X(H.length?'hist':'price');$('#his').style.display=H.length?'':'none';$('#his').innerHTML=H.map(q=>`<div><span>${qn(q[0],q[1])}</span><span class="p${q[2]?' v':''}">${q[2]?'Vega':'Lyra'}</span>${spark(q[5],q[3])}<em class="${q[3]<0?'m':''}">${sg(q[3],1)}</em><small>S&amp;P 500 ${sg(q[4],1)}</small></div>`).join('');
 const O=D.B.filter(x=>tier()>2?x.v===S.vg:true),n=O.findIndex(x=>x.t===t),lk=(x,l)=>x?`<a href="pick?t=${encodeURIComponent(x.t)}"><small>${X(l)}</small>${esc(x.n)}<small class="tk">${esc(x.t)}</small></a>`:'<span></span>';$('#nx').innerHTML=n>=0?lk(O[n-1],'prev')+lk(O[n+1],'nexts'):'';
 B.dataset.state='ok';build();t0=performance.now();draw(t0)};
const load=async()=>{t=(new URLSearchParams(location.search).get('t')||'').toUpperCase();if(!/^[A-Z0-9.\-]{1,12}$/.test(t))return fail($('#fail'),'nostock','tolist',()=>location.href='now');
 try{const [d,s,b]=await Promise.all([call('/pf/now'),call('/pf/stock/'+encodeURIComponent(t)),stock(t)]);if(d.error||s.error)throw 0;setTier(d.tier||0);$('#bk').textContent=d.ready?qn(d.pub.cur.y,d.pub.cur.q):X('thisq');
  if(!b&&!s.name)return fail($('#fail'),'nostock','tolist',()=>location.href='now');GATE.set(d.askMail,()=>load());shape(d,s,b);await document.fonts?.load?.('400 15px SUIT','가A').catch(()=>{});show();return 1}
 catch(e){console.error(e);fail($('#fail'),'fail','retry',()=>location.reload())}};
{let w=innerWidth,z;addEventListener('resize',()=>{if(innerWidth===w||!S)return;w=innerWidth;clearTimeout(z);z=setTimeout(show,120)})}
load().then(k=>{if(k&&!still.matches)requestAnimationFrame(loop)});
}
