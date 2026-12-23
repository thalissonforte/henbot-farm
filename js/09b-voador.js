/* Henbot Farm — prêmios que passam voando. Quanto mais difícil de acertar, maior o prêmio. */
'use strict';
/* chance de aparecer, segundos na tela, raio do toque, e prêmio em segundos de renda (com um mínimo) */
const VOO = [
  { nome: 'Balão', chance: .5, dura: 13, raio: 32, seg: 10, min: 25 },
  { nome: 'Disco voador', chance: .32, dura: 10, raio: 27, seg: 30, min: 75 },
  { nome: 'Foguete', chance: .18, dura: 8, raio: 23, seg: 75, min: 200 }
];
function lancaVoador(q) {
  let tipo = 0; if (q === undefined) { let s = Math.random(); while (tipo < 2 && (s -= VOO[tipo].chance) > 0) tipo++; } else tipo = q;
  const v = VOO[tipo]; S.presente = { tipo, t: 0, lado: Math.random() < .5 ? 1 : -1, cx: cam.x, cy: cam.y, alt: sorte(.26, .42), fase: sorte(0, 6.28), v: Math.max(v.min, Math.round(taxa() * v.seg)) };
}
/* o caminho começa numa borda da tela e atravessa até a outra. t em segundos */
function rotaVoo(p, t) {
  const v = VOO[p.tipo], u = t / v.dura, G = Math.PI * 2; let x = -40 + (W + 80) * u, y = H * p.alt;
  if (p.tipo === 0) { x += Math.sin(u * G * 1.5 + p.fase) * 14; y += Math.sin(u * G * 1.7 + p.fase) * 30 / zoom; }
  if (p.tipo === 1) { const a = u + Math.sin(u * G * 4) * .035; x = -40 + (W + 80) * a + Math.sin(u * G * 2 + p.fase) * 34 / zoom; y += Math.sin(u * G * 2.4 + p.fase) * 74 / zoom; }
  if (p.tipo === 2) { const a = u * G * 3.2 + p.fase; x += Math.cos(a) * 66 / zoom; y += (Math.sin(a) * 66 + Math.sin(u * G * 1.3) * 34) / zoom; }
  return [p.cx + (p.lado > 0 ? x : W - x), p.cy + y];
}
function voador(dt) {
  const p = S.presente; if (p) { p.t += dt; if (p.t > VOO[p.tipo].dura) S.presente = null; return; }
  if (S.passo < 4 || (S.tPres -= dt) > 0) return; S.tPres = sorte(...R.presente); lancaVoador();
}
const ondePresente = () => { const q = rotaVoo(S.presente, S.presente.t); return [q[0] - cam.x, q[1] - cam.y]; };
/* ponto do chão bem embaixo de um ponto da cena, para soltar confete e texto ali */
const noChao = (X, Y) => ({ x: (X / 16 + Y / 8) / 2, y: (Y / 8 - X / 16) / 2 });
function pegaPresente() { const p = S.presente, q = rotaVoo(p, p.t), c = noChao(q[0], q[1] + 20); S.presente = null; S.voos++; som(p.tipo === 2 ? 'bau' : 'voo'); ganha(p.v); festa(c.x, c.y, [36, 60, 110][p.tipo]); S.txt.push({ x: c.x, y: c.y, z: 26, v: -.1, s: '+$' + dinheiro(p.v), cor: '#ffe27a', k: [1.4, 1.8, 2.3][p.tipo] }); }
/* devolve true se o toque foi no prêmio. X, Y em unidades da tela do jogo */
function tocaPresente(X, Y) {
  if (!S.presente) return false; const [a, b] = ondePresente(), d = Math.hypot(X - a, Y - b), r = VOO[S.presente.tipo].raio / zoom; /* a área de toque é igual nas três câmeras */ if (d < r) { pegaPresente(); return true; }
  if (d < r * 2.1) { const c = noChao(X + cam.x, Y + cam.y + 10); S.txt.push({ x: c.x, y: c.y, z: 10, v: .3, s: 'Quase!' }); return true; } return false;
}
/* ---------- desenho ---------- */
function desBalao(g, t) {
  g.rotate(Math.sin(t * 2) * .09); g.strokeStyle = '#5b677f'; g.lineWidth = .9; for (const a of [-5, 5]) { g.beginPath(); g.moveTo(a, 8); g.lineTo(a * .8, 19); g.stroke(); }
  placaR(g, -6.5, 18, 13, 10, 1.4, '#e2382f'); g.fillStyle = '#ffd84a'; g.fillRect(-1.3, 18, 2.6, 10); g.fillRect(-6.5, 21.6, 13, 2.4);
  bola(g, 0, -4, 15, '#ff5f9e', 16); g.fillStyle = '#ffd84a'; g.beginPath(); g.ellipse(0, -4, 5.4, 16, 0, 0, 7); g.fill(); placaR(g, -9.5, -9, 19, 9, 4, VIS); const pisca = t % 3 < .15 ? .3 : 1.8; disco(g, -4.2, -4.5, 1.8, LUZ, pisca); disco(g, 4.2, -4.5, 1.8, LUZ, pisca); disco(g, -6, -14, 2.6, 'rgba(255,255,255,.65)', 3.4); placaR(g, -3.5, 10.5, 7, 3, 1.2, '#b8326c');
}
function desDisco(g, t, vx) {
  g.rotate(vx * .22); g.fillStyle = 'rgba(95,255,176,.28)'; g.beginPath(); g.moveTo(-7, 6); g.lineTo(7, 6); g.lineTo(15, 30); g.lineTo(-15, 30); g.fill();
  g.save(); g.translate(0, 1); g.scale(1.05, 1.05); pintinho(g, 4); g.restore(); const q = g.createLinearGradient(-11, 0, 11, 0); q.addColorStop(0, 'rgba(200,255,255,.6)'); q.addColorStop(1, 'rgba(60,160,220,.45)'); g.fillStyle = q; g.beginPath(); g.ellipse(0, -1, 11, 14, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .9; g.stroke();
  bola(g, 0, 3, 23, '#8a7be8', 7); disco(g, 0, 1.4, 19, '#b7acff', 4.4); disco(g, 0, 5.6, 9, '#4b3db0', 3); for (let i = 0; i < 5; i++) disco(g, -16 + i * 8, 4.6 + (i === 2 ? 1.2 : i % 2 ? .8 : 0), 1.7, (t * 8 | 0) % 5 === i ? '#ffffff' : ['#5fffb0', '#ffd84a', '#ff5fd0', '#ffd84a', '#5fffb0'][i]);
}
function desPremioF(g, t) { // aponta para a direita
  const f = 9 + Math.sin(t * 40) * 3; tri(g, [[-13, -4.4], [-15 - f * 1.5, 0], [-13, 4.4]], '#ff6a1f'); tri(g, [[-13, -2.6], [-14 - f * .8, 0], [-13, 2.6]], '#fff0a0');
  tri(g, [[-5, -6], [-15, -13], [-13, -5]], '#e2382f'); tri(g, [[-5, 6], [-15, 13], [-13, 5]], '#a3231c'); g.fillStyle = '#ffc936'; g.beginPath(); g.moveTo(-13, -6); g.quadraticCurveTo(6, -9.5, 18, 0); g.quadraticCurveTo(6, 9.5, -13, 6); g.fill(); g.fillStyle = 'rgba(160,90,0,.28)'; g.beginPath(); g.moveTo(-13, 6); g.quadraticCurveTo(6, 9.5, 18, 0); g.quadraticCurveTo(4, 4, -13, 2.4); g.fill();
  tri(g, [[10, -4.9], [18, 0], [10, 4.9]], '#e2382f'); disco(g, 3, -.6, 4.2, '#8a5a00'); disco(g, 3, -.6, 3.2, VIS); disco(g, 2.2, -.8, 1.1, LUZ); disco(g, 4.6, -.8, .9, LUZ); g.fillStyle = '#ffffff'; g.fillRect(-8, -6.6, 2, 12.6);
}
function desenhaVoador() {
  const p = S.presente; if (!p) return; const [X, Y] = ondePresente(), d = .06, a = rotaVoo(p, Math.max(0, p.t - d)), b = rotaVoo(p, p.t + d), vx = b[0] - a[0], vy = b[1] - a[1];
  if (p.tipo) for (let i = 1; i < 9; i++) { const q = rotaVoo(p, Math.max(0, p.t - i * .055)); circ(q[0] - cam.x, q[1] - cam.y, (p.tipo === 2 ? 5 : 3.4) * LT * (1 - i / 9), p.tipo === 2 ? (i % 2 ? '#ffd84a' : '#ff8a2f') : '#b7acff', .7 * (1 - i / 9)); }
  g.save(); g.translate(X, Y); g.scale(LT, LT); g.lineCap = g.lineJoin = 'round'; if (p.tipo === 0) desBalao(g, p.t); else if (p.tipo === 1) desDisco(g, p.t, lim(vx / 14, -1, 1)); else { g.rotate(Math.atan2(vy, vx)); if (vx < 0) g.scale(1, -1); desPremioF(g, p.t); } g.restore();
  rot(X, Y - [22, 18, 17][p.tipo] * LT, () => { const s = '$' + dinheiro(p.v), w = larg(s) + 14, c = balao(0, 0, w, 20, ['#ffffff', '#ffd84a', '#ff9d2e'][p.tipo]); escreve(g, s, c[0] + 7, c[1] + 4, TINTA); });
}
