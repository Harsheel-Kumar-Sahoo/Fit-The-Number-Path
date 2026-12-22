const $=s=>document.querySelector(s),app=$('#app'),say=t=>$('#msg').textContent=t;
const h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const btn=(t,f,c='')=>h('button',{textContent:t,onclick:f,className:c,type:'button'});
const add=(html,p=app)=>{const d=h('div',{innerHTML:html});p.append(d);return d};
let done=0;try{done=+localStorage.fnp||0}catch{}
const finish=n=>{done=Math.max(done,n);try{localStorage.fnp=done}catch{}};
const num=(i,w,zig,ht=w)=>{const b=ht-1-(i/w|0),c=i%w;return b*w+(zig&&b%2?w-c:c+1)};
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const norm=c=>{const x=Math.min(...c.map(q=>q[0])),y=Math.min(...c.map(q=>q[1]));return c.map(q=>[q[0]-x,q[1]-y,q[2]]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const turn=c=>norm(c.map(([x,y,v])=>[-y,x,v]));

const dlg=document.body.appendChild(h('dialog'));
const pop=(title,...k)=>{dlg.replaceChildren(h('h2',{textContent:title}),...k);dlg.open||dlg.showModal()};
const cheer=t=>pop('Well done!',h('div',{innerHTML:'<svg width="90" height="90" viewBox="0 0 24 24" fill="#F2C94C" stroke="#1F3F52"><path d="M12 2l3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z"/></svg>'}),h('p',{textContent:t}),btn('Keep going',()=>dlg.close()));
const arrow=flip=>`<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"${flip?' style="transform:scaleX(-1)"':''}><path d="M20 12a8 8 0 1 1-3-6M18 1v6h-6"/></svg>`;
function puzzle(root,W,zig,pieces,win,H=W){
 const target=[...Array(W*H)].map((_,i)=>num(i,W,zig,H));let P,sel,hand=0,moved,g;
 const start=()=>{P=shuffle(pieces).map(p=>{let c=norm(p.map(i=>[i%W,i/W|0,target[i]])),r=Math.random()*4|0;for(let k=0;k<r;k++)c=turn(c);return{c,r,at:null}});sel=null;say('Drag a piece to the chart. Tap a piece to turn it. 1 goes bottom-left.');draw()};
 const owner=i=>P.find(p=>p.at&&p.at.some(q=>q[0]==i));
 const good=p=>p.r%4==0&&p.at.every(([j,v])=>target[j]==v);
 const fits=(p,k,i)=>{const[hx,hy]=p.c[k],at=p.c.map(([x,y,v])=>{const X=i%W+x-hx,Y=(i/W|0)+y-hy;return X<0||Y<0||X>=W||Y>=H||target[Y*W+X]>pieces.flat().length||(owner(Y*W+X)||p)!=p?null:[Y*W+X,v]});return at.includes(null)?null:at};
 function check(p){draw();if(P.every(q=>q.at&&good(q))){say('You rebuilt the whole number path!');cheer('You rebuilt the whole number path!');win&&win()}else say(good(p)?`The numbers follow the path. ${P.filter(q=>q.at).length} of ${P.length} placed.`:'Orange squares do not follow the path yet. Drag or turn that piece.')}
 function place(p,k,i){const at=fits(p,k,i);if(!at){draw();return say('It does not fit there. Try another square or turn it.')}p.at=at;sel=null;check(p)}
 const spin=(v,r)=>h('span',{textContent:v,style:`transform:rotate(${r*90}deg)`});
 const shape=(p,s)=>{const d=h('div',{className:'pc'});d.style.gridAutoColumns=d.style.gridAutoRows=s+'px';p.c.forEach(([x,y,v])=>{const c=h('i',{},spin(v,p.r));c.style.gridArea=`${y+1}/${x+1}`;d.append(c)});return d};
 function menu(p){const view=h('div',{className:'tray'},shape(p,44));
  const go=d=>{for(let i=0;i<(d+4)%4;i++)p.c=turn(p.c);p.r=(p.r+d+4)%4;p.at=null;draw();menu(p)};
  const a=btn('',()=>go(-1)),c=btn('',()=>go(1));a.innerHTML=arrow()+'<br>Anticlockwise 90°';c.innerHTML=arrow(1)+'<br>Clockwise 90°';
  a.firstChild.style.transform='scaleX(-1)';c.firstChild.style.transform='';
  pop('Turn this piece',view,a,c,h('br'),btn('Done',()=>dlg.close()),btn('Place with keyboard',()=>{dlg.close();p.at=null;sel=p;hand=0;draw();say('Tab to a square and press Enter. The first square of the piece goes there.')}))}
 function drag(e,p,k){moved=false;const sx=e.clientX,sy=e.clientY,s=g.firstChild.offsetWidth;let ghost,cell;
  const under=u=>{const t=document.elementFromPoint(u.clientX,u.clientY)?.closest('[data-i]');return t&&g.contains(t)?+t.dataset.i:null};
  const move=u=>{if(!ghost){if(Math.hypot(u.clientX-sx,u.clientY-sy)<8)return;moved=true;ghost=h('div',{className:'ghost'});p.c.forEach(([x,y,v])=>{const d=h('div',{},spin(v,p.r));d.style.cssText=`left:${(x-p.c[k][0])*s}px;top:${(y-p.c[k][1])*s}px;width:${s}px;height:${s}px`;ghost.append(d)});document.body.append(ghost)}
   ghost.style.transform=`translate(${u.clientX-s/2}px,${u.clientY-s/2}px)`;cell=under(u);[...g.children].forEach(c=>c.classList.remove('hov'));if(cell!=null)fits(p,k,cell)?.forEach(([j])=>g.children[j].classList.add('hov'))};
  const end=u=>{removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(!ghost)return;ghost.remove();if(u.type=='pointercancel')return draw();const i=under(u);if(i==null){p.at=null;draw()}else place(p,k,i)};
  addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)}
 function draw(){g=h('div',{className:'grid'});g.style.setProperty('--n',W);
  for(let i=0;i<W*H;i++){const o=owner(i),b=btn('',()=>{if(moved)return moved=false;if(sel)return place(sel,hand,i);o?menu(o):say('Drag a piece here.')});b.dataset.i=i;if(target[i]>pieces.flat().length){b.style.visibility='hidden';b.disabled=true}b.setAttribute('aria-label',`row ${(i/W|0)+1}, column ${i%W+1}`);
   if(o){const k=o.at.findIndex(q=>q[0]==i),v=o.at[k][1];b.append(spin(v,o.r));b.className=target[i]==v&&o.r%4==0?'f drag':'bad drag';b.setAttribute('aria-label','placed '+v);b.onpointerdown=e=>drag(e,o,k);
    const edge=(j,s)=>{if(owner(j)!=o)b.style['border'+s]='3px solid #1F3F52'};edge(i%W?i-1:-1,'Left');edge(i%W<W-1?i+1:-1,'Right');edge(i-W,'Top');edge(i+W,'Bottom')}
   g.append(b)}
  const tray=h('div',{className:'tray scroll'});
  P.filter(p=>!p.at).forEach(p=>{const d=shape(p,34);if(p==sel)d.classList.add('sel');[...d.children].forEach((c,k)=>{c.className='drag';c.onpointerdown=e=>drag(e,p,k)});d.tabIndex=0;d.setAttribute('role','button');d.setAttribute('aria-label','piece with '+p.c.map(q=>q[2]).join(', '));d.onclick=()=>{if(moved)return moved=false;menu(p)};d.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();menu(p)}};tray.append(d)});
  root.replaceChildren(g,h('div',{},btn('Hint',()=>{const p=P.find(p=>!p.at||!good(p));if(!p)return;const v=Math.min(...p.c.map(q=>q[2]));say(`Look for where ${v} belongs. ${v>1?v-1+' comes just before it.':'It is bottom-left.'}`)}),btn('Restart',start)),tray)}
 start();return{solve(){P.forEach(p=>{while(p.r%4){p.c=turn(p.c);p.r++}p.at=p.c.map(q=>[target.indexOf(q[2]),q[2]])});check(P[0])}}}

const mini=(cells,col)=>{const c=norm(cells.map(i=>[i%10,i/10|0]));return `<svg width="60" height="60" viewBox="0 0 5 5">${c.map(([x,y])=>`<rect x="${x}" y="${y}" width="1" height="1" fill="${col}" stroke="#1F3F52" stroke-width=".1"/>`).join('')}</svg>`};
const COL=['#FBF8DC','#E1F2FA','#f9c6d8','#d9e68a','#F2C94C','#c9b8f0','#ffc99d','#bfe8cd'];
const pages={
home(){add(`<h1>Fit the Number Path</h1><h3>A hundred numbers are waiting to find their places!</h3><p>Tap a shape and watch it jump.</p><div class="hero">${[...Array(100)].map((_,c)=>{const k=PIECES.A.findIndex(p=>p.includes(c)),e=(o,x)=>x&&PIECES.A[k].includes(c+o)?'':'b';return `<button type="button" data-p="${k}" class="${[e(-10,c>9)&&'t',e(10,c<90)&&'u',e(-1,c%10)&&'l',e(1,c%10<9)&&'r'].filter(Boolean).join(' ')}" style="background:${COL[k%8]}">${num(c,10,1)}</button>`}).join('')}</div><div class="cards">${[['learn','Learn','Meet pentominoes and the two paths'],['missions','Missions','Build, turn and mirror'],['challenge','Challenge','Fill, find and predict'],['try','Try It','Make a puzzle for a friend']].map((c,k)=>`<a href="#${c[0]}">${mini(PIECES.A[k*4+1],COL[k+2])}<b>${c[1]}</b>${c[2]}</a>`).join('')}</div>`)},
learn(){
 add(`<h2>1. What is a pentomino?</h2><p>A pentomino is a shape made of <b>5 equal squares</b>. Each square shares a full side with another one. "Penta" means five.</p><div class="tray">${[0,4,8].map((k,j)=>mini(PIECES.A[k],COL[j+2])).join('')}</div><p>Squares that touch only at corners do not count.</p><h3>Now you make one! Tap 5 squares.</h3>`);let s=new Set;const g=h('div',{className:'grid'}),after=h('div',{className:'box',hidden:true});g.style.setProperty('--n',5);
 const reset=()=>{s.clear();after.hidden=true;[...g.children].forEach(b=>b.className='');say('0 of 5 squares')};
 for(let i=0;i<25;i++){const b=btn('',()=>{if(s.has(i))return say('Press Make another to start again.');if(s.size==5)return;if(s.size&&![...s].some(j=>Math.abs(i%5-j%5)+Math.abs((i/5|0)-(j/5|0))==1))return say('Squares must share a side.');s.add(i);b.className='fill';after.hidden=s.size<5;say(s.size==5?'Yay! You have made it!':s.size+' of 5 squares')});b.setAttribute('aria-label','square '+(i+1));g.append(b)}
 after.append(h('h3',{textContent:'Yay! You have made it! 20 pentominoes make 100 squares.'}),btn('Make another',reset));
 app.append(g,btn('Clear',reset),after);
 add('<h2>2. Walk the two paths</h2><p>Pick a path. Then tap 1, 2, 3 and keep going to 23.</p>');const w=h('div');app.append(w);
 const walk=zig=>{let next=1;const g=h('div',{className:'grid'});g.style.setProperty('--n',10);for(let i=0;i<100;i++){const v=num(i,10,zig),b=btn(v,()=>{if(v!=next)return say(`Find ${next} next.`);b.className='good';next++;say(v==11?(zig?'Zigzag: 11 is above 10.':'Row by row: 11 is above 1.'):v==23?'You followed the pattern!':'Good. What comes next?')});g.append(b)}w.replaceChildren(g)};
 app.append(w);w.before(btn('Zigzag',()=>walk(1)),btn('Row by row',()=>walk(0)));walk(1);
 add('<div class="box"><h3>Use the pattern</h3><p>A piece shows 36, 37, 38. In zigzag that row goes right to left. In row by row it goes left to right.</p><h3>Be a careful puzzler</h3><p>1. Cut only along thick outlines.<br>2. Keep the numbered side up.<br>3. Place pieces gently.<br>4. Turn a piece if it does not fit. Never flip it.<br>5. Use every piece exactly once.</p></div><a class="btn" href="#missions">Start the missions</a>')},
missions(){
 const lock=n=>done>=n?'':' disabled';add('<h2>Missions</h2>');const bar=h('div'),m=h('div');app.append(bar,m,btn('Teacher: unlock all',()=>{finish(3);show()}));
 const one=()=>{m.innerHTML='<h3>Rebuild the chart</h3><p>Drag pieces onto the chart. Tap a piece to turn it.</p>';const a=h('div'),get=z=>{window.game=puzzle(a,10,z,PIECES[z?'A':'B'],()=>{finish(1);tabs()})};m.append(btn('Template A: zigzag',()=>get(1)),btn('Template B: row by row',()=>get(0)),a);get(1)};
 const two=()=>{m.innerHTML='<h3>Turn it 90 degrees clockwise</h3>';const L=[[1,0],[1,1],[1,2],[1,3],[2,3]],T=[[1,1],[2,1],[3,1],[2,2],[2,3]];let right=0;
  [['L',L,[2,3,4]],['T',T,[1,2]]].forEach(([nm,base,ts])=>ts.forEach(k=>{let c=norm(base);for(let i=0;i<k;i++)c=turn(c);const want=c.map(q=>q[0]+','+q[1]).join(';'),s=new Set;
   const d=add(`<p><b>${nm} shape after ${k} turn${k>1?'s':''}.</b> Start shape:</p>`,m),grid=(tap,cells)=>{const g=h('div',{className:'grid'});g.style.cssText='--n:5;max-width:220px';for(let i=0;i<25;i++){const b=btn('',()=>tap&&tap(i,b),cells?.some(q=>q[1]*5+q[0]==i)?'fill':'');b.disabled=!tap;b.setAttribute('aria-label','square '+(i+1));g.append(b)}d.append(g)};
   grid(null,base);grid((i,b)=>{s.has(i)?s.delete(i):s.add(i);b.className=s.has(i)?'fill':''});
   let ok;d.append(btn('Check',()=>{const u=s.size&&norm([...s].map(i=>[i%5,i/5|0])).map(q=>q[0]+','+q[1]).join(';');if(u!=want)return say('Not yet. Turn the start shape like a clock hand.');if(!ok){ok=1;right++}say(`Correct! ${right} of 5 drawn.`)}))}));
  add('<p><b>After four turns, does the piece return to its start?</b></p>',m);m.append(btn('Yes',()=>{if(right<5)return say('Yes! Now finish all 5 drawings to unlock Mission 3.');say('Yes! Mission 3 is open.');finish(2);tabs()}),btn('No',()=>say('Try it: count four quarter turns.')))};
 const three=()=>{m.innerHTML='<h3>Turn or mirror?</h3>';const L=['.#...','.#...','.#...','.##..','.....'],ok=new Set;
  [['A',L,['.....','####.','#....','.....','.....'],'TURN'],['B',L,['..#..','..#..','..#..','.##..','.....'],'MIRROR'],['C',['.....','.###.','..#..','..#..','.....'],['.....','...#.','.###.','...#.','.....'],'TURN']].forEach(([id,a,b,ans])=>{
   const pic=r=>`<svg width="110" height="110" viewBox="0 0 5 5">${r.join('').split('').map((c,i)=>`<rect x="${i%5}" y="${i/5|0}" width="1" height="1" fill="${c=='#'?'#ee6c9c':'#fff'}" stroke="#1F3F52" stroke-width=".04"/>`).join('')}</svg>`;
   const d=add(`<p><b>Pair ${id}</b></p>${pic(a)} ${pic(b)}<br>`,m);['TURN','MIRROR'].forEach(x=>d.append(btn(x,()=>{if(x!=ans)return say(ans=='TURN'?'Look again. Turning the first shape can make the second.':'Look again. No turn works: left and right are swapped.');ok.add(id);say(`Correct! ${ok.size} of 3.`);if(ok.size==3)finish(3)})))})};
 const tabs=()=>{bar.innerHTML='';[one,two,three].forEach((f,i)=>{const b=btn('Mission '+(i+1),f);b.disabled=done<i;bar.append(b)})};tabs();one()},
challenge(){
 const fields=(title,list)=>{const d=add(title);const F=list.map(([l,a])=>{const i=h('input',{inputMode:'numeric',size:4,ariaLabel:l});d.append(h('label',{},l+' ',i),' ');return[i,a]});d.append(h('br'),btn('Check',()=>{let n=0;F.forEach(([i,a])=>{const ok=i.value.trim()==a;n+=ok;i.style.background=ok?'#bfe8cd':i.value?'#ffc99d':''});if(n==F.length)cheer('You solved it! Every answer is correct.');say(n==F.length?'All correct!':`${n} of ${F.length} correct. Count one more or one less, and watch the turns.`)}),btn('Clear',()=>F.forEach(([i])=>{i.value='';i.style.background=''})))};
 add('<h2>1. Follow the zigzag</h2><p>Fill the gaps. Then tap the squares in order from 1 to 20. This grid starts at the top.</p>');let next=1;const g=h('div',{className:'grid'});g.style.setProperty('--n',5);const gaps=[4,8,15,19],inputs=[];
 [1,2,3,4,5,10,9,8,7,6,11,12,13,14,15,20,19,18,17,16].forEach(v=>{const gap=gaps.includes(v),b=btn(gap?'?':v,()=>{if(gap&&b.textContent=='?'){const a=prompt('Which number goes here?');if(a===null)return;if(a!=v)return say('Not yet. Check the number before it and the row direction.');b.textContent=v;b.className='';if(![...g.children].some(c=>c.textContent=='?'))cheer('You filled every gap!');return say('Correct!')}if(v!=next)return say(`Trace ${next} next.`);b.className='good';if(v==20)cheer('You traced the zigzag from 1 to 20!');say(v==20?'Path traced from 1 to 20!':'Keep tracing.');next++},gap?'gap':'');g.append(b)});app.append(g,btn('Restart',()=>show()));
 fields('<h2>2. Number detectives</h2><p>On the zigzag path.</p>',[10,11,50].flatMap(n=>[['Before '+n,n-1],['After '+n,n+1]]));
 fields('<h2>3. Predict the next row</h2><p>31 is at the right end. Move left. Write the next four: 31,</p>',[32,33,34,35].map((v,i)=>['Next '+(i+1),v]));
 add('<p>Explain your pattern:</p><textarea aria-label="Explain your pattern"></textarea>');
 add('<h2>Partner check</h2><p>Point to any number on your chart. Your partner says the number before and after it.</p><h2>Talk about it</h2>'+['How did the number path help you decide where a piece belonged?','How is the zigzag pattern different from the row-by-row pattern?','How can you use the number pattern when you get stuck?'].map(q=>`<p>${q}</p><textarea aria-label="${q}"></textarea>`).join('')+'<div class="box"><h3>Word bank</h3>pattern, rule, predict, zigzag, row, grid, path, clue</div><a class="btn" href="#try">Make a mini number path</a>')},
try(q){
 const w=h('div',{className:'stone'});app.append(w);
 const cells=(n,W)=>{const H=Math.ceil(n/W);return[...Array(W*H).keys()].filter(i=>num(i,W,1,H)<=n)};
 const m=/^([a-t]{10,100})(?:-(\d+))?$/.exec(q||''),mw=+(m?.[2]||5);
 if(m&&m[1].length%5==0&&mw>=2&&mw<=10){const n=m[1].length,g={},at=cells(n,mw);[...m[1]].forEach((c,k)=>(g[c]??=[]).push(at[k]));add(`<h2>Stepping-stone puzzle</h2><p>Rebuild 1 to ${n} in a zigzag from the bottom-left.</p><a class="btn" href="#try">Make my own</a>`,w);const a=h('div');w.append(a);window.game=puzzle(a,mw,1,Object.values(g),0,Math.ceil(n/mw));return}
 add('<h2>Make a mini number path</h2><p>Choose the last number. Pick a shape letter, then tap squares to cut your puzzle.</p>',w);
 const pick=h('input',{type:'number',min:10,max:100,step:5,value:25}),slide=h('input',{type:'range',min:2,max:10,value:5}),size=h('b'),area=h('div');
 w.append(h('label',{},'Last number (n): ',pick),h('div',{},h('label',{},'Columns: ',slide),' ',size),area);
 const make=()=>{const n=+pick.value,W=+slide.value;if(!(n>=10&&n<=100&&n%5==0)){area.replaceChildren();size.textContent='';return say('Type a multiple of 5 from 10 to 100.')}
  const H=Math.ceil(n/W),at=cells(n,W);size.textContent=`${H} rows × ${W} columns`;say('');let cur='a';const cut=Array(W*H).fill('a'),bar=h('div'),g=h('div',{className:'grid'}),out=h('div');g.style.setProperty('--n',W);
  [...'abcdefghijklmnopqrst'.slice(0,Math.min(20,Math.max(5,n/4|0)))].forEach((c,k)=>bar.append(btn(c.toUpperCase(),()=>{cur=c;[...bar.children].forEach((b,i)=>b.className=i==k?'on':'')},k?'':'on')));
  const paint=()=>[...g.children].forEach((b,i)=>{b.style.background=COL[(cut[i].charCodeAt()-97)%8];const v=num(i,W,1,H);b.textContent=v+' '+cut[i].toUpperCase();if(v>n){b.style.visibility='hidden';b.disabled=true}});
  for(let i=0;i<W*H;i++)g.append(btn('',()=>{cut[i]=cur;out.replaceChildren();paint()}));paint();
  const done=()=>{const ids=[...new Set(at.map(i=>cut[i]))];if(ids.length<3)return say('Make at least 3 shapes.');for(const id of ids){const all=at.filter(i=>cut[i]==id),seen=[all[0]];for(const a of seen)all.forEach(j=>{if(!seen.includes(j)&&Math.abs(a%W-j%W)+Math.abs((a/W|0)-(j/W|0))==1)seen.push(j)});if(seen.length<all.length)return say(`Shape ${id.toUpperCase()} is in separate parts. Join it up.`)}
   const code=at.map(i=>cut[i]).join('')+'-'+W,u=location.href.split('#')[0]+'#try='+code,link=h('input',{readOnly:true,value:u,ariaLabel:'Puzzle link',hidden:true,style:'width:100%'});
   out.replaceChildren(btn('Open my puzzle',()=>location.hash='try='+code),btn('Share my puzzle',()=>{link.hidden=false;link.select();const no=()=>say('Copy the link shown below.');navigator.clipboard?navigator.clipboard.writeText(u).then(()=>say('Link copied!'),no):no()}),link);say('Your puzzle is ready!')};
  area.replaceChildren(bar,g,btn('My puzzle is ready',done),btn('Start again',make),out)};
 pick.oninput=slide.oninput=make;make()},
downloads(){add('<h2>Downloads</h2><p><a class="btn" download href="downloads/chapter.pdf">Chapter PDF</a> <a class="btn" download href="downloads/templates.pdf">Cut-out templates A and B</a></p><h3>Blank 5 by 5 grid</h3><svg viewBox="-1 -1 52 52" style="width:100%;max-width:420px" fill="none" stroke="#1F3F52" stroke-width=".3">'+[...Array(25)].map((_,i)=>`<rect x="${i%5*10}" y="${(i/5|0)*10}" width="10" height="10"/>`).join('')+'</svg>');app.append(btn('Print this page',()=>print()))}};
app.addEventListener('click',e=>{const b=e.target.closest('.hero button');if(!b)return;[...b.parentNode.children].forEach(c=>{c.classList.remove('hop');if(c.dataset.p==b.dataset.p){c.offsetWidth;c.classList.add('hop')}})});
function show(){const[p,q]=location.hash.slice(1).split('=');app.replaceChildren();say('');dlg.close();(pages[p]||pages.home)(q);document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash=='#'+p))}
addEventListener('hashchange',()=>{show();scrollTo(0,0)});show();
const menu=$('#menu'),nav=$('#nav'),openNav=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>openNav(!nav.classList.contains('open'));
nav.onclick=e=>{if(e.target.closest('a'))openNav(false)};
addEventListener('keydown',e=>{if(e.key=='Escape'&&nav.classList.contains('open')){openNav(false);menu.focus()}});
