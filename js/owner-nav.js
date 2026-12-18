// Navigasi panel owner. Dipasang di posisi sidebar lama, sebelum app.js.
(function () {
  const I = {
    dashboard: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    orders: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
    products: "M12 3l8 4.5v9L12 21l-8-4.500v-9zM4 7.5l8 4.5 8-4.500M12 12v9",
    chat: "M4 5h16v11H9l-5 4z",
    vouchers: "M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4z",
    users: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6",
    leaderboard: "M5 21v-8h4v8M10 21V4h4v17M15 21v-11h4v11",
    "robux-calculator": "M6 3h12v18H6zM9 7h6M9 12h.01M15 12h.01M9 16h.01M15 16h.01",
    announcement: "M4 10v4h3l9 5V5l-9 5zM19 9v6",
    settings: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
    store: "M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6",
    menu: "M4 7h16M4 12h16M4 17h16"
  };
  const GROUPS = [
    ["Harian", [["dashboard", "Dashboard"], ["orders", "Pesanan"], ["chat", "Chat CS"]]],
    ["Jualan", [["products", "Produk"], ["vouchers", "Voucher"], ["robux-calculator", "Kalkulator Robux"], ["announcement", "Pengumuman"]]],
    ["Data dan sistem", [["users", "Pengguna"], ["leaderboard", "Leaderboard"], ["settings", "Pengaturan"]]]
  ];
  const ALL = GROUPS.flatMap(g => g[1]);
  const page = location.pathname.split("/").pop().replace(".html", "") || "dashboard";
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
  const badge = k => k === "orders" || k === "chat" ? `<span class="on-badge" data-badge="${k}"></span>` : "";
  const item = (cls, k, label) => `<a class="${cls}${page === k ? " on" : ""}" href="${k}.html">${svg(k)}<span>${label}</span>${badge(k)}</a>`;
  const title = (ALL.find(x => x[0] === page) || [0, "Owner"])[1];

  const html = `
  <aside class="on-side">
    <div class="on-brand">DOOMINIKS <span>STORE</span></div>
    <button class="on-find" data-open>Cari menu <kbd>Ctrl K</kbd></button>
    ${GROUPS.map(g => `<div class="on-group">${g[0]}</div>${g[1].map(x => item("on-link", ...x)).join("")}`).join("")}
    <button class="on-link" data-notif style="margin-top:12px"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4"/></svg><span data-notif-label>Notifikasi: mati</span></button>
    <a class="on-link" href="../../index.html">${svg("store")}<span>Ke toko</span></a>
    <button class="on-link on-out" onclick="signOut()">Keluar</button>
  </aside>
  <header class="on-top"><span>${title}</span><button data-open>Cari menu</button></header>
  <nav class="on-tabs">
    ${[["dashboard", "Beranda"], ["orders", "Pesanan"], ["products", "Produk"], ["chat", "Chat"]].map(x => item("on-tab", ...x)).join("")}
    <button class="on-tab" data-open>${svg("menu")}<span>Menu</span></button>
  </nav>
  <div class="on-sheet" role="dialog" aria-label="Menu owner"><div class="on-panel">
    <input class="form-input" placeholder="Cari menu..." aria-label="Cari menu">
    <div class="on-grid">${ALL.map(x => item("on-tile", ...x)).join("")}
      <a class="on-tile" href="../../index.html">${svg("store")}<span>Ke toko</span></a>
      <button class="on-tile" onclick="signOut()" style="color:var(--red)">Keluar</button>
    </div>
  </div></div>`;
  const me = document.currentScript, layout = me.parentNode, box = document.createElement("div");
  box.innerHTML = html;
  const [side, top, tabs, sheet] = box.children;
  layout.insertBefore(side, me);
  document.body.append(tabs, sheet);

  const input = sheet.querySelector("input"), tiles = [...sheet.querySelectorAll(".on-tile")];
  function toggle(open) {
    sheet.classList.toggle("open", open);
    if (!open) return;
    input.value = ""; tiles.forEach(t => (t.hidden = false));
    if (matchMedia("(pointer:fine)").matches) input.focus();
  }
  input.addEventListener("input", () => tiles.forEach(t => (t.hidden = !t.textContent.toLowerCase().includes(input.value.toLowerCase()))));
  input.addEventListener("keydown", e => { if (e.key === "Enter") tiles.find(t => !t.hidden)?.click(); });
  document.addEventListener("click", e => {
    if (e.target.closest("[data-open]")) toggle(true);
    else if (e.target === sheet) toggle(false);
  });
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); toggle(true); }
    if (e.key === "Escape") toggle(false);
  });

  // label kolom untuk tampilan kartu di HP
  function labelTables() {
    document.querySelectorAll(".admin-content table").forEach(t => {
      const heads = [...t.querySelectorAll("thead th")].map(h => h.textContent.trim());
      t.querySelectorAll("tbody tr").forEach(r => [...r.cells].forEach((c, i) => { if (c.colSpan === 1 && heads[i]) c.dataset.label = heads[i]; }));
    });
  }
  function setBadge(k, n) {
    document.querySelectorAll(`[data-badge="${k}"]`).forEach(b => (b.textContent = n > 99 ? "99+" : n || ""));
  }
  document.addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector(".admin-content");
    main.prepend(top);
    new MutationObserver(labelTables).observe(main, { childList: true, subtree: true });
    labelTables();
    // jumlah pesanan pending dan chat belum dibaca + notifikasi realtime
    let subs = [];
    firebase.auth().onAuthStateChanged(u => {
      subs.forEach(stop => stop()); subs = [];
      if (!u || typeof isOwner !== "function" || !isOwner(u.uid)) return;
      const fs = firebase.firestore();

      // ---- Notifikasi ----
      const KEY = "doom-owner-notif";
      const LAST_KEY = "doom-owner-last-order-ms";
      const notifBtns = [...document.querySelectorAll("[data-notif]")];
      const notifOn = () => localStorage.getItem(KEY) === "1" && "Notification" in window && Notification.permission === "granted";
      const refreshNotifLabel = () => {
        let t = "Notifikasi: mati";
        if (!("Notification" in window)) t = "Notifikasi: tidak didukung";
        else if (Notification.permission === "denied") t = "Notifikasi: diblokir browser";
        else if (notifOn()) t = "Notifikasi: hidup";
        document.querySelectorAll("[data-notif-label]").forEach(l => (l.textContent = t));
      };
      refreshNotifLabel();
      notifBtns.forEach(b => b.addEventListener("click", async () => {
        if (!("Notification" in window)) { window.toast && toast("Browser ini tidak mendukung notifikasi.", "error"); return; }
        if (notifOn()) { localStorage.setItem(KEY, "0"); refreshNotifLabel(); window.toast && toast("Notifikasi browser dimatikan.", "info"); return; }
        let perm = Notification.permission;
        if (perm === "default") perm = await Notification.requestPermission();
        if (perm === "granted") {
          localStorage.setItem(KEY, "1"); refreshNotifLabel();
          beep(); window.toast && toast("Notifikasi hidup. Berlaku selama panel owner terbuka.", "success");
        } else {
          refreshNotifLabel();
          window.toast && toast("Izin notifikasi ditolak. Aktifkan lewat ikon gembok di address bar.", "error");
        }
      }));

      let audioCtx = null;
      const unlock = () => { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch (_) {} };
      document.addEventListener("click", unlock, { once: true });
      function beep() {
        try {
          unlock(); if (!audioCtx) return;
          [880, 1175].forEach((f, i) => {
            const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + i * 0.18;
            o.frequency.value = f; o.type = "sine";
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
            o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + 0.18);
          });
        } catch (_) {}
      }
      const baseTitle = document.title; let unseen = 0, flash = null;
      function flashTitle(msg) {
        unseen++;
        if (document.hasFocus()) { unseen = 0; return; }
        clearInterval(flash); let on = false;
        flash = setInterval(() => { document.title = (on = !on) ? `(${unseen}) ${msg}` : baseTitle; }, 1000);
      }
      window.addEventListener("focus", () => { clearInterval(flash); document.title = baseTitle; unseen = 0; });
      function alertOwner(title, body, url) {
        beep(); flashTitle(title);
        window.toast && toast(`${title} — ${body}`, "info", 6000);
        if (notifOn()) {
          try {
            const n = new Notification(title, { body, tag: title + body, icon: document.querySelector('link[rel="icon"]')?.href });
            n.onclick = () => { window.focus(); if (url) location.href = url; n.close(); };
          } catch (_) { /* HP/Android: Notification() tidak tersedia, toast + bunyi tetap jalan */ }
        }
      }

      // ---- Pesanan pending ----
      let firstOrders = true; const seenOrders = new Set();
      subs.push(fs.collection("orders").where("status", "==", "pending").onSnapshot(s => {
        setBadge("orders", s.size);
        const lastSeen = Number(localStorage.getItem(LAST_KEY) || 0);
        let maxMs = lastSeen, missed = 0;
        s.docChanges().forEach(c => {
          if (c.type !== "added") return;
          const o = c.doc.data(), ms = o.createdAt && o.createdAt.toMillis ? o.createdAt.toMillis() : 0;
          if (ms > maxMs) maxMs = ms;
          if (seenOrders.has(c.doc.id)) return;
          seenOrders.add(c.doc.id);
          if (firstOrders) { if (lastSeen && ms > lastSeen) missed++; return; }
          alertOwner("Pesanan baru", `${o.productName || "Produk"} — ${o.itemName || ""} • ${typeof formatIDR === "function" ? formatIDR(o.total || 0) : o.total}`, "orders.html");
        });
        if (firstOrders && missed) alertOwner("Pesanan baru", `${missed} pesanan masuk sejak terakhir kamu buka panel`, "orders.html");
        if (maxMs > lastSeen) localStorage.setItem(LAST_KEY, String(maxMs));
        firstOrders = false;
      }, () => {}));

      // ---- Chat belum dibaca ----
      let firstChats = true; const chatUnread = {};
      subs.push(fs.collection("chats").where("unreadByOwner", ">", 0).onSnapshot(s => {
        setBadge("chat", s.size);
        s.docChanges().forEach(c => {
          const n = (c.doc.data().unreadByOwner) || 0, prev = chatUnread[c.doc.id] || 0;
          if (c.type === "removed") { delete chatUnread[c.doc.id]; return; }
          chatUnread[c.doc.id] = n;
          if (!firstChats && n > prev) alertOwner("Pesan baru", "Ada pesan baru dari pelanggan di Chat CS", "chat.html");
        });
        firstChats = false;
      }, () => {}));
    });
  });
})();
