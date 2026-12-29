// Ortak araçlar: kayıt, görseller, tuval, parçacıklar. Mantıksal yükseklik hep 844; genişlik ekrana göre değişir.
const $ = (s, k = document) => k.querySelector(s);
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
const rast = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

const Kayit = {
  EN_COK: 2, // can sayısı; bölümler arasında taşınır, yalnız şifreyle dolar
  veri: { can: 2, biten: 0, ses: true },
  oku() { try { Object.assign(this.veri, JSON.parse(localStorage.getItem("yilbasi-kutusu") || "{}")); } catch (e) {} this.veri.can = Math.min(this.veri.can, this.EN_COK); },
  yaz() { try { localStorage.setItem("yilbasi-kutusu", JSON.stringify(this.veri)); } catch (e) {} },
};

const G = {}; // görseller
const ADLAR = ["bg-agac", "bg-defter", "bg-tipi", "kat", "saksi", "yildiz", "ayi0", "ayi1", "ayi2", "kalp", "altin", "buz", "kartopu",
  "kutu", "h-agac", "h-defter", "h-isitici", "harita-0", "harita-1", "harita-2", ...Array.from({ length: 12 }, (_, i) => "c" + i)];
function gorselleriYukle(ilerle) {
  let n = 0;
  return Promise.all(ADLAR.map((a) => new Promise((tamam, hata) => {
    const i = new Image();
    i.onload = () => { G[a] = i; ilerle(++n / ADLAR.length); tamam(); };
    i.onerror = () => hata(new Error(a));
    i.src = `g/${a}.webp`;
  })));
}

// Görselin yumuşak gölgesi bir kez pişirilir; her karede bulanıklık hesaplanmaz.
const golgeler = new Map();
function golge(img) {
  if (golgeler.has(img)) return golgeler.get(img);
  const w = 160, h = Math.round(160 * img.height / img.width), p = 30;
  const c = document.createElement("canvas"); c.width = w + p * 2; c.height = h + p * 2;
  const x = c.getContext("2d");
  x.shadowColor = "rgba(8,14,34,1)"; x.shadowBlur = 16; x.shadowOffsetX = 2000;
  x.drawImage(img, p - 2000, p, w, h);
  const s = { c, ox: p / w, oy: p / h }; golgeler.set(img, s); return s;
}
// Merkezden çiz. o: {aci, sx, sy, saydam, golge:[dx,dy,güç]}
function ciz(x, img, cx, cy, w, o = {}) {
  const h = w * img.height / img.width;
  x.save(); x.translate(cx, cy);
  if (o.golge) {
    const g = golge(img), a = x.globalAlpha;
    x.save(); x.translate(o.golge[0], o.golge[1]); if (o.aci) x.rotate(o.aci); x.scale(o.sx || 1, o.sy || 1);
    x.globalAlpha = a * o.golge[2] * (o.saydam ?? 1);
    x.drawImage(g.c, -w / 2 - w * g.ox, -h / 2 - h * g.oy, w * (1 + 2 * g.ox), h * (1 + 2 * g.oy)); x.restore();
  }
  if (o.aci) x.rotate(o.aci);
  x.scale(o.sx || 1, o.sy || 1); x.globalAlpha *= o.saydam ?? 1;
  x.drawImage(img, -w / 2, -h / 2, w, h); x.restore();
  return h;
}
function yuvarlakKutu(x, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }

const Tuval = {
  H: 844, W: 390, o: 1,
  kur() {
    this.el = $("#tuval"); this.x = this.el.getContext("2d");
    const b = () => {
      const r = $("#sahne").getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
      this.el.width = r.width * d; this.el.height = r.height * d;
      this.o = r.height / this.H; this.W = r.width / this.o; this.k = this.el.height / this.H; this.sol = r.left; this.ust = r.top;
    };
    b(); addEventListener("resize", () => { b(); Oyun.boyut && Oyun.boyut(); });
  },
  yer(e) { return [(e.clientX - this.sol) / this.o, (e.clientY - this.ust) / this.o]; },
  zemin(img, kay = 0) { // yüksekliğe oturt, yanlardan kırp; yukarı kayınca üstü aynayla devam eder
    const w = this.H * img.width / img.height, x = this.x, a = (this.W - w) / 2;
    x.drawImage(img, a, kay, w, this.H);
    if (kay > 0) { x.save(); x.translate(0, kay); x.scale(1, -1); x.drawImage(img, a, 0, w, this.H); x.restore(); }
  },
};

const Parca = {
  l: [], yazilar: [],
  temizle() { this.l = []; this.yazilar = []; },
  sac(x, y, n, renk = ["#ffd76a", "#fff4cf", "#ff8f8f"], hiz = 190) {
    for (let i = 0; i < n; i++) { const a = rast(0, TAU), h = rast(0.3, 1) * hiz; this.l.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 60, o: rast(0.5, 1), t: 0, r: rast(2, 5), c: renk[i % renk.length] }); }
  },
  yaz(x, y, m, renk = "#fff3d6") { this.yazilar.push({ x, y, m, t: 0, renk }); },
  guncel(dt) {
    for (const p of this.l) { p.t += dt; p.vy += 320 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.l = this.l.filter((p) => p.t < p.o);
    for (const y of this.yazilar) y.t += dt; this.yazilar = this.yazilar.filter((y) => y.t < 1.1);
  },
  ciz(x) {
    for (const p of this.l) { x.globalAlpha = 1 - p.t / p.o; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fill(); }
    x.globalAlpha = 1; x.textAlign = "center"; x.lineJoin = "round";
    for (const y of this.yazilar) {
      const b = Math.min(1, y.t * 7), s = b * (1 + 0.18 * Math.max(0, 1 - y.t * 5));
      x.save(); x.translate(y.x, y.y - y.t * 34); x.scale(s, s); x.globalAlpha = sinir((1.1 - y.t) * 3, 0, 1);
      x.font = '800 30px "Baloo 2", sans-serif'; x.lineWidth = 7; x.strokeStyle = "rgba(20,28,60,.85)"; x.strokeText(y.m, 0, 0); x.fillStyle = y.renk; x.fillText(y.m, 0, 0); x.restore();
    }
  },
};

const Kar = {
  l: Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), z: rast(0.35, 1), f: rast(0, TAU) })),
  ciz(x, W, H, t, ruzgar = 0, hiz = 1) {
    x.fillStyle = "#fff";
    for (const k of this.l) {
      const y = ((k.y + t * 0.05 * k.z * hiz) % 1) * (H + 20) - 10, a = (((k.x + t * ruzgar * k.z * 0.05 + Math.sin(t * 0.7 + k.f) * 0.015) % 1) + 1) % 1;
      x.globalAlpha = 0.28 + k.z * 0.5; x.beginPath(); x.arc(a * W, y, 1 + k.z * 2.1, 0, TAU); x.fill();
    }
    x.globalAlpha = 1;
  },
};
const titre = (n) => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };
