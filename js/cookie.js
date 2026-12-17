// Banner persetujuan cookie DOOMINIKS STORE
(function () {
  const NAME = "doom_consent", queue = [];
  const read = () => (document.cookie.match(/(?:^|; )doom_consent=(all|necessary)/) || [])[1];
  // Pasang pelacak (Analytics, Pixel) lewat sini: onCookieAccept(() => { ... })
  window.onCookieAccept = fn => (read() === "all" ? fn() : queue.push(fn));
  if (read()) return;
  const box = document.createElement("div");
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Persetujuan cookie");
  box.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:480px;margin:auto;z-index:100000;background:var(--bg-card);color:var(--text-primary);border:1px solid var(--gold);border-radius:16px;padding:16px;box-shadow:0 16px 48px rgba(0,0,0,.5)";
  box.innerHTML = `
    <div style="font-weight:700;margin-bottom:4px">🍪 Boleh pakai cookie?</div>
    <p style="font-size:13px;line-height:1.6;color:var(--text-secondary);margin:0 0 12px">Cookie dan penyimpanan browser dipakai supaya login dan pilihan kamu tetap tersimpan. Cookie tambahan cuma aktif kalau kamu terima.</p>
    <div style="display:flex;gap:8px">
      <button class="btn btn-secondary btn-sm" style="flex:1;justify-content:center" data-c="necessary">Yang penting aja</button>
      <button class="btn btn-primary btn-sm" style="flex:1;justify-content:center" data-c="all">Terima semua</button>
    </div>`;
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    const secure = location.protocol === "https:" ? ";Secure" : "";
    document.cookie = `${NAME}=${b.dataset.c};max-age=${180 * 86400};path=/;SameSite=Lax${secure}`;
    box.remove();
    if (b.dataset.c === "all") queue.splice(0).forEach(fn => fn());
  });
  document.body.appendChild(box);
})();
