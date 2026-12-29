// 1. bölüm: sallanan keçe katını tam ortaya bırak. 7 kat + yıldız.
function agacOyunu(api) {
  const KAT = 7, T = Tuval, zeminY = 706;
  const kw = (i) => 204 - i * 19;                     // kat genişliği
  const kh = (i) => kw(i) * G.kat.height / G.kat.width;
  const saksiW = 104, saksiH = saksiW * G.saksi.height / G.saksi.width;
  let konan = [], dusen = [], asili = null, kam = 0, kamH = 0, t = 0, seri = 0, bitti = 0, sars = 0;
  const cx = () => T.W / 2;
  let tepeY = zeminY - saksiH * 0.8, tepeX = 0;     // tepeX merkezden sapma
  const adim = (i) => kh(i) * 0.4;                    // üst kat, alttakinin tepesine biner

  function yeni() {
    const i = konan.length;
    asili = { i, f: rast(0, TAU), dusuyor: false, y: 0, vy: 0, dog: 0,
      gen: Math.min(118, T.W / 2 - 62), hiz: 1.62 + i * 0.21, w: i < KAT ? kw(i) : 78, img: i < KAT ? G.kat : G.yildiz };
    asili.x = 0;
  }
  const askiY = () => 214 - kam;                      // dünya koordinatında asılma yüksekliği
  function birak() {
    if (!asili || asili.dusuyor || asili.dog < 0.25 || bitti) return;
    asili.dusuyor = true; asili.y = askiY(); asili.vy = 60; Ses.birak();
  }
  function kon() {
    const a = asili, d = a.x - tepeX, yildiz = a.i === KAT;
    const pay = yildiz ? 25 : Math.max(23, a.w * 0.19);
    if (Math.abs(d) > pay) {
      dusen.push({ img: a.img, w: a.w, x: a.x, y: a.y, vx: Math.sign(d) * 110, vy: -150, aci: 0, va: Math.sign(d) * 3.2 });
      seri = 0; sars = 0.35; asili = null; Ses.ah(); titre(90);
      Parca.yaz(cx() + a.x * 0.6, a.y + kam - 40, "Kaydı!", "#ffb3a8");
      if (api.canGit()) setTimeout(() => !bitti && yeni(), 650);
      return;
    }
    const tam = Math.abs(d) < 8;
    if (tam) { a.x = tepeX; seri++; } else seri = 0;
    const h = yildiz ? a.w * a.img.height / a.img.width : kh(a.i);
    konan.push({ img: a.img, w: a.w, h, x: a.x, y: tepeY, z: 0.3 });
    Ses.kon(); titre(18);
    Parca.sac(cx() + a.x, tepeY + kam, tam ? 20 : 8, tam ? undefined : ["#fff", "#dfe9ff"]);
    if (tam) { Ses.guzel(seri); Parca.yaz(cx() + a.x, a.y + kam - 46, seri > 1 ? `Tam orta x${seri}` : "Tam orta!", "#ffe08a"); }
    tepeX = a.x; tepeY -= yildiz ? 0 : (a.i === KAT - 1 ? kh(a.i) * 0.82 : adim(a.i));
    kamH = Math.max(0, 420 - tepeY);
    api.ilerle(konan.length, KAT + 1);
    if (yildiz) { bitti = 0.001; kamH = 0; asili = null; Parca.sac(cx() + a.x, tepeY + kam - 20, 60, undefined, 330); setTimeout(api.kazan, 2300); } else yeni();
  }
  yeni();
  return {
    muzik: "agac", bas: birak,
    durum: () => ({ asili, tepeX, konan: konan.length, KAT }),
    guncel(dt) {
      t += dt; kam += (kamH - kam) * Math.min(1, dt * 4); sars = Math.max(0, sars - dt); if (bitti) bitti += dt;
      for (const k of konan) k.z = Math.max(0, k.z - dt);
      for (const d of dusen) { d.vy += 1300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.aci += d.va * dt; }
      dusen = dusen.filter((d) => d.y < T.H + 200);
      if (!asili) return;
      asili.dog += dt;
      if (!asili.dusuyor) { asili.f += asili.hiz * dt; asili.x = Math.sin(asili.f) * asili.gen; }
      else { asili.vy += 1900 * dt; asili.y += asili.vy * dt; if (asili.y >= tepeY) { asili.y = tepeY; kon(); } }
    },
    ciz(x) {
      const s = sars ? Math.sin(t * 70) * sars * 14 : 0;
      x.save(); x.translate(s, 0); T.zemin(G["bg-agac"], kam * 0.45); Kar.ciz(x, T.W, T.H, t);
      x.translate(cx(), kam);
      // yerdeki gölge
      const g = x.createRadialGradient(0, 0, 4, 0, 0, 120); g.addColorStop(0, "rgba(40,48,84,.5)"); g.addColorStop(1, "rgba(40,48,84,0)");
      x.save(); x.translate(8, zeminY - 4); x.scale(1, 0.2); x.fillStyle = g; x.fillRect(-120, -120, 240, 240); x.restore();
      ciz(x, G.saksi, 0, zeminY - saksiH / 2, saksiW);
      const egim = Math.sin(t * 1.3) * 0.0016;
      for (const k of konan) {
        const y = k.z / 0.3, e = 1 - Math.sin(y * Math.PI) * 0.16 * y;
        x.save(); x.translate(k.x + (zeminY - k.y) * egim * 4, k.y); x.scale(2 - e, e);
        ciz(x, k.img, 0, -k.h / 2, k.w, { golge: [3, 9, 0.55] }); x.restore();
      }
      if (bitti) { // yıldız parlasın
        const k = konan[konan.length - 1], r = 150 + Math.sin(t * 5) * 14, yy = k.y - k.h / 2;
        const p = x.createRadialGradient(k.x, yy, 6, k.x, yy, r); p.addColorStop(0, "rgba(255,206,110,.42)"); p.addColorStop(1, "rgba(255,222,130,0)");
        x.globalCompositeOperation = "lighter"; x.fillStyle = p; x.fillRect(k.x - r, yy - r, r * 2, r * 2); x.globalCompositeOperation = "source-over";
      }
      if (asili) {
        const a = asili, h = a.w * a.img.height / a.img.width, y = a.dusuyor ? a.y : askiY(), b = Math.min(1, a.dog * 5), ac = a.dusuyor ? 0 : Math.cos(a.f) * 0.09;
        if (!a.dusuyor) { // ip ve hedef izi
          x.strokeStyle = "#e9dcc0"; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(a.x * 0.25, -kam - 20); x.quadraticCurveTo(a.x * 0.7, y - h - 60, a.x, y - h + 6); x.stroke();
          x.globalAlpha = 0.2 * b; x.fillStyle = "#0b1430"; x.beginPath(); x.ellipse(a.x, tepeY - 4, a.w * 0.36, 8, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
        }
        x.save(); x.translate(a.x, y); x.rotate(ac); x.scale(b, b); ciz(x, a.img, 0, -h / 2, a.w, { golge: [5, 14, 0.4] }); x.restore();
      }
      for (const d of dusen) ciz(x, d.img, d.x, d.y - 20, d.w, { aci: d.aci });
      x.restore();
    },
  };
}
