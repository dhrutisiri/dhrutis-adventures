// Step inside: a pinned scroll that zooms through one photo into the next.
// Markup: [data-stepin] > [data-si-stage] > .si-scene (data-focal="x,y" in %) + .si-cap per scene.
import { gsap, ScrollTrigger, reduced } from './motion';
import { glStage } from './stepgl';

type Opts = { intro?: (tl: gsap.core.Timeline) => void; per?: number };

export function stepInside(root: HTMLElement, opts: Opts = {}) {
  const stage = root.querySelector<HTMLElement>('[data-si-stage]')!;
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('.si-scene'));
  const caps = Array.from(root.querySelectorAll<HTMLElement>('.si-cap'));
  if (reduced || scenes.length < 2) { root.classList.add('si-static'); return null; }

  const focal = (el: HTMLElement) => (el.dataset.focal ?? '50,50').split(',').map(Number) as [number, number];
  // The window is made with transforms only, so the graphics chip does the work and nothing is
  // redrawn: the scene box is scaled down to a small window, and its photo is scaled back up
  // inside it by the inverse amount so the picture itself never squashes.
  const W = 0.16, H = 0.2, Z0 = 1.45;
  const inner = (el: HTMLElement) => el.querySelector<HTMLElement>('img') ?? el;

  scenes.forEach((s, i) => {
    const [x, y] = focal(s);
    gsap.set(s, { transformOrigin: `${x}% ${y}%`, zIndex: i + 1, force3D: true });
    if (i > 0) gsap.set(s, { autoAlpha: 0 });
  });
  caps.forEach((c, i) => gsap.set(c, i === 0 ? { autoAlpha: 0, y: 40 } : { autoAlpha: 0, y: 60 }));

  // decode the photos ahead of time so the first zoom into each doesn't stall
  scenes.forEach((s) => s.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; im.decode?.().catch(() => {}); }));

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  opts.intro?.(tl);
  tl.to(caps[0] ?? {}, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, opts.intro ? '<0.2' : 0);
  tl.to({}, { duration: 0.4 });

  const ease = gsap.parseEase('power3.inOut');
  for (let i = 1; i < scenes.length; i++) {
    const prev = scenes[i - 1], next = scenes[i], img = inner(next);
    // the window opens where the last photo was looking
    const [fx, fy] = focal(prev);
    const origin = `${fx}% ${fy}%`;
    gsap.set(next, { transformOrigin: origin, scaleX: W, scaleY: H });
    gsap.set(img, { transformOrigin: origin, scaleX: Z0 / W, scaleY: Z0 / H, force3D: true });
    const sx = gsap.quickSetter(next, 'scaleX'), sy = gsap.quickSetter(next, 'scaleY');
    const ix = gsap.quickSetter(img, 'scaleX'), iy = gsap.quickSetter(img, 'scaleY');
    const open = (q: number) => {
      const e = ease(q), ox = W + (1 - W) * e, oy = H + (1 - H) * e, z = Z0 + (1 - Z0) * e;
      sx(ox); sy(oy); ix(z / ox); iy(z / oy);
    };
    const prog = { q: 0 };

    tl.addLabel(`z${i}`);
    if (caps[i - 1]) tl.to(caps[i - 1], { autoAlpha: 0, y: -50, duration: 0.45, ease: 'power2.in' }, `z${i}`);
    tl.set(next, { autoAlpha: 1 }, `z${i}`);
    tl.to(prev, { scale: 3.2, duration: 1.2, ease: 'power2.in' }, `z${i}`);
    tl.set(prev, { autoAlpha: 0 }, `z${i}+=1.3`); // fully covered: stop drawing it
    tl.fromTo(prog, { q: 0 }, { q: 1, duration: 1.2, onUpdate: () => open(prog.q), immediateRender: false }, `z${i}+=0.1`);
    // once open, it zooms out from its own focal point next
    if (i < scenes.length - 1) { const [nx, ny] = focal(next); tl.set(next, { transformOrigin: `${nx}% ${ny}%` }, `z${i}+=1.31`); }
    if (caps[i]) tl.fromTo(caps[i], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out' }, `z${i}+=0.85`);
    tl.to({}, { duration: 0.55 });
  }

  // paint the photos on the GPU when we can; the DOM version stays as the fallback
  const g = glStage(stage, scenes);
  if (g) {
    root.classList.add('si-gl-on');
    let near = false;
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) g.draw(); }, { rootMargin: '200px 0px' }).observe(stage);
    gsap.ticker.add(() => { if (near) g.draw(); });
  }

  const per = opts.per ?? 0.85;
  return ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => '+=' + Math.round(innerHeight * scenes.length * per),
    pin: true,
    scrub: true, // the smooth scroll already eases it; a second ease only adds lag
    animation: tl,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });
}
