/* Henbot Farm — pessoas, galinhas, pintinhos e coletores em traço liso.
   O estilo é escolhido no botão Visual: 'quadrado' usa 03-pixel.js; os outros usam este arquivo. */
'use strict';
const ESTILOS = { liso: 'Liso', alto: 'Alto', suave: 'Pixel suave', quadrado: 'Quadrado' };
let ESTILO = 'quadrado'; // escolhido em teste
/* f desenha com os pés em 0,0. 'suave' desenha pequeno e vira pixel com contorno */
function fig(w, h, ox, oy, f, virado) {
  const px = ESTILO === 'suave', n = px ? 1 : NIT, c = document.createElement('canvas'); c.width = w * n; c.height = h * n;
  const x = c.getContext('2d', { willReadFrequently: px }); x.scale(n, n); x.translate(virado ? w - ox : ox, oy); if (virado) x.scale(-1, 1); x.lineCap = 'round'; x.lineJoin = 'round'; f(x);
  if (px) {
    const I = x.getImageData(0, 0, w, h), d = I.data, a = i => d[i * 4 + 3], cheio = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) cheio[i] = a(i) > 110 ? 1 : 0;
    for (let i = 0; i < w * h; i++) { const X = i % w, viz = (X && cheio[i - 1]) || (X < w - 1 && cheio[i + 1]) || cheio[i - w] || cheio[i + w]; if (cheio[i]) d[i * 4 + 3] = 255; else if (viz) { d[i * 4] = 38; d[i * 4 + 1] = 30; d[i * 4 + 2] = 52; d[i * 4 + 3] = 255; } else d[i * 4 + 3] = 0; }
    x.putImageData(I, 0, 0);
  }
  return { c, w, h, ox: virado ? w - ox : ox, oy };
}
const degrade = (g, x0, x1, c) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, cla(c, .2)); q.addColorStop(.45, c); q.addColorStop(1, esc(c, .26)); return q; };
function tubo(g, x1, y1, x2, y2, w, c) { g.strokeStyle = degrade(g, Math.min(x1, x2) - w / 2, Math.max(x1, x2) + w / 2, c); g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function bola(g, x, y, r, c, ry = r) { const q = g.createRadialGradient(x - r * .4, y - ry * .45, r * .1, x, y, r * 1.1); q.addColorStop(0, cla(c, .28)); q.addColorStop(.55, c); q.addColorStop(1, esc(c, .22)); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); }
function disco(g, x, y, r, c, ry = r) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); }
function placaR(g, x, y, w, h, r, c) { g.fillStyle = typeof c === 'string' && c[0] === '#' ? degrade(g, x, x + w, c) : c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function tri(g, v, c) { g.fillStyle = c; g.beginPath(); v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill(); }

/* medidas de cada corpo: cabeça (hr, hy), tronco (bw, bt, bb), perna e braço */
const CORPO = { liso: { hr: 8.8, hy: -38, bw: 13, bt: -29.5, bb: -13, lw: 5.4, lx: 3.1, ar: 4.3 }, alto: { hr: 6.1, hy: -46.5, bw: 12.4, bt: -39.5, bb: -20, lw: 4.9, lx: 2.9, ar: 3.8 } };
CORPO.suave = CORPO.liso;
function pessoaLisa(g, o, lado, q, carrega) {
  const R = o.rob || 0; if (R > 2) o = { ...o, pele: MET, calca: '#76839c', sapato: '#3a4258' }; if (R > 3) o = { ...o, cabelo: esc(o.camisa, .1), estilo: '' };
  const E = CORPO[ESTILO] || CORPO.liso, f = lado === 'f', an = [0, 1, 0, -1][q], yb = q % 2 ? -.9 : 0, m = f ? -1 : 1, B = o.sapato || '#4b3428', bra = R > 1 ? MET : o.camisa, maoC = R > 1 ? METe : o.pele, k = E.hr / 8.8, t = E.bt + yb, hy = E.hy + yb;
  const perna = (s, d, c) => { const x = s * E.lx, px = x + m * 2.6 * d, py = -2.6 - (d > 0 ? .2 : .9) * Math.abs(d); tubo(g, x, E.bb - 1, px, py - 1, E.lw, c); disco(g, px + m * 1.3, py + 1.1, 3.9, B, 2.3); disco(g, px + m * 1.6, py + .3, 2.8, cla(B, .2), 1.2); };
  const braco = (s, d, c) => { const x = s * (E.bw / 2 + .7), y = t + 4.2; tubo(g, x, y, x + s * 1.4 + m * 1.6 * d, y + 10.5, E.ar, c); disco(g, x + s * 1.5 + m * 1.9 * d, y + 13, 2.2, maoC); if (R > 1) { g.strokeStyle = VIS; g.lineWidth = .7; g.beginPath(); g.moveTo(x - 1.8, y + 5.6); g.lineTo(x + 2.4, y + 5.6); g.stroke(); } };
  if (!carrega) braco(1, an, esc(bra, .18));
  if (o.mochila && f) placaR(g, E.bw / 2 - 3.5, t + 1, 6.5, 13, 2.5, '#8f5226');
  perna(1, -an, esc(o.calca, .16)); perna(-1, an, o.calca);
  /* tronco */
  placaR(g, -E.bw / 2, t, E.bw, E.bb - t + 2.4, 4.6, o.camisa);
  if (o.jardineira) { g.save(); g.beginPath(); g.roundRect(-E.bw / 2, t, E.bw, E.bb - t + 2.4, 4.6); g.clip(); g.fillStyle = degrade(g, -7, 7, o.calca); g.fillRect(-7, t + 7.5, 14, 20); g.fillRect(-4.6, t, 2.4, 9); g.fillRect(2, t, 2.4, 9); g.restore(); if (f) { disco(g, -3.4, t + 8.6, 1.1, '#ffd84a'); disco(g, 3.2, t + 8.6, 1.1, '#ffd84a'); placaR(g, -3.2, t + 10.4, 6, 3.6, 1, cla(o.calca, .16)); } }
  else if (f) { g.strokeStyle = esc(o.camisa, .2); g.lineWidth = .8; g.beginPath(); g.moveTo(-1.5, t + 3); g.lineTo(-1.5, E.bb + 1); g.stroke(); }
  if (R > 3) { placaR(g, -4.4, t + 4, 7.4, 6.4, 1.4, VIS); disco(g, -2.2, t + 6.3, 1.2, LUZ); disco(g, 1.2, t + 6.3, .9, '#ffd84a'); placaR(g, -3.2, t + 8.2, 5, .9, .4, LUZ); }
  if (o.mochila && !f) { placaR(g, -5.6, t + 1, 11.2, 13.5, 3, '#a5602c'); placaR(g, -5.6, t + 1, 11.2, 4.4, 2.2, '#c57a3a'); placaR(g, -1.3, t + 4, 2.6, 3.2, .8, '#ffd84a'); }
  if (!carrega) braco(-1, -an, bra);
  /* cabeça */
  tubo(g, 0, t + .6, 0, t - 1.6, 4.6 * k, esc(o.pele, .16));
  if (o.estilo === 'black') bola(g, 0, hy - 1.5 * k, E.hr + 3 * k, o.cabelo);
  if (o.estilo === 'longo' && f) placaR(g, -1, hy - 2, E.hr + 1.6, 16 * k, 4, esc(o.cabelo, .1));
  bola(g, 0, hy, E.hr, o.pele);
  if (f) {
    const ex = -4.9 * k, ez = 1.3 * k, ey = hy + 1.2 * k;
    for (const X of [ex, ez]) { disco(g, X, ey, 1.35 * k, '#2a1d2a', 2.1 * k); disco(g, X - .4 * k, ey - .8 * k, .5 * k, '#ffffff'); }
    if (R < 3) { disco(g, ex - 1 * k, ey + 3 * k, 1.3 * k, '#ff9d8a66', .9 * k); disco(g, ez + 2 * k, ey + 3 * k, 1.5 * k, '#ff9d8a66', .9 * k); }
    g.strokeStyle = esc(o.pele, .55); g.lineWidth = .9 * k; g.beginPath(); g.arc(-1.9 * k, ey + 2.2 * k, 2 * k, .5, 2.6); g.stroke();
  }
  /* cabelo */
  const cab = (forma) => { g.save(); g.beginPath(); g.arc(0, hy, E.hr + .7 * k, 0, 7); g.clip(); g.fillStyle = degrade(g, -E.hr, E.hr, o.cabelo); g.beginPath(); forma(); g.fill(); g.restore(); }, X = v => v * k, Y = v => hy + v * k;
  if (f) { cab(() => { g.moveTo(X(-11), Y(-12)); g.lineTo(X(-9.5), Y(-1.6)); g.quadraticCurveTo(X(-4), Y(-3), X(1), Y(-5)); g.quadraticCurveTo(X(3.6), Y(-3.4), X(5), Y(1)); g.lineTo(X(5.4), Y(4.6)); g.lineTo(X(12), Y(5)); g.lineTo(X(12), Y(-12)); }); disco(g, X(6.3), Y(2), 1.7 * k, esc(o.pele, .1), 2.1 * k); }
  else { cab(() => g.rect(-12, Y(-12), 24, 18.5 * k)); if (o.estilo === 'longo') placaR(g, -E.hr + .6, hy - 2, E.hr * 2 - 1.2, 16 * k, 4.5, o.cabelo); }
  if (o.estilo === 'coque') bola(g, f ? X(3) : 0, Y(-10.6), 4.4 * k, o.cabelo);
  /* chapéus */
  if (o.chapeu === 'palha') { const c = '#ecbd48'; disco(g, 0, Y(-5), E.hr + 5.6 * k, esc(c, .22), 3.8 * k); bola(g, 0, Y(-5.8), E.hr + 5.6 * k, c, 3.5 * k); placaR(g, X(-7), Y(-14.4), 14 * k, 9.4 * k, 5 * k, c); g.fillStyle = '#c43f35'; g.fillRect(X(-7), Y(-8.2), 14 * k, 2.6 * k); }
  if (o.chapeu === 'gorro' || o.chapeu === 'bone') { const c = o.corChapeu; g.fillStyle = degrade(g, -E.hr, E.hr, c); g.beginPath(); g.arc(0, Y(-1.6), E.hr + 1 * k, Math.PI, 0); g.fill(); if (o.chapeu === 'gorro') { placaR(g, X(-10), Y(-4), 20 * k, 4 * k, 2 * k, cla(c, .22)); bola(g, 0, Y(-12.4), 2.6 * k, '#ffffff'); } else if (f) { disco(g, X(-8.5), Y(-1.8), 6 * k, esc(c, .2), 1.9 * k); disco(g, X(-8.5), Y(-2.5), 6 * k, c, 1.6 * k); } }
  /* partes de robô: 1 olho e orelha, 2 braços, 3 pele, pernas e antena, 4 visor e painel */
  if (R) {
    if (f && R < 4) { disco(g, X(1.3), Y(1.1), 3.5 * k, R > 2 ? METe : MET); disco(g, X(1.3), Y(1.1), 2.5 * k, VIS); disco(g, X(1.1), Y(1.1), 1.3 * k, LUZ); }
    if (f && R > 3) { placaR(g, X(-9), Y(-2.4), 14.4 * k, 6.4 * k, 3 * k, VIS); disco(g, X(-5), Y(.8), 1.6 * k, LUZ); disco(g, X(1), Y(.8), 1.6 * k, LUZ); }
    disco(g, X(f ? 7.4 : 8), Y(1.4), 2.9 * k, METe, 3.3 * k); disco(g, X(f ? 7.6 : 8.2), Y(1.4), 1.5 * k, LUZ);
    if (R > 2) { tubo(g, X(8), Y(-1), X(9), Y(-10), 1 * k, METe); bola(g, X(9), Y(-11), 1.7 * k, '#ff4d42'); }
  }
  /* braços à frente quando carrega */
  if (carrega) { const y = t + 5; if (f) { tubo(g, E.bw / 2 - .5, y, -1, y + 7, E.ar, esc(bra, .12)); disco(g, -2.6, y + 7.4, 2.2, maoC); tubo(g, -E.bw / 2, y, -E.bw / 2 - 3, y + 6, E.ar, bra); disco(g, -E.bw / 2 - 4.4, y + 7, 2.2, maoC); } else { tubo(g, -E.bw / 2, y, -E.bw / 2 + .5, y + 6, E.ar, bra); tubo(g, E.bw / 2, y, E.bw / 2 + 3, y + 5, E.ar, esc(bra, .15)); } }
}
/* galinha-robô. v = 1 é o modelo da fábrica, que flutua */
function galLisa(g, q, bota, v) {
  const y = bota ? 3.4 : (q ? .7 : 0) - (v ? 2.6 : 0), A = v ? '#ffffff' : '#e9eef6', S = v ? '#19c3dc' : '#a9b6cb', L = '#f08a1d';
  if (v) { disco(g, 0, -.4, 7, '#3fe6f055', 2.6); disco(g, 0, -.8, 4.6, '#9ff8ff88', 1.7); }
  else if (!bota) for (const [x, d] of [[2.6, q ? 1 : -1], [-1.4, q ? -1 : 1]]) { tubo(g, x, -5, x + d, -1, 1.3, L); tubo(g, x + d - 1.6, -.7, x + d + .8, -.7, 1.3, L); }
  g.translate(0, y);
  for (const [a, b, c] of [[10.5, -17.5, S], [12.2, -13.8, esc(S, .1)], [11, -10.6, S]]) tubo(g, 5, -10.5, a, b, 3, c);
  bola(g, 1, -9.6, 8.4, A, 6.6); tubo(g, -3.4, -11, -6, -16, 6.4, A); bola(g, -6.6, -17.4, 4.9, A);
  /* placa da asa, emenda e parafusos */
  tri(g, [[-1.6, -12.6], [6.4, -12], [7.2, -8.6], [3, -6.2], [-1.4, -7.6]], S); g.strokeStyle = esc(S, .35); g.lineWidth = .7; g.beginPath(); g.moveTo(2.2, -12.2); g.lineTo(2.6, -6.4); g.stroke(); disco(g, -.2, -10, .8, VIS); disco(g, 5.2, -9.6, .8, VIS); disco(g, 2.4, -9.4, 1.1, LUZ);
  g.strokeStyle = esc(A, .2); g.beginPath(); g.moveTo(-5.8, -7); g.quadraticCurveTo(1, -3.4, 7.8, -6.6); g.stroke();
  /* visor, bico e crista de luz */
  for (const [x, h] of [[-8.4, 2.6], [-6.4, 3.4], [-4.4, 2.6]]) placaR(g, x - .9, -21.8 - h + 1.2, 1.8, h, .9, v ? '#ff5fd0' : '#ff4438');
  tri(g, [[-10.6, -17.8], [-14.2, -16.2], [-10.4, -14.9]], '#ffab2e'); bola(g, -9.6, -13.6, 1.3, '#e2382f', 1.8);
  placaR(g, -11.4, -20, 7.4, 4, 1.9, VIS); disco(g, -9.2, -18, 1.25, LUZ); disco(g, -6.4, -18, 1, LUZ);
  disco(g, -2.7, -17.2, 1.5, S); disco(g, -2.7, -17.2, .7, VIS);
}
/* pintinho-robô, o produto da fábrica. t = modelo */
const PINTOS = [['#ffd23f', '#ff9d2e'], ['#ff8a3c', '#d8322c'], ['#f4fbff', '#19c3dc'], ['#8a63f0', '#ff5fd0'], ['#2b3252', '#5fffb0']];
function pintinho(g, t) {
  const [c, d] = PINTOS[t], L = t === 4 ? '#5fffb0' : LUZ;
  tubo(g, -1.8, -2, -1.8, -.8, 1.2, '#f08a1d'); tubo(g, 1.8, -2, 1.8, -.8, 1.2, '#f08a1d');
  bola(g, 0, -6.4, 5.4, c, 5.1); tri(g, [[2.4, -7.6], [6.6, -8.6], [5.4, -4.6], [2.6, -4.6]], d); disco(g, 3.6, -6.4, .7, VIS);
  tubo(g, 1, -11, 1.4, -13.6, .9, METe); bola(g, 1.5, -14.4, 1.2, d);
  placaR(g, -5.2, -9.6, 6.8, 3.6, 1.7, VIS); disco(g, -3.2, -7.8, 1, L); disco(g, -.4, -7.8, 1, L); tri(g, [[-5, -6], [-7.2, -5], [-4.6, -4.2]], '#ffab2e');
  g.strokeStyle = esc(c, .3); g.lineWidth = .6; g.beginPath(); g.arc(0, -6.4, 4.2, .6, 2.4); g.stroke();
}
/* robô coletor: bandeja em cima, rodas embaixo */
function coletorLiso(g, c, q) {
  for (const x of [-6, 5.4]) { disco(g, x, -3, 3.4, '#262b3d'); disco(g, x, -3, 1.5, '#aab4c8'); g.strokeStyle = '#6b7389'; g.lineWidth = .7; g.beginPath(); g.moveTo(x - 1.2, q ? -4.2 : -3); g.lineTo(x + 1.2, q ? -1.8 : -3); g.stroke(); }
  placaR(g, -10, -23, 20, 18.6, 4.4, c); placaR(g, -10, -9.4, 20, 3, 1.4, esc(c, .3)); placaR(g, -8.6, -19.6, 13.6, 7.6, 3, VIS); disco(g, -5, -15.8, 1.7, LUZ, 2.2); disco(g, 1, -15.8, 1.7, LUZ, 2.2);
  disco(g, 7.6, -15.6, 1.4, '#ffd84a'); placaR(g, -11.6, -26, 23.2, 3.6, 1.6, '#dbe2ee'); placaR(g, -11.6, -24, 23.2, 1.6, .8, '#9aa7bd');
  tubo(g, 9, -23, 9, -29.5, .9, METe); bola(g, 9, -30.6, 1.5, '#ff4d42');
}
/* ---------- conjuntos prontos para desenhar, no estilo escolhido ---------- */
const emb = (c, ox, oy) => ({ c, w: c.width, h: c.height, ox, oy });
function vestir(o) {
  const r = {};
  if (ESTILO === 'quadrado') { const b = boneco(o); for (const i in b) r[i] = emb(b[i], 17, 58); return r; }
  for (const l of ['f', 'c']) for (const c of [0, 1]) for (const q of [0, 1, 2, 3]) for (const v of [0, 1]) r[l + c + q + (v ? 'm' : '')] = fig(44, 68, 22, 64, g => pessoaLisa(g, o, l, q, c), v);
  return r;
}
function pintaBichos() {
  const q = ESTILO === 'quadrado', gal = (v, m) => [[0], [1], [0, 1]].map(([i, b]) => q ? emb(m ? espelho(galinha(i, b)) : galinha(i, b), m ? 14 : 12, 24) : fig(34, 32, 17, 28, g => galLisa(g, i, b, v), m));
  A.gal = [0, 1].map(v => [gal(v, 0), gal(v, 1)]);
  A.robo = ['#3fa9e0', '#9a6be0', '#ff8a3c'].map(c => { if (q) { const r = robo(c); return [r.f.map(x => emb(x, 15, 35)), r.m.map(x => emb(x, 15, 35))]; } return [0, 1].map(m => [0, 1].map(i => fig(32, 38, 16, 34, g => coletorLiso(g, c, i), m))); });
  A.pintos = PINTOS.map((_, t) => fig(20, 20, 10, 17, g => pintinho(g, t))); A.pinto = A.pintos[S.n.pinto || 0];
}
const altMao = () => ESTILO === 'alto' ? 26 : 19, altBandeja = () => ESTILO === 'quadrado' ? 33 : 26;
