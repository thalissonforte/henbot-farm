/* Henbot Farm — desenho da leiteria: carrossel de ordenha, tanque, balcão do leite e robô leiteiro. */
'use strict';
/* latão de leite, com o pé em (X, Y) */
function desLatao(X, Y, e = 1) {
  g.save(); g.translate(X, Y); g.scale(e, e); 
  placaR(g, -5.200, -13, 10.400, 14, 2.200, '#1c1a30'); placaR(g, -4, -12, 8, 12, 1.500, '#dfe6f2'); g.fillStyle = '#ffffff'; g.fillRect(-3, -11, 2, 10); g.fillStyle = '#59b8ff'; g.fillRect(-4, -6.500, 8, 2.600); placaR(g, -3.600, -16, 7.200, 4.500, 1, '#1c1a30'); g.fillStyle = '#aab6cc'; g.fillRect(-2.500, -15, 5, 2.600); g.restore();
}
function pilhaLatao(X, Y, n) { const m = Math.min(8, n); for (let j = 0; j < m; j++) desLatao(X + (j % 2 ? 5 : -5), Y - (j / 2 | 0) * 11, .85); }
/* o balcão do leite, igual ao dos ovos no jeito de funcionar: entrega de um lado, fila do outro */
function desLojaO() {
  const [a, b, c, d] = LO.loja, x = (a + c) / 2, y = (b + d) / 2, l = (c - a) / 2, w = (d - b) / 2; caixaL(x, y, 0, l, w, 0, 16, '#2f7fd0'); caixaL(x, y, 0, l + .08, w + .08, 16, 19, '#ffffff'); const p = (u, z) => PL(a + u, d + .01, z); for (let i = 0; i < 5; i++) tri(g, [p(.2 + i * .72, 3), p(.62 + i * .72, 3), p(.62 + i * .72, 13), p(.2 + i * .72, 13)], '#8fd0ff');
  const n = Math.min(30, S.lunar.bleite); for (let i = 0; i < n; i++) { const [u, v, z] = lugarB(i); desLatao(...PL(u, v, z), .8); }
}
/* o tanque do meio do carrossel, com o leite subindo dentro do vidro */
function desTanque(X, Y, u, e = 1) {
  g.save(); g.translate(X, Y); g.scale(e, e); disco(g, 0, 0, 25, '#39405c', 12.500); placaR(g, -20, -14, 40, 14, 3, '#5b4bc4'); const h = 50; g.fillStyle = 'rgba(120,200,255,.28)'; g.fillRect(-18, -14 - h, 36, h); const a = h * lim(u, 0, 1); if (a > 1) { g.fillStyle = '#f7fbff'; g.fillRect(-18, -14 - a, 36, a); disco(g, 0, -14 - a, 18, '#ffffff', 5); g.fillStyle = '#d6e6f7'; g.fillRect(8, -14 - a + 3, 8, Math.max(0, a - 3)); if (!calmo.matches && u < 1) for (let i = 0; i < 4; i++) { const v = (BL.t * .6 + i / 4) % 1; circ(-10 + i * 6, -14 - a * v, 1.600, '#bfe3ff', .9); } }
  g.strokeStyle = '#1c1a30'; g.lineWidth = 2; g.strokeRect(-18, -14 - h, 36, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-14, -14 - h + 5, 3.500, h - 14); disco(g, 0, -14 - h, 21, '#1c1a30', 8); disco(g, 0, -16 - h, 20, '#eef2f8', 7); disco(g, 0, -19 - h, 10, '#5b4bc4', 4); disco(g, 0, -22 - h, 4, u >= 1 ? '#ff5a4d' : '#7dffc0', 4); g.restore();
}
Object.assign(ICL, { leite: (x, y) => desLatao(x, y + 7.500, 1.050), tanquel: (x, y) => desTanque(x, y + 8, .6, .24), leiteiro: (x, y) => { g.save(); g.translate(x, y + 7); g.scale(.5, .5); desLeiteiro(0, 0, true, 0, 0); g.restore(); }, carrossel: (x, y) => { disco(g, x, y + 3, 10, '#1c1a30', 5.500); disco(g, x, y + 2, 9, '#7dffc0', 4.700); disco(g, x, y + 2, 6.500, '#39405c', 3.300); desVaca(0, x, y + 4, 0, 1, 0, 0, .5); } });
/* robô leiteiro: rodas, corpo branco e bandeja */
function desLeiteiro(X, Y, esp, t, n) {
  g.save(); g.translate(X, Y); if (!esp) g.scale(-1, 1); for (const a of [-8, 8]) { disco(g, a, -3, 5, '#1c1a30', 5); disco(g, a, -3, 2, '#8c98ad', 2); } placaR(g, -14, -25, 28, 21, 5, '#1c1a30'); placaR(g, -12.500, -23.500, 25, 18, 4, '#f4f7fc'); g.fillStyle = '#59b8ff'; g.fillRect(-12.500, -11, 25, 3); placaR(g, -5, -21, 16, 8, 2, '#1c2140'); g.fillStyle = '#7dffc0'; g.fillRect(-1, -19, 3, 4); g.fillRect(5, -19, 3, 4); placaR(g, -16, -29, 32, 4, 1.500, '#ff9d2e'); g.restore(); if (n) pilhaLatao(X, Y - 29, n);
}
/* ---------- chão ---------- */
function chaoLeite() {
  if (!S.lunar.leiteria) return; const O = LO;
  const [X, Y] = PL(...O.car), R = 2.950 * LARG; disco(g, X, Y + 3, R + 3, '#1f2444', (R + 3) / 2); disco(g, X, Y, R, '#5b677f', R / 2); disco(g, X, Y - 6, R, '#eef2f8', R / 2); disco(g, X, Y - 6, R - 5, '#39405c', (R - 5) / 2); const n = vagasO(); for (let i = 0; i < n; i++) { const a = BL.giro + (i + .5) * 6.2832 / n; g.strokeStyle = '#7dffc0'; g.lineWidth = 2; g.beginPath(); const f = r => { const [p, q] = PL(O.car[0] + Math.cos(a) * r, O.car[1] + Math.sin(a) * r, 6); return [p, q]; }; g.moveTo(...f(1.1)); g.lineTo(...f(2.7)); g.stroke(); }
  for (let i = 0; i < 20; i++) { const a = i * .314, b = [X + Math.cos(a) * (R - 2.400), Y - 6 + Math.sin(a) * (R - 2.400) / 2]; disco(g, ...b, 1.800, (i + (calmo.matches ? 0 : BL.t * 4 | 0)) % 5 ? '#8c98ad' : '#59e6ff', 1.200); }
  /* marcas da fila e a luz do disco que traz os fregueses */
  for (let i = 0; i < 2; i++) { const [m, n] = PL(O.fila[0] + i * 1.6, O.fila[1]); disco(g, m, n, 11, 'rgba(255,255,255,.28)', 5.500); disco(g, m, n, 8.500, LB.fatias.leiteria[2], 4.200); } const [m, n_] = PL(...O.disco); disco(g, m, n_, 27, 'rgba(12,12,34,.25)', 13); disco(g, m, n_, 21, 'rgba(143,246,255,.35)', 10);
}
function zonasLeite(zona) { const L = S.lunar; if (!L.leiteria) return; const f = seguindo().length; if (faltaO() > f) zona(LO.porta, true, '#7dffc0', 'vaca0'); if (f || faltaO() > 0) zona(LO.sobe, f > 0, '#7dffc0', 'carrossel'); zona(LO.tanque, L.leite > 0, '#59b8ff', 'leite'); zona(LO.carga, EL.lt > 0 && cabeO(), '#ffc936', 'cristal'); }
/* ---------- tudo que tem altura ---------- */
function cenaLeite(bota, ve, som_) {
  const L = S.lunar; if (!L.leiteria) return; const O = LO, calma = calmo.matches;
  /* braços da ordenha: do tanque até cada vaca */
  if (ve(...O.car, 150)) { bota(O.car[0] + O.car[1], () => { const [X, Y] = PL(...O.car, 6); desTanque(X, Y, L.leite / valL('ltanque')); }); for (const v of BL.vac) if (v.i < L.ord && !v.pula) bota(Math.min(v.x + v.y, O.car[0] + O.car[1]) + .01, () => { const [X, Y] = PL(...O.car, 30), [a, b] = PL(v.x, v.y, 16), c = (X + a) / 2; g.strokeStyle = '#1c1a30'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(c, Math.min(Y, b) - 8, a, b); g.stroke(); g.strokeStyle = '#f7fbff'; g.lineWidth = 2; g.stroke(); if (!calma && L.leite < valL('ltanque')) { const u = 1 - (BL.t * .9 + v.i * .3) % 1, x = (1 - u) * (1 - u) * X + 2 * u * (1 - u) * c + u * u * a, y = (1 - u) * (1 - u) * Y + 2 * u * (1 - u) * (Math.min(Y, b) - 8) + u * u * b; circ(x, y, 3, '#59b8ff', 1); } }); }
  if (ve(48.5, 20.2, 120)) bota(LO.loja[0] + LO.loja[3] + 1.2, desLojaO);
  { const [x, y] = O.disco, on = BL.fre.some(c => c.z > 0 && !c.vai); if (ve(x, y, 90)) bota(x + y + .8, () => { const [X, Y] = PL(x, y), v = Y - 54 + (calma ? 0 : Math.sin(BL.t * 2 + 4) * 2.500); if (on) { const q = g.createLinearGradient(0, v, 0, Y); q.addColorStop(0, 'rgba(200,255,255,.65)'); q.addColorStop(1, 'rgba(143,246,255,.18)'); tri(g, [[X - 13, v + 5], [X + 13, v + 5], [X + 24, Y + 2], [X - 24, Y + 2]], q); } desPires(X, v, BL.t, 2); }); }
  for (const c of BL.fre) if (ve(c.x, c.y)) bota(c.x + c.y, () => { const [X, Y] = PL(c.x, c.y, c.z), p = c.anda && !calma ? Math.abs(Math.sin(c.t * 9)) * 4 : 0; if (!c.z) som_(X, Y, 11); if (c.vai && c.z) { const [p, q] = PL(c.x, c.y), f = g.createLinearGradient(0, q - 130, 0, q); f.addColorStop(0, 'rgba(200,255,255,0)'); f.addColorStop(1, 'rgba(143,246,255,.5)'); tri(g, [[p - 17, q - 130], [p + 17, q - 130], [p + 17, q + 3], [p - 17, q + 3]], f); } g.globalAlpha = c.z > 30 ? lim((46 - c.z) / 16, 0, 1) : 1; desAlien(c.s, X, Y - p, c.anda ? (c.t * 7 | 0) % 2 : 0); if (c.tem) pilhaLatao(X, Y - p - MOLDE[c.s][1] * 1.6 - 4, Math.min(4, c.tem)); g.globalAlpha = 1; });
  if (L.rleite) { const b = BL.rob; if (ve(b.x, b.y)) bota(b.x + b.y, () => { const [X, Y] = PL(b.x, b.y); som_(X, Y, 13); desLeiteiro(X, Y - (b.anda && !calma ? Math.abs(Math.sin(b.t * 9)) * 1.500 : 0), b.esp, b.t, b.lt); }); }
}
function rotulosLeite(bal) {
  const L = S.lunar; if (!L.leiteria) return; const perto = (x, y, d) => Math.hypot(EL.x - x, EL.y - y) < d; if (perto(...LO.car, 6)) { const [X, Y] = PL(...LO.car, 104); bal(X, Y, L.leite + '/' + valL('ltanque'), 'leite', L.leite >= valL('ltanque') ? '#ffd84a' : '#ffffff', .85); }
  { const c = BL.fre.find(c => !c.vai && !c.z); if (c && perto(48.5, 20.5, 9)) { const [X, Y] = PL(c.x, c.y, MOLDE[c.s][1] * 1.6 + (c.tem ? 34 : 8)); bal(X, Y, String(c.quer - c.tem), 'leite', '#ffffff', MIUDO); } }
  if (BL.turbo) { const [X, Y] = PL(EL.x, EL.y, 84); bal(X, Y, 'Tudo em dobro ' + Math.ceil(BL.turbo) + ' s', '', '#7dffc0', .85); }
  if (EL.lt >= valL('llata') && !L.vleite) { const [X, Y] = PL(EL.x, EL.y, 104); escreve(g, 'Cheio', X, Y - 8, '#ffd84a', .8 * LT, .5, TINTA); }
}
