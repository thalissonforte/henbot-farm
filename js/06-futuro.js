/* Henbot Farm — prédios e objetos da fábrica (fase 2), no mesmo traço liso de 05-cenario.js. */
'use strict';
const BR = '#eef2f8', AZ = '#17223d', NEON = '#35e6f2';
/* faixa acesa em volta de uma caixa */
function neon(b, x0, y0, x1, y1, z, h = 1.6, c = NEON) { b.E(x0, x1, y1, z, h, c).D(x1, y0, y1, z, h, esc(c, .12)); }
function vidros(b, x0, y0, x1, y1, z, h) {
  b.E(x0 + .25, x1 - .25, y1, z, h, AZ).D(x1, y0 + .25, y1 - .25, z, h, '#101a31');
  for (let x = x0 + .4; x < x1 - .5; x += .55) b.p([[x, y1, z + 1.5], [x + .22, y1, z + 1.5], [x + .38, y1, z + h - 1.5], [x + .16, y1, z + h - 1.5]], '#4b8fc4');
  for (let y = y0 + .4; y < y1 - .5; y += .55) b.p([[x1, y + .3, z + 1.5], [x1, y + .08, z + 1.5], [x1, y + .22, z + h - 1.5], [x1, y + .44, z + h - 1.5]], '#35709f');
}
function solar(b, x0, y0, x1, y1, z) { b.T(x0, y0, x1, y1, z, '#274a86'); for (let x = x0; x <= x1 + .01; x += .5) b.l([x, y0, z], [x, y1, z], '#6fb4ee', .6); for (let y = y0; y <= y1 + .01; y += .5) b.l([x0, y, z], [x1, y, z], '#6fb4ee', .6); }
/* galinheiro moderno: parede branca, vidro, teto solar e ovo de luz em cima */
function moderno(L, P, alt, niv, cor, t) {
  return peca(Math.round((L + P) * 16 + 60), Math.round((L + P) * 8 + alt + 96), Math.round(P * 16 + 28), alt + 74, [L, P], b => {
    b.caixa(-.14, -.14, L + .14, P + .14, 0, 4, '#39435f'); neon(b, -.14, -.14, L + .14, P + .14, 2.4, 1.2);
    b.E(0, L, P, 4, alt, BR).D(L, 0, P, 4, alt, '#c8d2e2'); for (let x = 1; x < L; x++) b.l([x, P, 4], [x, P, 4 + alt], '#d3dcea', .7); for (let y = 1; y < P; y++) b.l([L, y, 4], [L, y, 4 + alt], '#b3bfd3', .7);
    for (let i = 0; i < niv; i++) { const z = 14 + i * 25; vidros(b, 0, 0, L, P, z, 10); neon(b, 0, 0, L, P, z + 11.5, 1.2, cor); }
    const m = L / 2; b.E(m - .72, m + .72, P, 4, 20, cor).E(m - .56, m + .56, P, 4, 18, '#22304f').E(m - .04, m + .04, P, 4, 18, NEON); b.p([[m - .56, P, 4], [m + .56, P, 4], [m + .8, P + .8, 0], [m - .8, P + .8, 0]], '#aab6ca');
    b.caixa(-.12, -.12, L + .12, P + .12, 4 + alt, 3.4, '#dfe6f1'); neon(b, -.12, -.12, L + .12, P + .12, 4 + alt, 1.1, cor); solar(b, .3, .3, L / 2 - .2, P - .3, 7.6 + alt); b.caixa(L / 2 + .3, .5, L - .4, P - .6, 7.4 + alt, 4, '#f7f9fc');
    const p = b.pt(L * .72, P * .45, 11.4 + alt); disco(b.g, p[0], p[1], 11, 'rgba(53,230,242,.35)', 5.5); b.g.globalAlpha = .95; desOvo(b.g, p[0], p[1] - 3, 1.7, t); b.g.globalAlpha = 1;
  });
}
/* incubadora: base com tela e cúpula de vidro. os ovos dentro são desenhados à parte */
function incubadora() {
  return peca(120, 120, 46, 66, [3, 2.4], b => {
    b.caixa(-.1, -.1, 3.1, 2.5, 0, 3, '#39435f'); b.caixa(0, 0, 3, 2.4, 3, 13, BR); neon(b, 0, 0, 3, 2.4, 13, 1.4);
    b.E(.25, 1.15, 2.4, 5, 7, AZ).E(1.85, 2.75, 2.4, 4, 9, '#ff9d2e').E(1.98, 2.62, 2.4, 4, 7, '#2a2036'); for (let i = 0; i < 3; i++) b.D(3, .4 + i * .6, .75 + i * .6, 6, 4, i ? '#9fb0c9' : '#5fe07a');
    const p = b.pt(1.5, 1.2, 16), g = b.g; disco(g, p[0], p[1], 33, '#39435f', 16.5); disco(g, p[0], p[1] - 1, 30, '#ffcf7a', 15); disco(g, p[0], p[1] - 1, 24, '#ffe6ae', 11);
  });
}
const cupula = () => peca(80, 60, 40, 44, [1, 1], b => {
  const g = b.g, q = g.createLinearGradient(10, 0, 70, 0); q.addColorStop(0, 'rgba(190,250,255,.6)'); q.addColorStop(.5, 'rgba(110,225,250,.22)'); q.addColorStop(1, 'rgba(30,120,190,.45)'); g.fillStyle = q; g.beginPath(); g.moveTo(10, 43); g.bezierCurveTo(10, 4, 70, 4, 70, 43); g.ellipse(40, 43, 30, 15, 0, 0, Math.PI); g.fill();
  g.strokeStyle = 'rgba(235,255,255,.85)'; g.lineWidth = 1.2; g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(18, 34); g.quadraticCurveTo(20, 21, 30, 16.5); g.stroke(); bola(g, 40, 13, 3.4, '#ff9d2e');
});
/* torre: três andares que afinam */
function torre() {
  return peca(170, 262, 84, 176, [3.4, 3.2], b => {
    b.caixa(-.2, -.2, 3.6, 3.4, 0, 4, '#39435f'); neon(b, -.2, -.2, 3.6, 3.4, 2.4, 1.3);
    let z = 4; for (const [m, h, c] of [[0, 40, '#ff5fd0'], [.35, 34, '#a98bff'], [.7, 28, NEON]]) {
      const x1 = 3.4 - m, y1 = 3.2 - m; b.E(m, x1, y1, z, h, BR).D(x1, m, y1, z, h, '#c3cee0'); vidros(b, m, m, x1, y1, z + h * .3, h * .38); neon(b, m, m, x1, y1, z + h * .78, 1.8, c); b.caixa(m - .08, m - .08, x1 + .08, y1 + .08, z + h, 3, '#dfe6f1'); z += h + 3;
    }
    b.E(1.1, 2.3, 3.2, 4, 17, '#ff5fd0').E(1.22, 2.18, 3.2, 4, 15, AZ).E(1.66, 1.74, 3.2, 4, 15, NEON);
    const p = b.pt(1.7, 1.6, z), g = b.g; disco(g, p[0], p[1], 13, 'rgba(53,230,242,.45)', 6.5); tubo(g, p[0], p[1], p[0], p[1] - 30, 1.8, '#8c98ad'); g.strokeStyle = NEON; g.lineWidth = 1.4; for (const [d, r] of [[-12, 9], [-19, 6], [-25, 3.5]]) { g.beginPath(); g.ellipse(p[0], p[1] + d, r, r / 2, 0, 0, 7); g.stroke(); } bola(g, p[0], p[1] - 32, 2.6, '#ff4438');
  });
}
function balcaoF() {
  return peca(110, 92, 26, 42, [4, 1], b => {
    b.caixa(.04, .04, 3.96, .96, 0, 14, BR); neon(b, .04, .04, 3.96, .96, 3, 1.4); for (let i = 1; i < 4; i++) b.l([i, .96, 5], [i, .96, 14], '#cdd7e6', .7); b.caixa(-.05, -.05, 4.05, 1.05, 14, 3, '#2b3654', { t: '#3d4b70' }); neon(b, -.05, -.05, 4.05, 1.05, 16, .9);
    const p = b.pt(3.7, .3, 17), g = b.g; b.r(p[0] - 1, p[1] - 18, 2, 18, '#8c98ad'); placaR(g, p[0] - 12, p[1] - 41, 24, 24, 3, NEON); placaR(g, p[0] - 10.6, p[1] - 39.6, 21.2, 21.2, 2, AZ); desOvo(g, p[0], p[1] - 21, 1.2, S.n.ovo || 0);
  });
}
/* caminhão elétrico de vidro. os pintinhos entram por cima do desenho */
function caminhaoF(cor, vidro) {
  return peca(150, 118, 46, 52, [4.6, 1.8], b => {
    b.caixa(0, .1, 4.5, 1.7, 4, 5, '#2b3654'); neon(b, 0, .1, 4.5, 1.7, 5, 1.6); b.E(0, 3, 1.8, 9, 32, BR).D(3, 0, 1.8, 9, 32, '#c8d2e2').T(0, 0, 3, 1.8, 41, '#ffffff');
    if (vidro) { b.E(.2, 2.8, 1.8, 14, 22, '#1d4a6b').E(.2, 2.8, 1.8, 14, 2, NEON); } else { b.E(0, 3, 1.8, 15, 4, cor); const p = b.pt(1.5, 1.8, 20); desOvo(b.g, p[0], p[1] - 2, 1.5, 1); } solar(b, .2, .2, 2.8, 1.6, 41.4);
    b.p([[3.1, 1.75, 9], [4.55, 1.75, 9], [4.55, 1.75, 19], [4.1, 1.75, 35], [3.1, 1.75, 35]], cor); b.p([[4.55, 1.75, 9], [4.55, .05, 9], [4.55, .05, 19], [4.55, 1.75, 19]], esc(cor, .2)); b.p([[4.55, 1.75, 19], [4.55, .05, 19], [4.1, .05, 35], [4.1, 1.75, 35]], '#28466d'); b.p([[4.5, 1.2, 20], [4.5, .8, 20], [4.15, .5, 34], [4.15, .9, 34]], '#6fb2dc'); b.T(3.1, .05, 4.1, 1.75, 35, cla(cor, .22)); b.p([[3.35, 1.76, 20], [4.4, 1.76, 20], [4.05, 1.76, 32], [3.35, 1.76, 32]], '#28466d');
    b.D(4.56, .1, 1.7, 13, 2.2, '#dffcff'); for (const x of [.85, 3.75]) b.roda(x, 1.74, 5, 5.6, '#1c2130').roda(x, 1.74, 5, 3, NEON).roda(x, 1.74, 5, 1.8, '#e8eef7');
  });
}
function cercaF(dir) {
  return peca(32, 36, dir === 'x' ? 7 : 24, 22, [.1, .1], b => {
    if (dir === 'x') b.p([[0, 0, 2], [1, 0, 2], [1, 0, 12], [0, 0, 12]], 'rgba(190,225,238,.42)').E(0, 1.02, 0, 12, 1.5, '#c3dbe6'); else b.p([[0, 0, 2], [0, 1, 2], [0, 1, 12], [0, 0, 12]], 'rgba(165,205,222,.42)').D(0, 0, 1.02, 12, 1.5, '#a9c6d4');
    b.caixa(-.08, -.08, .08, .08, 0, 15, '#f4f7fb');
  });
}
const estacaF = () => peca(12, 26, 6, 21, [.1, .1], b => b.caixa(-.08, -.08, .08, .08, 0, 15, '#f4f7fb'));
const poste = () => peca(24, 74, 12, 68, [.1, .1], b => { const g = b.g; disco(g, 12, 68, 6, '#8c98ad', 3); tubo(g, 12, 67, 12, 14, 2, '#dfe6f1'); disco(g, 12, 9, 10, 'rgba(53,230,242,.25)'); bola(g, 12, 9, 5.4, '#bffbff'); });
const arvoreF = k => peca(44, 64, 22, 58, [.2, .2], b => { const g = b.g, c = ['#2fc4b2', '#58d08a', '#37a9e0'][k]; tubo(g, 22, 57, 22, 34, 3, '#e6ecf5'); for (const [y, r] of [[36, 13], [25, 10.5], [15, 7]]) { bola(g, 22, y, r, c, r * .72); g.strokeStyle = 'rgba(220,255,255,.55)'; g.lineWidth = .8; g.beginPath(); g.ellipse(22, y + r * .3, r * .95, r * .3, 0, .1, 3); g.stroke(); } });
/* drone de carga e presente voador. a hélice gira em 10-tela.js */
const drone = (c, cx) => fig(44, 34, 22, 20, g => {
  for (const x of [-14, 14]) { tubo(g, 0, -4, x, -7, 2, '#5b677f'); disco(g, x, -8, 2, '#2b3654'); disco(g, x, -10, 7.6, 'rgba(170,240,255,.45)', 2.2); }
  placaR(g, -9, -10, 18, 9.6, 4.4, c); placaR(g, -6.4, -7.6, 11, 4.6, 2.2, VIS); disco(g, -3, -5.3, 1.2, LUZ); disco(g, 1.6, -5.3, 1.2, LUZ);
  if (cx) { tubo(g, 0, -1, 0, 2, .8, '#5b677f'); placaR(g, -6.6, 1.6, 13.2, 10.4, 1.4, '#ff5fd0'); g.fillStyle = '#ffe06a'; g.fillRect(-1.4, 1.6, 2.8, 10.4); g.fillRect(-6.6, 5.4, 13.2, 2.4); }
});
