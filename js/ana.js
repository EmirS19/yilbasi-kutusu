// Akış: kapak → harita → oyun → hediye. Can bitince şifre kartı.
const Sahne = {
  ac(id) { document.querySelectorAll(".ekran").forEach((e) => e.classList.toggle("acik", e.id === id)); this.simdi = id; },
};
const kacis = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KALP = '<svg viewBox="0 0 24 22"><path d="M12 21C5 15.500 1 11.700 1 7.200 1 3.700 3.700 1 7 1c2 0 3.900 1 5 2.700C13.100 2 15 1 17 1c3.300 0 6 2.700 6 6.200 0 4.500-4 8.300-11 13.800z"/></svg>';

// ---- canlar
function canlariCiz(kayip) {
  document.querySelectorAll("[data-canlar]").forEach((e) => {
    e.innerHTML = Array.from({ length: Kayit.EN_COK }, (_, i) => `<span class="can ${i < Kayit.veri.can ? "" : "bos"} ${kayip && i === Kayit.veri.can ? "gitti" : ""}">${KALP}</span>`).join("");
    e.setAttribute("aria-label", Kayit.veri.can + " can");
  });
}

// ---- kart
function kart(html, sinif = "") { const k = $("#kart"); k.className = "kart " + sinif; k.innerHTML = html; $("#ortu").classList.add("acik"); }
function kartKapat() { $("#ortu").classList.remove("acik"); if (document.activeElement) document.activeElement.blur(); }

// Şifre soran kart. hazirla(anahtar) kart kapanmadan biter (video çözme gibi), sonucu tamam'a gider.
function sifreKarti(M, resim, { vazgec, hazirla = (a) => a, tamam }) {
  kart(`<img class="kart-resim" src="g/${resim}.webp" alt=""><h2>${M.baslik}</h2><p>${M.yazi}</p>
    <form autocomplete="off"><input id="sifre" type="text" inputmode="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Şifre" placeholder="Şifre">
    <button class="dugme" type="submit">${M.dugme}</button></form><p class="hata" role="alert"></p><button class="duz" type="button">Haritaya dön</button>`, "bitti");
  const f = $("#kart form"), g = $("#sifre"), b = $(".dugme", f), h = $("#kart .hata");
  $("#kart .duz").onclick = () => { kartKapat(); vazgec && vazgec(); };
  f.onsubmit = async (e) => {
    e.preventDefault(); if (b.disabled) return;
    b.disabled = true; b.textContent = METIN.bekle; h.textContent = "";
    let sonuc = null, hata = METIN.yanlis;
    try { const a = await Kasa.anahtar(g.value); if (a) { hata = METIN.acilmadi; sonuc = await hazirla(a); } } catch (x) { hata = METIN.acilmadi; }
    if (!f.isConnected || !$("#ortu").classList.contains("acik")) return; // beklerken kart kapatıldı
    b.disabled = false; b.textContent = M.dugme;
    if (sonuc) { kartKapat(); return tamam(sonuc); }
    h.textContent = hata; if (hata === METIN.yanlis) g.value = ""; Ses.ah(); const k = $("#kart"); k.classList.remove("salla"); void k.offsetWidth; k.classList.add("salla");
  };
}
function canIste(sonra) {
  sifreKarti(METIN.canBitti, "ayi2", { vazgec: haritayaDon, tamam: () => { Kayit.veri.can = Kayit.EN_COK; Kayit.yaz(); canlariCiz(); Ses.zafer(); kalpYagdir(); setTimeout(sonra, 900); } });
}

// ---- özel oyun: üç bölüm bitince haritada açılır, şifreyle çözülen video oynar
function ozelIste() {
  Kasa.indir().catch(() => {}); // şifre yazılırken insin
  sifreKarti(METIN.ozel, "ayi1", { hazirla: (a) => Kasa.video(a), tamam: ozelOynat });
}
function ozelOynat(adres) {
  const e = $("#ozel");
  e.innerHTML = `<video playsinline muted src="${adres}"></video><button class="yuvarlak" aria-label="Haritaya dön"><svg viewBox="0 0 24 24"><path class="cizgi" d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  const v = $("video", e); v.muted = true; // telefon ancak sessiz videoyu kendiliğinden başlatır; müzik oyundan gelir
  e.classList.add("acik"); Ses.muzik("agac");
  v.onclick = () => v.paused && v.play(); v.play().catch(() => (v.controls = true));
  $("button", e).onclick = () => { Ses.tik(); e.classList.remove("acik"); e.innerHTML = ""; URL.revokeObjectURL(adres); Ses.muzik("harita"); };
}
function kalpYagdir(n = 16, yer = $("#sahne")) {
  for (let i = 0; i < n; i++) {
    const e = document.createElement("img"); e.src = "g/kalp.webp"; e.alt = ""; e.className = "ucan";
    e.style.cssText = `left:${rast(4, 88)}%;width:${rast(22, 50)}px;animation-delay:${rast(0, 0.9)}s;--d:${rast(-40, 40)}px`; yer.prepend(e); setTimeout(() => e.remove(), 3600);
  }
}

// ---- harita. Dünya resimleri alttan üste dizilir; yerler resmin yüzdesi (x, y).
const YERLER = [[[47, 80], [69, 58], [38, 42]], [[43, 81], [72, 62], [29, 47]], [[36, 81], [76, 66], [27, 50]]];
function haritaCiz() {
  const v = Kayit.veri;
  $("#harita-kay").innerHTML = [2, 1, 0].map((d) => `<section class="dunya d${d}"><img src="g/harita-${d}.webp" alt="">
    <h2 class="tabela">${METIN.dunyalar[d]}</h2>${YERLER[d].map(([x, y], i) => {
      const n = d * 3 + i, durum = n < v.biten ? "acildi" : n === v.biten && n < 3 ? "sirada" : "kilitli", b = METIN.bolumler[n];
      const ic = durum === "acildi" ? `<img src="g/h-${b.hediye}.webp" alt="">` : durum === "sirada" ? `<img src="g/kutu.webp" alt="">` : `<svg viewBox="0 0 24 24"><path d="M7 10V7.500a5 5 0 0110 0V10h.500A1.500 1.500 0 0119 11.500v8a1.500 1.500 0 01-1.500 1.500h-11A1.500 1.500 0 015 19.500v-8A1.500 1.500 0 016.500 10zm2.500 0h5V7.500a2.500 2.500 0 00-5 0z"/></svg>`;
      return `<button class="durak ${durum}" style="left:${x}%;top:${y}%" data-n="${n}" aria-label="${n + 1}. bölüm${b ? ", " + b.ad : ""}${durum === "kilitli" ? ", kilitli" : ""}"><span class="ic">${ic}</span><b>${n + 1}</b></button>`;
    }).join("")}${d === 0 && v.biten >= 3 ? `<button class="durak sirada" id="ozel-durak" style="left:62%;top:26%" aria-label="Özel oyun"><span class="ic"><img src="g/kalp.webp" alt=""></span></button>` : ""}</section>`).join("");
  canlariCiz();
}
function haritayaDon(ilk) {
  Oyun.dur(); haritaCiz(); Sahne.ac("harita"); Ses.muzik("harita");
  const k = $("#harita-kay"); requestAnimationFrame(() => { const s = $(".durak.sirada") || $('.durak[data-n="2"]'), d = s.closest(".dunya"); k.scrollTo({ top: d.offsetTop + s.offsetTop - k.clientHeight * 0.55, behavior: ilk ? "auto" : "smooth" }); });
}
$("#harita-kay").addEventListener("click", (e) => {
  const d = e.target.closest(".durak"); if (!d) return;
  if (d.id === "ozel-durak") { Ses.tik(); return ozelIste(); }
  const n = +d.dataset.n;
  if (n >= 3 || n > Kayit.veri.biten) { Ses.kon(); titre(12); d.classList.remove("hayir"); void d.offsetWidth; return d.classList.add("hayir"); }
  Ses.tik();
  tanit(n);
});
function tanit(n) {
  const b = METIN.bolumler[n], bitti = n < Kayit.veri.biten, ornek = ["kat", "c1", "ayi0"][n];
  kart(`<span class="rozet">${n + 1}. kutu</span><img class="kart-resim" src="g/${bitti ? "h-" + b.hediye : ornek}.webp" alt=""><h2>${b.ad}</h2><p>${b.nasil}</p>
    <button class="dugme" id="oyna">${bitti ? "Tekrar oyna" : "Başla"}</button><button class="duz" type="button">Kapat</button>`);
  $("#kart .duz").onclick = kartKapat;
  $("#oyna").onclick = () => { kartKapat(); Ses.tik(); Kayit.veri.can > 0 ? Oyun.basla(n) : canIste(() => Oyun.basla(n)); };
}

// ---- oyun döngüsü
const Oyun = {
  o: null, n: 0,
  basla(n) {
    this.dur(); this.n = n; Sahne.ac("oyun"); Parca.temizle(); canlariCiz(); $("#araclar").hidden = n !== 1; let kapali = false;
    const api = {
      ilerle: (a, b, m) => { $("#ilerleme").style.transform = `scaleX(${sinir(a / b, 0, 1)})`; $("#ilerleme-yazi").textContent = m || `${a} / ${b}`; },
      canGit: () => { // can düşer; oyun sürüyorsa true
        if (kapali) return false;
        Kayit.veri.can = Math.max(0, Kayit.veri.can - 1); Kayit.yaz(); canlariCiz(true);
        if (Kayit.veri.can > 0) return true;
        kapali = true; setTimeout(() => { if (this.o !== o) return; this.dur(); canIste(() => this.basla(n)); }, 900); return false;
      },
      kazan: () => { if (kapali || this.o !== o) return; kapali = true; this.dur(); hediyeAc(n); },
      araclar: (h, g) => { const a = $("#geri-al"), k = $("#karistir"); $("b", a).textContent = h.geri; $("b", k).textContent = h.karis; a.disabled = !h.geri || !g; k.disabled = !h.karis; },
    };
    api.ilerle(0, [8, 18, 100][n], n === 2 ? "%22" : "");
    const o = [agacOyunu, yiginOyunu, isitOyunu][n](api); this.o = o; this.boyut = () => o.boyut && o.boyut(); Ses.muzik(o.muzik); this.son = 0;
    const kare = (z) => {
      if (this.o !== o) return;
      const dt = Math.min(0.034, this.son ? (z - this.son) / 1000 : 0.016); this.son = z;
      o.guncel(dt); Parca.guncel(dt);
      const x = Tuval.x; x.setTransform(Tuval.k, 0, 0, Tuval.k, 0, 0); o.ciz(x); Parca.ciz(x); requestAnimationFrame(kare);
    };
    requestAnimationFrame(kare);
  },
  dur() { this.o = null; },
};
const tuval = $("#tuval");
tuval.addEventListener("pointerdown", (e) => { e.preventDefault(); try { tuval.setPointerCapture(e.pointerId); } catch (h) {} Oyun.o && Oyun.o.bas && Oyun.o.bas(...Tuval.yer(e)); });
tuval.addEventListener("pointermove", (e) => Oyun.o && Oyun.o.kay && Oyun.o.kay(...Tuval.yer(e)));
["pointerup", "pointercancel"].forEach((a) => tuval.addEventListener(a, () => Oyun.o && Oyun.o.cek && Oyun.o.cek()));
$("#geri").onclick = () => { Ses.tik(); haritayaDon(); };
$("#geri-al").onclick = () => Oyun.o && Oyun.o.geriAl && Oyun.o.geriAl();
$("#karistir").onclick = () => Oyun.o && Oyun.o.karistir && Oyun.o.karistir();

// ---- hediye açılışı
function hediyeAc(n) {
  const b = METIN.bolumler[n], ilk = n >= Kayit.veri.biten, e = $("#odul"); let vurus = 0;
  Kayit.veri.biten = Math.max(Kayit.veri.biten, n + 1); Kayit.yaz(); canlariCiz(); Ses.muzik(null); Ses.zafer();
  e.innerHTML = `<div class="isin"></div><div class="odul-ic"><p class="ipucu">${METIN.kutuyaDokun}</p><button class="kutu-dugme" aria-label="${METIN.kutuyaDokun}"><img src="g/kutu.webp" alt="Hediye kutusu"></button>
    <div class="hediye"><img src="g/h-${b.hediye}.webp" alt="${b.hediyeAd}"><h2>${b.hediyeAd}</h2><button class="dugme">Haritaya dön</button></div></div>`;
  e.classList.remove("acildi"); e.classList.add("acik");
  const k = $(".kutu-dugme", e);
  k.onclick = () => {
    vurus++; Ses.kon(); titre(20 + vurus * 15); k.classList.remove("v1", "v2"); void k.offsetWidth; k.classList.add(vurus % 2 ? "v1" : "v2"); k.style.setProperty("--b", 1 + vurus * 0.09);
    if (vurus < 3) return;
    k.onclick = null; setTimeout(() => { e.classList.add("acildi"); Ses.altin(); Ses.zafer(); kalpYagdir(22, e); titre([30, 40, 80]); }, 260);
  };
  $(".hediye .dugme", e).onclick = () => {
    e.classList.remove("acik", "acildi"); e.innerHTML = ""; haritayaDon(); // boşaltılmazsa görünmez hâlde oyunun üstünde kalıp tıklamaları yutuyordu
    if (ilk && Kayit.veri.biten === 3) setTimeout(() => { if (Sahne.simdi !== "harita" || $("#ortu").classList.contains("acik")) return; ozelIste(); kalpYagdir(26, $("#yagmur")); }, 900);
  };
}

// ---- ses, sekme gizlenmesi, açılış
function sesCiz() { document.querySelectorAll("[data-ses]").forEach((b) => (b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${Kayit.veri.ses ? '<path class="cizgi" d="M15 9a4 4 0 010 6M17.500 6.500a8 8 0 010 11"/>' : '<path class="cizgi" d="M15.500 9.500l5 5M20.500 9.500l-5 5"/>'}</svg>`)); }
document.querySelectorAll("[data-ses]").forEach((b) => (b.onclick = () => { Kayit.veri.ses = !Kayit.veri.ses; Kayit.yaz(); Ses.ayar(Kayit.veri.ses); sesCiz(); }));
document.addEventListener("visibilitychange", () => (document.hidden ? Ses.durdur() : Ses.surdur()));
// Klavye açılınca kartı görünen alana sığdır
if (window.visualViewport) visualViewport.addEventListener("resize", () => {
  const k = Math.max(0, innerHeight - visualViewport.height); $("#sahne").style.setProperty("--klavye", k + "px"); $("#ortu").classList.toggle("klavye", k > 120);
});
document.addEventListener("contextmenu", (e) => e.preventDefault());

Kayit.oku(); Ses.ayar(Kayit.veri.ses); sesCiz(); Tuval.kur();
$("#kapak-baslik").textContent = METIN.oyunAdi;
gorselleriYukle((o) => ($("#basla").textContent = `Hazırlanıyor %${Math.round(o * 100)}`)).then(() => {
  const b = $("#basla"); b.disabled = false; b.textContent = Kayit.veri.biten ? "Devam et" : "Başla";
  b.onclick = () => { Ses.baslat(); Ses.tik(); haritayaDon(true); };
}).catch(() => { const b = $("#basla"); b.disabled = false; b.textContent = "Tekrar dene"; b.onclick = () => location.reload(); });
