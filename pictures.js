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
    var out = fkBox(x, y, w, h, '#C9955A', 6), cols = [RED, YELLOW, '#7CC8FF', GREEN, PINK, ORANGE, PJ, TEAL], n = 0;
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
        sizeArrow(134, 31, 266, 31, GOLD) + label(200, 22, 'broad', 18) +
        sizeArrow(294, 54, 294, 222, GOLD) + label(293, 45, 'short', 18) +
        label(116, 58, 'tall,', 16, '#5A6390') + label(116, 76, 'thin', 16, '#5A6390');
    }
  };

  /* ================= Home tiles (each about 240 x 240, centred at 120 120) ================= */
  function blankCard(x, y, w, h, turn, fill) { return '<g transform="rotate(' + turn + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + fkBox(x, y, w, h, fill, 14) + '</g>'; }
  var ART = {
    /* a word card with an arrow going round: it is time to see these again */
    practise: function () {
      return '<rect width="240" height="240" fill="#E4F8EC"/>' + blankCard(78, 66, 84, 108, -6, '#FFFFFF') + label(119, 142, '?', 62) +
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
      return '<rect width="240" height="240" fill="#FFE8E2"/>' + blankCard(92, 54, 92, 122, 10, YELLOW) + blankCard(62, 62, 92, 122, -5, '#FFFFFF') + label(107, 146, '?', 66);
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
