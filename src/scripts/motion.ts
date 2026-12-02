// Scroll driven animations. One passive scroll listener and one requestAnimationFrame per frame.
// Every element with data-scroll gets a progress value 0..1 in the CSS variable --p.
//   data-start: where the top of the element is (fraction of viewport height) when progress is 0
//   data-end:   where it is when progress is 1
// Visitors who prefer reduced motion get the finished state right away.

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

type Hook = (p: number, el: HTMLElement) => void;
const hooks = new Map<HTMLElement, Hook[]>();

export function onProgress(el: HTMLElement, fn: Hook) {
  const list = hooks.get(el) ?? [];
  list.push(fn);
  hooks.set(el, list);
  schedule();
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
let queued = false;

function frame() {
  queued = false;
  const vh = window.innerHeight;
  document.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
    let p = 1;
    if (!reduced && el.dataset.scroll === 'sticky') {
      // Tall section with a sticky inner stage: 0 when the section reaches the header, 1 when it ends.
      const r = el.getBoundingClientRect();
      const head = Number(el.dataset.offset ?? 64);
      p = clamp((head - r.top) / Math.max(1, r.height - (vh - head)));
    } else if (!reduced) {
      const top = el.getBoundingClientRect().top;
      const start = Number(el.dataset.start ?? 0.95) * vh;
      const end = Number(el.dataset.end ?? 0.4) * vh;
      p = clamp((start - top) / (start - end));
    }
    const prev = Number(el.dataset.p ?? -1);
    if (Math.abs(prev - p) < 0.0005) return;
    el.dataset.p = String(p);
    el.style.setProperty('--p', p.toFixed(4));
    hooks.get(el)?.forEach((fn) => fn(p, el));
  });
}

export function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(frame);
}

window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule, { passive: true });

// Small particle system on a canvas, shared by the spray gun and the exhaust.
export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; color: string }

export function particles(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const list: Particle[] = [];
  let running = false;
  let dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = list.length - 1; i >= 0; i--) {
      const q = list[i];
      q.life++;
      q.x += q.vx;
      q.y += q.vy;
      q.vx *= 0.96;
      q.vy *= 0.96;
      const a = 1 - q.life / q.max;
      if (a <= 0) { list.splice(i, 1); continue; }
      ctx.globalAlpha = a * 0.8;
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r * (1 + q.life / q.max), 0, Math.PI * 2);
      ctx.fill();
    }
    if (list.length) requestAnimationFrame(tick);
    else running = false;
  }
  return {
    add(p: Particle) {
      if (list.length > 400) return;
      list.push(p);
      if (!running) { running = true; requestAnimationFrame(tick); }
    },
  };
}
