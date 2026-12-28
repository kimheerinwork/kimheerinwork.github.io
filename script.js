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
const STACK=[[6,4,-5],[38,16,4],[14,40,2],[44,50,-3],[4,62,5],[30,30,-2],[48,8,3],[20,58,-4]];
function pageHTML(g,gi){
 const list=inGroup(g.key);
 return `<button type="button" class="book-page" data-group="${g.key}" aria-label="${g.ko} 파일 열기"><span class="page-no">${pad(gi)}</span><span class="page-title">${g.ko}<small>${g.en}</small></span><span class="page-stack">${list.map((p,i)=>{const [x,y,r]=STACK[i%STACK.length];return `<span class="stack-card" data-id="${p.id}" style="left:${x}%;top:${y}%;--r:${r}deg;z-index:${i+1}"><img src="${thumb(p)}" alt="" decoding="async"></span>`}).join("")}</span><span class="page-foot"><span>${String(list.length).padStart(2,"0")} WORKS</span><span class="page-open">OPEN FILE →</span></span></button>`;
}
function renderProjects(){
 canvas.innerHTML=`<section class="book" id="book" aria-label="Works"><div class="book-inner"><div class="book-leaf"><div class="leaf-front">${pageHTML(GROUPS[0],0)}</div><div class="leaf-back" aria-hidden="true"><img src="images/kimheerin-logo.png" width="471" height="138" alt=""><span>VISUAL ARCHIVE</span></div></div><div class="book-right">${pageHTML(GROUPS[1],1)}</div><i class="book-spine" aria-hidden="true"></i></div><p class="book-hint">CLICK A PAGE TO OPEN THE FILE</p></section><section class="file" id="file" hidden></section>`;
 $$("img",canvas).forEach(safeImage);renderMinimap();renderArchive();
}
let fileKey=null;
function openFile(key){
 const gi=GROUPS.findIndex(g=>g.key===key);if(gi<0)return;const g=GROUPS[gi],list=inGroup(key),file=$("#file");fileKey=key;hidePreview();
 file.innerHTML=`<header class="file-head"><button type="button" class="file-back" data-file-close>← BACK TO BOOK</button><div class="file-tabs" role="tablist">${GROUPS.map(t=>`<button type="button" role="tab" aria-selected="${t.key===key}" class="file-tab${t.key===key?" active":""}" data-file-tab="${t.key}">${t.ko}<small>${String(inGroup(t.key).length).padStart(2,"0")}</small></button>`).join("")}</div></header><div class="file-body"><div class="file-label"><p>FILE ${pad(gi)}</p><h2>${g.ko}<span>${g.en}</span></h2><p>${String(list.length).padStart(2,"0")} WORKS</p></div><div class="file-pockets">${list.map((p,i)=>`<button type="button" class="pocket-item" data-project="${p.id}" aria-label="Open ${p.title} project" style="--i:${i};--r:${[-1.6,1.2,-.8,1.8,-1.2,.9][i%6]}deg"><span class="print"><img src="${thumb(p)}" alt="${p.coverAlt||p.title}" decoding="async"></span><span class="pocket"><span class="pocket-no">${pad(i)}</span><strong>${p.title}</strong><small>${p.category}<br>${p.date||p.year}</small>${p.award||p.participation?`<em>${p.award||p.participation}</em>`:""}<span class="pocket-view">VIEW PROJECT →</span></span></button>`).join("")}</div></div>`;
 $$("img",file).forEach(safeImage);file.hidden=false;canvas.dataset.view="file";viewport.scrollTo({top:0});
}
function closeFile(){if(!fileKey)return;fileKey=null;$("#file").hidden=true;canvas.dataset.view="book";viewport.scrollTo({top:0});$(`.book-page`,canvas)?.focus({preventScroll:true})}
function initialCamera(){camera={x:0,y:0,scale:1};world.style.transform="none"}
function applyCamera(){world.style.transform=`translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.scale})`;updateMinimap()}
function clampScale(v){return Math.max(.22,Math.min(1.7,v))}
function zoomAt(next,cx=innerWidth/2,cy=innerHeight/2){const old=camera.scale,newScale=clampScale(next);camera.x=cx-(cx-camera.x)*(newScale/old);camera.y=cy-(cy-camera.y)*(newScale/old);camera.scale=newScale;applyCamera()}
function renderMinimap(){const dots=$("#minimap-dots");dots.innerHTML=projects.map(p=>{const c=p.canvas||{};return `<b style="left:${((c.x||0)/WORLD.w)*100}%;top:${((c.y||0)/WORLD.h)*100}%"></b>`}).join("")}
function updateMinimap(){const v=$("#minimap-view");if(!v)return;const w=Math.min(100,(innerWidth/(WORLD.w*camera.scale))*100),h=Math.min(100,(innerHeight/(WORLD.h*camera.scale))*100);v.style.width=w+"%";v.style.height=h+"%";v.style.left=Math.max(0,Math.min(100-w,(-camera.x/(WORLD.w*camera.scale))*100))+"%";v.style.top=Math.max(0,Math.min(100-h,(-camera.y/(WORLD.h*camera.scale))*100))+"%"}
function beginIntro(){
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){finishIntro(true);return}
 introState="FALLING";pile.innerHTML=projects.slice(0,8).map((p,i)=>{
   const width=.9*(innerWidth<768?Math.min(220,innerWidth*.5):Math.min(310,Math.max(220,innerWidth*.22)));
   const spread=Math.min(innerWidth*.15,190);
   const x=[-.85,.55,-.38,.8,0,-.65,.35,0][i%8]*spread-width/2;
   const y=-Math.min(innerHeight*.28,220)-i*16;
   const r=[-6,5,-3,6,-1,3,-4,2][i%8],tilt=[57,53,49,46,42,40,38,36][i%8];
   return `<div class="intro-card falling" style="width:${width}px;--delay:${.8+i*.45}s;--duration:${1.35+(i%3)*.12}s;--start-x:${x*1.2}px;--start-r:${r}deg;--pile-x:${x}px;--pile-y:${y}px;--pile-r:${r}deg;--pile-tilt:${tilt}deg;z-index:${i+1}"><img src="${thumb(p)}" alt="" decoding="async"></div>`
 }).join("");
 introTimer=setTimeout(()=>{introState="WAITING";intro.classList.add("waiting")},900+projects.slice(0,8).length*420+1250);
}
function finishIntro(immediate=false){
 if(introState==="READY"||introState==="DISPERSING")return;
 clearTimeout(introTimer);introState="DISPERSING";intro.classList.remove("waiting");
 const complete=()=>{introState="READY";intro.hidden=true;document.body.classList.remove("intro-active");document.body.classList.add("ready");};
 if(immediate||matchMedia("(prefers-reduced-motion: reduce)").matches){complete();return}
 const cards=$$(".intro-card",pile),book=$("#book");
 // Preserve each print's current pose, including a click during its fall.
 const poses=cards.map(card=>({transform:getComputedStyle(card).transform,w:card.offsetWidth,h:card.offsetHeight}));
 // 책이 다 펼쳐진 상태에서 각 사진이 꽂힐 자리를 먼저 잰 뒤, 펼쳐지는 동작을 시작합니다.
 const slots=cards.map((card,i)=>{const t=$(`.stack-card[data-id="${projects[i].id}"]`,canvas);if(!t)return null;const r=t.getBoundingClientRect();return {cx:r.left+r.width/2,cy:r.top+r.height/2,w:t.offsetWidth,h:t.offsetHeight,rot:parseFloat(t.style.getPropertyValue("--r"))||0}});
 intro.classList.add("dispersing");book.classList.add("opening");
 const motions=cards.map((card,i)=>{
   const pose=poses[i],slot=slots[i];if(!slot){card.style.opacity=0;return Promise.resolve()}
   const x=slot.cx-innerWidth/2,y=slot.cy-innerHeight,sx=slot.w/pose.w,sy=slot.h/pose.h;
   card.style.animation="none";card.style.transformOrigin="0 0";
   const end=`translate3d(${x}px,${y}px,0) rotate(${slot.rot}deg) translate(${-slot.w/2}px,${-slot.h/2}px) scale(${sx},${sy})`;
   const mid=`translate3d(${x+(i%2?45:-45)}px,${y-60}px,0) rotate(${i%2?4:-4}deg) translate(${-slot.w/2}px,${-slot.h/2}px) scale(${sx*1.1},${sy*1.1})`;
   const flight=card.animate([{transform:pose.transform},{transform:pose.transform+" scale(.97)",offset:.07},{transform:mid,offset:.55},{transform:end}],{duration:2300+i*70,easing:"cubic-bezier(.22,.65,.25,1)",fill:"forwards"});
   return flight.finished.catch(()=>{});
 });
 Promise.all(motions).then(complete);
}
function renderArchive(){const cats=["ALL",...new Set(projects.flatMap(p=>p.category.split("/").map(v=>v.trim().toUpperCase())) )];$("#archive-filters").innerHTML=cats.map((c,i)=>`<button type="button" class="${i===0?"active":""}" data-filter="${c}">${c}</button>`).join("");filterArchive("ALL")}
function filterArchive(filter){$("#archive-index").innerHTML=projects.filter(p=>filter==="ALL"||p.category.toUpperCase().includes(filter)).map(p=>{const i=projects.indexOf(p);return `<button class="archive-row" type="button" data-project="${p.id}"><span>${pad(i)}</span><strong>${p.title}</strong><span>${p.category}</span><span>${p.year}</span></button>`}).join("")}
function paragraphs(text){return (text||"").split("\n\n").map(v=>`<p>${v}</p>`).join("")}
function projectDescription(p){
 if(!p.sections)return `<div class="detail-description"><p>DESCRIPTION</p><section lang="ko"><h2>한국어 설명</h2>${paragraphs(p.descriptionKo||p.description)}</section><section lang="en"><h2>ENGLISH DESCRIPTION</h2>${paragraphs(p.descriptionEn||p.description)}</section></div>`;
 return `<div class="film-description" lang="ko">${p.sections.map(s=>`<section><h2>${s.heading}</h2>${s.quote?`<blockquote>${s.quote.split("\n").join("<br>")}</blockquote>`:""}${paragraphs(s.text)}</section>`).join("")}${p.credits?.length?`<section lang="en"><h2>CREDITS</h2><dl>${(p.credits||[]).map(([role,name])=>`<div><dt>${role}</dt><dd>${name}</dd></div>`).join("")}</dl><p>${p.copyright||""}</p></section>`:""}</div>`;
}
function openProject(p){
 hidePreview();
 const i=projects.indexOf(p),next=projects[(i+1)%projects.length];lastFocus=document.activeElement;sessionStorage.setItem("canvasState",JSON.stringify(camera));overlayNumber.textContent=`${pad(i)} / ${String(projects.length).padStart(2,"0")}`;
 overlayContent.innerHTML=`<header class="detail-head"><h1 id="overlay-title">${p.title}${p.subtitle?`<span>${p.subtitle}</span>`:""}</h1><dl class="detail-facts"><div><dt>YEAR</dt><dd>${p.date||p.year}</dd></div><div><dt>TYPE</dt><dd>${p.category}</dd></div>${p.award?`<div><dt>AWARD</dt><dd>${p.award}</dd></div>`:""}${p.participation?`<div><dt>ENTRY</dt><dd>${p.participation}</dd></div>`:""}<div><dt>TOOLS</dt><dd>${(p.tools||[]).join("<br>")}</dd></div>${p.bgm?`<div><dt>BGM</dt><dd>${p.bgm}</dd></div>`:""}</dl></header><div class="detail-cover"><img src="${p.cover}" alt="${p.coverAlt||p.title}"></div>${projectDescription(p)}<div class="detail-gallery" style="--detail-width:${p.detailFullBleed?"100%":p.detailWidth||"100%"}">${p.video?`<video controls playsinline preload="none" poster="${thumb(p)}"><source src="${p.video}" type="video/mp4"></video>`:""}${(p.images||[]).map((src,n)=>`<img src="${src}" alt="${p.title} project image ${n+1}" loading="lazy" decoding="async">`).join("")}</div><button class="next-project" type="button" data-project="${next.id}"><span>NEXT PROJECT</span><strong>${next.title} →</strong></button>`;
 overlay.hidden=false;document.body.style.overflow="hidden";overlay.scrollTop=0;setTimeout(()=>overlayClose.focus(),0);$$("img",overlayContent).forEach(safeImage);document.title=`${p.title} — KIM HEERIN`;
}
function closeProject(){overlay.hidden=true;overlayContent.innerHTML="";document.body.style.overflow="";document.title="KIM HEERIN — Visual Archive";lastFocus?.focus()}
function openPanel(id){const p=document.getElementById(id);if(!p)return;p.hidden=false;document.body.style.overflow="hidden";p.querySelector("[data-close-panel]")?.focus()}
function closePanels(){$$(`.side-panel`).forEach(p=>p.hidden=true);document.body.style.overflow=""}
const preview=document.createElement("aside");preview.className="preview-sheet";preview.setAttribute("aria-hidden","true");document.body.append(preview);
let previewTimer;
function hidePreview(){clearTimeout(previewTimer);preview.classList.remove("visible");document.body.classList.remove("previewing")}
function showPreview(p){if(introState!=="READY"||!overlay.hidden||!matchMedia("(pointer:fine)").matches)return;preview.innerHTML=`<p>${pad(projects.indexOf(p))}</p><h2>${p.title}</h2><img src="${thumb(p)}" alt=""><small>${p.category}<br>${p.year}</small><footer>VIEW PROJECT →</footer>`;preview.classList.add("visible");document.body.classList.add("previewing")}
document.addEventListener("pointerover",e=>{const target=e.target.closest("[data-project]");if(!target||canvas.contains(target)||target.contains(e.relatedTarget))return;hidePreview();const p=projects.find(p=>p.id===target.dataset.project);if(p)previewTimer=setTimeout(()=>showPreview(p),420)});
document.addEventListener("pointerout",e=>{const target=e.target.closest("[data-project]");if(target&&!target.contains(e.relatedTarget))hidePreview()});
renderProjects();initialCamera();beginIntro();
intro.addEventListener("click",e=>{if(e.target!==skip)finishIntro(false)});skip.addEventListener("click",()=>finishIntro(false));
document.addEventListener("click",e=>{const g=e.target.closest("[data-group],[data-file-tab]");if(g&&introState==="READY"){openFile(g.dataset.group||g.dataset.fileTab);return}if(e.target.closest("[data-file-close]")){closeFile();return}const projectEl=e.target.closest("[data-project]");if(projectEl){const p=projects.find(x=>x.id===projectEl.dataset.project);if(p)openProject(p);return}const panel=e.target.closest("[data-panel]");if(panel)openPanel(panel.dataset.panel);if(e.target.closest("[data-close-panel]"))closePanels();const filter=e.target.closest("[data-filter]");if(filter){$$("[data-filter]").forEach(b=>b.classList.toggle("active",b===filter));filterArchive(filter.dataset.filter)}const z=e.target.closest("[data-zoom]");if(z){if(z.dataset.zoom==="reset")initialCamera();else zoomAt(camera.scale*(z.dataset.zoom==="in"?1.18:.84))}});
overlayClose.addEventListener("click",closeProject);$("#minimap").addEventListener("click",initialCamera);
addEventListener("keydown",e=>{if(e.key==="Escape"){if(!overlay.hidden)closeProject();else if($$(".side-panel:not([hidden])").length)closePanels();else closeFile()}if(e.key==="Enter"||e.key===" "){if(introState!=="READY")finishIntro(false)}});
addEventListener("resize",()=>{updateMinimap()});
const cursor=$("#cursor");addEventListener("pointermove",e=>{cursor.style.left=e.clientX+"px";cursor.style.top=e.clientY+"px";const view=!!e.target.closest("[data-project],[data-group]");cursor.classList.toggle("view",view);cursor.querySelector("span").textContent=view?(e.target.closest("[data-group]")?"OPEN":"VIEW"):""});
})();
