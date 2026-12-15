// QRIS statis milik toko -> QRIS dengan nominal terisi otomatis.
// Butuh firebase-config.js (db, formatIDR) sudah dimuat.
(function () {
  const LIBS = {
    jsQR: "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js",
    qrcode: "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"
  };
  const loadLib = name => window[name] ? Promise.resolve() : new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = LIBS[name]; s.onload = ok;
    s.onerror = () => fail(new Error("Gagal memuat " + name));
    document.head.appendChild(s);
  });

  // CRC16-CCITT (standar tag 63 di QRIS)
  function crc16(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) crc = ((crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }
  const tlv = (tag, val) => tag + String(val.length).padStart(2, "0") + val;

  function toDynamic(payload, amount) {
    payload = payload.trim();
    if (!payload.startsWith("000201") || crc16(payload.slice(0, -4)) !== payload.slice(-4).toUpperCase())
      throw new Error("Gambar ini bukan QRIS yang valid");
    const tags = [];
    for (let i = 0; i < payload.length;) {
      const tag = payload.substr(i, 2), len = parseInt(payload.substr(i + 2, 2), 10);
      tags.push([tag, payload.substr(i + 4, len)]);
      i += 4 + len;
    }
    // buang CRC, nominal lama, dan biaya/tip lama
    const out = tags.filter(([t]) => !["63", "54", "55", "56", "57"].includes(t));
    out.find(([t]) => t === "01")[1] = "12"; // 12 = QR dinamis
    const at = out.findIndex(([t]) => Number(t) > 54);
    out.splice(at < 0 ? out.length : at, 0, ["54", String(Math.round(amount))]);
    const body = out.map(([t, v]) => tlv(t, v)).join("") + "6304";
    return body + crc16(body);
  }

  let cached = null;
  async function readStorePayload(url) {
    if (cached) return cached;
    await loadLib("jsQR");
    const img = await new Promise((ok, fail) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => ok(im);
      im.onerror = () => fail(new Error("Gambar QRIS gagal dimuat"));
      im.src = url;
    });
    const c = document.createElement("canvas"), ctx = c.getContext("2d", { willReadFrequently: true });
    // coba gambar penuh dan potongan tengah (untuk QRIS model poster)
    for (const crop of [1, 0.8, 0.6]) {
      for (const max of [1000, 700, 1600]) {
        const sw = img.width * crop, sh = img.height * crop, k = max / Math.max(sw, sh);
        c.width = Math.round(sw * k); c.height = Math.round(sh * k);
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
        const found = window.jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
        if (found && found.data.startsWith("000201")) return (cached = found.data);
      }
    }
    throw new Error("QR di gambar tidak terbaca");
  }

  function drawCard(payload, amount, orderId) {
    const qr = window.qrcode(0, "M");
    qr.addData(payload); qr.make();
    const n = qr.getModuleCount(), cell = Math.floor(520 / n), size = cell * n;
    const c = document.createElement("canvas");
    c.width = 600; c.height = 740;
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, 600, 740);
    x.fillStyle = "#111"; x.textAlign = "center";
    x.font = "bold 30px sans-serif"; x.fillText("DOOMINIKS STORE", 300, 55);
    const left = (600 - size) / 2;
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++)
      if (qr.isDark(r, k)) x.fillRect(left + k * cell, 90 + r * cell, cell, cell);
    x.font = "bold 40px sans-serif"; x.fillText(formatIDR(amount), 300, 665);
    x.font = "20px sans-serif"; x.fillText(orderId, 300, 705);
    return c.toDataURL("image/png");
  }

  async function show(el, amount, orderId) {
    el.innerHTML = `<div class="loader-ring" style="margin:16px auto;"></div>`;
    let url = "";
    try {
      const snap = await db.collection("settings").doc("store").get();
      url = (snap.exists && snap.data().qrisImageUrl) || "";
      if (!url) throw new Error("QRIS belum dipasang");
      const payload = toDynamic(await readStorePayload(url), amount);
      await loadLib("qrcode");
      const png = drawCard(payload, amount, orderId);
      el.innerHTML = `
        <img src="${png}" alt="QRIS ${formatIDR(amount)}" style="width:100%;max-width:300px;border-radius:12px;display:block;margin:0 auto 10px;">
        <a class="btn btn-primary btn-full" href="${png}" download="QRIS-${orderId}.png">Download QRIS</a>`;
    } catch (e) {
      console.error("QRIS otomatis gagal:", e);
      el.innerHTML = (url ? `<img src="${url}" alt="QRIS" style="width:100%;max-width:300px;display:block;margin:0 auto 10px;border-radius:12px;">` : "")
        + `<div style="font-size:14px;">${url ? "Scan lalu ketik nominal persis <b>" + formatIDR(amount) + "</b>" : "QRIS belum tersedia, hubungi admin via chat."}</div>`;
    }
  }

  window.DoomQris = { show, toDynamic };
})();
