/* Cafe BARA: The Little Café Tycoon. Self-contained original game. No external calls. */
(() => {
 'use strict';
 const PREFIX='assets/';
 const SAVE_KEY='cafe-bara-tycoon-v1';
 const ICONS=['1','2','3','4','5','6','7','8','9','0','-','='];
 const INGS=[
  ['bean','원두',17],['water','물',9],['milk','우유',15],['foam','우유 거품',12],
  ['honey','꿀',18],['matcha','말차',19],['cocoa','코코아',17],['berry','딸기',20],
  ['ice','얼음',10],['dough','반죽',18],['butter','버터',16],['oven','오븐',12],
 ].map(([id,name,cost])=>({id,name,cost,icon:`${PREFIX}ingredients/${id}.webp`}));
 const ING=Object.fromEntries(INGS.map(i=>[i.id,i]));
 const RECIPES=[
  {id:'americano',name:'아메리카노',price:38,requires:['bean','water'],unlock:0,desc:'향긋하고 진한 기본 커피'},
  {id:'latte',name:'카페 라테',price:49,requires:['bean','milk','foam'],unlock:0,desc:'고소한 우유와 부드러운 거품'},
  {id:'honey',name:'허니 라테',price:56,requires:['bean','milk','honey'],unlock:0,desc:'바라의 달콤한 시그니처'},
  {id:'matcha',name:'말차 라테',price:62,requires:['matcha','milk','foam'],unlock:4,desc:'싱그러운 초록빛 한 잔'},
  {id:'mocha',name:'초코 모카',price:64,requires:['cocoa','milk','foam'],unlock:9,desc:'꾸덕한 초코 향이 가득'},
  {id:'iced',name:'아이스 라테',price:65,requires:['bean','ice','milk'],unlock:14,desc:'시원한 얼음 위의 에스프레소'},
  {id:'strawberry',name:'딸기 에이드',price:67,requires:['berry','ice','water'],unlock:19,desc:'상큼한 딸기와 탄산 느낌의 청량함'},
  {id:'croissant',name:'버터 크루아상',price:76,requires:['dough','butter','oven'],unlock:25,desc:'따끈한 갓 구운 베이커리'},
  {id:'cake',name:'딸기 케이크',price:87,requires:['dough','berry','foam'],unlock:32,desc:'축하하는 날에는 꼭 필요한 디저트'},
  {id:'cookie',name:'초코칩 쿠키',price:71,requires:['dough','cocoa','oven'],unlock:38,desc:'초코칩이 콕콕 들어간 바삭한 쿠키'},
  {id:'sandwich',name:'바라 샌드위치',price:78,requires:['dough','butter','oven'],unlock:46,desc:'바쁜 손님들을 위한 든든한 한 끼'},
  {id:'waffle',name:'딸기 와플',price:92,requires:['dough','berry','honey'],unlock:55,desc:'달콤한 꿀과 딸기를 얹은 디저트'},
 ];
 const RECIPE=Object.fromEntries(RECIPES.map(i=>[i.id,i]));
 const GUESTS=[['rabbit','토끼 손님'],['fox','여우 손님'],['cat','고양이 손님'],['raccoon','너구리 손님'],['hedgehog','고슴도치 손님'],['penguin','펭귄 손님']];
 const UPGRADES=[
  {id:'machine',name:'커피 머신',icon:'⚙️',desc:'제작 시간 단축',base:115,max:5},
  {id:'cozy',name:'아늑한 인테리어',icon:'🪴',desc:'손님 기다림 +6초',base:100,max:5},
  {id:'marketing',name:'친절한 서비스',icon:'💛',desc:'매출과 팁 증가',base:140,max:5},
  {id:'counter',name:'확장 카운터',icon:'🪑',desc:'대기열 1칸 증가',base:155,max:2},
 ];
 const $=id=>document.getElementById(id);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const money=v=>Math.round(v).toLocaleString('ko-KR');
 const text=(id,v)=>{const node=$(id);if(node)node.textContent=v};
 const path=(type,id)=>`${PREFIX}${type}/${id}.webp`;
 const random=(a,b)=>Math.random()*(b-a)+a;
 const int=(a,b)=>Math.floor(random(a,b+1));
 const freshStock=()=>Object.fromEntries(INGS.map(i=>[i.id,8]));
 const defaultSave=()=>({v:1,day:1,coins:185,reputation:4,totalServed:0,totalMissed:0,dayWins:0,upgrades:{machine:0,cozy:0,marketing:0,counter:0},stock:freshStock(),history:[],sound:false});
 function load(){try{const data=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(!data||data.v!==1)return defaultSave();const base=defaultSave();return {...base,...data,day:clamp(Math.floor(Number(data.day)||1),1,999),coins:clamp(Number.isFinite(Number(data.coins))?Number(data.coins):185,0,1e9),reputation:clamp(Number(data.reputation)||4,1,5),totalServed:clamp(Number(data.totalServed)||0,0,1e6),upgrades:Object.fromEntries(UPGRADES.map(u=>[u.id,clamp(Number(data.upgrades?.[u.id])||0,0,u.max)])),stock:Object.fromEntries(INGS.map(i=>[i.id,clamp(Number.isFinite(Number(data.stock?.[i.id]))?Number(data.stock?.[i.id]):8,0,999)])),history:Array.isArray(data.history)?data.history.slice(0,8):[]};}catch{return defaultSave();}}
 let S=load(),D=null,audio=null,soundEnabled=Boolean(S.sound),modalPause=false,framePrev=0,hudThrottle=0,speechTimeout=0,toastTimeout=0;
 let baraMotion='idle',baraMotionUntil=0,lastAnimatedAt=0;
 const GUEST_FRAMES={rabbit:[0,1],fox:[2,3],cat:[4,5],raccoon:[6,7],hedgehog:[8,9],penguin:[10,11]};
 const BARA_FRAMES={idle:[0,1,0,1],smile:[8,11],excited:[8,11],love:[8,11],think:[6,6,4],worried:[9,10],sleepy:[10,1],brew:[6,6,6,6,4],serve:[4,5],clean:[7],walk:[2,3]};
 function paintAtlasFrame(element,frame){if(!element)return;const x=frame%4,y=Math.floor(frame/4);const pos=(x*100/3)+'% '+(y*50)+'%';if(element.dataset.atlasPosition!==pos){element.style.backgroundPosition=pos;element.dataset.atlasPosition=pos;}}
 function setBaraMotion(mode,ms=3300){baraMotion=mode;baraMotionUntil=performance.now()+ms;const el=$('baraSprite');el.dataset.motion=mode;paintAtlasFrame(el,(BARA_FRAMES[mode]||BARA_FRAMES.idle)[0]);el.classList.remove('react');void el.offsetWidth;el.classList.add('react');}
 function animateSprites(ts){if(ts-lastAnimatedAt<165||D?.paused||modalPause)return;lastAnimatedAt=ts;const el=$('baraSprite');const motion=D?.brew&&!D.brew.ready?'brew':ts<baraMotionUntil?baraMotion:'idle';if(el){el.dataset.motion=motion;const frames=BARA_FRAMES[motion]||BARA_FRAMES.idle;paintAtlasFrame(el,frames[Math.floor(ts/(motion==='brew'?180:340))%frames.length]);}for(const guest of $('guestStage').querySelectorAll('.guest-sprite:not(.departing)')){const frames=GUEST_FRAMES[guest.dataset.animal]||[0,1];const slot=Math.floor(ts/650+Number(guest.dataset.actor)%3)%frames.length;paintAtlasFrame(guest,frames[slot]);}}

 const newShift=()=>({running:true,paused:false,seconds:150,elapsed:0,goal:Math.min(16,7+Math.max(0,S.day-1)),orders:[],active:null,prep:[],brew:null,nextId:1,spawnIn:1.8,served:0,missed:0,earnings:0,tips:0,missPenalty:0,combo:0,bestCombo:0,perfect:0,variant:['morning','morning','evening','rain','night'][((S.day-1)%5)],event:'',eventUsed:false,diary:[],dirty:true});
 function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));text('saveStatus','● 저장됨');}catch{text('saveStatus','● 저장 불가');}}
 function sound(notes='tap'){
  if(!soundEnabled)return;
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=audio||new AC();if(audio.state==='suspended')audio.resume();
    const options=notes==='win'?[659,784,988]:notes==='bad'?[240,192]:notes==='coin'?[523,659]:[540];
    options.forEach((freq,i)=>{const osc=audio.createOscillator();const gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,audio.currentTime+i*.085);gain.gain.setValueAtTime(.001,audio.currentTime+i*.085);gain.gain.exponentialRampToValueAtTime(.055,audio.currentTime+i*.085+.012);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+i*.085+.13);osc.connect(gain);gain.connect(audio.destination);osc.start(audio.currentTime+i*.085);osc.stop(audio.currentTime+i*.085+.14);});}catch{}
 }
 function say(line,pose='idle'){
  text('baraSpeech',line);setBaraMotion(pose,3500);clearTimeout(speechTimeout);
  speechTimeout=setTimeout(()=>{if(D?.running&&D.brew&&!D.brew.ready)return;baraMotion='idle';baraMotionUntil=0;},3500);
 }
 function toast(line,kind=''){const container=$('toastRegion');const node=document.createElement('div');node.className='toast '+kind;node.textContent=line;container.append(node);if(container.childElementCount>3)container.firstElementChild.remove();setTimeout(()=>{node.remove();},2350);}
 function diary(line){if(!D)return;D.diary.unshift(line);D.diary=D.diary.slice(0,8);$('diaryList').innerHTML=D.diary.map(t=>`<li>${t}</li>`).join('');}
 function sparkle(){const root=$('sparkleLayer');for(let i=0;i<9;i++){const el=document.createElement('span');el.className='spark';el.style.left=random(25,78)+'%';el.style.top=random(40,77)+'%';el.style.fontSize=random(13,25)+'px';el.style.animationDelay=(i*.05)+'s';el.textContent=['✦','✧','★','♥'][int(0,3)];root.appendChild(el);setTimeout(()=>el.remove(),2000);}}
 function availableRecipes(){return RECIPES.filter(r=>S.totalServed>=r.unlock);}
 function getActive(){return D?.orders.find(o=>o.id===D.active)||null;}
 function upgradeCost(u){const level=S.upgrades[u.id];return Math.round(u.base*Math.pow(1.7,level));}

 const MASCOT_CAPTIONS=['평온한 오후','꽃과 함께 미소','깜짝 놀란 바라','졸린 하품','물 위의 휴식','뒹굴뒹굴','반가운 발견','조용한 사색','풀 한 입','달콤한 낮잠','산책 시간','수줍은 인사'];
 function renderCatalog(){
   const host=$('menuCatalog');if(!host)return;
   host.innerHTML=RECIPES.map(r=>{
     const unlocked=S.totalServed>=r.unlock;
     return `<button type="button" class="catalog-item ${unlocked?'':'catalog-locked'}" data-catalog="${r.id}" title="${unlocked?r.desc:'누적 '+r.unlock+'회 서빙하면 해금'}"><img src="${path('products',r.id)}" loading="lazy" alt="${r.name}"><span class="catalog-copy"><b>${r.name}</b><small>${unlocked?'🪙 '+money(r.price):'🔒 '+r.unlock+'잔 후 해금'}</small></span></button>`;
   }).join('');
   const n=availableRecipes().length;
   text('unlockedCount',`${n} / ${RECIPES.length} 메뉴 오픈`);
 }
 function showGallery(){
  showModal(`<span class="eyebrow">THE BARA STORYBOOK</span><h2>🐾 바라의 작은 일상</h2><p>원본 Cafe BARA의 카피바라 포즈와 게임을 위해 새롭게 제작한 따뜻한 그림을 감상할 수 있어요.</p><div class="gallery-board">${MASCOT_CAPTIONS.map((name,i)=>`<figure><img src="assets/gallery/original_${String(i).padStart(2,'0')}.webp" alt="카피바라 바라: ${name}" loading="lazy"><figcaption>${name}</figcaption></figure>`).join('')}</div><h3 class="gallery-subtitle">바라의 카페 일러스트</h3><div class="gallery-board">${Array.from({length:12},(_,i)=>`<figure><img src="assets/gallery/studio_${String(i).padStart(2,'0')}.webp" alt="새롭게 그린 카피바라 일상 ${i+1}" loading="lazy"><figcaption>${['출근','미소','발견','하품','목욕','기지개','산책','수줍','간식','낮잠','따뜻한 커피','바리스타'][i]}</figcaption></figure>`).join('')}</div><div class="modal-actions"><button class="modal-action" id="galleryBackBtn">카페로 돌아가기</button></div>`);
  $('galleryBackBtn').addEventListener('click',closeModal);
 }

 function renderUpgrades(){
  $('upgradeList').innerHTML=UPGRADES.map(u=>{
   const n=S.upgrades[u.id],max=n>=u.max,cost=upgradeCost(u);
   return `<button class="upgrade-item" data-upgrade="${u.id}" type="button" ${max||S.coins<cost?'disabled':''} title="${u.desc}"><div class="upgrade-top"><img class="upgrade-art" src="assets/ui/upgrade_${u.id}.webp" alt="" loading="lazy"><b>${u.name}</b></div><small>${u.desc}</small><span class="cost">${max?'최대 레벨':'🪙 '+money(cost)}</span><span class="lv">LV ${n}/${u.max}</span></button>`;
  }).join('');
 }
 function renderStocks(){
  $('stockList').innerHTML=INGS.map(i=>`<div class="stock-item ${S.stock[i.id]<=1?'out':''}"><img class="stock-art" src="${i.icon}" alt="" loading="lazy"><strong>${i.name}</strong><span>남은 ${S.stock[i.id]}개</span><button type="button" data-restock="${i.id}" ${S.coins<i.cost?'disabled':''}>+5 / 🪙${i.cost}</button></div>`).join('');
 }
 function renderIngredients(){
  const active=getActive(),next=active&&!D.brew?RECIPE[active.recipeId].requires[D.prep.length]:null;
  $('ingredientGrid').innerHTML=INGS.map((i,k)=>`<button type="button" class="ingredient ${next===i.id?'highlight':''} ${S.stock[i.id]<=0?'out':''}" data-ingredient="${i.id}" ${!D?.running||D.paused||D.brew||!active||S.stock[i.id]<=0?'disabled':''} title="${i.name} · 남은 재고 ${S.stock[i.id]}개"><kbd>${ICONS[k]}</kbd><img src="${i.icon}" alt="" loading="lazy"><b>${i.name}</b><small>${S.stock[i.id]}개</small></button>`).join('');
 }
 function renderGuestActors(){
   const stage=$('guestStage'), orders=D?.orders||[],active=new Set(orders.map(o=>String(o.id)));
   for(const actor of stage.querySelectorAll('[data-actor]')){
     if(!active.has(actor.dataset.actor)&&!actor.classList.contains('departing')){
       actor.classList.remove('entering');actor.classList.add('departing');setTimeout(()=>actor.remove(),620);
     }
   }
   for(const [ix,o] of orders.entries()){
     let actor=stage.querySelector('[data-actor="'+o.id+'"]');
     if(!actor){actor=document.createElement('div');actor.className='guest-sprite sprite-frame entering';actor.dataset.actor=String(o.id);actor.dataset.animal=o.animal;actor.setAttribute('role','img');actor.setAttribute('aria-label',o.name+' (움직이는 스프라이트)');actor.title=o.name;stage.append(actor);paintAtlasFrame(actor,GUEST_FRAMES[o.animal][0]);setTimeout(()=>actor.classList.remove('entering'),850);}
     actor.style.order=String(ix);actor.classList.toggle('active',D.active===o.id);
   }
 }
 function renderOrders(){
  if(!D||D.orders.length===0){$('ordersList').innerHTML='<div class="empty-orders">새로운 손님을 기다리는 중이에요<span>🐾</span></div>';text('orderCount','0');renderGuestActors();return;}
  text('orderCount',String(D.orders.length));
  $('ordersList').innerHTML=D.orders.map(o=>{
   const r=RECIPE[o.recipeId];
   return `<button class="order-ticket ${D.active===o.id?'selected':''}" data-order="${o.id}" type="button" aria-label="${o.name}의 ${r.name} 주문 선택">
    <img src="${path('products',r.id)}" alt=""><div class="ticket-text"><b>${r.name} ${o.vip?'👑':''}</b><small>${o.name} · ${o.vip?'특별 손님':'따뜻한 주문'}</small><div class="ticket-tail"><span>🪙 ${money(r.price*(o.vip?1.65:1))}</span><span class="mini">${Math.ceil(o.patience)}초</span></div><div class="patience ${o.patience/o.maxPatience<.25?'low':''}"><i style="width:${clamp(100*o.patience/o.maxPatience,0,100)}%"></i></div></div>
   </button>`;
  }).join('');
  renderGuestActors();
 }
 function renderCraft(){
  const o=getActive(),status=$('craftStatus');
  if(!D?.running){status.textContent='영업 대기';}
  else if(D.paused){status.textContent='일시정지';}
  else if(D.brew?.ready){status.textContent='완성!';}
  else if(D.brew){status.textContent='제작 중';}
  else if(o){status.textContent='재료 준비';}
  else{status.textContent='주문 대기';}
  if(o){const r=RECIPE[o.recipeId];$('activeOrder').innerHTML=`<img src="${path('products',r.id)}" alt="${r.name}"><div><b>${r.name}</b><p>${o.name}의 주문 · 기본 ${r.price}코인<br>${r.desc}</p></div>`;
   $('recipeSteps').innerHTML=r.requires.map((id,i)=>`<span class="recipe-step ${i<D.prep.length?'done':''} ${i===D.prep.length&&!D.brew?'next':''}">${i<D.prep.length?'✓':'○'} ${ING[id].name}${i<r.requires.length-1?'<i>→</i>':''}</span>`).join('');
  }else{$('activeOrder').innerHTML='<img src="assets/products/latte.webp" alt=""><div><b>주문을 선택해주세요</b><p>손님이 오면 티켓을 눌러 레시피를 확인해요.</p></div>';$('recipeSteps').innerHTML='<span class="step-placeholder">1. 주문 선택　→　2. 재료 담기　→　3. 만들기　→　4. 서빙</span>';}
  const complete=!!o&&!D.brew&&D.prep.length===RECIPE[o.recipeId].requires.length;
  $('brewBtn').disabled=!D?.running||D.paused||!complete;
  $('serveBtn').disabled=!D?.running||D.paused||!D.brew?.ready;
  $('clearBtn').disabled=!D?.running||D.paused||!o||!!D.brew||D.prep.length===0;
  text('prepHint',D?.brew?(D.brew.ready?'완성되었습니다! 초록색 서빙 버튼을 눌러주세요.':'기다려주세요. 바라가 정성껏 만들고 있어요…'):(o?'레시피의 순서대로 재료를 누르세요. 재료가 부족하면 발주할 수 있어요.':'티켓을 누르면 재료 조합이 나타나요.'));
  if(!D?.brew)$('brewProgress').firstElementChild.style.width='0%';
  renderIngredients();
 }
 function renderHUD(){
  text('dayStat','DAY '+String(S.day).padStart(2,'0'));
  text('coinStat','🪙 '+money(S.coins));text('repStat','⭐ '+Number(S.reputation).toFixed(1));
  text('goalStat',`${D?.served||0} / ${D?.goal||7} 잔`);
  text('earningStat','오늘 매출 '+money(D?.earnings||0));
  text('comboStat','연속 서빙 '+(D?.combo||0)+' · 전체 '+S.totalServed);
  text('servedStat',`서빙 ${D?.served||0} · 돌아간 손님 ${D?.missed||0}`);
  const remain=clamp(D?.seconds??150,0,150),mm=String(Math.floor(remain/60)).padStart(2,'0'),ss=String(Math.floor(remain%60)).padStart(2,'0');
  text('clockStat',`${mm}:${ss}`);$('clockFill').style.width=`${remain/150*100}%`;
  text('orderCount',String(D?.orders.length||0));
 }
 function reRender(){renderHUD();renderOrders();renderCraft();renderUpgrades();renderStocks();renderCatalog();}
 function selectOrder(id){if(!D?.running||D.paused)return;if(D.brew){toast('제작 중인 주문을 먼저 완성해주세요!');return;}if(!D.orders.some(o=>o.id===id))return;D.active=id;D.prep=[];renderOrders();renderCraft();setBaraMotion('walk',800);sound();}
 function prepIngredient(id){
  if(!D?.running||D.paused||D.brew)return;const o=getActive();if(!o){toast('먼저 주문 티켓을 선택해주세요!');return;}
  const r=RECIPE[o.recipeId],expected=r.requires[D.prep.length];if(!expected)return;
  if(S.stock[id]<=0){toast(`${ING[id].name} 재고가 부족해요. 발주해주세요!`,'negative');return;}
  if(id!==expected){D.prep=[];S.reputation=clamp(S.reputation-.02,1,5);sound('bad');say('앗! 순서가 달라요. 다시 해볼까요?', 'worried');toast(`순서가 틀렸어요! 첫 재료는 ${ING[r.requires[0]].name}부터.`,'negative');renderCraft();renderHUD();save();return;}
  D.prep.push(id);if(D.prep.length<r.requires.length)setBaraMotion('clean',380);sound('tap');if(D.prep.length===r.requires.length){toast('재료 준비 완료! 이제 「만들기」를 눌러주세요.','positive');say('좋아요! 이제 정성껏 만들게요.', 'smile');}renderCraft();
 }
 function startBrew(){
  if(!D?.running||D.paused||D.brew)return;const o=getActive();if(!o)return;const r=RECIPE[o.recipeId];if(D.prep.length!==r.requires.length)return;
  const count={};r.requires.forEach(id=>count[id]=(count[id]||0)+1);
  for(const [id,n]of Object.entries(count)){if(S.stock[id]<n){toast(`${ING[id].name} 재고가 부족합니다. 발주 후 다시 시도해요.`,'negative');return;}}
  for(const [id,n]of Object.entries(count))S.stock[id]-=n;
  const duration=clamp(3.4-S.upgrades.machine*.44,1.1,3.4);
  D.brew={customerId:o.id,startedAt:D.elapsed,duration,ready:false};D.prep=[];
  say('맛있는 한 잔이 완성되고 있어요…','brew');sound();renderCraft();renderStocks();save();
 }
 function finishBrew(){if(!D?.brew||D.brew.ready)return;D.brew.ready=true;renderCraft();say('따뜻한 주문, 완성되었습니다!','serve');sound('coin');}
 function serve(){
  if(!D?.running||D.paused||!D.brew?.ready)return;
  const o=D.orders.find(o=>o.id===D.brew.customerId);if(!o){D.brew=null;renderCraft();return;}
  const r=RECIPE[o.recipeId],quick=o.patience/o.maxPatience;
  const base=Math.round(r.price*(o.vip?1.65:1)*(1+S.upgrades.marketing*.07));
  const tip=Math.round(r.price*(.08+quick*.22+Math.min(D.combo,5)*.025)*(1+S.upgrades.marketing*.13)*(D.event==='lucky'?1.55:1));
  const total=base+tip;
  S.coins+=total;S.totalServed++;S.reputation=clamp(S.reputation+(quick>.55?.075:.035),1,5);
  D.served++;D.earnings+=total;D.tips+=tip;D.combo++;D.bestCombo=Math.max(D.bestCombo,D.combo);
  if(quick>.8)D.perfect++;
  D.orders=D.orders.filter(c=>c.id!==o.id);D.brew=null;D.active=D.orders[0]?.id||null;D.prep=[];
  say(`와! ${o.name}님, 맛있게 드세요 ♥`,'serve');sparkle();sound('win');diary(`✨ ${r.name} 서빙! ${money(total)}코인 획득 · ${o.name}`);
  toast(`서빙 성공! +${money(total)}코인 (팁 ${money(tip)})`,'positive');
  const unlocked=RECIPES.find(t=>t.unlock===S.totalServed);if(unlocked){toast(`🎉 신메뉴 해금! ${unlocked.name}`,'positive');diary('신메뉴 오픈: '+unlocked.name);}
  save();reRender();
 }
 function missed(o){
  D.orders=D.orders.filter(x=>x.id!==o.id);D.missed++;S.totalMissed++;D.combo=0;S.reputation=clamp(S.reputation-.16,1,5);D.missPenalty+=4;
  if(D.active===o.id){D.active=D.orders[0]?.id||null;D.prep=[];D.brew=null;}
  say('손님이 돌아가셨네요… 다음엔 더 잘할게요.', 'worried');toast(`${o.name}님이 기다리다 돌아갔어요.`,'negative');diary(`🥺 ${o.name}님을 놓쳤어요.`);save();reRender();
 }
 function getSpawnDelay(){let base=clamp(12.2-S.day*.26,7.6,12);if(D.event==='rush')base-=2.7;if(D.event==='rain')base+=3.2;return random(base-1.8,base+1.8);}
 function spawn(){
  const capacity=2+S.upgrades.counter;if(D.orders.length>=capacity||D.seconds<9)return false;
  const guest=GUESTS[int(0,GUESTS.length-1)],recipes=availableRecipes(),r=recipes[int(0,recipes.length-1)];
  const vip=(Math.random()<.13||D.event==='vip'&&Math.random()<.5);
  const patience=clamp(random(32,43)+S.upgrades.cozy*6-S.day*.4+(vip?12:0),20,80);
  const o={id:D.nextId++,name:guest[1],animal:guest[0],recipeId:r.id,patience,maxPatience:patience,vip};
  D.orders.push(o);if(D.active==null){D.active=o.id;D.prep=[];}
  text('liveMessage',`🔔 ${o.name}님이 ${r.name}을 주문했어요!`);renderOrders();renderCraft();if(!D.brew)setBaraMotion('walk',1000);sound('tap');return true;
 }
 function changeScene(variant){if(!D)return;D.variant=variant;$('sceneBg').src=path('backgrounds','cafe_'+variant);const t={morning:['☀ 햇살 가득한 아침','아침의 카페'],evening:['🌇 붉은 노을','노을의 카페'],rain:['🌧 보슬비 내리는 오후','비 오는 날'],night:['🌙 달빛이 비치는 카페','별빛의 카페']}[variant];text('weatherStat',t[0]);text('sceneDay',t[1]);
  const root=$('weatherParticles');root.replaceChildren();if(variant==='rain'){for(let i=0;i<24;i++){const d=document.createElement('i');d.className='rain-drop';d.style.left=random(0,100)+'%';d.style.top=random(-100,0)+'%';d.style.animationDelay=(-random(0,1.7))+'s';d.style.animationDuration=random(.7,1.3)+'s';root.appendChild(d);}}}
 function gameEvent(){
  const choices=['rush','rain','lucky','vip'],ev=choices[int(0,choices.length-1)];D.event=ev;D.eventUsed=true;
  const titles={rush:'⚡ 점심 러시! 손님이 빠르게 찾아와요',rain:'🌧 갑작스러운 비! 카페가 차분해져요',lucky:'🍀 행운의 하루! 팁을 더 받아요',vip:'👑 단골 VIP가 방문할 예정이에요'};
  text('eventStatus',titles[ev]);diary(titles[ev]);toast(titles[ev],'positive');if(ev==='rain')changeScene('rain');else if(ev==='rush')say('위험… 아니, 손님이 많아졌어요!','excited');else say('오늘도 좋은 일이 생길 것 같아요!','love');
 }
 function tick(dt){if(!D?.running||D.paused||modalPause)return;D.elapsed+=dt;D.seconds=Math.max(0,150-D.elapsed);D.spawnIn-=dt;
  if(D.spawnIn<=0){if(spawn())D.spawnIn=getSpawnDelay();else D.spawnIn=2.4;}
  if(!D.eventUsed&&D.elapsed>54)gameEvent();
  const expired=[];for(const o of D.orders){o.patience=Math.max(0,o.patience-dt);if(o.patience===0)expired.push(o);}
  expired.forEach(o=>missed(o));
  if(D.brew&&!D.brew.ready){let p=clamp((D.elapsed-D.brew.startedAt)/D.brew.duration,0,1);$('brewProgress').firstElementChild.style.width=(p*100)+'%';if(p>=1)finishBrew();}
  hudThrottle+=dt;if(hudThrottle>.18){hudThrottle=0;renderHUD();for(const o of D.orders){const ticket=$('ordersList').querySelector(`[data-order="${o.id}"]`);if(ticket){const bar=ticket.querySelector('.patience i'),seconds=ticket.querySelector('.ticket-tail .mini');if(bar)bar.style.width=(o.patience/o.maxPatience*100)+'%';if(seconds)seconds.textContent=Math.ceil(o.patience)+'초';ticket.querySelector('.patience')?.classList.toggle('low',o.patience/o.maxPatience<.25);}}}
  if(D.seconds<=0)finishDay();
 }
 function frame(ts){if(!framePrev)framePrev=ts;const dt=clamp((ts-framePrev)/1000,0,.12);framePrev=ts;tick(dt);animateSprites(ts);requestAnimationFrame(frame);}
 function beginDay(){
  $('introOverlay').classList.add('hidden');$('modalOverlay').classList.add('hidden');modalPause=false;D=newShift();
  text('startStopBtn','Ⅱ 일시정지');text('pauseBtn','Ⅱ 일시정지');$('pauseBtn').disabled=false;
  $('diaryList').innerHTML='';diary(`🌷 ${S.day}일 차, 바라의 카페가 문을 열었습니다.`);
  text('eventStatus','갓 구운 하루가 시작되었습니다 ✦');text('liveMessage','✦ 주문 티켓을 선택하고 재료를 차례로 담아주세요.');
  say('어서 오세요! 오늘도 잘 부탁드립니다. ☕','smile');changeScene(D.variant);reRender();save();
 }
 function finishDay(){
  if(!D?.running)return;D.running=false;D.paused=false;
  const rent=Math.min(80,22+S.day*5),missCost=D.missPenalty;
  const stars=D.served>=D.goal&&D.missed===0?3:D.served>=D.goal?2:D.served>=Math.ceil(D.goal*.6)?1:0;
  const bonus=stars===3?80:stars===2?35:stars===1?10:0;
  S.coins=Math.max(0,S.coins-rent-missCost+bonus);if(stars>=2)S.dayWins++;
  const result={day:S.day,served:D.served,missed:D.missed,earned:D.earnings,rent,missCost,bonus,stars};S.history.unshift(result);S.history=S.history.slice(0,8);save();
  text('eventStatus','오늘의 영업이 끝났습니다');text('liveMessage','🌙 바라가 오늘의 카페 장부를 정리하고 있어요.');
  $('pauseBtn').disabled=true;text('startStopBtn','▷ 다음 영업 준비');
  const title=stars===3?'완벽한 하루였어요!':stars===2?'오늘도 수고했어요!':stars===1?'조금씩 성장하는 하루':'바라의 도전은 계속돼요';
  showModal(`<span class="eyebrow">DAY ${String(S.day).padStart(2,'0')} · CLOSING TIME</span><h2>${stars?'⭐'.repeat(stars):'☕'} ${title}</h2><p>따뜻했던 하루를 정리했어요. 목표 ${D.goal}잔 중 ${D.served}잔을 서빙했습니다.</p>
   <div class="result-stats"><div><b>${D.served}</b><small>서빙 성공</small></div><div><b>🪙 ${money(D.earnings)}</b><small>오늘의 매출</small></div><div><b>${D.bestCombo}</b><small>최고 연속 서빙</small></div></div>
   <p>가게 임대료 ${money(rent)}코인 · 손님 이탈 비용 ${money(missCost)}코인 · 달성 보너스 ${money(bonus)}코인<br>보유 자금 <strong>🪙 ${money(S.coins)}</strong> · 누적 서빙 ${S.totalServed}회</p>
   <div class="modal-actions"><button class="modal-action" id="nextDayBtn">🌅 ${S.day+1}일 차 영업 시작</button></div>`,false);
  $('nextDayBtn').addEventListener('click',()=>{S.day+=1;save();beginDay();});
  reRender();sound('win');
 }
 function pause(force){if(!D?.running)return;D.paused=typeof force==='boolean'?force:!D.paused;const t=D.paused?'▶ 다시 시작':'Ⅱ 일시정지';text('pauseBtn',t);text('startStopBtn',t);if(D.paused){toast('잠깐 쉬어도 괜찮아요. 타이머가 정지됩니다.');}else toast('영업을 다시 시작했어요!');renderCraft();}
 function upgrade(id){const u=UPGRADES.find(v=>v.id===id);if(!u)return;const cost=upgradeCost(u);if(S.upgrades[id]>=u.max||S.coins<cost){toast('업그레이드 코인이 부족하거나 최대 레벨이에요.','negative');return;}S.coins-=cost;S.upgrades[id]++;toast(`${u.icon} ${u.name} LV ${S.upgrades[id]} 업그레이드!`,'positive');diary(`🛠 ${u.name} 업그레이드 · -${cost}코인`);say('카페가 한층 더 멋져졌어요!','love');save();renderHUD();renderUpgrades();renderStocks();}
 function restock(id){const i=ING[id];if(!i||S.coins<i.cost)return;S.coins-=i.cost;S.stock[id]+=5;toast(`${i.name} +5개 발주했습니다.`,'positive');sound('coin');save();renderStocks();renderIngredients();renderUpgrades();renderHUD();}
 function showModal(html,autoPause=true){$('modalContent').innerHTML=html;$('modalOverlay').classList.remove('hidden');modalPause=autoPause;}
 function closeModal(){if(D&&!D.running)return;$('modalOverlay').classList.add('hidden');modalPause=false;}
 function showRecipeBook(){showModal(`<span class="eyebrow">BARA'S RECIPE NOTEBOOK</span><h2>📖 바라의 비밀 레시피</h2><p>손님의 주문을 고르고 아래 순서에 맞춰 재료를 눌러주세요. 누적 서빙 횟수가 늘수록 새로운 메뉴가 열립니다.</p><div class="recipe-book">${RECIPES.map(r=>{const isOpen=S.totalServed>=r.unlock;return `<div class="recipe-card ${isOpen?'':'locked'}"><img src="${path('products',r.id)}" alt=""><b>${r.name}</b><small>${isOpen?r.requires.map(id=>ING[id].name).join(' → '):`🔒 누적 ${r.unlock}잔 서빙 시 해금`}</small></div>`;}).join('')}</div><div class="modal-actions"><button class="modal-action" id="closeRecipeBookBtn">게임으로 돌아가기</button></div>`);$('closeRecipeBookBtn').addEventListener('click',closeModal);}
 function showHelp(){showModal(`<span class="eyebrow">HOW TO PLAY</span><h2>🐾 바라와 함께 카페 운영하기</h2><ul><li><strong>① 주문:</strong> 주문 대기열의 티켓을 눌러 손님 한 명을 선택하세요.</li><li><strong>② 준비:</strong> 티켓 아래에 보이는 순서대로 재료 아이콘을 눌러요. 잘못 누르면 준비만 초기화됩니다.</li><li><strong>③ 제작:</strong> 모든 재료를 담고 「만들기」 버튼을 눌러요. 커피 머신 레벨이 높으면 더 빨리 완성돼요.</li><li><strong>④ 서빙:</strong> 제조가 끝나면 「서빙하기」 버튼으로 코인과 팁을 받습니다. 기다림이 짧을수록 팁이 올라가요.</li><li><strong>⑤ 경영:</strong> 재고가 모자라면 발주하고, 카페 성장 항목을 업그레이드해요. 목표 달성으로 보너스를 받습니다.</li><li><strong>⑥ 하루 마감:</strong> 영업 시간은 150초. 하루가 끝나면 임대료가 정산되고 다음 날로 넘어가요.</li></ul><p>⌨️ 재료 단축키: 숫자 1~9 / 0 / - / =. Enter는 「만들기」 또는 「서빙」, Backspace는 비우기, Space는 일시정지입니다. 브라우저를 닫아도 누적 코인, 업그레이드, 재고가 로컬에 자동 저장됩니다.</p><div class="modal-actions"><button class="modal-action" id="closeHelpBtn">알겠어요, 카페로!</button><button class="modal-action secondary" id="resetGameBtn">진행 데이터 초기화</button></div>`);$('closeHelpBtn').addEventListener('click',closeModal);$('resetGameBtn').addEventListener('click',()=>{if(!window.confirm('진행 데이터(코인, 업그레이드, 날짜, 레시피)를 모두 초기화할까요?'))return;S=defaultSave();save();D=null;$('modalOverlay').classList.add('hidden');$('introOverlay').classList.remove('hidden');$('pauseBtn').disabled=true;reRender();toast('처음부터 새로운 카페를 시작합니다.');});}
 function intro(){
  $('soundBtn').textContent=soundEnabled?'🔊':'🔇';
  $('introOverlay').classList.remove('hidden');
  $('playBtn').addEventListener('click',beginDay);
  $('galleryBtn').addEventListener('click',showGallery);
  $('menuCatalog').addEventListener('click',e=>{const b=e.target.closest('[data-catalog]');if(b)showRecipeBook();});
  $('bookBtn').addEventListener('click',showRecipeBook);$('helpBtn').addEventListener('click',showHelp);
  $('modalClose').addEventListener('click',closeModal);$('modalOverlay').addEventListener('click',e=>{if(e.target===$('modalOverlay'))closeModal();});
  $('pauseBtn').addEventListener('click',()=>pause());$('startStopBtn').addEventListener('click',()=>{if(D?.running)pause();else if(D&&!D.running){S.day++;save();beginDay();}else beginDay();});
  $('soundBtn').addEventListener('click',()=>{soundEnabled=!soundEnabled;S.sound=soundEnabled;$('soundBtn').textContent=soundEnabled?'🔊':'🔇';$('soundBtn').setAttribute('aria-label',soundEnabled?'효과음 끄기':'효과음 켜기');save();sound('coin');});
  $('ordersList').addEventListener('click',e=>{const b=e.target.closest('[data-order]');if(b)selectOrder(Number(b.dataset.order));});
  $('ingredientGrid').addEventListener('click',e=>{const b=e.target.closest('[data-ingredient]');if(b)prepIngredient(b.dataset.ingredient);});
  $('upgradeList').addEventListener('click',e=>{const b=e.target.closest('[data-upgrade]');if(b)upgrade(b.dataset.upgrade);});
  $('stockList').addEventListener('click',e=>{const b=e.target.closest('[data-restock]');if(b)restock(b.dataset.restock);});
  $('clearBtn').addEventListener('click',()=>{if(!D?.running||D.paused||D.brew)return;D.prep=[];renderCraft();});
  $('brewBtn').addEventListener('click',startBrew);$('serveBtn').addEventListener('click',serve);
  document.addEventListener('keydown',e=>{
   if(e.target instanceof HTMLElement&&['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
   if(e.key==='Escape'){if(!$('modalOverlay').classList.contains('hidden')){closeModal();e.preventDefault();}return;}
   if(!$('introOverlay').classList.contains('hidden')||!$('modalOverlay').classList.contains('hidden'))return;
   if(e.code==='Space'){e.preventDefault();pause();return;}
   if(!D?.running||D.paused)return;
   const ix=ICONS.indexOf(e.key);if(ix!==-1){e.preventDefault();prepIngredient(INGS[ix].id);return;}
   if(e.key==='Backspace'){D.prep=[];renderCraft();e.preventDefault();return;}
   if(e.key==='Enter'){e.preventDefault();if(D.brew?.ready)serve();else startBrew();}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&D?.running&&!D.paused)pause(true);});
  reRender();renderHUD();paintAtlasFrame($('baraSprite'),0);
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
  requestAnimationFrame(frame);
 }
 intro();
 // Public, non-sensitive test helpers with read-only snapshots for manual QA.
 window.CafeBaraDebug=Object.freeze({getState:()=>({save:JSON.parse(JSON.stringify(S)),shift:D?JSON.parse(JSON.stringify(D)):null}),recipes:RECIPES.map(r=>({id:r.id,requires:[...r.requires],unlock:r.unlock}))});
})();
