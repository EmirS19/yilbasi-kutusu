// 3. bölüm: tipide ayıcığı kaydır, kalpleri topla, el ısıtıcı kalbi doldur.
function isitOyunu(api) {
  const T = Tuval, YER = 742, AYI = 122;
  let isi = 22, t = 0, ayi = { x: T.W / 2, hx: T.W / 2, v: 0 }, l = [], sonraki = 0.6, korun = 0, seri = 0, bitti = 0, mutlu = 0, sars = 0, tut = null, ruzgar = 0, buzBek = 5;
  const ayiH = AYI * G.ayi0.height / G.ayi0.width;
  const BOY = { kalp: 46, altin: 50, kartopu: 52, buz: 30 };

  function at() {
    const z = isi / 100, r = Math.random();
    const tur = r < 0.05 ? "altin" : r < 0.77 - z * 0.13 ? "kalp" : "kartopu";
    l.push({ tur, x: rast(34, T.W - 34), y: -40, vy: rast(150, 190) + z * 86, f: rast(0, TAU), aci: 0, bek: 0 });
    if (z > 0.4 && buzBek <= 0) { buzBek = rast(4.6, 6.4) - z; l.push({ tur: "buz", x: sinir(ayi.x + rast(-60, 60), 28, T.W - 28), y: 112, vy: 0, f: 0, aci: 0, bek: 0.75 }); }
    sonraki = rast(0.5, 0.74) - z * 0.12;
  }
  function vur(p) {
    if (korun > 0) return false;
    korun = 2; seri = 0; sars = 0.35; isi = Math.max(12, isi - 6); Ses.ah(); titre([60, 40, 60]);
    Parca.sac(ayi.x, YER - ayiH * 0.6, 22, ["#fff", "#cfe4ff", "#9cc4f5"]); Parca.yaz(ayi.x, YER - ayiH - 20, "Üşüdüm!", "#cfe4ff"); api.canGit(); return true;
  }
  return {
    muzik: "tipi",
    durum: () => ({ isi, l, ayi, korun }),
    bas(x) { tut = { x, a: ayi.hx }; }, kay(x) { if (!tut) return; const h = tut.a + (x - tut.x) * 1.25; ayi.hx = sinir(h, 42, T.W - 42); if (h !== ayi.hx) tut = { x, a: ayi.hx }; }, cek() { tut = null; },
    guncel(dt) {
      t += dt; korun = Math.max(0, korun - dt); mutlu = Math.max(0, mutlu - dt); sars = Math.max(0, sars - dt); buzBek -= dt;
      const eski = ayi.x; ayi.x += (ayi.hx - ayi.x) * Math.min(1, dt * 18); ayi.v += ((ayi.x - eski) / Math.max(dt, 0.001) - ayi.v) * Math.min(1, dt * 12);
      ruzgar += ((isi > 45 ? Math.sin(t * 0.55) * 42 : 0) - ruzgar) * Math.min(1, dt);
      if (bitti) { bitti += dt; l = []; return; }
      isi -= (0.74 + isi * 0.0075) * dt; if (isi <= 0) { isi = 22; vur(); }
      sonraki -= dt; if (sonraki <= 0) at();
      for (const p of l) {
        if (p.bek > 0) { p.bek -= dt; if (p.bek <= 0) p.vy = 260; continue; }
        if (p.tur === "buz") p.vy += 900 * dt; else p.x += (Math.sin(t * 1.8 + p.f) * 16 + ruzgar) * dt;
        p.x = sinir(p.x, 24, T.W - 24); p.y += p.vy * dt; p.aci = p.tur === "buz" ? 0 : Math.sin(t * (p.tur === "kartopu" ? 5 : 2) + p.f) * (p.tur === "kartopu" ? 0.32 : 0.2);
        const iyi = p.tur === "kalp" || p.tur === "altin", dx = Math.abs(p.x - ayi.x), dy = p.y - (YER - ayiH * 0.55);
        if (dx < (iyi ? 58 : 32) && Math.abs(dy) < ayiH * (iyi ? 0.5 : 0.32)) {
          if (iyi) {
            p.son = true; seri++; mutlu = 0.5; isi = Math.min(100, isi + (p.tur === "altin" ? 8 : 3.4)); titre(12);
            if (p.tur === "altin") { Ses.altin(); Parca.yaz(p.x, p.y - 30, "Sıcacık!", "#ffe08a"); } else Ses.topla(seri);
            Parca.sac(p.x, p.y, p.tur === "altin" ? 20 : 9, p.tur === "altin" ? undefined : ["#ff7a7a", "#ffc2b0", "#fff1dc"], 150);
            if (isi >= 100) { bitti = 0.001; Ses.zafer(); Parca.sac(ayi.x, YER - ayiH, 70, ["#ff6b6b", "#ffd76a", "#fff"], 380); setTimeout(api.kazan, 1700); }
          } else if (vur(p)) p.son = true;
        } else if (p.y > YER + 10) { p.son = true; if (p.tur === "kalp" || p.tur === "altin") seri = 0; Parca.sac(p.x, YER + 4, 5, ["#fff", "#dfe9ff"], 80); }
      }
      l = l.filter((p) => !p.son); api.ilerle(Math.round(isi), 100, "%" + Math.round(isi));
    },
    ciz(x) {
      x.save(); if (sars) x.translate(Math.sin(t * 70) * sars * 16, 0);
      T.zemin(G["bg-tipi"]); Kar.ciz(x, T.W, T.H, t, ruzgar * 0.12, 2.4);
      for (const p of l) { // yerdeki gölge, düşeceği yeri gösterir
        const y = sinir((p.y + 40) / YER, 0, 1); x.globalAlpha = 0.08 + 0.26 * y; x.fillStyle = p.tur === "buz" ? "#7a2e3a" : "#28325c"; x.beginPath(); x.ellipse(p.x, YER + 4, 12 + 14 * y, 4 + 3 * y, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
      }
      const e = Math.sin(t * 3.2) * 0.014, yur = Math.min(1, Math.abs(ayi.v) / 260), zip = Math.abs(Math.sin(t * 13)) * 7 * yur;
      x.globalAlpha = 0.34; x.fillStyle = "#28325c"; x.beginPath(); x.ellipse(ayi.x + 4, YER + 3, 46 - zip, 9, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
      const r = x.createRadialGradient(ayi.x, YER - ayiH / 2, 10, ayi.x, YER - ayiH / 2, 130); r.addColorStop(0, `rgba(255,176,96,${isi / 190})`); r.addColorStop(1, "rgba(255,176,96,0)"); x.fillStyle = r; x.fillRect(ayi.x - 130, YER - ayiH / 2 - 130, 260, 260);
      const im = bitti ? G.ayi1 : korun > 0.9 ? G.ayi2 : G.ayi0, h = ayiH, w = h * im.width / im.height;
      if (!(korun > 0 && korun < 0.9 && Math.floor(t * 12) % 2)) {
        x.save(); x.translate(ayi.x + (korun > 0.9 ? Math.sin(t * 60) * 2.5 : 0), YER - zip - (bitti ? Math.abs(Math.sin(t * 6)) * 22 : 0)); x.rotate(sinir(ayi.v / 2600, -0.16, 0.16)); const p = mutlu > 0.35 ? 1.06 : 1; x.scale((1 - e) * p, (1 + e) * p); ciz(x, im, 0, -h / 2, w, { golge: [4, 6, 0.3] }); x.restore();
      }
      for (const p of l) {
        const b = p.bek > 0 ? Math.sin(t * 55) * 2.5 : 0;
        if (p.tur === "altin") { const q = x.createRadialGradient(p.x, p.y, 4, p.x, p.y, 48); q.addColorStop(0, "rgba(255,220,120,.7)"); q.addColorStop(1, "rgba(255,220,120,0)"); x.fillStyle = q; x.fillRect(p.x - 48, p.y - 48, 96, 96); }
        ciz(x, G[p.tur], p.x + b, p.y, BOY[p.tur], { aci: p.aci, golge: [3, 7, 0.35] });
      }
      // kenar buzu: üşüdükçe ekranı sarar
      const s = sinir(1 - isi / 78, 0, 1), c = x.createRadialGradient(T.W / 2, T.H * 0.52, T.H * (0.2 + 0.28 * (1 - s)), T.W / 2, T.H * 0.52, T.H * 0.6);
      c.addColorStop(0, "rgba(214,234,255,0)"); c.addColorStop(1, `rgba(222,240,255,${0.85 * s})`); x.fillStyle = c; x.fillRect(-20, 0, T.W + 40, T.H);
      x.restore();
    },
  };
}
