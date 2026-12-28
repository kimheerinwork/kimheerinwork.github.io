(function(){
"use strict";
const projects=Array.isArray(window.PORTFOLIO_PROJECTS)?window.PORTFOLIO_PROJECTS:[];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n+1).padStart(2,"0");
// 첫 화면·목록에는 가벼운 썸네일(thumb)을 쓰고, 원본(cover)은 상세 화면에서만 불러옵니다.
const thumb=p=>p.thumb||p.cover;
const viewport=$("#canvas-viewport"),world=$("#canvas-world"),canvas=$("#project-canvas");
const intro=$("#intro"),pile=$("#intro-pile"),prompt=$("#intro-prompt"),skip=$("#intro-skip");
const overlay=$("#project-overlay"),overlayContent=$("#overlay-content"),overlayNumber=$("#overlay-number"),overlayClose=$("#overlay-close");
const WORLD={w:4000,h:2800};let camera={x:0,y:0,scale:1},drag=null,lastFocus=null,introState="INITIAL",introTimer=0;
const defaultCanvas=[{x:520,y:420,size:"hero",rotation:-1.5},{x:1760,y:330,size:"medium",rotation:2},{x:2850,y:620,size:"wide",rotation:-1},{x:1180,y:1660,size:"portrait",rotation:1.2},{x:2540,y:1770,size:"large",rotation:-2}];
function titleHTML(p){return `${p.title}${p.subtitle?`<span>${p.subtitle}</span>`:""}`}
function safeImage(img){img.addEventListener("error",()=>{const box=img.parentElement;img.remove();box.classList.add("image-missing");box.setAttribute("data-message","IMAGE NOT AVAILABLE")},{once:true})}
// 작품은 공모전작/개인작 두 묶음으로 나뉩니다. projects.js의 group 값이 없으면 수상·참가 정보로 판단합니다.
const GROUPS=[{key:"contest",ko:"공모전작",en:"COMPETITION WORKS"},{key:"personal",ko:"개인작",en:"PERSONAL WORKS"}];
const groupOf=p=>p.group||((p.award||p.participation)?"contest":"personal");
const inGroup=key=>projects.filter(p=>groupOf(p)===key);
// 투명 포켓 바인더: 왼쪽 속지 = 공모전작(첫 칸은 타이틀 카드), 오른쪽 속지 = 개인작. 사진은 포켓 한 칸에 한 장씩 꽂힙니다.
const shortTitle=p=>p.short||p.title.split(" — ")[0];
// 수상작 스티커에 쓸 짧은 이름: awardShort가 없으면 award의 마지막 낱말(예: "최우수상", "입상")
const awardShort=p=>p.award?(p.awardShort||p.award.trim().split(/\s+/).pop()):"";
// 포켓 한 칸: 사진 + 항상 보이는 이름표(번호·제목)
function cellHTML(p,i){return `<button type="button" class="pocket-cell" data-project="${p.id}" data-short="${shortTitle(p)}"${p.award?` data-award="${awardShort(p)}"`:""} aria-label="${p.title} 작품 보기${p.award?` (${p.award})`:""}"><span class="pocket-print">${p.award?`<span class="award-badge"><small>AWARD</small>${awardShort(p)}</span>`:""}<span class="stack-card" data-id="${p.id}"><img src="${thumb(p)}" alt="${p.coverAlt||p.title}" decoding="async"${p.coverPosition?` style="object-position:${p.coverPosition}"`:""}></span></span><span class="cell-label"><b>${pad(i)}</b>${shortTitle(p)}</span></button>`}
// 소개·연락처도 바인더 안의 카드로: 누르면 해당 화면이 열립니다.
const INFO_CARDS=[{panel:"about-panel",kind:"about",title:"ABOUT",ko:"소개 보기"},{panel:"contact-panel",kind:"contact",title:"CONTACT",ko:"연락처 보기"}];
function infoHTML(c){return `<button type="button" class="pocket-cell info-cell" data-panel="${c.panel}" data-info="${c.kind}" data-title="${c.title}" data-ko="${c.ko}" aria-label="${c.ko}"><span class="pocket-print info-card info-${c.kind}">${c.kind==="about"?`<img src="images/heerin-profile-mint.webp" alt="" loading="lazy" decoding="async">`:`<span class="info-lines">kimheerin.work@gmail.com<br>@kimheerin.archive<br>@h33rin</span>`}<strong>${c.title}</strong><small>${c.ko} →</small></span></button>`}
function sheetHTML(g,gi){
 const list=inGroup(g.key);
 const title=gi===0?`<div class="pocket-cell title-cell"><div class="pocket-print title-card"><strong>KIM HEERIN</strong><span>VISUAL ARCHIVE<br>2022 — 2026</span><i aria-hidden="true"></i></div></div>`:"";
 // 소개·연락처 카드는 칸 수가 적은 속지부터 채워 양쪽 높이를 맞춥니다.
 const n=[1+inGroup(GROUPS[0].key).length,inGroup(GROUPS[1].key).length],mine=[];
 INFO_CARDS.forEach(c=>{const k=n[0]<=n[1]?0:1;n[k]++;if(k===gi)mine.push(c)});
 const info=mine.map(infoHTML).join("");
 return `<div class="sheet" data-sheet="${g.key}"><p class="sheet-label"><b>${pad(gi)}</b>${g.ko}<span>${g.en} · ${String(list.length).padStart(2,"0")}</span></p><div class="pockets">${title}${list.map((p,i)=>cellHTML(p,i)).join("")}${info}</div></div>`;
}
// 오른쪽 인덱스 탭 = 이 사이트의 다른 화면들(지금 보고 있는 WORKS가 튀어나와 있음)
const TABS=[["WORKS",""],["ARCHIVE","archive-panel"],["ABOUT","about-panel"],["CONTACT","contact-panel"]];
function renderProjects(){
 canvas.innerHTML=`<section class="book" id="book" aria-label="Works"><div class="book-inner"><div class="book-leaf"><div class="leaf-front">${sheetHTML(GROUPS[0],0)}</div><div class="leaf-back" aria-hidden="true"><div class="title-card"><strong>KIM HEERIN</strong><span>VISUAL ARCHIVE<br>2022 — 2026</span><i></i></div></div></div><div class="book-right">${sheetHTML(GROUPS[1],1)}</div><div class="rings" aria-hidden="true">${"<i></i>".repeat(6)}</div><nav class="index-tabs" aria-label="바인더 인덱스">${TABS.map(([t,panel])=>panel?`<button type="button" data-panel="${panel}">${t}</button>`:`<button type="button" class="active" aria-current="page" data-home>${t}</button>`).join("")}</nav></div><p class="stage-hint hint-l"><b>HOW TO</b>사진에 마우스를 올리면 포켓에서 뽑혀 나오고,<br>누르면 작품이 열려요.</p><p class="stage-hint hint-r">오른쪽 탭 · 다른 화면으로 이동<br>SCROLL ↓ ABOUT</p></section>`;
 $$("img",canvas).forEach(safeImage);renderMinimap();renderArchive();
}
function initialCamera(){camera={x:0,y:0,scale:1};world.style.transform="none"}
function applyCamera(){world.style.transform=`translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.scale})`;updateMinimap()}
function clampScale(v){return Math.max(.22,Math.min(1.7,v))}
function zoomAt(next,cx=innerWidth/2,cy=innerHeight/2){const old=camera.scale,newScale=clampScale(next);camera.x=cx-(cx-camera.x)*(newScale/old);camera.y=cy-(cy-camera.y)*(newScale/old);camera.scale=newScale;applyCamera()}
function renderMinimap(){const dots=$("#minimap-dots");dots.innerHTML=projects.map(p=>{const c=p.canvas||{};return `<b style="left:${((c.x||0)/WORLD.w)*100}%;top:${((c.y||0)/WORLD.h)*100}%"></b>`}).join("")}
function updateMinimap(){const v=$("#minimap-view");if(!v)return;const w=Math.min(100,(innerWidth/(WORLD.w*camera.scale))*100),h=Math.min(100,(innerHeight/(WORLD.h*camera.scale))*100);v.style.width=w+"%";v.style.height=h+"%";v.style.left=Math.max(0,Math.min(100-w,(-camera.x/(WORLD.w*camera.scale))*100))+"%";v.style.top=Math.max(0,Math.min(100-h,(-camera.y/(WORLD.h*camera.scale))*100))+"%"}
function beginIntro(){
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){finishIntro(true);return}
 const list=projects.slice(0,8);
 introState="FALLING";pile.innerHTML=list.map((p,i)=>{
   const width=.8*(innerWidth<768?Math.min(210,innerWidth*.46):Math.min(300,Math.max(210,innerWidth*.2)));
   const spread=Math.min(innerWidth*.15,190);
   const x=[-.85,.55,-.38,.8,0,-.65,.35,0][i%8]*spread-width/2;
   const y=-Math.min(innerHeight*.24,200)-i*15;
   const r=[-6,5,-3,6,-1,3,-4,2][i%8],tilt=[57,53,49,46,42,40,38,36][i%8];
   return `<div class="intro-card falling" style="width:${width}px;--delay:${.9+i*.32}s;--duration:${1.75+(i%3)*.15}s;--flut:${(i%2?-1:1)*(38+i*6)}px;--sx:${(i%2?-1:1)*2.5}px;--sr:${(i%2?1:-1)*(.8+(i%3)*.4)}deg;--sway-d:${4.2+(i%4)*.7}s;--start-x:${x*1.2}px;--start-r:${r}deg;--pile-x:${x}px;--pile-y:${y}px;--pile-r:${r}deg;--pile-tilt:${tilt}deg;z-index:${i+1}"><img src="${thumb(p)}" alt="" decoding="async"${p.coverPosition?` style="object-position:${p.coverPosition}"`:""}></div>`
 }).join("");
 // 왼쪽 아래 카운터: 사진이 다 쌓이면 READY
 const total=900+list.length*320+1750,t0=performance.now(),count=$("#intro-count"),bar=$("#intro-bar"),status=$("#intro-status");
 (function tick(){const k=Math.min(1,(performance.now()-t0)/total);if(count)count.textContent=String(Math.round(k*100)).padStart(3,"0");if(bar)bar.style.transform=`scaleX(${k})`;if(k<1){if(introState==="FALLING")requestAnimationFrame(tick)}else if(status)status.textContent="READY"})();
 introTimer=setTimeout(()=>{introState="WAITING";intro.classList.add("waiting")},total);
}
function finishIntro(immediate=false){
 if(introState==="READY"||introState==="DISPERSING")return;
 clearTimeout(introTimer);introState="DISPERSING";intro.classList.remove("waiting");
 const complete=()=>{introState="READY";intro.hidden=true;document.body.classList.remove("intro-active");document.body.classList.add("ready");window.BINDER3D?.open(true);};
 if(immediate||matchMedia("(prefers-reduced-motion: reduce)").matches){complete();return}
 const cards=$$(".intro-card",pile),book=$("#book");
 // Preserve each print's current pose, including a click during its fall.
 const poses=cards.map(card=>({transform:getComputedStyle(card).transform,w:card.offsetWidth,h:card.offsetHeight}));
 // 쌓인 사진들이 닫힌 바인더 속으로 들어간 뒤, 사진이 꽂힌 채로 바인더가 펼쳐집니다.
 const size=Math.min(innerWidth*.3,innerHeight*.34,330);
 const cover=window.BINDER3D?.cover()||{cx:innerWidth/2,cy:innerHeight/2+30,w:size,h:size};
 const OPEN_AT=800;
 intro.classList.add("dispersing");window.BINDER3D?.open(false,OPEN_AT);setTimeout(()=>book.classList.add("opening"),OPEN_AT);
 const motions=cards.map((card,i)=>{
   const pose=poses[i],tw=cover.w*.62,x=cover.cx-innerWidth/2,y=cover.cy-innerHeight,sx=tw/pose.w,sy=tw/pose.h,r=i%2?3:-3;
   card.style.animation="none";card.style.transformOrigin="0 0";
   const at=(dx,dy,rot,k)=>`translate3d(${x+dx}px,${y+dy}px,0) rotate(${rot}deg) translate(${-tw*k/2}px,${-tw*k/2}px) scale(${sx*k},${sy*k})`;
   const flight=card.animate([{transform:pose.transform,opacity:1},{transform:pose.transform+" scale(.97)",opacity:1,offset:.08},{transform:at(i%2?40:-40,-70,r*2,1.12),opacity:1,offset:.55},{transform:at(0,0,r,1),opacity:1,offset:.86},{transform:at(0,0,0,.92),opacity:0}],{duration:1000+i*40,delay:i*60,easing:"cubic-bezier(.3,.6,.25,1)",fill:"both"});
   return flight.finished.catch(()=>{});
 });
 Promise.all([...motions,new Promise(r=>setTimeout(r,OPEN_AT+1800))]).then(complete);
}
// 아카이브 필터: 전체 / 공모전작 / 개인작
function renderArchive(){const f=[["ALL","ALL",projects.length],...GROUPS.map(g=>[g.key,g.ko,inGroup(g.key).length])];$("#archive-filters").innerHTML=f.map(([k,l,n],i)=>`<button type="button" class="${i===0?"active":""}" data-filter="${k}">${l}<small>${String(n).padStart(2,"0")}</small></button>`).join("");filterArchive("ALL")}
function filterArchive(filter){$("#archive-index").innerHTML=projects.filter(p=>filter==="ALL"||groupOf(p)===filter).map(p=>{const i=projects.indexOf(p);return `<button class="archive-row" type="button" data-project="${p.id}"><span>${pad(i)}</span><strong>${p.title}${p.award?`<em class="award-chip">${awardShort(p)}</em>`:""}</strong><span>${p.category}</span><span>${p.year}</span></button>`}).join("")}
function paragraphs(text){return (text||"").split("\n\n").map(v=>`<p>${v}</p>`).join("")}
function projectDescription(p){
 if(!p.sections)return `<div class="detail-description"><p>DESCRIPTION</p><section lang="ko"><h2>한국어 설명</h2>${paragraphs(p.descriptionKo||p.description)}</section><section lang="en"><h2>ENGLISH DESCRIPTION</h2>${paragraphs(p.descriptionEn||p.description)}</section></div>`;
 return `<div class="film-description" lang="ko">${p.sections.map(s=>`<section><h2>${s.heading}</h2>${s.quote?`<blockquote>${s.quote.split("\n").join("<br>")}</blockquote>`:""}${paragraphs(s.text)}</section>`).join("")}${p.credits?.length?`<section lang="en"><h2>CREDITS</h2><dl>${(p.credits||[]).map(([role,name])=>`<div><dt>${role}</dt><dd>${name}</dd></div>`).join("")}</dl><p>${p.copyright||""}</p></section>`:""}</div>`;
}
// ── 화면 전환 ──
// 작품: 누른 사진이 포켓에서 빠져나와 상세 화면의 대표 이미지 자리로 커집니다(목록에서 열 때는 아래에서 올라옴).
// ARCHIVE는 오른쪽 탭 쪽에서, ABOUT은 아래에서, CONTACT는 누른 자리에서 동그랗게 퍼지며 열립니다. 민트색 막이 한 박자 먼저 지나갑니다.
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const veil=document.createElement("div");veil.className="page-veil";veil.setAttribute("aria-hidden","true");document.body.append(veil);
function runVeil(kind){if(reduced)return;veil.dataset.kind=kind;veil.classList.remove("run");void veil.offsetWidth;veil.classList.add("run")}
addEventListener("pointerdown",e=>{const r=document.documentElement.style;r.setProperty("--px",e.clientX+"px");r.setProperty("--py",e.clientY+"px")},{passive:true,capture:true});
function originRect(el,id){
 if(!el)return null;
 const book=$("#book");
 if(book&&book.contains(el)&&book.classList.contains("is-3d")){const s3=window.BINDER3D?.slot(id);return s3?{left:s3.cx-s3.w/2,top:s3.cy-s3.h/2,width:s3.w,height:s3.h}:null}
 const img=$(".stack-card",el);if(!img)return null;const r=img.getBoundingClientRect();return r.width>8?r:null;
}
function zoomIn(p,from){
 const cover=$(".detail-cover",overlayContent);if(!cover||!from||reduced)return false;
 const box=cover.getBoundingClientRect(),src=$(`.stack-card[data-id="${p.id}"] img`,canvas);
 const ratio=p.youtube?16/9:(src&&src.naturalWidth?src.naturalWidth/src.naturalHeight:4/3);
 const h=p.youtube?box.width/ratio:Math.min(box.width/ratio,innerHeight*.8),w=h*ratio,left=box.left+(box.width-w)/2;
 overlay.dataset.zoom="1";
 const g=document.createElement("div");g.className="zoom-ghost";g.style.backgroundImage=`url("${thumb(p)}")`;if(p.coverPosition)g.style.backgroundPosition=p.coverPosition;document.body.append(g);
 const end=()=>{delete overlay.dataset.zoom;g.animate([{opacity:1},{opacity:0}],{duration:280,fill:"forwards"}).finished.then(()=>g.remove(),()=>g.remove())};
 g.animate([{left:from.left+"px",top:from.top+"px",width:from.width+"px",height:from.height+"px",borderWidth:"5px"},{left:left+"px",top:box.top+"px",width:w+"px",height:h+"px",borderWidth:"0px"}],{duration:780,easing:"cubic-bezier(.3,.7,.2,1)",fill:"forwards"}).finished.then(end,end);
 return true;
}
function openProject(p,el){
 hidePreview();const wasOpen=!overlay.hidden&&!overlay.classList.contains("leaving");clearTimeout(overlay._t);overlay.classList.remove("leaving");
 const i=projects.indexOf(p),next=projects[(i+1)%projects.length];lastFocus=document.activeElement;sessionStorage.setItem("canvasState",JSON.stringify(camera));overlayNumber.textContent=`${pad(i)} / ${String(projects.length).padStart(2,"0")}`;
 overlayContent.innerHTML=`<header class="detail-head"><h1 id="overlay-title">${p.title}${p.subtitle?`<span>${p.subtitle}</span>`:""}</h1><dl class="detail-facts"><div><dt>YEAR</dt><dd>${p.date||p.year}</dd></div><div><dt>TYPE</dt><dd>${p.category}</dd></div><div><dt>GROUP</dt><dd>${GROUPS.find(g=>g.key===groupOf(p))?.ko||""}</dd></div>${p.award?`<div><dt>AWARD</dt><dd>${p.award}</dd></div>`:""}${p.participation?`<div><dt>ENTRY</dt><dd>${p.participation}</dd></div>`:""}<div><dt>TOOLS</dt><dd>${(p.tools||[]).join("<br>")}</dd></div>${p.bgm?`<div><dt>BGM</dt><dd>${p.bgm}</dd></div>`:""}${p.youtube?`<div><dt>LINK</dt><dd><a href="https://youtu.be/${p.youtube}" target="_blank" rel="noopener noreferrer">YouTube에서 보기 ↗</a></dd></div>`:""}</dl></header><div class="detail-cover">${p.youtube?`<div class="yt" data-yt="${p.youtube}"><button type="button" class="yt-play" aria-label="${p.title} 영상 재생"><img src="${p.cover}" alt="${p.coverAlt||p.title}"><span><i aria-hidden="true">▶</i>PLAY FILM</span></button></div>`:`<img src="${p.cover}" alt="${p.coverAlt||p.title}">`}</div>${projectDescription(p)}<div class="detail-gallery" style="--detail-width:${p.detailFullBleed?"100%":p.detailWidth||"100%"}">${p.video?`<video controls playsinline preload="none" poster="${thumb(p)}"><source src="${p.video}" type="video/mp4"></video>`:""}${(p.images||[]).map((src,n)=>`<img src="${src}" alt="${p.title} project image ${n+1}" loading="lazy" decoding="async">`).join("")}</div><button class="next-project" type="button" data-project="${next.id}"><span>NEXT PROJECT</span><strong>${next.title} →</strong></button>`;
 overlay.hidden=false;document.body.style.overflow="hidden";overlay.scrollTop=0;setTimeout(()=>overlayClose.focus(),0);$$("img",overlayContent).forEach(safeImage);document.title=`${p.title} — KIM HEERIN`;
 overlay.dataset.enter="";void overlay.offsetWidth;
 if(wasOpen)overlay.dataset.enter="swap";else if(zoomIn(p,originRect(el,p.id)))overlay.dataset.enter="zoom";else{overlay.dataset.enter="rise";runVeil("project")}
}
function closeProject(instant){
 if(overlay.hidden||overlay.classList.contains("leaving"))return;
 document.body.style.overflow=$$(".side-panel:not([hidden]):not(.leaving)").length?"hidden":"";document.title="KIM HEERIN — Visual Archive";lastFocus?.focus();
 const done=()=>{overlay.hidden=true;overlay.classList.remove("leaving");overlayContent.innerHTML=""};
 clearTimeout(overlay._t);if(instant===true||reduced){done();return}
 overlay.classList.add("leaving");overlay._t=setTimeout(done,300);
}
function openPanel(id){const p=document.getElementById(id);if(!p)return;clearTimeout(p._t);const was=!p.hidden&&!p.classList.contains("leaving");p.classList.remove("leaving");if(!was){p.hidden=true;void p.offsetWidth}p.hidden=false;document.body.style.overflow="hidden";p.querySelector("[data-close-panel]")?.focus();if(!was){p.scrollTop=0;runVeil(id)}}
function closePanels(){$$(".side-panel:not([hidden])").forEach(p=>{clearTimeout(p._t);if(reduced){p.hidden=true;return}p.classList.add("leaving");p._t=setTimeout(()=>{p.hidden=true;p.classList.remove("leaving")},300)});document.body.style.overflow=""}
const preview=document.createElement("aside");preview.className="preview-sheet";preview.setAttribute("aria-hidden","true");document.body.append(preview);
let previewTimer;
function hidePreview(){clearTimeout(previewTimer);preview.classList.remove("visible");document.body.classList.remove("previewing")}
function showPreview(p){if(introState!=="READY"||!overlay.hidden||!matchMedia("(pointer:fine)").matches)return;preview.innerHTML=`<p>${pad(projects.indexOf(p))}</p><h2>${p.title}</h2><img src="${thumb(p)}" alt=""><small>${p.category}<br>${p.year}</small><footer>VIEW PROJECT →</footer>`;preview.classList.add("visible");document.body.classList.add("previewing")}
document.addEventListener("pointerover",e=>{const target=e.target.closest("[data-project]");if(!target||canvas.contains(target)||target.contains(e.relatedTarget))return;hidePreview();const p=projects.find(p=>p.id===target.dataset.project);if(p)previewTimer=setTimeout(()=>showPreview(p),420)});
document.addEventListener("pointerout",e=>{const target=e.target.closest("[data-project]");if(target&&!target.contains(e.relatedTarget))hidePreview()});
// 소개 화면 보충: 작품 데이터에서 수상·출품 내역, 분야, 도구를 모아 보여 줍니다(작품을 추가하면 같이 늘어남).
function aboutFacts(){
 const addr=$("#about-panel .about-layout address");if(!addr)return;
 const honors=projects.filter(p=>p.award||p.participation).map(p=>`<li><button type="button" data-project="${p.id}"><b>${p.year}</b><span>${p.award||p.participation}${p.award?`<i>수상</i>`:""}</span><em>${shortTitle(p)} →</em></button></li>`).join("");
 const tools=[...new Set(projects.flatMap(p=>(p.tools||[]).map(t=>t.split(" / ").pop().trim())))].filter(t=>!/manual|handmade/i.test(t));
 const isTool=new Set(tools.map(t=>t.toLowerCase()));
 const fields=[...new Set(projects.flatMap(p=>p.category.split("/").map(v=>v.trim())))].filter(f=>!isTool.has(f.toLowerCase())&&!/handmade/i.test(f));
 const chips=a=>a.map(v=>`<span>${v}</span>`).join("");
 addr.insertAdjacentHTML("beforebegin",`<div class="about-facts"><section><h3>AWARDS &amp; ENTRIES</h3><ul>${honors}</ul></section><section><h3>FIELDS</h3><p class="chips">${chips(fields)}</p></section><section><h3>TOOLS</h3><p class="chips">${chips(tools)}</p><h3 class="facts-count">WORKS</h3><p class="facts-num">${String(projects.length).padStart(2,"0")}<small>${GROUPS.map(g=>`${g.ko} ${inGroup(g.key).length}`).join(" · ")} · ${Math.min(...projects.map(p=>+p.year))}—${Math.max(...projects.map(p=>+p.year))}</small></p></section></div>`);
}
renderProjects();aboutFacts();initialCamera();beginIntro();
intro.addEventListener("click",e=>{if(e.target!==skip)finishIntro(false)});skip.addEventListener("click",()=>finishIntro(false));
document.addEventListener("click",e=>{if(e.target.closest("[data-home]")){closePanels();viewport.scrollTo({top:0,behavior:"smooth"});return}const yt=e.target.closest(".yt-play");if(yt){const box=yt.closest("[data-yt]");box.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0&playsinline=1" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;return}const projectEl=e.target.closest("[data-project]");if(projectEl){const p=projects.find(x=>x.id===projectEl.dataset.project);if(p)openProject(p,projectEl);return}const panel=e.target.closest("[data-panel]");if(panel)openPanel(panel.dataset.panel);if(e.target.closest("[data-close-panel]"))closePanels();const filter=e.target.closest("[data-filter]");if(filter){$$("[data-filter]").forEach(b=>b.classList.toggle("active",b===filter));filterArchive(filter.dataset.filter)}const z=e.target.closest("[data-zoom]");if(z){if(z.dataset.zoom==="reset")initialCamera();else zoomAt(camera.scale*(z.dataset.zoom==="in"?1.18:.84))}});
overlayClose.addEventListener("click",closeProject);$("#minimap").addEventListener("click",initialCamera);
addEventListener("keydown",e=>{if(e.key==="Escape"){if(!overlay.hidden)closeProject();else closePanels()}if(e.key==="Enter"||e.key===" "){if(introState!=="READY")finishIntro(false)}});
addEventListener("resize",()=>{updateMinimap()});
const cursor=$("#cursor");addEventListener("pointermove",e=>{cursor.style.left=e.clientX+"px";cursor.style.top=e.clientY+"px";const view=!!e.target.closest("[data-project]");cursor.classList.toggle("view",view);cursor.querySelector("span").textContent=view?"VIEW":""});
})();
