// Oyundaki bütün cümleler burada. Değiştirmek için yalnız tırnakların içini düzenle.
const METIN = {
  // Linkin sonuna #isim yazılırsa {isim} dolar (…/yilbasi-kutusu/#Ada). Yazılmazsa ikinci hâl kullanılır.
  kapakBaslik: ["{isim}, sana küçük bir şey hazırladım", "Sana küçük bir şey hazırladım"],
  kapakAlt: "Üç kutu var, her birini açmak için bir oyun kazanman lazım.",

  canBitti: {
    baslik: "Canın bitti!",
    yazi: "Yeni can bende. Ücreti bir öpücük, şifreyi ben gireceğim.",
    dugme: "Can ver",
    yanlis: ["Bu değil. Şifreyi bilen kişi öpücük bekliyor.", "Yine olmadı. Kopya çekmek yok!", "Tahminle olmaz, öpücükle olur."],
    dogru: "3 can geldi. Öpücük için teşekkürler!",
  },

  bolumler: [
    { ad: "Ağacı Kur", hediye: "agac",
      nasil: "Kat ortaya gelince ekrana dokun, bırak. En tepeye yıldızı koyunca kutu senin.",
      hediyeAd: "Küçük bir çam ağacı",
      hediyeYazi: "Ağacı sen kurdun, gerçeği de senin. Bu ekranı bana göster, paketini al." },
    { ad: "Çıkartma Yığını", hediye: "defter",
      nasil: "Aynı çıkartmadan üç tane topla. Alttaki 7 yer dolarsa bir canın gider.",
      hediyeAd: "Çıkartma defteri",
      hediyeYazi: "Topladığın çıkartmaların artık bir evi var. İlk sayfayı birlikte dolduralım." },
    { ad: "Kalbi Isıt", hediye: "isitici",
      nasil: "Parmağını kaydırıp ayıcığı götür. Kalpler ısıtır, kartopu ve buz can götürür.",
      hediyeAd: "Kalpli el ısıtıcı",
      hediyeYazi: "Elini tutamadığım zamanlarda bu ısıtsın." },
  ],

  dunyalar: [
    { ad: "Yılbaşı", kilit: "" },
    { ad: "Doğum günü", kilit: "Bu kutular 18 Ocak'ta açılacak." },
    { ad: "Sevgililer Günü", kilit: "Bu kutular 14 Şubat'ta açılacak." },
  ],
  siraKilit: "Önce bir önceki kutuyu aç.",
  kutuyaDokun: "Kutuya dokun",
  hepsiBitti: { baslik: "Üç kutu da açıldı", yazi: "İyi ki varsın, mutlu yıllar. Sıradaki kutular 18 Ocak'ta." },
};
