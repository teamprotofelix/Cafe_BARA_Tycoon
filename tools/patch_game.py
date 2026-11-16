from pathlib import Path
p=Path(__file__).resolve().parent.parent
j=(p/'game.js').read_text()
h=(p/'index.html').read_text()
cs=(p/'style.css').read_text()
# Add 3 additional recipes (new illustrated tiles)
j=j.replace("{id:'cake',name:'딸기 케이크',price:87,requires:['dough','berry','foam'],unlock:32,desc:'축하하는 날에는 꼭 필요한 디저트'},", "{id:'cake',name:'딸기 케이크',price:87,requires:['dough','berry','foam'],unlock:32,desc:'축하하는 날에는 꼭 필요한 디저트'},\n  {id:'cookie',name:'초코칩 쿠키',price:71,requires:['dough','cocoa','oven'],unlock:38,desc:'초코칩이 콕콕 들어간 바삭한 쿠키'},\n  {id:'sandwich',name:'바라 샌드위치',price:78,requires:['dough','butter','oven'],unlock:46,desc:'바쁜 손님들을 위한 든든한 한 끼'},\n  {id:'waffle',name:'딸기 와플',price:92,requires:['dough','berry','honey'],unlock:55,desc:'달콤한 꿀과 딸기를 얹은 디저트'},")
# graphic upgrade icons
j=j.replace('<div class="upgrade-top"><b>${u.name}</b><span class="upgrade-icon">${u.icon}</span></div>', '<div class="upgrade-top"><img class="upgrade-art" src="assets/ui/upgrade_${u.id}.webp" alt="" loading="lazy"><b>${u.name}</b></div>')
# graphic stock icons
j=j.replace('<div class="stock-item ${S.stock[i.id]<=1?\'out\':\'\'}"><strong>${i.name}</strong>', '<div class="stock-item ${S.stock[i.id]<=1?\'out\':\'\'}"><img class="stock-art" src="${i.icon}" alt="" loading="lazy"><strong>${i.name}</strong>')
# New recipe menu board and story gallery
add=r'''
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
'''
j=j.replace(' function renderUpgrades(){',add+'\n function renderUpgrades(){')
j=j.replace(' function reRender(){renderHUD();renderOrders();renderCraft();renderUpgrades();renderStocks();}', ' function reRender(){renderHUD();renderOrders();renderCraft();renderUpgrades();renderStocks();renderCatalog();}')
j=j.replace(' save();reRender();\n }\n function missed(o){', ' save();reRender();\n }\n function missed(o){') # no op
j=j.replace("const unlocked=RECIPES.find(t=>t.unlock===S.totalServed);if(unlocked){", "const unlocked=RECIPES.find(t=>t.unlock===S.totalServed);if(unlocked){")
j=j.replace("  $('playBtn').addEventListener('click',beginDay);", "  $('playBtn').addEventListener('click',beginDay);\n  $('galleryBtn').addEventListener('click',showGallery);\n  $('menuCatalog').addEventListener('click',e=>{const b=e.target.closest('[data-catalog]');if(b)showRecipeBook();});")
j=j.replace("...['americano','latte','honey','matcha','mocha','strawberry','iced','croissant','cake']", "...['americano','latte','honey','matcha','mocha','strawberry','iced','croissant','cake','cookie','sandwich','waffle']")
# Human friendly refinements
j=j.replace("toast('업그레이드 코인이 부족하거나 최대 레벨이에요.','negative');", "toast('업그레이드 코인이 부족하거나 최대 레벨이에요.','negative');")
(p/'game.js').write_text(j)
# Header with original picture gallery button, image-led active menu board
h=h.replace('<button id="bookBtn" class="outline-btn" type="button">📖 레시피</button>', '<button id="bookBtn" class="outline-btn" type="button">🍰 레시피</button><button id="galleryBtn" class="outline-btn" type="button">🐾 바라의 일상</button>')
h=h.replace('<span class="brand-symbol">☕</span>','<img class="brand-avatar" src="assets/gallery/original_01.webp" alt="카피바라 바라">')
h=h.replace('<div class="scene-speech" id="baraSpeech"', '<div class="scene-speech" id="baraSpeech"')
h=h.replace('   </div>\n  </section>\n  <aside class="work-panel"', '''   </div>
   <section class="catalog-panel" aria-label="그림으로 보는 카페 메뉴판"><div class="pane-heading"><div><span class="eyebrow">ILLUSTRATED MENU · CAFE BARA</span><h2>🍰 바라의 메뉴판</h2></div><span id="unlockedCount" class="catalog-count">3 / 12 메뉴 오픈</span></div><p class="catalog-intro">한 잔 한 잔, 바라가 만든 음료와 디저트. 메뉴 그림을 누르면 레시피를 볼 수 있어요.</p><div id="menuCatalog" class="catalog-grid"></div></section>
  </section>
  <aside class="work-panel"''')
h=h.replace('🐾 5종 귀여운 손님</span><span>🍓 9종 레시피','🐾 5종 귀여운 손님</span><span>🍓 12종 레시피')
h=h.replace('A LITTLE STORY FOR EVERY CUP','ORIGINAL CAFE BARA · WARM ILLUSTRATION EDITION')
h=h.replace('바라의 따뜻한 하루','카피바라 바라의 작은 카페')
h=h.replace('<h2>🪴 카페 성장</h2>','<h2>🪴 카페 성장</h2>')
(p/'index.html').write_text(h)
# Add layered dark, glossy, detailed Cafe BARA styling (existing layout intact)
cs+='''
/* ---- Cafe BARA illustrated art direction v2 (assets from original user references) ---- */
:root{--espresso:#29170f;--coffee:#54351f;--paper:#fff5df;--gold:#d9a961}
body{background:radial-gradient(ellipse at 12% 0%,#dfc5a4 0,transparent 37%),linear-gradient(175deg,#dfc8aa 0,#f6eedf 30%,#ece0ca 100%)}
.topbar{background:linear-gradient(115deg,#362116,#65432c 48%,#2d1c13);border-bottom:3px solid #ac7950;box-shadow:0 7px 20px #26170f40;color:#fff6e5}
.brand em{color:#f2ce8a}.brand small{color:#ecd1ae}.brand-avatar{width:47px;height:47px;object-fit:cover;border-radius:13px;border:2px solid #d2a66e;background:#fff9ed;box-shadow:0 2px 8px #150d0944}
.topbar .outline-btn,.topbar .icon-btn{background:#6e4a32;color:#fff0d7;border-color:#aa8154;box-shadow:inset 0 1px 2px #ffffff20}.topbar .outline-btn:hover,.topbar .icon-btn:hover{background:#926343;color:white}.save-status{color:#e8cba8}
.stat{background:linear-gradient(125deg,#fffbef,#f5e5ca);border-color:#d5b98d;box-shadow:0 5px 15px #69432517}.stat strong{color:#52331f}
.scene{border:7px solid #d8b081;box-shadow:0 14px 30px #3b211f33,0 0 0 2px #4a2a1b}.scene-bg{object-fit:cover}
/* The scenic background features a barista at the counter, so reaction sprite lives in its own parchment portrait. */
.bara-sprite{right:2%;bottom:12%;width:clamp(75px,13%,125px);height:clamp(75px,17vw,136px);object-fit:cover;object-position:center;border:4px solid #ffe8b8;background:#fff8e7;border-radius:50%;box-shadow:0 8px 24px #32150b80, inset 0 2px 7px #fffaf7;filter:none;animation:baraBreathe 3.4s ease-in-out infinite}
.scene-speech{right:2%;left:auto;max-width:46%;top:17%;background:#fff7e7e8;border-color:#b68a5e}
.hanging-note{background:#3a241fdc;color:#f4dfa8;border-color:#ad8553;max-width:50%}.scene-label{bottom:8px;font-size:clamp(11px,1.5vw,20px)}
.guest-stage{left:2%;bottom:7%;width:49%;height:33%;gap:6px;align-items:end}
.guest-sprite{width:min(28%,105px);height:100%;max-width:unset;object-fit:cover;border:3px solid #fff2db;border-radius:24px 24px 12px 12px;background:#fff6e4;box-shadow:0 7px 16px #311b1370;margin-left:0;filter:none}
.guest-sprite:nth-child(n){height:100%}
.catalog-panel{margin-top:16px;background:#fff9e9;border:1px solid #c7a779;border-radius:20px;box-shadow:var(--shadow);padding:18px;overflow:hidden;position:relative}
.catalog-panel:before{content:'';position:absolute;inset:0;background:url('assets/ui/chalkboard.webp') center/cover;opacity:.09;pointer-events:none}
.catalog-panel>*{position:relative}.catalog-intro{font-size:12px;color:#86674b;margin:-5px 0 13px}.catalog-count{font-size:11px;font-weight:800;color:#795336;white-space:nowrap}
.catalog-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:11px}
.catalog-item{min-width:0;background:#fff8ed;border:1px solid #e0c29b;border-radius:15px;padding:7px;text-align:center;display:flex;flex-direction:column;gap:5px;cursor:pointer;transition:transform .15s,box-shadow .15s;box-shadow:0 3px 8px #552f1b17}
.catalog-item:hover{transform:translateY(-3px);box-shadow:0 6px 17px #552f1b36}.catalog-item img{width:100%;aspect-ratio:1;object-fit:cover;background:#fff9ec;border-radius:10px}.catalog-copy{display:flex;justify-content:space-between;gap:3px;align-items:center;flex-wrap:wrap;color:#53341e}.catalog-copy b{font-size:11px}.catalog-copy small{font-size:10px;color:#9f6b35;font-weight:800}.catalog-locked{opacity:.6}.catalog-locked img{filter:saturate(.45)}
.upgrade-item{position:relative;min-height:105px;padding:8px 11px;background:#fff6e6;border-color:#dac3a6}.upgrade-top{justify-content:flex-start;gap:10px}.upgrade-art{width:68px;height:68px;object-fit:cover;border:2px solid #dcbf94;border-radius:10px;background:#fff2dd;flex:none}.upgrade-item b{font-size:12px}.upgrade-item small{font-size:11px}.upgrade-item .lv{font-weight:800}
.stock-item{min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:#fff8ec;border-color:#e1c8a3}.stock-art{width:65px;height:55px;object-fit:cover;border-radius:9px;border:1px solid #e9d4b3}.stock-item strong{font-size:11px}.stock-item button{font-weight:800}
.order-ticket{background:#fff7e7;border-color:#e0c39b}.order-ticket img{width:73px;height:73px;object-fit:cover;border-radius:11px;border:1px solid #ecd0a9}.active-order img{border-radius:11px;object-fit:cover}
.ingredient{background:#fff9ed}.ingredient img{object-fit:cover;border-radius:9px;box-shadow:0 2px 4px #42291722}.ingredient.highlight{box-shadow:0 0 0 2px #93a764,inset 0 0 12px #a3bf6b33}
.intro-art{min-height:335px;background:linear-gradient(90deg,#27170dbb 0,#27170d55 55%,#27170d19),url('assets/ui/cover.webp') center/cover}.intro-art h2{font-family:Georgia,serif;font-size:clamp(54px,9vw,93px)}
.recipe-book .recipe-card{background:#fff7e5}.recipe-card img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:9px}
.gallery-board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-top:14px}.gallery-board figure{margin:0;background:#fff6e8;border:1px solid #e2cca5;padding:7px;border-radius:12px;text-align:center}.gallery-board img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}.gallery-board figcaption{font-size:11px;font-weight:800;color:#64452a;margin-top:3px}.gallery-subtitle{margin-top:22px;color:#663d20;font-size:17px}
@media(max-width:1050px){.catalog-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){.catalog-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.gallery-board{grid-template-columns:repeat(3,minmax(0,1fr))}.guest-stage{left:3%;bottom:9%;width:48%;height:29%;gap:3px}.bara-sprite{width:82px;height:82px;bottom:12%;right:2%}.scene-speech{top:17%;font-size:11px;max-width:60%}.topbar{padding:12px}.brand-avatar{width:38px;height:38px}.catalog-panel{padding:12px}.catalog-copy b{font-size:10px}}
@media(max-width:420px){.catalog-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.catalog-item{padding:6px}.gallery-board{grid-template-columns:repeat(3,minmax(0,1fr))}.scene-speech{top:22%;right:2%;max-width:55%}.bara-sprite{width:65px;height:65px;bottom:13%;border-width:2px}.guest-stage{bottom:8%;height:25%}.guest-sprite{border-width:2px;border-radius:10px}.upgrade-art{width:55px;height:55px}}
@media(prefers-reduced-motion:reduce){.guest-sprite,.bara-sprite{animation:none}}
'''
(p/'style.css').write_text(cs)
# README and app manifest update
m=(p/'manifest.webmanifest');manifest=m.read_text();manifest=manifest.replace('작은 카페의 하루','원본 감성 리마스터');m.write_text(manifest)
print('patched',len(h),len(j),len(cs))
