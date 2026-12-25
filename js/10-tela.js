/* Henbot Farm — desenho de cada quadro e medidas da tela. */
'use strict';
/* ---------- tela ---------- */
let W = 0, H = 0, dpr = 1, k = 1, cam = { x: 0, y: 0 };
const TINTA = '#23202e';
function mede() {
  dpr = devicePixelRatio || 1; const w = innerWidth, h = innerHeight; base = Math.max(1, Math.floor(Math.min(w, h * .72) * dpr / 236));
  tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr); tela.style.width = w + 'px'; tela.style.height = h + 'px';
  escala(); if (NIT !== base || !A.casa1) { NIT = base; pinta(); pintaMundo(); }
}
/* ---------- câmera: três distâncias. sempre começa perto ---------- */
const CAMERAS = [['Perto', 1], ['Média', .68], ['Longe', .44]]; let base = 1, modoCam = 0, zoom = 1, LT = 1;
/* k = pontos da tela por unidade do jogo; LT aumenta rótulos e prêmios quando a câmera se afasta, para continuarem legíveis */
function escala() { const w = W, h = H; k = base * zoom; W = innerWidth * dpr / k; H = innerHeight * dpr / k; LT = Math.pow(1 / zoom, .78); if (w) { alvoCam.x -= (W - w) / 2; alvoCam.y -= (H - h) / 2; } }
function mudaCamera(i) { modoCam = (i + CAMERAS.length) % CAMERAS.length; if (calmo.matches) { zoom = CAMERAS[modoCam][1] * (naLua() ? 1.04 : 1); escala(); } }
function aproxima(dt) { if (CENA) return; const z = CAMERAS[modoCam][1] * (naLua() ? 1.04 : 1); if (zoom === z) return; zoom += (z - zoom) * Math.min(1, dt * 9); if (Math.abs(z - zoom) < .004) zoom = z; escala(); }
/* Q = tamanho dos rótulos dentro do mundo; RAIO = controle de movimento */
const MIUDO = .68; // balões de contagem (cliente e caminhão), em relação aos outros rótulos
const Q = .7, RAIO = 24, raio = () => RAIO / zoom;
/* posições presas aos pontos reais da tela: os pixels dos personagens não tremem */
const enc = v => Math.round(v * k) / k, cx = p => enc(p - cam.x), cy = p => enc(p - cam.y);
/* figuras prontas para a câmera de perto: afastada, a redução é suavizada */
const poe = (s, x, y) => { const m = s.c.width > s.w * k + 1; if (g.imageSmoothingEnabled !== m) g.imageSmoothingEnabled = m; g.drawImage(s.c, enc(x - s.ox), enc(y - s.oy), s.w, s.h); };
function quadro(x, y, w, h, f, b = TINTA, s) { g.fillStyle = b; g.fillRect(x, y, w, h); g.fillStyle = f; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); if (s) { g.fillStyle = s; g.fillRect(x + 1.5, y + h - 4.5, w - 3, 3); } }
/* balão de cantos retos com ponta */
function balao(x, y, w, h, f = '#ffffff') { x -= w / 2; y -= h + 6; const m = x + w / 2; g.beginPath(); [[x, y], [x + w, y], [x + w, y + h], [m + 5, y + h], [m, y + h + 6], [m - 5, y + h], [x, y + h]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.lineJoin = 'miter'; g.strokeStyle = TINTA; g.lineWidth = 3; g.stroke(); g.fillStyle = f; g.fill(); return [x, y]; }
function chaoZona(z, cor, linha, p = 1) {
  const d = (x, y, w, h, f, a) => { g.globalAlpha = a; g.fillStyle = f; g.beginPath(); [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach((q, i) => { const r = iso(...q); g[i ? 'lineTo' : 'moveTo'](cx(r[0]), cy(r[1])); }); g.closePath(); g.fill(); g.globalAlpha = 1; };
  d(z.x, z.y, z.w, z.h, cor, .5); if (p > 0 && p < 1) d(z.x, z.y + z.h * (1 - p), z.w, z.h * p, '#ffd84a', .95);
  d(z.x, z.y, z.w, z.h, linha, 0); g.strokeStyle = linha; g.lineWidth = 1.8; g.setLineDash([6, 4]); g.stroke(); g.setLineDash([]);
}
const rot = (x, y, f, e = 1) => { g.save(); g.translate(x, y); g.scale(Q * LT * e, Q * LT * e); f(); g.restore(); };
const elipse = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.fill(); g.globalAlpha = 1; }, circ = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
const sombra = (x, y, w) => { const p = iso(x, y); elipse(cx(p[0]) + 2, cy(p[1]), w * 1.15, '#261832', .24); };
/* ícones de até 16 x 16, centro em x,y */
function icone(n, x, y) {
  if (ICL[n]) { ICL[n](x, y); return; }
  const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); }, v = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](x + q[0], y + q[1])); g.fill(); };
  if (n === 'chip') desOvo(g, x, y + 7, 1.15, S.n.ovo);
  if (n === 'raio') raioI(x, y, 1.15); if (n === 'bateria') desBateria(g, x, y + 7.5, 1.05); if (n === 'equipe') { for (const [a, c] of [[-4, '#8c98ad'], [4, '#c3ccdb']]) { bola(g, x + a, y - 3, 3.600, c); placaR(g, x + a - 4, y + 1.200, 8, 6, 2.400, a < 0 ? '#3f7fc4' : '#e2478c'); placaR(g, x + a - 3, y - 4.200, 5, 2, 1, VIS); } }
  if (n === 'peca2') { engrenagem(g, x - 2, y + 1.500, 6.200, '#c9d1df'); engrenagem(g, x + 5, y - 4.500, 3.900, '#ffb52e', .3); }
  if (n === 'oficina') { g.save(); g.translate(x - 5, y + 5); g.rotate(.7); g.lineCap = 'round'; desFerr(g, 'fabrica', 1, 0, 0, .8, .5); g.restore(); engrenagem(g, x + 4, y + 3, 4.200, '#8c98ad'); }
  if (n === 'hacker') { placaR(g, x - 7, y - 8, 14, 15.5, 4, '#20222e'); r(-5, -2.500, 10, 4, '#d9a071'); r(-4, -2, 3, 2.500, '#ffffff'); r(1, -2, 3, 2.500, '#ffffff'); r(-3, -2, 1.500, 2.500, TINTA); r(2, -2, 1.500, 2.500, TINTA); r(-7, -4, 14, 1.200, '#3a3d50'); }
  if (n === 'mapa') { v([[-8, -5], [-3, -7], [3, -5], [8, -7], [8, 5], [3, 7], [-3, 5], [-8, 7]], '#eef2f8'); v([[-3, -7], [3, -5], [3, 7], [-3, 5]], '#bcd7ea'); v([[-6, 3], [-1, -1], [2, 2], [6, -3], [6, -1.500], [2, 3.500], [-1, .600], [-6, 4.500]], '#e2382f'); }
  if (n === 'cadeado') cadeado(g, x, y - 1, .8, '#ffc52e');
  if (n === 'rob') { r(-5, -5, 10, 10, MET); r(-4, -2.500, 8, 4, VIS); r(-3, -1.300, 2, 1.600, LUZ); r(1, -1.300, 2, 1.600, LUZ); r(-.6, -8, 1.200, 3, METe); r(-1.300, -9, 2.600, 2, '#ff4d42'); }
  if (n === 'nota') poe(A.nota, x, y + 1);
  const mini = (e, dy, f) => { g.save(); g.translate(x, y + dy); g.scale(e, e); g.lineCap = g.lineJoin = 'round'; f(); g.restore(); };
  if (n === 'poleiro') { mini(.52, 2, () => galLisa(g, 0, 0, S.fase > 1 ? 1 : 0)); r(-8, 2, 16, 2.400, '#b57a40'); r(-6.500, 4, 2, 4, '#8a5526'); r(4.500, 4, 2, 4, '#8a5526'); }
  if (n === 'gal') mini(.68, 8.5, () => galLisa(g, 0, 0, S.fase > 1 ? 1 : 0));
  if (n === 'coletor') mini(.55, 8.5, () => coletorLiso(g, '#3fa9e0', 0));
  if (n === 'pinto') mini(1.05, 8, () => pintinho(g, Math.min(4, S.n.pinto + 1))); if (n === 'pint') mini(.95, 7.5, () => pintinho(g, S.n.pinto));
  if (n === 'frota') for (const [a, b] of [[-2.500, -4], [2.500, 3]]) { placaR(g, x + a - 6, y + b - 3.500, 7.500, 6.500, .800, '#eef2f8'); r(a - 5, b - 2, 5.500, 3, '#1d4a6b'); placaR(g, x + a + 2, y + b - 1, 4, 4, .900, '#19b9d6'); for (const e of [-3.500, 3.500]) { disco(g, x + a + e, y + b + 3.200, 1.600, '#1c2130'); disco(g, x + a + e, y + b + 3.200, .700, NEON); } }
  if (n === 'tesouro') { placaR(g, x - 7.500, y - 1, 15, 8.500, 1, '#b5652a'); placaR(g, x - 7.500, y - 7, 15, 7, 3, '#d8843c'); r(-7.500, -1.200, 15, 1.600, '#7d3f18'); for (const a of [-6, 4.400]) r(a, -7, 1.600, 14.500, '#ffd84a'); placaR(g, x - 1.800, y - 2, 3.600, 4.200, .800, '#ffd84a'); r(-.500, -.600, 1, 1.800, '#7d3f18'); }
  if (n === 'drone' || n === 'garra') { r(-8, -5, 16, 1.500, '#8c98ad'); for (const a of [-7, 7]) { r(a - .7, -7, 1.400, 3, '#5b677f'); disco(g, x + a, y - 7, 4, '#7fdcf0', 1.200); } placaR(g, x - 5, y - 5, 10, 6, 2.400, '#ff9d2e'); r(-3, -3.500, 6, 2.500, VIS); r(-2, -2.900, 1.300, 1.300, LUZ); r(.8, -2.900, 1.300, 1.300, LUZ); if (n === 'garra') { v([[-3, 1], [-5, 5], [-3, 8], [-2.800, 5]], '#5b677f'); v([[3, 1], [5, 5], [3, 8], [2.800, 5]], '#5b677f'); } }
  if (n === 'incub' || n === 'choco') { placaR(g, x - 8, y + 1, 16, 6.500, 1.500, '#dfe6f1'); r(-8, 2.500, 16, 1.200, NEON); g.fillStyle = '#ffcf7a'; g.beginPath(); g.arc(x, y + 1, 7, Math.PI, 0); g.fill(); desOvo(g, x, y + 1, .62, S.n.ovo); g.fillStyle = 'rgba(120,230,255,.45)'; g.beginPath(); g.arc(x, y + 1, 7, Math.PI, 0); g.fill(); if (n === 'choco') v([[4, -8], [0, -2], [3, -2], [1.500, 3], [7, -4], [4, -4]], '#ff5fd0'); }
  if (n === 'bau' || n === 'rota') { placaR(g, x - 8, y - 5, 10, 9.500, 1, '#eef2f8'); r(-7, -3, 8, 4.500, '#1d4a6b'); placaR(g, x + 2.500, y - 2, 5.500, 6.500, 1.200, '#19b9d6'); r(4.500, -.800, 3, 2.500, '#28466d'); for (const a of [-4.500, 4.500]) { disco(g, x + a, y + 5, 2.200, '#1c2130'); disco(g, x + a, y + 5, 1, NEON); } if (n === 'rota') for (const a of [0, 3]) r(-10, -2 + a, 3.500, 1.100, '#ff5fd0'); }
  if (n === 'silo') { r(-2.500, -8, 5, 2, '#8c98ad'); placaR(g, x - 5.500, y - 6.500, 11, 14, 1.800, '#2b3654'); for (let i = 0; i < 3; i++) r(-3.800, 4 - i * 4, 7.600, 2.800, i < 2 ? '#5fe07a' : '#d7ff6a'); }
  if (n === 'torre') { r(-6, 1, 12, 7, '#eef2f8'); r(-4.500, -5, 9, 5, '#dfe6f1'); r(-3, -9, 6, 3.500, '#eef2f8'); r(-6, 3, 12, 1.500, '#ff5fd0'); r(-4.500, -3.500, 9, 1.300, '#a98bff'); r(-3, -8, 6, 1.200, NEON); }
  if (n === 'fabrica') { r(-8, 0, 16, 8, '#eef2f8'); v([[-8, 0], [-8, -5], [-3, 0], [-3, -5], [2, 0], [2, -5], [8, 0]], '#8a63f0'); r(-8, 2, 16, 1.300, NEON); r(-2, 4.500, 4, 3.500, AZ); }
  if (n === 'balcao') { r(-8, -1, 16, 3, '#f0c48a'); r(-7, 2, 14, 5, '#c07d42'); desOvo(g, x - 3.500, y, .7, S.n.ovo); desOvo(g, x + 3.500, y, .7, S.n.ovo); }
  if (n === 'loja') { r(-7, -1, 14, 8, '#ffffff'); r(-5, 1, 4, 6, '#3d5a78'); r(1, 1, 4, 3.500, '#8fd8ea'); for (let i = 0; i < 4; i++) r(-8 + i * 4, -7, 4, 6, i % 2 ? '#ffffff' : '#e2382f'); r(-8, -8, 16, 1.500, TINTA); }
  if (n === 'tenis') { v([[-7, -5], [-2, -5], [0, -1], [6, 1], [7, 4], [-7, 4]], '#e2382f'); r(-7, 4, 14.500, 2.500, '#ffffff'); r(-7, 6, 14.500, 1, '#8f96a8'); r(-1.500, -2.500, 3, 1.200, '#ffffff'); r(.5, -.8, 3, 1.200, '#ffffff'); r(-7, -5, 2, 5, '#a3231c'); }
  if (n === 'bolsa') icone('BOLSA', x, y);
  if (n === 'ima') { g.lineWidth = 4.500; g.strokeStyle = '#e2382f'; g.beginPath(); g.moveTo(x - 4.500, y - 4); g.lineTo(x - 4.500, y + 1); g.arc(x, y + 1, 4.500, Math.PI, 0, true); g.lineTo(x + 4.500, y - 4); g.stroke(); r(-6.750, -7.500, 4.500, 4, '#c9d1df'); r(2.250, -7.500, 4.500, 4, '#c9d1df'); }
  if (n === 'luva') { r(-5, -2, 10, 6, '#ff8a3c'); for (const a of [-5, -2.300, .4, 3]) r(a, -7 + Math.abs(a + .5) * .3, 2.200, 6, '#ff8a3c'); v([[5, 0], [8, -3], [8, .5], [5, 4]], '#e0691c'); r(-5, 4, 10, 3, '#ffffff'); r(-5, 1, 10, 1, '#e0691c'); }
  if (n === 'ninho') { g.fillStyle = '#ffffff'; for (const a of [-3.500, 0, 3.500]) { g.beginPath(); g.ellipse(x + a, y - 1.500, 2.800, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#b9c6d8'; g.lineWidth = .7; g.stroke(); } v([[-8, -1], [8, -1], [5.500, 6], [-5.500, 6]], '#b57a40'); r(-7.500, 1, 15, 1.200, '#8a5526'); r(-6.500, 3.600, 13, 1.200, '#8a5526'); }
  if (n === 'racao') { v([[-5, -5], [5, -5], [7, 7], [-7, 7]], '#e8c98a'); r(-5, -8, 10, 3, '#c9503f'); r(-3.500, -1, 7, 5, '#ffffff'); r(-2, .5, 1.800, 1.800, '#dca02a'); r(.6, .5, 1.800, 1.800, '#dca02a'); r(-.7, 2, 1.800, 1.800, '#dca02a'); }
  if (n === 'ovo') desOvo(g, x, y + 8, 1.35, Math.min(6, S.n.ovo + 1));
  if (n === 'duplo') { desOvo(g, x - 3.500, y + 4, 1, S.n.ovo); desOvo(g, x + 3.500, y + 7, 1, S.n.ovo); }
  if (n === 'cesta') { g.strokeStyle = '#8a5526'; g.lineWidth = 1.600; g.beginPath(); g.arc(x, y, 6, Math.PI, 0); g.stroke(); desOvo(g, x - 2.500, y + 2, .6, S.n.ovo); desOvo(g, x + 2.500, y + 2, .6, S.n.ovo); v([[-8, 0], [8, 0], [6, 7], [-6, 7]], '#c98a4b'); r(-7.500, 2, 15, 1.200, '#8a5526'); r(-6.700, 4.600, 13.400, 1.200, '#8a5526'); }
  if (n === 'sino') { v([[-2, -6], [2, -6], [5, 0], [6, 4], [-6, 4], [-5, 0]], '#ffc93c'); r(-7.500, 4, 15, 2.500, '#a8701a'); r(-1.200, -8.500, 2.400, 3, '#a8701a'); }
  if (n === 'peca') { v([[-6, -7], [6, -7], [7, -3], [-7, -3]], '#8c98ad'); r(-2.800, -3, 5.600, 9, '#c3ccdb'); for (const a of [-1.500, 1, 3.500]) r(-3.400, a, 6.800, 1.200, '#66738a'); v([[-2.800, 6], [2.800, 6], [0, 8.500]], '#8c98ad'); r(-3.500, -6, 7, 1.300, '#4c576c'); }
  if (n === 'pilha') { r(-2, -8, 4, 2, '#8f96a8'); r(-4.500, -6, 9, 13, '#2b3044'); r(-3.500, -1, 7, 7, '#57ba5e'); v([[1.500, -4], [-2.500, 2], [0, 2], [-1.500, 6], [2.800, 0], [.3, 0]], '#ffd84a'); }
  if (n === 'carga') { v([[-8, -4], [8, -4], [5.500, 5], [-5.500, 5]], '#3fa9e0'); r(-8.500, -5.500, 17, 2, '#2a6f9a'); circ(x - 3.500, y + 6, 1.800, TINTA); circ(x + 3.500, y + 6, 1.800, TINTA); r(-3, -8, 6, 2.500, '#1fc7b0'); }
  if (n === 'placa') { v([[-7, -2], [-2, -2], [6, -7], [6, 6], [-2, 2], [-7, 2]], '#ffb02e'); r(6, -7, 1.800, 13, '#a56a13'); r(-5, 2, 3, 5, '#7d4c22'); }
  if (n === 'cofre') { r(-7, -7, 14, 13, '#6b7389'); r(-5.500, -5.500, 11, 10, '#a9b2c6'); circ(x, y - .5, 3.200, TINTA); circ(x, y - .5, 1.600, '#ffd84a'); r(-6, 6, 3, 1.500, TINTA); r(3, 6, 3, 1.500, TINTA); }
  if (n === 'BOLSA') { r(-3.5, -8, 7, 4, '#7d4c22'); r(-6, -6, 12, 13, '#cf9354'); r(-6, -6, 12, 4.500, '#a56a33'); r(-2, -1, 4, 4, '#ffd84a'); }
  if (n === 'onibus') { placaR(g, x - 8.5, y - 6, 17, 11, 1.600, '#ffc52e'); r(-7.500, -4, 11, 4.500, '#28466d'); r(4.500, -4, 3, 7.500, '#28466d'); for (const a of [-4, -.200]) r(a, -4, .900, 4.500, '#ffc52e'); r(-8.500, 2, 12, 1.200, '#ffffff'); for (const a of [-4.500, 4.500]) { disco(g, x + a, y + 5.300, 2.400, '#1c2130'); disco(g, x + a, y + 5.300, 1.100, '#c9d1df'); } }
  if (n === 'vitrine') { r(-7.500, 4, 15, 4, '#c07d42'); r(-7.500, 4, 15, 1.300, '#f0c48a'); r(-6.500, -8, 13, 12, '#bfeef8'); r(-5, -6.500, 1.500, 9, '#ffffff'); desOvo(g, x + .6, y + 3.600, .74, S.n.ovo); r(-6.500, -8, 13, 1.300, '#ffc52e'); for (const a of [-7, 5.700]) r(a, -8, 1.300, 12, '#ffc52e'); }
  if (n === 'prat') { r(-8, -8, 1.600, 16, '#7d4c22'); r(6.400, -8, 1.600, 16, '#7d4c22'); for (const b of [-.8, 6.200]) { for (const a of [-4, 0, 4]) desOvo(g, x + a, y + b, .48, S.n.ovo); r(-8, b, 16, 1.800, '#c07d42'); } }
  if (n === 'encomenda') { placaR(g, x - 7.500, y - 5, 15, 12, 1, '#c98d50'); r(-7.500, -5, 15, 2.600, '#dfaa6c'); r(-1.500, -5, 3, 12, '#ffe06a'); r(2.700, 3, 3.400, 2.400, '#ffffff'); }
  if (n === 'dados' || n === 'maleta') { if (n === 'maleta') { g.strokeStyle = '#39435f'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y - 4, 3.6, Math.PI, 0); g.stroke(); placaR(g, x - 8, y - 4, 16, 11, 1.6, '#8c98ad'); desDado(g, x, y + 5.4, .9); } else desDado(g, x, y + 6, 1.5); }
  if (n === 'foguete' || n === 'fogo') { if (n === 'fogo') { tri(g, [[x - 5, y - 1], [x + 5, y - 1], [x, y + 9]], '#ff8a3c'); tri(g, [[x - 2.6, y - 1], [x + 2.6, y - 1], [x, y + 5]], '#ffe27a'); desFoguete(g, x, y, 2, .2); } else { g.save(); g.translate(x, y); g.rotate(.5); desFoguete(g, 0, 8, 2, .34); g.restore(); } }
  if (n === 'nave') { g.save(); g.translate(x, y); g.rotate(.42); desNave(g, 0, 9.5, .1); g.restore(); }
  if (n === 'camera' || n === 'radio') { if (n === 'camera') { placaR(g, x - 8, y - 6, 16, 11, 1.4, '#26314f'); r(-6.5, -4.5, 13, 8, '#a98bff'); circ(x, y - .5, 3, '#ffffff'); circ(x, y - .5, 1.5, TINTA); r(-3, 5, 6, 2.4, '#8c98ad'); } else { r(-5, -3, 10, 10.5, '#8a63f0'); r(-3.4, -1.4, 6.800, 3, '#8ff6ff'); r(3, -9, 1.600, 7, '#39435f'); for (const a of [-2.500, .3]) r(a, 3.400, 1.800, 1.800, '#ffffff'); } }
  if (n === 'planeta') { circ(x, y, 5.600, '#5f8dff'); circ(x - 1.6, y - 1.4, 2, '#8fd8a0'); g.strokeStyle = '#ffd84a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, 9, 3, -.35, 0, 7); g.stroke(); }
  if (n === 'data' || n === 'proc') { if (n === 'proc') { for (const a of [-4, 0, 4]) { r(a - .7, -8, 1.400, 16, '#8c98ad'); r(-8, a - .7, 16, 1.400, '#8c98ad'); } r(-6, -6, 12, 12, '#26314f'); r(-3, -3, 6, 6, NEON); } else for (const [a, c] of [[-7.500, '#35c9ff'], [-2.300, '#ffc52e'], [2.900, '#35c9ff']]) { r(a, -7, 4.600, 14, '#26314f'); for (const b of [-5, -2, 1, 4]) r(a + .9, b, 2.800, 1.300, c); } }
  if (n.startsWith('g:')) { const e = n.slice(2); g.save(); g.translate(x, y + 8.5); g.scale(.56, .56); poeG(e, 0, 0); g.restore(); }
  if (n === 'lab' || n === 'capsula') { r(-6, 5, 12, 3, '#8c98ad'); placaR(g, x - 5, y - 6, 10, 11.5, 2, '#17324f'); r(-5, 0, 10, 5, '#3fe08f'); r(-6, -8, 12, 3, '#ffffff'); if (n === 'lab') desOvo(g, x, y + 4.5, .62, S.n.ovo); else { r(-1, -4, 2, 7, '#ffffff'); r(-3.5, -1.500, 7, 2, '#ffffff'); } r(-3.800, -4.500, 1.200, 8, 'rgba(255,255,255,.6)'); }
  if (n === 'escola' || n === 'aula') { v([[-9, -3], [0, -7.500], [9, -3], [0, 1.500]], '#2b3654'); v([[-5, 0], [0, 2.500], [5, 0], [5, 4], [0, 6.500], [-5, 4]], '#3d4b70'); r(6.500, -3, 1.200, 7, '#ffb52e'); circ(x + 7.100, y + 5, 1.800, '#ffd84a'); }
  if (n === 'sim' || n === 'traje') { circ(x, y - .5, 7.500, '#ffffff'); placaR(g, x - 5.500, y - 4.500, 11, 8, 3.400, n === 'sim' ? '#a98bff' : '#ffb52e'); r(-4, -3, 3.500, 1.600, 'rgba(255,255,255,.75)'); r(-5, 6, 10, 2, '#8c98ad'); }
  if (n === 'album') { for (const [a, b, c] of [[-8, -3, '#5b677f'], [-2.700, -7, '#ffd84a'], [2.600, 0, '#8c98ad']]) { r(a, b, 5.300, 8 - b, c); circ(x + a + 2.650, y + b - .6, 2.400, '#ffffff'); r(a + 1.900, b - 3.800, 1.600, 1.400, '#e2382f'); } }
  if (n === 'lua') { circ(x, y, 7.500, '#c9ced9'); circ(x - 2.600, y - 2, 1.900, '#9aa1b3'); circ(x + 2.500, y + 2.200, 2.400, '#9aa1b3'); circ(x + 2.800, y - 3.600, 1.200, '#9aa1b3'); circ(x - 2.500, y + 3.600, 1.200, '#9aa1b3'); }
  if (n === 'genes') { for (let i = 0; i < 7; i++) { const s = Math.sin(i * .95) * 5; r(-Math.abs(s), i * 2.300 - 7.600, Math.abs(s) * 2, .800, '#8c98ad'); circ(x + s, y + i * 2.300 - 7, 1.600, '#3fe08f'); circ(x - s, y + i * 2.300 - 7, 1.600, '#ffb52e'); } }
  if (n === 'peso') { r(-6, -1.200, 12, 2.400, '#5b677f'); for (const a of [-8, 5]) { r(a, -5, 3, 10, '#39435f'); r(a + (a < 0 ? 2.600 : -1.600), -3.500, 2, 7, '#ff8a3c'); } }
  if (n === 'ideia') { circ(x, y - 2, 5.600, '#ffe27a'); r(-2.500, 3, 5, 2, '#ffd84a'); r(-2.500, 5, 5, 2.500, '#5b677f'); r(-1, -4, 1.600, 6, '#ffffff'); }
  if (n === 'casa') { r(-6, -1, 12, 8, '#fbe7b0'); r(-2, 2, 4, 5, '#2a2c3a'); v([[0, -9], [9, 0], [-9, 0]], '#c9503f'); }
}
const virg = (n, c) => n.toFixed(c).replace('.', ',').replace(/,0$/, '');
const dinheiro = n => n >= 1e9 ? virg(n / 1e9, 2) + 'B' : n >= 1e6 ? virg(n / 1e6, n < 1e7 ? 2 : 1) + 'M' : n >= 1e4 ? virg(n / 1e3, 1) + 'K' : n >= 1e3 ? (n / 1e3 | 0) + '.' + String(Math.floor(n % 1e3)).padStart(3, '0') : String(Math.floor(n));

/* para onde ir agora: guia só nas primeiras vezes de cada fase */
const meioDe = z => ({ x: z.x + z.w / 2, y: z.y + z.h / 2 });
function guia() {
  const perto = () => { let c = null, d = 1e9; for (const q of S.chips) { const e = dist(q, eu); if (e < d) { d = e; c = q; } } return c && { x: c.x, y: c.y, z: 16, s: 'Pegue' }; };
  if (S.passo === 0) return perto();
  if (S.passo === 1) return { ...meioDe(zonaVenda), z: 10, s: 'Entregue aqui' };
  if (S.passo === 2) return S.noCaixa > 0 ? { ...meioDe(caixa), z: 14, s: 'Pegue o dinheiro' } : (S.balcao ? null : { ...meioDe(zonaVenda), z: 10, s: 'Entregue aqui' });
  if (S.usina && !S.usadas) { if (S.bat) { const t = tomadas().filter(k => S.turbo[k] <= 0).sort((a, b) => dist(meioDe(TOMADAS[a]), eu) - dist(meioDe(TOMADAS[b]), eu))[0]; return t && { ...meioDe(TOMADAS[t]), z: 14, s: 'Ligue a bateria' }; } return { ...meioDe(USINA.bat), z: 16, s: 'Pegue uma bateria' }; }
  if (S.ferro && !S.cavou) { const m = MONTES[1]; return { x: m[0], y: m[1], z: 34, s: 'Reviste os montes' }; } if (S.oficina && !Object.keys(S.ferr).length && S.pecas >= PRECO_FERR[0]) return { ...meioDe(BANCADA), z: 14, s: 'Monte uma ferramenta' };
  if (S.heli && !S.heli.n && !S.heli.voo) { const E = S.heli.enc; if (!E) return { ...meioDe(HELI.balcao), z: 14, s: 'Pegue uma encomenda' }; if (E.ovo > 0 && S.leva > 2 || E.pint > 0 && S.pint > 2) return { ...meioDe(HELI.carga), z: 14, s: 'Entregue aqui' }; }
  else if (S.cidade && !S.cidade.n && !S.heli) { const p = S.cidade.quer; if ((p === 'ovo' ? S.leva : S.pint) > 2 && S.cidade[p] < precisaB()) return { ...meioDe(CID.zona[p]), z: 14, s: 'Encha a vitrine' }; }
  if (S.data && !S.data.testes && !NAVE.est) { const D = S.data; return D.leva && (D.leva >= val('maleta') || D.leva + D.tan >= custoT() || !D.est) || D.tan >= custoT() ? { ...meioDe(DAT.fog), z: 40, s: 'Abasteça o foguete' } : D.est || D.leva ? { ...meioDe(DAT.pega), z: 16, s: 'Pegue os dados' } : null; }
  if (S.data && S.data.ops && !S.data.ordens && S.data.leva) return { ...meioDe(DAT.ops), z: 40, s: 'Entregue ao vigia' };
  if (S.lab) { const z = guiaLab(); if (z) return z; }
  if (S.fase > 1 && !S.viagens) {
    if (S.pint && (S.pint >= capP() || (naDoca() || { n: 0 }).n + S.pint >= val('bau') || !S.incub[0].pr)) return { ...meioDe(LUG.doca), z: 12, s: 'Leve ao caminhão' };
    if (S.incub[0].pr) return { ...meioDe(LUG.sai(0)), z: 16, s: 'Pegue os pintinhos' };
    if (S.incub[0].ov < R.ovosPorPinto) return S.leva > 2 ? { ...meioDe(LUG.entra(0)), z: 12, s: 'Entregue ovos aqui' } : perto();
  }
  return null;
}
const alvoCam = { x: 0, y: 0 }, GUIA = { t: 0, s: '', r: [] };
let F2 = false;
function chaoMundo() {
  g.save(); g.translate(-cam.x, -cam.y); const f = (P, c) => { g.fillStyle = c; g.fill(P); };
  f(CH.faixa, '#abda63'); f(CH.tufo, '#7fb843'); f(CH.flor[0], '#ffffff'); f(CH.flor[1], '#ffd84a');
  for (const L of CH.lotes) { f(L.borda, F2 ? '#8fa3bf' : '#93c851'); f(L.chao, L.cor[F2 ? 1 : 0]); }
  if (F2) {
    f(CH.borda, '#8fa3bf'); f(CH.trilha, '#c3cddd'); f(CH.calc, '#dfe6f0'); f(CH.acCalc, '#dfe6f0'); f(CH.terra, '#d4dce8'); for (const m of CH.placas) f(m, '#d9e0eb');
    /* rua e acesso com o mesmo asfalto, guia e faixas: um emenda no outro */
    f(CH.rua, '#2f3750'); f(CH.guia, '#7d90ad'); f(CH.acRua, '#2f3750'); f(CH.acGuia, '#7d90ad'); f(CH.risco, '#c9d6e6'); f(CH.acRisco, '#c9d6e6'); f(CH.doca, '#dfe6f0'); f(CH.listra, '#e0b878');
  } else { f(CH.borda, '#93c851'); f(CH.trilha, '#dcb36c'); f(CH.terra, '#dcb36c'); for (const m of CH.mancha) f(m, '#e2bc78'); f(CH.pedra, '#b98a48'); f(CH.calc, '#cfd3dc'); f(CH.rua, '#565a68'); f(CH.guia, '#464957'); f(CH.risco, '#f4e7ab'); }
  
  for (const L of CH.lotes) { f(L.pas, F2 ? '#d4dce8' : '#dcb36c'); f(L.via, L.tom); g.globalAlpha = .75; f(L.setas, '#ffffff'); g.globalAlpha = 1; } if (S.cidade) { f(CH.pouso, '#cdbfd0'); g.fillStyle = '#ffc52e'; g.fill(CH.pousoB, 'evenodd'); }
  if (S.pess.length) { f(CH.espera[0], F2 ? '#8fa3bf' : '#a88a5a'); f(CH.espera[1], F2 ? '#d4dce8' : '#dcc596'); f(CH.espera[2], F2 ? '#d4dce8' : '#dcc596'); }
  /* calha dos ovos: desce do poleiro até a bandeja */
  if (S.poleiro) { const L = (e, c) => { g.strokeStyle = c; g.lineWidth = e; for (const v of [[[2.8, CALHA.y], [13.4, CALHA.y]], [[CALHA.x, CALHA.y], [CALHA.x, CALHA.fim]]]) { g.beginPath(); v.forEach((q, n) => g[n ? 'lineTo' : 'moveTo'](...iso(...q))); g.stroke(); } }; g.lineCap = 'round'; L(12, F2 ? '#8c9bb5' : '#8a5526'); L(9, F2 ? '#dfe6f1' : '#e0a765'); L(5, F2 ? '#b9c6d8' : '#c98d50'); g.lineCap = 'butt'; }
  g.fillStyle = F2 ? 'rgba(30,40,80,.16)' : 'rgba(38,24,50,.2)'; g.fill(CH.somF); for (const s of predios()) g.fill(s.som);
  /* esteira no chão */
  if (S.torre !== null) S.incub.forEach((_, i) => { const v = trilho(i).v, L = (e, c, d) => { g.strokeStyle = c; g.lineWidth = e; g.setLineDash(d || []); g.lineDashOffset = -S.t * 40; g.beginPath(); v.forEach((q, n) => g[n ? 'lineTo' : 'moveTo'](...iso(...q))); g.stroke(); g.setLineDash([]); }; g.lineJoin = 'round'; L(17, '#8c9bb5'); L(14, '#2b3654'); L(11, '#3b4970', [3, 7]); });
  g.restore();
}
/* desenho no chão de cada área, para saber o que se entrega ali */
function marca(z, n, a = .55) { const q = iso(z.x + z.w / 2, z.y + z.h / 2); g.globalAlpha = a; g.save(); g.translate(cx(q[0]), cy(q[1])); g.scale(.95, .8); icone(n, 0, 0); g.restore(); g.globalAlpha = 1; }
function desenha() {
  if (naLua() && LUAC.t < 0) { g.setTransform(k, 0, 0, k, 0, 0); desLunar(); if (VIA.t >= 0) desVia(); return; }
  F2 = S.fase > 1; const p = S.foco ? iso(S.foco.x, S.foco.y) : iso(eu.x, eu.y), lado = (v, a, b) => a > b ? (a + b) / 2 : lim(v, a, b); const cv = S.foco ? .09 : .14; alvoCam.x += (p[0] - W / 2 - alvoCam.x) * cv; alvoCam.y += (p[1] - H * (.5 - (1 - zoom) * .1) + 4 - alvoCam.y) * cv;
  if (CENA) cameraCena(); else { alvoCam.x = lado(alvoCam.x, -640, (S.lab ? 1700 : PATIO.tem() ? 1340 : F2 ? 1060 : 640) - W); alvoCam.y = lado(alvoCam.y, -380 - H * (1 - zoom) * .5, (S.lab ? 760 : F2 ? 640 : 520) - H * .62); cam.x = enc(alvoCam.x); cam.y = enc(alvoCam.y); }
  g.setTransform(k, 0, 0, k, 0, 0); if (LUAC.t >= 0) { desLua(); return; } g.imageSmoothingEnabled = false; g.imageSmoothingQuality = 'low'; g.fillStyle = '#b2e06c'; g.fillRect(0, 0, W, H); chaoMundo();
  /* áreas do chão */
  const pisca = calmo.matches ? 1 : (S.t * 2 | 0) % 2, claro = F2 ? '#35e6f2' : '#ffffff';
  /* cada área só acende quando há o que fazer nela; apagada, fica o ícone de leve */
  const zona = (z, on, cor, ic, forte) => { if (on) { chaoZona(z, forte && pisca ? '#fff0a0' : cor, '#ffffff'); if (ic) marca(z, ic); } else { g.globalAlpha = 1; chaoZona(z, F2 ? '#c3cddd' : '#cfa35c', 'rgba(0,0,0,0)'); if (ic) marca(z, ic, .28); } };
  zona(zonaVenda, S.leva > 0, claro, 'chip', S.passo === 1); if (!S.n.cofre) zona(caixa, S.noCaixa > 0 || S.passo < 4, S.noCaixa && pisca ? '#c9ffb0' : '#7edb7a', 'nota');
  if (F2) { const vaz = S.pint < capP() && !S.bat; S.incub.forEach((I, i) => { zona(LUG.entra(i), S.leva > 0, claro, 'chip'); zona(LUG.sai(i), I.pr > 0 && vaz, '#ffb52e', ''); }); zona(LUG.doca, S.pint > 0, '#ffb52e', 'pint'); if (!S.n.cofre) zona(LUG.caixa, S.noCaixa2 > 0, S.noCaixa2 && pisca ? '#c9ffb0' : '#7edb7a', 'nota'); }
  if (S.poleiro) zona(CESTO, S.leva < cap() && !S.bat, F2 ? '#b9c6d8' : '#a5602c', ''); if (S.oficina) zona(BANCADA, postos().some(podeF), '#ffb52e', 'oficina');
  if (S.cidade) for (const p of ['ovo', 'pint']) zona(CID.zona[p], (p === 'ovo' ? S.leva : S.pint) > 0 && S.cidade[p] < val('prat'), claro, IC_P[p], S.cidade.quer === p); if (S.heli) { const E = S.heli.enc; zona(HELI.carga, E ? E.ovo > 0 && S.leva > 0 || E.pint > 0 && S.pint > 0 : S.heli.voo <= 0, E ? '#d7ff6a' : '#ffd84a', 'encomenda', true); } if (S.data) { const D = S.data; zona(DAT.pega, D.est > 0 && D.leva < val('maleta'), '#7dffc0', 'dados'); zona(DAT.fog, !NAVE.est && !parou('fog') && (D.leva > 0 || D.tan >= custoT()), '#ffb52e', 'foguete', D.tan >= custoT()); if (D.ops) zona(DAT.ops, D.leva > 0 && !ordemAtiva() && !parou('ops'), '#a98bff', 'camera'); }
  if (S.lab) { const L = S.lab, cheio = L.tan >= custoC(); zona(LAB.fus, !FUS.est && !parou('fus'), '#7dffc0', cheio ? 'lab' : 'dados', cheio || S.data.leva > 0); zona(LAB.alb, true, '#ffe27a', 'album'); if (L.esc) zona(LAB.pista, !TRE.id && !!alunaE(), '#ffb52e', 'escola', !TRE.id && !!alunaE()); if (L.sim) zona(LAB.sim, !!SIMU.id && !parou('sim'), '#a98bff', 'sim', !!SIMU.id); }
  if (S.lab && !NAVL.est) { const f = rumo().fase; if (podeLua()) zonaIda(obraR()); else if (f && f !== 'obra') zona(obraR(), true, '#ffd84a', 'nave', f === 'embarque'); }
  if (S.usina) { zona(USINA.bat, S.bat < USINA.leva && S.usina.some(c => c >= 1), '#d7ff6a', ''); for (const t of tomadas()) zona(TOMADAS[t], S.bat > 0 || S.turbo[t] > 0, '#d7ff6a', 'raio', S.bat > 0 && !S.turbo[t]); }
  const vis = placas.filter(q => q.ve() && q.pago < q.preco); for (const q of vis) chaoZona(q, '#2a2140', '#ffffff', q.pago / q.preco);
  /* pontos até o alvo */
  const al = guia();
  if (al && dist(al, eu) > 1.6) {
    /* segue o caminho a pé, passando pelas entradas, e não uma linha reta por cima dos prédios */
    if (S.t > GUIA.t || GUIA.s !== al.s) { GUIA.t = S.t + .35; GUIA.s = al.s; GUIA.r = caminho(eu, al); } let a = eu, f = calmo.matches ? 0 : S.t * 1.6 % .8;
    for (const b of GUIA.r.concat(dist(al, GUIA.r[GUIA.r.length - 1] || eu) < 2.4 ? [al] : [])) { const d = dist(a, b); for (; f < d; f += .8) { const q = iso(a.x + (b.x - a.x) * f / d, a.y + (b.y - a.y) * f / d); elipse(cx(q[0]), cy(q[1]), 4.4, TINTA, .8); elipse(cx(q[0]), cy(q[1]), 3, '#ffffff'); } f -= d; a = b; }
  }
  /* destino do toque */
  if (eu.rota && eu.rota.length) { const a = eu.rota[eu.rota.length - 1], q = iso(a.x, a.y), r = calmo.matches ? 11 : 10 + Math.sin(S.t * 8) * 1.5; elipse(cx(q[0]), cy(q[1]), r, '#ffffff', .35); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx(q[0]), cy(q[1]), r, r / 2, 0, 0, 7); g.stroke(); }
  /* tudo que tem altura, do fundo para a frente */
  const L = [], bota = (key, f) => L.push({ k: key, f }), tela2 = (q, m = 50) => q[0] - cam.x > -m && q[0] - cam.x < W + m && q[1] - cam.y > -m && q[1] - cam.y < H + 80;
  const naTela = (q, s) => q[0] - s.ox < cam.x + W && q[0] - s.ox + s.w > cam.x && q[1] - s.oy < cam.y + H && q[1] - s.oy + s.h > cam.y;
  for (const f of A.fixos) { const q = iso(f.x, f.y); if (naTela(q, f.s)) bota(f.k === undefined ? f.x + f.y : f.k, () => { const n = S.nasce && S.nasce.id === f.id ? Math.min(1, S.nasce.t / .7) : 1, e = 1 - Math.pow(1 - n, 3); g.globalAlpha = Math.min(1, .2 + n); poe(seLote(f), q[0] - cam.x, q[1] - cam.y + (1 - e) * 34); g.globalAlpha = 1; }); }
  for (const p of A.previas) { const q = iso(p.L.x, p.L.y); if (naTela(q, p.s)) bota(p.k, () => poe(p.s, q[0] - cam.x, q[1] - cam.y)); }
  if (S.ferro) { MONTES.forEach(([x, y], i) => { const q = iso(x, y), c = S.montes[i], s = A.monte[i][c >= 1 ? 1 : 0]; if (naTela(q, s)) bota(x + y, () => { const t = eu.monte === i ? Math.sin(S.t * 40) * .8 : 0; poe(s, q[0] - cam.x + t, q[1] - cam.y); if (c < 1) { g.strokeStyle = 'rgba(35,32,46,.35)'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx(q[0]), cy(q[1]) - 20, 6, 0, 7); g.stroke(); g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(cx(q[0]), cy(q[1]) - 20, 6, -1.57, -1.57 + c * 6.28); g.stroke(); } }); });
    { const q = iso(23.4, -8.4), a = calmo.matches || parou('ferro') ? .6 : S.t * .35, t0 = iso(24.2, -7.6, 49), t1 = iso(24.2 + Math.cos(a) * 3.4, -7.6 + Math.sin(a) * 3.4, 53); if (naTela(q, A.guind)) bota(-14.2, () => { poe(seParou('ferro', A.guind), q[0] - cam.x, q[1] - cam.y); const X = cx(t1[0]), Y = cy(t1[1]); tubo(g, cx(t0[0]), cy(t0[1]), X, Y, 4, '#ffb52e'); tubo(g, X, Y, X, Y + 18, 1.2, '#39435f'); disco(g, X, Y + 20, 7, '#c9503f', 3.4); disco(g, X, Y + 18.6, 7, '#e8705f', 3.2); }); } }
  for (const c of S.chips) { const q = iso(c.x, c.y), z = (c.z || 0) + (c.t < .3 ? Math.sin(c.t / .3 * Math.PI) * 9 : 0); if (tela2(q)) bota(c.x + c.y - .2 + (c.z || 0) * .001, () => { if (!c.z) elipse(cx(q[0]) + 1, cy(q[1]), 8, '#261832', .22); poe(A.chip, q[0] - cam.x, q[1] - cam.y - z); }); }
  /* grupo de ovos numa bandejinha: na calha e na esteira */
  const grupo = (X, Y, n) => { poe(A.band, X, Y - 1); for (let j = 0; j < Math.min(3, n); j++) poe(A.chip, X + [-6, 6, 0][j], Y + [0, 0, 3][j]); if (n > 5) poe(A.chip, X, Y - 9); };
  for (const c of S.calha) { const [x, y] = posCalha(c), q = iso(x, y, 2); if (tela2(q)) bota(x + y - .1, () => grupo(q[0] - cam.x, q[1] - cam.y, c.n)); }
  for (const a of S.hen) if (a.em) { const v = vaga(a.vaga), q = iso(v.x, v.y, v.z + Math.sin((a.pula || 0) / .4 * Math.PI) * 9), b = a.para > 0 && a.bot; if (tela2(q)) bota(v.k, () => poe(A.gal[a.v][a.vaga % 3 ? 1 : 0][b ? 2 : 0], q[0] - cam.x, q[1] - cam.y)); } else { const q = iso(a.x, a.y), b = a.para > 0 && a.bot, i = a.para > 0 ? 0 : (a.t * 8 | 0) % 2; bota(a.x + a.y, () => { sombra(a.x, a.y, 9); poe(A.gal[a.v][a.esp ? 1 : 0][b ? 2 : i], q[0] - cam.x, q[1] - cam.y - Math.sin((a.pula || 0) / .4 * Math.PI) * 8); }); }
  for (const a of S.corre) { const q = iso(a.x, a.y); bota(a.x + a.y, () => { sombra(a.x, a.y, 9); poe(A.gal[1][1][(a.t * 12 | 0) % 2], q[0] - cam.x, q[1] - cam.y); }); }
  for (const b of S.bots) if (b.p) { const P = b.p; b.passo = (b.t * 8 | 0) % 4; b.an = b.passo; const f = () => (b.leva ? gente(b, roupa(P.cor, 4), b.leva) : comFerr(b, roupa(P.cor, 4), 'coleta', nivF('coleta'), b.pega > 0 ? 1 : 0))(); bota(b.x + b.y, f); } else { const q = iso(b.x, b.y); bota(b.x + b.y, () => { sombra(b.x, b.y, 11); poe(A.robo[b.cor % 3][b.esp ? 1 : 0][(b.t * 8 | 0) % 2], q[0] - cam.x, q[1] - cam.y); pilha(q[0] - cam.x, q[1] - cam.y - altBandeja(), b.leva); }); }
  const gente = (o, B, n, m0 = 0, m = Math.min(6, m0)) => { const q = iso(o.x, o.y), i = o.passo || 0, X = cx(q[0]), Y = cy(q[1]); return () => {
    sombra(o.x, o.y, 11); const X2 = X + (o.esp ? 11 : -11), Y2 = Y - altMao() + 2 - (o.face === 'f' ? 0 : 4), pil = () => { pilha(X2, Y2, n); if (m) { const a = Math.ceil(olho(n) / 3) * vao(olho(n)), v = Math.min(9, 60 / Math.ceil(m / 2)); for (let j = 0; j < m; j++) { if (j % 2 === 0) poe(A.band, X2, Y2 - a - (j >> 1) * v); poe(A.pinto, X2 + (j % 2 ? 5 : -5), Y2 - a - (j >> 1) * v); } } };
    if (o.face === 'c') pil(); poe(B[o.face + (n + m > 0 ? 1 : 0) + i + (o.esp ? 'm' : '')], X, Y); if (o.face === 'f') pil(); }; };
  eu.passo = eu.anda ? (eu.anda | 0) % 4 : 0; const meu = eu.arruma && !S.leva && !S.pint ? comFerr(eu, A.eu, 'fabrica', 1, vai01(S.t, .4)) : eu.cava > 0 && !S.leva && !S.pint ? comFerr(eu, A.eu, 'pa', 0, vai01(eu.cava, .3)) : gente(eu, A.eu, correndo() ? 0 : Math.max(0, S.leva - S.indo), correndo() ? 0 : S.pint); bota(eu.x + eu.y, meu); if (eu.pau > 0) bota(Math.max(eu.x + eu.y, S.vil ? S.vil.x + S.vil.y : -99) + .1, desTaco);
  if (S.pess.length) for (const [sp, x, y, kk] of [[A.banco, -6.7, 14, -.9 + 7.3], [A.vagas, -1.6, 14.4, 12.8]]) { const q = iso(x, y); if (naTela(q, sp)) bota(kk, () => poe(sp, q[0] - cam.x, q[1] - cam.y)); }
  for (const p of S.pess) if (!S.bots.some(b => b.p === p)) { const o = { x: p.x, y: p.y, face: p.face, esp: p.esp, passo: (p.passo | 0) % 4 }; bota(p.x + p.y, desPessoa(p) || gente(o, roupa(p.cor, 4), 0, p.leva || 0)); }
  if (S.usina) for (let i = 0; i < USINA.quantas; i++) { const [x, y] = USINA.base(i), q = iso(x, y); bota(x + y, () => { disco(g, cx(q[0]), cy(q[1]), 11, F2 ? '#39435f' : '#7d879c', 5.5); disco(g, cx(q[0]), cy(q[1]) - 2, 9.5, '#c9d1df', 4.6); if (S.usina[i] > .02) desBateria(g, cx(q[0]), cy(q[1]) - 2 - (S.usina[i] >= 1 ? Math.abs(Math.sin(S.t * 3 + i)) * 3 : 0), 1.35, S.usina[i]); }); }
  for (const p of S.saem) bota(p.x + p.y, gente({ x: p.x, y: p.y, face: p.face, esp: p.esp, passo: (p.passo | 0) % 4 }, roupa(p.cor, 4), 0));
  for (const c of S.cli) { c.passo = c.t ? (c.t | 0) % 4 : 0; bota(c.x + c.y, gente(c, roupa(c.p.outro === undefined ? c.p.cor : c.p.outro, c.est), c.tem)); }
  if (S.cidade) desCidade(bota, gente); if (S.heli) desHeli(bota); if (S.data) desData(bota, gente); if (S.lab) { desLab(bota, gente); desFogueteLua(bota); desTripulacao(bota); } desHacker(bota, gente);
  const COR_CAM = F2 ? ['#ff9d2e', '#8a63f0'] : ['#e2473c', '#ffb02e'];
  for (const c of caminhoes) { const q = iso(c.x, PISTA.fora); if (tela2(q, 170)) bota(c.x + PISTA.fora, () => caminhaoIso(c.x, PISTA.fora, 0, { cor: COR_CAM[c.cor], f2: F2 }, c.x, Math.sin(S.t * 9 + c.cor) * .35)); }
  for (const c of S.frota) if (c.est !== 'fora') { const p = pose(c.s), q = iso(p.x, p.y); if (tela2(q, 170)) bota(p.x + p.y, () => caminhaoIso(p.x, p.y, p.a, { cor: '#19b9d6', f2: 1, vidro: 1 }, c.s, c.v > .3 ? Math.sin(S.t * 11) * .4 : -Math.sin(c.pulo * Math.PI) * 1.8, -c.pitch, Math.min(8, Math.ceil(c.n / val('bau') * 8)))); }
  for (const e of S.esteira) { const a = noTrilho(e.i, e.p), q = iso(...a, 1); bota(a[0] + a[1] - .1, () => grupo(q[0] - cam.x, q[1] - cam.y, e.n)); }
  S.incub.forEach((I, i) => { const f = prontoEm(i), z = LUG.sai(i); bota(z.x + z.y + .5, () => { for (const j of [0, 2, 4, 6, 8, 10, 12, 14, 16].filter(j => j < I.pr).sort((a, b) => f(a)[2] - f(b)[2])) { const a = f(j), q = iso(...a); poe(A.pinto, q[0] - cam.x, q[1] - cam.y); } }); });
  L.sort((a, b) => a.k - b.k);
  for (const s of predios()) {
    const q = iso(s.x, s.y), meio = s.x + s.y + (s.fp[0] + s.fp[1]) / 2; if (!tela2(q, 190)) continue; let i = 0; while (i < L.length && L[i].k < meio) i++;
    /* prédio na frente do jogador fica transparente */
    const e = iso(eu.x, eu.y), some = eu.x < s.x + s.fp[0] && eu.y < s.y + s.fp[1] && eu.x + eu.y < meio && e[0] > q[0] - s.ox - 6 && e[0] < q[0] - s.ox + s.w + 6 && e[1] > q[1] - (s.alt || 40), I_ = F2 ? A.incub.indexOf(s) : -1, tr = I_ >= 0 && S.incub[I_] && S.incub[I_].bate > 0 ? Math.sin(S.t * 60) * .9 : 0; if (tr) S.incub[I_].bate -= 1 / 60;
    L.splice(i, 0, { k: meio, f: () => {
      g.globalAlpha = some ? .4 : 1; poe(I_ >= 0 ? seParou('inc' + I_, s) : s === A.torre ? seParou('torre', s) : s, q[0] - cam.x + tr, q[1] - cam.y); g.globalAlpha = 1; if (s === A.balcao) for (let j = 0; j < Math.min(16, S.balcao); j++) { const r = iso(...lugar(j)); poe(A.chip, r[0] - cam.x, r[1] - cam.y); }
      const u = F2 ? A.incub.indexOf(s) : -1; if (u >= 0 && S.incub[u]) { const I = S.incub[u], c = iso(s.x + 1.5, s.y + 1.2, 16), n = Math.min(9, Math.ceil(I.ov / 4)); for (let j = 0; j < n; j++) { const a = j * 2.4, e = Math.sqrt(j / 9) * 21; poe(A.chip, c[0] + Math.cos(a) * e - cam.x, c[1] + 3 + Math.sin(a) * e * .45 - cam.y); } poe(seParou('inc' + u, A.cupula), c[0] - cam.x, c[1] - 1 - cam.y); const b = iso(s.x + .32, s.y + 2.42, 7); g.save(); g.translate(cx(b[0]), cy(b[1])); g.transform(1, .5, 0, 1, 0, 0); g.fillStyle = '#5fe07a'; g.fillRect(0, -3, 12.4 * Math.min(1, I.t), 3); g.restore(); }
    } });
  }
  for (const l of L) l.f();
  /* dinheiro nos caixas */
  const notas = (c, v, m) => { const nn = Math.min(16, Math.ceil(Math.sqrt(v / m) * 3)); for (let i = 0; i < nn; i++) { const q = iso(c.x + c.w / 2 - .3 + (i % 2) * .6, c.y + c.h / 2 - .3 + ((i >> 1) % 2) * .6, (i >> 2) * 2.4); poe(A.nota, q[0] - cam.x, q[1] - cam.y); } return nn; };
  let na = notas(caixa, S.noCaixa, 10) && dist(eu, meioDe(caixa)) < 2 && eu.x + eu.y > caixa.x + caixa.y + 1.2; if (F2) na = (notas(LUG.caixa, S.noCaixa2, 300) && dist(eu, meioDe(LUG.caixa)) < 2.2 && eu.x + eu.y > LUG.caixa.x + LUG.caixa.y + 1.4) || na; if (na) meu();
  for (const v of S.voa) { const t = v.t / v.dur, a = v.a(), b = v.b(); poe(v.im, a[0] + (b[0] - a[0]) * t - cam.x, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * v.alt - cam.y); }
  /* coisas no ar */
  S.drones.forEach((d, k) => { const q = iso(d.x, d.y), Y = cy(q[1]) - 58 - d.alt + Math.sin(d.t * 4 + k) * 2; sombra(d.x, d.y, 9); for (let j = 0; j < Math.min(3, d.n); j++) poe(A.pinto, cx(q[0]) + [-6, 6, 0, -9, 9, 0][j], Y + 16 + (j > 2 ? 7 : 0)); poe(A.drone[k % 2], cx(q[0]), Y); if (d.novo > 0) rot(cx(q[0]), Y - 15, () => { const s = k ? 'Drone 2' : 'Drone', w = larg(s) + 14, b = balao(0, 0, w, 20, '#ffd84a'); escreve(g, s, b[0] + 7, b[1] + 4, TINTA); }); });
  desenhaVoador();
  /* baterias na mão, turbo ligado e quem pede emprego */
  if (S.bat) { const q = iso(eu.x, eu.y); for (let i = 0; i < S.bat; i++) desBateria(g, cx(q[0]) + (i - (S.bat - 1) / 2) * 13, cy(q[1]) - 68 - Math.sin(S.t * 4 + i) * 1.5, 1.2); }
  if (S.data && S.data.leva && !correndo()) desDadosMao();
  for (const t of tomadas()) if (S.turbo[t] > 0 && dist(eu, meioDe(TOMADAS[t])) < 4) { const z = meioDe(TOMADAS[t]), q = iso(z.x, z.y, 20), s = Math.ceil(S.turbo[t]) + ' s'; rot(cx(q[0]), cy(q[1]), () => { const w = larg(s) + 27, b = balao(0, 0, w, 20, '#d7ff6a'); raioI(b[0] + 10, b[1] + 10, 1); escreve(g, s, b[0] + 19, b[1] + 4, TINTA); }); }
  /* revistando: quanto falta */
  if (eu.cava > 0) { const [x, y] = MONTES[eu.monte], q = iso(x, y, 34); g.lineWidth = 4; g.strokeStyle = TINTA; g.beginPath(); g.arc(cx(q[0]), cy(q[1]), 8, 0, 7); g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#ffd84a'; g.beginPath(); g.arc(cx(q[0]), cy(q[1]), 8, -1.57, -1.57 + eu.cava / CAVA.tempo * 6.28); g.stroke(); }
  for (const p of A.previas) rotuloLote(p.L);
  const pede = S.pess.find(p => !p.posto && !p.via.length); for (const p of S.pess) if (p === pede) { const o = S.bots.find(b => b.p === p) || p, q = iso(o.x, o.y), s = S.contratos ? 'Quer emprego' : 'Quer emprego. Toque!'; rot(cx(q[0]), cy(q[1]) - 56 - (calmo.matches ? 0 : Math.abs(Math.sin(S.t * 4)) * 4), () => { const w = larg(s) + 14, b = balao(0, 0, w, 20, '#8ff6ff'); escreve(g, s, b[0] + 7, b[1] + 4, TINTA); }, MIUDO); }
  /* rótulos das compras */
  /* de longe, só o ícone, que pulsa quando já dá para pagar. perto, nome e preço */
  for (const q of vis) { const c = iso(q.x + q.w / 2, q.y + q.h / 2), X = cx(c[0]), Y = cy(c[1]), d = dist(eu, meioDe(q)), pode_ = S.din >= q.preco - q.pago; if (d > (F2 ? 5 : 7)) { const e = 1.35 + (pode_ && !calmo.matches ? Math.sin(S.t * 6) * .14 : 0); rot(X, Y, () => icone(q.ic, 0, 0), e); continue; } rot(X, Y, () => { icone(q.ic, 0, -8); escreve(g, '$' + dinheiro(q.preco - q.pago), 0, 3, '#ffffff', 1.1, .5, TINTA); }); if (d > 1.2) rot(X, Y - 15 * LT, () => { const w = larg(q.nome) + 14, b = balao(0, 0, w, 20); escreve(g, q.nome, b[0] + 7, b[1] + 4, TINTA); }); }
  /* pedido de quem está na frente da fila */
  const c1 = S.cli.find(c => !c.vai); if (c1 && c1.ok) { const q = iso(c1.x, c1.y), s = String(c1.quer - c1.tem); rot(cx(q[0]), cy(q[1]) - 59, () => { const b = balao(0, 0, 27 + larg(s), 20); icone('chip', b[0] + 11, b[1] + 10); escreve(g, s, b[0] + 20, b[1] + 4, TINTA); }, MIUDO); }
  if (F2) {
    const c = naDoca(), [bx, by] = doBau(), q = iso(bx, by, 62), s = c ? c.n + '/' + val('bau') : ''; if (c) rot(cx(q[0]), cy(q[1]), () => { const b = balao(0, 0, 29 + larg(s), 21); icone('pint', b[0] + 12, b[1] + 11); escreve(g, s, b[0] + 23, b[1] + 4.5, TINTA); }, MIUDO);
    S.incub.forEach((I, i) => { if (I.pr < R.maxPronto || dist(eu, meioDe(LUG.sai(i))) > 6) return; const z = LUG.sai(i), q = iso(z.x + z.w / 2, z.y + z.h / 2, 34); rot(cx(q[0]), cy(q[1]), () => { const w = larg('Lotado') + 14, b = balao(0, 0, w, 20, '#ffb0a6'); escreve(g, 'Lotado', b[0] + 7, b[1] + 4, TINTA); }); });
  }
  if (S.cidade) rotulosCidade(); if (S.heli) rotulosHeli(); if (S.data) rotulosData(); if (S.lab) { rotulosLab(); rotuloRumo(); } rotulosHacker();
  if (S.leva >= cap() || (F2 && S.pint >= capP() && S.incub.some((_, i) => dentro(eu, LUG.sai(i), .3)))) { const q = iso(eu.x, eu.y); escreve(g, 'Cheio', cx(q[0]), cy(q[1]) - 78 - Math.max(0, Math.ceil(olho(S.leva) / 3) * vao(olho(S.leva)) + Math.ceil(S.pint / 2) * 5 - 40), '#ffd84a', .8 * LT, .5, TINTA); }
  if (al && dist(al, eu) > 2) { const q = iso(al.x, al.y, al.z), Y = cy(q[1]) - (calmo.matches ? 3 : Math.abs(Math.sin(S.t * 5) * 5)), w = larg(al.s) + 14; rot(cx(q[0]), Y, () => { const b = balao(0, 0, w, 20, '#ffd84a'); escreve(g, al.s, b[0] + 7, b[1] + 4, TINTA); }); }
  for (const t of S.txt) {
    if (t.v < 0) continue; const q = iso(t.x, t.y, t.po === 3 ? 0 : t.z + t.v * 22);
    if (t.po === 3) { const X = cx(q[0]) + t.dx * t.v, Y = cy(q[1]) - t.z - t.dz * t.v + 95 * t.v * t.v; g.save(); g.translate(X, Y); g.rotate(t.gira + t.v * 5); g.globalAlpha = Math.min(1, (1.2 - t.v) * 3); g.fillStyle = t.cor; g.fillRect(-2, -1.2, 4, 2.4); g.restore(); }
    else if (t.po) circ(cx(q[0]), cy(q[1]), Math.max(0, (t.po > 1 ? 2.6 : 4) * (1 - t.v * 1.8)), t.po > 1 ? '#8ff6ff' : '#fff4d8', .9);
    else escreve(g, t.s, cx(q[0]), cy(q[1]), t.cor || '#ffffff', .8 * LT * (t.k || 1) * (1 + Math.max(0, .15 - t.v) * 2), .5, TINTA);
  }
  /* controle redondo: base parada */
  const manche = (X, Y, a, c) => { const r = raio(); circ(X, Y, r, '#ffffff', .35); g.strokeStyle = '#ffffff'; g.lineWidth = 2 / zoom; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); circ(a, c, 10.5 / zoom, '#ffffff'); circ(a, c, 8 / zoom, F2 ? NEON : '#ffd84a'); };
  if (toque && toque.arr) { const e = dpr / k, X = toque.x * e, Y = toque.y * e; manche(X, Y, X + entrada.x * raio(), Y + entrada.y * raio()); }
  else if (!mexeu && !CENA) { const X = W / 2, Y = H - 196 * dpr / k; manche(X, Y, X, Y); escreve(g, 'Arraste para andar', X, Y + raio() + 4 / zoom, '#ffffff', .8 / zoom, .5, TINTA); }
  desenhaCena(); if (VIA.t >= 0) desVia();
  if (S.clarao > 0) { g.fillStyle = 'rgba(255,255,255,' + S.clarao + ')'; g.fillRect(0, 0, W, H); S.clarao -= .02; }
}
