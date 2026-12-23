/* Henbot Farm — mundo, objetos e letras em traço liso (sem pixels aparentes).
   Mesma projeção de 03-pixel.js: um quadrado do chão = 32 x 16, x para baixo-direita, y para baixo-esquerda. */
'use strict';
let NIT = 4; // nitidez: pontos da tela por unidade do jogo. 10-tela.js ajusta ao tamanho do aparelho

class Tr {
  constructor(w, h, ox, oy, g) {
    this.w = w; this.h = h; this.ox = ox; this.oy = oy;
    if (g) this.g = g; else { this.c = document.createElement('canvas'); this.c.width = w * NIT; this.c.height = h * NIT; this.g = this.c.getContext('2d'); this.g.scale(NIT, NIT); }
    this.g.lineJoin = 'miter'; this.g.miterLimit = 3;
  }
  pt(x, y, z = 0) { return [this.ox + (x - y) * 16, this.oy + (x + y) * 8 - z]; }
  /* polígono em pontos da tela */
  s(v, c, l = c, e = .35) { const g = this.g; g.beginPath(); v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = c; g.fill(); if (e) { g.strokeStyle = l; g.lineWidth = e; g.stroke(); } return this; }
  /* polígono em pontos do mundo */
  p(v, c) { return this.s(v.map(q => this.pt(...q)), c); }
  l(a, b, c, e = .7) { const g = this.g, p = this.pt(...a), q = this.pt(...b); g.strokeStyle = c; g.lineWidth = e; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); return this; }
  E(x0, x1, y, z, h, c) { return this.p([[x0, y, z], [x1, y, z], [x1, y, z + h], [x0, y, z + h]], c); }
  D(x, y0, y1, z, h, c) { return this.p([[x, y1, z], [x, y0, z], [x, y0, z + h], [x, y1, z + h]], c); }
  T(x0, y0, x1, y1, z, c) { return this.p([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c); }
  caixa(x0, y0, x1, y1, z, h, c, o = {}) { return this.E(x0, x1, y1, z, h, o.e || c).D(x1, y0, y1, z, h, o.d || esc(c, .26)).T(x0, y0, x1, y1, z + h, o.t || cla(c, .24)); }
  r(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(x, y, w, h); return this; }
  /* círculo deitado numa face que olha para baixo-esquerda */
  roda(x, y, z, r, c) { const g = this.g, p = this.pt(x, y, z); g.save(); g.translate(...p); g.transform(1, .5, 0, 1, 0, 0); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); return this; }
  telhado(x0, y0, x1, y1, z, alt, c, parede) {
    const m = (y0 + y1) / 2, b = .3, f = .16, k = alt / (m - y0), X0 = x0 - b, X1 = x1 + b, Y0 = y0 - f, Y1 = y1 + f, zt = z + alt, zb = zt - k * (Y1 - m);
    this.p([[x1, y1, z], [x1, y0, z], [x1, m, zt]], parede);
    this.p([[X0, Y0, zb], [X1, Y0, zb], [X1, m, zt], [X0, m, zt]], cla(c, .14)); this.p([[X0, Y1, zb], [X1, Y1, zb], [X1, m, zt], [X0, m, zt]], c);
    for (let x = X0 + .5; x < X1 - .1; x += .56) this.l([x, Y1, zb], [x, m, zt], esc(c, .22), .8);
    const e = 3.2; this.p([[X0, Y1, zb], [X1, Y1, zb], [X1, Y1, zb - e], [X0, Y1, zb - e]], esc(c, .34));
    this.p([[X1, Y1, zb], [X1, m, zt], [X1, m, zt - e], [X1, Y1, zb - e]], esc(c, .46)); this.p([[X1, Y0, zb], [X1, m, zt], [X1, m, zt - e], [X1, Y0, zb - e]], esc(c, .52));
    this.l([X0, m, zt], [X1, m, zt], cla(c, .4), 1);
  }
}
function peca(w, h, ox, oy, fp, f) { const b = new Tr(w, h, ox, oy); f(b); return { c: b.c, w, h, ox, oy, fp }; }

function galinheiro(L, P, alt, c, tel, nivel) {
  return peca(Math.round((L + P) * 16 + 60), Math.round((L + P) * 8 + alt + 96), Math.round(P * 16 + 28), alt + 74, [L, P], b => {
    const d = esc(c, .24);
    b.caixa(-.14, -.14, L + .14, P + .14, 0, 4, '#a9adba'); b.E(0, L, P, 4, alt + 1, c); b.D(L, 0, P, 4, alt + 1, d);
    for (let z = 9; z < alt + 3; z += 5) { b.l([0, P, z], [L, P, z], esc(c, .14)); b.l([L, P, z], [L, 0, z], esc(d, .16)); }
    const jan = (f, a, z) => { f(a - .08, a + .66, z - 1.5, 14, '#ffffff'); f(a, a + .58, z, 11, '#3d5a78'); f(a, a + .27, z, 11, '#8fd8ea'); f(a + .31, a + .58, z, 11, '#6fc0d8'); };
    const fe = (a, e, z, h, k) => b.E(a, e, P, z, h, k), fd = (a, e, z, h, k) => b.D(L, a, e, z, h, k === '#ffffff' ? '#d5d8e2' : esc(k, .18));
    for (let z = 0; z < nivel; z++) {
      const q = 4 + z * 27; if (z) { fe(0, L, q - 2, 3, '#ffffff'); b.D(L, 0, P, q - 2, 3, '#d5d8e2'); }
      for (let i = 0; i < Math.floor(P - .3); i++) jan(fd, .45 + i * 1.05, q + 9);
      if (L > 3.4 || z) { jan(fe, .4, q + 9); jan(fe, L - 1, q + 9); } if (z) jan(fe, L / 2 - .3, q + 9);
    }
    fe(L / 2 - .62, L / 2 + .62, 4, 22, '#ffffff'); fe(L / 2 - .5, L / 2 + .5, 4, 19.5, '#2a2c3a'); fe(L / 2 - .5, L / 2 + .5, 19, 4.5, '#17181f');
    b.p([[L / 2 - .5, P, 4], [L / 2 + .5, P, 4], [L / 2 + .5, P + .9, 0], [L / 2 - .5, P + .9, 0]], '#b57a40'); for (let i = 1; i < 5; i++) b.l([L / 2 - .5, P + i * .18, 4 - i * .8], [L / 2 + .5, P + i * .18, 4 - i * .8], '#8a5526', .9);
    b.telhado(0, 0, L, P, 4 + alt, Math.round(P * 8.2), tel, d);
    const a = b.pt(.6, P / 2, 4 + alt + P * 8.2); b.r(a[0] - .7, a[1] - 16, 1.4, 17, '#7d879c').r(a[0] - 6, a[1] - 14, 12, 1.2, '#aeb6c8').r(a[0] - 4, a[1] - 10, 8, 1.2, '#aeb6c8').r(a[0] - 1.6, a[1] - 18.5, 3.2, 3.2, '#ff4d42');
    const v = (x, y, z) => { b.caixa(x, y, x + .34, y + .34, z, 10, '#c9ced9'); b.caixa(x - .1, y - .1, x + .44, y + .44, z + 10, 2.5, '#dfe3eb'); }; v(L - 1.2, P / 2 + .3, 4 + alt + P * 5.4);
  });
}
function chocadeira() {
  return peca(74, 84, 34, 46, [1.8, 1.8], b => {
    b.caixa(0, 0, 1.8, 1.8, 0, 4, '#6b7389'); b.caixa(.1, .1, 1.7, 1.7, 4, 28, '#f0862b');
    b.E(.3, 1.5, 1.7, 9, 19, '#ffffff'); b.E(.4, 1.4, 1.7, 10.5, 16, '#ffe9a6');
    const p = b.pt(.9, 1.7, 12), g = b.g; g.save(); g.translate(p[0], p[1] - 6); g.transform(1, .5, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 4.4, 6, 0, 0, 7); g.fill(); g.fillStyle = '#1fbfa9'; g.fillRect(-4.2, -1, 8.4, 1.8); g.restore();
    for (let i = 0; i < 4; i++) b.D(1.7, .3, .95, 9 + i * 4, 2, '#7a3d10'); b.D(1.7, 1.15, 1.5, 18, 5, '#4fe3e0');
    b.caixa(.45, .45, 1.35, 1.35, 32, 5, '#c9d1df'); const q = b.pt(.9, .9, 37); b.r(q[0] - 1, q[1] - 9, 2, 9, '#7d879c').r(q[0] - 3, q[1] - 14, 6, 6, '#ff4d42');
  });
}
/* ovos-robô: sete modelos. x,y = base do ovo, s = tamanho */
const OVOS = ['Lata', 'Visor', 'Bateria', 'Reator', 'Ouro', 'Plasma', 'Galáxia'];
const casca = new Path2D('M0-10.600C2.900-10.600 4.300-6.500 4.300-4C4.300-1.300 2.400 0 0 0C-2.400 0-4.300-1.300-4.300-4C-4.300-6.500-2.900-10.600 0-10.600Z');
function desOvo(g, x, y, s, t) {
  const C = ['#b9c3d3', '#ffffff', '#36405f', '#7552e0', '#ffc936', '#1fb6d6', '#2a1f55'][t], l = (v, c, e = .5) => { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); };
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'butt'; g.lineJoin = 'round';
  /* antena e pés, por trás da casca */
  const topo = ['#ff4438', '#19d3e6', '#ff8a2f', '#ffb52e', '#19d3e6', '#ffffff', '#ff5fd0'][t]; l([[0, -10], [0, -12.4]], '#69758c', .7); disco(g, 0, -12.8, .95, topo);
  for (const a of [-2.4, 1.2]) { g.fillStyle = '#4a546c'; g.fillRect(a, -.9, 1.3, 1.5); }
  /* casca com brilho */
  const q = g.createLinearGradient(-4.3, 0, 4.3, 0); q.addColorStop(0, cla(C, .35)); q.addColorStop(.4, C); q.addColorStop(1, esc(C, .32)); g.fillStyle = q; g.fill(casca);
  g.save(); g.clip(casca); const e = esc(C, .42), K = '#131a2e';
  /* tampa, cintura e base de metal em todos */
  l([[-3, -8.7], [0, -8.2], [3, -8.7]], e); g.fillStyle = t === 1 ? '#c3cddd' : esc(C, .22); g.fillRect(-5, -1.9, 10, 2.2); l([[-5, -1.9], [5, -1.9]], e);
  const olhos = (c, y = -5.9) => { g.fillStyle = K; g.beginPath(); g.roundRect(-3.7, y - 1.6, 7.4, 3.2, 1.4); g.fill(); disco(g, -1.6, y, .85, c); disco(g, 1.6, y, .85, c); };
  if (t === 0) { l([[-5, -4.1], [5, -4.1]], e); l([[1.2, -4.1], [1.2, -1.9]], e); for (const [a, b] of [[-3.1, -3], [2.9, -3], [-.4, -3], [-2.1, -8.9], [2.1, -8.9]]) disco(g, a, b, .42, '#5d687e'); disco(g, 0, -6.2, 1.9, '#5d687e'); disco(g, 0, -6.2, 1.45, K); disco(g, 0, -6.2, .85, '#ff4438'); disco(g, -.3, -6.5, .25, '#ffffff'); }
  if (t === 1) { olhos('#4ff2ff'); l([[-2.2, -3.2], [2.2, -3.2]], '#19c3dc', .6); }
  if (t === 2) { g.fillStyle = K; g.beginPath(); g.roundRect(-2.5, -7.8, 5, 5.2, .8); g.fill(); ['#5fe07a', '#5fe07a', '#d7ff6a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-1.9, -4 - i * 1.55, 3.8, 1.05); }); g.fillStyle = '#ff8a2f'; g.fillRect(-5, -2, 10, .8); l([[-3.9, -7], [-3.3, -3]], '#ff8a2f', .6); l([[3.9, -7], [3.3, -3]], '#ff8a2f', .6); }
  if (t === 3) { const b = g.createRadialGradient(0, -5.4, .2, 0, -5.4, 3); b.addColorStop(0, '#ffffff'); b.addColorStop(.35, '#ffe06a'); b.addColorStop(1, '#ff6a1f'); disco(g, 0, -5.4, 3, K); disco(g, 0, -5.4, 2.4, b); for (const a of [-1.57, .52, 2.62]) l([[Math.cos(a) * 1.4, -5.4 + Math.sin(a) * 1.4], [Math.cos(a) * 3.2, -5.4 + Math.sin(a) * 3.2]], '#c9bcff', .9); }
  if (t === 4) { olhos('#4ff2ff'); l([[-3.4, -3.2], [-1.2, -3.2], [-.4, -2.4]], '#fff3c4'); l([[3.4, -3.2], [1.2, -3.2]], '#fff3c4'); disco(g, .9, -3.2, .4, '#fff3c4'); }
  if (t === 5) { disco(g, 0, -5.3, 3.3, '#0b5f86'); disco(g, 0, -5.3, 2.7, '#7ff4ff'); l([[.9, -8], [-1, -5.4], [.6, -5.1], [-.8, -2.6]], '#ffffff', .8); }
  if (t === 6) { olhos('#ff8ae6'); for (const [a, b, r] of [[-2.6, -8.2, .3], [1.9, -9, .35], [3, -4, .3], [-3, -3.4, .35], [.4, -3.4, .25]]) disco(g, a, b, r, '#ffffff'); }
  g.restore();
  /* orelhas de metal, anel e contorno */
  for (const a of [-1, 1]) { disco(g, a * 4.15, -5.6, .85, '#8794ac', 1.3); disco(g, a * 4.3, -5.6, .4, topo, .7); }
  g.strokeStyle = '#23263a'; g.lineWidth = .65; g.stroke(casca); disco(g, -2, -8, .55, 'rgba(255,255,255,.85)', 1.1);
  if (t > 3) { g.strokeStyle = ['#7ff4ff', '#ffffff', '#ff8ae6'][t - 4]; g.lineWidth = .7; g.beginPath(); g.ellipse(0, -3.6, 6.2, 1.8, -.18, -.35, 3.45); g.stroke(); }
  g.restore();
}
const TAM_OVO = 1.4, ovo = t => peca(24, 26, 12, 23, [1, 1], b => { desOvo(b.g, 12, 22, TAM_OVO, t); });
const bandeja = () => peca(32, 18, 16, 9, [1, 1], b => { b.caixa(-.45, -.45, .45, .45, -1, 1.6, '#8b97ae', { t: '#c3ccdb' }); });
const nota = () => peca(24, 18, 11, 9, [1, 1], b => { b.caixa(-.42, -.26, .42, .26, 0, 2.4, '#3a9a4f', { t: '#86dd83', d: '#26713a' }); b.T(-.14, -.12, .14, .12, 2.4, '#eaffe2'); b.T(-.36, -.2, -.28, .2, 2.4, '#57ba5e'); b.T(.28, -.2, .36, .2, 2.4, '#57ba5e'); });
function balcao() {
  return peca(110, 92, 26, 42, [4, 1], b => {
    b.caixa(.08, .08, 3.92, .92, 0, 14, '#c07d42'); for (let i = 1; i < 8; i++) b.l([i * .5, .92, 0], [i * .5, .92, 14], '#935a2a', .8);
    b.caixa(-.05, -.05, 4.05, 1.05, 14, 3, '#dba062', { t: '#f0c48a' });
    const p = b.pt(3.7, .3, 17); b.r(p[0] - 1, p[1] - 20, 2.4, 20, '#935a2a').r(p[0] - 11, p[1] - 38, 22, 20, '#e2382f').r(p[0] - 9.5, p[1] - 36.5, 19, 17, '#ffffff');
    desOvo(b.g, p[0], p[1] - 21, 1.25, S.n.ovo || 0);
  });
}
function pinheiro(k) {
  return peca(44, 68, 22, 63, [.2, .2], b => {
    const c = ['#3d9a52', '#4aa957', '#2f8a52'][k], d = esc(c, .24), X = 22;
    b.s([[X - 2.4, 63], [X, 64.2], [X, 50], [X - 2.4, 50]], '#8a5a34').s([[X, 64.2], [X + 2.4, 63], [X + 2.4, 50], [X, 50]], '#643e22');
    for (const [t, h, m] of [[28, 27, 17], [15, 24, 13.5], [3, 20, 10]]) { const y = t + h; b.s([[X, t], [X - m, y - 3], [X - m * .35, y + 1], [X + m * .22, y + 1.6]], c).s([[X, t], [X + m * .22, y + 1.6], [X + m, y - 3]], d).s([[X, t], [X - m, y - 3], [X - m * .35, y + 1]], cla(c, .12)); }
  });
}
const arbusto = () => peca(32, 24, 16, 20, [.2, .2], b => { const c = '#58b04c'; b.s([[4, 18], [6, 9], [13, 5], [20, 7], [16, 20]], cla(c, .14)).s([[20, 7], [27, 11], [28, 17], [16, 20]], esc(c, .22)).s([[6, 9], [13, 5], [20, 7], [15, 11]], cla(c, .3)); });
const rack = () => peca(46, 76, 20, 48, [1, 1], b => { b.caixa(0, 0, 1, 1, 0, 42, '#4a567c'); b.D(1, .1, .9, 3, 36, '#1a2036'); for (let i = 0; i < 7; i++) { b.D(1, .1, .9, 7.4 + i * 5, .8, '#4a567c'); for (let j = 0; j < 4; j++) b.D(1, .2 + j * .16, .3 + j * .16, 4.6 + i * 5, 1.7, rui(i, j) > .72 ? '#ffd84a' : rui(j, i) > .2 ? '#2fe0c8' : '#34405f'); b.E(.12, .88, 1, 5 + i * 5, 1.4, '#36415f'); } });
const caixote = () => peca(38, 44, 18, 22, [.95, .95], b => { b.caixa(0, 0, .95, .95, 0, 15, '#cf9354'); b.E(0, .95, .95, 0, 2, '#a56a33').E(0, .95, .95, 13, 2, '#a56a33').D(.95, 0, .95, 0, 2, '#7d4c22').D(.95, 0, .95, 13, 2, '#7d4c22').l([.05, .95, 2], [.9, .95, 13], '#a56a33', 1.6); });
function cerca(dir) {
  return peca(32, 34, dir === 'x' ? 7 : 24, 20, [.1, .1], b => {
    const X = dir === 'x', c = '#b0763c';
    for (const z of [5, 11]) X ? b.E(0, 1.02, 0, z - 1.6, 3.2, c) : b.D(0, 0, 1.02, z - 1.6, 3.2, esc(c, .2));
    b.caixa(-.09, -.09, .09, .09, 0, 17, '#c48a4e');
  });
}
const estaca = () => peca(12, 26, 6, 21, [.1, .1], b => b.caixa(-.09, -.09, .09, .09, 0, 17, '#c48a4e'));
function caminhao(c) {
  return peca(150, 118, 46, 52, [4.6, 1.8], b => {
    b.caixa(0, .1, 4.5, 1.7, 5, 5, '#3a4157'); b.caixa(0, 0, 3, 1.8, 9, 35, '#f4f6fa'); b.E(0, 3, 1.8, 14, 5, '#1fbfa9'); b.D(3, 0, 1.8, 14, 5, '#178a7b');
    const g = b.g, p = b.pt(1.5, 1.8, 31); g.save(); g.translate(...p); g.transform(1, .5, 0, 1, 0, 0); desOvo(g, 0, 8, 1.6, 1); g.restore();
    b.caixa(3.1, .1, 4.5, 1.7, 9, 26, c); b.E(3.4, 4.3, 1.7, 20, 11, '#2c3a52'); b.D(4.5, .22, 1.58, 20, 12, '#3f5f80'); b.p([[4.5, 1.2, 20], [4.5, .9, 20], [4.5, .6, 32], [4.5, .9, 32]], '#7fb2cf'); b.D(4.5, .22, .52, 12, 4, '#fff2a8').D(4.5, 1.28, 1.58, 12, 4, '#fff2a8');
    for (const x of [.85, 3.7]) b.roda(x, 1.74, 5, 5.6, '#1c2130').roda(x, 1.74, 5, 2.4, '#b9c3d4');
  });
}

/* ---------- letras: fonte do próprio aparelho, sem baixar nada ---------- */
const FONTES = {
  sistema: ['Padrão', 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif'],
  redonda: ['Redonda', 'ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Google Sans",Nunito,system-ui,sans-serif'],
  estreita: ['Estreita', '"Avenir Next Condensed","Roboto Condensed","sans-serif-condensed","Arial Narrow","Liberation Sans Narrow",sans-serif']
};
let FONTE = 'estreita'; // escolhida em teste
 const MEDIDA = {}, TAM = 14;
const letra = () => `800 ${TAM}px ${FONTES[FONTE][1]}`;
const larg = t => { const c = FONTE + t; if (MEDIDA[c] === undefined) { g.save(); g.font = letra(); MEDIDA[c] = g.measureText(t).width; g.restore(); } return MEDIDA[c]; };
/* y = topo das letras. k = tamanho. al: 0 esquerda, .5 centro, 1 direita. bor = cor do contorno */
function escreve(g, t, x, y, cor, k = 1, al = 0, bor) {
  g.save(); g.translate(x, y); g.scale(k, k); g.font = letra(); g.textAlign = ['left', 'center', 'right'][al * 2]; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  if (bor) { g.strokeStyle = bor; g.lineWidth = 3.4; g.strokeText(t, 0, 11.4); } g.fillStyle = cor; g.fillText(t, 0, 11.4); g.restore();
}
