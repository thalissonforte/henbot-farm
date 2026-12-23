/* Henbot Farm — personagens em pixels, desenhados por código.
   Só pessoas, galinhas e robôs usam pixels; o resto está em 04-cenario.js.
   Mundo isométrico 2:1. Um quadrado do chão = 32 x 16 pixels.
   x cresce para baixo-direita, y para baixo-esquerda, z para cima. */
'use strict';

const hexa = {};
function C(h, a = 255) {
  const k = h + a;
  if (hexa[k] !== undefined) return hexa[k];
  const n = parseInt(h.slice(1), 16);
  return hexa[k] = ((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}
function mix(a, b, t) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = s => {
    const p = (A >> s) & 255, q = (B >> s) & 255; return Math.round(p + (q - p) * t);
  };
  return '#' + ((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, '0');
}
const esc = (c, k = .2) => mix(c, '#1a1030', k), cla = (c, k = .2) => mix(c, '#ffffff', k);
const PRETO = '#15121f';
/* ruído fixo: a mesma arte em toda abertura */
const rui = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  p(x, y, c) { x |= 0; y |= 0; if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = typeof c === 'string' ? C(c) : c; }
  g(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); }
  apaga(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = 0; }
  ln(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.p(Math.floor(x0 + (x1 - x0) * i / n + .001), Math.floor(y0 + (y1 - y0) * i / n + .001), c);
  }
  /* contorno preto em volta de tudo que está pintado */
  borda(c = PRETO) {
    const s = this.d.slice(), w = this.w, h = this.h, v = C(c);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (s[y * w + x]) continue;
      if ((x && s[y * w + x - 1]) || (x < w - 1 && s[y * w + x + 1]) || (y && s[(y - 1) * w + x]) || (y < h - 1 && s[(y + 1) * w + x])) this.d[y * w + x] = v;
    }
    return this;
  }
  cv() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0);
    return c;
  }
}
function espelho(c) {
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
  const g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o;
}

/* ---------- faces isométricas. (ox,oy) = ponto do mundo (0,0,0) no desenho ---------- */
class Iso extends Px {
  constructor(w, h, ox, oy) { super(w, h); this.ox = ox; this.oy = oy; }
  pt(x, y, z = 0) { return [this.ox + (x - y) * 16, this.oy + (x + y) * 8 - z]; }
  /* face que olha para baixo-esquerda (y fixo) */
  E(x0, x1, y, z, h, f) {
    const n = Math.round((x1 - x0) * 16), [X, Y] = this.pt(x0, y, z);
    for (let i = 0; i < n; i++) for (let v = 0; v < h; v++) this.p(X + i, Y + (i >> 1) - v - 1, typeof f === 'function' ? f(i, v, n, h) : f);
  }
  /* face que olha para baixo-direita (x fixo) */
  D(x, y0, y1, z, h, f) {
    const n = Math.round((y1 - y0) * 16), [X, Y] = this.pt(x, y1, z);
    for (let i = 0; i < n; i++) for (let v = 0; v < h; v++) this.p(X + i, Y - (i >> 1) - v - 1, typeof f === 'function' ? f(i, v, n, h) : f);
  }
  T(x0, y0, x1, y1, z, f) {
    const a = this.pt(x0, y1, z)[0], b = this.pt(x1, y0, z)[0], c = this.pt(x0, y0, z)[1], d = this.pt(x1, y1, z)[1];
    for (let Y = Math.floor(c); Y <= d; Y++) for (let X = Math.floor(a); X <= b; X++) {
      const p = (X + .5 - this.ox) / 16, q = (Y + .5 - this.oy + z) / 8, x = (p + q) / 2, y = (q - p) / 2;
      if (x >= x0 && x < x1 && y >= y0 && y < y1) this.p(X, Y, typeof f === 'function' ? f(x, y, X, Y) : f);
    }
  }
  caixa(x0, y0, x1, y1, z, h, c, o = {}) {
    this.E(x0, x1, y1, z, h, o.e || c); this.D(x1, y0, y1, z, h, o.d || esc(c, .28)); this.T(x0, y0, x1, y1, z + h, o.t || cla(c, .22));
    if (o.linha !== 0) {
      const l = o.linha || esc(c, .62), A = this.pt(x0, y1, z + h), B = this.pt(x1, y1, z + h), D = this.pt(x1, y0, z + h), E = this.pt(x1, y1, z);
      this.ln(A[0], A[1], B[0] - 1, B[1] - 1, l); this.ln(B[0], B[1] - 1, D[0] - 1, D[1], l); this.ln(B[0], B[1], E[0], E[1] - 1, l);
    }
  }
}
/* ---------- pessoas: cabeça grande, corpo reto, contorno preto ---------- */
/* base: pés em (17,57). lado 'f' olha para baixo-esquerda, 'c' mostra as costas */
/* o.rob = etapa de 0 (gente) a 4 (robô inteiro) */
const MET = '#c3ccdb', METe = '#8c98ad', LUZ = '#3fe6f0', VIS = '#1c2338';
function pessoa(o, lado, q, carrega) {
  const R = o.rob || 0; if (R > 2) o = { ...o, pele: MET, calca: '#76839c', sapato: '#3a4258' }; if (R > 3) o = { ...o, cabelo: esc(o.camisa, .12), estilo: '' };
  const b = new Px(35, 62), P = o.pele, Ps = esc(P, .2), S = o.camisa, Ss = esc(S, .24), Sl = cla(S, .25), K = o.calca, Ks = esc(K, .26), Kl = cla(K, .18), B = o.sapato || '#4b3428';
  const f = lado === 'f', an = [0, 1, 0, -1][q], yb = q % 2 ? 1 : 0;
  /* pernas */
  const perna = (x, y, d, tras) => {
    const X = x + d * (f ? -2 : 2), alt = d ? 13 : 14;
    b.r(X, y, 5, alt, tras ? esc(K, .14) : K); b.r(X + 4, y, 1, alt, Ks); b.r(X, y, 1, alt, Kl);
    const Y = y + alt; if (f) { b.r(X - 2, Y, 7, 3, B); b.r(X - 2, Y, 7, 1, cla(B, .25)); } else { b.r(X, Y, 6, 3, B); b.r(X, Y, 6, 1, cla(B, .2)); }
  };
  perna(18, 40, -an, true); b.r(17, 41, 1, 12, PRETO); perna(12, 41, an, false);
  const y = 27 + yb;
  /* tronco */
  b.r(11, y, 13, 14, S); b.r(21, y, 3, 14, Ss); b.r(11, y, 1, 12, Sl);
  if (o.jardineira) {
    b.r(12, y + 6, 11, 8, K); b.r(20, y + 6, 3, 8, Ks); b.r(13, y, 2, 6, K); b.r(19, y, 2, 6, Ks); if (f) { b.r(15, y + 8, 4, 3, Kl); b.p(13, y + 6, '#ffd84a'); b.p(19, y + 6, '#ffd84a'); }
  } else if (f) { b.r(16, y + 1, 1, 12, Ss); }
  if (o.mochila && !f) { b.r(12, y + 1, 11, 11, '#a5602c'); b.r(20, y + 1, 3, 11, '#7d4420'); b.r(12, y + 1, 11, 3, '#c57a3a'); b.r(16, y + 5, 3, 4, '#e9b54f'); }
  if (o.mochila && f) { b.r(24, y + 1, 4, 11, '#8f5226'); b.r(24, y + 1, 4, 2, '#c57a3a'); }
  /* braços */
  const linhaB = (x, Y, h) => { b.r(x, Y, 1, h, PRETO); };
  if (carrega) {
    if (f) { b.r(8, y + 6, 10, 4, S); b.r(8, y + 9, 10, 1, Ss); b.r(5, y + 6, 3, 4, P); b.ln(8, y + 5, 18, y + 5, PRETO); b.ln(8, y + 10, 18, y + 10, PRETO); b.r(20, y + 3, 4, 6, S); b.r(15, y + 9, 9, 3, S); b.r(12, y + 9, 3, 3, P); }
    else { b.r(9, y + 1, 3, 8, S); b.r(23, y + 1, 3, 8, Ss); b.r(24, y + 6, 4, 3, Ss); }
  } else {
    b.r(8, y + 1 - an, 3, 11, S); b.r(8, y + 1 - an, 1, 11, Sl); b.r(8, y + 12 - an, 3, 3, P); linhaB(11, y + 2, 10);
    b.r(24, y + 1 + an, 3, 11, Ss); b.r(24, y + 12 + an, 3, 3, Ps); linhaB(23, y + 2, 10);
  }
  /* pescoço e cabeça */
  b.r(14, y - 3, 7, 4, Ps);
  const h = 8 + yb, H = o.cabelo, Hs = esc(H, .28), Hl = cla(H, .2);
  b.r(9, h, 17, 17, P); b.r(23, h + 2, 3, 14, Ps); b.r(10, h + 17, 13, 1, Ps); for (const [i, j] of [[9, h], [25, h], [9, h + 16], [25, h + 16], [25, h + 15], [24, h + 16]]) b.apaga(i, j);
  if (f) {
    /* olhos, sobrancelha, nariz, boca */
    for (const X of [10, 16]) { b.r(X, h + 8, 4, 3, '#ffffff'); b.r(X, h + 8, 2, 3, '#2a1d2a'); b.r(X, h + 7, 4, 1, '#2a1d2a'); b.r(X, h + 5, 4, 1, Hs); }
    b.r(13, h + 11, 2, 1, Ps); b.p(12, h + 10, Ps); b.r(12, h + 14, 4, 1, esc(P, .5)); b.p(16, h + 13, esc(P, .5));
    b.r(21, h + 8, 3, 4, P); b.r(22, h + 9, 1, 2, esc(P, .4));
    /* bandido: faixa preta nos olhos e lenço do nariz para baixo */
    if (o.mascara) { const m = '#15161f'; b.r(9, h + 5, 17, 3, m); b.r(9, h + 11, 17, 6, m); b.r(10, h + 17, 13, 1, m); b.r(9, h + 7, 1, 5, m); b.r(14, h + 7, 2, 4, m); b.r(20, h + 7, 6, 4, m); b.r(11, h + 13, 9, 1, '#343748'); b.apaga(9, h + 16); b.apaga(25, h + 16); }
    if (o.barba) { b.r(10, h + 13, 14, 5, H); b.r(12, h + 14, 4, 1, '#b3564f'); }
    b.r(9, h - 2, 17, 6, H); b.r(20, h + 4, 6, 4, H); b.r(23, h + 4, 3, 9, H); b.r(24, h - 1, 2, 13, Hs); b.r(11, h - 2, 6, 1, Hl); b.r(10, h - 1, 8, 1, Hl); b.r(9, h + 4, 2, 2, H);
    if (o.estilo === 'longo') { b.r(22, h + 6, 5, 16, H); b.r(25, h + 6, 2, 16, Hs); }
    if (o.estilo === 'coque') { b.r(17, h - 7, 8, 6, H); b.r(22, h - 7, 3, 6, Hs); b.r(18, h - 7, 3, 1, Hl); }
    if (o.estilo === 'black') { b.r(7, h - 6, 21, 11, H); b.r(20, h + 3, 8, 9, H); b.r(24, h - 5, 4, 16, Hs); for (const [i, j] of [[7, h - 6], [27, h - 6], [7, h - 5], [27, h + 11]]) b.apaga(i, j); b.r(10, h - 5, 7, 1, Hl); }
  } else {
    b.r(9, h - 2, 17, 18, H); b.r(22, h - 1, 4, 17, Hs); b.r(11, h - 1, 7, 1, Hl); b.r(12, h + 1, 1, 12, Hl); b.r(17, h + 2, 1, 12, Hs); b.apaga(9, h + 15); b.apaga(25, h + 15);
    if (o.estilo === 'longo') { b.r(11, h + 14, 14, 8, H); b.r(21, h + 14, 4, 8, Hs); }
    if (o.estilo === 'coque') { b.r(13, h - 7, 8, 6, H); b.r(18, h - 7, 3, 6, Hs); }
    if (o.estilo === 'black') { b.r(7, h - 6, 21, 21, H); b.r(23, h - 5, 5, 20, Hs); for (const [i, j] of [[7, h - 6], [27, h - 6], [7, h + 14], [27, h + 14]]) b.apaga(i, j); }
  }
  if (R) {
    /* 1: olho e orelha. 2: braços. 3: pele, pernas e antena. 4: visor e painel no peito */
    b.r(22, h + 7, 4, 5, METe); b.r(23, h + 8, 2, 3, LUZ);
    if (f && R < 4) { b.r(15, h + 6, 6, 6, R > 2 ? METe : MET); b.r(16, h + 7, 4, 4, VIS); b.r(16, h + 8, 3, 2, LUZ); }
    if (R > 1) {
      if (!carrega) { b.r(8, y + 1 - an, 3, 14, MET); b.r(8, y + 6 - an, 3, 1, METe); b.r(8, y + 11 - an, 3, 1, METe); b.r(24, y + 1 + an, 3, 14, METe); b.r(24, y + 6 + an, 3, 1, VIS); }
      else if (f) { b.r(5, y + 6, 13, 4, MET); b.r(9, y + 6, 1, 4, METe); b.r(14, y + 6, 1, 4, METe); b.r(12, y + 9, 12, 3, METe); }
      else { b.r(9, y + 1, 3, 8, MET); b.r(23, y + 1, 3, 8, METe); b.r(24, y + 6, 4, 3, METe); }
    }
    if (R > 2) { b.r(27, h, 1, 9, METe); b.r(26, h - 3, 3, 3, '#ff4d42'); if (f) b.r(12, h + 14, 5, 1, VIS); }
    if (R > 3 && f) { b.r(9, h + 6, 13, 6, VIS); b.r(11, h + 8, 3, 2, LUZ); b.r(17, h + 8, 3, 2, LUZ); for (const i of [12, 14, 16]) b.r(i, h + 14, 1, 2, VIS); if (!carrega) { b.r(14, y + 3, 6, 6, VIS); b.r(15, y + 4, 2, 2, LUZ); b.r(18, y + 6, 1, 2, '#ffd84a'); } }
    if (R > 3 && !f) { b.r(13, y + 3, 8, 6, METe); b.r(15, y + 5, 2, 2, LUZ); b.r(18, y + 5, 2, 2, '#ffd84a'); }
  }
  if (o.chapeu === 'palha') {
    const c = '#e8b944', d = '#b98325'; b.r(10, h - 7, 14, 7, c); b.r(20, h - 7, 4, 7, d); b.r(11, h - 7, 8, 1, '#ffe08a'); b.r(10, h - 2, 14, 3, '#c43f35'); b.r(20, h - 2, 4, 3, '#8f2a2a');
    b.r(3, h + 1, 29, 3, c); b.r(5, h, 25, 1, '#ffe08a'); b.r(6, h + 4, 20, 1, d); b.r(24, h + 1, 8, 3, d); for (let i = 5; i < 30; i += 3) b.p(i, h + 2, d);
  }
  if (o.chapeu === 'gorro') { const c = o.corChapeu, d = esc(c, .28); b.r(8, h - 4, 19, 9, c); b.r(22, h - 4, 5, 9, d); b.r(8, h + 3, 19, 3, cla(c, .15)); b.r(22, h + 3, 5, 3, c); b.r(11, h - 6, 12, 2, c); b.r(11, h - 4, 7, 1, cla(c, .4)); }
  if (o.chapeu === 'bone') { const c = o.corChapeu, d = esc(c, .28); b.r(9, h - 4, 17, 7, c); b.r(22, h - 4, 4, 7, d); b.r(11, h - 4, 7, 1, cla(c, .4)); if (f) { b.r(4, h + 2, 14, 3, d); b.r(4, h + 2, 14, 1, c); } }
  b.borda();
  return b.cv();
}
function boneco(o) {
  const r = {};
  for (const l of ['f', 'c']) for (const k of [0, 1]) for (const q of [0, 1, 2, 3]) { const c = pessoa(o, l, q, k); r[l + k + q] = c; r[l + k + q + 'm'] = espelho(c); }
  return r;
}

/* ---------- galinha-robô ---------- pés em (12,23) */
function galinha(q, bota, v = 0) {
  const b = new Px(27, 28), A = v ? '#ffd98a' : '#f4f7fb', S = v ? '#d9a24a' : '#b9c6d8', Y = bota ? 3 : (q ? 1 : 0), L = '#f08a1d';
  if (!bota) { b.r(q ? 8 : 10, 20, 1, 4, L); b.r(q ? 14 : 13, 20, 1, 4, L); b.r(q ? 6 : 8, 23, 3, 1, L); b.r(q ? 12 : 11, 23, 3, 1, L); }
  b.r(7, 10 + Y, 12, 10, A); b.r(6, 12 + Y, 14, 6, A); b.r(16, 11 + Y, 4, 8, S); b.r(8, 18 + Y, 11, 2, S);
  b.r(19, 8 + Y, 3, 6, A); b.r(21, 6 + Y, 2, 5, S); b.r(18, 9 + Y, 3, 3, A);
  b.r(10, 13 + Y, 7, 4, S); b.r(10, 13 + Y, 6, 1, '#ffffff'); b.r(12, 15 + Y, 2, 1, '#2ad1c0');
  b.r(4, 3 + Y, 8, 10, A); b.r(10, 4 + Y, 2, 9, S);
  b.r(3, 5 + Y, 7, 4, '#1c2338'); b.r(4, 6 + Y, 2, 2, '#4ff2ff'); b.r(1, 8 + Y, 3, 2, '#ffab2e'); b.r(3, 10 + Y, 2, 2, '#e2382f');
  b.r(5, 1 + Y, 2, 2, '#e2382f'); b.r(7, 0 + Y, 2, 3, '#e2382f'); b.r(9, 1 + Y, 2, 2, '#b92626');
  b.borda(); return b.cv();
}

function robo(c) {
  const mk = (q) => {
    const b = new Iso(30, 40, 15, 15);
    b.r(6, 33, 7, 3, '#2a2f42'); b.r(17, 33, 7, 3, '#2a2f42'); b.r(q ? 7 : 9, 34, 2, 1, '#9aa6be'); b.r(q ? 18 : 20, 34, 2, 1, '#9aa6be');
    b.caixa(-.02, -.02, .72, .72, 0 - 6, 14, c); b.E(.12, .6, .72, -3, 3, cla(c, .55)); b.E(.12, .24, .72, -3, 3, '#ffd84a');
    b.oy = 10; b.caixa(.08, .08, .62, .62, -2, 9, cla(c, .2)); b.E(.1, .62, .62, 1, 5, '#1c2338'); b.E(.18, .3, .62, 2, 2, '#4ff2ff'); b.E(.42, .54, .62, 2, 2, '#4ff2ff');
    b.r(14, 0, 1, 5, '#8a94aa'); b.r(13, 0, 3, 2, '#ff4d42'); b.borda(); return b.cv();
  };
  const a = [mk(0), mk(1)]; return { f: a, m: a.map(espelho) };
}

