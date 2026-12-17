// Lapisan animasi DOOMINIKS STORE: reveal, ripple, spotlight, transisi halaman, URL bersih, efek bintang.
(function () {
  if (window.__fx) return; window.__fx = true;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. URL bersih: /product.html?id=1 tampil sebagai /product?id=1 (GitHub Pages melayani keduanya)
  try {
    const clean = location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (clean !== location.pathname) history.replaceState(history.state, "", clean + location.search + location.hash);
  } catch (e) {}

  // 2. Reveal saat scroll (kartu produk punya animasinya sendiri, jadi dilewati)
  const SEL = ".card:not(.card-product),.stat-card,.cat-pill,.hero-eyebrow,.hero-title,.hero-desc,.hero-actions,.hero-stats,.footer-section,.lb-row,.empty-state";
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("fx-shown"); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: "0px 0px -6% 0px" }) : null;
  function tag(root) {
    if (!io || calm) return;
    let i = 0;
    $$(SEL, root).forEach(el => {
      if (el.dataset.fx || el.closest(".modal,.admin-sidebar,#toast-container")) return;
      el.dataset.fx = "1"; el.style.setProperty("--d", Math.min(i++ % 8, 7) * 60 + "ms");
      el.classList.add("fx-reveal"); io.observe(el);
    });
  }
  tag(document);
  let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => tag(document), 60); })
    .observe(document.body, { childList: true, subtree: true });

  // 3. Navbar menyusut saat scroll
  const nav = document.querySelector(".navbar");
  if (nav) addEventListener("scroll", () => nav.classList.toggle("fx-scrolled", scrollY > 8), { passive: true });

  // 4. Ripple tombol
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".btn,.cat-pill"); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    const s = document.createElement("span"); s.className = "fx-ripple";
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.appendChild(s); setTimeout(() => s.remove(), 700);
  }, { passive: true });

  // 5. Cahaya yang mengikuti kursor di kartu
  if (fine) document.addEventListener("pointermove", e => {
    const c = e.target.closest(".card,.stat-card,.card-product"); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });

  // 6. Transisi antar halaman
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); document.body.classList.add("fx-leave");
    setTimeout(() => (location.href = u.href), 180);
  });
  addEventListener("pageshow", () => document.body.classList.remove("fx-leave"));

  // 7. Bintang emas-hitam saat tap
  const cv = document.createElement("canvas");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";
  cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
  const ctx = cv.getContext("2d"); let W, H, raf = 0, last = 0; const parts = [], rings = [];
  const resize = () => { const k = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0); };
  resize(); addEventListener("resize", resize);
  const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t;
  const ST = [[255, 230, 102], [255, 179, 0], [90, 58, 0]];
  const gold = (t, a) => { const k = t < .5 ? t * 2 : (t - .5) * 2, A = ST[t < .5 ? 0 : 1], B = ST[t < .5 ? 1 : 2];
    return `rgba(${lerp(A[0], B[0], k) | 0},${lerp(A[1], B[1], k) | 0},${lerp(A[2], B[2], k) | 0},${a})`; };
  const star = (x, y, r, o) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = o + i * Math.PI / 4, q = i % 2 ? r * .38 : r;
    ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); };
  function burst(x, y) {
    if (!calm) rings.push({ x, y, t: 0 });
    for (let i = 0; i < (calm ? 6 : 16) && parts.length < 240; i++) { const a = rnd(0, 6.28), v = rnd(90, 320);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: rnd(5, 11), o: rnd(0, 6.28), s: rnd(-6, 6), life: rnd(.55, 1), t: 0, dark: Math.random() < .4 }); }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now; ctx.clearRect(0, 0, W, H);
    for (let i = rings.length - 1; i >= 0; i--) { const g = rings[i]; g.t += dt / .45; if (g.t >= 1) { rings.splice(i, 1); continue; }
      ctx.beginPath(); ctx.arc(g.x, g.y, 6 + (1 - Math.pow(1 - g.t, 3)) * 38, 0, 6.2832);
      ctx.strokeStyle = gold(g.t * .6, .7 * (1 - g.t)); ctx.lineWidth = 2.2 * (1 - g.t) + .4; ctx.stroke(); }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt / p.life; if (p.t >= 1) { parts.splice(i, 1); continue; }
      const d = Math.pow(.06, dt); p.vx *= d; p.vy = p.vy * d + 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.o += p.s * dt;
      const a = 1 - p.t * p.t, r = p.r * (1 - p.t * .55);
      if (p.dark) { star(p.x, p.y, r, p.o); ctx.fillStyle = `rgba(10,10,10,${a})`; ctx.fill(); ctx.strokeStyle = gold(.1 + p.t * .5, a); ctx.lineWidth = 1.3; ctx.stroke(); }
      else { star(p.x, p.y, r * 1.9, p.o); ctx.fillStyle = gold(.2, a * .14); ctx.fill(); star(p.x, p.y, r, p.o); ctx.fillStyle = gold(p.t, a); ctx.fill(); } }
    raf = parts.length || rings.length ? requestAnimationFrame(tick) : 0;
  }
  addEventListener("pointerdown", e => burst(e.clientX, e.clientY), { passive: true, capture: true });
})();
