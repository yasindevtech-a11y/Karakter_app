/* Ses: dosyayı analiz edip ağız şeklini seçer, örnek ses üretir, yazıdan konuşturur. */
(function (K) {
  var S = K.state, val = K.val;
  var aud = K.$('aud');
  var ctx = null, analyser = null, dest = null, tbuf = null, fbuf = null;

  function ensureGraph() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    var src = ctx.createMediaElementSource(aud);
    analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
    tbuf = new Float32Array(analyser.fftSize);
    fbuf = new Uint8Array(analyser.frequencyBinCount);
    dest = ctx.createMediaStreamDestination();
    src.connect(analyser); analyser.connect(ctx.destination); analyser.connect(dest);
  }
  aud.addEventListener('play', function () {
    try { ensureGraph(); } catch (e) { K.say('Ses analizi başlatılamadı.'); }
  });

  function avg(a, b) {
    var s = 0; for (var i = a; i < b; i++) s += fbuf[i];
    return s / (b - a);
  }

  /* Yapay "mırıltı": gerçek ses olmadan denemek için. 16 bit WAV üretir. */
  function makeDemoWav() {
    var sr = 22050, dur = 7, n = sr * dur, pcm = new Int16Array(n), syl = [], t = 0.2;
    while (t < dur - 0.4) {
      var len = 0.12 + Math.random() * 0.18;
      syl.push({ t: t, len: len, amp: 0.35 + Math.random() * 0.65, f: 110 + Math.random() * 60 });
      t += len + (Math.random() < 0.2 ? 0.35 : 0.05 + Math.random() * 0.08);
    }
    var si = 0, ph = 0;
    for (var i = 0; i < n; i++) {
      var tm = i / sr;
      while (si < syl.length && tm > syl[si].t + syl[si].len) si++;
      var s = syl[si], env = 0, f = 120;
      if (s && tm >= s.t) { var p = (tm - s.t) / s.len; env = Math.pow(Math.sin(Math.PI * p), 2) * s.amp; f = s.f * (1 + 0.15 * p); }
      ph += 2 * Math.PI * f / sr;
      var v = 0;
      for (var h = 1; h <= 10; h++) v += Math.sin(h * ph) / h * ((h === 3 || h === 4) ? 1.6 : 1);
      pcm[i] = Math.max(-32767, Math.min(32767, v * env * 0.28 * 32767));
    }
    var b = new ArrayBuffer(44 + n * 2), d = new DataView(b);
    function w(o, str) { for (var k = 0; k < str.length; k++) d.setUint8(o + k, str.charCodeAt(k)); }
    w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true);
    w(36, 'data'); d.setUint32(40, n * 2, true);
    for (var j = 0; j < n; j++) d.setInt16(44 + j * 2, pcm[j], true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }

  K.audio = {
    el: aud,
    ensureGraph: ensureGraph,
    destStream: function () { return dest ? dest.stream : null; },
    isPlaying: function () { return !aud.paused && !aud.ended; },

    loadFile: function (file) { aud.src = URL.createObjectURL(file); },

    playDemo: function () {
      aud.src = makeDemoWav();
      return aud.play();
    },

    speak: function (text) {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        K.say('Bu cihaz yazıdan konuşmayı desteklemiyor.'); return;
      }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'tr-TR';
      u.onstart = function () { S.speaking = true; };
      u.onend = u.onerror = function () { S.speaking = false; };
      speechSynthesis.speak(u);
    },
    stopSpeak: function () {
      if (window.speechSynthesis) speechSynthesis.cancel();
      S.speaking = false;
    },

    /* Her karede çağrılır. Ağız açıklığı ve şekil hedeflerini döndürür.
       Şekil seçimi ses spektrumundan: ince sesler geniş (e, i), kalın sesler yuvarlak (o, u). */
    analyze: function (t) {
      if (S.speaking) {                      // yazıdan konuşmada sahte ağız hareketi
        var env = Math.abs(Math.sin(t * 11)) * (0.65 + 0.35 * Math.sin(t * 3.1));
        var c = Math.sin(t * 2.3);
        return { open: 0.25 + 0.6 * env, wf: c > 0.5 ? 1.3 : (c < -0.5 ? 0.65 : 1), hf: c > 0.5 ? 0.55 : (c < -0.5 ? 1.15 : 1) };
      }
      if (!analyser || !this.isPlaying()) return { open: 0, wf: 1, hf: 1 };
      analyser.getFloatTimeDomainData(tbuf);
      var sum = 0; for (var i = 0; i < tbuf.length; i++) sum += tbuf[i] * tbuf[i];
      var rms = Math.sqrt(sum / tbuf.length);
      var open = K.clamp((rms - 0.012) * val('gain') * 6, 0, 1), wf = 1, hf = 1;
      if (open > 0.08) {
        analyser.getByteFrequencyData(fbuf);
        var low = avg(3, 15), mid = avg(15, 45), high = avg(45, 110);
        if (high > mid * 0.8 && high > 35) { wf = 1.3; hf = 0.55; }
        else if (low > mid * 1.5) { wf = 0.65; hf = 1.15; }
      }
      return { open: open, wf: wf, hf: hf };
    }
  };
})(window.KK);
