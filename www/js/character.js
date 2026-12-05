/* Karakter: kafa resmi, ağız şekilleri, göz kırpma, gövde ve yürüme döngüsü. */
(function (K) {
  var S = K.state, $ = K.$, val = K.val;
  var TAU = Math.PI * 2;

  var probe = document.createElement('canvas');
  probe.width = probe.height = 256;
  var pg = probe.getContext('2d', { willReadFrequently: true });

  /* Resmi kareye sığdırarak çiz (oranı bozmaz). */
  function contain(g, im, cx, cy, size) {
    var k = Math.min(size / im.naturalWidth, size / im.naturalHeight);
    var w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.drawImage(im, cx - w / 2, cy - h / 2, w, h);
  }

  function sampleColor(nx, ny) {
    try {
      var px = K.clamp(Math.round(nx * 256), 0, 255), py = K.clamp(Math.round(ny * 256), 0, 255);
      var d = pg.getImageData(px, py, 1, 1).data;
      if (d[3] > 200) return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')';
    } catch (e) { /* örneklenemezse ten rengine dön */ }
    return $('skinCol').value;
  }

  /* Ağızsız, gözleri açık örnek karakter. */
  function makeSample() {
    var c = document.createElement('canvas'); c.width = c.height = 720;
    var x = c.getContext('2d');
    x.fillStyle = '#f2b28c';
    [[150, 380], [570, 380]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 46, 0, TAU); x.fill(); });
    x.fillStyle = '#f7c6a3'; x.beginPath(); x.ellipse(360, 370, 215, 235, 0, 0, TAU); x.fill();
    x.fillStyle = '#3b2a4a'; x.beginPath(); x.ellipse(360, 205, 225, 140, 0, Math.PI, 0); x.fill();
    x.beginPath(); x.arc(225, 215, 70, 0, TAU); x.arc(360, 160, 85, 0, TAU); x.arc(495, 215, 70, 0, TAU); x.fill();
    [[285, 365], [435, 365]].forEach(function (p) {
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(p[0], p[1], 44, 52, 0, 0, TAU); x.fill();
      x.fillStyle = '#1b2430'; x.beginPath(); x.arc(p[0] + 6, p[1] + 6, 22, 0, TAU); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(p[0] + 14, p[1] - 4, 7, 0, TAU); x.fill();
    });
    x.strokeStyle = '#3b2a4a'; x.lineWidth = 12; x.lineCap = 'round';
    x.beginPath(); x.moveTo(240, 300); x.quadraticCurveTo(285, 275, 328, 295); x.stroke();
    x.beginPath(); x.moveTo(392, 295); x.quadraticCurveTo(435, 275, 480, 300); x.stroke();
    x.fillStyle = 'rgba(232,90,80,.35)';
    [[225, 470], [495, 470]].forEach(function (p) { x.beginPath(); x.ellipse(p[0], p[1], 36, 24, 0, 0, TAU); x.fill(); });
    x.fillStyle = '#e59b78'; x.beginPath(); x.ellipse(360, 440, 16, 12, 0, 0, TAU); x.fill();
    var im = new Image(); im.src = c.toDataURL('image/png');
    return im;
  }

  function limb(g, x, y, len, ang, w, col) {
    var ex = x + Math.sin(ang) * len, ey = y + Math.cos(ang) * len;
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    return [ex, ey];
  }

  function rrect(g, x, y, w, h, r) {
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
  }

  function blinkAmount(t) {
    if (!$('blinkOn').checked) return 0;
    if (S.blinkT < 0 && t >= S.blinkAt) S.blinkT = t;
    if (S.blinkT >= 0) {
      var p = (t - S.blinkT) / 0.18;
      if (p >= 1) { S.blinkT = -1; S.blinkAt = t + 2 + Math.random() * 3.5; return 0; }
      return Math.sin(Math.PI * p);
    }
    return 0;
  }

  function drawEyes(g, s, t) {
    var cover = blinkAmount(t);
    if (cover <= 0.02) return;
    var rx = val('eyeR') / 100 * s, ry = rx * 1.15;
    [S.eyeL, S.eyeR].forEach(function (e, i) {
      var x = -s / 2 + e.x * s, y = -s / 2 + e.y * s;
      g.save();
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip();
      g.fillStyle = S.lid[i];
      g.fillRect(x - rx, y - ry, rx * 2, ry * 2 * cover);
      g.strokeStyle = 'rgba(40,20,20,0.7)'; g.lineWidth = Math.max(2, s * 0.01); g.lineCap = 'round';
      var ly = y - ry + ry * 2 * cover;
      g.beginPath(); g.moveTo(x - rx * 0.9, ly); g.lineTo(x + rx * 0.9, ly); g.stroke();
      g.restore();
    });
  }

  function drawMouth(g, s) {
    var m = S.mouth, x = -s / 2 + m.x * s, y = -s / 2 + m.y * s;
    var base = val('mw') / 100 * s, mo = val('mo') / 100, op = S.open;
    var w = base * S.wf, h = base * (0.06 + 0.62 * op * mo) * S.hf;
    var col = $('mcol').value;
    if (op < 0.07) {                       // kapalı: hafif gülümseme çizgisi
      g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.012); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + base * 0.28, x + w / 2, y); g.stroke();
      return;
    }
    g.fillStyle = col;
    g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); g.fill();
    if (op > 0.3) {                        // üst dişler ve dil
      g.save();
      g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); g.clip();
      g.fillStyle = '#ffffff'; g.fillRect(x - w / 2, y - h / 2, w, h * 0.3);
      g.fillStyle = '#e8737f';
      g.beginPath(); g.ellipse(x, y + h * 0.32, w * 0.3, h * 0.22, 0, 0, TAU); g.fill();
      g.restore();
    }
    g.lineWidth = Math.max(2, s * 0.008); g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); g.stroke();
  }

  K.character = {
    makeSample: makeSample,
    contain: contain,

    setHead: function (im) {
      S.head = im;
      var self = this;
      if (im.complete && im.naturalWidth) self.resample();
      else im.addEventListener('load', function () { self.resample(); });
    },

    /* Göz kapağı renklerini resimden yeniden al (göz yeri veya resim değişince). */
    resample: function () {
      pg.clearRect(0, 0, 256, 256);
      if (S.head && S.head.naturalWidth) contain(pg, S.head, 128, 128, 256);
      var r = val('eyeR') / 100;
      S.lid[0] = sampleColor(S.eyeL.x, S.eyeL.y + r * 1.6);
      S.lid[1] = sampleColor(S.eyeR.x, S.eyeR.y + r * 1.6);
    },

    /* cx: karakterin yatay merkezi, footY: ayakların zemini, phase: yürüme fazı,
       walk: yürüme miktarı 0..1, dir: +1 sağa, -1 sola bakar. */
    draw: function (g, W, H, cx, footY, phase, walk, dir, t) {
      var bodyOn = $('bodyOn').checked;
      var s = val('size') / 100 * Math.min(W, H);
      var maxS = (footY - H * 0.04) / (bodyOn ? 2.15 : 1.15);
      if (s > maxS) s = maxS;
      var bob = Math.abs(Math.sin(phase)) * s * 0.045 * walk;
      var sway = Math.sin(phase) * 0.035 * walk;

      g.save();
      g.fillStyle = 'rgba(0,0,0,0.2)';
      g.beginPath(); g.ellipse(cx, footY + s * 0.03, s * (bodyOn ? 0.42 : 0.3), s * 0.07, 0, 0, TAU); g.fill();
      g.restore();

      g.save();
      g.translate(cx, 0); g.scale(dir, 1);
      var headCy;

      if (bodyOn) {
        var legLen = 0.65 * s, torsoH = 0.6 * s, torsoW = 0.55 * s, armLen = 0.5 * s;
        var hipY = footY - legLen - bob, torsoTop = hipY - torsoH;
        headCy = torsoTop + 0.1 * s - s / 2;
        var a = Math.sin(phase) * 0.6 * walk;
        var shirt = $('shirtCol').value, pants = $('pantsCol').value, skin = $('skinCol').value;
        var gesture = S.open * 0.5 * Math.sin(t * 9) * (1 - walk * 0.5);
        var shY = torsoTop + 0.13 * s;

        function leg(x, ang) {
          var f = limb(g, x, hipY, legLen, ang, 0.17 * s, pants);
          g.fillStyle = '#222';
          g.beginPath(); g.ellipse(f[0] + s * 0.05, f[1], s * 0.13, s * 0.06, 0, 0, TAU); g.fill();
        }
        function arm(x, ang) {
          var h = limb(g, x, shY, armLen, ang, 0.13 * s, shirt);
          g.fillStyle = skin;
          g.beginPath(); g.arc(h[0], h[1], s * 0.075, 0, TAU); g.fill();
        }

        leg(torsoW * 0.2, -a);                 // arkadaki bacak
        arm(-torsoW / 2, -0.12 - a);           // sol kol
        g.fillStyle = shirt; rrect(g, -torsoW / 2, torsoTop, torsoW, torsoH, 0.12 * s); g.fill();
        leg(-torsoW * 0.2, a);                 // öndeki bacak
        arm(torsoW / 2, 0.12 + a + gesture);   // sağ kol (konuşurken oynar)
        g.fillStyle = skin; g.fillRect(-0.07 * s, torsoTop - 0.05 * s, 0.14 * s, 0.17 * s);
      } else {
        headCy = footY - s / 2 - 0.05 * s - bob - Math.sin(t * 2) * s * 0.01;
      }

      var bobS = val('bob') / 100;
      var hx = Math.sin(t * 0.9) * s * 0.008 * bobS;
      var hy = (Math.sin(t * 1.6) * s * 0.008 + S.open * s * 0.015) * bobS;
      var rot = sway + (Math.sin(t * 1.1) * 0.012 + (S.open - 0.3) * 0.01 * Math.sin(t * 5)) * bobS;
      g.save();
      g.translate(hx, headCy + hy); g.rotate(rot);
      if (S.head && S.head.naturalWidth) contain(g, S.head, 0, 0, s);
      drawEyes(g, s, t);
      drawMouth(g, s);
      g.restore();

      g.restore();
    }
  };
})(window.KK);
