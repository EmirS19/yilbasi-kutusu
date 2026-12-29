// Ses dosyası yok: müzik kutusu ve efektler bir kez hesaplanır, sonra hazır parça olarak çalınır.
// Neden böyle: her notada 3-6 ses düğümü yaratmak yerine efekt başına tek düğüm; telefona daha hafif.
const Ses = (() => {
  const HZ = 22050, NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let ac = null, ana, acik = true, simdiki = null, kaynak = null;
  const hazir = {};
  const frek = (n) => { const m = n.match(/^([A-G])(#?)(\d)$/); return 440 * Math.pow(2, (NOTA[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12 - 69) / 12); };
  // Üçü de anonim ya da telifi bitmiş ezgi. [dakikadaki vuruş, "nota:vuruş" listesi], "-" es
  const EZGI = {
    harita: [132, "E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:3 -:3"],
    agac: [88, "G4:.5 C5:.75 C5:.25 C5:1 D5:1 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1.5 G5:.5 G5:.5 E5:.5 A5:1.5 G5:.5 G5:.5 F5:.5 F5:1.5 F5:.5 F5:.5 D5:.5 G5:1.5 F5:.5 F5:.5 E5:.5 E5:1.5 G4:.5 C5:.75 C5:.25 C5:1 D5:1 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:2 -:2"],
    tipi: [138, "D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 E5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 D5:1 B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:2 D5:1 G5:1 G5:1 G5:1 F#5:2 F#5:1 G5:1 F#5:1 E5:1 D5:2 A5:1 B5:1 A5:1 G5:1 D6:1 D5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:3 -:2"],
  };
  // Diziye tek ses ekle: f1→f2 kayan, üstel sönen; ucgen=true yumuşak üçgen dalga. dongu=true ise taşan kuyruk başa sarar.
  function ekle(d, t, f1, sure, guc, f2 = f1, ucgen = false, dongu = false) {
    const n = Math.floor(sure * HZ), b = Math.floor(t * HZ), k = Math.pow(0.002, 1 / n), kay = Math.pow(f2 / f1, 1 / n);
    let faz = 0, z = guc, f = f1 / HZ;
    for (let i = 0; i < n; i++) {
      const v = ucgen ? 1 - 4 * Math.abs(((faz + 0.25) % 1) - 0.5) : Math.sin(faz * 6.283185307);
      const j = b + i; if (j >= d.length && !dongu) break;
      d[j % d.length] += v * z * Math.min(1, i / 120, (n - i) / 200); z *= k; faz += f; f *= kay;
    }
  }
  const kutu = (d, t, f, g, dn) => [[0, 1], [0.23, 0.28], [0.46, 0.08]].forEach(([e, y]) => { // yankı da burada pişer
    ekle(d, t + e, f, 1.3, g * y, f, false, dn); if (y > 0.2) { ekle(d, t + e, f * 3, 0.35, g * 0.22 * y, f * 3, false, dn); ekle(d, t + e, f * 5.4, 0.09, g * 0.12 * y, f * 5.4, false, dn); }
  });
  function parca(sure, doldur) { const b = ac.createBuffer(1, Math.ceil(sure * HZ), HZ); doldur(b.getChannelData(0)); return b; }
  function ezgi(ad) {
    const v = 60 / EZGI[ad][0], n = EZGI[ad][1].split(" ").map((x) => { const [a, b] = x.split(":"); return [a, +b * v]; });
    return parca(n.reduce((a, b) => a + b[1], 0), (d) => { let t = 0; n.forEach(([a, s], i) => { if (a !== "-") { kutu(d, t, frek(a), 0.085, true); if (s >= v && i % 2 === 0) ekle(d, t, frek(a) / 4, 1.1, 0.04, frek(a) / 4, true, true); } t += s; }); });
  }
  const dizi = (k, f0, ara, g) => (d) => k.forEach((a, i) => kutu(d, i * ara, f0 * Math.pow(2, a / 12), g));
  const EFEKT = {
    tik: [0.12, (d) => ekle(d, 0, 620, 0.09, 0.13, 420, true)],
    birak: [0.32, (d) => ekle(d, 0, 700, 0.3, 0.07, 240)],
    kon: [0.2, (d) => { ekle(d, 0, 150, 0.17, 0.34, 70); ekle(d, 0, 330, 0.08, 0.08, 330, true); }],
    guzel: [1.7, dizi([0, 4, 7], 523, 0.06, 0.12)],
    topla: [1.1, dizi([0], 660, 0, 0.14)],
    altin: [1.6, dizi([0, 5, 9, 12], 784, 0.05, 0.11)],
    ah: [0.6, (d) => { ekle(d, 0, 330, 0.22, 0.17, 220, true); ekle(d, 0.16, 220, 0.4, 0.17, 120, true); }],
    ucus: [0.24, (d) => ekle(d, 0, 300, 0.22, 0.05, 900)],
    zafer: [2.3, dizi([0, 4, 7, 12, 7, 12, 16], 523, 0.11, 0.15)],
  };
  function kaynakAc(b, hiz = 1, dongu = false) { const s = ac.createBufferSource(); s.buffer = b; s.loop = dongu; s.playbackRate.value = hiz; s.connect(ana); s.start(); return s; }
  function cal(ad, yari = 0) { if (ac && acik && ac.state === "running") kaynakAc(hazir[ad], Math.pow(2, yari / 12)); }
  function muzikCal() {
    if (kaynak) { try { kaynak.stop(); } catch (e) {} kaynak.disconnect(); kaynak = null; }
    if (ac && simdiki) kaynak = kaynakAc(hazir["m-" + simdiki] || (hazir["m-" + simdiki] = ezgi(simdiki)), 1, true);
  }
  const api = {
    baslat() {
      const K = window.AudioContext || window.webkitAudioContext;
      if (!ac && K) { ac = new K(); ana = ac.createGain(); ana.gain.value = acik ? 0.8 : 0; ana.connect(ac.destination); for (const k in EFEKT) hazir[k] = parca(...EFEKT[k]); }
      if (ac) ac.resume();
    },
    muzik(ad) { if (ad === simdiki && kaynak) return; simdiki = ad; muzikCal(); },
    durdur() { if (ac) ac.suspend(); }, surdur() { if (ac) ac.resume(); },
    ayar(v) { acik = v; if (ana) ana.gain.value = v ? 0.8 : 0; },
    guzel: (k = 0) => cal("guzel", Math.min(k, 6) * 2), topla: (k = 0) => cal("topla", Math.min(k, 9)),
  };
  for (const k in EFEKT) if (!api[k]) api[k] = () => cal(k);
  return api;
})();
