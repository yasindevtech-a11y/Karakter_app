/* Ana dosya: arayüzü bağlar ve çizim döngüsünü çalıştırır. */
(function (K) {
  var $ = K.$, val = K.val, S = K.state;
  var cv = $('cv'), g = cv.getContext('2d');
  var W = cv.width, H = cv.height;
  var FORMATS = { p: [720, 1280], s: [720, 720], l: [1280, 720] };

  /* ---------- sekmeler ---------- */
  var tabs = document.querySelectorAll('.tabs button');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      S.tab = b.dataset.tab;
      tabs.forEach(function (x) { x.classList.toggle('active', x === b); });
      document.querySelectorAll('.panel').forEach(function (p) { p.hidden = p.id !== 'panel-' + S.tab; });
    });
  });

  /* ---------- kaydırıcı değerleri ---------- */
  document.querySelectorAll('input[type="range"]').forEach(function (el) {
    var out = el.closest('label').querySelector('output');
    var unit = (el.id === 'sceneSec') ? ' sn' : (el.id === 'gain' || el.id === 'speed') ? '' : '%';
    function upd() { out.textContent = el.value + unit; }
    el.addEventListener('input', upd); upd();
  });

  /* ---------- karakter resmi ---------- */
  K.character.setHead(K.character.makeSample());
  $('imgFile').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var im = new Image();
    im.onload = function () {
      S.mouth = { x: 0.5, y: 0.7 };
      S.eyeL = { x: 0.4, y: 0.45 }; S.eyeR = { x: 0.6, y: 0.45 };
      K.character.setHead(im);
      K.say('Resim yüklendi. Ağız ve gözleri doğru yere yerleştir.');
    };
    im.onerror = function () { K.say('Resim açılamadı. PNG veya JPG dene.'); };
    im.src = URL.createObjectURL(f);
  });
  ['shirtCol', 'skinCol'].forEach(function (id) { $(id).addEventListener('change', function () { K.character.resample(); }); });

  /* ---------- sahne ---------- */
  K.scenes.renderChips();
  $('prevScene').addEventListener('click', function () { K.scenes.prev(); });
  $('nextScene').addEventListener('click', function () { K.scenes.next(); });
  $('bgFile').addEventListener('change', function (e) {
    Array.prototype.forEach.call(e.target.files || [], function (f) {
      var im = new Image();
      im.onload = function () { K.scenes.addImage(im); };
      im.src = URL.createObjectURL(f);
    });
  });
  var px = W / 2;

  /* Sahneyi ekrana sığdırır. CSS birimlerine (dvh) güvenmek yerine boyutu kodla hesaplar,
     böylece eski telefon tarayıcılarında da sahne ekranı kaplamaz. */
  function fit() {
    var wide = window.innerWidth >= 900;
    cv.style.width = '1px'; cv.style.height = '1px';
    var maxW = Math.max(120, cv.parentElement.clientWidth - 24);
    var maxH = wide ? window.innerHeight - 90 : window.innerHeight * 0.36;
    var k = Math.min(maxW / W, maxH / H);
    cv.style.width = Math.floor(W * k) + 'px';
    cv.style.height = Math.floor(H * k) + 'px';
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  $('fmt').addEventListener('change', function () {
    var f = FORMATS[$('fmt').value];
    cv.width = f[0]; cv.height = f[1]; W = f[0]; H = f[1]; px = W / 2;
    fit();
  });
  fit();
  setTimeout(fit, 300);

  /* ---------- ses ---------- */
  $('audFile').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    K.audio.loadFile(f);
    K.say('Ses yüklendi. Oynat tuşuna bas.');
  });
  $('demoBtn').addEventListener('click', function () {
    K.audio.playDemo().catch(function () { K.say('Oynatmak için ses çubuğundaki oynat tuşuna bas.'); });
    K.say('Örnek ses çalıyor (gerçek ses yerine yapay mırıltı).');
  });
  $('ttsBtn').addEventListener('click', function () { K.audio.speak($('ttsText').value); });
  $('ttsStop').addEventListener('click', function () { K.audio.stopSpeak(); });

  /* ---------- video ---------- */
  $('recBtn').addEventListener('click', function () { K.recorder.toggle(); });
  $('shareBtn').addEventListener('click', function () {
    var b = K.recorder.lastBlob(); if (b) K.recorder.save(b);
  });

  /* ---------- ana döngü ---------- */
  var last = performance.now(), phase = 0, walk = 0, scroll = 0, dir = 1;

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var t = now / 1000;

    // ağız
    var a = K.audio.analyze(t);
    S.open += (a.open - S.open) * (a.open > S.open ? 0.55 : 0.22);
    S.wf += (a.wf - S.wf) * 0.3; S.hf += (a.hf - S.hf) * 0.3;
    $('meter').style.width = Math.round(S.open * 100) + '%';

    // yürüme
    var mode = $('walkMode').value, speed = val('speed');
    var pxs = speed * 50 * (W / 720);
    walk += ((mode === 'still' ? 0 : 1) - walk) * Math.min(1, dt * 6);
    phase += dt * walk * (2.5 + speed * 0.9);
    var cx = W / 2;
    if (mode === 'follow') { dir = 1; scroll += pxs * dt * walk; px = W / 2; }
    else if (mode === 'cross') {
      px += dir * pxs * dt * walk;
      if (px > W * 0.8) { px = W * 0.8; dir = -1; }
      if (px < W * 0.2) { px = W * 0.2; dir = 1; }
      cx = px;
    } else { px = W / 2; }

    // otomatik sahne değişimi
    if ($('autoScene').checked) {
      K.scenes.timer += dt;
      if (K.scenes.timer > val('sceneSec')) K.scenes.next();
    }

    // çizim
    var footY = H * 0.78 + H * 0.05;
    K.scenes.draw(g, W, H, scroll, t, dt);
    K.character.draw(g, W, H, cx, footY, phase, walk, dir, t);
    if (S.tab === 'char') K.editor.render();

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})(window.KK);
