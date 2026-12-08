// Draws a step-inside sequence on one WebGL canvas.
// The GSAP timeline still drives the scene elements' transforms as before; the DOM photos are
// hidden, and each frame this reads those transforms and paints the same picture on the GPU.
import { gsap } from './motion';

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D tex;
uniform vec2 box;      // stage aspect (w/h, 1)
uniform vec2 img;      // image aspect (w/h, 1)
uniform vec2 pos;      // object-position 0..1
uniform vec4 el;       // element: origin.xy, scale.xy
uniform vec4 im;       // image:   origin.xy, scale.xy
uniform vec2 px;       // one pixel in uv, for soft edges
uniform float alpha;
void main(){
  vec2 e = el.xy + (v - el.xy) / el.zw;          // into the element box
  vec2 edge = min(e, 1.0 - e) / (px / el.zw);    // distance to its edge, in screen pixels
  float a = clamp(min(edge.x, edge.y), 0.0, 1.0);
  if (a <= 0.0) discard;
  vec2 m = im.xy + (e - im.xy) / im.zw;          // into the photo
  float ra = box.x, ia = img.x;
  vec2 d = vec2(max(1.0, ia / ra), max(1.0, ra / ia));
  vec2 uv = (m - (1.0 - d) * pos) / d;
  gl_FragColor = vec4(texture2D(tex, uv).rgb, a * alpha);
}`;

type S = { el: HTMLElement; img: HTMLImageElement; tex: WebGLTexture | null; ok: boolean; pos?: number[] };

export function glStage(stage: HTMLElement, scenes: HTMLElement[]) {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ['box', 'img', 'pos', 'el', 'im', 'px', 'alpha']) U[n] = gl.getUniformLocation(pr, n);

  cv.className = 'si-gl';
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', zIndex: '0', display: 'block' });
  stage.prepend(cv);

  const list: S[] = scenes.map((el) => {
    const img = el.querySelector('img')!;
    const s: S = { el, img, tex: null, ok: false };
    const load = () => {
      if (!img.naturalWidth) return;
      s.tex = s.tex ?? gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, s.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      s.ok = true;
    };
    if (img.complete && img.naturalWidth) load(); else img.addEventListener('load', load, { once: true });
    // the photo is painted by the canvas now; the element keeps its other children (name, cutout)
    img.style.visibility = 'hidden';
    return s;
  });

  let W = 0, H = 0;
  const origin = (el: Element) => {
    const o = (gsap.getProperty(el, 'transformOrigin') as string || '50% 50%').split(' ');
    const f = (t: string | undefined, size: number) => (!t ? 0.5 : t.endsWith('%') ? parseFloat(t) / 100 : parseFloat(t) / size);
    return [f(o[0], W), f(o[1], H)];
  };

  function draw() {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; }
    W = r.width; H = r.height;
    gl!.viewport(0, 0, w, h);
    gl!.clearColor(0, 0, 0, 1);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform2f(U.box, W / H, 1);
    gl!.uniform2f(U.px, 1 / W, 1 / H);
    for (const s of list) {
      if (!s.ok) continue;
      const a = Number(gsap.getProperty(s.el, 'opacity'));
      if (!(a > 0.001) || s.el.style.visibility === 'hidden') continue;
      const [ex, ey] = origin(s.el), [ix, iy] = origin(s.img);
      gl!.bindTexture(gl!.TEXTURE_2D, s.tex);
      gl!.uniform2f(U.img, s.img.naturalWidth / s.img.naturalHeight, 1);
      const op = s.pos ?? (s.pos = getComputedStyle(s.img).objectPosition.split(' ').map((t) => (t.endsWith('%') ? parseFloat(t) / 100 : 0.5)));
      gl!.uniform2f(U.pos, op[0] ?? 0.5, op[1] ?? 0.5);
      gl!.uniform4f(U.el, ex, ey, Number(gsap.getProperty(s.el, 'scaleX')) || 1e-4, Number(gsap.getProperty(s.el, 'scaleY')) || 1e-4);
      gl!.uniform4f(U.im, ix, iy, Number(gsap.getProperty(s.img, 'scaleX')) || 1e-4, Number(gsap.getProperty(s.img, 'scaleY')) || 1e-4);
      gl!.uniform1f(U.alpha, a);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
    }
  }

  addEventListener('resize', () => list.forEach((s) => (s.pos = undefined)));
  return { draw };
}
