/* 3D 투명 포켓 바인더.
   화면의 DOM 바인더(.book-inner)는 그대로 두고(키보드·보조기기용), 그 위에 WebGL로 같은 내용을 3D로 그립니다.
   클릭은 전부 DOM 버튼으로 넘기므로 작품 데이터·상세 화면 로직은 script.js 그대로입니다. */
import * as THREE from "./vendor/three.module.min.js";

const projects = window.PORTFOLIO_PROJECTS || [];
const book = document.querySelector("#book");
const dom = book && book.querySelector(".book-inner");

function supported() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}
if (book && dom && supported()) {
  // 타이틀 카드·이름표 글자를 캔버스에 그리기 전에 글꼴을 먼저 불러옴(최대 1.5초 대기)
  const wait = document.fonts?.load ? Promise.all([document.fonts.load('800 80px Pretendard', 'KIM HEERIN'), document.fonts.load('600 40px Pretendard', '공모전작 개인작'), document.fonts.load('700 40px Pretendard', '최우수상 입상'), document.fonts.load('italic 400 80px "Instrument Serif"', 'Say hello.'), document.fonts.load('400 24px "DM Mono"', '01')]).catch(() => {}) : Promise.resolve();
  Promise.race([wait, new Promise(r => setTimeout(r, 1500))]).then(init);
}

function init() {
  /* ── 데이터: DOM에서 그대로 읽음 ── */
  const sheetsData = [...dom.querySelectorAll(".sheet")].map(sheet => ({
    key: sheet.dataset.sheet,
    label: [...(sheet.querySelector(".sheet-label")?.childNodes || [])].map(n => n.textContent.trim()).filter(Boolean).join("   "),
    cells: [...sheet.querySelectorAll(".pocket-cell")].map(cell => {
      const id = cell.dataset.project; const p = projects.find(x => x.id === id);
      if (id) return { id, p, el: cell, award: cell.dataset.award || "", no: cell.querySelector(".cell-label b")?.textContent || "", caption: cell.dataset.short || p?.title || "" };
      if (cell.dataset.info) return { info: cell.dataset.info, el: cell, no: "", caption: `${cell.dataset.title} · ${cell.dataset.ko}`, name: cell.dataset.title, ko: cell.dataset.ko };
      return { title: true };
    })
  }));
  const tabsData = [...dom.querySelectorAll(".index-tabs button")].map(el => ({ el, text: el.textContent.trim() }));

  /* ── 치수 ── */
  const CELL = 1, PAD = 0.09, GAP = 0.42;
  const rows = Math.max(...sheetsData.map(s => Math.ceil(s.cells.length / 2)), 1);
  const SW = CELL * 2 + PAD * 2, SH = CELL * rows + PAD * 2;
  const CW = SW * 2 + GAP + 0.46, CH = SH + 0.42;
  const TAB_W = 0.2, FULL_W = CW + TAB_W * 2;

  /* ── 렌더러 ── */
  const canvas = document.createElement("canvas"); canvas.className = "binder-canvas"; canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  book.prepend(canvas); book.classList.add("is-3d");
  const tip = document.createElement("div"); tip.className = "binder-tip"; tip.setAttribute("aria-hidden", "true"); book.append(tip);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const rig = new THREE.Group(); scene.add(rig);          // 기울기(시차)
  const orient = new THREE.Group(); rig.add(orient);      // 세로 화면이면 90° 회전
  const binder = new THREE.Group(); orient.add(binder);   // 펼쳐질 때 좌우 이동

  /* ── 도우미 ── */
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const rrGeo = (w, h, r) => { const g = new THREE.ShapeGeometry(rr(w, h, r), 10); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
  const cnv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif', MONO = '"DM Mono",ui-monospace,Menlo,monospace', SERIF = '"Instrument Serif","Times New Roman",serif';

  /* ── 비닐 구김: 높이맵 → 노멀맵 ── */
  function crinkleNormal(size, cols, rws, wrinkles, grid) {
    const c = cnv(size, size), x = c.getContext("2d");
    x.fillStyle = "#808080"; x.fillRect(0, 0, size, size);
    const cw = size / cols, ch = size / rws;
    if (grid) for (let i = 0; i < cols; i++) for (let j = 0; j < rws; j++) {   // 칸마다 살짝 부푼 비닐
      const g = x.createRadialGradient((i + .5) * cw, (j + .5) * ch, 0, (i + .5) * cw, (j + .5) * ch, cw * .72);
      g.addColorStop(0, "rgba(255,255,255,.16)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(i * cw, j * ch, cw, ch);
    }
    // 구김은 작은 캔버스에 그린 뒤 키워서 부드럽게(실제 비닐처럼 넓고 완만한 주름)
    const lo = cnv(192, 192), lx = lo.getContext("2d"), ls = 192; lx.lineCap = "round"; lx.clearRect(0, 0, ls, ls);
    const soft = (pts, width, col, a) => { for (const k of [1, .7, .42, .2]) { lx.strokeStyle = `rgba(${col},${col},${col},${a * (1.2 - k)})`; lx.lineWidth = Math.max(1, width * k); lx.beginPath(); lx.moveTo(pts[0], pts[1]); lx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); lx.stroke(); } };
    for (let i = 0; i < wrinkles; i++) {
      const big = i < wrinkles * .25, len = ls * (big ? .5 + rnd() * .7 : .15 + rnd() * .4), ang = rnd() * Math.PI * 2;
      let x0 = rnd() * ls, y0 = rnd() * ls;
      if (!big && grid && rnd() < .5) { x0 = Math.round(rnd() * cols) * (ls / cols) + (rnd() - .5) * 14; y0 = Math.round(rnd() * rws) * (ls / rws) + (rnd() - .5) * 14; }
      const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len, bend = (rnd() - .5) * len * .6;
      soft([x0, y0, (x0 + x1) / 2 - Math.sin(ang) * bend, (y0 + y1) / 2 + Math.cos(ang) * bend, x1, y1], big ? 14 + rnd() * 16 : 4 + rnd() * 7, rnd() < .55 ? 255 : 0, big ? .05 + rnd() * .07 : .14 + rnd() * .2);
    }
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(lo, 0, 0, size, size);
    x.lineCap = "round";
    const stroke = (pts, width, col, a) => { for (const k of [1, .62, .34, .14]) { x.strokeStyle = `rgba(${col},${col},${col},${a * (1.25 - k)})`; x.lineWidth = Math.max(1, width * k); x.beginPath(); x.moveTo(pts[0], pts[1]); x.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); x.stroke(); } };
    if (grid) {   // 포켓 접합선(눌린 자리)
      const seam = (a, b, c2, d) => stroke([a, b, (a + c2) / 2, (b + d) / 2, c2, d], size * .012, 0, .32);
      for (let i = 1; i < cols; i++) seam(i * cw, 0, i * cw, size);
      for (let j = 1; j < rws; j++) seam(0, j * ch, size, j * ch);
      const m = size * .012; seam(m, m, size - m, m); seam(m, size - m, size - m, size - m); seam(m, m, m, size - m); seam(size - m, m, size - m, size - m);
    }
    // 8비트 높이값 그대로 쓰면 줄무늬가 생기므로 실수로 옮겨 한 번 더 부드럽게 한 뒤 기울기를 구함
    const src = x.getImageData(0, 0, size, size).data, out = x.createImageData(size, size), o = out.data;
    let hgt = new Float32Array(size * size), tmp = new Float32Array(size * size);
    for (let i = 0; i < hgt.length; i++) hgt[i] = src[i * 4] / 255;
    const R = Math.max(2, Math.round(size / 200));
    for (let pass = 0; pass < 3; pass++) {
      for (let py = 0; py < size; py++) { let acc = 0; const row = py * size; for (let k = -R; k <= R; k++) acc += hgt[row + Math.min(size - 1, Math.max(0, k))]; for (let px = 0; px < size; px++) { tmp[row + px] = acc / (2 * R + 1); acc += hgt[row + Math.min(size - 1, px + R + 1)] - hgt[row + Math.max(0, px - R)]; } }
      for (let px = 0; px < size; px++) { let acc = 0; for (let k = -R; k <= R; k++) acc += tmp[Math.min(size - 1, Math.max(0, k)) * size + px]; for (let py = 0; py < size; py++) { hgt[py * size + px] = acc / (2 * R + 1); acc += tmp[Math.min(size - 1, py + R + 1) * size + px] - tmp[Math.max(0, py - R) * size + px]; } }
    }
    const H = (px, py) => hgt[Math.min(size - 1, Math.max(0, py)) * size + Math.min(size - 1, Math.max(0, px))];
    for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
      const dx = H(px + 1, py) - H(px - 1, py), dy = H(px, py + 1) - H(px, py - 1);
      const k = size / 40, nx = -dx * k, ny = dy * k, l = Math.hypot(nx, ny, 1), i = (py * size + px) * 4;
      o[i] = (nx / l * .5 + .5) * 255; o[i + 1] = (ny / l * .5 + .5) * 255; o[i + 2] = (1 / l * .5 + .5) * 255; o[i + 3] = 255;
    }
    x.putImageData(out, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
  }

  /* 비닐 재질: 노멀맵으로 꺾인 면이 스튜디오 조명(긴 소프트박스들)을 반사하는 것만 흰색으로 얹음 */
  const vinylMat = (map, strength, base) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { nmap: { value: map }, strength: { value: strength }, base: { value: base } },
    vertexShader: `varying vec2 vUv;varying vec3 vWp;varying mat3 vTBN;
      void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.);vWp=wp.xyz;mat3 m=mat3(modelMatrix);
      vTBN=mat3(normalize(m*vec3(1.,0.,0.)),normalize(m*vec3(0.,1.,0.)),normalize(m*vec3(0.,0.,1.)));gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: `uniform sampler2D nmap;uniform float strength;uniform float base;varying vec2 vUv;varying vec3 vWp;varying mat3 vTBN;
      float box(vec2 p,vec2 c,vec2 h,float b){vec2 d=abs(p-c)-h;return 1.-smoothstep(0.,b,max(d.x,d.y));}
      vec2 rot(vec2 p,float a){float s=sin(a),c=cos(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
      void main(){vec3 n=texture2D(nmap,vUv).xyz*2.-1.;n.xy*=strength;vec3 N=normalize(vTBN*normalize(n));
      vec3 V=normalize(cameraPosition-vWp);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);vec2 p=R.xy/max(R.z,.2);
      float e=0.;
      e+=.9*box(rot(p,.55),vec2(-.1,.6),vec2(1.2,.1),.22);
      e+=.7*box(p,vec2(.8,.45),vec2(.26,.22),.28);
      e+=.55*box(rot(p,-.8),vec2(.15,-.7),vec2(.9,.07),.2);
      e+=.45*box(rot(p,1.3),vec2(-.8,-.1),vec2(.5,.07),.2);
      float fres=pow(1.-clamp(dot(N,V),0.,1.),3.);
      float crease=smoothstep(.1,.5,length(n.xy));
      float hi=clamp(e*.55+fres*.25+base,0.,.85);
      float lo=crease*.07*(1.-clamp(e*2.,0.,1.));
      vec3 col=mix(vec3(.32,.34,.42),vec3(1.),hi/max(hi+lo,.001));
      gl_FragColor=vec4(col,clamp(hi+lo,0.,.92));}`
  });

  /* ── 바닥 그림자 ── */
  { const c = cnv(256, 256), x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 20, 128, 128, 128);
    g.addColorStop(0, "rgba(50,55,80,.34)"); g.addColorStop(.55, "rgba(50,55,80,.16)"); g.addColorStop(1, "rgba(50,55,80,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(CW * 1.34, CH * 1.5), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false }));
    m.position.set(0, -.16, -.12); m.renderOrder = -2; binder.add(m); }

  /* ── 바깥 투명 커버 ── */
  const coverMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .52, depthWrite: false });
  const edge = (w, h, r, z, op, parent) => { const pts = rr(w, h, r).getPoints(48); const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: op })); l.position.z = z; parent.add(l); };
  const coverHalf = (sx, parent) => {
    const w = CW / 2 - .02; const g = new THREE.Group(); g.position.x = sx * (w / 2 + .02); parent.add(g);
    const m = new THREE.Mesh(rrGeo(w, CH, .16), coverMat); m.renderOrder = -1; g.add(m);
    const v = new THREE.Mesh(rrGeo(w, CH, .16), vinylMat(crinkleNormal(512, 1, 1, 12, false), .45, .0)); v.position.z = .004; v.renderOrder = 0; g.add(v);
    edge(w, CH, .16, .006, .95, g);
  };

  /* ── 속지 ── */
  const leaf = new THREE.Group(); binder.add(leaf);                       // 왼쪽(넘어가는 쪽)
  const right = new THREE.Group(); binder.add(right);
  coverHalf(-1, leaf); coverHalf(1, right);
  const photos = []; const pickables = []; const labels = []; const stickers = [];
  const loader = new THREE.TextureLoader();
  const sheetMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .42, depthWrite: false });
  const printMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });   // 뒤에서 보면 사진 뒷면(흰색)
  const shadowTex = (() => { const c = cnv(128, 128), x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 34, 64, 64, 64); g.addColorStop(0, "rgba(40,45,70,.38)"); g.addColorStop(1, "rgba(40,45,70,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c); })();

  function titleTexture() {
    const c = cnv(640, 640), x = c.getContext("2d");
    x.fillStyle = "#f1efe9"; x.fillRect(0, 0, 640, 640);
    x.fillStyle = "#111"; x.textBaseline = "alphabetic";
    x.font = `800 86px ${FONT}`; let w = x.measureText("KIM HEERIN").width; if (w > 520) x.font = `800 ${Math.floor(86 * 520 / w)}px ${FONT}`;
    x.fillText("KIM HEERIN", 58, 330);
    x.font = `400 33px ${FONT}`; x.fillText("VISUAL ARCHIVE", 60, 412); x.fillText("2022 — 2026", 60, 458);
    x.fillStyle = "#d62828"; x.beginPath(); x.arc(566, 404, 15, 0, 7); x.fill();
    return tex(c);
  }
  const titleTex = titleTexture();
  const textPlane = (text, h, weight, color, maxW) => {   // 글자를 그린 얇은 판
    const c = cnv(1400, 80), x = c.getContext("2d"); x.font = `${weight} 54px ${FONT}`;
    const w = Math.min(1396, x.measureText(text).width + 8); c.width = Math.ceil(w); x.font = `${weight} 54px ${FONT}`; x.fillStyle = color; x.textBaseline = "middle"; x.fillText(text, 4, 43);
    let pw = h * c.width / 80; const ph = maxW && pw > maxW ? h * maxW / pw : h; pw = Math.min(pw, maxW || pw);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); m.userData.w = pw; return m;
  };

  function captionPlane(no, text) {
    const H = 72, c = cnv(900, H), x = c.getContext("2d"), fNo = `500 24px ${MONO}`, fTx = `600 32px ${FONT}`;
    x.font = fNo; const wNo = no ? x.measureText(no).width + 14 : 0; x.font = fTx; const wTx = x.measureText(text).width;
    const w = Math.ceil(Math.min(896, wNo + wTx + 44)); c.width = w;
    x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.roundRect ? x.roundRect(1, 6, w - 2, H - 12, 9) : x.rect(1, 6, w - 2, H - 12); x.fill();
    x.textBaseline = "middle"; x.fillStyle = "#8b8c97"; x.font = fNo; if (no) x.fillText(no, 20, H / 2 + 2);
    x.fillStyle = "#16171c"; x.font = fTx; x.fillText(text, 20 + wNo, H / 2 + 2);
    let pw = .125 * w / H, ph = .125; if (pw > .94) { ph *= .94 / pw; pw = .94; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); m.userData.w = pw; return m;
  }
  /* 수상 스티커: 볼록하게 부푼 3D 뱃지. 보는 각도에 따라 진줏빛이 돌고, 몇 초마다 빛이 한 번 훑고 지나가며 반짝입니다. */
  const starTex = (() => { const c = cnv(128, 128), x = c.getContext("2d"); x.translate(64, 64);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.25, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(-64, -64, 128, 128);
    x.fillStyle = "#fff"; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 7 : 60, a = i / 8 * Math.PI * 2; x[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); return tex(c); })();
  function awardSticker(text, index) {
    const R = .17, H = .05, lobes = 14, rings = 12, segs = 112, pos = [0, 0, H], uv = [.5, .5], idx = [];
    for (let r = 1; r <= rings; r++) { const t = r / rings, z = H * Math.sqrt(Math.max(0, 1 - Math.pow(t, 4)));
      for (let s = 0; s < segs; s++) { const a = s / segs * Math.PI * 2, rad = R * (1 + .055 * Math.cos(a * lobes)) * t; pos.push(Math.cos(a) * rad, Math.sin(a) * rad, z); uv.push(.5 + Math.cos(a) * rad / (R * 2.2), .5 + Math.sin(a) * rad / (R * 2.2)); } }
    for (let s = 0; s < segs; s++) idx.push(0, 1 + s, 1 + (s + 1) % segs);
    for (let r = 1; r < rings; r++) for (let s = 0; s < segs; s++) { const a = 1 + (r - 1) * segs + s, b2 = 1 + (r - 1) * segs + (s + 1) % segs, c = a + segs, d = b2 + segs; idx.push(a, c, d, a, d, b2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const c = cnv(256, 256), x = c.getContext("2d"); x.translate(128, 128); x.fillStyle = "#000"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `500 24px ${MONO}`; x.fillText("AWARD", 0, -40);
    let fs = 58; x.font = `800 ${fs}px ${FONT}`; const w = x.measureText(text).width; if (w > 172) { fs = Math.floor(fs * 172 / w); x.font = `800 ${fs}px ${FONT}`; }
    x.fillText(text, 0, 12);
    const map = new THREE.CanvasTexture(c); map.anisotropy = 8;
    const mat = new THREE.ShaderMaterial({
      uniforms: { tMap: { value: map }, uGlint: { value: 9 } },
      vertexShader: `varying vec3 vN,vV;varying vec2 vUv,vP;void main(){vUv=uv;vP=position.xy;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform sampler2D tMap;uniform float uGlint;varying vec3 vN,vV;varying vec2 vUv,vP;
        void main(){vec3 N=normalize(vN),V=normalize(vV);float f=pow(1.-max(dot(N,V),0.),2.);
        float h=dot(N,vec3(.7,.5,0.))*1.5+f*1.1+.08;vec3 irid=.5+.5*cos(6.2831*(h+vec3(0.,.33,.67)));
        vec3 base=mix(vec3(.70,.86,.79),irid,.3+f*.45);                       // 민트 바탕에 진줏빛
        vec3 L1=normalize(vec3(-.45,.7,.55)),L2=normalize(vec3(.6,-.25,.75));
        float d=max(dot(N,L1),0.),s1=pow(max(dot(reflect(-L1,N),V),0.),38.),s2=pow(max(dot(reflect(-L2,N),V),0.),80.);
        vec3 col=base*(.6+.55*d)+vec3(1.)*(s1*.95+s2*.6)+f*.25;
        float a=texture2D(tMap,vUv).a,em=texture2D(tMap,vUv+vec2(-.007,.007)).a;
        col=mix(col,vec3(.06,.13,.10),a*.9)+max(em-a,0.)*.45;                 // 글자는 살짝 눌러 찍은 것처럼
        float g=smoothstep(.07,0.,abs(vP.x*.8+vP.y*.6-uGlint));col+=g*(.75-a*.5);   // 훑고 지나가는 빛
        gl_FragColor=vec4(col,1.);}`
    });
    const g = new THREE.Group(), badge = new THREE.Mesh(geo, mat); badge.renderOrder = 9;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(R * 3, R * 3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .9 })); sh.position.set(.008, -.02, -.002); sh.renderOrder = 8;
    const sparks = [[R * .98, R * .78, .1], [-R * 1.05, R * .15, .06], [R * .35, -R * 1.08, .075]].map(([sx, sy, sz]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, opacity: 0 })); m.position.set(sx, sy, H + .01); m.renderOrder = 10; return m; });
    g.add(sh, badge, ...sparks); g.userData = { mat, sparks, off: index * 1.9, R };
    return g;
  }
  function infoTexture(cell) {   // 소개·연락처 카드 그림
    const c = cnv(512, 512), x = c.getContext("2d"), t = tex(c);
    if (cell.info === "about") {
      x.fillStyle = "#dcebe5"; x.fillRect(0, 0, 512, 512);
      const im = new Image(); im.onload = () => { const h = 470, w = h * im.width / im.height; x.drawImage(im, (512 - w) / 2, 512 - h, w, h); t.needsUpdate = true; dirty(); };
      im.src = cell.el.querySelector("img")?.getAttribute("src") || "";
    } else {
      x.fillStyle = "#f1efe9"; x.fillRect(0, 0, 512, 512);
      x.fillStyle = "#16171c"; x.textBaseline = "alphabetic"; x.font = `italic 400 104px ${SERIF}`; x.fillText("Say hello.", 44, 250);
      x.font = `400 25px ${MONO}`; x.fillStyle = "#3d564d"; x.fillText("kimheerin.work@gmail.com", 46, 322); x.fillText("@kimheerin.archive", 46, 360); x.fillText("@h33rin", 46, 398);
      x.fillStyle = "#b8d1c8"; x.beginPath(); x.arc(440, 96, 26, 0, 7); x.fill();
    }
    return t;
  }

  sheetsData.forEach((s, si) => {
    const parent = si === 0 ? leaf : right, cx = (si === 0 ? -1 : 1) * (SW / 2 + GAP / 2);
    const g = new THREE.Group(); g.position.set(cx, 0, .02); parent.add(g);
    const base = new THREE.Mesh(rrGeo(SW, SH, .1), sheetMat); base.renderOrder = 1; g.add(base);
    edge(SW, SH, .1, .002, .9, g);
    s.group = g; s.items = [];
    s.cells.forEach((cell, i) => {
      const holder = new THREE.Group(); holder.userData.i = i; holder.position.z = .012; g.add(holder);
      const spin = new THREE.Group(); holder.add(spin);           // 세로 화면에서 사진만 바로 세움
      const S = cell.title ? .86 : .8, baseY = cell.title ? 0 : .05;   // 사진은 이름표 자리만큼 위로
      const card = new THREE.Group(); card.position.y = baseY; spin.add(card);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(S + .2, S + .2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); sh.position.set(0, -.02, -.004); sh.renderOrder = 2; card.add(sh);
      const print = new THREE.Mesh(new THREE.PlaneGeometry(S, S), printMat); card.add(print);
      if (cell.title) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshBasicMaterial({ map: titleTex })); m.position.z = .002; card.add(m);
        s.items.push({ holder, spin, title: true }); return;
      }
      const mat = new THREE.MeshBasicMaterial({ color: 0xe9e9ee, transparent: true });
      const img = new THREE.Mesh(new THREE.PlaneGeometry(S - .06, S - .06), mat); img.position.z = .002; card.add(img);
      if (cell.info) { mat.map = infoTexture(cell); mat.color.set(0xffffff); }
      else {
        const src = cell.el.querySelector("img")?.getAttribute("src");
        if (src) loader.load(src, t => {
          t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
          const a = t.image.width / t.image.height, pos = (cell.p?.coverPosition || "");
          if (a > 1) { t.repeat.x = 1 / a; t.offset.x = (1 - 1 / a) * (pos.includes("left") ? 0 : pos.includes("right") ? 1 : .5); }
          else { t.repeat.y = a; t.offset.y = (1 - a) * (pos.includes("top") ? 1 : pos.includes("bottom") ? 0 : .5); }
          mat.map = t; mat.color.set(0xffffff); mat.needsUpdate = true; dirty();
        });
      }
      if (cell.award) { const st = awardSticker(cell.award, stickers.length); st.position.set(S / 2 - .05, S / 2 - .05, .045); st.rotation.z = -.2; /* 비닐 위에 붙여 또렷하게 */ card.add(st); stickers.push(st); }
      // 항상 보이는 이름표(번호·제목): 비닐 위에 붙인 라벨 스티커처럼
      const cap = captionPlane(cell.no, cell.caption); cap.position.set(0, -.428, .05); cap.renderOrder = 8; spin.add(cap);
      const item = { id: cell.id, p: cell.p, el: cell.el, cell, cap, holder, spin, card, baseY, img, sheet: s.key, lift: 0, hover: false, dim: 1, shadow: sh };
      img.userData.item = item; print.userData.item = item; cap.userData.item = item; pickables.push(img, print, cap); photos.push(item); s.items.push(item);
    });
    // 비닐(포켓 접합선 + 구김)
    const v = new THREE.Mesh(rrGeo(SW, SH, .1), vinylMat(crinkleNormal(768, 2, rows, 20, true), .55, .02)); v.position.z = .05; v.renderOrder = 5; g.add(v);
    // 묶음 이름표
    const lab = textPlane(s.label, .105, 600, "#22232a", Math.min(SW, SH) - .2); lab.position.z = .03; lab.renderOrder = 6; parent.add(lab); labels.push({ lab, cx, si });
  });
  // 접힌 상태에서 보이는 표지(왼쪽 속지 뒷면)
  const backCard = new THREE.Group(); backCard.position.set(-(SW / 2 + GAP / 2), 0, -.03); backCard.rotation.y = Math.PI; leaf.add(backCard);
  backCard.add(new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.06), new THREE.MeshBasicMaterial({ color: 0xffffff }))); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: titleTex })); m.position.z = .002; backCard.add(m); }

  /* ── 링 ── */
  const matcap = (() => { const c = cnv(256, 256), x = c.getContext("2d"); let g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#ffffff"); g.addColorStop(.28, "#d9dade"); g.addColorStop(.5, "#6f7078"); g.addColorStop(.62, "#f4f4f6"); g.addColorStop(.82, "#9a9ba3"); g.addColorStop(1, "#4d4e56"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return tex(c); })();
  const metal = new THREE.MeshMatcapMaterial({ matcap });
  const ringG = new THREE.TorusGeometry(GAP * .46, .017, 12, 40, Math.PI);
  const ringsN = 6, span = SH * .8;
  for (let i = 0; i < ringsN; i++) { const pair = Math.floor(i / 2), y = span / 2 - (pair * (span / 2.45) + (i % 2) * span * .115);
    const r = new THREE.Mesh(ringG, metal); r.rotation.x = Math.PI / 2; r.position.set(0, y - span * .03, .0); r.scale.z = .62; r.renderOrder = 7; binder.add(r); }
  { const rod = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, SH * .96, 12), metal); rod.position.z = .03; rod.renderOrder = 7; binder.add(rod); }

  /* ── 인덱스 탭 ── */
  const tabs = [];
  tabsData.forEach((t, i) => {
    const h = Math.min(.5, SH / (tabsData.length + 1)), y = SH * .36 - i * (SH * .72 / Math.max(1, tabsData.length - 1));
    const g = new THREE.Group(); g.position.set(CW / 2 + TAB_W / 2 - .05, y, -.01); right.add(g);
    const m = new THREE.Mesh(rrGeo(TAB_W + .1, h, .05), new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(m);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(TAB_W + .3, h + .2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .6 })); sh.position.set(.02, -.02, -.004); sh.renderOrder = -1; g.add(sh);
    const label = textPlane(t.text, .085, 500, "#7f8089", h - .08); label.position.set(.035, 0, .003); g.add(label);
    const item = { tab: true, el: t.el, group: g, label, slide: 0, hover: false, y }; m.userData.item = item; pickables.push(m); tabs.push(item);
  });

  /* ── 배치(가로/세로)와 카메라 ── */
  let portrait = false, needs = true, tabX = CW / 2 + TAB_W / 2 - .05;
  const dirty = () => { needs = true; };
  function layout() {
    const w = book.clientWidth, h = book.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    portrait = w < 768 && h > w;
    orient.rotation.z = portrait ? -Math.PI / 2 : 0;
    // 세로 화면: 바인더 전체를 90° 돌리고(위·아래로 펼침), 사진·글자는 다시 바로 세워 읽는 순서대로 배치
    sheetsData.forEach(s => s.items.forEach(it => {
      const i = it.holder.userData.i; it.spin.rotation.z = portrait ? Math.PI / 2 : 0;
      if (it.cap) it.cap.scale.setScalar(portrait ? Math.min(1.4, .97 / it.cap.userData.w) : 1);   // 폰에서는 이름표를 더 크게
      if (!portrait) { const c = i % 2, r = Math.floor(i / 2); it.holder.position.x = -SW / 2 + PAD + CELL * (c + .5); it.holder.position.y = SH / 2 - PAD - CELL * (r + .5); }
      else { const c = i % rows, r = Math.floor(i / rows); it.holder.position.x = -(SW / 2 - PAD - CELL * (r + .5)); it.holder.position.y = -SH / 2 + PAD + CELL * (c + .5); }
    }));
    labels.forEach(({ lab, cx, si }) => {
      const w = lab.userData.w;
      if (!portrait) { lab.rotation.z = 0; lab.position.x = cx - SW / 2 + .06 + w / 2; lab.position.y = SH / 2 + .105; }
      else { lab.rotation.z = Math.PI / 2; lab.position.x = cx + (si === 0 ? -1 : 1) * (SW / 2 + .09); lab.position.y = -SH / 2 + .06 + w / 2; }
    });
    tabs.forEach(t => { t.label.rotation.z = portrait ? Math.PI / 2 : -Math.PI / 2; t.group.position.y = portrait ? -t.y : t.y; });
    tabX = CW / 2 + TAB_W / 2 + (portrait ? .02 : -.05);
    backCard.rotation.set(0, Math.PI, portrait ? Math.PI / 2 : 0);
    const top = portrait ? 86 : 92, bottom = portrait ? 26 : 74, side = portrait ? 14 : 40;      // 헤더 아래에 맞춤(px)
    const bw = portrait ? CH + .1 : FULL_W, bh = portrait ? FULL_W : CH + .3;
    const availW = w - side * 2, availH = h - top - bottom;
    const scale = Math.min(availW / bw, availH / bh);                                       // px per unit
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = h / (2 * t * scale);
    camera.position.set(0, ((bottom - top) / 2) / scale * -1, dist); camera.lookAt(0, ((bottom - top) / 2) / scale * -1, 0);
    camera.updateProjectionMatrix(); dirty();
  }

  /* ── 상태 ── */
  let open = 0, openTarget = 0, openStart = 0;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  const GLINT_EVERY = 4.4, GLINT_TAKES = 1.1;
  const glintPhase = (u, now) => { const t = (now / 1000 + u.off) % GLINT_EVERY; return t < GLINT_TAKES ? t / GLINT_TAKES : -1; };
  const BASE_TILT = -.16;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function applyOpen(k) {
    leaf.rotation.y = (1 - k) * Math.PI;
    leaf.position.z = (1 - k) * .14;   // 접혔을 때는 오른쪽 속지 위에 얹히도록 살짝 띄움
    binder.position.x = -(1 - k) * (SW / 2 + GAP / 2);
    labels.forEach(l => { l.lab.material.opacity = Math.max(0, (k - .6) / .4); });   // 묶음 이름표는 펼쳐지면서 나타남
    backCard.visible = k < .5;   // 사진은 처음부터 포켓에 꽂혀 있고, 표지 카드만 접힌 동안 보임
  }
  applyOpen(0);

  function frame(now) {
    raf = 0; let again = false;
    if (open !== openTarget) { const k = Math.min(1, Math.max(0, (now - openStart) / 1600)); open = k >= 1 ? openTarget : ease(k); applyOpen(open); again = true; if (k >= 1) { tilt.vy += .075; tilt.vx -= .04; } }   // 다 펼쳐지면 툭 내려앉으며 살짝 흔들림
    // 기울기: 손가락·마우스를 따라가되 스프링처럼 살짝 출렁이며 자리 잡음
    const dx = tilt.tx - tilt.x, dy = tilt.ty - tilt.y;
    tilt.vx = (tilt.vx + dx * .05) * .86; tilt.vy = (tilt.vy + dy * .05) * .86; tilt.x += tilt.vx; tilt.y += tilt.vy;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(tilt.vx) + Math.abs(tilt.vy) > .0006) again = true;
    rig.rotation.x = BASE_TILT + tilt.y * .1; rig.rotation.y = tilt.x * .14; rig.rotation.z = -tilt.x * .012;
    for (const st of stickers) {   // 스티커 반짝임
      const u = st.userData, t = glintPhase(u, now);
      if (t >= 0) { u.mat.uniforms.uGlint.value = (-1.7 + t * 3.4) * u.R; u.sparks.forEach((m, i) => { const k = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.5 - i * .22)))); m.material.opacity = k; m.scale.setScalar(.5 + k * .8); m.rotation.z = t * 1.2 + i; }); again = true; }
      else if (u.mat.uniforms.uGlint.value !== 9) { u.mat.uniforms.uGlint.value = 9; u.sparks.forEach(m => { m.material.opacity = 0; }); }
    }
    for (const p of photos) {
      const tl = p.hover ? 1 : 0, td = p.dimTarget ?? 1;
      if (Math.abs(tl - p.lift) > .002) { p.lift += (tl - p.lift) * .16; again = true; } else p.lift = tl;
      if (Math.abs(td - p.dim) > .004) { p.dim += (td - p.dim) * .14; again = true; } else p.dim = td;
      p.card.position.set(0, p.baseY + p.lift * .07, p.lift * .2); p.card.scale.setScalar(1 + p.lift * .05); p.card.rotation.x = -p.lift * .08;
      p.img.material.opacity = p.dim; p.shadow.material.opacity = (.6 + p.lift * .4) * p.dim;
    }
    for (const t of tabs) { const ts = t.hover || t.el.classList.contains("active") ? 1 : 0; if (Math.abs(ts - t.slide) > .002) { t.slide += (ts - t.slide) * .18; again = true; } else t.slide = ts; t.group.position.x = tabX + t.slide * .07; }
    renderer.render(scene, camera); needs = false;
    if (again) raf = requestAnimationFrame(frame);
  }
  let raf = 0;
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  let onScreen = true; new IntersectionObserver(e => { onScreen = e[0].isIntersecting; }).observe(canvas);
  const tick = now => { if (!needs && open === 1 && onScreen && !document.hidden && stickers.some(st => glintPhase(st.userData, now) >= 0)) needs = true; if (needs) kick(); requestAnimationFrame(tick); };   // 변화가 있을 때만 그림
  requestAnimationFrame(tick);

  /* ── 포인터 ── */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let hovered = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(pickables, false).find(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
    return hit ? hit.object.userData.item : null;
  }
  function setHover(item, e) {
    if (hovered !== item) { if (hovered) hovered.hover = false; hovered = item; if (item) item.hover = true; canvas.style.cursor = item ? "pointer" : ""; canvas.dataset.hover = item ? (item.tab || item.cell?.info ? "open" : "photo") : ""; dirty(); }
    if (item && item.cell?.info && e && e.pointerType === "mouse") { tip.innerHTML = `${item.cell.name}<small>${item.cell.ko} →</small>`; tip.style.transform = `translate(${e.clientX + 46}px,${e.clientY + 30}px)`; tip.classList.add("on"); }
    else if (item && !item.tab && e && e.pointerType === "mouse") { tip.innerHTML = `<b>${String(photos.filter(p => p.sheet === item.sheet).indexOf(item) + 1).padStart(2, "0")}</b>${item.p?.title || ""}<small>${item.p?.award ? item.p.award + " · " : ""}${item.p?.category || ""} · ${item.p?.year || ""} — 눌러서 보기</small>`; tip.style.transform = `translate(${e.clientX + 46}px,${e.clientY + 30}px)`; tip.classList.add("on"); }
    else tip.classList.remove("on");
  }
  const ready = () => document.body.classList.contains("ready") && open === 1;
  // 마우스는 올려만 둬도, 손가락은 대거나 움직이면 그 방향으로 바인더가 기울어짐(떼면 제자리로)
  const aim = e => { const r = canvas.getBoundingClientRect(), k = e.pointerType === "mouse" ? 1 : 1.2; tilt.tx = ((e.clientX - r.left) / r.width - .5) * 2 * k; tilt.ty = ((e.clientY - r.top) / r.height - .5) * 2 * k; dirty(); };
  const rest = () => { tilt.tx = tilt.ty = 0; setHover(null); dirty(); };
  canvas.addEventListener("pointerdown", e => { if (ready() && e.pointerType !== "mouse") { aim(e); setHover(pick(e), e); } });
  canvas.addEventListener("pointermove", e => { if (!ready()) return; aim(e); setHover(pick(e), e); });
  canvas.addEventListener("pointerleave", rest); canvas.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") rest(); }); canvas.addEventListener("pointercancel", rest);
  canvas.addEventListener("click", e => { if (!ready()) return; const item = pick(e); if (item) { setHover(null); item.el.click(); } });
  // 키보드 초점이 DOM 버튼에 오면 3D에서도 해당 사진을 들어 올림
  dom.addEventListener("focusin", e => { const id = e.target.closest?.("[data-project]")?.dataset.project; const it = photos.find(p => p.id === id); if (it && e.target.matches(":focus-visible")) setHover(it); });
  dom.addEventListener("focusout", () => setHover(null));
  // 탭으로 고른 묶음만 또렷하게
  new MutationObserver(() => { const f = book.dataset.focus; photos.forEach(p => { p.dimTarget = !f || p.sheet === f ? 1 : .22; }); dirty(); }).observe(book, { attributes: true, attributeFilter: ["data-focus"] });
  new MutationObserver(dirty).observe(dom, { attributes: true, subtree: true, attributeFilter: ["class"] });

  /* ── script.js와 연결 ── */
  const v3 = new THREE.Vector3();
  function slot(id) {   // 인트로 사진이 날아가 앉을 화면 좌표(다 펼쳐진 상태 기준)
    const it = photos.find(p => p.id === id); if (!it) return null;
    const po = open, px = rig.rotation.x, py = rig.rotation.y; applyOpen(1); rig.rotation.set(BASE_TILT, 0, 0); scene.updateMatrixWorld(true);
    const r = canvas.getBoundingClientRect(), pt = (x, y) => { v3.set(x, y, 0); it.img.localToWorld(v3).project(camera); return [r.left + (v3.x + 1) / 2 * r.width, r.top + (1 - v3.y) / 2 * r.height]; };
    const a = pt(-.4, .4), b = pt(.4, .4), c = pt(-.4, -.4), d = pt(.4, -.4);
    applyOpen(po); rig.rotation.set(px, py, 0); scene.updateMatrixWorld(true);
    return { cx: (a[0] + b[0] + c[0] + d[0]) / 4, cy: (a[1] + b[1] + c[1] + d[1]) / 4, w: (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(d[0] - c[0], d[1] - c[1])) / 2, h: (Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(d[0] - b[0], d[1] - b[1])) / 2, rot: 0 };
  }
  function cover() {   // 닫힌 바인더 표지가 화면에서 차지하는 자리(인트로 사진들이 들어갈 곳)
    const po = open, px = rig.rotation.x, py = rig.rotation.y; applyOpen(0); rig.rotation.set(BASE_TILT, 0, 0); scene.updateMatrixWorld(true);
    const r = canvas.getBoundingClientRect(), pt = (x, y) => { v3.set(x, y, 0); backCard.localToWorld(v3).project(camera); return [r.left + (v3.x + 1) / 2 * r.width, r.top + (1 - v3.y) / 2 * r.height]; };
    const a = pt(-.5, .5), b2 = pt(.5, .5), c = pt(-.5, -.5), d = pt(.5, -.5);
    applyOpen(po); rig.rotation.set(px, py, 0); scene.updateMatrixWorld(true);
    return { cx: (a[0] + b2[0] + c[0] + d[0]) / 4, cy: (a[1] + b2[1] + c[1] + d[1]) / 4, w: Math.hypot(b2[0] - a[0], b2[1] - a[1]), h: Math.hypot(c[0] - a[0], c[1] - a[1]) };
  }
  const api = {
    slot, cover,
    open(immediate, delay = 0) { openTarget = 1; if (immediate) { open = 1; applyOpen(1); } else openStart = performance.now() + delay; dirty(); }
  };
  window.BINDER3D = api;
  if (document.body.classList.contains("ready") || document.querySelector("#intro")?.classList.contains("dispersing")) api.open(true);

  addEventListener("resize", layout); new ResizeObserver(layout).observe(book);
  layout();
  (document.fonts?.ready || Promise.resolve()).then(() => dirty());
}
