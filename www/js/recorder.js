/* Kayıt: sahneyi ve sesi videoya çevirir, telefonda paylaşma menüsüyle kaydeder. */
(function (K) {
  var $ = K.$;
  var rec = null, chunks = [], lastBlob = null, timer = null;

  function stopRec() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (rec && rec.state === 'recording') rec.stop();
  }

  /* Telefonda (Capacitor) dosyayı önbelleğe yazıp paylaşma menüsünü açar.
     Tarayıcıda normal indirme yapar. */
  function save(blob) {
    var ext = blob.type.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
    var name = 'karakter-' + Date.now() + '.' + ext;
    var cap = window.Capacitor, P = cap && cap.Plugins;
    if (cap && cap.isNativePlatform && cap.isNativePlatform() && P && P.Filesystem && P.Share) {
      var fr = new FileReader();
      fr.onloadend = function () {
        var b64 = String(fr.result).split(',')[1];
        P.Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' })
          .then(function (r) {
            return P.Share.share({ title: 'Konuşan Karakter videosu', url: r.uri, dialogTitle: 'Videoyu paylaş veya kaydet' });
          })
          .catch(function (err) { K.say('Paylaşılamadı: ' + (err && err.message ? err.message : err)); });
      };
      fr.readAsDataURL(blob);
    } else {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
    }
  }

  K.recorder = {
    save: save,
    lastBlob: function () { return lastBlob; },

    toggle: function () {
      var btn = $('recBtn'), cv = $('cv'), aud = K.audio.el;
      if (rec && rec.state === 'recording') { stopRec(); return; }
      if (!window.MediaRecorder || !cv.captureStream) {
        K.say('Bu cihaz video kaydını desteklemiyor.'); return;
      }
      var hasAudio = !!aud.src;
      var stream = cv.captureStream(30);
      if (hasAudio) {
        try { K.audio.ensureGraph(); } catch (e) { K.say('Ses başlatılamadı.'); return; }
        var as = K.audio.destStream();
        if (as) as.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
      }
      var types = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      var mt = '';
      for (var i = 0; i < types.length; i++) {
        if (MediaRecorder.isTypeSupported(types[i])) { mt = types[i]; break; }
      }
      try { rec = mt ? new MediaRecorder(stream, { mimeType: mt }) : new MediaRecorder(stream); }
      catch (e) { K.say('Kayıt başlatılamadı.'); return; }

      chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        aud.onended = null;
        lastBlob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
        var out = $('out'); out.innerHTML = '';
        var v = document.createElement('video');
        v.controls = true; v.playsInline = true; v.src = URL.createObjectURL(lastBlob);
        out.appendChild(v);
        $('shareBtn').hidden = false;
        btn.textContent = 'Kaydı başlat';
        K.say('Video hazır. Paylaş / Kaydet düğmesine bas.');
      };

      rec.start();
      btn.textContent = 'Kaydı durdur';
      if (hasAudio) {
        aud.currentTime = 0;
        aud.play().catch(function () {});
        aud.onended = function () { setTimeout(stopRec, 300); };
        K.say('Kaydediliyor. Ses bitince otomatik durur.');
      } else {
        timer = setTimeout(stopRec, 10000);
        K.say('Sessiz kayıt, 10 saniye sürer.');
      }
    }
  };
})(window.KK);
