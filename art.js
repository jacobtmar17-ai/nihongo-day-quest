/* art.js — all pictures are original SVG drawn in code. No image files. */
(function () {
  'use strict';
  const INK = '#4a4038';
  const el = (tag, attrs) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
  const rect = (x, y, w, h, fill, rx = 0, extra = {}) => el('rect', { x, y, width: w, height: h, fill, rx, ...extra });
  const circle = (cx, cy, r, fill, extra = {}) => el('circle', { cx, cy, r, fill, ...extra });
  const oval = (cx, cy, rx, ry, fill, extra = {}) => el('ellipse', { cx, cy, rx, ry, fill, ...extra });
  const path = (d, fill, extra = {}) => el('path', { d, fill, ...extra });
  const line = (d, stroke = INK, w = 2) => path(d, 'none', { stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const text = (x, y, s, size = 14, fill = INK) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}">${s}</text>`;
  const g = (inner, transform, cls) => `<g${transform ? ` transform="${transform}"` : ''}${cls ? ` class="${cls}"` : ''}>${inner}</g>`;
  const eyes = (x1, x2, y, r = 3) => circle(x1, y, r, INK) + circle(x2, y, r, INK) +
    circle(x1 + 1, y - 1, r / 3, '#fff') + circle(x2 + 1, y - 1, r / 3, '#fff');

  /* ---------- Dragon ---------- */
  function dragon(stage, asleep) {
    const body = '#9dbb8f', belly = '#f6e7c4', leaf = '#6f9468', blush = '#e7a48b';
    const face = (x1, x2, y) => (asleep
      ? line(`M${x1 - 4} ${y}q4 4 8 0`) + line(`M${x2 - 4} ${y}q4 4 8 0`)
      : eyes(x1, x2, y, 4)) +
      oval(x1 - 7, y + 9, 5, 3, blush) + oval(x2 + 7, y + 9, 5, 3, blush) +
      line(`M${(x1 + x2) / 2 - 5} ${y + 9}q5 5 10 0`);
    let art = oval(80, 146, 48, 7, 'rgba(74,64,56,.12)');

    if (stage === 'egg') {
      art += g(
        path('M80 34C108 34 124 80 124 104c0 27-20 42-44 42s-44-15-44-42c0-24 16-70 44-70z', '#f4ead2', { stroke: '#cdb98f', 'stroke-width': 2 }) +
        path('M58 74q12-14 18 2q-12 12-18-2z', body) + path('M96 100q16-8 16 10q-14 6-16-10z', body) +
        path('M62 118q10-6 14 6q-10 8-14-6z', '#d98f6f') + circle(96, 66, 5, '#8fa9bf'), '', 'wobble');
    } else {
      const big = stage !== 'hatchling';
      let d = '';
      if (big) {
        const wing = stage === 'sky' ? '#8fa9bf' : '#b7cfe0';
        const span = stage === 'sky' ? 'M52 80C20 34 2 46 4 78q14-8 18 6q12-8 16 6q8-6 18 4z' : 'M54 86C34 56 16 60 14 84q10-6 14 4q10-6 14 6q6-4 14 2z';
        d += g(path(span, wing) + g(path(span, wing), 'translate(160 0) scale(-1 1)'), '', 'flap');
      }
      // tail with a leaf tip
      d += line('M106 126q34 8 34-24', body, 11) + path('M140 104q-16-10 0-28q16 18 0 28z', leaf);
      d += oval(80, big ? 112 : 120, big ? 34 : 30, big ? 32 : 25, body) + oval(80, big ? 119 : 124, big ? 21 : 18, big ? 23 : 17, belly);
      d += oval(64, 142, 12, 7, body) + oval(96, 142, 12, 7, body);
      const hy = big ? 62 : 82;
      d += path(`M54 ${hy - 12}q-22-6-22-30q24 0 32 20z`, leaf) + path(`M106 ${hy - 12}q22-6 22-30q-24 0-32 20z`, leaf);
      if (big) d += path(`M68 ${hy - 28}l6-18l6 18z`, '#e9c78a') + path(`M82 ${hy - 28}l8-16l4 19z`, '#e9c78a');
      d += oval(80, hy, 36, 32, body) + face(66, 94, hy - 2);
      if (!big) d += path('M52 62l8-14l8 8l10-14l10 13l10-8l8 16q-28-12-54-1z', '#f4ead2', { stroke: '#cdb98f', 'stroke-width': 1.5 });
      if (stage === 'sky') {
        d += circle(80, hy - 20, 5, '#d98f6f') +
          g(path('M18 128q4-14 18-9q8-12 20 0q14 0 8 12H26q-10 2-8-3z', '#fffaf0') , '', 'drift') +
          g(path('M112 32q3-10 13-7q6-9 15 0q10 0 6 9h-28q-8 1-6-2z', '#fffaf0'), '', 'drift');
      }
      art += g(d, '', 'breathe');
    }
    if (asleep) art += text(134, 46, 'z z', 18, '#6c89a3');
    return `<svg viewBox="0 0 160 160" role="img" aria-label="Your dragon Mochi, ${stage} stage${asleep ? ', sleeping' : ''}">${art}</svg>`;
  }

  /* ---------- People and animals ---------- */
  function person(x, y, shirt, hair, extra = '') {
    return g(
      path('M-22 62q0-34 22-34t22 34z', shirt) + circle(0, 10, 21, '#f2cfae') +
      path('M-22 8q0-27 22-27t22 27q-12-2-20-14q-8 12-24 14z', hair) +
      eyes(-7, 7, 12, 2.2) + line('M-5 20q5 4 10 0') + extra, `translate(${x} ${y})`);
  }
  function dog() {
    return oval(0, 20, 24, 18, '#d9a86c') + circle(0, -6, 19, '#d9a86c') +
      oval(-18, -6, 7, 15, '#9a6b45') + oval(18, -6, 7, 15, '#9a6b45') + oval(0, 2, 10, 8, '#f6e7c4') +
      eyes(-7, 7, -10, 2.5) + circle(0, -1, 3.5, INK) + line('M22 24q14-2 12-16', '#d9a86c', 6);
  }
  function cat() {
    return oval(0, 20, 20, 19, '#9b9aa0') + path('M-17-12l-2-22l16 12zM17-12l2-22l-16 12z', '#9b9aa0') +
      circle(0, -6, 18, '#9b9aa0') + eyes(-7, 7, -8, 2.5) + path('M-3-2h6l-3 4z', '#d98f6f') +
      line('M-10 1l-14-2M-10 4l-14 4M10 1l14-2M10 4l14 4', INK, 1) + line('M18 30q20 0 14-24', '#9b9aa0', 6);
  }
  function rabbit() {
    return oval(-8, -32, 6, 20, '#f7f1e8') + oval(8, -32, 6, 20, '#f7f1e8') + oval(-8, -32, 2.5, 13, '#eab7a6') + oval(8, -32, 2.5, 13, '#eab7a6') +
      oval(0, 22, 20, 17, '#f7f1e8') + circle(0, -4, 17, '#f7f1e8') + eyes(-6, 6, -6, 2.5) + path('M-3 1h6l-3 4z', '#d98f6f') + circle(20, 26, 7, '#fff');
  }
  const bowl = (x, content) => g(path('M-20 0h40l-6 14h-28z', '#c9785a') + oval(0, 0, 20, 4, '#a85f45') + (content || ''), `translate(${x} 176)`);
  const carrot = (x, y) => path(`M${x} ${y}l26-8l-20 18z`, '#e08a4b') + path(`M${x + 2} ${y}q-12-12-4-14q4 6 4 14q-14-2-13 5q8 2 13-5z`, '#6f9468');
  const fish = (x, y) => g(oval(0, 0, 13, 7, '#8fa9bf') + path('M11 0l11-8v16z', '#8fa9bf') + circle(-6, -2, 1.5, INK), `translate(${x} ${y})`);

  /* ---------- Scenes (400 x 220) ---------- */
  const room = (wall, floor) => rect(-300, -20, 1000, 260, wall) + rect(-300, 165, 1000, 75, floor) +
    line('M-300 165h1000', '#b89b76', 3) + line('M80 165l-30 55M200 165v55M320 165l30 55', '#c9ad86', 1.5);
  const windowArt = (x, sky, orb) => rect(x, 25, 110, 85, sky, 8, { stroke: '#a9825f', 'stroke-width': 6 }) + orb +
    line(`M${x + 55} 25v85M${x} 68h110`, '#a9825f', 4);

  const scenes = {
    morning(f) {
      let s = room('#f7ead3', '#dcc29c') + windowArt(35, '#cfe3ee', circle(75, 88, 17, '#f4c76b'));
      s += rect(190, 40, 70, 56, '#fffaf0', 6) + text(225, 65, 'あさ', 20) + text(225, 86, 'morning', 11);
      s += person(300, 90, '#8fa9bf', '#5b4436',
        f.brush ? line('M6 22l30 8', '#d98f6f', 4) + rect(3, 17, 9, 5, '#fff', 2) : '');
      s += rect(150, 150, 210, 12, '#a9825f', 4) + rect(165, 162, 8, 45, '#a9825f') + rect(337, 162, 8, 45, '#a9825f');
      if (f.breakfast) {
        s += path('M180 136h36l-5 14h-26z', '#8fa9bf') + oval(198, 136, 18, 7, '#fffdf7');
        s += path('M232 138h30l-4 12h-22z', '#c9785a') + oval(247, 138, 15, 4, '#d9b26c');
        s += g(line('M192 122q-6-8 0-16M206 122q-6-8 0-16M247 126q-6-8 0-16', '#bfae98', 2.5), '', 'drift');
      }
      if (f.eat) s += line('M270 148l34-6M270 152l34-4', '#7a5a3e', 2.5);
      return s;
    },
    neighbor(f) {
      let s = rect(-300, -20, 1000, 260, '#d6e8ee') + path('M-300 120H0q100-40 200-5t200-10H700V240H-300z', '#b5cca3') + rect(-300, 165, 1000, 75, '#a4bf92');
      for (let x = -264; x < 660; x += 34) s += rect(x, 100, 9, 48, '#efe0c2', 3);
      s += rect(-300, 112, 1000, 7, '#efe0c2') + person(45, 80, '#d98f6f', '#8d8a86', line('M-9 10h7M2 10h7', INK, 1));
      s += g(dog(), 'translate(135 145)', f.dog ? 'hop' : '') + bowl(135, f.dog ? oval(0, 0, 16, 3, '#8ccbe0') : '');
      s += g(cat(), 'translate(230 145)', f.cat ? 'hop' : '') + bowl(230, f.cat ? fish(0, -3) : '');
      if (!f.cat) s += g(fish(0, 0), 'translate(268 112)', 'drift') + line('M262 122l-8 10', '#bfae98', 1.5);
      s += g(rabbit(), 'translate(325 148)', f.rabbit ? 'hop' : '') + (f.rabbit ? carrot(308, 180) : '');
      s += path('M360 196q10-24 20 0z', '#6f9468') + path('M376 204q10-20 18 0z', '#6f9468');
      s += text(135, 212, 'いぬ', 13) + text(230, 212, 'ねこ', 13) + text(325, 212, 'うさぎ', 13);
      return s;
    },
    station(f) {
      let s = rect(-300, -20, 1000, 260, '#dbe9ee') + path('M-300 100H0l70-45l60 35l80-55l90 60l100-30H700V240H-300z', '#b5cca3');
      const train = (y, color, num, moving) => g(
        rect(0, y, 190, 40, color, 10) + [14, 54, 94, 134].map(x => rect(x, y + 8, 28, 17, '#fffaf0', 4)).join('') +
        circle(30, y + 42, 6, INK) + circle(160, y + 42, 6, INK) + text(176, y + 29, num, 16, '#fff'), 'translate(195 0)', moving);
      s += train(56, '#cf7f55', '1', '') + train(116, '#5f83a8', '2', f.board ? 'arrive' : '');
      s += rect(-300, 165, 1000, 75, '#cfc3ae') + line('M-300 172h1000', '#e9c78a', 5);
      s += rect(18, 24, 128, 40, '#fffaf0', 6, { stroke: '#6f9468', 'stroke-width': 4 }) + text(82, 42, 'ひまわり駅', 14) + text(82, 57, 'Himawari Station', 10);
      s += rect(75, 64, 6, 101, '#8d8a86');
      s += person(45, 118, '#54688a', '#3e332b', rect(-23, -22, 46, 10, '#3d4d69', 4));
      if (f.trains) s += rect(330, 92, 62, 20, '#fff4c9', 6) + text(361, 106, '② here', 12);
      return s + person(135, 130, '#8fa9bf', '#5b4436');
    },
    phone() {
      let s = room('#e6ecdf', '#d3bd9b') + windowArt(145, '#f3d9bd', circle(225, 55, 13, '#f4c76b'));
      s += person(70, 105, '#8fa9bf', '#5b4436', rect(16, -2, 11, 30, '#4a4038', 5));
      s += rect(280, 32, 100, 112, '#fffaf0', 18, { stroke: '#c9785a', 'stroke-width': 4 }) +
        person(330, 55, '#a4bf92', '#3e332b', path('M-21 8q-6 30 6 34v-30zM21 8q6 30-6 34v-30z', '#3e332b')) + text(330, 137, 'はな (Hana)', 12);
      s += g(line('M112 98q12 10 0 24M124 90q20 18 0 40', '#c9785a', 3), '', 'pulse');
      return s;
    },
    food(f) {
      let s = room('#f3dfc4', '#b98d68');
      s += rect(60, 0, 280, 14, '#8b5e43');
      for (let i = 0; i < 4; i++) s += rect(70 + i * 66, 12, 60, 46, '#5f7896', 3) + text(100 + i * 66, 43, ['ご', 'は', 'ん', 'や'][i], 22, '#fffaf0');
      s += person(200, 75, '#c9785a', '#3e332b', rect(-23, -16, 46, 9, '#fffaf0', 3));
      s += rect(30, 140, 340, 16, '#8b5e43', 5) + rect(45, 156, 310, 64, '#a9825f');
      if (f.served) {
        const meals = {
          ramen: path('M115 118h70q-4 24-35 24t-35-24z', '#5f7896') + oval(150, 118, 35, 7, '#e9c78a') + circle(140, 116, 6, '#fff') + rect(152, 108, 14, 10, '#6f9468', 2) + line('M168 112l30-22M162 112l28-26', '#7a5a3e', 2.5),
          onigiri: oval(150, 138, 38, 6, '#fffaf0') + path('M150 102q8 0 24 30q2 6-6 6h-36q-8 0-6-6q16-30 24-30z', '#fffdf7') + rect(141, 122, 18, 16, '#3f4d3c', 2),
          curry: oval(150, 135, 46, 10, '#fffaf0') + path('M112 134q4-20 34-12v14z', '#fffdf7') + path('M146 122q38-4 42 12q-18 8-42 2z', '#c98a3c')
        };
        s += meals[f.food || 'curry'];
        s += g(line('M142 96q-6-8 0-16M160 96q-6-8 0-16', '#fff', 2.5), '', 'drift');
      }
      if (f.drink === 'water') s += path('M238 112h26l-3 28h-20z', '#cfe3ee', { stroke: '#8fa9bf', 'stroke-width': 2 });
      if (f.drink === 'tea') s += path('M236 118h30l-4 22h-22z', '#a4bf92') + oval(251, 118, 15, 4, '#b7a24f');
      return s;
    },
    evening(f) {
      let s = room('#59657f', '#7d6a62') + windowArt(145, '#313c5c', circle(225, 52, 14, '#f7e7ae') + circle(218, 47, 12, '#313c5c') + circle(165, 45, 2, '#fff') + circle(180, 90, 1.5, '#fff') + circle(235, 95, 2, '#fff'));
      s += rect(40, 158, 200, 44, '#d98f6f', 16) + rect(48, 150, 58, 26, '#fff4df', 10) + rect(100, 162, 140, 40, '#c9785a', 16);
      s += rect(318, 118, 8, 72, '#a9825f') + path('M298 120l12-34h24l12 34z', '#f4d28a') + circle(322, 122, 40, 'rgba(244,210,138,.18)');
      if (f.brush && !f.sleep) s += person(270, 112, '#8fa9bf', '#5b4436', line('M6 22l30 8', '#d98f6f', 4));
      if (f.sleep) s += circle(78, 152, 17, '#f2cfae') + path('M60 152q0-22 18-22t18 22q-18-14-36 0z', '#5b4436') + line('M68 155q4 3 8 0M82 155q4 3 8 0') + text(115, 130, 'z z z', 16, '#f7e7ae');
      return s;
    }
  };

  function scene(id, flags) {
    return `<svg viewBox="0 0 400 220" role="img" aria-label="Illustration: ${id} scene" preserveAspectRatio="xMidYMid meet">${scenes[id](flags || {})}</svg>`;
  }

  window.Art = { dragon, scene };
})();
