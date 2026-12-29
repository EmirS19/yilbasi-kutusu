// 2. bölüm: üst üste yığılmış çıkartmalardan aynı üçünü topla (54 taş, 7 yer).
function yiginOyunu(api) {
  const T = Tuval, YER = 7, TOPLAM = 54, ORTAY = 418, TEPSI = 724;
  const KATLAR = [5, 4, 3, 2]; // 25 + 16 + 9 + 4
  let B, taslar = [], tepsi = [], t = 0, eslesen = 0, bitti = false, gecmis = [], hak = { geri: 2, karis: 1 }, kilit = 0, kareler = [];

  function duzen() {
    B = Math.min(66, (T.W - 34) / 5);
    for (const s of taslar) { const n = KATLAR[s.k]; s.ex = T.W / 2 + (s.s - (n - 1) / 2) * B; s.ey = ORTAY + (s.r - (n - 1) / 2) * B * 1.05 - s.k * 5; }
    kareler = G_kare(B);
  }
  // kâğıt taş + çıkartma tek görsele pişirilir
  function G_kare(b) {
    const o = Math.min(3, T.k * 1.05), p = 10;
    return Array.from({ length: 12 }, (_, i) => [0, 1].map((koyu) => {
      const c = document.createElement("canvas"); c.width = (b + p * 2) * o; c.height = (b + p * 2) * o;
      const x = c.getContext("2d"); x.scale(o, o); x.translate(p, p);
      x.shadowColor = "rgba(50,28,12,.5)"; x.shadowBlur = 7 * o; x.shadowOffsetX = 2 * o; x.shadowOffsetY = 4 * o;
      yuvarlakKutu(x, 1.5, 5, b - 3, b - 4, 14); x.fillStyle = "#b9cfae"; x.fill(); x.shadowColor = "transparent";
      yuvarlakKutu(x, 1.5, 1, b - 3, b - 5, 14); const g = x.createLinearGradient(0, 0, 0, b); g.addColorStop(0, "#fffdf6"); g.addColorStop(1, "#f1ead9"); x.fillStyle = g; x.fill();
      x.save(); x.setLineDash([4, 3.5]); x.strokeStyle = "rgba(74,124,84,.45)"; x.lineWidth = 1.3; yuvarlakKutu(x, 5.5, 5, b - 11, b - 13, 10); x.stroke(); x.restore();
      const im = G["c" + i], m = b * 0.74, k = Math.min(m / im.width, m / im.height); ciz(x, im, b / 2, b / 2 - 1.5, im.width * k, { golge: [1, 2.5, 0.4] });
      if (koyu) { x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(40,38,70,.5)"; x.fillRect(-p, -p, b + p * 2, b + p * 2); }
      return c;
    }));
  }
  const ust = (a, b) => b.k > a.k && Math.abs(a.ex - b.ex) < B * 0.9 && Math.abs(a.ey + a.k * 5 - b.ey - b.k * 5) < B * 0.95;
  function ortuleriBul() { for (const a of taslar) a.orten = taslar.filter((b) => b !== a && ust(a, b)); }
  const acikMi = (s) => s.yer === "masa" && !s.orten.some((b) => b.yer === "masa");

  // Dağılım, dikkatli bir oyuncunun bitirebildiği kanıtlanana kadar yeniden karılır.
  function coz(deneme) {
    let kazanc = 0;
    for (let d = 0; d < deneme; d++) {
      const masa = new Set(taslar), el = {}; let dolu = 0;
      while (masa.size) {
        const ac = [...masa].filter((s) => !s.orten.some((b) => masa.has(b))), say = {};
        for (const s of ac) say[s.c] = (say[s.c] || 0) + 1;
        const puan = (s) => { const e = el[s.c] || 0; return (e + say[s.c] >= 3 ? 10 + e * 3 : e * 2) + Math.random() * 1.5 + s.k * 0.4; };
        const s = ac.reduce((a, b) => (b.p = puan(b), !a || b.p > a.p ? b : a), null);
        masa.delete(s); el[s.c] = (el[s.c] || 0) + 1; dolu++;
        if (el[s.c] === 3) { el[s.c] = 0; dolu -= 3; } else if (dolu >= YER) break;
      }
      if (!masa.size) kazanc++;
    }
    return kazanc / deneme;
  }
  function kar(l) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
  function dagit() {
    KATLAR.forEach((n, k) => { for (let r = 0; r < n; r++) for (let s = 0; s < n; s++) taslar.push({ k, r, s, yer: "masa", c: 0 }); });
    duzen(); ortuleriBul();
    const uc = kar([...Array(12).keys()]), liste = [];
    for (let i = 0; i < TOPLAM / 3; i++) { const c = uc[i % 12]; liste.push(c, c, c); }
    let enIyi = null;
    for (let i = 0; i < 40; i++) {
      kar(liste); taslar.forEach((s, j) => (s.c = liste[j]));
      const o = coz(14); const u = Math.abs(o - 0.43); if (!enIyi || u < enIyi.u) enIyi = { o, u, l: [...liste] }; if (u < 0.08) break; // ne kolay ne kör şans
    }
    taslar.forEach((s, j) => { s.c = enIyi.l[j]; s.x = s.ex; s.y = -80 - Math.random() * 160; s.bek = s.k * 0.16 + (s.r + s.s) * 0.025; s.acikY = 0; s.b = 1; });
    api.kolaylik = enIyi.o;
  }
  const tepX = (i) => T.W / 2 + (i - (YER - 1) / 2) * tb(), tb = () => Math.min(50, (T.W - 28) / YER);

  function sec(s) {
    s.yer = "tepsi"; Ses.tik(); titre(10);
    let j = tepsi.map((a) => a.c).lastIndexOf(s.c); tepsi.splice(j < 0 ? tepsi.length : j + 1, 0, s); gecmis.push(s);
    const u = tepsi.filter((a) => a.c === s.c);
    if (u.length === 3) {
      kilit = 0.24; u.forEach((a) => (a.gider = true));
      setTimeout(() => {
        tepsi = tepsi.filter((a) => !u.includes(a)); gecmis = gecmis.filter((a) => !u.includes(a)); eslesen++;
        u.forEach((a) => { a.yer = "bitti"; Parca.sac(a.x, a.y, 7); }); Ses.guzel(eslesen % 7); titre(25);
        api.ilerle(eslesen, TOPLAM / 3);
        if (eslesen === TOPLAM / 3) { bitti = true; Parca.sac(T.W / 2, ORTAY, 80, undefined, 380); setTimeout(api.kazan, 1100); }
      }, 230);
    } else if (tepsi.length >= YER) {
      kilit = 0.9; Ses.ah(); titre(90); Parca.yaz(T.W / 2, TEPSI - 66, "Yer kalmadı!", "#ffb3a8");
      setTimeout(() => { if (api.canGit()) { tepsi.forEach((a) => (a.yer = "masa")); tepsi = []; gecmis = []; } }, 700);
    }
    api.araclar(hak, gecmis.length);
  }
  dagit(); api.araclar(hak, 0);
  return {
    muzik: "harita", boyut: duzen,
    durum: () => ({ taslar, tepsi, eslesen, acikMi, kilit }),
    bas(x, y) {
      if (kilit > 0 || bitti || t < 1.1) return;
      const s = taslar.filter((a) => a.yer === "masa" && Math.abs(a.x - x) < B / 2 && Math.abs(a.y - y) < B / 2).sort((a, b) => b.k - a.k)[0];
      if (!s) return;
      if (acikMi(s)) sec(s); else { s.salla = 0.3; titre(12); }
    },
    geriAl() {
      const s = gecmis.pop(); if (!s || !hak.geri || kilit > 0) { if (s) gecmis.push(s); return; }
      hak.geri--; tepsi = tepsi.filter((a) => a !== s); s.yer = "masa"; Ses.ucus(); api.araclar(hak, gecmis.length);
    },
    karistir() {
      if (!hak.karis || kilit > 0 || bitti) return; hak.karis--; Ses.ucus();
      const m = taslar.filter((s) => s.yer === "masa"), r = kar(m.map((s) => s.c)); m.forEach((s, i) => { s.c = r[i]; s.salla = 0.4; }); api.araclar(hak, gecmis.length);
    },
    guncel(dt) {
      t += dt; kilit = Math.max(0, kilit - dt);
      for (const s of taslar) {
        if (s.yer === "bitti" || t < s.bek) continue;
        const i = tepsi.indexOf(s), hx = i < 0 ? s.ex : tepX(i), hy = i < 0 ? s.ey : TEPSI, k = Math.min(1, dt * (t < 1.4 ? 9 : 15));
        s.x += (hx - s.x) * k; s.y += (hy - s.y) * k; s.b += ((i < 0 ? 1 : (tb() - 3) / B) - s.b) * k; s.salla = Math.max(0, (s.salla || 0) - dt);
        s.koyu = (s.koyu || 0) + ((acikMi(s) || i >= 0 ? 0 : 1) - (s.koyu || 0)) * Math.min(1, dt * 10);
      }
    },
    ciz(x) {
      T.zemin(G["bg-defter"]);
      // tepsi: keçe şerit
      const w = tb() * YER + 16, h = tb() + 18, a = (T.W - w) / 2, b = TEPSI - h / 2;
      x.save(); x.shadowColor = "rgba(40,22,8,.55)"; x.shadowBlur = 16 * T.k; x.shadowOffsetY = 7 * T.k; x.fillStyle = "#2f5b45"; yuvarlakKutu(x, a, b, w, h, 20); x.fill(); x.restore();
      x.save(); x.setLineDash([6, 5]); x.strokeStyle = "rgba(240,235,215,.6)"; x.lineWidth = 1.6; yuvarlakKutu(x, a + 4, b + 4, w - 8, h - 8, 16); x.stroke(); x.restore();
      const az = tepsi.length >= YER - 2;
      for (let i = 0; i < YER; i++) { x.fillStyle = az && i >= tepsi.length ? `rgba(255,120,100,${0.22 + 0.14 * Math.sin(t * 7)})` : "rgba(12,34,24,.38)"; yuvarlakKutu(x, tepX(i) - tb() / 2 + 2, TEPSI - tb() / 2 + 2, tb() - 4, tb() - 4, 11); x.fill(); }
      const cizTas = (s) => {
        const m = (B + 20) * s.b * (s.gider ? 1 + 0.12 * Math.sin(t * 24) : 1), dx = s.salla ? Math.sin(t * 60) * 4 : 0;
        x.drawImage(kareler[s.c][0], s.x - m / 2 + dx, s.y - m / 2, m, m);
        if (s.koyu > 0.02) { x.globalAlpha = s.koyu; x.drawImage(kareler[s.c][1], s.x - m / 2 + dx, s.y - m / 2, m, m); x.globalAlpha = 1; }
      };
      for (const s of taslar) if (s.yer === "masa") cizTas(s);
      for (const s of tepsi) cizTas(s);
    },
  };
}
