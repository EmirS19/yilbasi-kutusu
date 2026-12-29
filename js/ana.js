// Akış: kapak → harita → oyun → hediye. Can bitince şifre kartı.
const Sahne = {
  ac(id) { document.querySelectorAll(".ekran").forEach((e) => e.classList.toggle("acik", e.id === id)); this.simdi = id; },
};
const kacis = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const isim = (() => { try { return decodeURIComponent(location.hash.slice(1)).trim().slice(0, 20); } catch (e) { return ""; } })();
const KALP = '<svg viewBox="0 0 24 22"><path d="M12 21C5 15.500 1 11.700 1 7.200 1 3.700 3.700 1 7 1c2 0 3.900 1 5 2.700C13.100 2 15 1 17 1c3.300 0 6 2.700 6 6.200 0 4.500-4 8.300-11 13.800z"/></svg>';

// ---- canlar
function canlariCiz(kayip) {
  document.querySelectorAll("[data-canlar]").forEach((e) => {
    e.innerHTML = [0, 1, 2].map((i) => `<span class="can ${i < Kayit.veri.can ? "" : "bos"} ${kayip && i === Kayit.veri.can ? "gitti" : ""}">${KALP}</span>`).join("");
    e.setAttribute("aria-label", Kayit.veri.can + " can");
  });
}
let bildirimZ;
function bildir(m) { const e = $("#bildirim"); e.textContent = m; e.classList.add("acik"); clearTimeout(bildirimZ); bildirimZ = setTimeout(() => e.classList.remove("acik"), 2600); }

// ---- kart
function kart(html, sinif = "") { const k = $("#kart"); k.className = "kart " + sinif; k.innerHTML = html; $("#ortu").classList.add("acik"); }
function kartKapat() { $("#ortu").classList.remove("acik"); if (document.activeElement) document.activeElement.blur(); }

// Şifre düz yazı olarak durmasın diye özeti tutulur; büyük/küçük ve ı/i farkı önemsiz.
const ozet = (s) => { let h = 2166136261; for (const c of "kutu:" + s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
const SIFRE = 1107217552;
const sade = (s) => s.trim().replace(/[İIı]/g, "i").toLowerCase();

function canIste(sonra) {
  const M = METIN.canBitti; let yanlis = 0;
  kart(`<img class="kart-resim" src="g/ayi2.webp" alt="Üşümüş ayıcık"><h2>${M.baslik}</h2><p>${M.yazi}</p>
    <form autocomplete="off"><input id="sifre" type="text" inputmode="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Şifre" placeholder="Şifre">
    <button class="dugme" type="submit">${M.dugme}</button></form><p class="hata" role="alert"></p><button class="duz" type="button">Haritaya dön</button>`, "bitti");
  $("#kart .duz").onclick = () => { kartKapat(); haritayaDon(); };
  $("#kart form").onsubmit = (e) => {
    e.preventDefault();
    if (ozet(sade($("#sifre").value)) === SIFRE) {
      Kayit.veri.can = 3; Kayit.yaz(); canlariCiz(); Ses.zafer(); kartKapat(); bildir(M.dogru); kalpYagdir(); setTimeout(sonra, 900);
    } else { $("#kart .hata").textContent = M.yanlis[yanlis++ % M.yanlis.length]; $("#sifre").value = ""; Ses.ah(); const k = $("#kart"); k.classList.remove("salla"); void k.offsetWidth; k.classList.add("salla"); }
  };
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
    <h2 class="tabela">${METIN.dunyalar[d].ad}</h2>${YERLER[d].map(([x, y], i) => {
      const n = d * 3 + i, durum = n < v.biten ? "acildi" : n === v.biten && n < 3 ? "sirada" : "kilitli", b = METIN.bolumler[n];
      const ic = durum === "acildi" ? `<img src="g/h-${b.hediye}.webp" alt="">` : durum === "sirada" ? `<img src="g/kutu.webp" alt="">` : `<svg viewBox="0 0 24 24"><path d="M7 10V7.500a5 5 0 0110 0V10h.500A1.500 1.500 0 0119 11.500v8a1.500 1.500 0 01-1.500 1.500h-11A1.500 1.500 0 015 19.500v-8A1.500 1.500 0 016.500 10zm2.500 0h5V7.500a2.500 2.500 0 00-5 0z"/></svg>`;
      return `<button class="durak ${durum}" style="left:${x}%;top:${y}%" data-n="${n}" aria-label="${n + 1}. bölüm${b ? ", " + b.ad : ""}${durum === "kilitli" ? ", kilitli" : ""}"><span class="ic">${ic}</span><b>${n + 1}</b></button>`;
    }).join("")}</section>`).join("");
  canlariCiz();
}
function haritayaDon(ilk) {
  Oyun.dur(); haritaCiz(); Sahne.ac("harita"); Ses.muzik("harita");
  const k = $("#harita-kay"); requestAnimationFrame(() => { const s = $(".durak.sirada") || $('.durak[data-n="2"]'), d = s.closest(".dunya"); k.scrollTo({ top: d.offsetTop + s.offsetTop - k.clientHeight * 0.55, behavior: ilk ? "auto" : "smooth" }); });
}
$("#harita-kay").addEventListener("click", (e) => {
  const d = e.target.closest(".durak"); if (!d) return;
  const n = +d.dataset.n; Ses.tik();
  if (n >= 3) return bildir(METIN.dunyalar[Math.floor(n / 3)].kilit);
  if (n > Kayit.veri.biten) return bildir(METIN.siraKilit);
  tanit(n);
});
function tanit(n) {
  const b = METIN.bolumler[n], bitti = n < Kayit.veri.biten, ornek = ["kat", "c1", "ayi0"][n];
  kart(`<span class="rozet">${n + 1}. kutu</span><img class="kart-resim" src="g/${bitti ? "h-" + b.hediye : ornek}.webp" alt=""><h2>${bitti ? b.hediyeAd : b.ad}</h2><p>${bitti ? b.hediyeYazi : b.nasil}</p>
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
  Kayit.veri.biten = Math.max(Kayit.veri.biten, n + 1); Kayit.veri.can = 3; Kayit.yaz(); canlariCiz(); Ses.muzik(null); Ses.zafer();
  e.innerHTML = `<div class="isin"></div><div class="odul-ic"><p class="ipucu">${METIN.kutuyaDokun}</p><button class="kutu-dugme" aria-label="${METIN.kutuyaDokun}"><img src="g/kutu.webp" alt="Hediye kutusu"></button>
    <div class="hediye"><img src="g/h-${b.hediye}.webp" alt="${b.hediyeAd}"><h2>${b.hediyeAd}</h2><p>${b.hediyeYazi}</p><button class="dugme">Haritaya dön</button></div></div>`;
  e.classList.remove("acildi"); e.classList.add("acik");
  const k = $(".kutu-dugme", e);
  k.onclick = () => {
    vurus++; Ses.kon(); titre(20 + vurus * 15); k.classList.remove("v1", "v2"); void k.offsetWidth; k.classList.add(vurus % 2 ? "v1" : "v2"); k.style.setProperty("--b", 1 + vurus * 0.09);
    if (vurus < 3) return;
    k.onclick = null; setTimeout(() => { e.classList.add("acildi"); Ses.altin(); Ses.zafer(); kalpYagdir(22, e); titre([30, 40, 80]); }, 260);
  };
  $(".hediye .dugme", e).onclick = () => {
    e.classList.remove("acik"); haritayaDon();
    if (ilk && Kayit.veri.biten === 3) setTimeout(() => { kart(`<img class="kart-resim" src="g/ayi1.webp" alt="Kalbe sarılan ayıcık"><h2>${METIN.hepsiBitti.baslik}</h2><p>${METIN.hepsiBitti.yazi}</p><button class="dugme">Tamam</button>`); $("#kart .dugme").onclick = kartKapat; kalpYagdir(26, $("#yagmur")); }, 900);
  };
}

// ---- ses, sekme gizlenmesi, açılış
function sesCiz() { document.querySelectorAll("[data-ses]").forEach((b) => (b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${Kayit.veri.ses ? '<path class="cizgi" d="M15 9a4 4 0 010 6M17.500 6.500a8 8 0 010 11"/>' : '<path class="cizgi" d="M15.500 9.500l5 5M20.500 9.500l-5 5"/>'}</svg>`)); }
document.querySelectorAll("[data-ses]").forEach((b) => (b.onclick = () => { Kayit.veri.ses = !Kayit.veri.ses; Kayit.yaz(); Ses.ayar(Kayit.veri.ses); sesCiz(); }));
document.addEventListener("visibilitychange", () => (document.hidden ? Ses.durdur() : Ses.surdur()));
document.addEventListener("contextmenu", (e) => e.preventDefault());

Kayit.oku(); Ses.ayar(Kayit.veri.ses); sesCiz(); Tuval.kur();
$("#kapak-baslik").textContent = isim ? METIN.kapakBaslik[0].replace("{isim}", isim) : METIN.kapakBaslik[1];
$("#kapak-alt").textContent = METIN.kapakAlt;
gorselleriYukle((o) => ($("#basla").textContent = `Hazırlanıyor %${Math.round(o * 100)}`)).then(() => {
  const b = $("#basla"); b.disabled = false; b.textContent = Kayit.veri.biten ? "Devam et" : "Başla";
  b.onclick = () => { Ses.baslat(); Ses.tik(); haritayaDon(true); };
}).catch(() => { const b = $("#basla"); b.disabled = false; b.textContent = "Tekrar dene"; b.onclick = () => location.reload(); });
