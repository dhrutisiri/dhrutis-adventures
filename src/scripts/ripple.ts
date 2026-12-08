// Water ripple: a WebGL layer over [data-ripple] photos. Rings spread from the pointer and fade.
// Only renders while rings are alive; falls back to nothing if WebGL is missing.
import { reduced } from './motion';

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p*0.5+0.5; v.y = 1.0-v.y; gl_Position = vec4(p,0.,1.); }`;
const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D tex;
uniform vec2 res;      // element size in px
uniform vec2 img;      // image natural size
uniform vec2 pos;      // object-position, 0..1
uniform vec4 drops[8]; // x, y (0..1), age (s), strength
void main(){
  vec2 uv = v;
  float shade = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 d = drops[i];
    if (d.w <= 0.0) continue;
    vec2 dv = (uv - d.xy) * res;
    float r = length(dv);
    float front = d.z * 520.0;
    float band = r - front;
    float env = exp(-band*band/14000.0) * exp(-d.z*1.6) * d.w;
    float wave = sin(band*0.075) * env;
    uv += normalize(dv + 0.0001) * wave * 16.0 / res;
    shade += wave;
  }
  // object-fit: cover
  float ra = res.x/res.y, ia = img.x/img.y;
  vec2 s = ra > ia ? vec2(1.0, ia/ra) : vec2(ra/ia, 1.0);
  vec2 t = (uv - pos) * s + pos;
  vec4 c = texture2D(tex, clamp(t, 0.0, 1.0));
  gl_FragColor = vec4(c.rgb + shade*0.12, 1.0);
}`;

function setup(el: HTMLElement) {
  // pointer events come from el; the canvas sits on the photo's own box
  const layer = el.querySelector<HTMLElement>('[data-ripple-layer]') ?? el;
  const im = layer.querySelector('img');
  if (!im) return;
  const cv = document.createElement('canvas');
  cv.className = 'ripple-cv';
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', opacity: '0', transition: 'opacity 300ms ease', zIndex: '1' });
  let gl: WebGLRenderingContext | null = null;
  let ready = false, raf = 0, last = 0, texSet = false;
  const drops: number[][] = [];
  let U: Record<string, WebGLUniformLocation | null> = {};

  const init = () => {
    if (gl) return !!ready;
    gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false });
    if (!gl) return false;
    const sh = (type: number, src: string) => { const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    for (const n of ['res', 'img', 'pos', 'drops']) U[n] = gl.getUniformLocation(pr, n);
    ready = true;
    return true;
  };

  const upload = () => {
    if (!gl || !im.complete || !im.naturalWidth) return false;
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } catch { return false; }
    texSet = true;
    return true;
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const d of drops) d[2] += dt;
    while (drops.length && drops[0][2] > 2.2) drops.shift();
    const r = layer.getBoundingClientRect(), dpr = Math.min(1.5, devicePixelRatio);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl!.viewport(0, 0, w, h);
    gl!.uniform2f(U.res, r.width, r.height);
    gl!.uniform2f(U.img, im.naturalWidth, im.naturalHeight);
    const cs = getComputedStyle(im);
    cv.style.filter = cs.filter; cv.style.scale = cs.scale;
    const op = cs.objectPosition.split(' ').map((s) => (s.endsWith('%') ? parseFloat(s) / 100 : 0.5));
    gl!.uniform2f(U.pos, op[0] ?? 0.5, op[1] ?? 0.5);
    const arr = new Float32Array(32);
    drops.slice(-8).forEach((d, i) => arr.set(d, i * 4));
    gl!.uniform4fv(U.drops, arr);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
    if (drops.length) raf = requestAnimationFrame(frame);
    else { raf = 0; cv.style.opacity = '0'; }
  };

  let lastDrop = 0, lx = -1, ly = -1;
  const drop = (e: PointerEvent, strength: number) => {
    if (!init()) return;
    if (!texSet && !upload()) return;
    const r = layer.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    drops.push([x, y, 0, strength]);
    if (drops.length > 8) drops.shift();
    cv.style.opacity = '1';
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };

  if (getComputedStyle(layer).position === 'static') layer.style.position = 'relative';
  layer.appendChild(cv);
  el.addEventListener('pointermove', (e) => {
    const now = performance.now();
    const moved = Math.hypot(e.clientX - lx, e.clientY - ly);
    if (now - lastDrop > 140 && moved > 24) { lastDrop = now; lx = e.clientX; ly = e.clientY; drop(e, 0.55); }
  });
  el.addEventListener('pointerdown', (e) => drop(e, 1));
  // swap the texture if a larger source loads in (srcset)
  im.addEventListener('load', () => { texSet = false; });
}

export function ripples(root: ParentNode = document) {
  if (reduced || !matchMedia('(pointer: fine), (hover: none)').matches) return;
  root.querySelectorAll<HTMLElement>('[data-ripple]').forEach(setup);
}
