/* The drawings: one function per word, named by the word's id in words.js, at the bottom of this file (PICTURES).
   Each one returns SVG for a 320 x 240 picture. Everything above PICTURES is the drawing kit.
   - Navy outlines, plain fills, a soft shadow made from a clip path. No filters, no blur, no emoji, no photos.
   - People are whole-body adults: start from who('ali') and fkPerson(x, groundY, look).
   - A new drawing can reuse any helper here; add a new helper only when a second word needs it.
   Look at every drawing at phone size before it goes in: node tools/serve.js, then ?word=<id>. */
(function () {
  'use strict';

  /* ================= The kit =================
     Colours, basic shapes (path, rect, circle, dot, stroke), then the shaded kit (fk...). */
  var RED = '#FF5262', ORANGE = '#FF8A3D', YELLOW = '#FFC93C', GREEN = '#2FBF71', BLUE = '#3D8BFF';
  var PINK = '#FF5C93', TEAL = '#2EC4B6', GRAPE = '#A27BFF', WOOD = '#D9A066', GOLD = '#E0A410', FK_WHITE = '#F7F9FF';
  var FONT = 'Fredoka, Nunito, system-ui, sans-serif';
  var INK = '#1B2559';
  function path(d, fill) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + EDGE + '/>'; }
  function rect(x, y, w, h, fill, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '"' + EDGE + '/>'; }
  function circle(cx, cy, r, fill) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + EDGE + '/>'; }
  function dot(cx, cy, r, fill) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (fill || INK) + '"/>'; }
  function stroke(d, width, colour) { return '<path d="' + d + '" fill="none" stroke="' + (colour || INK) + '" stroke-width="' + (width || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var FKN = 0;
  var FK_SKIN = '#F6CBA4', FK_BLUSH = 'rgba(255,107,129,.35)', FK_MOUTH = '#8C2A3C';
  /* a darker shade of a colour */
  function fkDark(hex, f) {
    f = f || 0.84;
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round((n >> 16) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function fkOut(d, w) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w || 3.5) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function fkLine(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function fkFlat(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
  /* a filled shape with a soft shadow along its lower right edge, then its outline */
  function fkShape(d, fill, sx, sy) {
    var id = 'fk' + (++FKN);
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')"><path d="' + d + '" fill="' + fkDark(fill) + '"/>' +
      '<path d="' + d + '" fill="' + fill + '" transform="translate(' + (sx == null ? -5 : -sx) + ' ' + (sy == null ? -4 : -sy) + ')"/></g>' + fkOut(d);
  }
  function fkC(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }
  function fkE(cx, cy, rx, ry) { return 'M' + (cx - rx) + ' ' + cy + 'a' + rx + ' ' + ry + ' 0 1 0 ' + 2 * rx + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + -2 * rx + ' 0Z'; }
  /* a path written in head units (r = 1, centre 0 0), placed on a head */
  function fkU(hx, hy, r, pts) {
    return pts.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, function (m, a, b) { return (+(hx + a * r).toFixed(1)) + ' ' + (+(hy + b * r).toFixed(1)); });
  }
  /* an arm or leg: a thick rounded line with an ink edge */
  function fkLimb(pts, w, fill) {
    var d = pts.length === 3 ? 'M' + pts[0].join(' ') + 'Q' + pts[1].join(' ') + ' ' + pts[2].join(' ') : 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L');
    return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 7) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function fkHand(x, y, r, skin) { return fkShape(fkC(x, y, r || 7.5), skin || FK_SKIN, 2, 2); }
  var FK_HAIR = {
    short: { front: '-1.04,0.02 C-1.12,-1.18 1.12,-1.18 1.04,0.02 C0.86,-0.42 0.38,-0.6 -0.08,-0.44 C-0.42,-0.32 -0.78,-0.36 -1.04,0.02Z' },
    tuft: { front: '-1.04,0.02 C-1.12,-1.18 1.12,-1.18 1.04,0.02 C0.86,-0.42 0.38,-0.6 -0.08,-0.44 C-0.42,-0.32 -0.78,-0.36 -1.04,0.02Z', extra: '-0.1,-1 C-0.1,-1.3 0.2,-1.42 0.42,-1.36 C0.26,-1.26 0.24,-1.14 0.28,-1' },
    long: { back: '-1.1,-0.1 C-1.25,-1.3 1.25,-1.3 1.1,-0.1 L1.3,1.65 Q0,1.85 -1.3,1.65Z', front: '-1.06,0.25 C-1.14,-1.2 1.14,-1.2 1.06,0.25 C0.94,-0.3 0.5,-0.62 0.04,-0.66 C-0.46,-0.62 -0.94,-0.3 -1.06,0.25Z' },
    bunches: { back: '', front: '-1.04,0.1 C-1.12,-1.18 1.12,-1.18 1.04,0.1 C0.9,-0.36 0.5,-0.58 0.02,-0.6 C-0.48,-0.58 -0.9,-0.36 -1.04,0.1Z' },
    bun: { front: '-1.03,0.05 C-1.1,-1.16 1.1,-1.16 1.03,0.05 C0.88,-0.4 0.48,-0.6 0.02,-0.62 C-0.48,-0.6 -0.88,-0.4 -1.03,0.05Z' },
    messy: { front: '-1.06,0.05 L-1.32,-0.28 L-1,-0.44 L-1.2,-0.84 L-0.72,-0.8 L-0.7,-1.28 L-0.3,-0.98 L0,-1.42 L0.24,-1.0 L0.66,-1.3 L0.68,-0.84 L1.16,-0.92 L0.98,-0.5 L1.34,-0.3 L1.04,0.05 C0.86,-0.42 0.38,-0.6 -0.08,-0.44 C-0.42,-0.32 -0.78,-0.36 -1.06,0.05Z' },
    bald: { front: '' },
    baby: { front: '' }
  };
  /* a head. o: { hair: short|long|bun|messy|tuft|bald, hairCol, skin, eyes: open|happy|shut|half|wide, look: [dx, dy], brows: worried|cross|up,
     mouth: smile|small|laugh|grin|frown|flat|wavy|o|O|wide|teeth, beard, moustache: colour, glasses, blush: false|'hot', tears, hat } */
  /* (look moves the eyes: about -6 to 6) */
  function fkHead(hx, hy, r, o) {
    var s = o.skin || FK_SKIN, h = FK_HAIR[o.hair || 'short'], hc = o.hairCol || '#7A4A26', out = '';
    var u = function (p) { return fkU(hx, hy, r, p); };
    if (h.back && !o.noBack) out += fkShape('M' + u(h.back), hc, 4, 3);
    if (o.hair === 'bun') out += fkShape(fkC(hx, hy - r * 1.02, r * 0.4), hc, 3, 3);
    if (o.hair === 'bunches') out += fkShape(fkC(hx - r * 1.12, hy + r * 0.08, r * 0.42), hc, 3, 3) + fkShape(fkC(hx + r * 1.12, hy + r * 0.08, r * 0.42), hc, 3, 3);
    out += fkShape(fkC(hx - r * 0.96, hy + r * 0.12, r * 0.22), s, 2, 2) + fkShape(fkC(hx + r * 0.96, hy + r * 0.12, r * 0.22), s, 2, 2);
    out += fkShape(fkE(hx, hy, r, r * 1.0), s, r * 0.16, r * 0.12);
    if (o.beard) out += fkShape('M' + u('-0.98,0.08 C-0.98,1.32 0.98,1.32 0.98,0.08 C0.84,0.66 0.42,0.94 0,0.92 C-0.42,0.94 -0.84,0.66 -0.98,0.08Z'), hc, 3, 3);
    if (o.blush !== false) out += fkFlat(fkE(hx - r * 0.56, hy + r * 0.36, r * 0.17, r * 0.11), FK_BLUSH) + fkFlat(fkE(hx + r * 0.56, hy + r * 0.36, r * 0.17, r * 0.11), FK_BLUSH);
    var lx = (o.look ? o.look[0] : 0) * r * 0.022, ly = (o.look ? o.look[1] : 0) * r * 0.022, ex = r * 0.36, ey = hy + r * 0.06;
    [-1, 1].forEach(function (k) {
      var x = hx + k * ex;
      if (o.eyes === 'happy') out += fkLine('M' + (x - r * 0.13) + ' ' + (ey + r * 0.04) + 'Q' + x + ' ' + (ey - r * 0.16) + ' ' + (x + r * 0.13) + ' ' + (ey + r * 0.04), r * 0.09);
      else if (o.eyes === 'shut') out += fkLine('M' + (x - r * 0.13) + ' ' + ey + 'Q' + x + ' ' + (ey + r * 0.13) + ' ' + (x + r * 0.13) + ' ' + ey, r * 0.08);
      else if (o.eyes === 'half') out += fkFlat(fkE(x + lx, ey + r * 0.05, r * 0.1, r * 0.08), INK) + fkLine('M' + (x - r * 0.15) + ' ' + (ey - r * 0.01) + 'H' + (x + r * 0.15), r * 0.08);
      else if (o.eyes === 'wide') out += '<ellipse cx="' + x + '" cy="' + ey + '" rx="' + r * 0.17 + '" ry="' + r * 0.2 + '" fill="#FFFFFF" stroke="' + INK + '" stroke-width="' + r * 0.06 + '"/>' +
        fkFlat(fkC(x + lx, ey + ly, r * 0.09), INK) + fkFlat(fkC(x + lx + r * 0.03, ey + ly - r * 0.04, r * 0.035), '#FFFFFF');
      else out += fkFlat(fkE(x + lx, ey + ly, r * 0.1, r * 0.13), INK) + fkFlat(fkC(x + lx + r * 0.035, ey + ly - r * 0.05, r * 0.04), '#FFFFFF');
      /* eyebrows: worried (inner ends up), cross (inner ends down), up (raised high) or calm */
      var ix = x - k * r * 0.14, ox = x + k * r * 0.14, b = o.brows;
      var oy = b === 'worried' ? ey - r * 0.25 : b === 'cross' ? ey - r * 0.4 : b === 'up' ? ey - r * 0.4 : ey - r * 0.28;
      var iy = b === 'worried' ? ey - r * 0.42 : b === 'cross' ? ey - r * 0.22 : b === 'up' ? ey - r * 0.42 : ey - r * 0.27;
      out += fkLine('M' + ox + ' ' + oy + 'Q' + x + ' ' + ((oy + iy) / 2 - r * (b === 'cross' ? 0.02 : 0.08)) + ' ' + ix + ' ' + iy, r * 0.07, o.browCol || INK);
    });
    if (o.tears) [-1, 1].forEach(function (k) { out += '<path d="M' + u((k * 0.46) + ',0.3 C' + (k * 0.38) + ',0.44 ' + (k * 0.37) + ',0.56 ' + (k * 0.46) + ',0.58 C' + (k * 0.55) + ',0.56 ' + (k * 0.54) + ',0.44 ' + (k * 0.46) + ',0.3') + 'Z" fill="#9FDCFF" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>'; });
    if (o.blush === 'hot') out += fkFlat(fkE(hx - r * 0.56, hy + r * 0.36, r * 0.24, r * 0.15), 'rgba(255,72,96,.55)') + fkFlat(fkE(hx + r * 0.56, hy + r * 0.36, r * 0.24, r * 0.15), 'rgba(255,72,96,.55)');
    out += fkLine('M' + u('-0.08,0.3 Q0,0.38 0.08,0.3'), r * 0.07);
    if (o.moustache) out += fkShape('M' + u('-0.4,0.5 C-0.3,0.3 -0.06,0.34 0,0.42 C0.06,0.34 0.3,0.3 0.4,0.5 C0.2,0.58 0.06,0.52 0,0.48 C-0.06,0.52 -0.2,0.58 -0.4,0.5Z'), o.moustache, 2, 2);
    var m = o.mouth || 'smile';
    if (m === 'smile') out += fkLine('M' + u('-0.26,0.5 Q0,0.74 0.26,0.5'), r * 0.08);
    if (m === 'small') out += fkLine('M' + u('-0.14,0.56 Q0,0.66 0.14,0.56'), r * 0.08);
    if (m === 'frown') out += fkLine('M' + u('-0.22,0.68 Q0,0.48 0.22,0.68'), r * 0.08);
    if (m === 'flat') out += fkLine('M' + u('-0.16,0.6 L0.16,0.6'), r * 0.08);
    if (m === 'wavy') out += fkLine('M' + u('-0.26,0.62 Q-0.13,0.52 0,0.62 Q0.13,0.72 0.26,0.62'), r * 0.08);
    if (m === 'O') out += fkShape(fkE(hx, hy + r * 0.62, r * 0.17, r * 0.21), FK_MOUTH, 0, 0) + fkFlat(fkE(hx, hy + r * 0.72, r * 0.1, r * 0.07), '#FF8FA3');
    if (m === 'teeth') out += fkShape('M' + u('-0.36,0.46 Q0,0.52 0.36,0.46 Q0.28,0.84 0,0.84 Q-0.28,0.84 -0.36,0.46Z'), '#FFFFFF', 0, 0) + fkLine('M' + u('-0.32,0.62 Q0,0.68 0.32,0.62'), r * 0.05);
    if (m === 'wide') out += fkShape(fkE(hx, hy + r * 0.62, r * 0.3, r * 0.26), FK_MOUTH, 0, 0) + fkFlat('M' + u('-0.22,0.44 Q0,0.4 0.22,0.44 L0.2,0.52 Q0,0.5 -0.2,0.52Z'), '#FFFFFF') + fkFlat(fkE(hx, hy + r * 0.78, r * 0.17, r * 0.08), '#FF8FA3');
    if (m === 'laugh' || m === 'grin') out += fkShape('M' + u(m === 'laugh' ? '-0.3,0.46 Q0,0.5 0.3,0.46 Q0.24,0.86 0,0.86 Q-0.24,0.86 -0.3,0.46Z' : '-0.32,0.48 Q0,0.52 0.32,0.48 Q0.22,0.76 0,0.76 Q-0.22,0.76 -0.32,0.48Z'), FK_MOUTH, 0, 0) +
      fkFlat('M' + u(m === 'laugh' ? '-0.15,0.8 Q0,0.66 0.15,0.8 Q0,0.88 -0.15,0.8Z' : '-0.13,0.72 Q0,0.64 0.13,0.72 Q0,0.77 -0.13,0.72Z'), '#FF8FA3');
    if (m === 'o') out += fkShape(fkE(hx, hy + r * 0.6, r * 0.11, r * 0.14), FK_MOUTH, 0, 0);
    if (h.front) out += fkShape('M' + u(h.front), hc, 3, 2);
    if (h.extra) out += fkShape('M' + u(h.extra), hc, 1, 1);
    if (o.hair === 'bald') out += fkShape('M' + u('-1.02,-0.3 C-1.16,0 -1.1,0.3 -0.98,0.4 C-0.92,0.16 -0.9,-0.1 -0.86,-0.4Z'), hc, 1, 1) + fkShape('M' + u('1.02,-0.3 C1.16,0 1.1,0.3 0.98,0.4 C0.92,0.16 0.9,-0.1 0.86,-0.4Z'), hc, 1, 1) +
      fkLine('M' + u('-0.5,-0.74 Q-0.3,-0.86 -0.1,-0.88'), r * 0.08, 'rgba(255,255,255,.7)');
    if (o.hair === 'baby') out += fkLine('M' + u('-0.06,-0.98 C-0.3,-1.3 0.12,-1.44 0.2,-1.22 C0.26,-1.06 0.06,-1.02 0.04,-1.14'), r * 0.09);
    if (o.hair === 'bunches') out += fkShape('M' + u('-1.02,-0.36 L-1.3,-0.56 L-1.3,-0.16Z M-1.02,-0.36 L-0.76,-0.6 L-0.74,-0.2Z'), o.bow || YELLOW, 1, 1) + fkShape('M' + u('1.02,-0.36 L1.3,-0.56 L1.3,-0.16Z M1.02,-0.36 L0.76,-0.6 L0.74,-0.2Z'), o.bow || YELLOW, 1, 1);
    if (o.glasses) out += fkOut(fkC(hx - ex, ey, r * 0.24), r * 0.07) + fkOut(fkC(hx + ex, ey, r * 0.24), r * 0.07) + fkLine('M' + (hx - ex + r * 0.24) + ' ' + ey + 'H' + (hx + ex - r * 0.24), r * 0.07) +
      fkFlat(fkC(hx - ex, ey, r * 0.22), 'rgba(255,255,255,.25)') + fkFlat(fkC(hx + ex, ey, r * 0.22), 'rgba(255,255,255,.25)');
    /* hats: a sun hat, a bobble hat, or a raincoat hood (its back is drawn before the head) */
    if (o.hat === 'sun') out += fkShape(fkE(hx, hy - r * 0.62, r * 1.7, r * 0.34), '#F6D58A', 2, 2) + fkShape('M' + u('-0.78,-0.66 C-0.8,-1.5 0.8,-1.5 0.78,-0.66Z'), '#F6D58A', 3, 2) + fkFlat('M' + u('-0.8,-0.86 Q0,-0.76 0.8,-0.86 L0.79,-0.68 Q0,-0.6 -0.79,-0.68Z'), o.hatBand || RED);
    if (o.hat === 'bobble') out += fkShape(fkC(hx, hy - r * 1.32, r * 0.26), o.hatTop || YELLOW, 2, 2) + fkShape('M' + u('-1.02,-0.3 C-1.1,-1.42 1.1,-1.42 1.02,-0.3Z'), o.hatCol || BLUE, 3, 2) + fkShape('M' + u('-1.08,-0.42 Q0,-0.56 1.08,-0.42 L1.06,-0.18 Q0,-0.32 -1.06,-0.18Z'), o.hatTop || YELLOW, 1, 1);
    if (o.hat === 'hood') out += fkShape('M' + u('-1.14,0.5 C-1.3,-1.46 1.3,-1.46 1.14,0.5 C1.04,-0.4 0.6,-0.76 0,-0.78 C-0.6,-0.76 -1.04,-0.4 -1.14,0.5Z'), o.top, 3, 2);
    return out;
  }
  /* hands that do something: an open hand (fingers along the arm), a thumb up or a pointing finger */
  function fkHandDo(x, y, r, ang, kind, flip, skin) {
    skin = skin || FK_SKIN;
    var out = '', rad = (ang - 90) * Math.PI / 180;
    function at(len, turn) { var a = rad + turn * Math.PI / 180; return [+(x + Math.cos(a) * len).toFixed(1), +(y + Math.sin(a) * len).toFixed(1)]; }
    function finger(len, turn) { var e = at(len, turn), d = 'M' + x + ' ' + y + 'L' + e[0] + ' ' + e[1]; return '<path d="' + d + '" stroke="' + INK + '" stroke-width="' + (r * 0.55 + 4.5) + '" stroke-linecap="round"/><path d="' + d + '" stroke="' + skin + '" stroke-width="' + r * 0.55 + '" stroke-linecap="round"/>'; }
    if (kind === 'open') { out += finger(r * 2.05, -38) + finger(r * 2.35, -13) + finger(r * 2.35, 12) + finger(r * 2.05, 36) + finger(r * 1.8, flip ? 84 : -84); }
    if (kind === 'point') out += finger(r * 2.3, 0);
    if (kind === 'thumb') out += fkLimb([[x, y - r * 0.3], [x, y - r * 1.9]], r * 0.7, skin);
    out += fkShape(fkC(x, y, r * (kind === 'open' ? 1.2 : 1.05)), skin, 2, 2);
    if (kind === 'thumb') out += fkLine('M' + (x - r * 0.4) + ' ' + (y + r * 0.05) + 'H' + (x + r * 0.55) + 'M' + (x - r * 0.4) + ' ' + (y + r * 0.45) + 'H' + (x + r * 0.5), 2);
    return out;
  }
  /* where a person's head, shoulders and hips are, and the outline of their body */
  function fkBody(x, gy, o) {
    var A = o.size !== 'child', tw = o.tw || (A ? 58 : 44), hw = o.hw || (A ? 50 : 40);
    var headY = A ? gy - 184 : gy - 120, shY = A ? gy - 142 : gy - 86, hipY = A ? gy - 80 : gy - 44;
    if (o.grow) { headY -= o.grow; shY -= o.grow; hipY -= Math.round(o.grow * 0.6); }
    if (o.sitDrop) { headY += o.sitDrop; shY += o.sitDrop; hipY += o.sitDrop; }
    if (o.lift) { headY -= o.lift; shY -= o.lift; hipY -= o.lift; }
    var body = 'M' + (x - tw / 2) + ' ' + (shY + 14) + 'Q' + (x - tw / 2) + ' ' + shY + ' ' + (x - tw / 2 + 14) + ' ' + shY + 'H' + (x + tw / 2 - 14) + 'Q' + (x + tw / 2) + ' ' + shY + ' ' + (x + tw / 2) + ' ' + (shY + 14);
    if (o.dress) body += 'L' + (x + tw / 2 + 14) + ' ' + (hipY + (A ? 42 : 22)) + 'Q' + x + ' ' + (hipY + (A ? 50 : 28)) + ' ' + (x - tw / 2 - 14) + ' ' + (hipY + (A ? 42 : 22)) + 'Z';
    else body += 'L' + (x + hw / 2) + ' ' + (hipY + 4) + 'Q' + x + ' ' + (hipY + 10) + ' ' + (x - hw / 2) + ' ' + (hipY + 4) + 'Z';
    return { tw: tw, headY: headY, shY: shY, hipY: hipY, d: body };
  }
  /* one arm: k = 0 is the arm on the viewer's left, 1 on the right; a = [elbow, hand] or [elbow, hand, 'open' | 'point' | 'thumb'].
     fkPerson draws both arms; a picture calls this itself for an arm that goes in front of something */
  function fkArm(x, gy, o, k, a) {
    var A = o.size !== 'child', B = fkBody(x, gy, o), col = o.sleeve || o.top || BLUE;
    var pts = a.filter(function (p) { return typeof p !== 'string'; }), kind = a.filter(function (p) { return typeof p === 'string'; })[0];
    var s = [x + (k ? 1 : -1) * (B.tw / 2 - 7), B.shY + 10], e = pts.length > 1 ? pts[0] : null, hd = pts[pts.length - 1];
    var w0 = o.aw || (A ? 7.5 : 6.5), w1 = o.aw ? o.aw * 0.8 : A ? 5.8 : 5, L = [], R = [], n = 10, i, t, u, p, d, l, w;
    if (!e) e = [(s[0] + hd[0]) / 2, (s[1] + hd[1]) / 2];
    /* a smooth curve that bends at the elbow, with an edge on each side of it */
    var c1 = [s[0] + (e[0] - s[0]) * 0.76, s[1] + (e[1] - s[1]) * 0.76], c2 = [hd[0] + (e[0] - hd[0]) * 0.76, hd[1] + (e[1] - hd[1]) * 0.76];
    function at(j) { return u * u * u * s[j] + 3 * u * u * t * c1[j] + 3 * u * t * t * c2[j] + t * t * t * hd[j]; }
    function slope(j) { return u * u * (c1[j] - s[j]) + 2 * u * t * (c2[j] - c1[j]) + t * t * (hd[j] - c2[j]); }
    for (i = 0; i <= n; i++) {
      t = i / n; u = 1 - t; p = [at(0), at(1)]; d = [slope(0), slope(1)]; l = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1; w = w0 + (w1 - w0) * t;
      L.push((p[0] - d[1] / l * w).toFixed(1) + ' ' + (p[1] + d[0] / l * w).toFixed(1));
      R.unshift((p[0] + d[1] / l * w).toFixed(1) + ' ' + (p[1] - d[0] / l * w).toFixed(1));
    }
    var arm = 'M' + L.join('L') + 'A' + w1 + ' ' + w1 + ' 0 0 0 ' + R.join('L') + 'A' + w0 + ' ' + w0 + ' 0 0 0 ' + L[0] + 'Z';
    var out = '<path d="' + arm + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>';
    /* rub out the line where the sleeve meets the body, then put back the edge of the shoulder */
    if (col === (o.top || BLUE)) {
      var id = 'fk' + (++FKN), spot = fkC(s[0], s[1], w0 + 5);
      out += '<clipPath id="' + id + '"><path d="' + B.d + '"/></clipPath><path clip-path="url(#' + id + ')" d="' + spot + '" fill="' + col + '"/>' +
        '<clipPath id="' + id + 's"><path d="' + spot + '"/></clipPath><g clip-path="url(#' + id + 's)">' + fkOut(B.d) + '</g>';
      /* small shoulders sit close to the neck, so tidy the neckline too */
      if (!A && !o.scarf) { var nk = 'M' + (x - 8) + ' ' + (B.shY - 1) + 'V' + (B.shY + 4) + 'Q' + x + ' ' + (B.shY + 9) + ' ' + (x + 8) + ' ' + (B.shY + 4) + 'V' + (B.shY - 1); out += fkFlat(nk, o.skin || FK_SKIN) + fkOut(nk); }
    }
    out += '<path d="' + arm + '" fill="' + col + '"/>';
    var ang = Math.atan2(hd[1] - e[1], hd[0] - e[0]) * 180 / Math.PI + 90, skin = o.hands || o.skin;
    var hr = o.handR || (A ? 8 : 7);
    return out + (kind ? fkHandDo(hd[0], hd[1], hr, ang, kind, k, skin) : fkHand(hd[0], hd[1], hr, skin));
  }
  /* a whole person standing on the ground at gy (an adult is about 214 tall).
     o: { top, bottom, dress, collar, buttons, zip, shoes, arms: [[elbow, hand], [elbow, hand]] (viewer's left first), legs, noLegs, sitDrop, head options }
     build: { grow: taller or (negative) shorter, tw: shoulder width, hw: hip width, aw: arm, lw: leg, legX, neck, handR, shoe: [rx, ry] } */
  function fkPerson(x, gy, o) {
    var A = o.size !== 'child', B = fkBody(x, gy, o);
    var r = A ? 30 : 28, tw = B.tw, headY = B.headY, shY = B.shY, hipY = B.hipY, body = B.d;
    if (o.lift) gy -= o.lift;
    var lw = o.lw || (A ? 19 : 15), legX = o.legX || (A ? 12 : 9), nw = o.neck || 8, out = '';
    var shoes = o.shoes || '#3A3F5C';
    /* legs and shoes */
    if (!o.noLegs) {
      var legs = o.legs || [[[x - legX, hipY], [x - legX, gy - 10]], [[x + legX, hipY], [x + legX, gy - 10]]];
      legs.forEach(function (leg, k) {
        out += fkLimb(leg, lw, o.shorts ? (o.skin || FK_SKIN) : o.legCol || o.bottom || '#3D5AA8');
        if (o.shorts) out += fkLimb([leg[0], [leg[0][0] + (leg[1][0] - leg[0][0]) * 0.35, leg[0][1] + (leg[1][1] - leg[0][1]) * 0.35]], lw + 4, o.bottom);
        var f = leg[leg.length - 1];
        out += fkShape(fkE(f[0] + (k ? 5 : -5), f[1] + 3, o.shoe ? o.shoe[0] : A ? 14 : 11, o.shoe ? o.shoe[1] : A ? 8 : 7), shoes, 2, 2);
      });
    }
    /* body */
    if (FK_HAIR[o.hair || 'short'].back && o.hat !== 'hood') out += fkShape('M' + fkU(x + (o.tilt || 0), headY, r, FK_HAIR[o.hair].back), o.hairCol, 4, 3);
    if (o.hat === 'hood') out += fkShape(fkE(x + (o.tilt || 0), headY - r * 0.06, r * 1.28, r * 1.26), fkDark(o.top, 0.9), 3, 3);
    out += fkShape(body, o.top || BLUE, 6, 4);
    if (o.stripes) for (var sx0 = -1; sx0 <= 1; sx0++) out += fkLine('M' + (x + sx0 * tw * 0.26) + ' ' + (shY + 6) + 'V' + (hipY + 4), 4, o.stripes);
    if (o.zip) out += fkLine('M' + x + ' ' + (shY + 6) + 'V' + (hipY + (o.dress ? (A ? 44 : 26) : 6)), 3) + fkFlat(fkC(x - 8, shY + 26, 3), INK) + fkFlat(fkC(x - 8, shY + 46, 3), INK);
    if (o.collar) out += fkLine('M' + (x - 10) + ' ' + (shY + 2) + 'Q' + x + ' ' + (shY + 12) + ' ' + (x + 10) + ' ' + (shY + 2), 3);
    if (o.buttons) out += fkLine('M' + x + ' ' + (shY + 4) + 'V' + (hipY + 2), 3) + fkFlat(fkC(x + 6, shY + 20, 2.6), INK) + fkFlat(fkC(x + 6, shY + 36, 2.6), INK) + fkFlat(fkC(x + 6, shY + 52, 2.6), INK);
    /* neck and head */
    out += fkShape('M' + (x - nw) + ' ' + (headY + r * 0.7) + 'V' + (shY + 4) + 'Q' + x + ' ' + (shY + 9) + ' ' + (x + nw) + ' ' + (shY + 4) + 'V' + (headY + r * 0.7) + 'Z', o.skin || FK_SKIN, 3, 0);
    var ho = { noBack: true }; for (var k in o) ho[k] = o[k];
    out += fkHead(x + (o.tilt || 0), headY, r, ho);
    /* a scarf: its tail hangs under the arms, the band round the neck goes over the shoulders */
    var band = o.scarf ? fkShape('M' + (x - tw * 0.42) + ' ' + (shY - 6) + 'Q' + x + ' ' + (shY + 4) + ' ' + (x + tw * 0.42) + ' ' + (shY - 6) + 'L' + (x + tw * 0.44) + ' ' + (shY + 8) + 'Q' + x + ' ' + (shY + 18) + ' ' + (x - tw * 0.44) + ' ' + (shY + 8) + 'Z', o.scarf, 2, 2) : '';
    if (o.scarf) out += fkShape('M' + (x + 4) + ' ' + (shY + 8) + 'L' + (x + 16) + ' ' + (shY + 8) + 'L' + (x + 18) + ' ' + (shY + 40) + 'L' + (x + 6) + ' ' + (shY + 40) + 'Z', o.scarf, 2, 2);
    /* arms: [elbow, hand] or [elbow, hand, 'open' | 'point' | 'thumb'] */
    var arms = o.arms || [[[x - tw / 2 - 6, shY + 34], [x - tw / 2 - 8, hipY + 4]], [[x + tw / 2 + 6, shY + 34], [x + tw / 2 + 8, hipY + 4]]];
    /* an arm that reaches across the body goes on top of the other one */
    var hand0 = arms[0] && arms[0].filter(function (p) { return typeof p !== 'string'; }).pop();
    (hand0 && hand0[0] > x + 4 ? [1, 0] : [0, 1]).forEach(function (k) { if (arms[k]) out += fkArm(x, o.lift ? gy + o.lift : gy, o, k, arms[k]); });
    if (o.scarf) out += band;
    return out;
  }
  /* the room behind a picture (or with o.garden, outdoors). It runs far past the edges, so it fills the whole picture box */
  function fkRoom(o) {
    o = o || {};
    var out = '<g class="fk-room">';
    /* outdoors: a garden, or with o.snow a snowy one, o.rain a grey day, o.road a road along the bottom */
    if (o.garden) {
      var sky = o.rain ? '#D5DEEC' : o.snow ? '#E3F2FF' : '#D8F0FF', hill = o.snow ? '#FFFFFF' : '#BFE6A8', lawn = o.snow ? '#EEF4FB' : '#A6DB8E';
      out += '<rect x="-400" y="-400" width="1120" height="1040" fill="' + sky + '"/>' + (o.rain || o.sun === false ? '' : '<circle cx="' + (o.sunX || 270) + '" cy="40" r="20" fill="#FFE08A"/>') +
        '<path d="M-400 172Q-120 150 0 170Q80 150 160 168Q240 186 320 160Q520 140 720 170V640H-400Z" fill="' + hill + '"' + (o.snow ? ' stroke="#DCE6F2" stroke-width="3"' : '') + '/><path d="M-400 198Q-100 186 0 196Q100 186 200 196Q260 202 320 194Q520 184 720 198V640H-400Z" fill="' + lawn + '"/>' +
        (o.rain ? '' : '<ellipse cx="60" cy="40" rx="30" ry="12" fill="#FFFFFF"/><ellipse cx="84" cy="32" rx="20" ry="12" fill="#FFFFFF"/>');
      if (o.road) out += '<rect x="-400" y="' + o.road + '" width="1120" height="' + (o.roadH || 46) + '" fill="#8C94AE"/><path d="M-400 ' + (o.road + (o.roadH || 46) / 2) + 'H720" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="22 18"/>' +
        '<rect x="-400" y="' + (o.road + (o.roadH || 46)) + '" width="1120" height="640" fill="#E6E2DA"/><rect x="-400" y="' + (o.road + (o.roadH || 46)) + '" width="1120" height="7" fill="#C9C3B8"/>';
      return out + '</g>';
    }
    var wall = o.wall || '#FFF1DE', floor = o.floor || '#F2D4AE', fy = o.floorY || 196;
    out += '<rect x="-400" y="-400" width="1120" height="' + (fy + 400) + '" fill="' + wall + '"/><rect x="-400" y="' + fy + '" width="1120" height="' + (640 - fy) + '" fill="' + floor + '"/>';
    /* bathroom tiles on the lower wall */
    if (o.tiles) {
      out += '<rect x="-400" y="' + o.tiles + '" width="1120" height="' + (fy - o.tiles) + '" fill="#DDF0FB"/><path d="';
      for (var ty = o.tiles + 26; ty < fy; ty += 26) out += 'M-400 ' + ty + 'H720';
      for (var tx = -400; tx < 720; tx += 26) out += 'M' + tx + ' ' + o.tiles + 'V' + fy;
      out += '" stroke="#FFFFFF" stroke-width="3"/><path d="M-400 ' + o.tiles + 'H720" stroke="#B9DDF2" stroke-width="5"/>';
    }
    out += '<path d="M-400 ' + fy + 'H720" stroke="' + fkDark(floor, 0.85) + '" stroke-width="4"/>';
    if (o.window !== false) {
      var wx = o.windowX == null ? 24 : o.windowX, night = o.night;
      out += '<rect x="' + wx + '" y="26" width="70" height="80" rx="8" fill="' + (night ? '#2C3A78' : '#CDEBFF') + '" stroke="#FFFFFF" stroke-width="6"/>' +
        (night ? '<path d="M' + (wx + 46) + ' 36A11 11 0 1 0 ' + (wx + 58) + ' 54A9 9 0 0 1 ' + (wx + 46) + ' 36Z" fill="#FFE08A"/><circle cx="' + (wx + 16) + '" cy="40" r="2.5" fill="#FFFFFF"/><circle cx="' + (wx + 24) + '" cy="84" r="2" fill="#FFFFFF"/><circle cx="' + (wx + 54) + '" cy="90" r="2.5" fill="#FFFFFF"/>'
          : '<circle cx="' + (wx + 52) + '" cy="44" r="9" fill="#FFE08A"/>') +
        '<path d="M' + (wx + 35) + ' 26V106M' + wx + ' 66H' + (wx + 70) + '" stroke="#FFFFFF" stroke-width="5"/>';
    }
    if (o.frame) out += '<rect x="' + o.frame + '" y="34" width="44" height="36" rx="5" fill="#FFFFFF" stroke="#E7C9A2" stroke-width="5"/><path d="M' + (o.frame + 8) + ' 62L' + (o.frame + 20) + ' 48L' + (o.frame + 28) + ' 58L' + (o.frame + 34) + ' 52L' + (o.frame + 38) + ' 62Z" fill="#9FD8A8"/>';
    if (o.rug) out += '<ellipse cx="' + o.rug[0] + '" cy="216" rx="' + o.rug[1] + '" ry="16" fill="' + (o.rugCol || '#FFB8C8') + '"/>';
    return out + '</g>';
  }
  function fkShadow(x, gy, w) { return '<ellipse cx="' + x + '" cy="' + (gy + 2) + '" rx="' + w + '" ry="7" fill="rgba(27,37,89,.13)"/>'; }
  function fkSpark(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + fkShape('M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z', YELLOW, 1, 1) + '</g>'; }
  /* move (and scale) a group */
  function fkAt(x, y, s, inner) { return '<g transform="translate(' + x + ' ' + y + ')' + (s && s !== 1 ? ' scale(' + s + ')' : '') + '">' + inner + '</g>'; }
  /* draw a group bigger or smaller about a point on the ground */
  function fkZoom(s, cx, gy, inner) { return '<g transform="translate(' + cx + ' ' + gy + ') scale(' + s + ') translate(' + -cx + ' ' + -gy + ')">' + inner + '</g>'; }
  function fkR(x, y, w, h, r) {
    r = r || 0;
    return 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - r) + ' ' + (y + h) +
      'H' + (x + r) + 'Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Z';
  }
  function fkBox(x, y, w, h, fill, r) { return fkShape(fkR(x, y, w, h, r), fill, 4, 3); }
  /* a speech bubble with a few words in it; its tail points to tx, ty */
  function fkSpeech(x, y, w, words, tx, ty) {
    var h = 42, bx = Math.max(x + 16, Math.min(x + w - 36, tx - 10)), by = y + h - 4;
    function lerp(a, b, t) { return +(a + (b - a) * t).toFixed(1); }
    return fkShape('M' + bx + ' ' + by + 'L' + tx + ' ' + ty + 'L' + (bx + 20) + ' ' + by + 'Z', '#FFE27A', 0, 0) + fkShape(fkR(x, y, w, h, 17), '#FFE27A', 0, 3) +
      fkFlat('M' + (bx + 3) + ' ' + (by - 5) + 'L' + (bx + 17) + ' ' + (by - 5) + 'L' + (lerp(bx + 20, tx, 0.3) - 3) + ' ' + lerp(by, ty, 0.3) + 'L' + (lerp(bx, tx, 0.3) + 3) + ' ' + lerp(by, ty, 0.3) + 'Z', '#FFE27A') +
      '<text x="' + (x + w / 2) + '" y="' + (y + h / 2) + '" dy=".36em" text-anchor="middle" font-family="Fredoka, Nunito, system-ui, sans-serif" font-weight="700" font-size="22" letter-spacing="1" fill="' + INK + '">' + words + '</text>';
  }
  function fkTable(x1, x2, y, fill) {
    fill = fill || WOOD;
    return fkBox(x1 + 14, y + 20, 13, 120, fkDark(fill, 0.8), 3) + fkBox(x2 - 27, y + 20, 13, 120, fkDark(fill, 0.8), 3) +
      fkShape(fkR(x1 + 6, y + 12, x2 - x1 - 12, 16, 3), fkDark(fill, 0.88), 0, 3) + fkShape(fkR(x1, y, x2 - x1, 16, 7), fill, 0, 4);
  }
  function fkPlate(x, y, rx) { return fkShape(fkE(x, y, rx, rx * 0.26), FK_WHITE, 0, -3) + '<ellipse cx="' + x + '" cy="' + (y - 1) + '" rx="' + rx * 0.66 + '" ry="' + rx * 0.15 + '" fill="none" stroke="#D5DDEE" stroke-width="3"/>'; }
  function fkTimer(x, top, h) {
    var m = top + h / 2, b = top + h, gl = 'M' + (x - 30) + ' ' + (top + 12) + 'Q' + (x - 30) + ' ' + (m - 14) + ' ' + (x - 5) + ' ' + m + 'Q' + (x - 30) + ' ' + (m + 14) + ' ' + (x - 30) + ' ' + (b - 12) + 'H' + (x + 30) + 'Q' + (x + 30) + ' ' + (m + 14) + ' ' + (x + 5) + ' ' + m + 'Q' + (x + 30) + ' ' + (m - 14) + ' ' + (x + 30) + ' ' + (top + 12) + 'Z';
    return fkShape(gl, '#EAF7FF', 0, 0) + fkFlat('M' + (x - 20) + ' ' + (m - 22) + 'H' + (x + 20) + 'L' + x + ' ' + (m - 2) + 'Z', YELLOW) + fkLine('M' + x + ' ' + m + 'V' + (b - 30), 3, GOLD) +
      fkFlat('M' + (x - 27) + ' ' + (b - 13) + 'Q' + x + ' ' + (b - 40) + ' ' + (x + 27) + ' ' + (b - 13) + 'Z', YELLOW) + fkOut(gl) + fkLine('M' + (x - 18) + ' ' + (top + 22) + 'V' + (m - 26), 4, 'rgba(255,255,255,.9)') +
      fkBox(x - 38, top, 76, 14, WOOD, 6) + fkBox(x - 38, b - 14, 76, 14, WOOD, 6);
  }
  function fkCat(x, gy, eyes) {
    var c = '#F2A649';
    return fkLimb([[x + 26, gy - 6], [x + 62, gy - 10], [x + 52, gy - 52]], 12, c) +
      fkShape('M' + (x - 34) + ' ' + gy + 'Q' + (x - 40) + ' ' + (gy - 62) + ' ' + x + ' ' + (gy - 66) + 'Q' + (x + 40) + ' ' + (gy - 62) + ' ' + (x + 34) + ' ' + gy + 'Z', c, 5, 4) +
      fkShape(fkE(x - 14, gy - 4, 12, 7), c, 2, 2) + fkShape(fkE(x + 14, gy - 4, 12, 7), c, 2, 2) + fkFlat('M' + (x - 14) + ' ' + (gy - 44) + 'Q' + x + ' ' + (gy - 30) + ' ' + (x + 14) + ' ' + (gy - 44) + 'Q' + x + ' ' + (gy - 12) + ' ' + (x - 14) + ' ' + (gy - 44) + 'Z', '#FFE3BF') +
      fkShape('M' + (x - 26) + ' ' + (gy - 84) + 'L' + (x - 24) + ' ' + (gy - 122) + 'L' + (x - 4) + ' ' + (gy - 100) + 'Z', c, 2, 2) + fkShape('M' + (x + 26) + ' ' + (gy - 84) + 'L' + (x + 24) + ' ' + (gy - 122) + 'L' + (x + 4) + ' ' + (gy - 100) + 'Z', c, 2, 2) +
      fkShape(fkE(x, gy - 86, 30, 26), c, 4, 3) + fkFlat('M' + (x - 6) + ' ' + (gy - 110) + 'L' + x + ' ' + (gy - 96) + 'L' + (x + 6) + ' ' + (gy - 110) + 'Z', fkDark(c, 0.8)) +
      (eyes === 'open' ? fkFlat(fkE(x - 11, gy - 90, 3.5, 4.5), INK) + fkFlat(fkE(x + 11, gy - 90, 3.5, 4.5), INK) : fkLine('M' + (x - 16) + ' ' + (gy - 89) + 'q5 -6 10 0M' + (x + 6) + ' ' + (gy - 89) + 'q5 -6 10 0', 3)) +
      fkFlat('M' + (x - 4) + ' ' + (gy - 80) + 'H' + (x + 4) + 'L' + x + ' ' + (gy - 76) + 'Z', '#FF8FA3') + fkLine('M' + (x - 5) + ' ' + (gy - 72) + 'q5 4 5 -3q0 7 5 3', 2.5) +
      fkLine('M' + (x - 16) + ' ' + (gy - 80) + 'H' + (x - 34) + 'M' + (x - 16) + ' ' + (gy - 75) + 'L' + (x - 32) + ' ' + (gy - 70) + 'M' + (x + 16) + ' ' + (gy - 80) + 'H' + (x + 34) + 'M' + (x + 16) + ' ' + (gy - 75) + 'L' + (x + 32) + ' ' + (gy - 70), 2);
  }
  function fkDoor(x, y, w, h, fill) {
    return fkBox(x - 7, y - 7, w + 14, h + 7, '#EAD8BF', 4) + fkBox(x, y, w, h, fill, 3) + fkShape(fkR(x + 12, y + 14, w - 24, h * 0.36, 5), fkDark(fill, 0.92), -2, -2) + fkShape(fkR(x + 12, y + h * 0.5 + 6, w - 24, h * 0.4, 5), fkDark(fill, 0.92), -2, -2) +
      fkShape(fkC(x + w - 13, y + h * 0.5, 6), YELLOW, 1, 1);
  }
  function fkDrop(x, y, s, fill) { return fkAt(x, y, s, fkShape('M0 -14C-9 -2 -10 4 -10 7C-10 13 -5 16 0 16C5 16 10 13 10 7C10 4 9 -2 0 -14Z', fill || '#7CCBFF', 2, 2)); }
  function fkHeart(x, y, s) { return fkAt(x, y, s, fkShape('M0 16C-26 0 -22 -20 -10 -20C-4 -20 -1 -16 0 -12C1 -16 4 -20 10 -20C22 -20 26 0 0 16Z', '#FF6B8F', 2, 3)); }
  function fkChair(x, seatY, fill) {
    fill = fill || '#5CB8E6';
    return fkBox(x - 32, seatY - 74, 64, 72, fill, 10) + fkBox(x - 28, seatY + 8, 9, 214 - seatY, fkDark(fill, 0.8), 3) + fkBox(x + 19, seatY + 8, 9, 214 - seatY, fkDark(fill, 0.8), 3) + fkBox(x - 38, seatY - 4, 76, 14, fill, 6);
  }
  function fkWallClock(x, y) { return fkShape(fkC(x, y, 22), FK_WHITE, 2, 2) + fkLine('M' + x + ' ' + y + 'V' + (y - 13) + 'M' + x + ' ' + y + 'L' + (x + 9) + ' ' + (y + 5), 3.5) + fkFlat(fkC(x, y, 2.5), INK); }
  function fkPaperBall(x, y) { return fkShape(fkC(x, y, 12), FK_WHITE, 2, 2) + fkLine('M' + (x - 7) + ' ' + (y - 3) + 'l6 3l-2 6M' + (x + 2) + ' ' + (y - 8) + 'l3 6l5 1', 2); }
  /* a dotted arrow: its path, where its tip is, and the tip's turn in degrees (0 points down) */
  function fkArrow(d, tip, turn) {
    return '<path d="' + d + '" fill="none" stroke="' + GOLD + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10"/>' +
      fkAt(tip[0], tip[1], 1, '<path d="M0 0L-9 -16H9Z" transform="rotate(' + turn + ')" fill="' + GOLD + '" stroke="' + GOLD + '" stroke-width="3" stroke-linejoin="round"/>');
  }
  function fkTree(x, gy) {
    var blobs = [[x - 34, gy - 132, 38], [x + 34, gy - 136, 38], [x, gy - 166, 44], [x, gy - 120, 36]], out = fkBox(x - 13, gy - 120, 26, 120, '#A0703F', 6);
    blobs.forEach(function (b) { out += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="none" stroke="' + INK + '" stroke-width="7"/>'; });
    blobs.forEach(function (b) { out += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#5CC46B"/>'; });
    out += '<circle cx="' + (x + 20) + '" cy="' + (gy - 118) + '" r="30" fill="#4AAE5A"/><circle cx="' + (x - 18) + '" cy="' + (gy - 176) + '" r="16" fill="#79D487"/>';
    return out;
  }
  function fkCup(x, y, juice) {
    return fkShape('M' + (x - 15) + ' ' + (y - 40) + 'H' + (x + 15) + 'L' + (x + 12) + ' ' + y + 'H' + (x - 12) + 'Z', '#E8F4FF', 0, 0) +
      (juice ? fkFlat('M' + (x - 13.2) + ' ' + (y - 24) + 'H' + (x + 13.2) + 'L' + (x + 11.5) + ' ' + (y - 2) + 'H' + (x - 11.5) + 'Z', juice) : '') + fkOut('M' + (x - 15) + ' ' + (y - 40) + 'H' + (x + 15) + 'L' + (x + 12) + ' ' + y + 'H' + (x - 12) + 'Z') +
      fkLine('M' + (x - 9) + ' ' + (y - 34) + 'l2 22', 3, 'rgba(255,255,255,.9)');
  }
  function fkCar(x, gy, s, fill, inWin, open) {
    var id = 'fw' + (++FKN), win = 'M-28 -96H-4V-72H-50ZM8 -96H30L54 -72H8Z';
    return fkAt(x, gy, s, fkShape('M-100 -26V-52Q-100 -64 -86 -66L-58 -70L-32 -104H34L64 -70L92 -64Q104 -60 104 -46V-26Z', fill || RED, 5, 4) +
      '<path d="' + win + '" fill="#CDEBFF"/><clipPath id="' + id + '"><path d="' + win + '"/></clipPath><g clip-path="url(#' + id + ')">' + (inWin || '') + '</g>' + fkOut(win, 3) +
      (open ? fkShape('M2 -72H-60L-74 -26H2Z', fkDark(fill || RED, 0.78), 0, 0) : fkOut('M2 -72V-30', 3) + fkLine('M-10 -60h-10', 4)) +
      fkShape(fkE(100, -50, 5, 7), YELLOW, 1, 1) + fkShape(fkE(-98, -46, 4, 6), RED, 1, 1) +
      fkShape(fkC(-58, -24, 20), '#3A3F5C', 2, 2) + fkFlat(fkC(-58, -24, 8), '#C9D3EA') + fkShape(fkC(60, -24, 20), '#3A3F5C', 2, 2) + fkFlat(fkC(60, -24, 8), '#C9D3EA'));
  }
  function fkBook(x, y, w, h, fill) { return fkBox(x, y, w, h, fill, 3) + fkFlat('M' + (x + w - 7) + ' ' + (y + 3) + 'h4v' + (h - 6) + 'h-4Z', 'rgba(255,255,255,.8)'); }
  function fkShelf(x, y, w, h) {
    var out = fkBox(x, y, w, h, '#C9955A', 6), cols = [RED, YELLOW, '#7CC8FF', GREEN, PINK, ORANGE, BLUE, TEAL], n = 0;
    [y + 12, y + h / 2 + 4].forEach(function (top) {
      out += fkFlat('M' + (x + 8) + ' ' + top + 'h' + (w - 16) + 'v' + (h / 2 - 20) + 'h' + -(w - 16) + 'Z', '#8B5A2B');
      for (var bx = x + 12; bx < x + w - 24; bx += 17) out += fkBook(bx, top + 8 + (n % 3) * 3, 14, h / 2 - 32 - (n % 3) * 3, cols[n++ % cols.length]);
    });
    return out;
  }
  function fkSofa(x, gy, w, fill) {
    fill = fill || '#7C9CFF';
    return fkBox(x - w / 2 + 10, gy - 112, w - 20, 80, fill, 18) + fkBox(x - w / 2 + 24, gy - 48, w - 48, 34, fkDark(fill, 0.92), 10) + fkBox(x - w / 2, gy - 70, 34, 62, fill, 14) + fkBox(x + w / 2 - 34, gy - 70, 34, 62, fill, 14) +
      fkBox(x - w / 2 + 10, gy - 12, 10, 12, '#8B5A2B', 2) + fkBox(x + w / 2 - 20, gy - 12, 10, 12, '#8B5A2B', 2);
  }
  function fkEnvelope(x, y, s) { return fkAt(x, y, s || 1, fkBox(-24, -16, 48, 32, FK_WHITE, 3) + fkLine('M-22 -14L0 2L22 -14', 3) + fkHeart(10, 6, 0.3)); }
  function fkCardBox(x, y, w, h) { return fkBox(x, y, w, h, '#E8A25A', 6) + fkLine('M' + (x + w / 2) + ' ' + (y + 4) + 'V' + (y + 16), 3, fkDark('#E8A25A', 0.75)); }

  /* a short label that can be read on a phone (size 15 is about 15px on screen) */
  function label(x, y, words, size, colour, anchor) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="' + FONT + '" font-weight="600" font-size="' + (size || 16) + '" fill="' + (colour || INK) + '">' + words + '</text>';
  }
  /* a straight two-headed arrow, for showing a height or a width */
  function sizeArrow(x1, y1, x2, y2, colour) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 8;
    function tip(x, y, t) { return 'M' + (x + Math.cos(t + 2.5) * h).toFixed(1) + ' ' + (y + Math.sin(t + 2.5) * h).toFixed(1) + 'L' + x + ' ' + y + 'L' + (x + Math.cos(t - 2.5) * h).toFixed(1) + ' ' + (y + Math.sin(t - 2.5) * h).toFixed(1); }
    return fkLine('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + tip(x2, y2, a) + tip(x1, y1, a + Math.PI), 4, colour || INK);
  }

  /* ---- People: the same adults on every card. who('sara', { mouth: 'laugh' }) gives a look to pass to fkPerson ---- */
  var PEOPLE = {
    sara: { top: TEAL, bottom: '#3D5AA8', hair: 'long', hairCol: '#3B2A20', shoes: '#7A3B52' },
    ali: { top: BLUE, bottom: '#4A4E69', hair: 'short', hairCol: '#3B2A20', beard: true, collar: true },
    maya: { top: ORANGE, bottom: '#56607F', hair: 'bun', hairCol: '#1E1A2E', skin: '#8D5A3B', shoes: '#E8463E' },
    sam: { top: GREEN, bottom: '#56607F', hair: 'short', hairCol: '#1E1A2E', skin: '#C68B59', shoes: '#3A3F5C' },
    ruth: { top: GRAPE, dress: true, legCol: '#E9C3A0', hair: 'bun', hairCol: '#D9DDE6', glasses: true, shoes: '#6B4A8C' },
    omar: { top: '#6B7599', bottom: '#8A6B4E', hair: 'bald', hairCol: '#D9DDE6', glasses: true, moustache: '#D9DDE6', buttons: true }
  };
  function who(name, extra) { var o = {}, k; for (k in PEOPLE[name]) o[k] = PEOPLE[name][k]; for (k in extra) o[k] = extra[k]; return o; }

  /* ---- Two ways to put several drawings in one picture ----
     Each drawing is made in its own 200 x 240 box, with the ground at about y = 214. */
  function panel(x, y, w, h, inner, fill, vb) {
    var id = 'pn' + (++FKN), d = fkR(x, y, w, h, 14);
    return fkFlat(d, fill || '#FFFFFF') + '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' +
      '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="' + (vb || '0 0 200 240') + '">' + inner + '</svg></g>' + fkOut(d, 3);
  }
  /* side by side: a word next to its opposite. o: { labels: [left, right], fills: [left, right] } */
  function pair(left, right, o) {
    o = o || {};
    var h = o.labels ? 196 : 224, f = o.fills || ['#FFFFFF', '#FFF6DC'];
    return panel(6, 8, 150, h, left, f[0]) + panel(164, 8, 150, h, right, f[1]) +
      (o.labels ? label(81, 228, o.labels[0], 17) + label(239, 228, o.labels[1], 17) : '');
  }
  /* steps: two or three drawings in order, numbered, for change over time or cause and effect */
  function steps(list, o) {
    o = o || {};
    var n = list.length, gap = 8, w = (308 - gap * (n - 1)) / n, h = Math.min(224, w * 1.6), y = (240 - h) / 2;
    return list.map(function (inner, k) {
      var x = 6 + k * (w + gap);
      return panel(x, y, w, h, inner, (o.fills || [])[k]) + fkFlat(fkC(x + 17, y + 17, 12), INK) + label(x + 17, y + 22.5, k + 1, 16, '#FFFFFF');
    }).join('');
  }

  /* ================= The pictures ================= */
  /* a king: his crown and moustache make him the same man in both halves of satire */
  function crown(x, y, s) {
    return fkAt(x, y, s, fkShape('M-20 0L-24 -24L-11 -13L0 -30L11 -13L24 -24L20 0Z', YELLOW, 2, 2) + fkFlat(fkC(0, -8, 3.5), RED) + fkFlat(fkC(-11, -6, 2.5), BLUE) + fkFlat(fkC(11, -6, 2.5), BLUE));
  }
  var KING = { hair: 'short', hairCol: '#8A5A34', moustache: '#8A5A34', skin: '#F6CBA4' };

  /* ---- Shorter ways to say the usual things. A person here is drawn about their own feet: arms and legs are given as
     [across, up] from there (shoulders at -132, hips at -80, head at -184), then placed at x, gy and made s times as big ---- */
  var UP = [[[-44, -158], [-46, -204]], [[44, -158], [46, -204]]], FOLD = [[[-42, -104], [10, -110]], [[42, -104], [-12, -100]]];
  var CHEEKS = [[[-48, -126], [-27, -166]], [[48, -126], [27, -166]]], LEFT = [[-35, -108], [-37, -76]], RIGHT = [[35, -108], [37, -76]];
  function man(x, gy, s, name, extra) { return fkAt(x, gy, s, fkShadow(0, 2, 34) + fkPerson(0, 0, who(name, extra))); }
  /* one more arm on top, for a hand that goes in front of something: k 0 is the viewer's left */
  function arm(x, gy, s, name, extra, k, a) { return fkAt(x, gy, s, fkArm(0, 0, who(name, extra), k, a)); }
  /* the same, sitting: the feet are on the ground at gy and the seat is about 53 * s above it */
  function sit(x, gy, s, name, extra) {
    var o = who(name, extra);
    o.legs = o.legs || [[[-13, -82], [-18, -32]], [[13, -82], [18, -32]]];
    return fkAt(x, gy + 27 * s, s, fkPerson(0, 0, o));
  }
  function plain(wall, floor, y) { return fkRoom({ window: false, wall: wall, floor: floor, floorY: y || 200 }); }
  function night(y) { return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#2C3A78"/>' + [[30, 30], [96, 18], [150, 62], [60, 78], [290, 24], [204, 26], [304, 92]].map(function (p) { return dot(p[0], p[1], 2.4, '#FFFFFF'); }).join('') + fkFlat('M-400 ' + y + 'Q-100 ' + (y - 16) + ' 60 ' + y + 'T320 ' + (y - 4) + 'T720 ' + y + 'V640H-400Z', '#44548F') + '</g>'; }
  function mark(x, y, text, size, colour) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="' + FONT + '" font-weight="700" font-size="' + size + '" fill="' + (colour || INK) + '" stroke="#FFFFFF" stroke-width="5" paint-order="stroke" stroke-linejoin="round">' + text + '</text>'; }
  /* a bubble with a drawing in it, made in its own space from 0 0 to w h; thought: small circles lead to tx ty */
  function bubble(x, y, w, h, tx, ty, inner, thought) {
    var ex = Math.max(x + 18, Math.min(x + w - 18, tx)), ey = ty > y + h ? y + h : Math.max(y + 14, Math.min(y + h - 14, ty));
    if (ty <= y + h) ex = tx < x ? x : x + w;
    var tail = thought ? fkShape(fkC(ex + (tx - ex) * 0.38, ey + (ty - ey) * 0.38, 6.5), '#FFFFFF', 1, 1) + fkShape(fkC(ex + (tx - ex) * 0.8, ey + (ty - ey) * 0.8, 4), '#FFFFFF', 1, 1) :
      fkShape(ty > y + h ? 'M' + (ex - 10) + ' ' + (ey - 3) + 'L' + tx + ' ' + ty + 'L' + (ex + 10) + ' ' + (ey - 3) + 'Z' : 'M' + (ex + (tx < x ? 3 : -3)) + ' ' + (ey - 9) + 'L' + tx + ' ' + ty + 'L' + (ex + (tx < x ? 3 : -3)) + ' ' + (ey + 9) + 'Z', '#FFFFFF', 0, 0);
    var b = fkR(x, y, w, h, Math.min(24, h / 2.4));
    return tail + fkFlat(b, '#FFFFFF') + fkOut(b) + (thought ? '' : fkLine(ty > y + h ? 'M' + (ex - 6) + ' ' + (y + h) + 'H' + (ex + 6) : 'M' + ex + ' ' + (ey - 5) + 'V' + (ey + 5), 5, '#FFFFFF')) + fkAt(x, y, 1, inner);
  }
  function page(x, y, w, h, n) {
    var out = fkBox(x, y, w, h, '#FFFFFF', 3), k;
    for (k = 0; k < n; k++) out += fkLine('M' + (x + w * 0.14) + ' ' + (y + h * (k + 1) / (n + 1)) + 'H' + (x + w * (k % 3 === 2 ? 0.6 : 0.86)), Math.max(2, h * 0.03), '#B9C3DC');
    return out;
  }
  function coin(x, y, r) { r = r || 9; return fkShape(fkC(x, y, r), YELLOW, 2, 2) + fkLine('M' + x + ' ' + (y - r * 0.4) + 'V' + (y + r * 0.4), 2.5, GOLD); }
  function moneyBag(x, y, s) { return fkAt(x, y, s, fkShape('M-12 -30Q-40 -4 -28 16Q-20 26 0 26Q20 26 28 16Q40 -4 12 -30Z', '#C98F52', 5, 4) + fkShape('M-12 -30L-18 -44Q0 -38 18 -44L12 -30Z', '#C98F52', 2, 2) + fkLine('M-13 -30H13', 5, RED) + mark(0, 13, '£', 30)); }
  function flame(x, y, s) { return fkAt(x, y, s, fkShape('M0 0C-24 0 -24 -22 -12 -36C-10 -26 -6 -24 -4 -26C-6 -40 2 -52 10 -58C8 -44 24 -34 22 -16C21 -4 12 0 0 0Z', ORANGE, 2, 2) + fkFlat('M0 -3C-12 -3 -12 -16 -4 -24C0 -16 4 -20 6 -28C14 -18 14 -4 0 -3Z', YELLOW)); }
  function bolt(x, y, s, turn) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (turn || 0) + ') scale(' + s + ')">' + fkShape('M4 -30L-16 4H-2L-8 30L16 -8H2L12 -30Z', YELLOW, 2, 2) + '</g>'; }
  function trophy(x, y, s) { return fkAt(x, y, s, fkLine('M-20 -44H-34Q-34 -20 -14 -18M20 -44H34Q34 -20 14 -18', 11) + fkLine('M-20 -44H-34Q-34 -20 -14 -18M20 -44H34Q34 -20 14 -18', 5, YELLOW) + fkShape('M-22 -54H22Q24 -14 6 -8V4H16V14H-16V4H-6V-8Q-24 -14 -22 -54Z', YELLOW, 4, 3)); }
  function cloud(x, y, s, fill) { return fkAt(x, y, s, fkShape('M-50 18Q-72 16 -66 -4Q-62 -20 -44 -16Q-38 -42 -10 -38Q8 -50 26 -32Q54 -38 56 -12Q74 -4 62 12Q58 18 48 18Z', fill || '#FFFFFF', 4, 6)); }
  function rain(x1, x2, y1, y2) { var d = '', x, y, k = 0; for (y = y1; y < y2; y += 30) for (x = x1 + (k++ % 2) * 14; x < x2; x += 28) d += 'M' + x + ' ' + y + 'l-5 14'; return fkLine(d, 3.5, '#5AA9E6'); }
  function phone(x, y, s, turn) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (turn || 0) + ') scale(' + (s || 1) + ')">' + fkBox(-9, -16, 18, 32, '#3A3F5C', 4) + fkFlat(fkR(-5.5, -11, 11, 21, 1), '#9FDCFF') + '</g>'; }
  function house(x, gy, s, wall, roof) { return fkAt(x, gy, s, fkBox(-34, -52, 68, 52, wall || '#FFE3BF', 2) + fkShape('M-44 -50L0 -92L44 -50Z', roof || RED, 4, 3) + fkBox(-9, -30, 18, 30, '#8B5A2B', 2) + fkBox(-28, -40, 14, 14, '#CDEBFF', 1) + fkBox(14, -40, 14, 14, '#CDEBFF', 1)); }
  /* a dog from the side, looking right; run: legs stretched */
  function dog(x, gy, s, run, c) {
    c = c || '#C98F52';
    var legs = run ? [[[-26, -24], [-46, -6]], [[-20, -24], [-32, -2]], [[22, -24], [40, -4]], [[26, -26], [52, -14]]] : [[[-26, -24], [-26, -4]], [[-14, -24], [-14, -4]], [[18, -24], [18, -4]], [[28, -24], [28, -4]]];
    return fkAt(x, gy, s, fkLimb([[-32, -40], [-48, -46], [-52, -66]], 7, c) + legs.map(function (l) { return fkLimb(l, 9, c); }).join('') + fkShape('M-38 -34Q-38 -52 -20 -52H20Q38 -52 38 -34Q38 -18 20 -18H-20Q-38 -18 -38 -34Z', c, 4, 4) +
      fkLimb([[28, -42], [36, -58]], 16, c) + fkShape('M22 -70Q24 -86 42 -86Q56 -86 58 -74Q74 -74 74 -64Q72 -54 56 -54H36Q22 -56 22 -70Z', c, 3, 3) + fkShape('M28 -84Q14 -84 14 -62Q22 -54 30 -62Q36 -74 34 -84Z', fkDark(c, 0.7), 2, 2) + dot(46, -73, 3) + fkShape(fkE(73, -69, 5, 4), INK, 0, 0) + fkLine('M66 -60Q58 -56 52 -60', 2.5) + fkLine('M24 -52L38 -44', 6, RED));
  }
  function bee(x, y, s) { return fkAt(x, y, s || 1, fkShape(fkE(-3, -9, 6, 8), '#E8F4FF', 1, 1) + fkShape(fkE(5, -9, 6, 8), '#E8F4FF', 1, 1) + fkShape(fkE(0, 0, 12, 8), YELLOW, 2, 2) + fkLine('M-3 -7V7M4 -7V7', 4)); }
  function suitcase(x, gy, s, fill) { return fkAt(x, gy, s, fkLine('M-12 -46V-56H12V-46', 6) + fkBox(-34, -46, 68, 46, fill || '#B5713A', 6) + fkLine('M-18 -45V-1M18 -45V-1', 4, fkDark(fill || '#B5713A', 0.7))); }
  /* things to wear, drawn on a head of radius 30 at x, y */
  function hat(x, y, s, fill, band) { return fkAt(x, y, s, fkShape('M-24 -14Q-22 -50 -8 -48Q0 -42 8 -48Q22 -50 24 -14Z', fill, 4, 3) + fkFlat('M-24 -22Q0 -14 24 -22L24.5 -13Q0 -5 -24.5 -13Z', band || RED) + fkShape('M-46 -12Q0 6 46 -12Q40 2 0 4Q-40 2 -46 -12Z', fill, 2, 2)); }
  function helmet(x, y, s) { return fkAt(x, y, s, fkShape('M-30 -8Q-30 -40 0 -40Q30 -40 30 -8Z', YELLOW, 5, 3) + fkShape('M-37 -10Q0 0 37 -10L35 -3Q0 7 -35 -3Z', YELLOW, 1, 1) + fkLine('M-6 -38V-16M6 -38V-16', 3, GOLD)); }
  function shades(x, y, s) { return fkAt(x, y, s, fkShape('M-23 -7H-2Q-2 9 -12 9Q-23 9 -23 -7ZM2 -7H23Q23 9 12 9Q2 9 2 -7Z', '#2B3152', 1, 1) + fkLine('M-29 -6H29', 4)); }
  function tie(x, y, s, fill, turn) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (turn || 0) + ') scale(' + s + ')">' + fkShape('M-6 0H6L4 9L9 40L0 50L-9 40L-4 9Z', fill, 2, 2) + '</g>'; }
  function flower(x, y, s, fill) { return fkAt(x, y, s, fkLine('M0 6V44', 5, '#2E8B57') + fkShape('M0 30Q16 28 18 16Q4 16 0 30Z', GREEN, 1, 1) + [0, 72, 144, 216, 288].map(function (t) { return '<g transform="rotate(' + t + ')">' + fkShape(fkE(0, -10, 7, 9), fill || RED, 1, 1) + '</g>'; }).join('') + fkShape(fkC(0, 0, 6), YELLOW, 1, 1)); }
  function bouquet(x, y, s) { return fkAt(x, y, s, flower(-18, -34, 0.9, PINK) + flower(18, -34, 0.9, YELLOW) + flower(0, -48, 1, RED) + fkShape('M-32 -18L32 -18L8 44H-8Z', '#E8F4FF', 4, 3) + fkLine('M-12 20H12', 6, PINK)); }
  function balloon(x, y, s, fill) { return fkAt(x, y, s, fkLine('M0 24Q8 44 0 66', 2.5) + fkShape('M0 24C-26 10 -22 -24 0 -24C22 -24 26 10 0 24Z', fill, 4, 3) + fkLine('M-8 -14Q-12 -8 -11 0', 3, 'rgba(255,255,255,.8)')); }
  function cake(x, gy, s) { return fkAt(x, gy, s, fkPlate(0, 0, 44) + fkBox(-32, -38, 64, 36, '#F6D9A8', 6) + fkShape('M-32 -26V-36Q-32 -42 -24 -42H24Q32 -42 32 -36V-26Q24 -16 16 -26Q8 -16 0 -26Q-8 -16 -16 -26Q-24 -16 -32 -26Z', PINK, 2, 2) + fkLine('M-14 -42V-56M14 -42V-56M0 -42V-58', 5, BLUE) + dot(-14, -61, 4, ORANGE) + dot(14, -61, 4, ORANGE) + dot(0, -63, 4, ORANGE)); }
  function notes(x, y, s, fill) { return fkAt(x, y, s, fkLine('M-10 14V-14L12 -20V8', 4, fill) + fkFlat(fkE(-15, 14, 7, 5), fill || INK) + fkFlat(fkE(7, 8, 7, 5), fill || INK)); }
  function sleep(x, y) { return label(x, y, 'z', 18) + label(x + 13, y - 13, 'z', 24) + label(x + 31, y - 29, 'Z', 32); }
  function lock(x, y, s) { return fkAt(x, y, s, fkLine('M-10 -4V-14Q-10 -26 0 -26Q10 -26 10 -14V-4', 10) + fkLine('M-10 -4V-14Q-10 -26 0 -26Q10 -26 10 -14V-4', 4.5, '#C9D3EA') + fkBox(-18, -6, 36, 30, YELLOW, 5) + dot(0, 6, 4) + fkLine('M0 6V14', 4)); }
  function ribbon(d, w, fill) { return fkLine(d, w + 6) + fkLine(d, w, fill || RED); }
  /* water or snow in front of somebody: a wavy top edge at y, down past the bottom */
  function wave(y, fill, edge) { var d = 'M-400 ' + y, x; for (x = -400; x < 720; x += 40) d += 'q10 -9 20 0t20 0'; return fkFlat(d + 'V640H-400Z', fill) + fkLine(d, 3.5, edge || INK); }
  function paperBits(list) { return list.map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="9" height="6" fill="' + [RED, BLUE, YELLOW, GREEN, PINK][(p[0] + p[1]) % 5] + '" transform="rotate(' + (p[0] * 7 % 90) + ' ' + p[0] + ' ' + p[1] + ')"/>'; }).join(''); }

  var PICTURES = {
    /* A king tells everyone to save water; the newspaper cartoon shows him in an overflowing bath, and the reader laughs. */
    satire: function () {
      var podium = fkBox(36, 176, 76, 70, WOOD, 5) + fkBox(28, 164, 92, 16, '#C9874A', 5) + fkDrop(74, 210, 1.1);
      var king = fkZoom(0.72, 74, 236, fkPerson(74, 236, { top: '#C93A5B', bottom: '#4A4E69', collar: true, hair: KING.hair, hairCol: KING.hairCol, moustache: KING.moustache, brows: 'cross', mouth: 'flat', noLegs: true,
        arms: [[[34, 176], [50, 158]], [[122, 132], [126, 92], 'point']] })) + crown(74, 85, 0.82);
      var paper = 'M154 82H308V250H154Z';
      /* the cartoon, drawn in the space 160-302 x 116-212 */
      var id = 'ct' + (++FKN), box = fkR(161, 114, 140, 96, 4);
      var water = '#7CCBFF';
      var cartoon = '<clipPath id="' + id + '"><path d="' + box + '"/></clipPath>' + fkFlat(box, '#FFF3C9') + '<g clip-path="url(#' + id + ')">' +
        fkFlat('M155 196Q172 188 190 196T226 196T262 196T310 196V214H155Z', water) + fkLine('M155 196Q172 188 190 196T226 196T262 196T310 196', 2.5) +
        /* two taps, both running */
        fkLimb([[172, 140], [172, 130], [186, 130]], 4, '#C9D3EA') + fkLine('M187 135V160', 6, water) +
        fkLimb([[290, 140], [290, 130], [276, 130]], 4, '#C9D3EA') + fkLine('M275 135V160', 6, water) +
        fkHead(231, 145, 16, { hair: 'short', hairCol: KING.hairCol, moustache: KING.moustache, eyes: 'happy', mouth: 'none' }) + crown(231, 132, 0.56) +
        /* the bath and the water over its edge */
        fkShape('M176 166H286Q284 198 266 200H196Q178 198 176 166Z', FK_WHITE, 4, 4) +
        fkFlat('M180 160H282V170H180Z', water) + fkLine('M176 160Q186 154 196 160T216 160T236 160T256 160T276 160L286 160', 2.5) +
        fkFlat('M196 164Q200 164 200 170V188Q196 194 192 188V170Z', water) + fkFlat('M262 164Q266 164 266 170V182Q262 188 258 182V170Z', water) +
        fkShape(fkC(205, 160, 7), '#FFFFFF', 1, 1) + fkShape(fkC(214, 163, 5), '#FFFFFF', 1, 1) + fkShape(fkC(254, 161, 6), '#FFFFFF', 1, 1) +
        '</g>' + fkOut(box, 2.5);
      var lines = fkLine('M162 221H226M162 231H226M236 221H300M236 231H300', 3, '#B9C3DC');
      return fkRoom({ window: false, wall: '#E6F1FF', floor: '#C9DDF5', floorY: 214 }) + king + podium + fkSpeech(5, 5, 148, 'Save water!', 104, 88) +
        /* the reader, behind the newspaper */
        '<g transform="translate(-3 0)">' + fkShape('M176 110Q176 80 204 78H258Q286 80 286 110V130H176Z', TEAL, 4, 3) + fkHead(231, 45, 27, { hair: 'bun', hairCol: '#1E1A2E', skin: '#C68B59', eyes: 'happy', mouth: 'laugh', brows: 'up' }) +
        fkShape(paper, '#FFFFFF', 3, 0) + label(231, 105, 'DAILY NEWS', 17) + cartoon + lines +
        fkHand(154, 150, 9, '#C68B59') + fkHand(308, 150, 9, '#C68B59') +
        fkLine('M188 30L177 22M186 48H173M276 30L288 22M278 48H292', 4, GOLD) + '</g>';
    },

    /* Asked to speak, she backs away from the microphone. */
    shied: function () {
      var mic = fkLimb([[136, 112], [146, 100]], 7, '#4A4E69') + fkShape(fkC(151, 93, 9), '#8D97B8', 2, 2);
      var host = who('sam', { top: ORANGE, collar: true, look: [6, 0], mouth: 'smile', brows: 'up', arms: [[[28, 108], [32, 138]], null] });
      var her = who('sara', { eyes: 'wide', look: [-6, 1], brows: 'worried', mouth: 'wavy', legs: [[[236, 138], [226, 174], [218, 206]], [[260, 138], [274, 172], [282, 204]]],
        arms: [[[208, 124], [204, 94], 'open'], [[288, 124], [274, 92], 'open']] });
      return fkRoom({ window: false, wall: '#FFE9D6', floor: '#E9B98A', floorY: 186 }) +
        fkZoom(0.95, 150, 216, fkShadow(62, 218, 30) + fkShadow(256, 218, 40) + fkPerson(62, 218, host) + mic + fkArm(62, 218, host, 1, [[110, 126], [136, 112]]) +
          '<g transform="rotate(9 256 218)">' + fkPerson(248, 218, her) + '</g>') +
        fkDrop(303, 62, 0.6) + fkDrop(212, 26, 0.55) +
        /* she is moving back, away from it */
        fkLine('M183 58Q176 74 178 92M171 50Q161 74 165 104', 4, GOLD) + fkArrow('M200 229H294', [309, 229], -90);
    },

    /* Short, broad and strong, next to a tall, thin man. */
    stocky: function () {
      var tall = who('ali', { beard: false, top: '#9FB3CC', bottom: '#7C88A8', hairCol: '#7A4A26', grow: 4, tw: 42, hw: 34, lw: 13, aw: 5.4, legX: 9, neck: 6, handR: 7, mouth: 'small', look: [5, 2], collar: false });
      var man = who('ali', { top: RED, grow: -40, tw: 96, hw: 82, lw: 25, aw: 12.5, neck: 15, handR: 10.5, shoe: [18, 11], collar: false, mouth: 'smile',
        legs: [[[180, 170], [179, 210]], [[220, 170], [221, 210]]], arms: [[[139, 150], [143, 180]], [[261, 150], [257, 180]]] });
      return fkRoom({ window: false, wall: '#EAF7F0', floor: '#CFE6D8', floorY: 204 }) +
        fkShadow(62, 224, 28) + fkPerson(62, 226, tall) + fkShadow(200, 224, 50) + fkPerson(200, 224, man) +
        sizeArrow(134, 26, 266, 26, GOLD) +
        sizeArrow(294, 54, 294, 222, GOLD);
    },
    /* ---- batch 2 ---- */
    shy: function () {
      return plain('#FFF1DE', '#F2D4AE', 196) + fkLine('M-20 14Q80 44 170 16T340 20', 3) + [[20, 24, RED], [62, 31, BLUE], [104, 28, YELLOW], [150, 20, GREEN], [200, 14, PINK], [250, 18, BLUE], [296, 22, RED]].map(function (b) { return fkShape('M' + (b[0] - 11) + ' ' + b[1] + 'H' + (b[0] + 11) + 'L' + b[0] + ' ' + (b[1] + 20) + 'Z', b[2], 1, 1); }).join('') +
        fkBox(4, 184, 30, 34, '#C9705A', 4) + fkShape('M19 186Q-14 150 0 116Q18 140 19 186ZM19 186Q20 130 34 104Q48 140 19 186Z', GREEN, 3, 3) +
        man(70, 224, 0.86, 'sara', { look: [0, 6], brows: 'worried', mouth: 'small', blush: 'hot', arms: [[[-34, -104], [-6, -86]], [[34, -104], [6, -84]]] }) +
        man(172, 212, 0.74, 'ali', { mouth: 'laugh', eyes: 'happy', look: [5, 0], arms: [LEFT, [[40, -112], [30, -140]]] }) + man(290, 212, 0.74, 'sam', { mouth: 'laugh', look: [-5, 0], arms: [[[-40, -112], [-28, -140]], RIGHT] }) + man(231, 218, 0.74, 'maya', { mouth: 'laugh', eyes: 'happy', arms: [[[-40, -112], [-30, -136], 'open'], [[40, -112], [30, -136], 'open']] });
    },
    hamstrung: function () {
      var wall = '', r, c;
      for (r = 0; r < 4; r++) for (c = 0; c < 4 - (r > 2 ? 2 : r > 1 ? 1 : 0); c++) wall += fkBox(196 + c * 32 + (r % 2) * 10, 202 - r * 21, 30, 19, '#D9725A', 2);
      return plain('#E6F1FF', '#D9C7A8', 200) + wall + man(100, 226, 1, 'sam', { top: ORANGE, brows: 'worried', mouth: 'frown', legs: [[[-9, -80], [-8, -10]], [[9, -80], [8, -10]]] }) + helmet(100, 38, 1) +
        ribbon('M60 104Q100 120 141 100', 9) + ribbon('M58 126Q100 142 142 122', 9) + ribbon('M58 148Q100 164 142 142', 9) + ribbon('M78 184Q100 192 124 178', 9) + ribbon('M76 206Q100 212 124 200Q156 192 160 216Q170 236 200 222', 9) + ribbon('M60 104Q34 92 30 66Q26 40 44 34', 9);
    },
    hamstring: function () {
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#D8F0FF"/><rect x="-400" y="176" width="1120" height="500" fill="#E08A62"/><path d="M-400 190H720M-400 226H720" stroke="#FFFFFF" stroke-width="5"/></g>' +
        /* the leg from the side: the back of it is on the left */
        fkShape('M118 60Q104 98 132 142Q116 172 134 206H168Q176 172 184 146Q206 110 206 60Z', '#C68B59', 6, 2) +
        fkShape('M126 72Q114 104 138 136L146 134Q160 104 150 72Z', '#FF5262', 5, 3) + fkLine('M134 80Q126 106 143 132M142 80Q140 108 145 130', 3, '#B92D3F') + fkLine('M184 124Q190 134 184 144', 3) +
        fkShape('M112 -6H212L216 68Q162 80 102 66Z', BLUE, 7, 4) + fkLine('M198 -4L202 70', 6, '#FFFFFF') +
        fkShape('M132 190H170V206Q196 208 206 220Q208 230 200 230H132Q126 210 132 190Z', '#FFFFFF', 4, 4) + fkLine('M130 224H206', 5, RED) + fkLine('M172 208L180 202M182 212L190 206', 3) +
        fkLine('M96 86L70 76M96 106H66M100 126L74 138', 6, RED) + bolt(46, 106, 0.8, 90);
    },
    dishevelled: function () {
      var neat = { hair: 'short', top: '#9FC4FF', collar: true, mouth: 'smile', bottom: '#4A4E69' };
      return pair(fkZoom(1, 100, 226, fkPerson(100, 226, who('ali', neat)) + tie(100, 88, 1, RED)),
        fkPerson(100, 226, who('ali', { top: '#9FC4FF', hair: 'messy', eyes: 'half', mouth: 'wavy', brows: 'worried', bottom: '#4A4E69' })) + tie(104, 90, 1, RED, 28) + fkShape('M108 146H136L132 178L122 166L112 180Z', '#9FC4FF', 3, 2) + fkLine('M84 98L92 92M78 116L86 122', 3) + fkShape('M124 14Q138 8 144 20Q132 28 124 14Z', GREEN, 1, 1) + fkLine('M56 26L46 18M62 12L56 2M152 34L162 28', 3.5));
    },
    vexed: function () {
      return plain('#EAF7F0', '#CFE6D8', 200) + '<rect x="176" y="-400" width="600" height="600" fill="#FFE3D2"/>' + fkBox(166, -20, 16, 262, '#C9A36F', 0) +
        man(82, 226, 0.98, 'maya', { brows: 'cross', eyes: 'shut', mouth: 'frown', arms: [[[-54, -140], [-31, -180]], [[54, -140], [31, -180]]] }) +
        man(250, 214, 0.86, 'sam', { mouth: 'laugh', eyes: 'happy', arms: [[[-50, -130], [-44, -166]], [[48, -112], [26, -98]]] }) + fkLine('M211 70L232 40M274 132L252 146', 6, '#8B5A2B') +
        fkBox(196, 148, 34, 26, RED, 4) + fkBox(272, 148, 34, 26, RED, 4) + fkShape(fkC(251, 190, 32), '#FFFFFF', 4, 4) + fkOut(fkC(251, 190, 25), 4) + fkLine('M198 118L188 110M194 136H184M302 118L312 110', 4, GOLD) +
        fkLine('M156 74Q146 92 156 110M144 66Q130 92 144 118', 5, RED) + fkLine('M44 18l8 9M62 8l4 11M118 18l-8 9M100 8l-4 11', 4, RED);
    },
    vex: function () {
      var cols = ['#7CC8FF', '#8FE0B0'], out = '', r, c;
      for (r = 0; r < 3; r++) for (c = 0; c < 4; c++) out += fkShape(fkR(168 + c * 34, 50 + r * 34, 34, 34, 1), r === 0 ? cols[0] : r === 1 && c % 2 ? '#A9DC3C' : cols[1], 1, 1);
      return plain('#E9E4FF', '#CFC4F2', 206) + man(86, 262, 1.08, 'ali', { noLegs: true, brows: 'cross', mouth: 'frown', look: [5, 0], arms: [[[-46, -150], [-30, -200]], [[44, -110], [58, -118]]] }) +
        fkBox(160, 42, 152, 118, '#FFFFFF', 4) + out + [[202, 84], [236, 84], [270, 84], [202, 118], [236, 118], [270, 118], [202, 60], [270, 60]].map(function (p) { return fkFlat(fkC(p[0], p[1], 6), '#FFFFFF') + fkOut(fkC(p[0], p[1], 6), 2); }).join('') +
        fkFlat(fkR(237, 85, 32, 32, 0), '#4A4E69') + fkTable(-20, 340, 176) + fkShape('M134 118H150Q148 104 160 106Q170 108 166 118H178V134Q192 132 190 144Q188 154 178 150V162H134Z', RED, 3, 3) + fkHand(140, 142, 9) +
        fkLine('M110 22q12 -16 20 0t-14 8t22 -18t8 22t18 -10', 4) + mark(252, 113, '?', 28, RED);
    },
    inadvertently: function () {
      var h = '#A27BFF';
      return plain('#FFF1DE', '#F2D4AE', 196) + fkSofa(108, 226, 208, '#5CB8E6') + fkShape('M52 178Q48 160 74 162H140Q168 160 164 178Q108 192 52 178Z', h, 3, 3) + fkFlat('M70 166H146V172H70Z', RED) +
        sit(108, 226, 0.94, 'ali', { look: [0, 5], mouth: 'smile', arms: [[[-46, -104], [-24, -112]], [[46, -104], [24, -112]]] }) +
        fkShape('M78 122L108 130L138 122V160L108 168L78 160Z', RED, 3, 3) + fkLine('M108 130V168', 3) + fkHand(80, 146, 7) + fkHand(136, 146, 7) + fkShape('M42 188Q58 176 70 184Q60 196 42 188ZM174 188Q158 176 146 184Q156 196 174 188Z', h, 2, 2) +
        man(268, 226, 0.92, 'maya', { eyes: 'wide', brows: 'up', mouth: 'O', look: [-6, 4], arms: CHEEKS }) + fkLine('M44 206L30 214M36 192L20 192M176 200L190 208', 4, GOLD);
    },
    inadvertent: function () {
      var f = '', x;
      for (x = 118; x < 330; x += 22) if (x < 150 || x > 210) f += fkShape('M' + x + ' 196V130L' + (x + 7) + ' 120L' + (x + 14) + ' 130V196Z', '#FFFFFF', 2, 2);
      return fkRoom({ garden: true }) + fkBox(112, 142, 52, 8, '#FFFFFF', 2) + fkBox(214, 142, 130, 8, '#FFFFFF', 2) + fkBox(112, 174, 52, 8, '#FFFFFF', 2) + fkBox(214, 174, 130, 8, '#FFFFFF', 2) + f +
        fkShape('M214 126L240 152V222L214 194Z', WOOD, 3, 3) + fkLine('M221 146V188M230 154V198', 3) +
        man(60, 228, 0.95, 'sara', { look: [-3, 6], mouth: 'smile', arms: [[[-42, -100], [-22, -118]], RIGHT] }) + phone(38, 112, 0.9, -10) + fkHand(40, 122, 7) +
        dog(186, 230, 0.9, true) + fkLine('M118 200H134M112 214H130', 4, GOLD);
    },
    mediocre: function () {
      function judge(x, name) { return man(x, 262, 0.78, name, { noLegs: true, eyes: 'half', mouth: 'flat', arms: null }); }
      function five(x) { return fkBox(x - 19, 134, 38, 44, '#FFFFFF', 4) + label(x, 168, '5', 34, RED); }
      return plain('#5B4A8C', '#C9874A', 204) + fkShape('M-20 -20H44Q40 90 12 210H-20Z', RED, 8, 0) + man(76, 230, 0.98, 'sara', { top: PINK, dress: true, legCol: FK_SKIN, mouth: 'laugh', eyes: 'shut', arms: [[[-50, -112], [-62, -84], 'open'], [[44, -112], [20, -148]]] }) + fkLimb([[95, 88], [91, 78]], 5, '#4A4E69') + fkShape(fkC(90, 75, 7), '#8D97B8', 1, 1) +
        notes(136, 48, 0.8, '#FFFFFF') + judge(170, 'omar') + judge(228, 'maya') + judge(286, 'ali') + fkBox(134, 172, 230, 80, '#8B5A2B', 4) + five(170) + five(228) + five(286);
    },
    portent: function () {
      var look = { look: [5, -6], brows: 'worried', eyes: 'wide' };
      return night(196) + fkShape('M196 74Q250 20 330 -26L340 10Q270 40 214 92Z', ORANGE, 4, 3) + fkFlat('M204 78Q262 32 330 -6L334 4Q270 38 212 86Z', YELLOW) + fkShape(fkC(200, 82, 21), RED, 5, 4) +
        house(284, 208, 0.9, '#E8C9A0', '#8C4A5A') + house(222, 200, 0.6, '#D9B98A', '#6B4A8C') +
        man(56, 230, 0.84, 'omar', { look: look.look, brows: look.brows, mouth: 'O', arms: [LEFT, [[52, -146], [84, -178], 'point']] }) + man(134, 232, 0.84, 'maya', { look: look.look, brows: look.brows, eyes: 'wide', mouth: 'wavy', arms: CHEEKS });
    },
    portend: function () {
      return fkRoom({ garden: true, sunX: 40 }) + cloud(238, 52, 1.9, '#56607F') + cloud(170, 34, 1.1, '#6B7599') + bolt(224, 116, 0.95, 8) + bolt(286, 112, 0.8, -6) + rain(196, 330, 98, 150) +
        fkShape('M120 206H300L320 234H100Z', RED, 0, 0) + fkLine('M150 206L138 234M190 206L186 234M230 206L236 234M270 206L282 234M110 220H312', 5, '#FFFFFF') + fkBox(196, 176, 56, 34, WOOD, 5) + fkLine('M202 178Q224 146 246 178', 5) + fkCup(276, 214, ORANGE) +
        man(62, 230, 0.96, 'maya', { look: [6, -5], brows: 'worried', mouth: 'wavy', arms: [LEFT, [[46, -148], [30, -194]]] });
    },
    chalant: function () {
      var o = { top: '#34406F', bottom: '#34406F', collar: false, brows: 'worried', mouth: 'wavy', look: [-6, 3], blush: 'hot' };
      return plain('#FFE4EC', '#F2B8C6', 200) + fkWallClock(40, 44) + bubble(202, 12, 108, 84, 160, 62, fkHead(44, 50, 24, { hair: 'bun', hairCol: '#1E1A2E', skin: '#8D5A3B', mouth: 'smile' }) + fkHeart(86, 32, 0.8), true) +
        man(122, 228, 1, 'ali', { top: o.top, bottom: o.bottom, collar: false, brows: o.brows, mouth: o.mouth, look: o.look, blush: 'hot', arms: [[[-48, -104], [-34, -138]], [[42, -106], [56, -92]]] }) +
        fkFlat('M108 88L122 116L136 88Z', '#FFFFFF') + fkOut('M108 88L122 116L136 88', 3) + tie(122, 90, 0.7, RED) + bouquet(190, 142, 1.12) + fkHand(184, 146, 9) + fkShape(fkC(86, 98, 9), YELLOW, 1, 1) + fkLine('M86 98V93M86 98H90', 2.5) + fkDrop(76, 30, 0.6) + fkDrop(166, 22, 0.5);
    },
    nonchalant: function () {
      return fkRoom({ garden: true, sun: false }) + man(78, 226, 0.92, 'ali', { eyes: 'wide', brows: 'worried', mouth: 'wide', look: [6, 0], arms: [[[-50, -150], [-62, -194], 'open'], [[50, -150], [60, -196], 'open']], legs: [[[-10, -80], [-48, -30]], [[10, -80], [30, -10]]] }) + fkLine('M138 176H156M142 196H164', 4, GOLD) +
        man(236, 228, 1, 'sam', { eyes: 'half', mouth: 'small', brows: 'up', arms: FOLD }) + bee(148, 60) + bee(178, 98) + bee(184, 32, 0.9) + bee(292, 60) + bee(298, 118, 0.9) + bee(150, 132, 0.9) + bee(238, 12, 0.8) + bee(120, 22, 0.8);
    },
    tenable: function () {
      var c = '#B9C3DC';
      function q(x, y, t) { return '<g transform="rotate(' + t + ' ' + x + ' ' + y + ')">' + mark(x, y, '?', 40, RED) + '</g>'; }
      return fkRoom({ garden: true, sun: false }) + fkLine('M224 112V22', 6, '#8B5A2B') + fkShape('M226 14H290L276 34L290 54H226Z', '#FFFFFF', 3, 3) + fkShape('M250 38Q238 28 246 20Q254 12 263 20Q270 28 258 38Z', YELLOW, 1, 1) + fkLine('M251 43H258', 4) +
        man(156, 242, 0.92, 'maya', { noLegs: true, mouth: 'smile', arms: [[[-44, -104], [-30, -92]], [[44, -104], [30, -92]]] }) +
        fkShape('M88 240V134H110V150H132V134H154V150H176V134H198V150H220V134H242V240Z', c, 8, 5) + fkLine('M88 176H120M150 164H184M206 186H242M112 206H140M176 214H204', 4, '#8D97B8') + fkShape('M146 240V214Q146 196 165 196Q184 196 184 214V240Z', '#8B5A2B', 4, 3) +
        q(48, 92, -14) + fkLine('M8 74L24 78M4 94H20', 4, GOLD) + q(296, 124, 14) + fkLine('M318 100L330 96M322 118H336', 4, GOLD) + q(42, 214, 74) + q(284, 220, -80) + q(64, 156, 40);
    },
    nimble: function () {
      return fkRoom({ garden: true }) + fkFlat('M-400 176H720V640H-400Z', '#7CCBFF') + fkLine('M-400 176H720', 3.5) + fkLine('M20 196H50M120 222H156M250 192H280M196 232H220', 4, '#FFFFFF') +
        fkShape(fkE(52, 214, 34, 12), '#B9C3DC', 3, 4) + fkShape(fkE(168, 216, 30, 11), '#B9C3DC', 3, 4) + fkShape(fkE(274, 212, 34, 12), '#B9C3DC', 3, 4) + fkArrow('M56 194Q80 96 116 84', [128, 80], -70) +
        man(176, 214, 0.88, 'sara', { mouth: 'laugh', eyes: 'happy', lift: 18, arms: [[[-50, -146], [-78, -168], 'open'], [[50, -146], [80, -166], 'open']], legs: [[[-8, -98], [-58, -62]], [[8, -98], [70, -42]]] });
    },
    ramble: function () {
      return plain('#EAF7F0', '#CFE6D8', 200) + man(66, 228, 0.96, 'omar', { mouth: 'laugh', eyes: 'happy', look: [5, 0], arms: [LEFT, [[50, -112], [70, -136], 'open']] }) +
        fkLine('M100 62C140 40 130 96 168 80S146 20 196 26S214 88 184 78S196 34 238 52S222 104 254 90S250 30 288 34S300 84 276 76S262 48 312 60', 5, BLUE) + fkChair(246, 178, '#E8A25A') +
        sit(246, 230, 0.82, 'ruth', { eyes: 'shut', mouth: 'o', tilt: 8, look: [0, 0], arms: [[[-34, -100], [-8, -84]], [[34, -100], [8, -82]]] }) + sleep(180, 146);
    },
    shunt: function () {
      function rails(d) { return fkLine(d, 22, '#C9A36F') + fkLine(d, 14, '#D8E6D0') + '<path d="' + d + '" fill="none" stroke="#8B5A2B" stroke-width="24" stroke-dasharray="6 13"/>' + fkLine(d, 14, '#4A4E69') + fkLine(d, 8, '#C9B08A'); }
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#BFE6A8"/></g>' + rails('M130 92C190 96 210 196 340 200') + rails('M-20 92H340') +
        /* from above and a little to the side */
        fkBox(10, 52, 116, 62, RED, 10) + fkBox(12, 40, 48, 56, fkDark('#FF5262', 0.8), 6) + fkBox(20, 48, 32, 22, '#CDEBFF', 3) + fkShape(fkC(98, 62, 13), '#3A3F5C', 2, 2) + cloud(104, 24, 0.42, '#E8EEF8') + fkShape(fkC(34, 116, 12), '#3A3F5C', 2, 2) + fkShape(fkC(68, 116, 12), '#3A3F5C', 2, 2) + fkShape(fkC(102, 116, 12), '#3A3F5C', 2, 2) +
        '<g transform="rotate(24 224 158)">' + fkBox(170, 116, 110, 58, '#7C9CFF', 6) + fkBox(180, 126, 24, 22, '#CDEBFF', 2) + fkBox(213, 126, 24, 22, '#CDEBFF', 2) + fkBox(246, 126, 24, 22, '#CDEBFF', 2) + fkShape(fkC(194, 176, 12), '#3A3F5C', 2, 2) + fkShape(fkC(256, 176, 12), '#3A3F5C', 2, 2) + '</g>' +
        fkArrow('M176 58Q250 62 290 118', [298, 130], -30) + fkLine('M138 86L154 92M134 104L148 112', 5, GOLD);
    },
    rectify: function () {
      function board(sum, extra) { return fkBox(12, 14, 176, 78, '#2F7D5B', 5) + label(100, 66, sum, 42, '#FFFFFF') + (extra || ''); }
      return steps([board('2+2=5', fkOut(fkC(160, 52, 23), 4).replace(INK, '#FF8FA3')) + fkPerson(76, 296, who('maya', { noLegs: true, brows: 'up', mouth: 'o', look: [5, -6], arms: [[[40, 184], [44, 220]], [[122, 196], [92, 146]]] })),
        board('2+2=', label(166, 66, '4', 48, '#FFE27A')) + fkPerson(76, 296, who('maya', { noLegs: true, mouth: 'smile', eyes: 'happy', arms: [[[40, 184], [44, 220]], [[134, 150], [154, 88]]] })) + fkLine('M148 214L162 230L190 194', 10, GREEN)], { fills: ['#FFF1DE', '#E4F8EC'] });
    },
    swindler: function () {
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#D8F0FF"/><rect x="-400" y="118" width="1120" height="60" fill="#7CCBFF"/><rect x="-400" y="172" width="1120" height="500" fill="#E6D9C0"/></g>' +
        fkShape('M-20 82H340V104H300Q296 130 296 142H262Q256 104 214 104Q172 104 168 142H134Q130 104 88 104Q46 104 42 142H8Q6 104 -20 104Z', '#B9C3DC', 3, 4) + fkBox(150, 24, 20, 62, '#B9C3DC', 2) + fkLine('M160 26Q100 74 20 82M160 26Q220 74 300 82', 4) + fkBox(130, 30, 150, 38, '#FFFFFF', 5) + label(205, 58, 'FOR SALE', 28, RED) +
        man(84, 234, 0.84, 'ali', { top: '#3A3F5C', bottom: '#2B3152', beard: false, moustache: '#3B2A20', collar: false, brows: 'cross', mouth: 'grin', look: [6, 0], arms: [[[-48, -110], [-46, -80]], [[42, -108], [70, -112]]] }) + hat(84, 66, 0.86, '#2B3152', RED) +
        man(240, 238, 0.8, 'sam', { top: YELLOW, mouth: 'laugh', eyes: 'happy', arms: [[[-42, -108], [-74, -112]], RIGHT] }) + fkBox(228, 152, 26, 18, '#3A3F5C', 3) + fkShape(fkC(241, 161, 6), '#9FDCFF', 1, 1) + fkLine('M226 122L230 152M256 122L252 152', 3) +
        '<g transform="rotate(-8 161 140)">' + fkBox(144, 130, 34, 20, '#8FE0B0', 2) + fkOut(fkC(161, 140, 5), 2) + '</g>' + coin(160, 166, 8);
    },
    swindle: function () {
      return plain('#E6F1FF', '#C9DDF5', 196) + man(252, 214, 0.72, 'ali', { top: '#3A3F5C', bottom: '#2B3152', beard: false, moustache: '#3B2A20', collar: false, mouth: 'grin', brows: 'cross', look: [-6, 0], arms: [[[-48, -118], [-46, -152]], [[50, -112], [70, -132]]], legs: [[[-10, -80], [-50, -46]], [[10, -80], [40, -10]]] }) + hat(252, 70, 0.76, '#2B3152', RED) + moneyBag(214, 78, 0.8) + fkLine('M184 150H200M178 170H198M184 190H200', 4, GOLD) +
        man(92, 236, 1.02, 'sara', { eyes: 'wide', brows: 'up', mouth: 'O', look: [0, 6], arms: [[[-50, -100], [-46, -84]], [[50, -100], [46, -84]]] }) +
        fkShape('M44 148L30 128L74 126L84 146ZM142 148L158 128L112 126L102 146Z', '#E8A25A', 1, 1) + fkBox(62, 122, 62, 34, '#D9725A', 3) + fkFlat(fkC(80, 138, 4), '#A84A38') + fkFlat(fkC(93, 138, 4), '#A84A38') + fkFlat(fkC(106, 138, 4), '#A84A38') + fkBox(44, 148, 98, 48, '#E8A25A', 4) + phone(93, 173, 1.05) + fkHand(44, 160, 8) + fkHand(142, 160, 8);
    },
    raspy: function () {
      return plain('#E9E4FF', '#CFC4F2', 206) + man(98, 262, 1.08, 'maya', { noLegs: true, mouth: 'O', brows: 'worried', eyes: 'half', arms: [null, RIGHT] }) + fkShape('M65 108Q98 122 131 108L135 126Q98 142 61 126Z', RED, 3, 3) + arm(98, 262, 1.08, 'maya', {}, 0, [[-50, -106], [-10, -134]]) + dot(98, 72, 6, '#FF5262') +
        fkLine('M136 66L152 52L160 82L176 40L186 92L204 34L214 96L232 44L242 86L258 54L268 76L284 60', 8) + fkLine('M136 66L152 52L160 82L176 40L186 92L204 34L214 96L232 44L242 86L258 54L268 76L284 60', 4, ORANGE) +
        fkBox(214, 150, 62, 42, '#7CC8FF', 5) + fkShape('M228 152Q234 122 246 138Q262 122 262 152Z', '#FFFFFF', 2, 2) + fkTable(176, 330, 190) + fkCup(300, 188, ORANGE);
    },
    rasp: function () {
      var d = '', x, y;
      for (x = 128; x < 246; x += 13) for (y = 0; y < 3; y++) d += 'M' + (x + (y % 2) * 6) + ' ' + (122 + y * 8) + 'l4 -4';
      return plain('#FFF1DE', '#F2D4AE', 210) + man(74, 258, 1.05, 'omar', { noLegs: true, look: [6, 5], mouth: 'small', arms: [LEFT, [[40, -100], [10, -112]]] }) + fkTable(-20, 340, 186, '#C9874A') + fkBox(108, 146, 200, 40, '#EBC08F', 6) + fkLine('M130 160H200M160 172H280M230 158H290', 3, '#C9955A') +
        '<g transform="rotate(-7 180 128)">' + fkBox(58, 118, 56, 20, '#8B5A2B', 9) + fkShape('M112 114H256Q270 114 276 128Q270 142 256 142H112Z', '#C9D3EA', 3, 4) + fkLine(d, 3) + '</g>' + arm(74, 258, 1.05, 'omar', {}, 1, [[44, -96], [18, -116]]) + fkHand(238, 118, 10) +
        [[270, 142], [284, 152], [296, 140], [120, 152], [306, 170], [262, 154], [290, 178]].map(function (p) { return dot(p[0], p[1], 3, '#C9874A'); }).join('') + fkLine('M150 84H234M150 84l10 -8M150 84l10 8M234 84l-10 -8M234 84l-10 8', 5, GOLD);
    },
    muffled: function () {
      return fkRoom({ garden: true, snow: true, sun: false }) + fkZoom(0.92, 88, 244, man(88, 244, 1.08, 'ali', { beard: false, hat: 'bobble', mouth: 'none', brows: 'up', look: [6, 0], arms: [LEFT, [[46, -110], [62, -126], 'open']] }) +
        fkShape('M52 64Q88 54 124 64L130 94Q88 106 46 94Z', RED, 4, 3) + fkLine('M54 76Q88 66 124 76M50 86Q88 78 128 86', 3, '#B92D3F') + fkShape('M100 92L122 90L128 146L106 148Z', RED, 3, 3) + fkLine('M108 148V156M116 148V156M124 146V154', 3)) +
        bubble(142, 22, 74, 38, 122, 82, fkLine('M16 20q5 -8 10 0t10 0t10 0t10 0', 4, '#8D97B8')) + man(254, 232, 0.94, 'sara', { look: [-6, 0], brows: 'worried', mouth: 'flat', tilt: -6, arms: [[[-54, -134], [-40, -182], 'open'], RIGHT] });
    },
    muffle: function () {
      return fkRoom({ window: true, night: true, windowX: 214, wall: '#CBD6F5', floor: '#A9B8E6', floorY: 210 }) + fkBox(-14, 70, 22, 160, '#8B5A2B', 4) + fkBox(4, 98, 116, 70, '#FFFFFF', 16) +
        man(74, 252, 0.98, 'ali', { noLegs: true, top: '#8FE0B0', collar: false, hair: 'messy', eyes: 'half', brows: 'cross', mouth: 'frown', arms: null }) + fkBox(-14, 168, 176, 80, '#7C9CFF', 14) + fkBox(-14, 162, 176, 20, '#FFFFFF', 8) +
        fkBox(196, 186, 100, 60, WOOD, 4) + dot(246, 212, 5) + fkLine('M222 184L214 192M270 184L278 192', 6) + fkShape(fkC(246, 156, 30), RED, 4, 4) + fkFlat(fkC(246, 156, 22), '#FFFFFF') + fkLine('M246 156V166M246 156L256 160', 4) +
        fkShape('M196 112Q246 96 296 112Q306 130 296 148Q246 132 196 148Q186 130 196 112Z', '#FFFFFF', 5, 5) + arm(74, 252, 0.98, 'ali', { top: '#8FE0B0' }, 0, [[60, -142], [128, -140]]) + arm(74, 252, 0.98, 'ali', { top: '#8FE0B0' }, 1, [[82, -124], [146, -124]]) + fkLine('M206 168L192 174M288 168L302 174', 4, GOLD);
    },
    conjectures: function () {
      return plain('#FFF1DE', '#F2D4AE', 206) + man(72, 262, 0.92, 'maya', { noLegs: true, look: [0, -6], mouth: 'flat', arms: [LEFT, [[40, -104], [12, -152]]] }) + man(248, 262, 0.92, 'sam', { noLegs: true, look: [0, -6], mouth: 'flat', arms: [[[-40, -104], [-12, -152]], RIGHT] }) +
        bubble(4, 4, 98, 66, 78, 82, fkAt(46, 60, 0.46, fkCat(0, 0, 'open')) + mark(80, 34, '?', 28, RED), true) + bubble(218, 4, 98, 66, 242, 82, fkHead(36, 38, 20, { hair: 'bald', hairCol: '#D9DDE6', glasses: true, moustache: '#D9DDE6', mouth: 'grin' }) + mark(78, 44, '?', 28, RED), true) +
        fkTable(-20, 340, 196) + fkPlate(160, 188, 56) + [[136, 184], [148, 189], [170, 185], [182, 188], [160, 182]].map(function (p) { return dot(p[0], p[1], 3.5, '#B5713A'); }).join('') + fkShape('M150 186L166 170L176 186Z', PINK, 1, 1);
    },
    conjecture: function () {
      return fkRoom({ garden: true, sun: false }) + bubble(150, 4, 164, 112, 104, 66, fkAt(66, 100, 1, fkLimb([[-6, -28], [-8, -4]], 4, ORANGE) + fkLimb([[10, -28], [10, -4]], 4, ORANGE) + fkShape('M-34 -46Q-36 -22 0 -22Q32 -24 26 -48L30 -72Q30 -90 14 -90Q0 -90 2 -72L4 -58Q-20 -62 -44 -70Q-46 -54 -34 -46Z', TEAL, 4, 4) + fkShape('M30 -82L50 -74L30 -68Z', YELLOW, 1, 1) + dot(18, -78, 3) + fkLine('M-22 -44Q-8 -34 6 -44', 3)) + house(130, 98, 0.32) + mark(132, 56, '?', 40, RED), true) +
        man(68, 230, 0.98, 'ali', { look: [6, 6], brows: 'up', mouth: 'o', arms: [LEFT, [[46, -112], [74, -100]]] }) + fkFlat(fkE(224, 212, 82, 22), '#C9A36F') + fkLine('M222 226L184 206M222 226V198M222 226L262 206M222 226L226 236', 14, '#7A5230') +
        fkLimb([[142, 132], [156, 150]], 6, '#8B5A2B') + fkFlat(fkC(172, 168, 25), 'rgba(205,235,255,.75)') + fkOut(fkC(172, 168, 25), 6) + fkHand(141, 132, 8);
    },
    hurls: function () {
      return plain('#FFE3D2', '#E9B98A', 200) + fkBox(296, -20, 40, 264, '#C9705A', 0) + man(96, 228, 1, 'ali', { brows: 'cross', mouth: 'O', look: [6, 0], blush: 'hot', arms: [[[-52, -112], [-66, -88]], [[52, -146], [88, -158], 'open']], legs: [[[-10, -80], [-34, -10]], [[10, -80], [38, -12]]] }) +
        fkLine('M196 74H232M190 92H240M200 110H234', 5, GOLD) + '<g transform="translate(276 92) rotate(28)">' + fkBox(-15, -27, 30, 54, '#3A3F5C', 5) + fkFlat(fkR(-10, -20, 20, 38, 1), '#9FDCFF') + fkLine('M-10 -8L0 0L-6 18M0 0L10 -6', 2.5) + '</g>' +
        fkLine('M296 92L310 72L306 54M296 92L314 104L312 126M296 92L318 88', 4) + fkShape('M252 134L262 128L264 140Z', '#9FDCFF', 0, 0) + fkShape('M272 146L282 142L280 154Z', '#3A3F5C', 0, 0) + fkShape('M240 116L248 112L248 122Z', '#9FDCFF', 0, 0) + fkLine('M56 22l8 10M74 10l5 12M136 22l-8 10', 4, RED);
    },
    hurl: function () {
      return fkRoom({ garden: true, sunX: 40 }) + fkFlat('M-400 214H720V640H-400Z', '#E08A62') + fkLine('M-400 214H720', 4, '#FFFFFF') +
        man(92, 230, 0.98, 'maya', { brows: 'cross', mouth: 'wide', look: [6, -4], arms: [[[-50, -112], [-72, -124], 'open'], [[50, -156], [76, -190], 'open']], legs: [[[-10, -80], [-50, -16]], [[10, -80], [44, -12]]] }) +
        fkLine('M176 96L292 32', 10) + fkLine('M176 96L292 32', 4, YELLOW) + fkShape('M286 25L314 20L296 42Z', '#C9D3EA', 1, 1) + fkLine('M222 68.7L238 59.8', 11, RED) + fkLine('M150 82L168 72M152 104L170 95M166 122L184 112', 4, GOLD);
    },
    covenant: function () {
      return plain('#EFE6FF', '#D3C4F0', 200) + man(70, 240, 0.98, 'omar', { top: '#34406F', buttons: false, look: [5, 0], mouth: 'small', arms: [LEFT, [[46, -112], [80, -112]]] }) + man(250, 240, 0.98, 'maya', { top: '#C93A5B', look: [-5, 0], mouth: 'small', arms: [[[-46, -112], [-80, -112]], RIGHT] }) +
        fkShape(fkC(160, 131, 11), FK_SKIN, 2, 2) + fkLine('M152 127Q160 122 168 128M154 134H166', 2.5) + tie(70, 104, 0.6, RED) +
        fkTable(-20, 340, 214) + fkShape('M96 156H224V222H96Z', '#FFF3C9', 4, 3) + fkBox(88, 148, 144, 14, '#F6D58A', 7) + fkLine('M110 174H210M110 186H210M110 198H164', 3.5, '#C9A36F') + fkShape('M196 208L190 230L200 224L210 230L204 208Z', RED, 1, 1) + fkShape(fkC(200, 204, 13), RED, 3, 3) + fkOut(fkC(200, 204, 6), 2.5);
    },
    respite: function () {
      return fkRoom({ garden: true, sun: false }) + fkFlat('M190 204Q240 196 340 198V260H170Z', '#C9A36F') + fkLine('M206 216H330M196 230H330', 5, '#A67C4E') + fkShape(fkC(272, 48, 27), YELLOW, 3, 3) + fkLine('M272 8V-2M272 88V100M232 48H220M312 48H324M244 20L236 12M300 20L308 12M244 76L236 84M300 76L308 84', 6, ORANGE) +
        fkAt(78, 220, 1.08, fkTree(0, 0)) + fkFlat(fkE(92, 222, 92, 13), 'rgba(27,37,89,.18)') + fkLimb([[264, 210], [264, 142]], 7, WOOD) + fkBox(250, 132, 28, 10, WOOD, 4) + fkShape('M250 196H278V216Q264 234 250 216Z', '#C9D3EA', 2, 2) +
        sit(116, 226, 0.92, 'sara', { eyes: 'shut', mouth: 'smile', brows: 'up', arms: [[[-38, -104], [-34, -84]], [[42, -104], [32, -134]]] }) + fkAt(152, 128, 0.9, fkCup(0, 0, ORANGE)) + fkHand(147, 113, 7);
    },
    reprieved: function () {
      return fkRoom({ garden: true }) + fkAt(150, 226, 1.12, fkTree(0, 0)) + fkFlat('M136 186L150 192L136 198Z', '#F6D9A8') + fkLine('M136 184L150 192L136 200', 3) +
        man(54, 230, 0.9, 'sam', { eyes: 'wide', brows: 'up', mouth: 'o', look: [6, 0], arms: [[[-46, -108], [-30, -120]], [[46, -110], [30, -98]]] }) + fkLimb([[20, 108], [98, 152]], 6, WOOD) + fkShape('M86 132L108 128Q120 146 108 166L88 158Z', '#C9D3EA', 3, 3) + fkHand(27, 113, 8) + fkHand(78, 141, 8) +
        man(250, 232, 0.78, 'maya', { brows: 'worried', mouth: 'wide', look: [-6, 0], arms: [[[-52, -160], [-42, -224]], [[52, -160], [42, -224]]], legs: [[[-10, -80], [-34, -12]], [[10, -80], [48, -34]]] }) + fkBox(200, 8, 100, 48, '#FFFFFF', 5) + label(250, 44, 'STOP', 34, RED) + fkHand(217, 56, 8, '#8D5A3B') + fkHand(283, 56, 8, '#8D5A3B') + fkLine('M302 150H316M300 170H318', 4, GOLD);
    },
    reprieve: function () {
      return plain('#B9C3DC', '#8D97B8', 204) + fkLine('M-20 40H60M80 40H150M20 40V72M-20 72H110M260 60H340M290 60V96M250 96H340M-20 150H40M270 150H340', 3, '#A3AECB') +
        man(160, 236, 1.06, 'ali', { top: ORANGE, bottom: ORANGE, collar: false, eyes: 'happy', tears: true, mouth: 'laugh', brows: 'up', arms: [[[-46, -104], [-34, -112]], [[46, -104], [34, -112]]] }) + page(124, 96, 72, 72, 4) + fkShape(fkC(182, 154, 10), RED, 2, 2) + fkHand(124, 120, 8) + fkHand(196, 120, 8) +
        [26, 82, 238, 294].map(function (x) { return fkLine('M' + x + ' -20V262', 15) + fkLine('M' + x + ' -20V262', 8, '#6B7599'); }).join('') + fkLine('M-20 14H340M-20 230H340', 15) + fkLine('M-20 14H340M-20 230H340', 8, '#6B7599') + fkLine('M112 62L98 54M118 38L108 26M208 62L222 54M202 38L212 26', 4, YELLOW);
    },
    impromptu: function () {
      return plain('#D8F0FF', '#C9C3B8', 190) + fkBox(-20, 156, 360, 12, '#8D97B8', 0) + fkFlat('M-400 206H720V212H-400Z', YELLOW) + fkBox(18, 20, 104, 42, '#34406F', 5) + fkLine('M34 34H78M34 48H66', 4, YELLOW) + fkShape(fkC(102, 41, 11), '#FFFFFF', 1, 1) + fkLine('M102 41V34M102 41L107 44', 2.5) + fkLine('M70 -20V18', 5) +
        suitcase(126, 226, 1.35, '#B5713A') + sit(126, 228, 1.02, 'sam', { eyes: 'shut', mouth: 'laugh', arms: [LEFT, RIGHT] }) +
        '<g transform="translate(120 148) rotate(-18)">' + fkBox(30, -6, 66, 11, '#8B5A2B', 2) + fkBox(92, -9, 18, 17, '#5B3A20', 3) + fkShape('M-34 0Q-34 -24 -14 -22Q0 -14 12 -18Q30 -16 30 0Q30 16 12 18Q0 14 -14 22Q-34 24 -34 0Z', ORANGE, 3, 3) + fkShape(fkC(8, 0, 7), '#5B3A20', 0, 0) + fkLine('M-20 0H94', 2) + '</g>' + fkHand(122, 152, 8, '#C68B59') + fkHand(188, 126, 8, '#C68B59') +
        man(262, 226, 0.92, 'maya', { mouth: 'laugh', eyes: 'happy', arms: [[[-42, -110], [-8, -122]], [[42, -110], [8, -124]]] }) + notes(190, 62, 0.9, BLUE) + notes(70, 92, 0.8, RED) + notes(218, 32, 0.7, GRAPE) + fkLine('M240 118L230 110M288 114L298 106', 4, GOLD);
    },
    gloat: function () {
      return plain('#FFF3CC', '#F0D48A', 200) + man(106, 230, 0.94, 'ali', { mouth: 'laugh', eyes: 'happy', brows: 'cross', look: [5, 0], arms: [[[-50, -138], [-52, -166]], [[52, -118], [86, -122], 'point']] }) + trophy(56, 62, 0.86) + fkHand(57, 74, 9) +
        man(264, 228, 0.86, 'sara', { eyes: 'half', brows: 'worried', mouth: 'frown', look: [0, 6], arms: [[[-34, -108], [-32, -74]], [[34, -108], [32, -74]]], tears: true }) + label(172, 44, 'HA', 28, RED) + label(202, 74, 'HA', 22, RED) + fkLine('M16 30l8 5M10 50h9M96 18l-7 6', 4, GOLD);
    },
    mulls: function () {
      return plain('#EAF7F0', '#CFE6D8', 206) + man(84, 262, 1.02, 'sara', { noLegs: true, look: [6, -6], mouth: 'flat', brows: 'up', arms: [null, [[46, -102], [16, -150]]] }) + bubble(142, 8, 172, 104, 124, 68, house(44, 86, 0.76, '#FFE3BF', RED) + house(128, 86, 0.76, '#CDEBFF', GRAPE) + mark(86, 50, '?', 32, BLUE), true) + fkTable(-20, 340, 196) +
        fkShape('M176 160H216V178Q216 194 204 194H188Q176 194 176 178Z', TEAL, 3, 3) + fkLine('M216 166Q230 166 228 176Q226 186 214 184', 4) + fkLine('M188 150q-6 -8 0 -14M204 150q-6 -8 0 -14', 3.5, '#8D97B8') + arm(84, 262, 1.02, 'sara', {}, 0, [[-46, -98], [-20, -78]]);
    },
    mull: function () {
      return fkRoom({ garden: true, sunX: 24 }) + fkFlat('M150 190Q240 180 720 186V640H130Q170 220 150 190Z', '#7CCBFF') + fkLine('M150 190Q170 214 136 262', 3.5) + fkLine('M210 208H246M262 226H300M190 232H214', 4, '#FFFFFF') +
        fkBox(38, 176, 72, 40, '#B5713A', 8) + sit(74, 228, 0.98, 'ali', { look: [6, -4], mouth: 'flat', brows: 'up', arms: [[[-46, -106], [-12, -148]], [[42, -100], [44, -88]]] }) + fkLimb([[104, 176], [170, 122], [232, 116]], 3.5, WOOD) + fkLine('M234 116V196', 2) + fkShape(fkC(234, 200, 6), RED, 1, 1) + fkHand(117, 167, 8) +
        bubble(142, 4, 170, 90, 110, 66, fkFlat('M16 60H154V78Q154 82 140 82H30Q16 82 16 74Z', '#A6DB8E') + fkShape('M74 82V58Q70 42 34 26L46 14Q80 28 86 42Q92 28 126 14L138 26Q102 42 98 58V82Z', '#C9C3B8', 3, 0) + mark(86, 32, '?', 26, RED), true);
    },
    redacted: function () {
      function bars(list) { return list.map(function (b) { return fkFlat(fkR(b[0], b[1], b[2], 14, 2), '#14183A'); }).join(''); }
      return plain('#E6F1FF', '#C9DDF5', 200) + man(66, 230, 1, 'sam', { eyes: 'wide', brows: 'up', mouth: 'wavy', look: [6, 2], arms: [[[-46, -150], [-24, -200]], null] }) + '<g transform="rotate(4 222 120)">' + fkBox(136, 14, 168, 214, '#FFFFFF', 4) + fkLine('M152 36H226', 7) +
        bars([[152, 54, 136], [152, 76, 92], [152, 98, 136], [178, 120, 110], [152, 142, 136], [152, 164, 70], [152, 186, 118]]) + fkLine('M252 83H288M152 127H170M230 171H286', 4, '#8D97B8') + '</g>' + arm(66, 230, 1, 'sam', {}, 1, [[48, -106], [70, -108]]) + mark(28, 28, '?', 30, BLUE);
    },
    redact: function () {
      return plain('#FFF1DE', '#F2D4AE', 180) + man(92, 236, 1, 'maya', { noLegs: true, look: [5, 6], brows: 'cross', mouth: 'small', arms: null }) + fkFlat('M-400 142H720V640H-400Z', '#C9874A') + fkLine('M-400 142H720', 4) +
        '<g transform="rotate(-4 190 190)">' + fkBox(66, 154, 236, 110, '#FFFFFF', 3) + fkFlat(fkR(84, 168, 200, 15, 2), '#14183A') + fkFlat(fkR(84, 194, 104, 15, 2), '#14183A') + fkLine('M200 201H284M84 226H284M84 242H230', 5, '#8D97B8') + '</g>' +
        '<g transform="translate(190 196) rotate(38)">' + fkShape('M-7 -12H7L3 2H-3Z', '#14183A', 0, 0) + fkBox(-11, -72, 22, 60, '#3A3F5C', 4) + fkBox(-11, -34, 22, 8, RED, 0) + '</g>' + arm(92, 236, 1, 'maya', {}, 1, [[78, -128], [124, -84]]) + arm(92, 236, 1, 'maya', {}, 0, [[-46, -92], [-18, -62]]);
    },
    provisional: function () {
      return fkRoom({ garden: true, road: 176, roadH: 64, sunX: 30 }) + fkCar(160, 236, 1.42, BLUE, fkHead(-26, -82, 15, who('sam', { look: [5, 0], brows: 'worried', mouth: 'wavy' })) + fkHead(26, -82, 15, who('sara', { mouth: 'smile', look: [5, 0] }))) +
        fkBox(142, 42, 44, 44, '#FFFFFF', 5) + fkLine('M157 52V75H173', 9, RED) + fkBox(38, 146, 34, 34, '#FFFFFF', 4) + fkLine('M50 153V171H62', 7, RED) + fkLine('M2 164H-10M8 184H-8', 4, GOLD);
    },
    provision: function () {
      function soup(x, y, s) { return fkAt(x, y, s, fkShape('M-22 -10H22Q20 10 8 12H-8Q-20 10 -22 -10Z', '#FFFFFF', 3, 3) + fkFlat(fkE(0, -10, 19, 4.5), ORANGE) + fkOut(fkE(0, -10, 22, 6), 3)); }
      return plain('#FFF1DE', '#F2D4AE', 196) + man(78, 262, 0.98, 'maya', { noLegs: true, top: '#FFFFFF', mouth: 'smile', look: [6, 0], arms: [LEFT, [[50, -106], [74, -104]]] }) + fkFlat('M56 126H100V200H56Z', RED) + man(280, 222, 0.8, 'ruth', { mouth: 'smile', look: [-5, 0], arms: null }) + man(214, 230, 0.88, 'omar', { mouth: 'smile', look: [-6, 0], arms: [[[-42, -112], [-60, -118]], RIGHT] }) +
        fkTable(-20, 196, 190) + fkShape('M16 146H72V180Q72 190 62 190H26Q16 190 16 180Z', '#8D97B8', 4, 4) + fkFlat(fkE(44, 146, 26, 6), ORANGE) + fkOut(fkE(44, 146, 28, 7)) + fkLine('M34 132q-6 -8 0 -16M52 132q-6 -8 0 -16', 3.5, '#8D97B8') + soup(104, 178, 0.9) + soup(156, 144, 1) + fkHand(146, 158, 8, '#8D5A3B') + fkHand(168, 146, 7) + fkLine('M150 124q-5 -7 0 -13M164 124q-5 -7 0 -13', 3, '#8D97B8');
    },
    'reckon-with': function () {
      function rope(y) { return fkLine('M-20 ' + y + 'H340', 9) + fkLine('M-20 ' + y + 'H340', 4, y === 92 ? RED : '#FFFFFF'); }
      return plain('#4A5AA0', '#CDEBFF', 192) + rope(92) + rope(126) + rope(160) +
        fkAt(214, 236, 1, fkShadow(0, 2, 60) + fkPerson(0, 0, who('ali', { top: '#F6CBA4', bottom: RED, sleeve: '#F6CBA4', collar: false, shorts: true, tw: 112, hw: 88, aw: 15, lw: 27, neck: 17, legX: 24, grow: 14, brows: 'cross', mouth: 'grin', look: [-6, 4], arms: [[[-86, -112], [-62, -150]], [[86, -112], [62, -150]]] }))) + fkFlat('M172 146H258L256 164H174Z', YELLOW) + fkShape(fkC(150, 82, 21), RED, 4, 4) + fkShape(fkC(278, 82, 21), RED, 4, 4) +
        man(62, 236, 0.74, 'sam', { top: '#C68B59', sleeve: '#C68B59', bottom: BLUE, shorts: true, tw: 40, hw: 34, aw: 5, eyes: 'wide', brows: 'worried', mouth: 'wavy', look: [6, -6], arms: [[[-36, -106], [-20, -134]], [[36, -106], [20, -134]]] }) + fkShape(fkC(47, 136, 11), BLUE, 2, 2) + fkShape(fkC(77, 136, 11), BLUE, 2, 2) + fkDrop(100, 72, 0.6) + fkDrop(26, 78, 0.5);
    },
    reckon: function () {
      var c = [RED, YELLOW, GREEN, BLUE, PINK, ORANGE, GRAPE], out = '', r, k;
      for (r = 0; r < 6; r++) for (k = 0; k < 5 + (r % 2 ? 0 : 1); k++) out += fkShape(fkC(193 + k * 18 + (r % 2 ? 9 : 0), 177 - r * 16.5, 9), c[(r * 3 + k * 2) % 7], 2, 2);
      return plain('#FFE4EC', '#F2B8C6', 206) + man(82, 262, 1.02, 'ali', { noLegs: true, look: [6, 2], brows: 'up', mouth: 'o', arms: [LEFT, [[46, -100], [14, -148]]] }) + fkTable(-20, 340, 188) +
        fkFlat('M176 62H300V176Q300 190 286 190H190Q176 190 176 176Z', '#EAF7FF') + out + fkOut('M176 62H300V176Q300 190 286 190H190Q176 190 176 176Z', 4) + fkBox(180, 42, 116, 20, '#C9874A', 6) + fkLine('M188 70V80', 5, '#FFFFFF') + fkSpeech(92, 2, 78, '500?', 104, 58);
    },
    earnestness: function () {
      return plain('#E9E4FF', '#CFC4F2', 200) + man(96, 230, 1.02, 'sara', { brows: 'worried', mouth: 'O', look: [6, 0], arms: [[[-46, -104], [10, -114]], [[50, -112], [72, -126], 'open']] }) + bubble(136, 12, 80, 62, 126, 58, fkHeart(40, 32, 1.05)) + man(258, 230, 0.96, 'omar', { look: [-6, 0], brows: 'worried', mouth: 'small', eyes: 'open', tilt: -7, arms: [[[-40, -108], [4, -98]], [[40, -108], [-2, -92]]] });
    },
    earnest: function () {
      return plain('#E4F8EC', '#BFE3CC', 206) + fkBox(100, -10, 130, 62, '#2F7D5B', 4) + fkLine('M116 12H176M116 28H206', 4, '#FFFFFF') + man(82, 262, 1, 'maya', { noLegs: true, look: [2, 6], brows: 'cross', mouth: 'small', arms: null }) + fkTable(4, 158, 184) + fkTable(170, 330, 184) +
        page(20, 146, 32, 40, 4) + '<g transform="rotate(-8 90 178)">' + page(60, 164, 64, 32, 3) + '</g>' + page(122, 152, 30, 34, 3) + arm(82, 262, 1, 'maya', {}, 1, [[50, -96], [18, -88]]) + fkLine('M100 172L112 150', 8) + fkLine('M100 172L112 150', 4, YELLOW) + arm(82, 262, 1, 'maya', {}, 0, [[-50, -96], [-16, -78]]) +
        fkShape('M190 184Q190 142 224 138H276Q312 142 314 184Z', BLUE, 4, 4) + fkAt(252, 148, 1, '<g transform="rotate(-24)">' + fkHead(0, 0, 30, who('ali', { eyes: 'shut', mouth: 'o' })) + '</g>') + fkLimb([[202, 176], [238, 182], [292, 176]], 13, BLUE) + sleep(266, 92);
    },
    telemetry: function () {
      return night(206) + '<g transform="translate(74 62) rotate(38)">' + '<g transform="translate(0 40) rotate(180)">' + flame(0, 0, 0.75) + '</g>' + fkShape('M-20 22L-36 46L-16 40ZM20 22L36 46L16 40Z', RED, 2, 2) + fkShape('M0 -52Q24 -26 20 40H-20Q-24 -26 0 -52Z', '#FFFFFF', 5, 3) + fkShape('M0 -52Q14 -38 18 -20H-18Q-14 -38 0 -52Z', RED, 3, 2) + fkShape(fkC(0, 0, 9), '#7CC8FF', 2, 2) + '</g>' +
        fkLine('M98 112Q114 108 118 92M104 128Q130 122 136 98M110 144Q148 136 154 104', 5, YELLOW) + fkLimb([[132, 210], [132, 188]], 10, '#8D97B8') + fkBox(108, 208, 48, 18, '#8D97B8', 4) + '<g transform="rotate(-38 132 176)">' + fkShape('M92 162Q132 214 172 162Z', '#F7F9FF', 4, 4) + fkShape(fkE(132, 162, 40, 9), '#C9D3EA', 2, 2) + fkLine('M132 162V138', 4) + fkShape(fkC(132, 136, 5), RED, 1, 1) + '</g>' + fkLine('M156 216Q176 226 192 210', 4) +
        fkBox(186, 122, 126, 84, '#3A3F5C', 8) + fkBox(196, 132, 106, 64, '#E4F8EC', 3) + fkLine('M204 184L222 170L238 176L254 152L270 160L292 140', 6, RED) + fkLine('M204 142H232M204 152H224', 4, BLUE) + fkBox(232, 206, 34, 12, '#3A3F5C', 2);
    },
    despair: function () {
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#C3C9DA"/><rect x="-400" y="190" width="1120" height="500" fill="#8F8A8C"/></g>' + cloud(246, 28, 0.9, '#8D97B8') + cloud(290, 62, 0.6, '#A3AECB') +
        fkShape('M168 206V104L186 118V92L214 66L230 86L240 76L262 108L272 98V206Z', '#3E3A44', 6, 4) + fkFlat('M188 136H212V162H188ZM234 150H256V206H234Z', '#C3C9DA') + fkOut('M188 136H212V162H188ZM234 150H256V206H234Z', 3) + fkLine('M200 136V162M186 206L300 150M176 206L150 184M280 206L312 188', 7, '#3E3A44') +
        sit(92, 230, 1.12, 'ali', { eyes: 'shut', brows: 'worried', mouth: 'frown', tears: true, tilt: 0, top: '#6B7599', collar: false, arms: [[[-46, -108], [-28, -168]], [[46, -108], [28, -168]]], legs: [[[-14, -72], [-46, -46], [-22, -32]], [[14, -72], [46, -46], [22, -32]]] });
    },
    galvanize: function () {
      return plain('#FFF3CC', '#F0D48A', 200) + man(64, 232, 1, 'maya', { brows: 'cross', mouth: 'none', look: [5, 0], arms: [[[-50, -138], [-54, -176]], [[46, -122], [40, -146]]] }) + fkHand(10, 56, 9, '#8D5A3B') + fkShape('M82 58L128 26V104L82 78Z', RED, 4, 4) + fkShape(fkE(128, 65, 10, 39), '#FFB0B8', 2, 2) + fkBox(72, 58, 14, 20, '#FFFFFF', 3) + fkHand(102, 88, 8, '#8D5A3B') +
        bolt(166, 44, 1.1, -70) + bolt(172, 94, 1.1, -104) +
        man(218, 226, 0.76, 'sam', { lift: 14, mouth: 'wide', brows: 'up', eyes: 'wide', arms: UP }) + man(276, 230, 0.76, 'sara', { lift: 22, mouth: 'laugh', brows: 'up', arms: UP, legs: [[[-10, -102], [-28, -52]], [[10, -102], [26, -44]]] }) + fkLine('M200 230v8M236 230v8M262 230v8M294 230v8', 4, GOLD);
    },
    vindicated: function () {
      return fkRoom({ garden: true, sun: false }) + fkFlat('M-400 -400H720V640H-400Z', 'rgba(110,125,165,.3)') + cloud(60, 14, 1.1, '#8D97B8') + cloud(230, 10, 1.3, '#8D97B8') + rain(-6, 20, 34, 216) + rain(206, 336, 34, 216) +
        man(100, 230, 0.82, 'ali', { mouth: 'grin', eyes: 'happy', brows: 'up', arms: [[[-46, -96], [-26, -78]], [[46, -106], [40, -136]]] }) + fkLimb([[134, 124], [134, 26]], 4, '#8B5A2B') + fkShape('M22 54Q32 2 108 0Q184 2 194 54Q180 42 166 54Q152 42 137 54Q122 42 108 54Q94 42 80 54Q66 42 52 54Q36 42 22 54Z', RED, 5, 4) + fkHand(133, 119, 8) +
        man(258, 230, 0.86, 'sam', { top: YELLOW, shorts: true, bottom: '#7CC8FF', hair: 'short', mouth: 'frown', brows: 'worried', look: [-6, 0], arms: [[[-46, -112], [-14, -104]], [[46, -112], [14, -100]]] }) + shades(258, 52, 0.76) + fkFlat(fkE(258, 232, 44, 8), '#7CCBFF') + fkDrop(228, 90, 0.6) + fkDrop(288, 90, 0.6) + fkDrop(258, 134, 0.5);
    },
    vindicate: function () {
      return plain('#EFE6FF', '#D3C4F0', 204) + man(70, 230, 0.98, 'sam', { mouth: 'laugh', eyes: 'happy', brows: 'up', arms: [[[-46, -146], [-48, -184], 'open'], [[48, -116], [62, -122], 'point']] }) +
        fkBox(142, 18, 172, 130, '#3A3F5C', 8) + fkFlat(fkR(152, 28, 152, 110, 3), '#D8F0FF') + fkFlat(fkR(152, 112, 152, 26, 3), '#A6DB8E') + fkBox(206, 148, 44, 12, '#3A3F5C', 2) + fkBox(176, 158, 104, 10, '#3A3F5C', 4) + dog(202, 130, 0.86, true) +
        fkLine('M250 84L292 112', 3) + [[256, 87, 30], [272, 97, 32], [287, 110, 50]].map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' + fkShape(fkR(-9, -5.5, 18, 11, 5.5), '#D9614C', 2, 2) + '</g>'; }).join('') + fkShape(fkC(166, 42, 6), RED, 0, 0) + fkLine('M154 78H164M154 92H160', 4, GOLD);
    },
    sulky: function () {
      var b = '', r, c;
      for (r = 0; r < 3; r++) for (c = 0; c < 6; c++) b += fkFlat('M' + (178 + c * 18 - r * 5) + ' ' + (186 + r * 9) + 'h18l-5 9h-18Z', (r + c) % 2 ? '#3A3F5C' : '#FFFFFF');
      return plain('#EAF7F0', '#CFE6D8', 196) + fkSofa(112, 222, 220, GRAPE) + sit(108, 230, 1.06, 'ali', { brows: 'cross', mouth: 'frown', look: [-6, -2], tilt: -8, blush: 'hot', arms: FOLD }) + fkTable(150, 326, 208) + fkShape('M176 184H292L276 216H160Z', WOOD, 3, 3) + b + fkShape(fkC(208, 184, 7), RED, 1, 1) + fkShape(fkC(244, 192, 7), RED, 1, 1) + fkShape(fkC(232, 176, 7), BLUE, 1, 1) + fkShape(fkC(264, 182, 7), BLUE, 1, 1) + trophy(296, 178, 0.5);
    },
    sulk: function () {
      return plain('#FFE4EC', '#F2B8C6', 196) + '<path d="M232 -400H720V640L340 250L232 196Z" fill="#F4C9D6"/>' + fkFlat('M232 196L340 250V640H-400V640Z', '#F2B8C6') + fkLine('M232 -20V196L340 252M232 196H-20', 4, '#C98A9C') +
        man(242, 232, 0.98, 'maya', { brows: 'cross', mouth: 'frown', look: [6, 2], tilt: 9, blush: 'hot', arms: FOLD }) + man(72, 232, 0.96, 'omar', { mouth: 'smile', look: [6, 0], brows: 'worried', arms: [LEFT, [[46, -106], [66, -112]]] }) + cake(148, 124, 0.62) + fkHand(134, 126, 8);
    },
    orchestration: function () {
      function ring(x, y, inner) { return fkShape(fkC(x, y, 36), '#FFFFFF', 3, 3) + inner; }
      return plain('#E6F1FF', '#C9DDF5', 206) + '<path d="M70 52L128 100M66 176L124 146M250 52L190 98M254 176L196 146" fill="none" stroke="' + GOLD + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 10"/>' + man(160, 234, 1, 'maya', { mouth: 'smile', look: [5, -3], arms: [[[-44, -100], [-20, -98]], [[48, -138], [54, -166]]] }) + '<g transform="rotate(-8 136 134)">' + page(114, 116, 40, 48, 4) + '</g>' + fkHand(140, 140, 8, '#8D5A3B') + fkLine('M210 72L230 34', 8) + fkLine('M210 72L230 34', 4, '#FFFFFF') + fkHand(214, 68, 8, '#8D5A3B') +
        ring(44, 46, cake(44, 68, 0.56)) + ring(44, 180, bouquet(44, 188, 0.6)) + ring(278, 46, fkCar(278, 64, 0.29, RED)) + ring(278, 180, fkWallClock(278, 180));
    },
    orchestrate: function () {
      return plain('#FFF1DE', '#F2D4AE', 200) + balloon(142, 46, 1, RED) + balloon(302, 44, 1, BLUE) + balloon(222, 26, 0.9, YELLOW) + man(178, 252, 0.88, 'sam', { noLegs: true, mouth: 'grin', look: [-5, 0], arms: null }) + man(256, 252, 0.88, 'ruth', { noLegs: true, mouth: 'smile', look: [-5, 0], arms: null }) + cake(217, 122, 0.66) + fkSofa(218, 232, 210, TEAL) + fkHand(174, 122, 8, '#C68B59') + fkHand(262, 122, 8) +
        man(62, 232, 1.02, 'sara', { brows: 'up', mouth: 'small', look: [6, 0], arms: [LEFT, [[44, -112], [8, -156], 'point']] }) + fkLine('M96 30L106 22M100 46H112', 4, GOLD);
    },
    orchestra: function () {
      return plain('#5B4A8C', '#C9874A', 176) + fkShape('M-20 -20H24Q20 80 -4 176H-20ZM340 -20H296Q300 80 324 176H340Z', RED, 5, 0) +
        man(150, 200, 0.72, 'maya', { eyes: 'shut', mouth: 'smile', arms: [[[-46, -116], [-10, -140]], [[46, -122], [38, -150]]] }) + '<g transform="translate(140 98) rotate(-32)">' + fkShape('M-22 0Q-20 -12 -8 -8Q0 -4 8 -8Q20 -10 20 0Q20 10 8 8Q0 4 -8 8Q-20 12 -22 0Z', ORANGE, 2, 2) + fkLine('M20 0H44', 5, '#5B3A20') + '</g>' + fkLine('M122 78L176 104', 3.5) +
        man(270, 196, 0.72, 'sam', { mouth: 'laugh', arms: [[[-50, -130], [-40, -158]], [[50, -130], [40, -158]]] }) + fkLine('M241 82L254 122M299 82L286 122', 5, '#F6D9A8') + fkBox(238, 126, 64, 50, BLUE, 6) + fkShape(fkE(270, 126, 32, 10), '#FFFFFF', 2, 2) +
        sit(212, 226, 0.76, 'omar', { eyes: 'shut', mouth: 'small', arms: [[[-46, -106], [-6, -128]], [[50, -92], [20, -70]]] }) + fkAt(212, 194, 0.82, fkBox(-4, -86, 8, 50, '#5B3A20', 2) + fkShape('M0 -40Q26 -40 22 -18Q16 -6 24 6Q34 34 0 34Q-34 34 -24 6Q-16 -6 -22 -18Q-26 -40 0 -40Z', '#D9614C', 4, 4) + fkLine('M0 -60V24M-12 -2v8M12 -2v8M0 34V46', 2.5)) + fkLine('M192 192L252 178', 4) + fkHand(228, 184, 6) +
        fkBox(24, 206, 84, 22, '#8B5A2B', 4) + man(66, 208, 0.9, 'ali', { top: '#2B3152', bottom: '#2B3152', beard: false, mouth: 'smile', look: [6, 0], arms: [[[-46, -140], [-48, -174], 'open'], [[50, -138], [62, -166]]] }) + fkLine('M122 58L144 26', 7) + fkLine('M122 58L144 26', 3.5, '#FFFFFF') + notes(182, 32, 0.8, YELLOW) + notes(236, 28, 0.7, YELLOW);
    },
    oblivious: function () {
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#D8F0FF"/><rect x="-400" y="170" width="1120" height="500" fill="#C9C3B8"/><path d="M-400 170H720M-400 236H720" stroke="#A9A294" stroke-width="5"/></g>' + fkBox(-20, 40, 86, 130, '#FFE3BF', 0) + fkBox(0, 62, 26, 30, '#9FDCFF', 2) + fkBox(250, 20, 90, 150, '#F2A6A0', 0) + fkBox(268, 44, 26, 30, '#9FDCFF', 2) + fkBox(268, 96, 26, 30, '#9FDCFF', 2) +
        fkFlat(fkE(224, 212, 60, 17), '#1B1F3D') + fkOut(fkE(224, 212, 60, 17), 5) + fkLine('M172 210Q180 200 222 200Q266 200 276 210', 4, '#5A6390') +
        man(112, 222, 1, 'ali', { look: [4, 6], mouth: 'smile', eyes: 'open', arms: [LEFT, [[42, -100], [22, -118]]], legs: [[[-8, -80], [-32, -10]], [[8, -80], [54, -22]]] }) + phone(136, 96, 1.1, 14) + fkHand(134, 107, 8) + notes(160, 62, 0.6, BLUE) + fkLine('M206 178l-8 -14M224 176v-16M242 178l8 -14', 5, RED);
    },
    oblivion: function () {
      function star(x, y, s) { return fkAt(x, y, s, fkShape('M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z', YELLOW, 1, 1)); }
      function face() { return fkShape('M44 232Q46 168 100 166Q154 168 156 232Z', PINK, 5, 4) + fkHead(100, 112, 52, { hair: 'long', hairCol: '#C9874A', mouth: 'laugh', eyes: 'happy' }); }
      return steps(['<rect width="200" height="240" fill="#7A52E0"/>' + face() + star(34, 70, 1.9) + star(164, 66, 1.9) + star(100, 24, 1.6) + star(172, 150, 1.4) + star(28, 150, 1.4),
        '<rect width="200" height="240" fill="#CFC8DC"/><g opacity=".38">' + face() + '</g>' + fkShape('M150 -4H204V70L176 60L170 34L152 22Z', '#B9A58C', 2, 2) + fkLine('M20 200L60 176L52 158', 3),
        '<rect width="200" height="240" fill="#B9A58C"/>' + fkShape('M-4 214L34 206L48 224L90 216L120 232L160 220L204 230V244H-4Z', '#CFC8DC', 2, 2) + fkLine('M200 0L88 118M200 0L40 40M200 0L166 156M52 38Q80 60 96 108Q130 116 168 146M94 28Q112 46 124 76Q146 84 174 104M136 18Q146 28 152 48Q164 54 186 58', 3.5, '#F7F9FF') + fkLine('M96 110V150', 2.5) + fkShape(fkC(96, 158, 9), INK, 0, 0) + fkLine('M88 154L76 146M88 160L74 162M104 154L116 146M104 160L118 162', 3)], { fills: ['#7A52E0', '#CFC8DC', '#B9A58C'] });
    },
    contingency: function () {
      return fkRoom({ garden: true, rain: true }) + cloud(50, 14, 1, '#8D97B8') + cloud(180, 6, 1.1, '#8D97B8') + cloud(290, 16, 0.9, '#8D97B8') + rain(-10, 340, 30, 230) + fkFlat('M42 92H278V232H42Z', '#D5E8D0') + fkFlat('M42 198H278V240H42Z', '#A6DB8E') + fkLimb([[46, 92], [46, 230]], 6, '#FFFFFF') + fkLimb([[274, 92], [274, 230]], 6, '#FFFFFF') +
        man(112, 260, 0.8, 'sara', { noLegs: true, mouth: 'laugh', eyes: 'happy', arms: [LEFT, [[44, -116], [36, -146]]] }) + man(208, 260, 0.8, 'sam', { noLegs: true, mouth: 'laugh', arms: [[[-44, -116], [-36, -146]], RIGHT] }) + fkAt(147, 152, 0.72, fkCup(0, 0, ORANGE)) + fkAt(173, 152, 0.72, fkCup(0, 0, ORANGE)) + fkHand(140, 144, 7) + fkHand(180, 144, 7, '#C68B59') +
        fkTable(70, 250, 192) + cake(160, 192, 0.62) + fkShape('M22 94Q60 34 160 24Q260 34 298 94Z', YELLOW, 6, 5) + fkFlat('M84 92Q100 46 140 28Q124 54 124 92ZM196 92Q196 54 180 28Q220 46 236 92Z', '#FFFFFF') + fkOut('M22 94Q60 34 160 24Q260 34 298 94Z') + fkLine('M22 94H298', 4);
    },
    contingent: function () {
      return plain('#EAF7F0', '#CFE6D8', 206) + man(82, 262, 0.98, 'maya', { noLegs: true, look: [5, -5], brows: 'worried', mouth: 'flat', arms: [[[-46, -104], [-24, -152]], null] }) +
        bubble(132, 6, 180, 108, 118, 78, '<clipPath id="cgb"><path d="' + fkR(4, 4, 172, 100, 20) + '"/></clipPath><g clip-path="url(#cgb)"><rect width="180" height="60" fill="#CDEBFF"/><rect y="56" width="180" height="20" fill="#5CB8E6"/><rect y="72" width="180" height="40" fill="#F6D9A8"/>' + fkShape(fkC(30, 28, 11), YELLOW, 1, 1) + fkLimb([[138, 92], [130, 60], [140, 34]], 7, '#A0703F') + fkShape('M140 34Q112 16 104 40Q124 30 140 34ZM140 34Q168 14 178 40Q158 30 140 34ZM140 34Q126 40 120 60Q138 52 140 34ZM140 34Q158 42 162 62Q142 54 140 34Z', GREEN, 1, 1) + '</g>' + fkOut(fkR(0, 0, 180, 108, 24)) + lock(72, 58, 1.35), true) +
        fkTable(-20, 340, 200) + [0, 1, 2, 3, 4, 5, 6].map(function (k) { return fkBox(176 + (k % 3) * 5, 188 - k * 10, 92, 11, k % 2 ? '#FFFFFF' : '#E3E9F8', 1); }).join('') + page(104, 182, 56, 18, 1) + arm(82, 262, 0.98, 'maya', {}, 1, [[50, -98], [38, -78]]);
    },
    wonky: function () {
      return plain('#FFF1DE', '#F2D4AE', 206) + '<g transform="rotate(-14 246 62)">' + fkBox(204, 30, 84, 62, '#FFFFFF', 3) + fkFlat('M212 84L234 54L248 72L260 60L280 84Z', '#8FD6A0') + fkShape(fkC(262, 46, 6), YELLOW, 0, 0) + '</g>' + fkLine('M246 14L238 26M246 14L262 24', 3) +
        fkBox(66, 140, 15, 82, fkDark(WOOD, 0.8), 3) + fkBox(218, 164, 15, 58, fkDark(WOOD, 0.8), 3) + '<g transform="rotate(12 150 152)">' + fkShape(fkR(38, 134, 226, 20, 7), WOOD, 0, 5) + '</g>' +
        '<g transform="translate(206 140) rotate(24)">' + fkShape('M-20 -36H20V-8Q20 4 8 4H-8Q-20 4 -20 -8Z', TEAL, 3, 3) + fkLine('M20 -30Q34 -30 32 -18Q30 -8 18 -10', 4) + fkFlat('M-20 -36H20L32 -48L38 -30L24 -24Z', '#8B5A2B') + '</g>' + fkDrop(256, 128, 0.5, '#8B5A2B') + fkDrop(268, 158, 0.5, '#8B5A2B') + fkLine('M150 104L172 110M140 118L164 125', 4, GOLD);
    },
    insidiousness: function () {
      function ant(x, y, t) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (t || 0) + ')">' + fkLine('M-6 0l-4 7M0 0v8M6 0l4 7M-6 0l-4 -7M0 0v-8M6 0l4 -7', 2) + fkShape(fkE(-7, 0, 7, 5), '#FFE27A', 0, 0) + fkShape(fkC(3, 0, 4), '#FFE27A', 0, 0) + fkShape(fkC(11, 0, 4.5), ORANGE, 0, 0) + '</g>'; }
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#D8F0FF"/><rect x="-400" y="118" width="1120" height="600" fill="#9C6B45"/><rect x="-400" y="112" width="1120" height="12" fill="#7CC96B"/></g>' + fkAt(160, 116, 1.16, house(0, 0, 1, '#FFE3BF', RED)) + fkSpark(82, 40, 0.8) + fkSpark(238, 40, 0.8) + flower(82, 88, 0.6, PINK) + flower(240, 88, 0.6, YELLOW) +
        fkBox(42, 128, 236, 34, '#EBC08F', 2) + fkBox(58, 160, 32, 90, '#EBC08F', 2) + fkBox(230, 160, 32, 90, '#EBC08F', 2) + '<g>' + fkLine('M56 146Q80 134 100 148T146 142T190 150T236 140T264 148M74 146V176Q64 190 78 206V240M246 144V172Q256 188 242 202V240M120 146V162', 11, '#5B3A20') + '</g>' +
        ant(100, 147, 10) + ant(168, 146, 0) + ant(222, 144, 180) + ant(73, 190, 90) + ant(248, 192, 80) + ant(130, 190, -20) + ant(182, 206, 160) + fkLine('M120 162Q124 178 118 188Q150 214 172 206Q200 214 232 206', 8, '#7A5230') + ant(150, 208, 0) + ant(204, 209, 180);
    },
    insidious: function () {
      var wall = '', spots = '', k, a, r;
      for (k = -12; k < 330; k += 36) wall += fkLine('M' + k + ' -20V200', 7, '#F9DDBB');
      /* patches of mould on the wall: [x, y, size], each a pale stain full of dark spots */
      [[292, 176, 38], [232, 172, 24], [302, 98, 28], [244, 116, 19], [196, 138, 11], [308, 34, 21], [262, 58, 13], [204, 84, 9], [226, 32, 7], [172, 108, 5]].forEach(function (p) {
        spots += dot(p[0], p[1], p[2], 'rgba(150,140,95,.4)');
        for (k = 0; k < p[2] * 1.3; k++) { a = k * 2.4; r = Math.sqrt(k / (p[2] * 1.3)) * p[2] * 1.12; spots += dot((p[0] + Math.cos(a) * r).toFixed(1), (p[1] + Math.sin(a) * r).toFixed(1), (1.6 + (k * 7 % 5) * 0.8 + (1 - r / p[2]) * 3).toFixed(1), k % 3 ? '#454F45' : '#66745F'); }
      });
      return plain('#FFF1DE', '#E3BE8E', 206) + wall + spots + fkBox(-20, 200, 360, 8, '#FFFFFF', 0) +
        fkSofa(120, 232, 224, '#FFB45C') + sit(96, 236, 1, 'maya', { look: [0, 5], mouth: 'smile', arms: [[[-46, -106], [-26, -110]], [[46, -106], [26, -110]]] }) + fkAt(-8, 6, 1, fkShape('M70 122L104 131L138 122V162L104 171L70 162Z', BLUE, 3, 3) + fkLine('M104 131V171', 3) + fkHand(72, 146, 7, '#8D5A3B') + fkHand(136, 146, 7, '#8D5A3B'));
    },
    pavilions: function () {
      function tent(x, gy, s, c, f) { return fkAt(x, gy, s, fkLine('M0 -138V-176', 4) + fkShape('M2 -176L30 -167L2 -156Z', f, 1, 1) + fkShape('M-50 -78H50V0H-50Z', '#FFFFFF', 6, 0) + fkFlat('M-50 -78H-32V0H-50ZM-14 -78H4V0H-14ZM22 -78H40V0H22Z', c) + fkOut('M-50 -78H50V0H-50Z') + fkShape('M-20 0V-44Q0 -70 20 -44V0Z', '#3A3F5C', 0, 0) + fkShape('M0 -140Q-10 -104 -62 -82Q-62 -66 -50 -66Q-38 -66 -37 -78Q-36 -66 -25 -66Q-13 -66 -12 -78Q-11 -66 0 -66Q12 -66 13 -78Q14 -66 25 -66Q37 -66 38 -78Q39 -66 50 -66Q62 -66 62 -82Q10 -104 0 -140Z', c, 6, 4)); }
      return fkRoom({ garden: true, sun: false }) + tent(58, 210, 0.86, BLUE, YELLOW) + tent(262, 210, 0.86, GREEN, RED) + tent(160, 230, 1.12, RED, BLUE);
    },
    pavilion: function () {
      return fkRoom({ garden: true, sunX: 296 }) + fkBox(24, 96, 200, 96, '#FFFFFF', 2) + fkBox(100, 34, 48, 44, '#FFFFFF', 2) + fkShape('M90 36L124 10L158 36Z', GREEN, 3, 3) + fkShape(fkC(124, 54, 14), '#FFF3CC', 1, 1) + fkLine('M124 54V46M124 54L130 57', 3) + fkShape('M8 100L36 68H212L240 100Z', GREEN, 5, 4) + fkBox(42, 120, 40, 34, '#9FDCFF', 2) + fkBox(166, 120, 40, 34, '#9FDCFF', 2) + fkBox(104, 118, 40, 74, '#8B5A2B', 2) + [24, 86, 154, 214].map(function (x) { return fkBox(x, 100, 9, 92, '#FFFFFF', 1); }).join('') + fkBox(14, 188, 220, 12, '#C9A36F', 2) + fkLine('M34 166H84M160 166H214', 5) +
        man(270, 230, 0.9, 'sam', { top: '#F7F9FF', bottom: '#F7F9FF', mouth: 'smile', look: [-4, 0], arms: [[[-44, -110], [-46, -90]], RIGHT] }) + '<g transform="translate(228 152) rotate(12)">' + fkBox(-4, -26, 8, 28, RED, 3) + fkBox(-9, 0, 18, 68, '#F6D9A8', 4) + '</g>' + fkHand(229, 146, 8, '#C68B59') + [186, 196, 206].map(function (x) { return fkLine('M' + x + ' 204V232', 4, WOOD); }).join('');
    },
    distillation: function () {
      return plain('#E6F1FF', '#C9DDF5', 226) + fkTable(-20, 340, 212) + fkBox(52, 192, 48, 22, '#8D97B8', 4) + flame(74, 192, 0.6) + fkLine('M34 212L48 148M118 212L104 148M40 150H112', 6) +
        fkShape('M64 46H88V88Q118 100 118 124Q118 148 76 148Q34 148 34 124Q34 100 64 88Z', '#F2FAFF', 0, 0) + fkFlat('M37 120Q76 112 115 120Q117 145 76 145Q35 145 37 120Z', '#5CB8E6') + fkOut('M64 46H88V88Q118 100 118 124Q118 148 76 148Q34 148 34 124Q34 100 64 88Z') + [[58, 130, 5], [78, 134, 6], [96, 128, 5], [70, 116, 4], [90, 114, 4]].map(function (p) { return fkOut(fkC(p[0], p[1], p[2]), 2.5); }).join('') + fkLine('M66 104q-5 -8 0 -15M82 104q-5 -8 0 -15', 4, '#A3AECB') +
        fkLine('M76 44Q76 24 98 28L252 108V126', 16) + fkLine('M76 44Q76 24 98 28L252 108V126', 9, '#EAF7FF') + fkBox(60, 34, 32, 14, WOOD, 4) + '<g transform="rotate(27.5 176 69)">' + fkShape(fkR(132, 52, 88, 34, 12), '#9FDCFF', 0, 5) + fkLine('M132 69H220', 9) + fkLine('M132 69H220', 4, '#FFFFFF') + '</g>' +
        fkDrop(252, 144, 0.62) + fkShape('M224 160H280L276 210H228Z', '#F2FAFF', 0, 0) + fkFlat('M227 182H277L274.5 207H229.5Z', '#7CCBFF') + fkOut('M224 160H280L276 210H228Z') + fkSpark(300, 158, 0.8) + fkSpark(206, 176, 0.6);
    },
    distil: function () {
      function b(x, y, w, h, c, t) { return '<g transform="rotate(' + t + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + fkBox(x, y, w, h, c, 3) + fkFlat(fkR(x + 4, y + h - 9, w - 5, 6, 0), '#FFFFFF') + fkLine('M' + (x + 12) + ' ' + (y + 9) + 'H' + (x + w - 14), 3, 'rgba(255,255,255,.8)') + '</g>'; }
      return plain('#FFF1DE', '#F2D4AE', 206) + b(94, 34, 64, 26, RED, -18) + b(158, 28, 68, 26, BLUE, 14) + b(118, 4, 62, 26, GREEN, 8) + b(116, 56, 88, 28, YELLOW, -4) + b(32, 14, 58, 24, GRAPE, -24) + b(232, 12, 58, 24, ORANGE, 22) + fkArrow('M58 48Q66 66 82 70', [92, 74], -80) + fkArrow('M262 46Q254 64 240 70', [230, 74], 80) +
        fkShape('M70 82H250L182 142V168H138V142Z', '#C9D3EA', 7, 4) + fkShape(fkE(160, 82, 90, 9), '#A3AECB', 0, 3) + '<g transform="rotate(-3 160 204)">' + page(130, 172, 60, 62, 5) + '</g>' + fkSpark(214, 194, 1) + fkSpark(106, 204, 0.8);
    },
    exultant: function () {
      return plain('#D8F0FF', '#BFE6A8', 206) + paperBits([[24, 30], [58, 84], [92, 22], [40, 140], [226, 24], [262, 70], [294, 30], [280, 128], [100, 96], [228, 104], [300, 176], [20, 186]]) + fkBox(12, 220, 98, 50, '#E3E9F8', 3) + fkBox(210, 224, 98, 50, '#E3E9F8', 3) + fkBox(104, 204, 112, 70, YELLOW, 3) + label(160, 236, '1', 30) +
        man(160, 206, 0.74, 'sara', { mouth: 'laugh', eyes: 'happy', brows: 'up', arms: [[[-46, -158], [-20, -210]], [[46, -158], [20, -210]]] }) + trophy(160, 54, 0.86) + fkHand(146, 54, 8) + fkHand(174, 54, 8) + fkLine('M114 24L100 16M110 44H94M206 24L220 16M210 44H226', 5, GOLD);
    },
    exult: function () {
      return plain('#FFF3CC', '#F0D48A', 206) + fkShadow(150, 228, 40) + man(150, 218, 0.88, 'ali', { mouth: 'laugh', eyes: 'happy', lift: 14, arms: [[[-48, -170], [-54, -214]], [[48, -170], [52, -206]]], legs: [[[-10, -94], [-58, -66], [-40, -30]], [[10, -94], [58, -72], [54, -34]]] }) + '<g transform="rotate(12 222 44)">' + page(196, 6, 56, 70, 4) + fkLine('M204 46L218 62L246 26', 10, GREEN) + '</g>' + fkHand(197, 26, 8) + fkSpark(56, 60, 1.2) + fkSpark(40, 130, 0.9) + fkSpark(272, 130, 1.2);
    },
    flaunting: function () {
      return plain('#2F3A78', '#6B5AA8', 200) + man(108, 230, 1.04, 'ali', { top: '#8C5CF0', bottom: '#5E35C2', collar: false, eyes: 'half', brows: 'up', mouth: 'grin', look: [5, 0], arms: [[[-52, -96], [-28, -80]], [[50, -112], [58, -152]]] }) + fkLine('M92 90Q108 122 124 90', 7) + fkLine('M92 90Q108 122 124 90', 3.5, YELLOW) + fkShape(fkC(108, 110, 7), YELLOW, 1, 1) +
        fkBox(154, 82, 26, 12, GOLD, 3) + fkShape(fkC(167, 88, 15), YELLOW, 3, 3) + fkShape(fkC(167, 88, 9), '#FFFFFF', 0, 0) + fkLine('M167 88V82M167 88L171 90', 2.5) + fkLine('M190 74L204 66M194 92H210M182 62L190 48M146 70L138 60', 5, YELLOW) + fkSpark(200, 48, 0.9) + man(264, 230, 0.92, 'maya', { eyes: 'half', mouth: 'flat', brows: 'cross', look: [-6, 0], arms: FOLD });
    },
    flaunt: function () {
      return fkRoom({ garden: true, road: 196, roadH: 60, sunX: 24 }) + man(92, 236, 0.98, 'maya', { top: PINK, dress: true, legCol: '#8D5A3B', mouth: 'grin', arms: [[[-50, -150], [-26, -200]], null] }) + shades(92, 54, 1.05) + [[72, 98], [80, 104], [88, 107], [96, 107], [104, 104], [112, 98]].map(function (p) { return fkShape(fkC(p[0], p[1], 4), '#FFFFFF', 0, 0); }).join('') + fkCar(198, 236, 1.06, YELLOW) +
        [[142, 126], [214, 98], [292, 142], [250, 186]].map(function (p, k) { return fkAt(p[0], p[1], k % 2 ? 0.8 : 1.1, fkShape('M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z', '#FFFFFF', 0, 0)); }).join('') + fkLine('M176 84L170 72M240 84L250 72M208 74V62', 5, GOLD) + arm(92, 236, 0.98, 'maya', { top: PINK, dress: true }, 1, [[56, -112], [74, -92], 'open']);
    },
    subsidized: function () {
      return plain('#EAF7F0', '#CFE6D8', 200) + fkTable(-20, 340, 176) + fkAt(160, 168, 1.5, fkPlate(0, 0, 40) + fkFlat('M-28 -4Q-26 -22 -8 -20Q0 -28 10 -18Q28 -18 28 -4Z', '#F6D9A8') + fkShape('M-4 -8Q-8 -24 8 -24Q24 -22 20 -6Z', '#C9713A', 2, 2) + fkFlat(fkC(-18, -10, 5) + fkC(-11, -15, 5), GREEN)) + fkLine('M146 116q-7 -9 0 -18M166 112q-7 -9 0 -18', 4, '#8D97B8') +
        fkLimb([[-20, 90], [36, 146]], 22, ORANGE) + fkHand(44, 153, 12) + coin(58, 176, 13) + fkBox(228, 6, 74, 78, '#8FA3D9', 3) + [0, 1, 2, 3, 4, 5].map(function (k) { return fkFlat(fkR(238 + (k % 3) * 20, 16 + (k > 2 ? 24 : 0), 13, 15, 1), '#FFF3CC'); }).join('') + fkBox(256, 62, 18, 22, '#34406F', 1) + fkLimb([[340, 98], [284, 146]], 26, '#34406F') + fkBox(270, 138, 14, 18, '#FFFFFF', 3) + fkHand(266, 154, 13, '#8D5A3B') + coin(232, 178, 13) + coin(260, 184, 13) + coin(288, 178, 13);
    },
    subsidize: function () {
      return fkRoom({ garden: true, road: 190, roadH: 60, sun: false }) + fkBox(8, 104, 158, 104, RED, 14) + [20, 58, 96].map(function (x) { return fkBox(x, 118, 32, 36, '#CDEBFF', 4); }).join('') + fkBox(134, 118, 26, 76, '#CDEBFF', 3) + fkFlat('M8 164H130V172H8Z', '#FFFFFF') + fkBox(46, 92, 60, 14, '#3A3F5C', 3) + fkHead(74, 140, 11, who('ruth', { mouth: 'smile' })) + fkHead(36, 140, 11, who('ali', { mouth: 'smile' })) + [44, 128].map(function (x) { return fkShape(fkC(x, 210, 16), '#3A3F5C', 2, 2) + dot(x, 210, 6, '#C9D3EA'); }).join('') +
        fkBox(218, 40, 104, 60, '#FFF3CC', 0) + fkShape('M208 42L270 8L332 42Z', '#C9D3EA', 2, 2) + [228, 252, 276, 300].map(function (x) { return fkBox(x, 46, 10, 52, '#FFFFFF', 0); }).join('') + fkLimb([[226, 72], [150, 40], [102, 42]], 20, '#34406F') + fkHand(96, 44, 14) + coin(92, 66, 9) + coin(72, 60, 9) + coin(110, 72, 9) + coin(62, 80, 9) + coin(88, 86, 9) +
        man(238, 234, 0.76, 'sam', { mouth: 'smile', look: [-6, 0], arms: [[[-46, -114], [-70, -118]], RIGHT] }) + coin(182, 142, 7);
    },
    subsidy: function () {
      function ears(y, off) { var out = '', x; for (x = off; x < 330; x += 22) out += fkLine('M' + x + ' ' + (y + 34) + 'V' + y, 4, GOLD) + fkShape(fkE(x, y - 6, 6, 13), YELLOW, 1, 1); return out; }
      return fkRoom({ garden: true, sunX: 160 }) + fkFlat('M-400 168H720V640H-400Z', '#F6D58A') + ears(158, 4) + man(84, 226, 0.98, 'maya', { top: '#34406F', bottom: '#34406F', mouth: 'smile', look: [6, 0], arms: [LEFT, [[46, -110], [66, -108]]] }) + man(238, 226, 0.88, 'ali', { top: GREEN, bottom: BLUE, mouth: 'laugh', eyes: 'happy', arms: [[[-46, -108], [-60, -100]], [[46, -150], [44, -190], 'open']] }) + hat(238, 57, 0.84, '#F6D58A', RED) + moneyBag(164, 128, 0.92) + fkHand(148, 120, 8, '#8D5A3B') + fkHand(181, 128, 8) + ears(218, 14) + ears(230, 2);
    },
    discretionary: function () {
      return plain('#FFE4EC', '#F2B8C6', 200) + man(260, 236, 0.98, 'sam', { top: '#FFFFFF', bottom: '#2B3152', mouth: 'smile', look: [-5, 0], arms: [[[-38, -106], [-10, -98]], RIGHT] }) + fkShape('M252 104L238 96V114ZM268 104L282 96V114Z', INK, 0, 0) + fkShape('M238 158H282V206H238Z', '#2B3152', 0, 0) + man(78, 262, 1, 'sara', { noLegs: true, look: [6, 5], mouth: 'flat', brows: 'up', arms: [[[-46, -104], [-16, -150]], null] }) +
        fkTable(-20, 216, 188) + fkFlat('M136 126H184V178Q184 186 176 186H144Q136 186 136 178Z', '#EAF7FF') + coin(150, 176, 8) + coin(168, 177, 8) + coin(159, 165, 8) + fkOut('M136 126H184V178Q184 186 176 186H144Q136 186 136 178Z') + fkLine('M132 126H188', 7) + fkHeart(160, 144, 0.5) + arm(78, 262, 1, 'sara', {}, 1, [[46, -98], [34, -102]]) + coin(112, 146, 9) + coin(46, 180, 8) + coin(64, 184, 8) + coin(82, 180, 8) + mark(116, 58, '?', 38, BLUE);
    },
    discretion: function () {
      return plain('#E9E4FF', '#CFC4F2', 200) + man(110, 232, 0.98, 'maya', { mouth: 'small', brows: 'up', look: [5, 0], arms: [null, [[46, -118], [8, -158], 'point']] }) + '<g transform="rotate(-6 92 140)">' + fkBox(60, 112, 70, 58, '#F6B84A', 4) + fkBox(60, 104, 30, 12, '#F6B84A', 3) + lock(95, 138, 0.9) + '</g>' + arm(110, 232, 0.98, 'maya', {}, 0, [[-54, -94], [-28, -66]]) +
        man(250, 232, 0.98, 'ali', { tilt: -12, look: [-7, 2], eyes: 'wide', brows: 'up', mouth: 'o', arms: [[[-44, -112], [-42, -158], 'open'], RIGHT] }) + mark(292, 34, '?', 32, BLUE);
    },
    debunk: function () {
      return plain('#4A5AA0', '#2F3A78', 200) + fkShape(fkC(298, 30, 15), '#FFF3CC', 0, 0) + fkShape(fkE(232, 184, 36, 9), '#3A3F5C', 0, 0) + fkLimb([[232, 186], [232, 92]], 8, WOOD) + fkShape('M196 184Q214 194 232 194Q250 194 268 184L258 232Q232 240 206 232Z', '#5CB8E6', 5, 4) + fkLine('M196 186Q188 222 232 218Q276 222 268 186', 3.5) + fkShape('M212 92Q206 60 190 26L202 32L212 22L222 32L232 20L242 32L252 22L262 32L274 26Q258 60 252 92Z', '#F6D58A', 4, 3) + fkLine('M220 86Q216 60 206 42M228 86L223 44M236 86L241 44M244 86Q248 60 258 42', 3, GOLD) + fkBox(210, 86, 44, 12, RED, 2) +
        man(84, 232, 1.02, 'sara', { mouth: 'grin', look: [6, 0], brows: 'up', arms: [LEFT, [[50, -150], [76, -170]]] }) + fkShape('M142 34Q158 16 180 28Q194 40 184 60Q172 78 178 104Q182 132 168 154Q160 142 150 156Q142 144 130 154Q122 142 112 146Q124 116 126 90Q124 52 142 34Z', '#FFFFFF', 5, 4) + '<g transform="translate(-8 0) rotate(8 164 72)">' + fkShape(fkE(154, 66, 6, 9), INK, 0, 0) + fkShape(fkE(176, 66, 6, 9), INK, 0, 0) + fkShape(fkE(164, 92, 8, 11), INK, 0, 0) + '</g>' + fkHand(160, 32, 9) + fkLine('M272 104L286 96M272 126H290M272 148L286 156', 5, YELLOW);
    },
    bunk: function () {
      return plain('#5B4A8C', '#3F3370', 200) + [[30, 30], [120, 22], [200, 34], [290, 26], [160, 60]].map(function (p) { return fkAt(p[0], p[1], 0.7, fkShape('M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z', YELLOW, 0, 0)); }).join('') + man(84, 262, 1, 'ruth', { noLegs: true, top: GRAPE, eyes: 'shut', mouth: 'O', brows: 'up', arms: null }) + fkShape('M50 66Q52 38 84 38Q116 38 118 66Q84 52 50 66Z', RED, 3, 3) + coin(84, 50, 6) + dot(54, 88, 5, YELLOW) + dot(114, 88, 5, YELLOW) + man(252, 262, 1, 'omar', { noLegs: true, eyes: 'half', mouth: 'flat', brows: 'cross', look: [-6, 0], tilt: 6, arms: FOLD }) +
        fkTable(-20, 340, 204, RED) + fkShape('M144 200H182L190 214H136Z', GOLD, 2, 2) + fkShape(fkC(163, 172, 31), '#BFE8FF', 3, 4) + fkFlat('M142 182q10 -14 20 -4t24 -6q-2 22 -24 24q-14 0 -20 -14Z', '#E6D8FF') + fkLine('M146 160Q150 150 160 148', 5, '#FFFFFF') + arm(84, 262, 1, 'ruth', { top: GRAPE }, 0, [[-46, -98], [22, -84], 'open']) + arm(84, 262, 1, 'ruth', { top: GRAPE }, 1, [[60, -136], [98, -132], 'open']) + fkLine('M118 146l-6 -6M206 150l8 -6M212 170h10', 4, YELLOW);
    },
    imperil: function () {
      return fkRoom({ garden: true, sun: false }) + fkFlat('M-400 150H720V640H-400Z', '#5CB8E6') + man(78, 262, 0.9, 'sara', { noLegs: true, eyes: 'wide', brows: 'worried', mouth: 'O', look: [6, 0], arms: CHEEKS }) + man(242, 262, 0.9, 'sam', { noLegs: true, eyes: 'wide', brows: 'worried', mouth: 'wide', look: [-6, 0], arms: UP }) + fkShape('M148 176Q142 110 118 92Q134 84 146 98Q144 66 160 56Q176 66 174 98Q186 84 202 92Q178 110 172 176Z', '#CDEBFF', 2, 3) + fkLine('M160 166V84M152 166Q150 130 142 112M168 166Q170 130 178 112', 4, '#5AA9E6') + fkDrop(108, 116, 0.6) + fkDrop(212, 116, 0.6) + fkDrop(160, 34, 0.7) +
        fkShape('M12 162H308Q296 226 254 232H66Q24 226 12 162Z', '#C9713A', 7, 5) + fkBox(4, 156, 312, 14, '#8B5A2B', 6) + fkLine('M30 192H290M44 212H276', 3, '#8B5A2B') + fkShape('M142 184L154 190L166 180L178 192L174 210L160 204L146 212Z', '#1B1F3D', 0, 0) + wave(222, '#3E9BD0', '#FFFFFF');
    },
    peril: function () {
      return fkRoom({ garden: true, sun: false }) + cloud(40, 70, 0.6) + fkShape('M340 -20H214L226 16L200 40L216 92L196 130L218 176L204 250H340Z', '#A08C78', 10, 5) + fkLine('M236 40L262 60L254 92M240 132L276 150M232 190L262 206M290 20L300 56', 4, '#7A6856') + fkFlat('M200 -20H340V-4H206Z', '#7CC96B') +
        fkLine('M206 24L120 34', 9) + fkLine('M206 24L120 34', 5, '#F6D58A') + fkShape(fkC(210, 24, 8), '#C9D3EA', 1, 1) + fkLine('M118 34V62', 9) + fkLine('M118 34V62', 5, '#F6D58A') + fkLine('M118 62V80', 3.5) + fkLine('M118 62V80', 1.6, '#F6D58A') + fkLine('M112 58L102 68M124 58L134 70M113 84L104 76M123 84L132 76M116 60L108 72M121 60L128 73', 3.5, GOLD) + fkLine('M118 80V232', 9) + fkLine('M118 80V232', 5, '#F6D58A') +
        man(94, 262, 0.84, 'sam', { eyes: 'wide', brows: 'worried', mouth: 'wide', look: [5, -7], tilt: 0, arms: [[[-40, -100], [22, -106]], [[52, -146], [28, -202]]], legs: [[[-10, -80], [-34, -52], [-18, -24]], [[10, -80], [36, -50], [22, -20]]] }) + helmet(94, 100, 0.86) + fkHand(118, 92, 8, '#C68B59') + fkHand(116, 173, 8, '#C68B59') + fkLine('M92 50L80 44M92 70H78M146 50L158 44M146 70H160', 5, RED) + fkDrop(54, 112, 0.7);
    },
    bashfully: function () {
      return plain('#FFF1DE', '#F2D4AE', 200) + man(82, 232, 1, 'sara', { mouth: 'smile', look: [6, 0], arms: [LEFT, [[48, -110], [70, -122]]] }) + flower(154, 92, 0.92, RED) + fkHand(152, 110, 8) + man(238, 232, 1, 'ali', { blush: 'hot', eyes: 'half', look: [4, 9], mouth: 'smile', brows: 'worried', tilt: 10, arms: [[[-40, -98], [-10, -92]], [[44, -150], [22, -200]]], legs: [[[-10, -80], [-6, -12]], [[10, -80], [-2, -14]]] }) + fkHeart(158, 36, 0.9) + fkLine('M196 52l-10 -4M194 66h-10', 4, '#F08A9C');
    },
    bashful: function () {
      return plain('#E4F8EC', '#BFE3CC', 206) + fkBox(24, 0, 140, 206, '#CDEBFF', 0) + man(142, 236, 1, 'sam', { blush: 'hot', mouth: 'small', brows: 'worried', eyes: 'open', look: [6, 2], tilt: 12, arms: null }) + fkShape('M-10 6H130Q120 60 136 110Q126 170 138 226Q120 220 104 228Q84 220 66 228Q44 220 24 228Q6 220 -10 228Z', RED, 8, 4) + fkLine('M26 14V216M60 14V218M94 14V216M116 30V200', 4, '#B8334A') + fkBox(-20, 0, 220, 10, WOOD, 4) + fkHand(134, 128, 9, '#C68B59') + fkLine('M126 118H134M125 126H133M126 134H134', 2.5) +
        man(262, 236, 0.96, 'maya', { mouth: 'smile', look: [-6, 0], brows: 'up', arms: [[[-46, -106], [-68, -112], 'open'], RIGHT] });
    },
    rebuked: function () {
      function shelf(y, seed) { var out = fkBox(-20, y, 360, 8, WOOD, 0), x = -6, k = seed, c = [RED, BLUE, GREEN, YELLOW, GRAPE, ORANGE, TEAL]; while (x < 326) { var h = 34 + (k * 7 % 14), w = 11 + (k * 5 % 6); out += fkFlat(fkR(x, y - h, w, h, 1), c[k % 7]) + fkOut(fkR(x, y - h, w, h, 1), 2); x += w + 1; k++; } return out; }
      return plain('#E8D2B0', '#C9A36F', 206) + shelf(56, 1) + shelf(116, 4) + shelf(176, 2) + man(96, 232, 1.04, 'ruth', { brows: 'cross', mouth: 'O', look: [6, 0], arms: [[[-48, -106], [-26, -84]], [[50, -122], [84, -128], 'point']] }) + man(248, 232, 0.96, 'ali', { brows: 'worried', mouth: 'frown', look: [-2, 9], blush: 'hot', tilt: 6, arms: [LEFT, [[46, -108], [24, -118]]] }) + phone(272, 112, 1.1, 8) + fkHand(271, 122, 8) + fkLine('M288 96q8 6 8 16M298 88q12 10 12 26', 4, INK) + fkLine('M176 62L190 56M178 78H194M174 46L184 34', 5, RED);
    },
    rebuke: function () {
      return plain('#E6F1FF', '#C9DDF5', 200) + fkAt(158, 46, 1.25, fkWallClock(0, 0)) + man(82, 232, 1.04, 'omar', { top: '#34406F', brows: 'cross', mouth: 'O', look: [6, 0], arms: [[[-48, -106], [-26, -84]], [[48, -138], [58, -164], 'point']] }) + fkDoor(254, 86, 62, 116, '#B5713A') + man(236, 232, 0.96, 'sara', { brows: 'worried', mouth: 'wavy', look: [-4, 6], blush: 'hot', arms: [[[-42, -108], [-6, -110]], [[42, -108], [6, -106]]] }) + fkDrop(280, 44, 0.7) + fkLine('M138 100L152 96M138 114H154', 5, RED);
    },
    distressed: function () {
      return plain('#EAF0FA', '#C6D3E8', 200) + fkBox(172, 18, 118, 146, '#FFFFFF', 3) + fkBox(184, 30, 94, 84, '#CDEBFF', 2) + dog(222, 108, 0.72) + label(231, 150, 'LOST', 30, RED) + fkShape(fkC(231, 22, 5), RED, 0, 0) +
        man(92, 232, 0.98, 'maya', { eyes: 'shut', brows: 'worried', mouth: 'frown', tears: true, arms: [[[-48, -122], [-22, -164]], [[48, -108], [58, -86]]] }) + fkLine('M154 140Q176 168 164 200Q156 222 184 222Q196 222 198 216', 8) + fkLine('M150 144Q176 168 164 200Q156 222 184 222Q196 222 198 216', 4, RED) + fkOut(fkE(214, 214, 17, 10), 9) + '<path d="' + fkE(214, 214, 17, 10) + '" fill="none" stroke="' + RED + '" stroke-width="4"/>' + fkHand(149, 144, 9, '#8D5A3B') + fkDrop(48, 98, 0.7) + fkDrop(140, 92, 0.7);
    },
    distress: function () {
      return night(300) + fkFlat('M-400 168H720V640H-400Z', '#24306A') + '<path d="M224 92Q236 50 232 34" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 11"/>' + dot(232, 26, 26, 'rgba(255,90,90,.35)') + dot(232, 26, 16, 'rgba(255,90,90,.6)') + dot(232, 26, 9, '#FFFFFF') + fkLine('M232 -10V-4M198 6L206 12M266 6L258 12M192 30H202M272 30H262M206 54L212 48M258 54L252 48', 5, RED) +
        '<g transform="rotate(-20 160 168)">' + fkBox(130, 92, 92, 44, '#FFFFFF', 3) + fkBox(166, 56, 26, 38, RED, 2) + fkFlat('M166 66H192V74H166Z', '#FFFFFF') + [144, 166, 188, 208].map(function (x) { return fkShape(fkC(x, 114, 6), YELLOW, 0, 0); }).join('') + fkShape('M50 132H268L240 206H86Z', '#D9614C', 7, 5) + fkFlat('M62 154H258L254 164H66Z', '#FFFFFF') + '</g>' + wave(186, '#3E6BC0', '#FFFFFF') + fkFlat('M40 192Q70 158 104 176Q90 180 94 192ZM196 194Q226 156 262 176Q246 180 252 194Z', '#3E6BC0') + fkLine('M40 192Q70 158 104 176M196 194Q226 156 262 176', 4, '#FFFFFF') + wave(214, '#2F57A6', '#FFFFFF');
    },
    brimstone: function () {
      return plain('#7A2E3A', '#4F1F2C', 206) + man(100, 252, 1.06, 'omar', { noLegs: true, top: '#2B3152', eyes: 'wide', brows: 'cross', mouth: 'O', look: [4, 0], arms: [[[-52, -146], [-62, -192], 'open'], [[52, -146], [64, -192], 'open']] }) + fkFlat('M92 110H108V120H92Z', '#FFFFFF') + fkShape('M54 168H146L138 236H62Z', '#8B5A2B', 5, 4) + fkBox(44, 158, 112, 14, WOOD, 4) + fkShape('M70 158L98 150L128 158Z', '#FFFFFF', 2, 2) + flame(210, 196, 1.7) + flame(284, 198, 1.8) + flame(246, 198, 2.6) +
        fkShape('M180 226L190 196L212 188L230 204L232 228Z', '#F7DC3E', 6, 4) + fkShape('M224 230L230 200L252 184L276 198L278 230Z', '#FFE95C', 6, 4) + fkShape('M268 228L276 204L298 194L316 210L314 230Z', '#F7DC3E', 6, 4) + fkLine('M206 192L204 212M252 188L248 210L258 222M298 198L294 214', 3, GOLD) + fkLine('M40 64L28 58M40 80H26M160 64L172 58', 5, YELLOW);
    },
    desolate: function () {
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#C9CEDB"/><path d="M-400 150Q-100 130 60 148T320 140T720 150V640H-400Z" fill="#A9A79F"/><path d="M-400 190Q-60 176 120 190T720 184V640H-400Z" fill="#96938B"/></g>' + cloud(60, 36, 0.7, '#B4BACB') + cloud(180, 24, 0.5, '#B4BACB') +
        fkLimb([[250, 214], [246, 150], [252, 92]], 13, '#6E6257') + fkLimb([[247, 150], [286, 112], [292, 76]], 7, '#6E6257') + fkLimb([[249, 126], [216, 98], [210, 66]], 7, '#6E6257') + fkLimb([[252, 96], [266, 60]], 6, '#6E6257') + fkLimb([[252, 96], [240, 56]], 6, '#6E6257') + fkLine('M286 112L306 106M216 98L198 98', 5) +
        fkShape('M40 204V122L62 132L78 108L98 124L112 112L148 136V204Z', '#BDB6AE', 6, 4) + fkShape('M28 126L66 82L84 98L74 112L58 108L48 126ZM116 108L126 104L162 134L146 140Z', '#8C6A62', 4, 3) + fkFlat('M56 146H78V168H56ZM98 156L124 152V204H100Z', '#4A4752') + fkOut('M56 146H78V168H56ZM98 156L124 152V204H100Z', 3) + fkLine('M56 168L78 146M140 150L130 164L138 176M50 180L60 190', 3) + fkLine('M20 218L34 212M176 220L196 216M180 206l-6 -10M184 206l2 -12M290 226l-6 -12M294 226l4 -12', 4, '#6E6A62') +
        fkAt(206, 58, 0.95, fkShape('M-22 8L-6 -2Q-6 -18 8 -18Q18 -18 18 -8L28 -5L17 -1Q12 14 -4 12Z', '#2B2B38', 2, 2) + dot(10, -10, 2, '#FFFFFF') + fkLine('M0 12V18M6 11V18', 2.5));
    },
    'wade-through': function () {
      function sheets(list) { return list.map(function (p) { return '<g transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')">' + page(p[0] - 22, p[1] - 15, 44, 32, 3) + '</g>'; }).join(''); }
      return plain('#FFE4EC', '#F2B8C6', 170) + sheets([[20, 150, -14], [70, 142, 10], [230, 142, -8], [284, 148, 14], [310, 160, -12], [116, 148, -6], [196, 150, 12]]) + man(156, 262, 1.1, 'maya', { noLegs: true, brows: 'worried', eyes: 'half', mouth: 'wavy', look: [6, 2], tilt: 6, arms: [[[-52, -122], [-74, -108], 'open'], [[52, -122], [76, -112], 'open']] }) + fkDrop(204, 32, 0.8) +
        sheets([[8, 182, 10], [54, 174, -12], [100, 182, 8], [146, 176, -10], [190, 184, 12], [236, 176, -8], [282, 184, 9], [318, 178, -14], [26, 212, -8], [74, 206, 14], [120, 214, -12], [168, 208, 7], [214, 214, -10], [260, 208, 12], [306, 214, -6], [4, 238, 12], [52, 238, -10], [98, 240, 9], [146, 238, -8], [192, 242, 10], [238, 238, -12], [286, 240, 8]]);
    },
    wade: function () {
      return fkRoom({ garden: true, sunX: 40 }) + fkFlat('M-400 160H720V640H-400Z', '#7CCBFF') + man(156, 246, 0.98, 'ali', { mouth: 'smile', brows: 'up', shorts: true, look: [5, 2], arms: [[[-48, -160], [-58, -200]], [[48, -160], [58, -200]]], legs: [[[-10, -80], [-30, -10]], [[10, -80], [34, -14]]] }) + [[94, 28, -1], [218, 28, 1]].map(function (p) { return fkAt(p[0], p[1], 1.35, '<g transform="scale(' + p[2] + ' 1)">' + fkShape('M-14 -12H4V0Q22 2 24 12H-14Z', '#C9713A', 3, 3) + fkLine('M-14 12H24', 5, '#FFFFFF') + fkLine('M4 -4L10 1', 2.5) + '</g>'); }).join('') + fkHand(98, 48, 8) + fkHand(214, 48, 8) +
        wave(196, 'rgba(62,155,208,.92)', '#FFFFFF') + fkLine('M104 206Q128 196 150 206M164 206Q188 196 212 206', 4, '#FFFFFF') + fkLine('M20 222H60M250 218H296M120 232H176', 4, '#CDEBFF');
    },
    hindered: function () {
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#8FA8D0"/><path d="M-400 130Q-60 104 140 124T720 116V640H-400Z" fill="#E3ECFA"/></g>' + house(274, 122, 0.5, '#FFE3BF', RED) + fkLine('M288 74q-6 -8 2 -14t0 -12', 3.5, '#FFFFFF') +
        fkZoom(0.91, 118, 262, man(118, 256, 1.14, 'sam', { top: ORANGE, eyes: 'shut', brows: 'worried', mouth: 'wavy', tilt: 12, arms: [[[-46, -116], [-14, -108]], [[46, -116], [10, -98]]], legs: [[[-10, -80], [-26, -14]], [[10, -80], [48, -52], [44, -14]]] }) + fkShape('M85 36Q90 8 124 10Q156 14 156 46Q120 30 85 36Z', BLUE, 3, 3) + dot(126, 8, 9, '#FFFFFF') + fkOut(fkC(126, 8, 9), 3) + ribbon('M94 84Q118 98 144 84M100 90L84 118', 9, RED)) +
        fkFlat('M-400 196Q-20 180 60 200Q100 190 130 202Q170 184 210 198Q280 184 720 196V640H-400Z', '#FFFFFF') + fkLine('M-400 196Q-20 180 60 200Q100 190 130 202Q170 184 210 198Q280 184 720 196', 4, '#A9BCDD') + [[24, 30], [60, 74], [30, 122], [190, 26], [226, 66], [204, 116], [256, 22], [302, 50], [178, 84], [236, 160], [58, 160], [300, 170]].map(function (p) { return dot(p[0], p[1], 5, '#FFFFFF'); }).join('') + fkLine('M8 60H34M4 96H26M190 142H214', 4, '#FFFFFF');
    },
    hinder: function () {
      return plain('#EAF7F0', '#CFE6D8', 200) + man(78, 262, 1, 'sara', { noLegs: true, brows: 'cross', mouth: 'frown', look: [6, 2], arms: [LEFT, null] }) + fkTable(-20, 340, 202) + fkShape('M136 92H268L276 178H144Z', '#3A3F5C', 5, 4) + fkShape('M145 101H260L266 168H151Z', '#CDEBFF', 0, 0) + fkLine('M156 114H176M157 128H170M158 142H168M240 114H254', 5, '#7C9CFF') + fkShape('M144 180H276L290 204H112Z', '#C9D3EA', 3, 4) + fkFlat('M150 184H268L276 196H136Z', '#8D97B8') +
        fkAt(214, 200, 1.12, fkCat(0, 0, 'open')) + arm(78, 262, 1, 'sara', {}, 1, [[50, -98], [66, -72]]) + fkLine('M120 34L132 26M124 52H140', 5, RED);
    },
    exclaimed: function () {
      return plain('#FFF1DE', '#F2D4AE', 206) + fkBox(176, 74, 128, 116, '#FFFFFF', 4) + fkFlat(fkR(186, 84, 108, 96, 2), '#7C93C9') + fkFlat('M186 160Q214 146 240 158T294 152V180H186Z', '#FFFFFF') + [[198, 96], [220, 108], [208, 130], [232, 134], [252, 98], [276, 110], [262, 128], [284, 138], [240, 116], [200, 150], [270, 148]].map(function (p) { return dot(p[0], p[1], 4.5, '#FFFFFF'); }).join('') + fkLine('M240 84V180M186 132H294', 5, '#FFFFFF') + fkOut(fkR(186, 84, 108, 96, 2), 3) + fkBox(168, 186, 144, 10, WOOD, 3) +
        man(92, 234, 0.96, 'maya', { eyes: 'wide', brows: 'up', mouth: 'laugh', look: [7, 0], arms: [[[-46, -128], [-27, -164], 'open'], [[50, -110], [92, -122], 'point']] }) + fkSpeech(150, 6, 120, 'Snow!', 126, 62);
    },
    exclaim: function () {
      return plain('#E9E4FF', '#CFC4F2', 200) + bubble(212, 10, 76, 72, 188, 72, mark(38, 56, '!', 60, RED)) + man(134, 250, 1.12, 'ali', { noLegs: true, eyes: 'wide', brows: 'up', mouth: 'O', look: [0, 6], arms: [[[-54, -108], [-50, -64]], [[52, -140], [68, -168], 'open']] }) + fkTable(-20, 340, 212) + fkBox(84, 150, 100, 62, BLUE, 3) + fkFlat('M126 152H142V210H126Z', YELLOW) + '<g transform="rotate(24 232 188)">' + fkBox(188, 176, 92, 18, BLUE, 3) + fkFlat('M226 178H242V192H226Z', YELLOW) + fkShape('M234 176Q212 172 214 158Q228 158 234 176Q240 158 254 158Q256 172 234 176Z', YELLOW, 2, 2) + '</g>' + fkHand(78, 180, 9) + fkSpark(52, 118, 1) + fkSpark(200, 158, 0.6) + fkSpark(212, 128, 0.7);
    },
    disguise: function () {
      function him(extra, more, wall, floor) { return '<rect y="-60" width="200" height="400" fill="' + wall + '"/><rect y="226" width="200" height="120" fill="' + floor + '"/>' + fkAt(100, 252, 1.16, fkPerson(0, 0, who('sam', extra))) + fkAt(100, 252 - 184 * 1.16, 1.16, more || ''); }
      return pair(him({ mouth: 'smile' }, '', '#D8F0FF', '#B9DCF2'), him({ mouth: 'none', top: '#8B7355', bottom: '#6B5B4B' },
        hat(0, -8, 1.02, '#6B5B4B', '#2B3152') + fkOut(fkC(-12, -1, 10) + fkC(12, -1, 10), 3.5) + fkLine('M-2 -1H2', 3.5) + fkShape(fkE(0, 9, 8, 10), '#F2A08C', 2, 2) + fkShape('M0 18Q-11 13 -23 23Q-11 29 0 23Q11 29 23 23Q11 13 0 18Z', '#3A2A20', 1, 1), '#FFE3BF', '#F2C48E'));
    },
    guise: function () {
      function sheep(x, gy, s) { return fkAt(x, gy, s, fkLimb([[-16, -20], [-16, 0]], 7, '#3A3F5C') + fkLimb([[16, -20], [16, 0]], 7, '#3A3F5C') + fkShape('M-30 -22Q-46 -30 -36 -44Q-42 -62 -24 -64Q-14 -78 0 -70Q14 -78 24 -64Q42 -62 36 -44Q46 -30 30 -22Q18 -10 0 -16Q-18 -10 -30 -22Z', '#FFFFFF', 4, 4) + fkShape('M-13 -72Q-14 -44 0 -42Q14 -44 13 -72Q0 -82 -13 -72Z', '#4A4F6E', 2, 2) + fkShape(fkE(-19, -68, 8, 4.5) + fkE(19, -68, 8, 4.5), '#4A4F6E', 1, 1) + dot(-5, -62, 3, '#FFFFFF') + dot(5, -62, 3, '#FFFFFF') + fkShape('M-11 -74Q-14 -88 0 -86Q14 -88 11 -74Q0 -80 -11 -74Z', '#FFFFFF', 1, 1)); }
      return fkRoom({ garden: true, sunX: 40 }) + sheep(52, 206, 1.12) + sheep(272, 206, 1.12) + fkAt(162, 230, 1.42, fkLimb([[34, -34], [58, -22], [66, -34]], 10, '#7E879E') + fkLimb([[-18, -20], [-18, 0]], 10, '#7E879E') + fkLimb([[18, -20], [18, 0]], 10, '#7E879E') + fkShape('M-32 -20Q-50 -30 -40 -46Q-46 -66 -28 -70Q-26 -112 0 -112Q26 -112 28 -70Q46 -66 40 -46Q50 -30 32 -20Q18 -8 0 -14Q-18 -8 -32 -20Z', '#FFFFFF', 5, 4) +
        fkShape('M-22 -92L-26 -118L-8 -102ZM22 -92L26 -118L8 -102Z', '#7E879E', 2, 2) + fkShape('M-22 -84Q-20 -100 0 -100Q20 -100 22 -84Q20 -68 10 -62Q6 -48 0 -48Q-6 -48 -10 -62Q-20 -68 -22 -84Z', '#8E98B0', 3, 3) + fkShape('M-9 -66Q0 -72 9 -66Q8 -50 0 -48Q-8 -50 -9 -66Z', '#D5DBE8', 0, 0) + fkShape(fkE(0, -66, 5, 3.6), INK, 0, 0) + fkFlat('M-16 -86L-5 -80Q-12 -74 -16 -86ZM16 -86L5 -80Q12 -74 16 -86Z', YELLOW) + fkOut('M-16 -86L-5 -80Q-12 -74 -16 -86ZM16 -86L5 -80Q12 -74 16 -86Z', 2) + dot(-9, -81, 1.8) + dot(9, -81, 1.8) + fkLine('M-8 -56Q0 -50 8 -56', 2.5) + fkFlat('M-6 -55L-4 -49L-2 -54ZM6 -55L4 -49L2 -54Z', '#FFFFFF'));
    },
    rejoice: function () {
      return '<g class="fk-room"><rect x="-400" y="-400" width="1120" height="1040" fill="#BFD0E6"/><rect x="-400" y="190" width="1120" height="500" fill="#D9A066"/></g>' + cloud(60, 20, 1, '#8D97B8') + cloud(170, 10, 1.1, '#8D97B8') + cloud(276, 20, 1, '#8D97B8') + rain(-4, 336, 44, 196) + fkLine('M-10 206L30 214L46 240M30 214L80 202L120 216L104 244M120 216L180 206L214 222L200 246M214 222L268 204L300 216L340 208M300 216L290 244M80 202L74 190M180 206L188 190M268 204L262 190', 4, '#9C6B3A') +
        man(64, 226, 0.84, 'ruth', { lift: 8, mouth: 'laugh', eyes: 'happy', arms: UP }) + man(258, 226, 0.84, 'omar', { lift: 8, mouth: 'laugh', eyes: 'happy', arms: UP }) + man(160, 232, 0.92, 'maya', { lift: 20, mouth: 'laugh', eyes: 'happy', arms: UP, legs: [[[-10, -100], [-38, -72], [-26, -38]], [[10, -100], [40, -74], [30, -36]]] });
    },
    joy: function () {
      return fkRoom({ garden: true, sunX: 300 }) + fkBox(-20, -20, 172, 228, '#FFE3BF', 0) + fkBox(28, 34, 96, 174, '#FFF7DF', 2) + fkBox(124, 36, 24, 170, TEAL, 2) + dot(142, 124, 4, YELLOW) + fkBox(16, 204, 128, 12, '#C9C3B8', 2) + man(84, 228, 0.98, 'sara', { mouth: 'laugh', eyes: 'happy', brows: 'up', arms: [[[-50, -146], [-66, -176], 'open'], [[50, -140], [84, -158], 'open']], legs: [[[-10, -80], [-34, -12]], [[10, -80], [28, -14]]] }) + man(234, 230, 0.96, 'ali', { mouth: 'laugh', eyes: 'happy', look: [-6, 0], arms: [[[-50, -142], [-78, -160], 'open'], [[42, -104], [52, -66]]] }) + suitcase(284, 230, 0.78, '#8C5CF0') + fkHand(284, 172, 8) + fkHeart(162, 34, 1);
    }
  };

  /* ================= Home tiles (each about 240 x 240, centred at 120 120) ================= */
  function blankCard(x, y, w, h, turn, fill) { return '<g transform="rotate(' + turn + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + fkBox(x, y, w, h, fill, 14) + '</g>'; }
  var ART = {
    /* a word card with an arrow going round: it is time to see these again */
    practise: function () {
      return '<rect width="240" height="240" fill="#E4F8EC"/>' + blankCard(78, 66, 84, 108, -6, '#FFFFFF') + label(119, 136, 'Aa', 44) +
        fkLine('M50 150A78 78 0 0 1 150 48', 13) + fkLine('M50 150A78 78 0 0 1 150 48', 7, GREEN) + fkShape('M144 28L172 54L138 68Z', GREEN, 1, 1) +
        fkLine('M190 90A78 78 0 0 1 90 192', 13) + fkLine('M190 90A78 78 0 0 1 90 192', 7, GREEN) + fkShape('M96 212L68 186L102 172Z', GREEN, 1, 1);
    },
    /* an open book with new things coming out of it */
    fresh: function () {
      return '<rect width="240" height="240" fill="#FFF3CC"/>' + openBook(120, 150, 1) + fkSpark(120, 58, 2.1) + fkSpark(70, 82, 1.2) + fkSpark(172, 78, 1.4);
    },
    /* books on a shelf, from A to Z */
    all: function () {
      return '<rect width="240" height="240" fill="#E5EEFF"/>' + fkBox(26, 188, 188, 18, WOOD, 6) + fkBook(44, 78, 38, 110, RED) + label(62, 142, 'A', 30, '#FFFFFF') + fkBook(82, 96, 30, 92, YELLOW) +
        fkBook(112, 66, 34, 122, GREEN) + '<g transform="rotate(12 180 188)">' + fkBook(156, 82, 38, 104, BLUE) + label(174, 142, 'Z', 30, '#FFFFFF') + '</g>';
    },
    /* the same card once more */
    again: function () {
      return '<rect width="240" height="240" fill="#FFE8E2"/>' + blankCard(92, 54, 92, 122, 10, YELLOW) + blankCard(62, 62, 92, 122, -5, '#FFFFFF') + label(107, 141, 'Aa', 48);
    }
  };
  function openBook(x, y, s) {
    return fkAt(x, y, s, fkShape('M-86 -38Q-86 -46 -78 -46H78Q86 -46 86 -38V44Q86 50 78 50H-78Q-86 50 -86 44Z', BLUE, 4, 4) +
      fkShape('M0 -36Q-34 -58 -76 -44V36Q-34 24 0 42Z', '#FFFFFF', -4, 3) + fkShape('M0 -36Q34 -58 76 -44V36Q34 24 0 42Z', '#FFFFFF', 5, 3) +
      fkLine('M-60 -24Q-38 -30 -18 -20M-60 -6Q-38 -12 -18 -2M-60 12Q-38 6 -18 16', 5, '#B9C3DC') + fkLine('M60 -24Q38 -30 18 -20M60 -6Q38 -12 18 -2M60 12Q38 6 18 16', 5, '#B9C3DC'));
  }

  var root = typeof window !== 'undefined' ? window : globalThis;
  root.PICTURES = PICTURES;
  root.TILE_ART = ART;
  /* the helpers, so a page or a console can try them */
  root.DRAW = { pair: pair, steps: steps, openBook: openBook, person: fkPerson, who: who };
})();
