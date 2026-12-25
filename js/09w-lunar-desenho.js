/* Henbot Farm — desenho da granja lunar: céu com a Terra, terreno, foguete, balcão, galinheiro, antena, discos e alienígenas. */
'use strict';
const PL = (x, y, z = 0) => { const p = iso(x, y, z); return [cx(p[0]), cy(p[1])]; };
/* raio no chão, em unidades de tela: um círculo de raio r vira uma elipse com esta meia largura */
const LARG = 22.63;
function desCristal(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); tri(g, [[-6.2, -4], [0, -14.6], [6.2, -4], [0, 6.4]], '#17304d'); tri(g, [[-5, -4], [0, -13], [0, 5]], '#c9fbff'); tri(g, [[5, -4], [0, -13], [0, 5]], '#59e6ff'); tri(g, [[-5, -4], [0, 5], [-2, 3]], '#7fefff'); tri(g, [[5, -4], [0, 5], [3, 2]], '#1fa6d8'); g.restore(); }
function brilhoL(x, y, r, a = .7) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(140,246,255,' + a + ')'); q.addColorStop(1, 'rgba(140,246,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
/* caixa em pé no chão, virada para o ângulo a: serve para o jipe e para os carrinhos */
function caixaL(x, y, a, l, w, z0, z1, c, de = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), P = [[l, w], [-l, w], [-l, -w], [l, -w]].map(([u, v]) => [x + (u + de) * ca - v * sa, y + (u + de) * sa + v * ca]);
  P.forEach((p, i) => { const q = P[(i + 1) % 4], n = a + [1.5708, 3.1416, -1.5708, 0][i]; if (Math.cos(n) + Math.sin(n) <= .01) return; tri(g, [PL(...p, z0), PL(...q, z0), PL(...q, z1), PL(...p, z1)], esc(c, Math.cos(n) > Math.sin(n) ? .32 : .16)); }); tri(g, P.map(p => PL(...p, z1)), c);
}
/* o vidro do capacete e o anel do pescoço, por cima da cabeça */
function capacete(X, Y, cor = '#ff9d2e') { const y = Y - 41; g.fillStyle = 'rgba(170,235,255,.28)'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.7; g.beginPath(); g.arc(X, y, 16.5, 0, 7); g.fill(); g.stroke(); placaR(g, X - 10.5, y + 14, 21, 3.6, 1.8, cor); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(X - 8.5, y - 7, 1.7, 4.2, .6, 0, 7); g.fill(); }
/* pessoa com capacete. n = ovos na mão */
function desAstro(X, Y, face, esp, passo, n = 0) {
  const X2 = X + (esp ? 11 : -11), Y2 = Y - altMao() + 2 - (face === 'f' ? 0 : 4); if (n && face === 'c') pilhaL(X2, Y2, n); poe(A.eu[face + (n ? 1 : 0) + passo + (esp ? 'm' : '')], X, Y); capacete(X, Y); if (n && face === 'f') pilhaL(X2, Y2, n);
}
/* a equipe da base: astronautas de traje branco, cada um com a sua cor. a ordem é a de nivelA, em 09x-base.js: piloto, tratador, guia, fotógrafa, cientista */
const TRAJES = [['#2f8fe0', '#8a5a3c', '#2f2018', ''], ['#2fa86a', '#f2c9a4', '#b5532a', 'curto'], ['#ffb52e', '#c98d62', '#241a2a', 'black'], ['#d8433c', '#ffd9bd', '#3a2418', 'coque'], ['#8a5fe0', '#e9b48a', '#c9ced9', '']];
const roupaAstro = i => PXL['tr' + i + ESTILO] || (PXL['tr' + i + ESTILO] = (([cor, pele, cabelo, estilo]) => vestir({ pele, camisa: '#f4f6fb', calca: '#d3daea', cabelo, estilo, mochila: 1, sapato: cor }))(TRAJES[i]));
function desTripulante(i, X, Y, e = 1, esp = false, passo = 0, face = 'f') { const cor = TRAJES[i][0]; g.save(); g.translate(X, Y); g.scale(e, e); poe(roupaAstro(i)[face + '0' + passo + (esp ? 'm' : '')], 0, 0); g.fillStyle = cor; g.fillRect(-7, -17, 14, 3); capacete(0, 0, cor); g.restore(); }
/* o ovo da Lua, no modelo comprado, e a pilha em bandejas de três, como na Terra */
const ovoL = () => A.ovos[OVOL[nivelL('lovo')]];
function pilhaL(X, Y, n) { n = olho(n); for (let j = 0; j < n; j++) { const a = naPilha(j, n); if (j % 3 === 0) poe(A.band, X, Y + a[1]); poe(ovoL(), X + a[0], Y + a[1]); } }
/* ---------- alienígenas em ponto grande: desenha pequeno, endurece a borda e põe o contorno ---------- */
const PXL = {};
function pintaSer(w, h, f) {
  const c = novo('canvas'), W_ = w + 2, H_ = h + 2; c.width = W_; c.height = H_; const x = c.getContext('2d'); x.translate(1, 1);
  const T = { el(a, b, r, s, cor) { x.fillStyle = cor; x.beginPath(); x.ellipse(a, b, r, s, 0, 0, 7); x.fill(); }, re(a, b, l, m, cor) { x.fillStyle = cor; x.fillRect(a, b, l, m); }, po(P, cor) { x.fillStyle = cor; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); }, olho(a, b) { T.re(a, b, 3, 4, '#ffffff'); T.re(a + 1, b + 1, 2, 2, '#1c1a30'); }, tira(a, b, l, m) { x.clearRect(a, b, l, m); } }; f(T);
  const d = x.getImageData(0, 0, W_, H_), D = d.data; if (!D || !D.length) return c; const o = new Uint8Array(W_ * H_); for (let i = 0; i < o.length; i++) { o[i] = D[i * 4 + 3] > 120 ? 1 : 0; D[i * 4 + 3] = o[i] ? 255 : 0; }
  for (let y = 0; y < H_; y++) for (let a = 0; a < W_; a++) { const i = y * W_ + a; if (!o[i] && (a && o[i - 1] || a < W_ - 1 && o[i + 1] || y && o[i - W_] || y < H_ - 1 && o[i + W_])) { D[i * 4] = 28; D[i * 4 + 1] = 26; D[i * 4 + 2] = 48; D[i * 4 + 3] = 255; } } x.putImageData(d, 0, 0); return c;
}
/* na mesma ordem de SERES: [largura, altura, desenho]. q = passo, 0 ou 1 */
const MOLDE = [
  [18, 23, (t, q) => { t.re(8, 1, 2, 5, '#2f9d78'); t.el(9, 2, 2, 2, '#ffe27a'); t.re(4 + q, 20, 3, 3, '#2f9d78'); t.re(11 - q, 20, 3, 3, '#2f9d78'); t.el(9, 13, 8, 8.4, '#4fd3a2'); t.el(6, 9.500, 3, 3, '#a8f5d6'); t.el(9.500, 12, 4.400, 4.400, '#ffffff'); t.re(9, 11, 3, 4, '#1c1a30'); t.re(7, 18, 5, 1, '#1c6b51'); }],
  /* os outros três são parentes destes dois: corpo de um olho só, como o verde, ou cabeça grande de olhos escuros e traje, como o azul */
  [20, 29, (t, q) => { t.re(5, 1, 2, 5, '#6a45c9'); t.re(13, 1, 2, 5, '#6a45c9'); t.el(6, 2, 1.900, 1.900, '#7dffc0'); t.el(14, 2, 1.900, 1.900, '#7dffc0'); t.re(6 + q, 24, 3, 5, '#5a39ad'); t.re(11 - q, 24, 3, 5, '#5a39ad'); t.re(5, 17, 10, 8, '#c3ccdb'); t.re(5, 21, 10, 2, '#7dffc0'); t.re(2, 18, 3, 5, '#8c98ad'); t.re(15, 18, 3, 5, '#8c98ad'); t.el(10, 11, 9.500, 6.800, '#9a78f5'); t.el(5, 7, 2.400, 1.600, '#cdb9ff'); t.el(6, 12, 2.800, 3.200, '#1c1a30'); t.el(14, 12, 2.800, 3.200, '#1c1a30'); t.re(5, 10, 1, 2, '#ffffff'); t.re(13, 10, 1, 2, '#ffffff'); t.re(8, 16, 4, 1, '#5a39ad'); }],
  [24, 22, (t, q) => { t.re(6, 1, 2, 5, '#c9640f'); t.re(16, 1, 2, 5, '#c9640f'); t.el(7, 2, 2, 2, '#59e6ff'); t.el(17, 2, 2, 2, '#59e6ff'); t.re(5 + q, 19, 3, 3, '#c9640f'); t.re(16 - q, 19, 3, 3, '#c9640f'); t.el(12, 12.500, 11, 7.600, '#ff9d2e'); t.el(6, 9, 3.200, 2.200, '#ffd08a'); t.el(12, 11, 4.800, 4.600, '#ffffff'); t.re(11, 10, 3, 4, '#1c1a30'); t.re(9, 17, 6, 1, '#7a3a08'); }],
  [18, 32, (t, q) => { t.re(8, 1, 2, 5, '#c98a12'); t.el(9, 2, 2, 2, '#59e6ff'); t.re(5 + q, 26, 3, 6, '#b87a12'); t.re(10 - q, 26, 3, 6, '#b87a12'); t.re(4, 18, 10, 9, '#5b4bc4'); t.re(4, 22, 10, 2, '#ffffff'); t.re(1, 19, 3, 6, '#4536a0'); t.re(14, 19, 3, 6, '#4536a0'); t.re(7, 15, 4, 4, '#e0a526'); t.el(9, 10.500, 7.600, 6.800, '#ffd23f'); t.el(5, 6.500, 2, 1.600, '#fff0b0'); t.el(6, 11, 2.500, 3.300, '#1c1a30'); t.el(12, 11, 2.500, 3.300, '#1c1a30'); t.re(5, 9, 1, 2, '#ffffff'); t.re(11, 9, 1, 2, '#ffffff'); t.re(8, 15, 3, 1, '#8a5a10'); }],
  [18, 35, (t, q) => { t.re(5 + q, 28, 3, 7, '#2b6fb0'); t.re(10 - q, 28, 3, 7, '#2b6fb0'); t.re(4, 18, 10, 11, '#c3ccdb'); t.re(4, 23, 10, 2, '#ff9d2e'); t.re(1, 19, 3, 7, '#8c98ad'); t.re(14, 19, 3, 7, '#8c98ad'); t.re(7, 13, 4, 5, '#3f8fd8'); t.el(9, 7.500, 8.500, 7, '#5fb4f5'); t.el(5.500, 8, 2.600, 3.400, '#1c1a30'); t.el(12.500, 8, 2.600, 3.400, '#1c1a30'); t.re(5, 6, 1, 2, '#ffffff'); t.re(12, 6, 1, 2, '#ffffff'); t.re(8, 12, 3, 1, '#1f5c96'); }]
];
const figSer = (s, q) => PXL[s + '/' + q] || (PXL[s + '/' + q] = pintaSer(MOLDE[s][0], MOLDE[s][1], t => MOLDE[s][2](t, q)));
function desAlien(s, X, Y, q = 0, e = 1.6) { const c = figSer(s, q), w = (MOLDE[s][0] + 2) * e, h = (MOLDE[s][1] + 2) * e; g.imageSmoothingEnabled = false; g.drawImage(c, X - w / 2, Y - h + 2, w, h); }
/* o disco: casco, luzes que correm e a cúpula. piloto = número do alienígena, 'eu' (o jogador), 'nave' (o piloto contratado) ou -1, vazio */
function desPires(X, Y, t, piloto = 0, e = 1) {
  g.save(); g.translate(X, Y); g.scale(e, e); disco(g, 0, 7, 20, '#3d3a66', 7); disco(g, 0, 2, 37, '#4a4e74', 12.5); disco(g, 0, 0, 37, '#c3ccdb', 12); disco(g, 0, -2, 31, '#e6ebf4', 9); for (let i = 0; i < 7; i++) { const a = .35 + i * .407; disco(g, Math.cos(a) * 32, 1 + Math.sin(a) * 9.6, 2.5, (t * 5 | 0) % 7 === i ? '#ffffff' : i % 2 ? '#ffc52e' : '#59e6ff', 2.1); }
  disco(g, 0, -5, 17, '#5b677f', 5.4); if (piloto === 'eu') { g.save(); g.translate(0, -3); g.scale(.5, .5); desAstro(0, 0, 'f', false, 0); g.restore(); } else if (piloto === 'nave') desTripulante(0, 0, -3, .5); else if (piloto >= 0) desAlien(piloto, 0, -4, 0, .9); g.fillStyle = 'rgba(143,246,255,.35)'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -6, 16, 22, 0, Math.PI, 0); g.ellipse(0, -6, 16, 5, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-8.5, -17, 1.6, 5, .5, 0, 7); g.fill(); g.restore();
}
/* ---------- céu e chão ---------- */
function desTerraL(x, y, r) { const q = g.createRadialGradient(x, y, r * .8, x, y, r * 1.7); q.addColorStop(0, 'rgba(90,190,255,.42)'); q.addColorStop(1, 'rgba(90,190,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.7, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = '#2f86c4'; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = '#41a8e4'; g.beginPath(); g.arc(x - r * .22, y - r * .16, r * .95, 0, 7); g.fill(); disco(g, x - r * .35, y - r * .1, r * .42, '#5fd08a', r * .28); disco(g, x + r * .36, y + r * .42, r * .3, '#5fd08a', r * .2); disco(g, x - r * .05, y - r * .62, r * .4, '#ffffff', r * .1); g.restore(); }
function chaoLunar() {
  g.fillStyle = '#0b0f26'; g.fillRect(0, 0, W, H); for (let i = 0; i < 110; i++) { const a = rui(i, 41), b = rui(i, 42), v = 1 + i % 3 * .5, X = ((a * W * 1.3 - cam.x * .05 * v) % (W * 1.1) + W * 1.1) % (W * 1.1), Y = ((b * H - cam.y * .05 * v) % H + H) % H; circ(X, Y, i % 7 ? .6 : 1.2, '#ffffff', .8); }
  /* a Lua é uma bola pequena no céu: a parte de baixo escurece até sumir */
  const C = chaoAgora(), [x, y] = PL(C.x, C.y), r = C.r * LARG, topo = y - r / 2; desTerraL(W * .72 - cam.x * .05, topo - 40, 27); const s = g.createLinearGradient(0, y, 0, y + r * .86); s.addColorStop(0, '#6a7093'); s.addColorStop(1, '#262a49'); g.fillStyle = s; g.beginPath(); g.ellipse(x, y, r, r * .86, 0, 0, Math.PI); g.fill();
  const q = g.createLinearGradient(0, topo, 0, topo + r); q.addColorStop(0, '#a2a8c4'); q.addColorStop(1, '#878dad'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.fill();
  const some = c => temF() && (Math.hypot(c.x - FZ.c[0], c.y - FZ.c[1]) < FZ.R + 1 + c.r || naVia(c.x, c.y, c.r + .4)) || S.lunar.base && (Math.hypot(c.x - LB.c[0], c.y - LB.c[1]) < LB.R + .7 + c.r || c.x > 15.5 && c.x < 26 && Math.abs(c.y - 11) < 2 + c.r); for (const c of CRAT) { if (S.lunar.pol && c.x > 1.4 && c.x < 16.6 && c.y > -8.6 && c.y < 1) continue; if (Math.hypot(c.x - C.x, c.y - C.y) + c.r > C.r - .6 || some(c)) continue; const [a, b] = PL(c.x, c.y), s = c.r * LARG; if (a < -s || a > W + s || b < -s || b > H + s) continue; disco(g, a, b, s * 1.1, '#b9bfd6', s * .55); disco(g, a, b, s, '#666c8e', s / 2); disco(g, a + 1, b + s * .09, s * .86, '#7a80a2', s * .4); }
  /* o terreno da granja, mais claro e batido, com marcas de bota */
  const T = LU.T, P = [PL(0, 0), PL(T, 0), PL(T, T), PL(0, T)]; tri(g, [PL(-.3, -.3), PL(T + .3, -.3), PL(T + .3, T + .3), PL(-.3, T + .3)], '#7d83a5'); tri(g, P, '#c6cbdd'); for (let i = 0; i < 9; i++) { const [a, b] = PL(1.5 + rui(i, 61) * 13, 1.5 + rui(i, 62) * 13), s = 26 + rui(i, 63) * 44; disco(g, a, b, s, 'rgba(255,255,255,.16)', s * .4); } for (let i = 0; i < 46; i++) { const [a, b] = PL(.6 + rui(i, 64) * 14.8, .6 + rui(i, 65) * 14.8); disco(g, a, b, 2 + i % 3, '#a9afc8', 1 + i % 3 * .4); }
  chaoPolL(); /* caminho dos visitantes, entre os discos e o balcão */
  chaoBase(); tri(g, [PL(8, 16.3), PL(19.6, 16.3), PL(19.6, 20.2), PL(8, 20.2)], '#989ebc');
}
/* ---------- construções ---------- */
function desBalcaoL() {
  caixaL(10, 15.55, 0, 2.05, .62, 0, 15, '#4a5478'); caixaL(10, 15.55, 0, 2.15, .72, 15, 17.500, '#eef2f8'); const a = PL(7.95, 16.17, 5), b = PL(12.05, 16.17, 5); tri(g, [a, b, [b[0], b[1] - 3.4], [a[0], a[1] - 3.4]], NEON);
  for (let j = 0; j < Math.min(16, S.lunar.balcao); j++) { const [X, Y] = PL(...lugar(j)); poe(ovoL(), X, Y); }
}
function desNinhoL() {
  const [X, Y] = PL(13.4, 2.5), r = 42; disco(g, X, Y + 5, r + 9, 'rgba(38,24,50,.25)', (r + 9) / 2); disco(g, X, Y + 2, r + 4, '#5b677f', (r + 4) / 2); disco(g, X, Y - 2, r + 4, '#eef2f8', (r + 4) / 2); g.fillStyle = degrade(g, X - r, X + r, '#ffffff'); g.beginPath(); g.ellipse(X, Y - 10, r, 42, 0, Math.PI, 0); g.ellipse(X, Y - 4, r, r / 2, 0, 0, Math.PI); g.closePath(); g.fill();
  g.strokeStyle = '#ff9d2e'; g.lineWidth = 5; g.beginPath(); g.ellipse(X, Y - 8, r - 1, r / 2, 0, .06, Math.PI - .06); g.stroke(); for (const [d, y, w] of [[-24, -21, 6], [27, -20, 5.5]]) { disco(g, X + d, Y + y, w + 1.8, '#5b677f'); disco(g, X + d, Y + y, w, '#8ff6ff'); disco(g, X + d - 1.8, Y + y - 1.8, 1.7, '#ffffff'); }
  placaR(g, X - 12, Y - 17, 24, 32, 11, '#5b677f'); placaR(g, X - 9, Y - 14, 18, 29, 8, '#232a44'); placaR(g, X - 9, Y + 8, 18, 7, 1, '#ffd84a'); tubo(g, X, Y - 51, X, Y - 66, 2, '#8c98ad'); disco(g, X, Y - 67, 3, '#ff4d42');
}
function desAntenaL() { const [X, Y] = PL(...LU.ant); disco(g, X, Y, 17, 'rgba(38,24,50,.25)', 8); disco(g, X, Y - 2, 14, '#5b677f', 7); disco(g, X, Y - 4, 12, '#aebbd2', 6); tubo(g, X, Y - 4, X, Y - 56, 5, '#c3ccdb'); g.save(); g.translate(X, Y - 62); g.rotate(-.5); disco(g, 0, 0, 25, '#5b677f', 12); disco(g, 0, -2, 24, '#eef2f8', 11); disco(g, 0, -1, 17, '#c3ccdb', 7); tubo(g, 0, -2, 0, -19, 2, '#8c98ad'); disco(g, 0, -20, 3.4, '#ff9d2e'); g.restore(); if (!calmo.matches) for (const d of [0, .5]) { const u = (BL.t * .7 + d) % 1; g.strokeStyle = 'rgba(143,246,255,' + (1 - u) * .8 + ')'; g.lineWidth = 2; g.beginPath(); g.arc(X - 10, Y - 81, 6 + u * 24, -2.6, -1.1); g.stroke(); } }
function desBandeira(x, y) { const [X, Y] = PL(x, y), s = calmo.matches ? 0 : Math.sin(BL.t * 1.6) * 2; disco(g, X, Y, 6, 'rgba(38,24,50,.25)', 3); tubo(g, X, Y, X, Y - 52, 2.4, '#eef2f8'); g.fillStyle = '#ff9d2e'; g.beginPath(); g.moveTo(X, Y - 52); g.quadraticCurveTo(X + 16, Y - 55 + s, X + 32, Y - 50 - s); g.lineTo(X + 32, Y - 30 - s); g.quadraticCurveTo(X + 16, Y - 35 + s, X, Y - 32); g.closePath(); g.fill(); desOvo(g, X + 16, Y - 35, 1, 1); }
/* o poleiro, atrás do quintal: três degraus com luz, o chão dele e a calha que leva os ovos à bandeja */
function chaoPolL() {
  if (!S.lunar.pol) return; const [x, y, a, b] = LU.pol, u = 1 - Math.pow(1 - (BL.cresP ?? 1), 3), h = (b - y) * u, [c, d] = LU.calha, z = LU.cesto; quadL(x - .3, b - h - .3, a - x + .6, h + .9, '#8a7bea'); quadL(x, b - h, a - x, h + .6, '#565c86'); if (u < 1) return;
  const L_ = (w, cor) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...PL(3.6, d)); g.lineTo(...PL(14.4, d)); g.moveTo(...PL(c, d)); g.lineTo(...PL(c, z.y + .3)); g.stroke(); g.lineCap = 'butt'; }; L_(12, '#4a4e74'); L_(9, '#eef2f8'); L_(5, '#b9c6d8');
  quadL(z.x - .12, z.y - .12, z.w + .24, z.h + .24, '#59e6ff'); quadL(z.x, z.y, z.w, z.h, '#39405c'); quadL(z.x + .12, z.y + .12, z.w - .24, z.h - .24, '#4a5478');
}
function desPolL(j) { const y = -6.2 + j * 1.3, z = DEGL[j], u = BL.cresP ?? 1; if (u < 1) return; caixaL(9, y + .1, 0, 5.9, .5, 0, z - 2, '#c3ccdb'); caixaL(9, y + .1, 0, 6, .6, z - 2, z, '#eef2f8'); const a = PL(3, y + .71, z - 3.4), b = PL(15, y + .71, z - 3.4); g.strokeStyle = ['#a98bff', '#59e6ff', '#7dffc0'][j]; g.lineWidth = 2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
/* cerca baixa: postes de metal e dois cabos de luz. na frente, abre para o balcão */
function cercaL(bota) {
  const T = LU.T, trecho = (a, b, c, d, k_) => bota(k_, () => { g.fillStyle = '#5b677f'; for (const [x, y] of [[a, b], [c, d]]) { const [X, Y] = PL(x, y); g.fillRect(X - 2, Y - 17, 4, 18); g.fillStyle = '#eef2f8'; g.fillRect(X - 2, Y - 18, 4, 4); g.fillStyle = '#5b677f'; } g.lineWidth = 2; for (const [z, cor] of [[7, '#7d88a8'], [13, '#59e6ff']]) { g.strokeStyle = cor; g.beginPath(); g.moveTo(...PL(a, b, z)); g.lineTo(...PL(c, d, z)); g.stroke(); } });
  for (let i = 0; i < T; i += 2) { if (!S.lunar.pol || i !== 8) trecho(i, 0, i + 2, 0, i + .1); if (i !== 12) trecho(0, i, 0, i + 2, i + .1); /* ali fica o câmbio */ if (!S.lunar.base || i !== 10) trecho(T, i, T, i + 2, T + i + 1); if (i !== 8 && i !== 10) trecho(i, T, i + 2, T, T + i + 1); }
}
/* ---------- ícones novos, usados na loja, nas missões e nos avisos ---------- */
const icSer = (s, e) => (x, y) => desAlien(s, x, y + 8.5, 0, e);
const ICL = {
  ovol: (x, y) => desOvo(g, x, y + 8, 1.2, 1), cristal: (x, y) => desCristal(x, y + 4, .82), ser0: icSer(0, .74), ser1: icSer(1, .68), ser2: icSer(2, .7), ser3: icSer(3, .64), ser4: icSer(4, .5),
  ninhol: (x, y) => { disco(g, x, y + 5, 9, '#5b677f', 3.6); g.fillStyle = '#eef2f8'; g.beginPath(); g.ellipse(x, y + 4, 8, 11, 0, Math.PI, 0); g.ellipse(x, y + 4, 8, 3, 0, 0, Math.PI); g.fill(); placaR(g, x - 2.6, y - 1.5, 5.2, 8, 2.4, '#232a44'); g.fillStyle = '#ff9d2e'; g.fillRect(x - 8, y + 2.4, 4.6, 1.8); g.fillRect(x + 3.4, y + 2.4, 4.6, 1.8); },
  antena: (x, y) => { tubo(g, x, y + 8, x, y, 2.2, '#8c98ad'); g.save(); g.translate(x, y - 1); g.rotate(-.6); disco(g, 0, 0, 8.6, '#5b677f', 4.4); disco(g, 0, -.8, 8, '#eef2f8', 3.8); tubo(g, 0, -1, 0, -6.5, 1.2, '#5b677f'); disco(g, 0, -7, 1.7, '#ff9d2e'); g.restore(); },
  lua: (x, y) => { disco(g, x, y, 7.8, '#d5d9e4'); disco(g, x - 2.6, y - 2, 2.2, '#a3aabc'); disco(g, x + 2.8, y + 2.4, 1.7, '#a3aabc'); disco(g, x + 2.4, y - 3.6, 1.1, '#a3aabc'); }, terra: (x, y) => { disco(g, x, y, 7.6, '#41a8e4'); disco(g, x - 2.6, y - 1, 3.2, '#5fd08a', 2.2); disco(g, x + 3, y + 3, 2.3, '#5fd08a', 1.6); disco(g, x, y - 5, 3, '#ffffff', .9); }
};
/* ---------- para onde ir agora: só nas primeiras vezes, com os mesmos passos da Terra ---------- */
function guiaL() {
  const L = S.lunar, entrega = { ...meioDe(LU.venda), z: 10, s: 'Entregue aqui' }; const falta = L.passo === 3 && L.cr < precoGal(); if (L.passo === 0 || falta && !L.caixa && !L.balcao && EL.leva < 3) { let c = null, d = 1e9; for (const o of BL.ovos) { const e = dist(o, EL); if (e < d) { d = e; c = o; } } return c && { x: c.x, y: c.y, z: 16, s: 'Pegue' }; }
  if (L.passo === 1) return entrega; if (L.passo === 2 || falta) return L.caixa > 0 ? { ...meioDe(LU.caixa), z: 14, s: 'Pegue os cristais' } : L.balcao ? null : entrega; return guiaB();
}
const RASTRO = { t: 0, s: '', r: [] };
/* ---------- a cena ---------- */
function desLunar() {
  if (ABD.on) { desAbd(); return; }
  const L = S.lunar, calma = calmo.matches, P = BL.foco ? iso(BL.foco.x, BL.foco.y) : iso(EL.x, EL.y), n = BL.centro ? BL.foco ? .07 : .14 : 1; BL.centro = true;
  alvoCam.x += (P[0] - W / 2 - alvoCam.x) * n; alvoCam.y += (P[1] - H * (.5 - (1 - zoom) * .1) + 4 - alvoCam.y) * n; cam.x = enc(alvoCam.x); cam.y = enc(alvoCam.y); g.imageSmoothingEnabled = false; chaoLunar();
  const pisca = calma ? 1 : (BL.t * 2 | 0) % 2, zona = (z, on, cor, ic) => { chaoZona(z, on ? cor : '#9aa0bd', on ? '#ffffff' : 'rgba(0,0,0,0)'); marca(z, ic, on ? .9 : .28); };
  zona(LU.venda, EL.leva > 0, L.passo === 1 && pisca ? '#fff0a0' : NEON, 'ovol'); if (!nivelL('lcofre')) zona(LU.caixa, L.caixa > 0 || L.passo < 4, L.caixa && pisca ? '#c9fbff' : '#35c9ff', 'cristal'); zonaIda(LU.emb); zonaCam(); zonasBase(zona, pisca); zonasLeite(zona); zonasFus(zona);
  const vis = placasL.filter(p => p.ve()); for (const p of vis) chaoZona(p, '#2a2140', '#ffffff', (L.pago[p.id] || 0) / p.preco);
  /* pontos até o alvo, pelo caminho a pé */
  const al = guiaL(); if (al && dist(al, EL) > 1.6) { if (BL.t > RASTRO.t || BL.t < RASTRO.t - 1 || RASTRO.s !== al.s) { RASTRO.t = BL.t + .35; RASTRO.s = al.s; RASTRO.r = caminho(EL, al); } let a = EL, f = calma ? 0 : BL.t * 1.6 % .8; for (const b of RASTRO.r.concat([al])) { const d = dist(a, b); for (; f < d; f += .8) { const [X, Y] = PL(a.x + (b.x - a.x) * f / d, a.y + (b.y - a.y) * f / d); elipse(X, Y, 4.4, TINTA, .8); elipse(X, Y, 3, '#ffffff'); } f -= d; a = b; } }
  if (EL.rota && EL.rota.length) { const a = EL.rota[EL.rota.length - 1], q = PL(a.x, a.y), r = calma ? 11 : 10 + Math.sin(BL.t * 8) * 1.5; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(q[0], q[1], r, r / 2, 0, 0, 7); g.stroke(); }
  const F = [], bota = (k_, f) => F.push({ k: k_, f }), ve = (x, y, m = 90) => { const q = PL(x, y); return q[0] > -m && q[0] < W + m && q[1] > -m && q[1] < H + m * 1.6; }, som_ = (X, Y, r) => disco(g, X, Y, r, 'rgba(38,24,50,.25)', r / 2);
  cercaL(bota); cenaCam(bota, ve, som_); cenaBase(bota, ve, som_); cenaLeite(bota, ve, som_); cenaFus(bota, ve, som_); const Cc = chaoAgora(); CRIS.forEach(([x, y], i) => { if (L.pol && y > -8 && y < 0 && x > 2 && x < 16 || temF() && (Math.hypot(x - FZ.c[0], y - FZ.c[1]) < FZ.R + 2 || naVia(x, y, 1.2))) return; if (ve(x, y, 60) && Math.hypot(x - Cc.x, y - Cc.y) < Cc.r - 1.500) bota(x + y, () => { const [X, Y] = PL(x, y); brilhoL(X, Y - 8, 32, calma ? .4 : .4 + Math.sin(BL.t * 2 + i) * .12); desCristal(X - 11, Y - 2, 1.05); desCristal(X + 11, Y, .9); desCristal(X, Y - 2, 1.6); }); });
  if (ve(...LU.fog, 230)) bota(LU.fog[0] + LU.fog[1] + 1.6, () => { const [X, Y] = PL(...LU.fog), tras = EL.x < 5 && EL.y < 5 || EL.x + EL.y < 6; disco(g, X, Y + 5, 58, '#5b6288', 29); disco(g, X, Y, 56, '#aebbd2', 28); disco(g, X, Y, 46, '#5b677f', 23); g.globalAlpha = tras ? .45 : 1; desNave(g, X, Y + 2, .74); g.globalAlpha = 1; });
  bota(5.6 + 1, () => desBandeira(5.6, 1)); bota(25.6, desBalcaoL); if (L.casa) bota(16.8, desNinhoL); if (L.pol && ve(9, -4, 260)) for (const j of [0, 1, 2]) bota(-20.5 + j, () => desPolL(j)); if (L.antena) bota(LU.ant[0] + LU.ant[1], desAntenaL);
  for (const c of BL.ovos) if (ve(c.x, c.y, 30)) bota(c.x + c.y - .2 + (c.z || 0) * .01, () => { const [X, Y] = PL(c.x, c.y, c.z || 0); if (!c.z) som_(X + 1, Y, 8); poe(ovoL(), X, Y - (c.t < .4 ? Math.sin(c.t / .4 * Math.PI) * 13 : 0)); });
  for (const a of BL.gal) if (a.em) { const v = vagaL(a.vaga); if (ve(v.x, v.y)) bota(v.k + v.x * .01, () => { const [X, Y] = PL(v.x, v.y, v.z + Math.sin(a.pula / .4 * Math.PI) * 9); som_(X, Y, 8); poeG(a.id, X, Y, { esp: a.vaga % 3 ? 1 : 0, i: a.para > 0 && a.bot ? 2 : 0, cap: 1 }); }); } else bota(a.x + a.y, () => { const [X, Y] = PL(a.x, a.y), b = a.para > 0 && a.bot; som_(X, Y, 9); poeG(a.id, X, Y - (a.para > 0 || calma ? 0 : Math.abs(Math.sin(a.t * 5)) * 4), { esp: a.esp, i: b ? 2 : a.para > 0 ? 0 : (a.t * 8 | 0) % 2, cap: 1 }); });
  for (const b of BL.bots) bota(b.x + b.y, () => { const [X, Y] = PL(b.x, b.y); som_(X, Y, 11); poe(A.robo[b.cor % 3][b.esp ? 1 : 0][(b.t * 8 | 0) % 2], X, Y); pilhaL(X, Y - altBandeja(), b.leva); });
  bota(EL.x + EL.y + .02, () => { const [X, Y] = PL(EL.x, EL.y); som_(X, Y, 11); desAstro(X, Y - (EL.anda && !calma ? Math.abs(Math.sin(EL.anda * .785)) * 4 : 0), EL.face, EL.esp, EL.anda ? (EL.anda | 0) % 4 : 0, Math.max(0, EL.leva - EL.indo)); if (EL.lt) pilhaLatao(X, Y - 60 - (EL.leva ? 10 + Math.min(12, EL.leva) * 5 : 0), EL.lt); });
  for (const c of BL.cli) if (ve(c.x, c.y)) bota(c.x + c.y, () => { const [X, Y] = PL(c.x, c.y, c.z); if (!c.z) som_(X, Y, 11); g.globalAlpha = c.z > 30 ? lim((46 - c.z) / 16, 0, 1) : 1; const pulo = c.anda && !calma ? Math.abs(Math.sin(c.t * 9)) * 4 : 0; desAlien(c.s, X, Y - pulo, c.anda ? (c.t * 7 | 0) % 2 : 0); if (c.tem) pilhaL(X, Y - pulo - MOLDE[c.s][1] * 1.6 - 4, Math.min(6, c.tem)); g.globalAlpha = 1; });
  /* os discos pairam sobre o ponto de descida, e o facho acende quando alguém desce ou sobe */
  BL.naves.forEach((d, i) => { const [x, y] = LU.discos[i], u = lim(d.t / 2.4, 0, 1), sobe = Math.pow(1 - u, 3) * 330; if (d.t < 0) return; bota(x + y - .6, () => { const [X, Y] = PL(x, y); disco(g, X, Y, 30, 'rgba(12,12,34,.22)', 14); disco(g, X, Y, 24, 'rgba(143,246,255,' + (.25 + .2 * u) + ')', 11); }); bota(x + y + .8, () => { const [X, Y] = PL(x, y), v = Y - 52 - sobe + (calma ? 0 : Math.sin(BL.t * 2 + i) * 2.5), on = BL.cli.some(c => c.n === i && c.z > 0); if (on) { const q = g.createLinearGradient(0, v, 0, Y); q.addColorStop(0, 'rgba(200,255,255,.65)'); q.addColorStop(1, 'rgba(143,246,255,.18)'); tri(g, [[X - 13, v + 5], [X + 13, v + 5], [X + 24, Y + 2], [X - 24, Y + 2]], q); } desPires(X + (1 - u) * 60, v, BL.t, i ? 2 : 0); }); });
  /* cristais à espera no quadrado */
  if (L.caixa > 0) { const m = meioDe(LU.caixa); bota(m.x + m.y - .8, () => { for (let i = 0, q = Math.min(14, Math.ceil(Math.sqrt(L.caixa / 10) * 3)); i < q; i++) { const [X, Y] = PL(m.x - .45 + i % 3 * .45, m.y - .45 + (i / 3 | 0) % 3 * .45, (i / 9 | 0) * 9); desCristal(X, Y, .8); } }); }
  F.sort((a, b) => a.k - b.k); for (const f of F) f.f();
  for (const v of BL.voa) { if (v.t < 0) continue; const u = v.t / v.dur, b = v.b.siga ? { x: v.b.siga.x, y: v.b.siga.y, z: v.b.z } : v.b, [X, Y] = PL(v.a.x + (b.x - v.a.x) * u, v.a.y + (b.y - v.a.y) * u, v.a.z + (b.z - v.a.z) * u + (v.reto ? 0 : Math.sin(u * Math.PI) * 18)); if (v.im === 'ovo') poe(ovoL(), X, Y); else if (v.im === 'leite') desLatao(X, Y); else if (v.im === 'nota') poe(A.nota, X, Y); else desCristal(X, Y, .85); }
  rotulosL(vis, al);
  desDedo();
}
/* a bola do dedo, na granja e na abdução */
function desDedo() {
  if (toque && toque.arr) { const e = dpr / k, X = toque.x * e, Y = toque.y * e, R_ = raio(); circ(X, Y, R_, '#ffffff', .3); g.strokeStyle = '#ffffff'; g.lineWidth = 2 / zoom; g.beginPath(); g.arc(X, Y, R_, 0, 7); g.stroke(); circ(X + entrada.x * R_, Y + entrada.y * R_, 10.5 / zoom, '#ffffff'); circ(X + entrada.x * R_, Y + entrada.y * R_, 8 / zoom, NEON); }
}
function rotulosL(vis, al) {
  const L = S.lunar, bal = (x, y, t, ic, f = '#ffffff', e = 1) => rot(x, y, () => { const b = balao(0, 0, larg(t) + (ic ? 28 : 14), 21, f); if (ic) icone(ic, b[0] + 11, b[1] + 10.5); escreve(g, t, b[0] + (ic ? 21 : 7), b[1] + 4.5, TINTA); }, e);
  for (const p of vis) { const z = meioDe(p), [X, Y] = PL(z.x, z.y), d = dist(z, EL), falta = p.preco - (L.pago[p.id] || 0); if (d > 7) { rot(X, Y, () => icone(p.ic, 0, 0), 1.35 + (L.cr >= falta && !calmo.matches ? Math.sin(BL.t * 6) * .14 : 0)); continue; } rot(X, Y, () => { icone(p.ic, 0, -9); desCristal(-larg(dinheiro(falta)) * .55 - 5, 9, .7); escreve(g, dinheiro(falta), 4, 2, '#ffffff', 1.1, .5, TINTA); }); if (d > 1.2) bal(X, Y - 17 * LT, p.nome); }
  rotuloCam(bal); rotulosBase(bal); const c = BL.cli.find(q => !q.vai); if (c && c.ok) { const [X, Y] = PL(c.x, c.y, MOLDE[c.s][1] * 1.6 + (c.tem ? 22 : 6)); bal(X, Y, String(c.quer - c.tem), 'ovol', '#ffffff', MIUDO); }
  if (al) { const [X, Y] = PL(al.x, al.y, al.z + (calmo.matches ? 0 : Math.abs(Math.sin(BL.t * 4)) * 4)); bal(X, Y, al.s, '', '#ffd84a'); }
  if (EL.leva >= valL('lbolsa')) { const [X, Y] = PL(EL.x, EL.y, 66); escreve(g, 'Cheio', X, Y - 8, '#ffd84a', .8 * LT, .5, TINTA); }
  if (Math.hypot(LU.emb.x + 1 - EL.x, LU.emb.y + 1 - EL.y) < 2.7) { const z = meioDe(LU.emb), [X, Y] = PL(z.x, z.y, IDA.t ? 74 : 16); bal(X, Y, textoIda(), 'terra', IDA.t ? '#ffd84a' : '#ffffff'); }
  for (const t of BL.txt) { if (t.v < 0) continue; const [X, Y] = PL(t.x, t.y, t.po === 3 ? 0 : t.z + t.v * 24); if (t.po === 3) { g.save(); g.translate(X + t.dx * t.v, Y - t.z - t.dz * t.v + 62 * t.v * t.v); g.rotate(t.gira + t.v * 5); g.globalAlpha = Math.min(1, (1.2 - t.v) * 3); g.fillStyle = t.cor; g.fillRect(-2, -1.2, 4, 2.4); g.restore(); } else if (t.po) circ(X, Y, Math.max(0, 5 * (1 - t.v * .85)), '#e6e9f4', Math.max(0, .7 - t.v * .6)); else escreve(g, t.s, X, Y, t.cor, .8 * LT * t.k, .5, TINTA); }
}
/* a viagem entre a Terra e a Lua, por cima de tudo */
function desVia() {
  const u = VIA.t / VIA.dur, a = lim(Math.min(u, 1 - u) * 5, 0, 1); g.save(); g.globalAlpha = a; const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#0a0e24'); f.addColorStop(1, '#231c4e'); g.fillStyle = f; g.fillRect(0, 0, W, H); for (let i = 0; i < 110; i++) { const v = .3 + rui(i, 52); circ(rui(i, 51) * W, (rui(i, 53) * H + (calmo.matches ? 0 : VIA.t * 26 * v)) % H, .4 + v * .7, '#ffffff', a * (.45 + rui(i, 54) * .55)); } g.globalAlpha = a;
  const e = Math.min(W / 236, H / 420), y = H * (1.25 - u * 1.5); if (VIA.vai) { disco(g, W * .76, H * .2, 30 * e, '#c9ced9'); disco(g, W * .73, H * .19, 7 * e, '#9aa1b3'); disco(g, W * .8, H * .225, 5 * e, '#9aa1b3'); } else desTerraL(W * .76, H * .2, 30 * e); for (const d of [-13, 13, 0]) tri(g, [[W * .42 + d * .6 * e - 4 * e, y], [W * .42 + d * .6 * e + 4 * e, y], [W * .42 + d * .6 * e, y + (24 + Math.sin(VIA.t * 40 + d) * 7) * e]], d ? '#ff9d2e' : '#ffe27a'); desNave(g, W * .42, y, .62 * e); g.restore();
}
/* ---------- topo e botões: os mesmos da Terra, com cristais ---------- */
const cif = v => (naLua() ? '◆ ' : '$') + dinheiro(v);
function telaLunar() {
  const l = naLua(), c = $('cx-din'), s = c.querySelector('.selo'); document.body.classList.toggle('lunar', l); if (l) document.body.classList.add('f2'); if (s) s.remove(); c.prepend(selo(l ? 'cristal' : 'nota', 24, 1.35)); mostra$ = l ? S.lunar.cr : S.din; ui.taxa = 1e15; ui.aba = null; MT.i = -2; MT.preso = 0; const z = CAMERAS[modoCam][1]; zoom = z * (l ? 1.04 : 1); escala(); BL.centro = false; atualizaTopo();
}
function topoLunar() {
  const L = S.lunar, d = L.cr - mostra$, n = L.ids.length, p = precoGal(), cheio = n >= maxGal(), x = taxaL(), loja = L.passo >= 4; mostra$ = Math.abs(d) < 2 ? L.cr : mostra$ + d * .35; troca($('v-din'), dinheiro(mostra$)); troca($('v-taxa'), loja ? (x < 100 ? virg(x, 1) : dinheiro(x)) + ' por segundo' : ''); troca($('v-gal'), n + '/' + maxGal());
  const b = $('choca'); b.disabled = cheio || L.cr < p; troca($('v-choca'), cheio ? 'Cheio' : cif(p)); b.setAttribute('aria-label', cheio ? 'Sem espaço para galinhas' : 'Trazer galinha por ' + dinheiro(p) + ' cristais'); $('loja').hidden = !loja; $('loja').classList.toggle('tem', abas().some(a => !a.eq && a.itens.some(pode))); $('loja').classList.remove('chama'); { const q = $('bt-equipe'), E = abas().find(a => a.eq); q.hidden = !E; q.classList.toggle('tem', !!E && E.itens.some(pode)); } $('bt-mapa').hidden = $('bt-ferr').hidden = $('nivel').hidden = $('sim-b').hidden = true;
  for (const i of ['cx-pec', 'cx-bus', 'cx-enc', 'cx-frio', 'cx-ord', 'cx-hack']) $(i).hidden = true; $('cx-rumo').hidden = true; mostraDestaque();
  atualizaMeta(); if (!$('painel').hidden) atualizaLoja();
}
