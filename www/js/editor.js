/* Ağız ve göz yerleştirme alanı: resme dokunarak konumları belirlersin. */
(function (K) {
  var S = K.state, $ = K.$, val = K.val;
  var ed = $('ed'), g = ed.getContext('2d');
  var mode = 'mouth', dragging = false;

  function setPoint(ev) {
    var r = ed.getBoundingClientRect();
    var p = {
      x: K.clamp((ev.clientX - r.left) / r.width, 0.02, 0.98),
      y: K.clamp((ev.clientY - r.top) / r.height, 0.02, 0.98)
    };
    if (mode === 'mouth') S.mouth = p;
    else if (mode === 'eyeL') S.eyeL = p;
    else S.eyeR = p;
  }

  ed.addEventListener('pointerdown', function (e) {
    dragging = true;
    try { ed.setPointerCapture(e.pointerId); } catch (_) { /* yoksay */ }
    setPoint(e);
  });
  ed.addEventListener('pointermove', function (e) { if (dragging) setPoint(e); });
  function end() {
    if (!dragging) return;
    dragging = false;
    if (mode !== 'mouth') K.character.resample();
  }
  ed.addEventListener('pointerup', end);
  ed.addEventListener('pointercancel', end);

  document.querySelectorAll('#modeBtns button').forEach(function (b) {
    b.addEventListener('click', function () {
      mode = b.dataset.mode;
      document.querySelectorAll('#modeBtns button').forEach(function (x) { x.classList.toggle('active', x === b); });
    });
  });
  $('eyeR').addEventListener('change', function () { K.character.resample(); });

  K.editor = {
    render: function () {
      var s = ed.width;
      g.clearRect(0, 0, s, s);
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
      if (S.head && S.head.naturalWidth) K.character.contain(g, S.head, s / 2, s / 2, s);
      var accent = '#e8452c';
      g.lineWidth = 3; g.strokeStyle = accent; g.fillStyle = 'rgba(232,69,44,0.25)';
      var m = S.mouth, mw = val('mw') / 100 * s;
      g.beginPath(); g.ellipse(m.x * s, m.y * s, mw / 2, mw * 0.18, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      var er = val('eyeR') / 100 * s;
      g.strokeStyle = '#1f7ae0'; g.fillStyle = 'rgba(31,122,224,0.2)';
      [S.eyeL, S.eyeR].forEach(function (e) {
        g.beginPath(); g.ellipse(e.x * s, e.y * s, er, er * 1.15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      });
    }
  };
})(window.KK);
