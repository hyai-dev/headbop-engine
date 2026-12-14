/**
 * headbop-engine v1.0.0 (MIT License)
 * Zero-dependency HTML5 Canvas beat-sync headbop & #00FF00 chroma-key micro-engine.
 * Full online studio (AI cutout, 1080p MP4/GIF, Phonk beats): https://bopmotion.com
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.HeadbopEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var BACKGROUNDS = { classic: '#000000', greenscreen: '#00FF00' };

  var CURVES = {
    sharp: function (p) {
      var t = p < 0.22
        ? Math.sin((p / 0.22) * (Math.PI / 2))
        : Math.cos(((p - 0.22) / 0.78) * (Math.PI / 2));
      return t * t;
    },
    smooth: function (p) {
      return 0.5 - 0.5 * Math.cos(p * Math.PI * 2);
    },
    double: function (p) {
      return Math.pow(Math.abs(Math.sin(p * Math.PI * 2)), 1.3);
    }
  };

  // Normalized layouts [x, y, radiusScale, phaseOffset] for 1 to 4 circular sprites
  var LAYOUTS = {
    1: [[0.50, 0.45, 0.30, 0.00]],
    2: [[0.30, 0.46, 0.21, 0.00], [0.70, 0.46, 0.21, 0.04]],
    3: [[0.20, 0.48, 0.165, 0.05], [0.80, 0.48, 0.165, 0.09], [0.50, 0.40, 0.19, 0.00]],
    4: [[0.18, 0.49, 0.145, 0.04], [0.82, 0.49, 0.145, 0.02], [0.39, 0.41, 0.155, 0.00], [0.61, 0.41, 0.155, 0.06]]
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function HeadbopEngine(options) {
    if (!options || !options.canvas) {
      throw new Error('HeadbopEngine requires a { canvas } option.');
    }
    this.canvas = options.canvas;
    this.ctx = this.canvas.getContext('2d');
    this.images = [];
    this.bpm = 128;
    this.background = 'classic';
    this.bounceCurve = 'sharp';
    this.bounceIntensity = 0.16;
    this.cameraPan = options.cameraPan !== false;
    this._rafId = null;
    this._startTime = null;
    this._elapsedMs = 0;

    this.setBpm(options.bpm != null ? options.bpm : 128);
    this.setBackground(options.background || 'classic');
    this.setBounceCurve(options.bounceCurve || 'sharp');
    if (options.bounceIntensity != null) {
      this.bounceIntensity = clamp(Number(options.bounceIntensity) || 0.16, 0.04, 0.35);
    }
    this.setImages(options.images || []);
  }

  HeadbopEngine.CURVES = CURVES;
  HeadbopEngine.BACKGROUNDS = BACKGROUNDS;

  HeadbopEngine.prototype.setBpm = function (bpm) {
    this.bpm = clamp(Number(bpm) || 128, 60, 180);
    return this;
  };

  HeadbopEngine.prototype.setBackground = function (mode) {
    this.background = mode || 'classic';
    return this;
  };

  HeadbopEngine.prototype.setBounceCurve = function (curve) {
    this.bounceCurve = (typeof curve === 'function' || CURVES[curve]) ? curve : 'sharp';
    return this;
  };

  HeadbopEngine.prototype.setImages = function (images) {
    this.images = Array.isArray(images) ? images.slice(0, 4) : [];
    return this;
  };

  HeadbopEngine.prototype.setCameraPan = function (enabled) {
    this.cameraPan = Boolean(enabled);
    return this;
  };

  HeadbopEngine.prototype._sampleCurve = function (phase) {
    var p = ((phase % 1) + 1) % 1;
    var fn = typeof this.bounceCurve === 'function' ? this.bounceCurve : (CURVES[this.bounceCurve] || CURVES.sharp);
    return clamp(fn(p), 0, 1.25);
  };

  HeadbopEngine.prototype.renderAt = function (timeMs) {
    var ctx = this.ctx;
    var w = this.canvas.width;
    var h = this.canvas.height;
    var minDim = Math.min(w, h);
    var isGreen = this.background === 'greenscreen' || String(this.background).toUpperCase() === '#00FF00';
    var bgHex = BACKGROUNDS[this.background] || this.background || '#000000';

    ctx.save();
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    var count = this.images.length;
    if (!count) {
      ctx.restore();
      return;
    }

    var beatPos = (timeMs / 1000) * (this.bpm / 60);
    var loop16 = ((beatPos % 16) + 16) % 16 / 16; // 16-beat seamless camera loop
    var masterBop = this._sampleCurve(beatPos);

    // Apply 16-beat camera pan & subtle beat zoom
    var panX = this.cameraPan ? Math.sin(loop16 * Math.PI * 2) * (w * 0.045) : 0;
    var panY = this.cameraPan ? Math.sin(loop16 * Math.PI * 4) * (h * 0.015) : 0;
    var camZoom = (this.cameraPan ? 1.03 + 0.03 * Math.sin(loop16 * Math.PI * 2 - Math.PI / 2) : 1.0)
      + masterBop * 0.025;

    ctx.translate(w / 2 + panX, h / 2 + panY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-w / 2, -h / 2);

    var slots = LAYOUTS[count] || LAYOUTS[4];
    for (var i = 0; i < count; i++) {
      var img = this.images[i];
      if (!img) continue;
      var slot = slots[i];
      var r = minDim * slot[2];
      var localBeat = beatPos - slot[3];
      var bop = this._sampleCurve(localBeat);
      var dropY = bop * r * (this.bounceIntensity * 3.1);
      var scaleX = 1 + bop * (this.bounceIntensity * 0.55);
      var scaleY = 1 - bop * (this.bounceIntensity * 0.45);
      var tilt = Math.sin(localBeat * Math.PI) * 0.11 * (i % 2 === 0 ? 1 : -0.9);
      var cx = w * slot[0];
      var cy = h * slot[1] + dropY;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.scale(scaleX, scaleY);

      // Circular cover crop
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      var iw = img.naturalWidth || img.width || 1;
      var ih = img.naturalHeight || img.height || 1;
      var cover = Math.max((r * 2) / iw, (r * 2) / ih);
      ctx.drawImage(img, (-iw * cover) / 2, (-ih * cover) / 2, iw * cover, ih * cover);
      ctx.restore();

      // Crisp stroke (no soft shadow in greenscreen mode to prevent CapCut chroma fringe)
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(2, r * 0.045);
      ctx.strokeStyle = isGreen ? '#111111' : 'rgba(255,255,255,0.18)';
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  };

  HeadbopEngine.prototype.start = function () {
    if (this._rafId !== null) return this;
    var self = this;
    var tick = function (now) {
      if (self._startTime === null) self._startTime = now - self._elapsedMs;
      self._elapsedMs = now - self._startTime;
      self.renderAt(self._elapsedMs);
      self._rafId = root.requestAnimationFrame(tick);
    };
    this._rafId = root.requestAnimationFrame(tick);
    return this;
  };

  HeadbopEngine.prototype.stop = function () {
    if (this._rafId !== null) {
      root.cancelAnimationFrame(this._rafId);
      this._rafId = null;
      this._startTime = null;
    }
    return this;
  };

  HeadbopEngine.prototype.destroy = function () {
    this.stop();
    this.images = [];
  };

  return HeadbopEngine;
});
