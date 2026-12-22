const $=s=>document.querySelector(s),app=$('#app'),say=t=>$('#msg').textContent=t;
const h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const btn=(t,f,c='')=>h('button',{textContent:t,onclick:f,className:c,type:'button'});
const add=(html,p=app)=>{const d=h('div',{innerHTML:html});p.append(d);return d};
let done=0;try{done=+localStorage.fnp||0}catch{}
const finish=n=>{done=Math.max(done,n);try{localStorage.fnp=done}catch{}};
const num=(i,n,zig)=>{const b=n-1-(i/n|0),c=i%n;return b*n+(zig&&b%2?n-c:c+1)};
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const norm=c=>{const x=Math.min(...c.map(q=>q[0])),y=Math.min(...c.map(q=>q[1]));return c.map(q=>[q[0]-x,q[1]-y,q[2]]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const turn=c=>norm(c.map(([x,y,v])=>[-y,x,v]));

function puzzle(root,n,zig,pieces,win){
 const target=[...Array(n*n)].map((_,i)=>num(i,n,zig));let P,sel,hand;
 const start=()=>{P=shuffle(pieces).map(p=>{let c=norm(p.map(i=>[i%n,i/n|0,num(i,n,zig)])),r=Math.random()*4|0;for(let k=0;k<r;k++)c=turn(c);return{c,r,at:null}});sel=null;say('Find the piece with 1. It goes bottom-left.');draw()};
 const owner=i=>P.find(p=>p.at&&p.at.some(q=>q[0]==i));
 function place(i){
  const o=owner(i);if(o){o.at=null;sel=o;hand=0;say('Piece picked up.');return draw()}
  if(!sel)return say('Tap a piece first.');
  const [hx,hy]=sel.c[hand],at=sel.c.map(([x,y,v])=>{const X=i%n+x-hx,Y=(i/n|0)+y-hy;return X<0||Y<0||X>=n||Y>=n?null:[Y*n+X,v]});
  if(at.some(q=>!q||owner(q[0])))return say('It does not fit there. Try another square or turn it.');
  sel.at=at;const ok=at.every(([j,v])=>target[j]==v)&&sel.r%4==0;sel=null;
  const count=P.filter(p=>p.at).length,all=P.every(p=>p.at&&p.r%4==0&&p.at.every(([j,v])=>target[j]==v));
  say(all?'You rebuilt the whole number path!':ok?`The numbers follow the path. ${count} of ${P.length} placed.`:'Check the orange squares. Tap one to pick the piece up.');draw();if(all&&win)win()}
 const rotate=()=>{if(!sel)return say('Tap a piece first.');const v=sel.c[hand][2];sel.c=turn(sel.c);sel.r++;hand=sel.c.findIndex(q=>q[2]==v);say('Turned 90 degrees clockwise.');draw()};
 const spin=(v,r)=>h('span',{textContent:v,style:`transform:rotate(${r*90}deg)`});
 function draw(){
  const g=h('div',{className:'grid'});g.style.setProperty('--n',n);
  for(let i=0;i<n*n;i++){const o=owner(i),b=btn('',()=>place(i));b.dataset.i=i;b.setAttribute('aria-label',`row ${(i/n|0)+1}, column ${i%n+1}`);
   if(o){const v=o.at.find(q=>q[0]==i)[1];b.append(spin(v,o.r));b.className=target[i]==v&&o.r%4==0?'f':'bad';b.setAttribute('aria-label','placed '+v);
    const e=(j,s)=>{if(owner(j)!=o)b.style['border'+s]='3px solid #1F3F52'};e(i%n?i-1:-1,'Left');e(i%n<n-1?i+1:-1,'Right');e(i-n,'Top');e(i+n,'Bottom')}
   g.append(b)}
  const tray=h('div',{className:'tray'});
  P.filter(p=>!p.at).forEach(p=>{const d=h('div',{className:'pc'+(p==sel?' sel':'')});p.c.forEach(([x,y,v],k)=>{const b=btn('',()=>{sel=p;hand=k;draw()},p==sel&&k==hand?'h':'');b.append(spin(v,p.r));b.setAttribute('aria-label','piece square '+v);b.style.gridArea=`${y+1}/${x+1}`;
    b.onpointerdown=e=>{const sx=e.clientX,sy=e.clientY;addEventListener('pointerup',u=>{if(Math.hypot(u.clientX-sx,u.clientY-sy)<12)return;const t=document.elementFromPoint(u.clientX,u.clientY)?.closest('[data-i]');if(t&&root.contains(t)){sel=p;hand=k;place(+t.dataset.i)}},{once:true})};d.append(b)});tray.append(d)});
  root.replaceChildren(g,h('div',{},btn('Turn piece',rotate),btn('Hint',()=>{const p=sel||P.find(p=>!p.at||p.at.some(([j,v])=>target[j]!=v));if(!p)return;const v=Math.min(...p.c.map(q=>q[2]));say(`Look for where ${v} belongs. ${v>1?v-1+' comes just before it.':'It is bottom-left.'}`)}),btn('Restart',start)),tray)}
 root.onkeydown=e=>{if(e.key=='r')rotate()};start();return{solve(){P.forEach(p=>{while(p.r%4){p.c=turn(p.c);p.r++}p.at=p.c.map(q=>[target.indexOf(q[2]),q[2]])});const l=P.pop();sel=l;const i=l.at[0][0];l.at=null;hand=0;P.push(l);place(i)}}}

const pages={
home(){add(`<h1>Fit the Number Path</h1><h3>A hundred numbers are waiting to find their places!</h3><div class="cards">${[['learn','Learn','Meet pentominoes and the two paths'],['missions','Missions','Build, turn and mirror'],['challenge','Challenge','Fill, find and predict'],['try','Try It','Make a puzzle for a friend']].map(c=>`<a href="#${c[0]}"><b>${c[1]}</b>${c[2]}</a>`).join('')}</div>`)},
learn(){
 add('<h2>1. Make a pentomino</h2><p>Tap 5 squares that join side to side.</p>');let s=new Set;const g=h('div',{className:'grid'});g.style.setProperty('--n',5);
 for(let i=0;i<25;i++){const b=btn('',()=>{if(s.has(i)){s.delete(i);b.className=''}else{if(s.size==5)return say('A pentomino has exactly 5 squares.');if(s.size&&![...s].some(j=>Math.abs(i%5-j%5)+Math.abs((i/5|0)-(j/5|0))==1))return say('Squares must share a side.');s.add(i);b.className='fill'}say(s.size==5?'A pentomino! 20 of these make 100 squares.':s.size+' of 5 squares')});b.setAttribute('aria-label','square '+(i+1));g.append(b)}
 app.append(g,btn('Clear',()=>show()));
 add('<h2>2. Walk the two paths</h2><p>Pick a path. Then tap 1, 2, 3 and keep going to 23.</p>');const w=h('div');app.append(w);
 const walk=zig=>{let next=1;const g=h('div',{className:'grid'});g.style.setProperty('--n',10);for(let i=0;i<100;i++){const v=num(i,10,zig),b=btn(v,()=>{if(v!=next)return say(`Find ${next} next.`);b.className='good';next++;say(v==11?(zig?'Zigzag: 11 is above 10.':'Row by row: 11 is above 1.'):v==23?'You followed the pattern!':'Good. What comes next?')});g.append(b)}w.replaceChildren(g)};
 app.append(w);w.before(btn('Zigzag',()=>walk(1)),btn('Row by row',()=>walk(0)));walk(1);
 add('<div class="box"><h3>Use the pattern</h3><p>A piece shows 36, 37, 38. In zigzag that row goes right to left. In row by row it goes left to right.</p><h3>Be a careful puzzler</h3><p>1. Cut only along thick outlines.<br>2. Keep the numbered side up.<br>3. Place pieces gently.<br>4. Turn a piece if it does not fit. Never flip it.<br>5. Use every piece exactly once.</p></div><a class="btn" href="#missions">Start the missions</a>')},
missions(){
 const lock=n=>done>=n?'':' disabled';add('<h2>Missions</h2>');const bar=h('div'),m=h('div');app.append(bar,m,btn('Teacher: unlock all',()=>{finish(3);show()}));
 const one=()=>{m.innerHTML='<h3>Rebuild the chart</h3><p>Tap a piece square, then tap where that square goes. Or drag it. Press Turn (or R) to rotate.</p>';const a=h('div'),get=z=>{window.game=puzzle(a,10,z,PIECES[z?'A':'B'],()=>{finish(1);tabs()})};m.append(btn('Template A: zigzag',()=>get(1)),btn('Template B: row by row',()=>get(0)),a);get(1)};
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
 const fields=(title,list)=>{const d=add(title);const F=list.map(([l,a])=>{const i=h('input',{inputMode:'numeric',size:4,ariaLabel:l});d.append(h('label',{},l+' ',i),' ');return[i,a]});d.append(h('br'),btn('Check',()=>{let n=0;F.forEach(([i,a])=>{const ok=i.value.trim()==a;n+=ok;i.style.background=ok?'#bfe8cd':i.value?'#ffc99d':''});say(n==F.length?'All correct!':`${n} of ${F.length} correct. Count one more or one less, and watch the turns.`)}),btn('Clear',()=>F.forEach(([i])=>{i.value='';i.style.background=''})))};
 add('<h2>1. Follow the zigzag</h2><p>Fill the gaps. Then tap the squares in order from 1 to 20. This grid starts at the top.</p>');let next=1;const g=h('div',{className:'grid'});g.style.setProperty('--n',5);const gaps=[4,8,15,19],inputs=[];
 [1,2,3,4,5,10,9,8,7,6,11,12,13,14,15,20,19,18,17,16].forEach(v=>{const gap=gaps.includes(v),b=btn(gap?'?':v,()=>{if(gap&&b.textContent=='?'){const a=prompt('Which number goes here?');if(a===null)return;if(a!=v)return say('Not yet. Check the number before it and the row direction.');b.textContent=v;return say('Correct!')}if(v!=next)return say(`Trace ${next} next.`);b.className='good';say(v==20?'Path traced from 1 to 20!':'Keep tracing.');next++});g.append(b)});app.append(g,btn('Restart',()=>show()));
 fields('<h2>2. Number detectives</h2><p>On the zigzag path.</p>',[10,11,50].flatMap(n=>[['Before '+n,n-1],['After '+n,n+1]]));
 fields('<h2>3. Predict the next row</h2><p>31 is at the right end. Move left. Write the next four: 31,</p>',[32,33,34,35].map((v,i)=>['Next '+(i+1),v]));
 add('<p>Explain your pattern:</p><textarea aria-label="Explain your pattern"></textarea>');
 add('<h2>Partner check</h2><p>Point to any number on your chart. Your partner says the number before and after it.</p><h2>Talk about it</h2>'+['How did the number path help you decide where a piece belonged?','How is the zigzag pattern different from the row-by-row pattern?','How can you use the number pattern when you get stuck?'].map(q=>`<p>${q}</p><textarea aria-label="${q}"></textarea>`).join('')+'<div class="box"><h3>Word bank</h3>pattern, rule, predict, zigzag, row, grid, path, clue</div><a class="btn" href="#try">Make a mini number path</a>')},
try(q){
 const w=h('div',{className:'stone'});app.append(w);
 if(/^[a-h]{25}$/.test(q)){const g={};[...q].forEach((c,i)=>(g[c]??=[]).push(i));add('<h2>Your friend’s stepping-stone puzzle</h2><p>Rebuild 1 to 25 in a zigzag from the bottom-left.</p><a class="btn" href="#try">Make my own</a>',w);const a=h('div');w.append(a);window.game=puzzle(a,5,1,Object.values(g));return}
 add('<h2>Make a mini number path</h2><p>1 to 25 is written in a zigzag. Pick a shape colour letter, then tap squares to cut your puzzle.</p>',w);let cur='a';const cut=Array(25).fill('a'),bar=h('div'),g=h('div',{className:'grid'}),out=h('p');g.style.setProperty('--n',5);
 [...'abcdefgh'].forEach((c,k)=>bar.append(btn('Shape '+c.toUpperCase(),e=>{cur=c;[...bar.children].forEach((b,i)=>b.className=i==k?'on':'')},k?'':'on')));
 const col=['#FBF8DC','#E1F2FA','#f9c6d8','#d9e68a','#F2C94C','#c9b8f0','#ffc99d','#bfe8cd'];
 for(let i=0;i<25;i++){const v=num(i,5,1),b=btn(v,()=>{cut[i]=cur;paint()});g.append(b)}
 const paint=()=>[...g.children].forEach((b,i)=>{b.style.background=col[cut[i].charCodeAt()-97];b.textContent=num(i,5,1)+' '+cut[i].toUpperCase()});paint();
 w.append(bar,g,btn('Share my puzzle',()=>{const ids=[...new Set(cut)];if(ids.length<3)return say('Make at least 3 shapes.');for(const id of ids){const all=cut.flatMap((c,i)=>c==id?i:[]),seen=[all[0]];for(const a of seen)all.forEach(j=>{if(!seen.includes(j)&&Math.abs(a%5-j%5)+Math.abs((a/5|0)-(j/5|0))==1)seen.push(j)});if(seen.length<all.length)return say(`Shape ${id.toUpperCase()} is in separate parts. Join it up.`)}
  const u=location.href.split('#')[0]+'#try='+cut.join('');out.replaceChildren(h('a',{href:u,textContent:'Open your puzzle'}));navigator.clipboard?.writeText(u).then(()=>say('Link copied. Send it to another pair.'),()=>say('Copy the link below.'));say('Your link is ready.')}),btn('Start again',()=>show()),out)},
downloads(){add('<h2>Downloads</h2><p><a class="btn" download href="downloads/chapter.pdf">Chapter PDF</a> <a class="btn" download href="downloads/templates.pdf">Cut-out templates A and B</a></p><h3>Blank 5 by 5 grid</h3><svg viewBox="-1 -1 52 52" style="width:100%;max-width:420px" fill="none" stroke="#1F3F52" stroke-width=".3">'+[...Array(25)].map((_,i)=>`<rect x="${i%5*10}" y="${(i/5|0)*10}" width="10" height="10"/>`).join('')+'</svg>');app.append(btn('Print this page',()=>print()))}};
function show(){const[p,q]=location.hash.slice(1).split('=');app.replaceChildren();say('');(pages[p]||pages.home)(q);document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash=='#'+p))}
addEventListener('hashchange',()=>{show();scrollTo(0,0)});show();
