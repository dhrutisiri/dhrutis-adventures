// Step inside: a pinned scroll that zooms through one photo into the next.
// Markup: [data-stepin] > [data-si-stage] > .si-scene (data-focal="x,y" in %) + .si-cap per scene.
import { gsap, ScrollTrigger, reduced } from './motion';

type Opts = { intro?: (tl: gsap.core.Timeline) => void; per?: number };

export function stepInside(root: HTMLElement, opts: Opts = {}) {
  const stage = root.querySelector<HTMLElement>('[data-si-stage]')!;
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('.si-scene'));
  const caps = Array.from(root.querySelectorAll<HTMLElement>('.si-cap'));
  if (reduced || scenes.length < 2) { root.classList.add('si-static'); return null; }

  const focal = (el: HTMLElement) => (el.dataset.focal ?? '50,50').split(',').map(Number) as [number, number];
  // a small window around the focal point, as an inset() clip
  const windowAt = ([x, y]: [number, number]) => {
    const w = 16, h = 20;
    const t = Math.max(0, y - h / 2), l = Math.max(0, x - w / 2);
    return `inset(${t}% ${Math.max(0, 100 - l - w)}% ${Math.max(0, 100 - t - h)}% ${l}%)`;
  };

  scenes.forEach((s, i) => {
    const [x, y] = focal(s);
    gsap.set(s, { transformOrigin: `${x}% ${y}%`, zIndex: i + 1 });
    if (i > 0) gsap.set(s, { clipPath: windowAt(focal(s)), scale: 1.45, autoAlpha: 0 });
  });
  caps.forEach((c, i) => gsap.set(c, i === 0 ? { autoAlpha: 0, y: 40 } : { autoAlpha: 0, y: 60 }));

  // decode the photos ahead of time so the first zoom into each doesn't stall
  scenes.forEach((s) => s.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; im.decode?.().catch(() => {}); }));

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  opts.intro?.(tl);
  tl.to(caps[0] ?? {}, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, opts.intro ? '<0.2' : 0);
  tl.to({}, { duration: 0.4 });

  for (let i = 1; i < scenes.length; i++) {
    const prev = scenes[i - 1], next = scenes[i];
    // the window opens where the last photo was looking
    const [fx, fy] = focal(prev);
    gsap.set(next, { clipPath: windowAt([fx, fy]), transformOrigin: `${fx}% ${fy}%` });
    tl.addLabel(`z${i}`);
    if (caps[i - 1]) tl.to(caps[i - 1], { autoAlpha: 0, y: -50, duration: 0.45, ease: 'power2.in' }, `z${i}`);
    tl.set(next, { autoAlpha: 1 }, `z${i}`);
    tl.to(prev, { scale: 3.2, duration: 1.2, ease: 'power2.in' }, `z${i}`);
    tl.set(prev, { autoAlpha: 0 }, `z${i}+=1.3`); // fully covered: stop painting it
    tl.to(next, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.2, ease: 'power3.inOut' }, `z${i}+=0.1`);
    if (caps[i]) tl.fromTo(caps[i], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out' }, `z${i}+=0.85`);
    tl.to({}, { duration: 0.55 });
  }

  const per = opts.per ?? 0.85;
  return ScrollTrigger.create({
    trigger: stage,
    start: 'top top',
    end: () => '+=' + Math.round(innerHeight * scenes.length * per),
    pin: true,
    scrub: 0.4,
    animation: tl,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });
}
