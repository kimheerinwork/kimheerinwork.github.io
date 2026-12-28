/* 사이트 공통 연출: ① 스멀스멀 피어오르는 연기 ② 내용이 아래에서 번지듯 올라오는 등장 */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ───────── ① 연기 ─────────
     작은 캔버스에 부드러운 연기 덩어리를 그려 크게 늘려 보여 줍니다(가볍게 돌아가도록).
     화면에 안 보이면 멈춥니다. */
  const sprites = new Map();
  function sprite(rgb) {
    if (sprites.has(rgb)) return sprites.get(rgb);
    const list = [0, 1, 2].map(() => {
      const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
      for (let k = 0; k < 9; k++) {
        const x = 64 + (Math.random() - .5) * 52, y = 64 + (Math.random() - .5) * 52, r = 22 + Math.random() * 24;
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},.34)`); gr.addColorStop(.6, `rgba(${rgb},.12)`); gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      }
      return c;
    });
    sprites.set(rgb, list); return list;
  }
  function smoke(host, opt = {}) {
    const o = Object.assign({ colors: ["255,255,255"], count: 22, alpha: .5, speed: 1, size: [.22, .5], reach: 1, className: "", before: null }, opt);
    const cv = document.createElement("canvas"); cv.className = "smoke " + o.className; cv.setAttribute("aria-hidden", "true");
    if (o.before) host.insertBefore(cv, o.before); else host.prepend(cv);
    const g = cv.getContext("2d"); let W = 0, H = 0, parts = [], raf = 0, visible = true, last = 0, alive = true;
    const spawn = (warm, at) => {
      const rgb = o.colors[Math.floor(Math.random() * o.colors.length)], r = H * (o.size[0] + Math.random() * (o.size[1] - o.size[0]));
      const p = { img: sprite(rgb)[Math.floor(Math.random() * 3)], x: Math.random() * W, y: H + r * .55, r, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .08,
        vy: -(H * (.022 + Math.random() * .03)) * o.speed, sway: W * (.01 + Math.random() * .03), f: .12 + Math.random() * .22, ph: Math.random() * 6.28,
        life: (11 + Math.random() * 9) / o.speed * o.reach, age: 0, a: o.alpha * (.45 + Math.random() * .55), grow: .5 + Math.random() * .7, vx: 0 };
      if (at) { p.x = at.x + (Math.random() - .5) * at.spread; p.y = at.y + (Math.random() - .5) * at.spread * .5; p.r *= .55; p.vy *= 2.4 + Math.random() * 2; p.vx = (Math.random() - .5) * W * .09; p.life = 2.6 + Math.random() * 2.4; p.a = Math.min(.9, o.alpha * 1.5); }
      else if (warm) { p.age = Math.random() * p.life; p.y += p.vy * p.age; }
      parts.push(p);
    };
    const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; W = cv.width = Math.max(120, Math.round(w / 5)); H = cv.height = Math.max(80, Math.round(h / 5)); if (!parts.length) for (let i = 0; i < o.count; i++) spawn(true); draw(0); };
    function draw(dt) {
      g.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.age += dt; if (p.age > p.life) { parts.splice(i, 1); continue; }
        const k = p.age / p.life, env = Math.min(1, k / .22) * Math.min(1, (1 - k) / .5), r = p.r * (1 + k * p.grow);
        p.y += p.vy * dt; p.x += p.vx * dt; p.vx *= .985; p.rot += p.vr * dt;
        const x = p.x + Math.sin(p.ph + p.age * p.f) * p.sway;
        g.globalAlpha = p.a * env; g.setTransform(Math.cos(p.rot), Math.sin(p.rot), -Math.sin(p.rot), Math.cos(p.rot), x, p.y); g.drawImage(p.img, -r, -r, r * 2, r * 2);
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    }
    function loop(now) {
      raf = 0; if (!alive || !visible || document.hidden) return;
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      let base = 0; for (const p of parts) if (!p.vx) base++;
      if (base < o.count && Math.random() < .5) spawn(false);
      draw(dt); raf = requestAnimationFrame(loop);
    }
    const run = () => { if (!raf && alive && visible && !reduced) { last = 0; raf = requestAnimationFrame(loop); } };
    new ResizeObserver(size).observe(host);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(cv);
    document.addEventListener("visibilitychange", run);
    size(); run();
    return {
      burst(x, y, n = 16, spread = 60) { if (reduced) return; const r = cv.getBoundingClientRect(); for (let i = 0; i < n; i++) spawn(false, { x: (x - r.left) / r.width * W, y: (y - r.top) / r.height * H, spread: spread / 5 }); run(); },
      stop() { alive = false; cancelAnimationFrame(raf); cv.remove(); }
    };
  }
  /* 진짜 연기처럼 보이는 버전: 노이즈를 겹쳐 흐르게 하는 셰이더(WebGL). 안 되는 기기에서는 위의 방식으로 대신합니다.
     colors: 연기 색 4가지, amount: 진하기, reach: 화면 아래에서 어디까지 올라오는지(1 = 맨 위) */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  function glSmoke(host, opt = {}) {
    const o = Object.assign({ colors: ["#ffffff", "#b8d1c8", "#c9cbe8", "#f2cfdb"], amount: .8, reach: .8, speed: 1, scale: 2.2, className: "" }, opt);
    if (reduced) return smoke(host, { className: o.className, count: 14, alpha: .4 });
    const cv = document.createElement("canvas"); cv.className = "smoke " + o.className; cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return smoke(host, { className: o.className, colors: ["255,255,255", "184,209,200", "205,206,232", "244,214,224"], alpha: .5 });
    host.prepend(cv);
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;uniform float t,reach,amount,scale;uniform vec3 c1,c2,c3,c4;uniform vec3 puff;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/res;vec2 p=vec2(uv.x*res.x/res.y,uv.y)*scale;
  p.y-=t*.06;                                            // 위로 천천히 흐름
  vec2 q=vec2(fbm(p+vec2(0.,t*.02)),fbm(p+vec2(5.2,1.3)-vec2(0.,t*.03)));
  vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.014),fbm(p+3.*q+vec2(8.3,2.8)-t*.01));
  float d=fbm(p+3.2*r);
  float w=smoothstep(.36,.8,d+(q.x-.5)*.3);              // 가닥이 보이도록 또렷하게
  float m=smoothstep(reach,0.,uv.y+(r.x-.5)*.4);         // 아래가 짙고 위로 갈수록 옅게
  vec2 pd=(uv-puff.xy)*vec2(res.x/res.y,1.);float pr=.12+puff.z*.5;
  float pf=exp(-dot(pd,pd)/(pr*pr))*max(0.,1.-puff.z)*step(0.,puff.z);   // 클릭한 자리에서 훅 피어오름
  float a=clamp((w*m+pf*(.45+w*.9))*amount,0.,1.);
  vec3 col=mix(c1,c2,smoothstep(.25,.8,q.y));col=mix(col,c3,smoothstep(.3,.85,r.y)*.75);col=mix(col,c4,smoothstep(.5,.9,d)*.55);
  gl_FragColor=vec4(col*a,a);
}`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cv.remove(); return smoke(host, { className: o.className }); }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(prog, n);
    ["c1", "c2", "c3", "c4"].forEach((n, i) => gl.uniform3fv(U(n), hex(o.colors[i % o.colors.length])));
    gl.uniform1f(U("reach"), o.reach); gl.uniform1f(U("amount"), o.amount); gl.uniform1f(U("scale"), o.scale);
    const uT = U("t"), uRes = U("res"), uPuff = U("puff");
    let raf = 0, visible = true, alive = true, last = 0, time = Math.random() * 100, lastDraw = 0, puff = [0, 0, -1];
    const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const k = Math.min(1 / 3, 520 / w); cv.width = Math.max(64, Math.round(w * k)); cv.height = Math.max(64, Math.round(h * k)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uRes, cv.width, cv.height); frame(); };
    function frame() { gl.uniform1f(uT, time); gl.uniform3f(uPuff, puff[0], puff[1], puff[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function loop(now) {
      raf = 0; if (!alive || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
      if (now - lastDraw < 30) return;                    // 초당 약 30장이면 충분
      const dt = Math.min(.06, (now - (last || now)) / 1000); last = now; lastDraw = now;
      time += dt * o.speed; if (puff[2] >= 0) { puff[2] += dt / 2.6; if (puff[2] > 1) puff[2] = -1; }
      frame();
    }
    const run = () => { if (!raf && alive && visible) { last = 0; raf = requestAnimationFrame(loop); } };
    new ResizeObserver(size).observe(host);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(cv);
    document.addEventListener("visibilitychange", run);
    size(); run();
    return {
      burst(x, y) { const r = cv.getBoundingClientRect(); puff = [(x - r.left) / r.width, 1 - (y - r.top) / r.height, 0]; run(); },
      stop() { alive = false; cancelAnimationFrame(raf); gl.getExtension("WEBGL_lose_context")?.loseContext(); cv.remove(); }
    };
  }
  window.SMOKE = glSmoke;

  /* 인트로: 민트 바탕 위로 흰 연기가 피어올라 사진 더미를 스침 */
  const intro = $("#intro");
  if (intro && !intro.hidden) {
    const fog = glSmoke(intro, { colors: ["#ffffff", "#f1faf6", "#fbf0c4", "#f7d6e1"], amount: .42, reach: .62, speed: .8, className: "smoke-intro" })   // 아래쪽에만 옅게;
    // 클릭하면 사진 더미에서 연기가 훅 피어오르고, 인트로가 끝나면 정리
    new MutationObserver(() => {
      if (intro.classList.contains("dispersing") && !intro.dataset.puffed) { intro.dataset.puffed = "1"; fog.burst(innerWidth / 2, innerHeight * .74); }
      if (intro.hidden) fog.stop();
    }).observe(intro, { attributes: true, attributeFilter: ["class", "hidden"] });
    // 마우스를 움직이면 로고와 사진 더미가 서로 반대로 아주 조금 밀려 깊이감이 생김
    if (!reduced) intro.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; intro.style.setProperty("--mx", (e.clientX / innerWidth - .5) * 2); intro.style.setProperty("--my", (e.clientY / innerHeight - .5) * 2); }, { passive: true });
    // 부제 글자를 한 자씩 올라오게
    const sub = $(".intro-sub", intro);
    if (sub && !reduced) sub.innerHTML = [...sub.textContent].map((ch, i) => ch === " " ? " " : `<i style="--i:${i}">${ch}</i>`).join("");
  }
  /* 바인더가 놓인 바닥: 파스텔 연기가 아래에서 천천히 피어오름 */
  const book = $("#book");
  if (book) {
    const fog = glSmoke(book, { colors: ["#f4f4fa", "#8fc3b0", "#a9adf0", "#f7a8c2"], amount: 1, reach: 1.3, speed: .8, className: "smoke-stage" });
    book.addEventListener("click", e => { if (e.target.closest("[data-project],.binder-canvas")) fog.burst(e.clientX, e.clientY); });
  }
  /* 메뉴와 푸터 */
  const menu = $("#identity-menu"); if (menu) glSmoke(menu, { colors: ["#b8d1c8", "#c5c7ea", "#ffffff", "#f4c9d8"], amount: .7, reach: .95, speed: .7, className: "smoke-menu" });
  $$("#canvas-world > .identity-footer").forEach(f => smoke(f, { colors: ["255,255,255", "255,255,255", "205,206,232"], count: 12, alpha: .55, speed: .7, size: [.5, 1], className: "smoke-foot" }));

  /* ───────── ② 등장: 아래에서 흐릿하게 올라오며 또렷해짐 ───────── */
  const RISE = [".side-panel>header", ".side-panel>h2", ".archive-filters", ".archive-row", ".about-profile", ".about-copy>p", ".about-statement p", ".about-facts section", ".about-layout address", ".contact-composition>*",
    ".detail-head h1", ".detail-facts>div", ".detail-cover", ".detail-description>*", ".film-description section", ".detail-gallery>*", ".next-project",
    ".identity-menu-nav button", ".identity-menu-copy p", ".menu-contact>*", ".inline-about>h2", ".footer-composition>*"].join(",");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: .05 });
  function prepare(root) {
    if (reduced) return;
    let n = 0, lastTop = null;
    $$(RISE, root).forEach(el => {
      io.unobserve(el); el.classList.remove("in"); el.setAttribute("data-rise", "");
      const top = el.getBoundingClientRect().top; if (lastTop !== null && Math.abs(top - lastTop) > innerHeight * .6) n = 0; lastTop = top;   // 한 화면 안에서만 순서대로
      el.style.setProperty("--d", Math.min(n++, 9));
      requestAnimationFrame(() => requestAnimationFrame(() => io.observe(el)));
    });
  }
  // 패널·상세 화면·메뉴가 열릴 때마다 다시 올라오게
  $$(".side-panel,.project-overlay").forEach(p => new MutationObserver(() => { if (!p.hidden) prepare(p); }).observe(p, { attributes: true, attributeFilter: ["hidden"] }));
  const oc = $("#overlay-content"); if (oc) new MutationObserver(() => { if (oc.children.length) prepare(oc); }).observe(oc, { childList: true });
  const ai = $("#archive-index"); if (ai) new MutationObserver(() => { const p = ai.closest(".side-panel"); if (p && !p.hidden) prepare(ai); }).observe(ai, { childList: true });
  if (menu) new MutationObserver(() => { if (menu.open) prepare(menu); }).observe(menu, { attributes: true, attributeFilter: ["open"] });
  const world = $("#canvas-world"); if (world) prepare(world);

  /* ───────── ③ 마우스 포인터 ─────────
     불가사리 커서는 그대로 두고, 그 뒤를 민트 고리가 한 박자 늦게 따라옵니다.
     누를 수 있는 곳에서는 고리가 커지며 VIEW·OPEN·PLAY·CLOSE가 뜨고, 움직이면 작은 별이 피어올랐다 사라지고, 누르면 별이 터집니다. */
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const ring = document.createElement("div"); ring.className = "ptr"; ring.setAttribute("aria-hidden", "true"); ring.innerHTML = "<span></span>";
    const label = ring.firstChild, cv = document.createElement("canvas"); cv.className = "ptr-trail"; cv.setAttribute("aria-hidden", "true");
    document.body.append(cv, ring);
    const g = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2), COLORS = ["#5fa893", "#a9adf0", "#f7a8c2", "#ffffff", "#5fa893"];
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, vx = 0, vy = 0, raf = 0, shown = false, lx = x, ly = y, parts = [];
    const fit = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }; fit(); addEventListener("resize", fit);
    const emit = (n, burst) => { if (reduced) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, sp = burst ? 1.6 + Math.random() * 2.6 : 0;
      parts.push({ x: x + (Math.random() - .5) * (burst ? 6 : 14), y: y + (Math.random() - .5) * (burst ? 6 : 14), vx: burst ? Math.cos(a) * sp : (Math.random() - .5) * .35, vy: burst ? Math.sin(a) * sp : -.2 - Math.random() * .5,
        r: (burst ? 4 : 2.6) + Math.random() * 4, rot: Math.random() * 6.283, vr: (Math.random() - .5) * .12, life: 0, max: (burst ? 34 : 46) + Math.random() * 30, col: COLORS[Math.floor(Math.random() * COLORS.length)] }); }
      if (parts.length > 90) parts.splice(0, parts.length - 90); };
    function frame() {
      raf = 0;
      vx = (vx + (x - rx) * .16) * .64; vy = (vy + (y - ry) * .16) * .64; rx += vx; ry += vy;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      g.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; if (++p.life > p.max) { parts.splice(i, 1); continue; }
        p.x += p.vx; p.y += p.vy; p.vx *= .95; p.vy = p.vy * .95 - .012; p.rot += p.vr;       // 천천히 위로 떠오르며 사라짐
        const k = p.life / p.max, r = p.r * (1 - k * .55);
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = Math.min(1, k * 6) * (1 - k); g.fillStyle = p.col; g.beginPath();
        for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * .3 : r, a = j / 8 * 6.283; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        g.closePath(); g.fill(); g.restore();
      }
      if (parts.length || Math.abs(x - rx) + Math.abs(y - ry) > .3 || Math.abs(vx) + Math.abs(vy) > .05) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    function kindOf(t) {
      if (!t || !t.closest) return "";
      const c3 = t.classList.contains("binder-canvas") ? t.dataset.hover : "";
      if (t.closest(".yt-play")) return "PLAY";
      if (t.closest("[data-project]") || c3 === "photo") return "VIEW";
      if (t.closest("[data-close-panel],[data-menu-close],#overlay-close")) return "CLOSE";
      if (t.closest("#intro") && !t.closest("#intro-skip")) return "OPEN";
      if (c3 || t.closest(".pocket-cell[data-panel],.index-tabs button")) return "OPEN";
      return t.closest("a,button,[role=button]") ? "·" : "";
    }
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = lx = x; ry = ly = y; ring.classList.add("on"); }
      if (Math.hypot(x - lx, y - ly) > 30) { emit(1, false); lx = x; ly = y; }
      const k = kindOf(e.target); ring.classList.toggle("hot", k === "·"); ring.classList.toggle("label", k.length > 1); if (k.length > 1) label.textContent = k; else if (label.textContent) label.textContent = "";
      kick();
    }, { passive: true });
    addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; ring.classList.add("down"); emit(10, true); kick(); }, { passive: true });
    addEventListener("pointerup", () => ring.classList.remove("down"), { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { shown = false; ring.classList.remove("on"); });
    // 메뉴(dialog)는 맨 위 층에 뜨므로, 열려 있는 동안에는 포인터 효과를 그 안으로 옮김
    if (menu) new MutationObserver(() => (menu.open ? menu : document.body).append(cv, ring)).observe(menu, { attributes: true, attributeFilter: ["open"] });
  }

  /* 스크롤하면 헤더 뒤가 살짝 흐려지게 */
  const vp = $("#canvas-viewport"), header = $(".site-header");
  if (vp && header) vp.addEventListener("scroll", () => header.classList.toggle("scrolled", vp.scrollTop > 40), { passive: true });
})();
