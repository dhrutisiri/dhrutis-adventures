// Fluid layer: silk ribbons behind big titles, liquid photo changes in the lightbox,
// and cobalt ink between pages. All WebGL2, all skipped for reduced motion.

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0,1); }`;
const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=.5; } return s; }`;

type GL = { g: WebGL2RenderingContext; u: (n: string) => WebGLUniformLocation | null; fit: () => void; draw: () => void };
function makeGL(canvas: HTMLCanvasElement, fs: string, scale = 1): GL | null {
  const g = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!g) return null;
  const sh = (t: number, s: string) => { const o = g.createShader(t)!; g.shaderSource(o, s); g.compileShader(o); return o; };
  const pr = g.createProgram()!;
  g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr);
  const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const loc = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const U: Record<string, WebGLUniformLocation | null> = {};
  const u = (n: string) => (n in U ? U[n] : (U[n] = g.getUniformLocation(pr, n)));
  const fit = () => {
    const d = Math.min(devicePixelRatio, 2) * scale;
    const w = Math.max(1, Math.round(canvas.clientWidth * d)), h = Math.max(1, Math.round(canvas.clientHeight * d));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    g.viewport(0, 0, w, h);
  };
  return { g, u, fit, draw: () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4) };
}

// a css color token as 0–1 rgb
function token(name: string, el: Element = document.documentElement): [number, number, number] {
  const probe = document.createElement('i');
  probe.style.color = `var(${name})`; probe.style.display = 'none';
  el.append(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ['0', '0', '0'];
  probe.remove();
  return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
}

// ---------- 1. silk ribbons ----------
const SILK = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform vec2 r; uniform float t, s, y0, amp, wd, unit; uniform vec3 ca, cb;
vec4 ribbon(vec2 uv, float k, float off, vec3 base){
  float x = uv.x;
  float c = y0 + off*amp + amp*.7*sin(x*1.9 + t*.35 + s*2.6 + k) + amp*.3*sin(x*4.7 - t*.6 + k*2.);
  float tw = sin(x*1.15 - t*.25 + s*1.8 + k*1.7);
  float w = wd * (1. - k*.3) * (abs(tw)*.88 + .12);
  float d = (uv.y - c) / w;
  float a = smoothstep(1., .8, abs(d));
  float ph = x*11. + d*2.2*sign(tw) + t*1.1 + s*5. + k*3.;
  float fold = .5 + .5*cos(ph) * (.65 + .35*sin(x*3.1 + t*.4));
  float edge = 1. - pow(abs(d), 3.);
  vec3 dark = base*.34, lite = min(base*1.55 + .08, vec3(1.));
  vec3 col = mix(dark, lite, fold*.85 + .15*edge) * (.8 + .2*abs(tw)) + pow(fold, 10.)*.5*edge;
  return vec4(col*a, a);
}
void main(){
  vec2 uv = vec2(gl_FragCoord.x, r.y - gl_FragCoord.y) / unit;   // in viewport heights, from the top
  vec4 b2 = ribbon(uv, 1., -.35, cb);
  vec4 b1 = ribbon(uv, 0., .15, ca);
  vec4 sh = vec4(0., 0., 0., b1.a*.12);
  vec4 col = b2;
  col = sh + col*(1.-sh.a);
  col = b1 + col*(1.-b1.a);
  o = col;
}`;

function silk(host: HTMLElement) {
  const cv = document.createElement('canvas');
  cv.className = 'silk-cv'; cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);
  const S = makeGL(cv, SILK, 0.75);
  if (!S) { cv.remove(); return; }
  // px from the top of the host, amplitude and half-width; "desktop,mobile"
  const pick = (v: string | undefined, d: number) => { const [a, b] = (v ?? '').split(',').map(Number); return (innerWidth <= 700 && b ? b : a) || d; };
  let y = 0, amp = 0, wd = 0;
  const read = () => { y = pick(host.dataset.silk, 120); amp = pick(host.dataset.silkAmp, 24); wd = pick(host.dataset.silkW, 30); };
  read(); addEventListener('resize', read);
  let vis = false, ca = token('--safelight', host), cb = token('--em', host);
  new IntersectionObserver(([e]) => (vis = e.isIntersecting), { rootMargin: '80px' }).observe(host);
  const t0 = performance.now();
  const frame = () => {
    requestAnimationFrame(frame);
    if (!vis || document.hidden) return;
    S.fit();
    const rc = host.getBoundingClientRect();
    const sp = 1 - (rc.top + rc.height) / (innerHeight + rc.height);
    const { g, u } = S;
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.uniform2f(u('r'), cv.width, cv.height);
    g.uniform1f(u('t'), (performance.now() - t0) / 1000);
    g.uniform1f(u('s'), sp);
    const H = innerHeight;
    g.uniform1f(u('y0'), y / H); g.uniform1f(u('amp'), amp / H); g.uniform1f(u('wd'), wd / H);
    g.uniform1f(u('unit'), H * cv.width / Math.max(1, cv.clientWidth));
    g.uniform3f(u('ca'), ...ca); g.uniform3f(u('cb'), ...cb);
    S.draw();
  };
  requestAnimationFrame(frame);
  // palette switches (preview) change the tokens
  new MutationObserver(() => { ca = token('--safelight', host); cb = token('--em', host); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });
}

// ---------- 2. liquid photo change (lightbox) ----------
const LIQ = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D A, B; uniform vec4 ka, kb; uniform float p, t;
${NOISE}
// each photo is drawn in its own box (x, y, w, h in 0-1 of the canvas, top-left origin)
vec4 at(sampler2D tx, vec2 uv, vec4 k){
  vec2 q = (uv - k.xy) / k.zw;
  float in_ = step(0., q.x)*step(q.x, 1.)*step(0., q.y)*step(q.y, 1.);
  return texture(tx, clamp(q, 0., 1.)) * in_;
}
void main(){
  vec2 uv = vec2(v.x, 1.-v.y);
  float n = fbm(uv*vec2(2.4, 1.6) + vec2(t*.05, 0.));
  float edge = p*1.5 - .25;
  float m = smoothstep(edge - .12, edge + .12, 1. - n - uv.y*.25 + .12);
  vec2 flow = vec2(fbm(uv*3. + 7.), fbm(uv*3. + 3.)) - .5;
  float k = sin(p*3.14159);
  vec4 a = at(A, uv + flow*.16*k*(1.-m), ka);
  vec4 b = at(B, uv - flow*.16*k*m*(1.-p), kb);
  o = mix(a, b, 1. - m);
}`;

export function liquidLightbox(host: HTMLElement, img: HTMLImageElement) {
  if (reduced) return null;
  const cv = document.createElement('canvas');
  cv.className = 'liq-cv'; cv.setAttribute('aria-hidden', 'true');
  host.append(cv);
  const L = makeGL(cv, LIQ);
  if (!L) { cv.remove(); return null; }
  const { g, u } = L;
  g.blendFunc(g.ONE, g.ZERO);
  const mk = () => { const tx = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, tx);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return tx; };
  const tA = mk(), tB = mk();
  g.uniform1i(u('A'), 0); g.uniform1i(u('B'), 1);
  let turn = 0;
  // melt from the photo showing now into src
  return async (src: string, alt: string) => {
    const my = ++turn;
    const ready = img.complete && img.naturalWidth > 0 && !host.hidden;
    if (!ready) { img.src = src; img.alt = alt; return; }
    const ra = img.getBoundingClientRect();
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tA); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
    img.style.opacity = '0';
    img.src = src; img.alt = alt;
    try { await img.decode(); } catch {}
    if (my !== turn) return;
    const rb = img.getBoundingClientRect();
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tB); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
    const L0 = Math.min(ra.left, rb.left), T0 = Math.min(ra.top, rb.top);
    const W = Math.max(ra.right, rb.right) - L0, H = Math.max(ra.bottom, rb.bottom) - T0;
    Object.assign(cv.style, { left: L0 + 'px', top: T0 + 'px', width: W + 'px', height: H + 'px' });
    const box = (r: DOMRect) => [(r.left - L0) / W, (r.top - T0) / H, r.width / W, r.height / H] as const;
    cv.classList.add('on');
    const st = performance.now();
    await new Promise<void>((done) => {
      const step = (now: number) => {
        if (my !== turn) return done();
        const q = Math.min(1, (now - st) / 1100);
        const p = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
        L.fit();
        g.uniform4f(u('ka'), ...box(ra)); g.uniform4f(u('kb'), ...box(rb));
        g.uniform1f(u('p'), p); g.uniform1f(u('t'), now / 1000);
        L.draw();
        q < 1 ? requestAnimationFrame(step) : done();
      };
      requestAnimationFrame(step);
    });
    if (my !== turn) return;
    img.style.opacity = '';
    requestAnimationFrame(() => cv.classList.remove('on'));
  };
}

// ---------- 3. ink between pages ----------
const INK = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 r, c; uniform float p, t, mode; uniform vec3 col;
${NOISE}
void main(){
  vec2 asp = vec2(r.x/r.y, 1.);
  float n = fbm(v*3.2 + t*.15), ten = fbm(v*9. - t*.3);
  float d = mode < .5 ? length((v - c)*asp) : 1.55 - v.y*1.05;
  float R = p*2.2;
  float f = d + (n - .5)*.55 + (ten - .5)*.12;
  float a = smoothstep(R, R - .05, f);
  float inner = smoothstep(R - .05, R - .35, f);
  vec3 k = mix(col*.7, col, inner) + (1.-inner)*a*vec3(.05,.08,.2);
  o = vec4(k*a, a);
}`;

function ink() {
  const cv = document.createElement('canvas');
  cv.className = 'ink-cv'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const I = makeGL(cv, INK, 0.5);
  const root = document.documentElement;
  if (!I) { cv.remove(); root.classList.remove('ink-in'); return; }
  const { g, u } = I;
  const t0 = performance.now();
  const paint = (p: number, mode: number, cx: number, cy: number, col: [number, number, number]) => {
    I.fit(); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.uniform2f(u('r'), cv.width, cv.height); g.uniform2f(u('c'), cx, cy);
    g.uniform1f(u('p'), p); g.uniform1f(u('mode'), mode); g.uniform1f(u('t'), (performance.now() - t0) / 1000);
    g.uniform3f(u('col'), ...col);
    I.draw();
  };
  const run = (ms: number, f: (q: number) => void) => new Promise<void>((done) => {
    const st = performance.now();
    const step = (now: number) => { const q = Math.min(1, (now - st) / ms); f(q); q < 1 ? requestAnimationFrame(step) : done(); };
    requestAnimationFrame(step);
  });

  // arriving: start covered, then drain
  if (root.classList.contains('ink-in')) {
    const col = token('--safelight');
    paint(1, 1, .5, .5, col);
    cv.classList.add('on');
    root.classList.remove('ink-in');
    run(900, (q) => paint(1 - Math.pow(q, 1.6), 1, .5, .5, col)).then(() => { cv.classList.remove('on'); g.clear(g.COLOR_BUFFER_BIT); });
  }

  // leaving: flood from the click, then go
  let going = false;
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a || going || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download') || a.hasAttribute('data-lb') || a.hasAttribute('data-no-ink')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash links
    e.preventDefault();
    going = true;
    const col = token('--safelight');
    const cx = e.clientX / innerWidth || .5, cy = 1 - (e.clientY / innerHeight || .5);
    cv.classList.add('on');
    try { sessionStorage.setItem('ink', '1'); } catch {}
    run(620, (q) => paint(1 - Math.pow(1 - q, 3), 0, cx, cy, col)).then(() => { location.href = url.href; });
  });
  // coming back via the back button restores the old page from cache: clear the ink
  addEventListener('pageshow', (e) => { if (e.persisted) { going = false; cv.classList.remove('on'); g.clear(g.COLOR_BUFFER_BIT); } });
}

if (!reduced) {
  document.querySelectorAll<HTMLElement>('[data-silk]').forEach(silk);
  ink();
} else document.documentElement.classList.remove('ink-in');
