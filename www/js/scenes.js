/* Sahneler: yürürken kayan katmanlı arka planlar, kendi resimlerin ve sahne geçişi. */
(function (K) {
  var TAU = Math.PI * 2;
  var rnd = K.rnd;

  function shift(sc, f, sp) { return (((sc * f) % sp) + sp) % sp; }
  /* Her sp pikselde bir tekrar eden süs. fn(x, indeks) sabit indeksle çağrılır. */
  function rep(sc, f, sp, W, fn) {
    var sh = shift(sc, f, sp);
    for (var x = -sh - sp; x < W + sp; x += sp) fn(x, Math.round((x + sc * f) / sp));
  }
  function grad(g, y0, y1, c0, c1, W) {
    var gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0);
  }
  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function hills(g, W, gy, sc, f, amp, period, col, base) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, gy);
    for (var x = 0; x <= W + 12; x += 12) g.lineTo(x, gy - base - Math.sin((x + sc * f) / period) * amp);
    g.lineTo(W + 12, gy); g.closePath(); g.fill();
  }

  var park = function (g, W, H, sc) {
    var gy = H * 0.78;
    grad(g, 0, gy, '#7ccbf2', '#e3f6ff', W);
    g.fillStyle = '#ffe27a'; circle(g, W * 0.8, H * 0.14, H * 0.06);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    rep(sc, 0.08, W * 0.55, W, function (x, i) {
      var r = rnd(i), cx = x + r * W * 0.2, cy = H * 0.07 + r * H * 0.1, rr = H * (0.03 + r * 0.02);
      circle(g, cx, cy, rr); circle(g, cx + rr * 1.1, cy + rr * 0.2, rr * 0.8); circle(g, cx - rr * 1.1, cy + rr * 0.25, rr * 0.7);
    });
    hills(g, W, gy, sc, 0.2, H * 0.03, W * 0.22, '#8fd18a', H * 0.09);
    hills(g, W, gy, sc, 0.35, H * 0.025, W * 0.16, '#6cbb6a', H * 0.04);
    rep(sc, 0.7, W * 0.5, W, function (x, i) {
      var r = rnd(i + 5), tx = x + r * W * 0.15, th = H * (0.1 + r * 0.05);
      g.fillStyle = '#7a5230'; g.fillRect(tx - H * 0.012, gy - th, H * 0.024, th);
      g.fillStyle = '#3f9a4a'; circle(g, tx, gy - th - H * 0.025, H * 0.06);
      g.fillStyle = '#4fb25a'; circle(g, tx - H * 0.03, gy - th - H * 0.005, H * 0.04);
    });
    grad(g, gy, H, '#58b45b', '#3f9a4a', W);
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = Math.max(2, H * 0.004);
    rep(sc, 1, W * 0.25, W, function (x) {
      g.beginPath(); g.moveTo(x, gy + H * 0.05); g.lineTo(x - W * 0.06, H); g.stroke();
    });
  };

  var city = function (g, W, H, sc) {
    var gy = H * 0.78;
    grad(g, 0, gy, '#27345a', '#f2a36b', W);
    rep(sc, 0.2, W * 0.2, W, function (x, i) {
      var h = H * (0.16 + rnd(i) * 0.2);
      g.fillStyle = '#3a4670'; g.fillRect(x, gy - h, W * 0.17, h);
    });
    rep(sc, 0.5, W * 0.32, W, function (x, i) {
      var bw = W * (0.22 + rnd(i + 2) * 0.06), h = H * (0.24 + rnd(i + 7) * 0.3);
      g.fillStyle = '#232c4b'; g.fillRect(x, gy - h, bw, h);
      var cw = bw / 4, ch = H * 0.035;
      for (var yy = gy - h + ch; yy < gy - ch * 1.5; yy += ch * 1.8)
        for (var k = 0; k < 3; k++) {
          g.fillStyle = rnd(i * 31 + yy * 0.1 + k) > 0.45 ? '#ffd86b' : '#3a4670';
          g.fillRect(x + cw * 0.5 + k * cw, yy, cw * 0.6, ch);
        }
    });
    g.fillStyle = '#59606f'; g.fillRect(0, gy, W, H * 0.04);
    g.fillStyle = '#3d4350'; g.fillRect(0, gy + H * 0.04, W, H);
    g.fillStyle = '#e8e8e8';
    rep(sc, 1, W * 0.3, W, function (x) { g.fillRect(x, gy + H * 0.13, W * 0.14, H * 0.008); });
  };

  var room = function (g, W, H, sc) {
    var gy = H * 0.78;
    g.fillStyle = '#c9d7e8'; g.fillRect(0, 0, W, gy);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    rep(sc, 0.6, W * 0.2, W, function (x) { g.fillRect(x, 0, W * 0.1, gy); });
    rep(sc, 0.6, W * 0.9, W, function (x, i) {
      var ww = W * 0.34, wh = H * 0.28, wy = H * 0.12;
      g.fillStyle = '#ffffff'; g.fillRect(x, wy, ww, wh);
      var gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#9bd8f5'); gr.addColorStop(1, '#e3f6ff');
      g.fillStyle = gr; g.fillRect(x + 8, wy + 8, ww - 16, wh - 16);
      g.fillStyle = '#ffffff'; g.fillRect(x + ww / 2 - 4, wy, 8, wh); g.fillRect(x, wy + wh / 2 - 4, ww, 8);
      var px = x + ww + W * 0.18, fr = rnd(i + 3);
      g.fillStyle = '#8a5a3c'; g.fillRect(px, H * 0.14, W * 0.14, H * 0.14);
      g.fillStyle = fr > 0.5 ? '#f6c667' : '#ef8f8f'; g.fillRect(px + 8, H * 0.14 + 8, W * 0.14 - 16, H * 0.14 - 16);
    });
    g.fillStyle = '#f4efe6'; g.fillRect(0, gy - H * 0.025, W, H * 0.025);
    grad(g, gy, H, '#c58f63', '#a8714a', W);
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2;
    [0.12, 0.24].forEach(function (f) { g.beginPath(); g.moveTo(0, gy + H * f); g.lineTo(W, gy + H * f); g.stroke(); });
    rep(sc, 1, W * 0.28, W, function (x, i) {
      var row = i % 2 ? 0 : W * 0.14;
      g.beginPath(); g.moveTo(x + row, gy); g.lineTo(x + row, H); g.stroke();
    });
  };

  var night = function (g, W, H, sc, t) {
    var gy = H * 0.78;
    grad(g, 0, gy, '#070d24', '#1d2b5c', W);
    for (var i = 0; i < 70; i++) {
      var depth = 0.5 + rnd(i + 9);
      var x = ((rnd(i) * W - sc * 0.03 * depth) % W + W) % W, y = rnd(i + 3) * gy * 0.8;
      g.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i))) + ')';
      circle(g, x, y, 1 + rnd(i + 5) * 1.6);
    }
    g.fillStyle = '#f5f1d0'; circle(g, W * 0.78, H * 0.13, H * 0.05);
    g.fillStyle = '#1d2b5c'; circle(g, W * 0.78 + H * 0.02, H * 0.13 - H * 0.01, H * 0.045);
    rep(sc, 0.6, W * 0.3, W, function (x, i) {
      var h = H * (0.12 + rnd(i) * 0.08), tx = x + rnd(i + 4) * W * 0.1;
      g.fillStyle = '#0f2a2e';
      g.beginPath(); g.moveTo(tx - h * 0.35, gy); g.lineTo(tx, gy - h); g.lineTo(tx + h * 0.35, gy); g.fill();
      g.beginPath(); g.moveTo(tx - h * 0.28, gy - h * 0.3); g.lineTo(tx, gy - h * 1.15); g.lineTo(tx + h * 0.28, gy - h * 0.3); g.fill();
    });
    grad(g, gy, H, '#14323a', '#0c2027', W);
  };

  var sea = function (g, W, H, sc, t) {
    var gy = H * 0.78;
    grad(g, 0, gy, '#9fe0ff', '#e9fbff', W);
    g.fillStyle = '#fff2a8'; circle(g, W * 0.2, H * 0.13, H * 0.055);
    g.fillStyle = '#2aa5d6'; g.fillRect(0, gy - H * 0.14, W, H * 0.14);
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = Math.max(2, H * 0.004);
    for (var r = 0; r < 4; r++) {
      var yy = gy - H * (0.03 + r * 0.03);
      g.beginPath();
      for (var x = 0; x <= W; x += 10) {
        var y = yy + Math.sin((x + sc * (0.2 + r * 0.1)) / 55 + t * 2 + r) * H * 0.006;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    grad(g, gy, H, '#f0d9a0', '#e2c27f', W);
    rep(sc, 0.8, W * 0.7, W, function (x, i) {
      var px = x + rnd(i) * W * 0.2, th = H * (0.2 + rnd(i + 1) * 0.06);
      g.strokeStyle = '#7a5230'; g.lineWidth = H * 0.016; g.lineCap = 'round';
      g.beginPath(); g.moveTo(px, gy + H * 0.03); g.quadraticCurveTo(px + th * 0.15, gy - th * 0.5, px + th * 0.05, gy - th); g.stroke();
      g.strokeStyle = '#3f9a4a'; g.lineWidth = H * 0.012;
      for (var k = -2; k <= 2; k++) {
        g.beginPath(); g.moveTo(px + th * 0.05, gy - th);
        g.quadraticCurveTo(px + th * 0.05 + k * th * 0.18, gy - th - th * 0.15, px + th * 0.05 + k * th * 0.3, gy - th + th * 0.12);
        g.stroke();
      }
    });
  };

  /* Kullanıcının resmi: yatay döşenir, her ikinci kopya aynalanır, böylece kayarken dikiş görünmez. */
  function imageScene(name, im) {
    return {
      name: name,
      draw: function (g, W, H, sc) {
        var bw = im.naturalWidth * H / im.naturalHeight, period = bw * 2;
        var off = (((sc * 0.5) % period) + period) % period;
        for (var k = -1; k * bw - off < W; k++) {
          var x = k * bw - off;
          if (((k % 2) + 2) % 2 === 1) { g.save(); g.translate(x + bw, 0); g.scale(-1, 1); g.drawImage(im, 0, 0, bw, H); g.restore(); }
          else g.drawImage(im, x, 0, bw, H);
        }
      }
    };
  }

  K.scenes = {
    list: [
      { name: 'Park', draw: park },
      { name: 'Sokak', draw: city },
      { name: 'Oda', draw: room },
      { name: 'Gece', draw: night },
      { name: 'Deniz', draw: sea }
    ],
    index: 0, prevIdx: -1, fade: 1, timer: 0, customCount: 0,

    go: function (i) {
      var n = this.list.length;
      i = ((i % n) + n) % n;
      if (i === this.index) return;
      this.prevIdx = this.index; this.index = i; this.fade = 0; this.timer = 0;
      this.renderChips();
    },
    next: function () { this.go(this.index + 1); },
    prev: function () { this.go(this.index - 1); },

    addImage: function (im) {
      this.customCount++;
      this.list.push(imageScene('Resim ' + this.customCount, im));
      this.go(this.list.length - 1);
      this.renderChips();
    },

    draw: function (g, W, H, sc, t, dt) {
      if (this.fade < 1) this.fade = Math.min(1, this.fade + dt / 0.7);
      if (this.fade < 1 && this.prevIdx >= 0) {
        this.list[this.prevIdx].draw(g, W, H, sc, t);
        g.globalAlpha = this.fade;
      }
      this.list[this.index].draw(g, W, H, sc, t);
      g.globalAlpha = 1;
    },

    renderChips: function () {
      var box = K.$('sceneList'), self = this;
      box.innerHTML = '';
      this.list.forEach(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'chip' + (i === self.index ? ' active' : '');
        b.textContent = s.name;
        b.addEventListener('click', function () { self.go(i); });
        box.appendChild(b);
      });
    }
  };
})(window.KK);
