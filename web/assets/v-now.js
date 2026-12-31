// 새 화면: 메인(이번 분기 + 지난 성과)
{
// 서버 자료 → 화면용: 수익률은 %, 시가총액은 십억 달러
const url=t=>'pick?t='+encodeURIComponent(t),nm=(N,t)=>pick(N?.[t])||t;
let D,A,R,cTab='l',pTab='l',cN=0,pN=0,mode='q',sel=-1;const tier=()=>TIER;
const shape=(d,p)=>{const P=d.pub,C=P.cur,on=C.started,Q=P.quarters.map(q=>({y:q.y,q:q.q,v:pct(q.v),l:pct(q.l),s:pct(q.s),L:[]})),V=new Set(d.lyra?.vega||[]);
 const cur=on?Q.pop():{y:C.y,q:C.q,v:null,l:null,s:null,L:[]};cur.on=on;cur.start=C.start;
 if(d.lyra)cur.L=d.lyra.L.map(([t,r,sp,o,px,mc,end])=>[t,nm(d.lyra.names,t),(mc||1e9)/1e9*(o&&px?1+(r||0):1),o,px,pct(r),V.has(t)?1:0,sp,end]);
 for(const q of Q){const z=p?.quarters?.find(z=>z.y===q.y&&z.q===q.q),W=new Set(p?.vega?.[q.y+'Q'+q.q]||[]);if(z)q.L=z.L.map(([t,r,sp,end])=>[t,nm(p.names,t),pct(r),W.has(t)?1:0,sp,end])}
 return{last:P.last,cur,past:Q}};
const sum=(q,d)=>`<div><span>S&amp;P 500</span><b>${sg(q.s,d)}</b></div><div><span><i>Portfolio </i>Lyra</span><b>${sg(q.l,d)}</b></div><div class="v"><span><i>Portfolio </i>Vega</span><b>${sg(q.v,d)}</b></div>`;
const row=(t,n,r,v,px,d,a,end,px0)=>`<a href="${url(t)}"><span class="n">${v?'<span class="star" title="Vega"></span>':''}${esc(n)}<small>${esc(t)}${end?`<i>${endTag(end)}</i>`:''}</small></span><span class="px">${px||''}</span>${spark(a,r)}<span class="rt${r<0?' m':''}">${r==null&&px0?usd(px0):sg(r,d)}</span></a>`;
const tabs=(k,on,nv,nl,note)=>`<div class="tabs" role="group" aria-label="${X('tabs')}"><button type="button" data-${k}="v" aria-pressed="${on==='v'}">Vega<small>${nv}</small></button><button type="button" data-${k}="l" aria-pressed="${on==='l'}">Lyra<small>${nl}</small></button><span>${note}</span></div>`;

// 처음에는 위쪽 일부만 보이고 끝이 흐려진다. 더보기를 누를 때마다 이어진다.
const step=()=>innerWidth<861?10:20;
const list=(A,n,k,f)=>{const cut=n<A.length;return`<div class="fold${cut?' cut':''}"><div class="rows">${A.slice(0,n).map(f).join('')}</div>${cut?`<button class="btn" type="button" data-more="${k}">${X('more')}</button>`:''}</div>`};
// Vega 잠금: 종목 이름 대신 빈 자리만 그린다(실제 자료는 넣지 않는다)
const lock=a=>`<div class="lock"><div class="rows" aria-hidden="true">${[62,48,70,55,44,66,52,73,58,49].map(w=>`<div><span><b style="width:${w}%"></b><b style="width:16%"></b></span><b style="width:64px"></b></div>`).join('')}</div>${a}</div>`;
const vg=()=>tier()>1?GATE.vega('v_ask'):GATE.plain('v_first');
const cur=()=>{const L=D.cur.L,on=cTab;$('#sum').innerHTML=D.cur.on?sum(D.cur,2):`<p>${X('begin',md(D.cur.start))}</p>`;
 $('#cur').innerHTML=tabs('c',on,10,L.length||30,X('close',md(D.last)))+(on==='v'&&tier()<3?lock(vg()):list(on==='v'?L.filter(x=>x[6]):L,on==='v'?10:cN||step(),'c',x=>row(x[0],x[1],x[5],tier()>2&&on==='l'&&x[6],x[3]?'<s>'+usd(x[3])+'</s>'+usd(x[4]):'',2,x[7],x[8],x[4])))};

const past=()=>{if(!D.past.length){$('#past').hidden=!D.cur.on;$('#pd').innerHTML='';return}const q=D.past.at(sel),on=pTab;
 $('#pd').innerHTML=`<div class="one"><h3>${qn(q.y,q.q)}</h3><div class="sum">${sum(q,1)}</div></div>`+tabs('p',on,10,q.L.length||30,'')+(!tier()?lock(GATE.login('g_past')):on==='v'&&tier()<3?lock(vg()):list(on==='v'?q.L.filter(x=>x[3]):q.L,on==='v'?10:pN||step(),'p',x=>row(x[0],x[1],x[2],tier()>2&&on==='l'&&x[3],'',1,x[4],x[5])));
 $$('.q[data-q]').forEach((b,i)=>b.setAttribute('aria-pressed',i===D.past.length+sel))};

// 막대: 자리만 만들고 place()가 분기·누적에 맞춰 높이를 옮긴다. Baseline은 분기에서 짧은 선, 누적에서 이어진 선이다.
const QQ=()=>D.cur.on?[...D.past,D.cur]:D.past;
const bars=()=>{const Q=QQ(),S=Q.length;let o='<div class="f"><div class="zero"></div></div>';
 for(let i=0;i<S;i++){const q=Q[i];if(!q){o+='<div class="q" style="pointer-events:none"></div>';continue}const now=D.cur.on&&i===Q.length-1;
  o+=`<button type="button" class="q${now?' live':''}" ${now?'data-top':'data-q="'+i+'"'} aria-label="${qn(q.y,q.q)}, Lyra ${sg(q.l,1)}, Vega ${sg(q.v,1)}, S&amp;P 500 ${sg(q.s,1)}"><i><span class="bar l"></span><span class="bar v"></span><span class="tk"></span></i><em>${i===0||q.q===1?q.y+(EN?'':'년')+'<br>':'<br>'}<u>${EN?'Q'+q.q:q.q+'분기'}</u><s>${q.q}</s></em></button>`}
 o+=`<div class="f" style="pointer-events:none"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline/></svg><span class="lb"></span><span class="lb"></span><span class="lb"></span></div>`;
 $('#bars').innerHTML=o;$('#bars').dataset.s=S;place()};
const place=()=>{const el=$('#bars'),S=+el.dataset.s,cu=mode==='c',on=el.classList.contains('on');let a={l:1,v:1,s:1};
 const V=QQ().map(q=>{if(!cu)return q;const r={};for(const k of'lvs'){a[k]*=1+q[k]/100;r[k]=(a[k]-1)*100}return r}),all=V.flatMap(q=>[q.l,q.v,q.s]),hi=Math.max(...all)*1.05,lo=Math.min(...all)*1.12,Y=x=>(hi-x)/(hi-lo)*100,z=Y(0);
 el.classList.toggle('cum',cu);$('.zero').style.top=z+'%';
 $$('#bars .live,#bars [data-q]').forEach((b,i)=>{const q=V[i];for(const k of'lv'){const e=b.querySelector('.bar.'+k),y=Y(q[k]);e.className=`bar ${k} ${q[k]>=0?'up':'dn'}`;e.style.top=(on?Math.min(y,z):z)+'%';e.style.height=on?`max(2px,${Math.abs(y-z)}%)`:'0'}b.querySelector('.tk').style.top=Y(q.s)+'%'});
 $('#bars polyline').setAttribute('points',V.map((q,i)=>(i+.5)/S*100+','+Y(q.s)).join(' '));
 const H=el.clientHeight-58,L=V.at(-1),B=[['s',0],['l',1],['v',2]].map(([k,i])=>({i,y:Y(L[k])/100*H})).sort((p,q)=>p.y-q.y||p.i-q.i);
 for(let t=0;t<30;t++)for(let i=0;i<2;i++){const g=18-(B[i+1].y-B[i].y);if(g>0){B[i].y-=g/2;B[i+1].y+=g/2}}
 const E=$$('#bars .lb');B.forEach(b=>{E[b.i].style.left=`calc(${V.length/S*100}% + 2px)`;E[b.i].style.top=b.y-9+'px';E[b.i].innerHTML=['S&amp;P 500','Lyra','Vega'][b.i]+`<b>${sg(L['slv'[b.i]],cu?1:2)}</b>`})};

// 별 지도: 가로는 시가총액(로그), 세로는 수익률. 시작 전에는 세로 자리가 뜻이 없어 흩어 놓는다. Vega 회원에게만 Vega 열 곳을 별자리로 잇는다.
const cv=$('#sky'),cx=cv.getContext('2d'),map=$('#map');let W,H,dpr,base,pts=[],links=[],hot=null,t0=0,vis=true,last=0;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,ease=x=>x<=0?0:x>=1?1:1-(1-x)**3;
const glow=(x,y,r,c,a)=>{const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.28,`rgba(${c},${a*.35})`);g.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()};
const build=()=>{const r=cv.getBoundingClientRect(),m=map.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);if(!W)return;cv.width=W*dpr;cv.height=H*dpr;
 base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;const g=base.getContext('2d');g.scale(dpr,dpr);g.fillStyle='#08090D';g.fillRect(0,0,W,H);seed=11;
 const lit=tier()>1?.55:1;
 for(let i=0,n=Math.min(30000,W*H/30);i<n;i++){const a=(rnd()-.5)*W*1.7,b=(rnd()+rnd()+rnd()-1.5)*H*.42;g.fillStyle=`rgba(${rnd()<.5?'176,192,232':'226,218,214'},${((.05+.34*rnd()**3)*lit).toFixed(3)})`;const z=.5+rnd()*.7;g.fillRect(W*.55+a*.94+b*.34,H*.5-a*.34+b*.94,z,z)}
 for(let i=0,n=W*H/(tier()>1?9000:3200);i<n;i++){g.fillStyle=`rgba(214,226,255,${(.2+.6*rnd()**2)*lit})`;g.beginPath();g.arc(rnd()*W,rnd()*H,.5+rnd()*(tier()>1?.6:1.1),0,7);g.fill()}
 for(let i=0;i<14;i++){const a=(rnd()-.5)*W*1.5,b=(rnd()-.5)*H*.22,x=W*.55+a*.94+b*.34,y=H*.5-a*.34+b*.94,q=W*.13+80,h=g.createRadialGradient(x,y,0,x,y,q);h.addColorStop(0,'rgba(120,134,178,.045)');h.addColorStop(1,'rgba(120,134,178,0)');g.fillStyle=h;g.fillRect(x-q,y-q,2*q,2*q)}
 {const h=g.createLinearGradient(0,H-150,0,H);h.addColorStop(0,'rgba(8,9,13,0)');h.addColorStop(1,'#08090D');g.fillStyle=h;g.fillRect(0,H-150,W,150)}
 $$('.ax').forEach(e=>e.remove());pts=[];links=[];if(tier()<2)return;
 const on=D.cur.on,L=D.cur.L;if(!L.length)return;const yv=L.map((x,i)=>on?x[5]??0:((i*137)%97)/97*20-10),hi=Math.max(...yv,.5),lo=Math.min(...yv,-.5),pt=44,pb=104,pl=m.width<600?34:52,pr=m.width<600?10:40,lc=L.map(x=>Math.log10(x[2])),c0=Math.min(...lc),c1=Math.max(...lc),X=c=>pl+(Math.log10(c)-c0)/(c1-c0||1)*(m.width-pl-pr),ys=[1,2,5,10,20,50,100].find(q=>(hi-lo)/q<8)||200,Y=v=>pt+(hi-v)/(hi-lo)*(m.height-pt-pb);
 const ox=m.left-r.left,oy=m.top-r.top,ax=(t,s)=>map.insertAdjacentHTML('beforeend',`<span class="ax" style="${s}">${t}</span>`);
 if(on)for(let v=Math.ceil(lo/ys)*ys;v<=hi;v+=ys){const y=Y(v);ax(v?(v<0?'−':'+')+Math.abs(v)+'%':'0%',`left:0;top:${y-10}px`);g.fillStyle=v?'rgba(166,180,214,.09)':'rgba(166,180,214,.34)';g.fillRect(ox+pl-8,oy+y,m.width-pl+8,1)}
 ax(TX.mcapax,`left:${pl+(m.width-pl)/2}px;transform:translateX(-50%);bottom:52px`);
 pts=L.map((x,i)=>({x:ox+X(x[2]),y:oy+Y(yv[i]),v:tier()>2&&x[6],d:x,i,ph:rnd()*6.3}));
 const V=pts.filter(p=>p.v);if(V.length){const inn=[V[0]],out=V.slice(1);while(out.length){let b=[1e9];for(const a of inn)out.forEach((c,j)=>{const d=Math.hypot(a.x-c.x,a.y-c.y);if(d<b[0])b=[d,a,c,j]});links.push([b[1],b[2]]);inn.push(b[2]);out.splice(b[3],1)}
  cx.font='500 14px SUIT,sans-serif';const B=[];for(const p of V){const w=cx.measureText(p.d[0]).width/dpr*dpr;for(const [dx,dy,al] of [[13,-8,'left'],[-13,-8,'right'],[13,19,'left'],[-13,19,'right'],[0,-18,'center'],[0,29,'center']]){const x0=p.x+dx-(al==='right'?w:al==='center'?w/2:0),b=[x0-2,p.y+dy-13,x0+w+2,p.y+dy+4];if(b[0]<ox||b[2]>ox+m.width||B.some(q=>q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1])||V.some(q=>q!==p&&q.x>b[0]-7&&q.x<b[2]+7&&q.y>b[1]-7&&q.y<b[3]+7))continue;B.push(b);p.lab=[p.x+dx,p.y+dy,al];break}}}};
const draw=now=>{if(!base)return;const st=still.matches,t=st?9:(now-t0)/1e3;cx.setTransform(1,0,0,1,0,0);cx.drawImage(base,0,0);cx.setTransform(dpr,0,0,dpr,0,0);
 for(const p of pts){if(p.v)continue;const k=ease((t-.15-p.i*.006)/.6);if(!k)continue;const f=st?1:.86+.14*Math.sin(t*1.3+p.ph),h=p===hot;glow(p.x,p.y,(h?26:11)*k,'176,200,255',(h?.9:.42)*f);cx.fillStyle=`rgba(236,242,255,${(tier()>2&&!h?.72:.96)*f*k})`;cx.beginPath();cx.arc(p.x,p.y,h?4:2.3,0,7);cx.fill()}
 links.forEach(([a,b],i)=>{const k=ease((t-1.1-i*.1)/.45);if(!k)return;const m=Math.hypot(b.x-a.x,b.y-a.y),g=Math.min(.4,12/m);cx.strokeStyle='rgba(201,219,255,.55)';cx.lineWidth=1.1;cx.beginPath();cx.moveTo(a.x+(b.x-a.x)*g,a.y+(b.y-a.y)*g);cx.lineTo(a.x+(b.x-a.x)*(g+(1-2*g)*k),a.y+(b.y-a.y)*(g+(1-2*g)*k));cx.stroke()});
 for(const p of pts){if(!p.v)continue;const k=ease((t-.9)/.8),f=st?1:1+.06*Math.sin(t*1.4+p.ph),h=p===hot;glow(p.x,p.y,(h?46:34)*(W<861?.6:1)*f*k,'140,178,255',.55);glow(p.x,p.y,13*f*k,'220,232,255',.95);cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,3.7*k+.1,0,7);cx.fill();if(p.lab){cx.font='500 14px SUIT,sans-serif';cx.textAlign=p.lab[2];cx.fillStyle=`rgba(226,235,255,${k})`;cx.fillText(p.d[0],p.lab[0],p.lab[1])}}};
const loop=n=>{if(vis&&!document.hidden&&n-last>30){last=n;draw(n)}requestAnimationFrame(loop)};
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
const near=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,d=e.pointerType==='touch'?34:26;for(const p of pts){const q=Math.hypot(p.x-x,p.y-y)-(p.v?5:0);if(q<d){d=q;b=p}}return b};
const tip=p=>{hot=p;const T=$('#tip');map.style.cursor=p?'pointer':'';if(!p){T.style.opacity=0;return}T.innerHTML=`<b>${esc(p.d[1])}</b>${esc(p.d[0])}${D.cur.on?' '+sg(p.d[5]):''}`;const r=cv.getBoundingClientRect(),m=map.getBoundingClientRect(),x=p.x-(m.left-r.left),y=p.y-(m.top-r.top);T.style.left=Math.max(0,Math.min(m.width-T.offsetWidth,x-T.offsetWidth/2))+'px';T.style.top=(y-T.offsetHeight-14<0?y+16:y-T.offsetHeight-14)+'px';T.style.opacity=1;if(still.matches)draw(0)};
map.addEventListener('pointermove',e=>e.pointerType!=='touch'&&tip(near(e)));map.addEventListener('pointerleave',()=>tip(null));
map.addEventListener('click',e=>{const p=near(e);if(!p||e.target.closest('button'))return;if(hot===p&&e.pointerType!=='touch'||hot===p&&hot.tapped){const a=document.createElement('a');a.href=url(p.d[0]);a.click()}pts.forEach(q=>q.tapped=false);p.tapped=true;tip(p)});

const all=()=>{$('#tt').textContent=qn(D.cur.y,D.cur.q);$('#gate').innerHTML=tier()===1?GATE.open('l_now'):tier()?'':GATE.login('g_now');hot=null;$('#tip').style.opacity=0;cur();past();bars();build();t0=performance.now();draw(t0)};
const load=async()=>{let d,p;try{d=await call('/pf/now');if(d.error)throw 0;p=d.ready&&d.tier?await call('/pf/past'):null}catch{$('#sum').innerHTML='';return fail($('#fail'),'fail','retry',()=>location.reload())}
 setTier(d.tier||0);if(!d.ready){$('#tt').textContent=X('thisq');$('#sum').innerHTML='';return fail($('#fail'),'prep')}
 GATE.set(d.askMail,t=>{scrollTo({top:0,behavior:still.matches?'auto':'smooth'});load()});D=shape(d,p);cTab=TIER>2?'v':'l';if(TIER<3)pTab='l';if(!load.c){load.c=1;countdown(d.pub.cur.end,a=>['#cd','#ch','#cm','#cs'].forEach((s,i)=>$(s).textContent=a[i]))}
 document.body.dataset.state='ok';all()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!D)return;const d=b.dataset;
 if(d.c){cTab=d.c;cur()}
 else if(d.p){pTab=d.p;past()}
 else if(d.more==='c'){cN=(cN||step())+40;cur()}
 else if(d.more==='p'){pN=(pN||step())+40;past()}
 else if(d.mode){mode=d.mode;$$('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));place()}
 else if(d.q!=null){sel=d.q-D.past.length;pN=0;past()}
 else if('top' in d)scrollTo({top:0,behavior:still.matches?'auto':'smooth'})});
{let w=innerWidth,rz;addEventListener('resize',()=>{if(innerWidth===w||!D)return;w=innerWidth;clearTimeout(rz);rz=setTimeout(()=>{bars();cur();past();build();draw(performance.now())},120)})}
Promise.all([load(),document.fonts?.load?.('500 14px SUIT','LSCC').catch(()=>{})]).then(()=>{if(!D)return;build();draw(performance.now());
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();$('#bars').classList.add('on');place()}},{threshold:.3}).observe($('#bars'));if(!still.matches)requestAnimationFrame(loop)});
}
