// Şifre kontrolü ve şifreli video. Şifre kodda hiçbir biçimde durmaz: yazılan şifreden anahtar türetilir, KASA açılıyorsa doğrudur.
// Türetme bilerek yavaş (TUR), yoksa kısa bir şifre deneme yanılmayla çabuk bulunur. Değiştirmek: node ham/sifre.js <yeni şifre>
const TUR = 1000000;
const KASA = "O4rBZ8mrmxGJGLBlung9jr9c1ZSEArhyt04AFGl8nRzZ0FsocDTVyCWKfTdpy4D17Q==";
const sade = (s) => s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\s]/g, ""); // büyük/küçük, boşluk ve ı/i, ğ/g farkı önemsiz

const Kasa = {
  dosya: null,
  async anahtar(yazi) { // doğruysa anahtar, yanlışsa null
    const k = Uint8Array.from(atob(KASA), (c) => c.charCodeAt(0)), S = crypto.subtle;
    const ham = await S.importKey("raw", new TextEncoder().encode(sade(yazi)), "PBKDF2", false, ["deriveKey"]);
    const a = await S.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: k.slice(0, 16), iterations: TUR }, ham, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    try { await S.decrypt({ name: "AES-GCM", iv: k.slice(16, 28) }, a, k.slice(28)); return a; } catch (e) { return null; }
  },
  indir() { // kart açılınca arkada iner; başarısızsa bir sonraki istekte yeniden dener
    return this.dosya || (this.dosya = fetch("g/ozel.bin?" + encodeURIComponent(KASA.slice(0, 8))).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch((e) => { this.dosya = null; throw e; }));
  },
  async video(a) {
    const d = await this.indir();
    return URL.createObjectURL(new Blob([await crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12) }, a, d.slice(12))], { type: "video/mp4" }));
  },
};
