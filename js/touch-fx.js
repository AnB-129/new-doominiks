// Efek bintang kuning-hitam tiap klik/tap. Satu canvas, tanpa library.
(function () {
  if (window.__touchFx) return;
  window.__touchFx = true;
  // mode kurangi animasi: tetap muncul, tapi lebih sedikit dan tanpa cincin
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function start() {

  const cv = document.createElement("canvas");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000;";
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener("resize", resize);

  const parts = [], rings = [];
  let raf = 0, last = 0;
  const rand = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;

  // emas terang -> emas tua -> coklat gelap
  const STOPS = [[255, 230, 102], [255, 179, 0], [90, 58, 0]];
  function gold(t, a) {
    const k = t < 0.5 ? t * 2 : (t - 0.5) * 2, A = STOPS[t < 0.5 ? 0 : 1], B = STOPS[t < 0.5 ? 1 : 2];
    return `rgba(${lerp(A[0], B[0], k) | 0},${lerp(A[1], B[1], k) | 0},${lerp(A[2], B[2], k) | 0},${a})`;
  }
  function star(x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r;
      ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  function burst(x, y) {
    if (!calm) rings.push({ x, y, t: 0 });
    for (let i = 0; i < (calm ? 6 : 16) && parts.length < 240; i++) {
      const a = rand(0, Math.PI * 2), v = rand(90, 320);
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
        r: rand(5, 11), rot: rand(0, 6.28), spin: rand(-6, 6),
        life: rand(0.55, 1), t: 0, dark: Math.random() < 0.4
      });
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, W, H);

    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i]; g.t += dt / 0.45;
      if (g.t >= 1) { rings.splice(i, 1); continue; }
      const e = 1 - Math.pow(1 - g.t, 3);
      ctx.beginPath();
      ctx.arc(g.x, g.y, 6 + e * 38, 0, 6.2832);
      ctx.strokeStyle = gold(g.t * 0.6, 0.7 * (1 - g.t));
      ctx.lineWidth = 2.2 * (1 - g.t) + 0.4;
      ctx.stroke();
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt / p.life;
      if (p.t >= 1) { parts.splice(i, 1); continue; }
      const drag = Math.pow(0.06, dt);
      p.vx *= drag; p.vy = p.vy * drag + 260 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
      const a = 1 - p.t * p.t, r = p.r * (1 - p.t * 0.55);
      if (p.dark) {
        star(p.x, p.y, r, p.rot);
        ctx.fillStyle = `rgba(10,10,10,${a})`; ctx.fill();
        ctx.strokeStyle = gold(0.1 + p.t * 0.5, a); ctx.lineWidth = 1.3; ctx.stroke();
      } else {
        star(p.x, p.y, r * 1.9, p.rot);          // cahaya lembut
        ctx.fillStyle = gold(0.2, a * 0.14); ctx.fill();
        star(p.x, p.y, r, p.rot);
        ctx.fillStyle = gold(p.t, a); ctx.fill();
      }
    }
    raf = (parts.length || rings.length) ? requestAnimationFrame(tick) : 0;
  }

  addEventListener("pointerdown", e => burst(e.clientX, e.clientY), { passive: true, capture: true });
  }

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
