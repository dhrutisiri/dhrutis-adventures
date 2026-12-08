// Shared motion layer: smooth scroll, reveals, cursor, magnetic buttons, counters, lightbox.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { liquidLightbox } from './fluid';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
document.documentElement.classList.remove('no-js');

// ---------- smooth scroll ----------
export let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.16, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export function scrollTo(target: number | HTMLElement) {
  if (lenis) lenis.scrollTo(target as any, { duration: 1.4 });
  else window.scrollTo({ top: typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY });
}
document.querySelectorAll<HTMLElement>('[data-top]').forEach((b) => b.addEventListener('click', () => scrollTo(0)));

// ---------- nav: hides going down, returns going up; frame counter reads scroll depth ----------
const nav = document.querySelector<HTMLElement>('.nav');
const counter = document.querySelector<HTMLElement>('[data-frame]');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  if (nav) nav.classList.toggle('hide', y > lastY && y > 240);
  lastY = y;
  if (counter) {
    const max = document.documentElement.scrollHeight - innerHeight;
    const f = Math.round((max > 0 ? y / max : 0) * 36);
    counter.textContent = `FR ${String(f).padStart(2, '0')}/36`;
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- split headings into masked words ----------
document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
  let i = 0;
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const parts = (child.textContent ?? '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const p of parts) {
          if (!p) continue;
          if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); continue; }
          // one word, letters inside it rise on a wave
          const ln = document.createElement('span');
          ln.className = 'ln';
          const s = document.createElement('span');
          for (const ch of Array.from(p)) {
            const l = document.createElement('span');
            l.className = 'lt';
            l.textContent = ch;
            l.style.setProperty('--i', String(i));
            l.style.setProperty('--w', Math.sin(i * 0.55).toFixed(3));
            i++;
            s.append(l);
          }
          ln.append(s);
          frag.append(ln);
        }
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !(child as HTMLElement).matches('br')) walk(child);
    }
  };
  walk(el);
  el.classList.add('split');
  el.setAttribute('aria-label', el.textContent?.replace(/\s+/g, ' ').trim() ?? '');
});

// ---------- reveal on entering the viewport ----------
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
  { rootMargin: '0px 0px -12% 0px' },
);
document.querySelectorAll('.split, .wipe, .rise, [data-reveal]').forEach((el) => (reduced ? el.classList.add('in') : io.observe(el)));

// ---------- counters ----------
const fmt = new Intl.NumberFormat('en-US');
const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  cio.unobserve(e.target);
  const el = e.target as HTMLElement;
  const end = Number(el.dataset.count);
  if (reduced) { el.textContent = fmt.format(end); return; }
  const o = { v: 0 };
  gsap.to(o, { v: end, duration: 1.8, ease: 'expo.out', onUpdate: () => (el.textContent = fmt.format(Math.round(o.v))) });
}), { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

// ---------- scramble text on hover ----------
const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => {
  const target = el.querySelector<HTMLElement>('[data-scramble-text]') ?? el;
  const text = target.textContent ?? '';
  let raf = 0;
  el.addEventListener('mouseenter', () => {
    if (reduced) return;
    let frame = 0;
    cancelAnimationFrame(raf);
    const tick = () => {
      target.textContent = text.split('').map((c, i) => (c === ' ' || i < frame / 2 ? c : glyphs[(Math.random() * glyphs.length) | 0])).join('');
      frame++;
      if (frame / 2 <= text.length) raf = requestAnimationFrame(tick); else target.textContent = text;
    };
    tick();
  });
});

// ---------- cursor ----------
if (fine && !reduced) {
  document.documentElement.classList.add('has-cursor');
  const c = document.createElement('div');
  c.className = 'cursor';
  c.innerHTML = '<span class="ring"></span><span class="dot"></span><span class="label"></span>';
  document.body.append(c);
  const label = c.querySelector<HTMLElement>('.label')!;
  const xTo = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { if (!c.classList.contains('live')) { gsap.set(c, { x: e.clientX, y: e.clientY }); c.classList.add('live'); } xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  addEventListener('pointerdown', () => c.classList.add('down'));
  addEventListener('pointerup', () => c.classList.remove('down'));
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button, input, label, [role="button"]');
    c.classList.remove('big', 'hover');
    if (!t) return;
    if (t.dataset.cursor) { label.textContent = t.dataset.cursor; c.classList.add('big'); }
    else c.classList.add('hover');
  });
  document.documentElement.addEventListener('pointerleave', () => c.classList.remove('live'));
}

// ---------- magnetic elements ----------
if (fine && !reduced) {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const s = Number(el.dataset.magnetic || 0.3);
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * s);
      yTo((e.clientY - r.top - r.height / 2) * s);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

// ---------- lightbox: any [data-lb] trigger, grouped by data-lb-group ----------
const lb = document.getElementById('lb');
if (lb) {
  const img = lb.querySelector('img')!;
  const cap = lb.querySelector('figcaption')!;
  let group: HTMLElement[] = [];
  let idx = 0;
  let opener: HTMLElement | null = null;
  const melt = liquidLightbox(lb, img);
  const show = (i: number, flow = false) => {
    idx = (i + group.length) % group.length;
    const t = group[idx];
    const src = `${t.dataset.lb}-1600.webp`;
    if (flow && melt) melt(src, t.dataset.alt ?? '');
    else { img.src = src; img.alt = t.dataset.alt ?? ''; }
    cap.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(group.length).padStart(2, '0')}${t.dataset.where ? ' · ' + t.dataset.where : ''}`;
    lb.querySelectorAll<HTMLElement>('.prev, .next').forEach((b) => (b.hidden = group.length < 2));
  };
  const open = (t: HTMLElement) => {
    opener = t;
    const g = t.dataset.lbGroup;
    group = Array.from(document.querySelectorAll<HTMLElement>(g ? `[data-lb][data-lb-group="${g}"]` : '[data-lb]'));
    show(group.indexOf(t));
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('open'));
    lenis?.stop();
    lb.querySelector<HTMLElement>('.x')!.focus();
  };
  const close = () => {
    lb.classList.remove('open');
    lenis?.start();
    setTimeout(() => (lb.hidden = true), 260);
    opener?.focus();
  };
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-lb]');
    if (t && !lb.contains(t)) { e.preventDefault(); open(t); }
  });
  lb.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-lb]');
    const a = b?.getAttribute('data-lb');
    if (a === 'close' || e.target === lb) close();
    else if (a === 'prev') show(idx - 1, true);
    else if (a === 'next') show(idx + 1, true);
  });
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1, true);
    if (e.key === 'ArrowRight') show(idx + 1, true);
    if (e.key === 'Tab') {
      const f = Array.from(lb.querySelectorAll<HTMLElement>('button:not([hidden])'));
      const i = f.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
