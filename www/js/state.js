/* Ortak durum ve yardımcılar. Diğer modüller window.KK üzerinden konuşur. */
(function () {
  var K = window.KK = window.KK || {};

  K.$ = function (id) { return document.getElementById(id); };
  K.val = function (id) { return +K.$(id).value; };
  K.say = function (t) { var e = K.$('status'); if (e) e.textContent = t; };
  K.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  /* Aynı sayı için hep aynı sahte rastgele değer (0..1). Sahne süslerinde kullanılır. */
  K.rnd = function (i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  K.state = {
    tab: 'char',
    head: null,                      // karakter resmi (Image)
    mouth: { x: 0.5, y: 0.67 },      // resim kutusuna göre 0..1
    eyeL: { x: 0.396, y: 0.507 },
    eyeR: { x: 0.604, y: 0.507 },
    lid: ['#f7c6a3', '#f7c6a3'],     // göz kapağı renkleri (resimden örneklenir)
    open: 0,                         // ağız açıklığı 0..1
    wf: 1, hf: 1,                    // ağız şekli çarpanları (genişlik, yükseklik)
    speaking: false,                 // yazıdan konuşma çalıyor mu
    blinkAt: 2, blinkT: -1
  };
})();
