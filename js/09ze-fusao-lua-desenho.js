/* Henbot Farm — desenho da praça de fusão: vacas na metade de cima, leites na de baixo. Cada metade tem a máquina, o tanque e o álbum em degraus. */
'use strict';
const CORF = { v: ['#24545c', '#7dffc0'], l: ['#3b3278', '#a98bff'] }, SOMBRAF = '#7f78cc';
/* silhueta de uma vaca, de uma cor só */
function vultoV(tp, X, Y, e, cor) {
  const n = 'z' + tp + cor; if (!PXL[n]) { const a = figVaca(tp, 0), c = novo('canvas'); c.width = a.width; c.height = a.height; const x = c.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); PXL[n] = c; }
  const w = 29 * e, h = 23 * e; g.imageSmoothingEnabled = false; g.drawImage(PXL[n], X - w / 2, Y - h + 3, w, h);
}
/* garrafa de leite, com o pé em (X, Y). vulto = só a silhueta, nessa cor */
function desGarrafa(i, X, Y, e = 1, vulto = '') {
  const q = LEITES[i], T_ = '#1c1a30', p = (a, b, c, w = 1.4) => { g.fillStyle = c; g.fillRect(a, b, w, w); }; g.save(); g.translate(X, Y); g.scale(e, e); tri(g, [[-4, -22], [4, -22], [4, -16], [8, -11], [8, 1], [-8, 1], [-8, -11], [-4, -16]], vulto || T_); if (vulto) { g.restore(); return; }
  tri(g, [[-2.6, -20], [2.6, -20], [2.6, -15.4], [6.5, -10.4], [6.5, -.6], [-6.5, -.6], [-6.5, -10.4], [-2.6, -15.4]], '#dff3ff'); tri(g, [[-2.6, -15], [2.6, -15], [6.5, -10.4], [6.5, -.6], [-6.5, -.6], [-6.5, -10.4]], q.c); if (q.d) tri(g, [[-6.5, -8], [-2, -10], [2, -7], [6.5, -9], [6.5, -5.5], [2, -3.6], [-2, -6.4], [-6.5, -4.4]], q.d);
  if (q.x === 'estrela') for (const [a, b] of [[-4, -11], [3, -12.5], [4, -3], [-4.6, -2.6], [0, -3.6]]) p(a, b, '#ffffff'); if (q.x === 'pinta') for (const [a, b] of [[-4, -10], [1, -12], [4, -8], [-2, -6], [3, -3.6], [-5, -3]]) p(a, b, '#5a3320', 1.8); if (q.x === 'cratera') for (const [a, b, w] of [[-4, -9, 3], [2, -6, 3], [-1, -3.6, 2]]) p(a, b, '#7f869c', w);
  if (q.x === 'gelo') { tri(g, [[-4, -3], [-2, -9], [0, -3]], '#ffffff'); tri(g, [[1, -5], [3, -11], [5, -5]], '#ffffff'); } if (q.x === 'neon') { g.fillStyle = '#ffffff'; g.fillRect(-6.5, -12, 3, 1); g.fillRect(-5, -3, 10, 1); } if (q.x === 'brilho') { g.fillStyle = '#ffffff'; g.fillRect(2.6, -7, 1, 5); g.fillRect(.6, -5, 5, 1); }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-5.2, -9.6, 1.4, 7); g.fillStyle = T_; g.fillRect(-5, -24.4, 10, 4.4); g.fillStyle = RARAS[q.r].cor; g.fillRect(-3.8, -23.4, 7.6, 2.4); g.restore();
}
VACAS.forEach((_, i) => { ICL['vacaF' + i] = (x, y) => vultoV(i, x, y + 6.5, .66, '#46557f'); });
LEITES.forEach((_, i) => { ICL['gar' + i] = (x, y) => desGarrafa(i, x, y + 8.5, .74); ICL['garF' + i] = (x, y) => desGarrafa(i, x, y + 8.5, .74, '#46557f'); });
/* ---------- chão ---------- */
/* meia praça, até o corredor. s = -1 em cima, 1 embaixo */
function meiaF(s, folga = 0) { const [X, Y] = PL(...FZ.c), R_ = FZ.R - .6 - folga, d = Math.asin((FZ.w + folga) / R_), P = []; for (let i = 0; i <= 48; i++) { const t = (s < 0 ? Math.PI : 0) + d + (Math.PI - 2 * d) * i / 48; P.push([X + Math.cos(t) * R_ * LARG, Y + Math.sin(t) * R_ * LARG / 2]); } return P; }
const vezF_ = k => { const p = placasL.find(q => q.ve()); return !!p && p.id === 'fus' + k; }, ladoF = (k, d) => [FZ[k].maq[0] + d * FZ[k].e / 32 + .375 * FZ[k].e, FZ[k].maq[1] - d * FZ[k].e / 32 + .375 * FZ[k].e];
function canoF(P, cor) { for (const [c, w] of [['#1a2238', 7], [cor, 2.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...PL(...p))); g.stroke(); } }
function chaoFusao() {
  if (!temF()) return; const u = 1 - Math.pow(1 - cresceF(), 3), C = FZ.c, [[a, b], [c, d]] = FZ.via, L = Math.hypot(c - a, d - b), n = [(b - d) / L, (c - a) / L], p = (t, s, w) => PL(a + (c - a) * t * u + n[0] * s * w, b + (d - b) * t * u + n[1] * s * w);
  for (const [w, cor] of [[FZ.larg + .14, '#59e6ff'], [FZ.larg, '#aeb6cf']]) tri(g, [p(0, 1, w), p(1, 1, w), p(1, -1, w), p(0, -1, w)], cor); const m = Math.round(L / 1.5), z = calmo.matches ? 1 : BL.t * 3; for (let i = 1; i < m; i++) for (const s of [1, -1]) disco(g, ...p(i / m, s, FZ.larg - .25), 2.2, (i + 100 - (z | 0) % 4) % 4 ? '#7d86b0' : '#ffffff', 1.2);
  const [X, Y] = PL(...C), R_ = FZ.R * LARG; if (X < -R_ - 30 || X > W + R_ + 30 || Y < -R_ / 2 - 30 || Y > H + R_ / 2 + 30) return;
  rodaL(C, (FZ.R + .8) * u, 'rgba(38,24,50,.28)'); rodaL(C, (FZ.R + .4) * u, '#8a7bea'); rodaL(C, FZ.R * u, '#1a1d3b'); if (u < .98) return;
  for (const [k, s] of [['v', -1], ['l', 1]]) {
    const on = abreF(k), vez = vezF_(k), P = meiaF(s), v = on ? 1 - Math.pow(1 - (BL.cres['fus' + k] ?? 1), 3) : 0; tri(g, P, on && v === 1 ? CORF[k][0] : '#232747');
    if (v < 1) { g.save(); g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.clip(); const y0 = Y + (s < 0 ? -R_ / 2 : 0), h = R_ / 2; if (on) { g.fillStyle = CORF[k][0]; const [mx, my] = PL(...FZ[k].maq); disco(g, mx, my, R_ * 2 * v, CORF[k][0], R_ * v); } else { g.fillStyle = `rgba(89,230,255,${vez ? .13 : .05})`; g.fillRect(X - R_, y0, R_ * 2, h); g.fillStyle = `rgba(143,246,255,${vez ? .16 : .07})`; const t = calmo.matches ? 0 : BL.t * 6 % 10; for (let i = -10; i < h; i += 10) g.fillRect(X - R_, y0 + i + t, R_ * 2, 1.3); } g.restore(); }
    g.strokeStyle = on ? CORF[k][1] : vez ? '#59e6ff' : '#454b80'; g.lineWidth = 3; g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.stroke();
    if (on) { const cor = CORF[k][1]; for (const d of [-92, 92]) canoF([ladoF(k, d), FZ[k].maq], cor); canoF([FZ[k].tan, FZ[k].maq], '#ffffff'); }
  }
}
function zonasFus(zona) { if (!temF()) return; for (const k of ['v', 'l']) if (abreF(k)) { const pronta = !faltaF(k) && !BL.fus[k].est; zona(FZ[k].ent, pronta || EL.lt > 0 && !BL.fus[k].est, pronta ? '#ffc936' : CORF[k][1], pronta ? k === 'v' ? 'vaca9' : 'gar18' : 'leite'); zona(FZ[k].abre, true, '#ffc936', TIPOF[k].ic + 0); } }
/* ---------- as máquinas: uma cápsula no meio e quem vai ser usado dos dois lados ---------- */
function baseF(X, Y, r, cor) { disco(g, X, Y + 8, r + 6, '#1c1a30', (r + 6) / 2); disco(g, X, Y + 5, r + 5, '#8c98ad', (r + 5) / 2); disco(g, X, Y, r + 5, '#eef2f8', (r + 5) / 2); disco(g, X, Y, r, cor, r / 2); }
function vidroF(X, Y, r, h, rgb) { const q = g.createLinearGradient(X - r, 0, X + r, 0); q.addColorStop(0, `rgba(${rgb},.55)`); q.addColorStop(.3, `rgba(${rgb},.18)`); q.addColorStop(1, `rgba(${rgb},.38)`); g.fillStyle = q; g.beginPath(); g.moveTo(X - r, Y - h); g.lineTo(X - r, Y); g.ellipse(X, Y, r, r / 2, 0, Math.PI, 0, true); g.lineTo(X + r, Y - h); g.ellipse(X, Y - h, r, r / 2, 0, 0, Math.PI, true); g.fill(); g.strokeStyle = '#dffbff'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X - r + 6, Y - h + 10, 3.5, h - 18); }
function tampaF(X, Y, r, cor) { disco(g, X, Y + 5, r + 4, '#1c1a30', (r + 4) / 2); disco(g, X, Y, r + 4, '#eef2f8', (r + 4) / 2); disco(g, X, Y - 4, r * .55, cor, r * .28); disco(g, X, Y - r * .28 - 6, 5, cor, 5); }
/* o par à mostra: o da fusão em andamento, ou o próximo que a janela vai sugerir */
const parNaMaq = k => { const F = BL.fus[k], M = meusF(k); if (F.est) return [F.a, F.b]; const p = S.lunar['par' + k].filter(i => temI(k, i)); for (const i of [...M, 0, k === 'v' ? 1 : 9]) if (p.length < 2 && !p.includes(i)) p.push(i); return p; };
function desMaqV(X, Y) {
  const F = abreF('v') ? BL.fus.v : { est: '' }, t = calmo.matches ? 0 : BL.t, e = 1.9; baseF(X, Y, 38, '#2f6f78');
  if (!F.est) { brilhoL(X, Y - 44, 46, .55); vultoV(4, X, Y - 22 + Math.sin(t * 2) * 2, e, '#7dffc0'); escreve(g, '?', X, Y - 46, '#ffffff', 1.7, .5); }
  else { const q = VACAS[F.sai], cor = RARAS[q.r].cor, treme = F.est === 'ovo' && !calmo.matches ? Math.sin(F.t * 40) * 1.6 : 0; if (F.est === 'gira') { const i = calmo.matches ? F.a : [F.a, F.b][(F.t * (3 + F.t * 4) | 0) % 2]; brilhoL(X, Y - 44, 40 + F.t * 12, .7); vultoV(i, X, Y - 22 - F.t * 4, e, (F.t * 6 | 0) % 2 ? '#ffffff' : '#7dffc0'); } else if (F.est === 'ovo') { brilhoL(X, Y - 44, 62, .5 + F.t * .2); vultoV(F.sai, X + treme, Y - 24, e * (.9 + F.t * .08), cor); } else brilhoL(X, Y - 44, 66, .6); }
  vidroF(X, Y, 37, 104, '63,224,143'); if (F.est === 'sai') desVaca(F.sai, X, Y - 16, 0, 1, 0, 0, 2.1); tampaF(X, Y - 104, 37, F.est ? '#ffd84a' : '#7dffc0');
}
function desMaqL(X, Y) {
  const F = abreF('l') ? BL.fus.l : { est: '' }, t = calmo.matches ? 0 : BL.t * (F.est === 'gira' ? 9 : 1.6), h = 62, sai = F.est === 'ovo' || F.est === 'sai', [a, b] = abreF('l') ? parNaMaq('l').map(i => LEITES[i].c) : ['#ffffff', '#8ff6ff']; baseF(X, Y, 38, '#5b4bc4');
  if (!sai) { g.save(); g.beginPath(); g.ellipse(X, Y, 34, 17, 0, 0, Math.PI); g.lineTo(X - 34, Y - h); g.lineTo(X + 34, Y - h); g.closePath(); g.clip(); g.fillStyle = '#4b3aa8'; g.fillRect(X - 40, Y - h, 80, h + 20); for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? a : b; g.lineWidth = 7; g.beginPath(); g.ellipse(X, Y - 2 - i * 12, 28 - i * 2, 9, .2, .3 + i + t, 4.2 + i + t); g.stroke(); } g.restore(); disco(g, X, Y - h, 34, '#6a57d0', 17); g.strokeStyle = a; g.lineWidth = 5; g.beginPath(); g.ellipse(X, Y - h, 21, 9, 0, t, t + 5); g.stroke(); tubo(g, X, Y - 104, X, Y - h + 4, 5, '#c3ccdb'); }
  else { const q = LEITES[F.sai]; brilhoL(X, Y - 44, 62, .6); if (F.est === 'ovo') desGarrafa(F.sai, X + (calmo.matches ? 0 : Math.sin(F.t * 40) * 1.4), Y - 12, 2.7 + F.t * .2, RARAS[q.r].cor); }
  vidroF(X, Y, 37, 104, '169,164,255'); if (F.est === 'sai') desGarrafa(F.sai, X, Y - 10, 3.2); tampaF(X, Y - 104, 37, F.est ? '#ffd84a' : '#a98bff');
}
/* álbum das vacas: três degraus de quatro. cada uma no seu lugar, e a que falta em silhueta */
function desArqV(r) {
  const [x, y0] = FZ.v.alb, y = y0 - r * 1.75, z = r * 27, L = 4.7, on = abreF('v'); caixaL(x, y, 0, L, .87, 0, z + 9, '#5b4bc4'); const p = (u, h) => PL(x - L + u, y + .88, h);
  for (let i = 0; i < 4; i++) { const v = ORDV[(2 - r) * 4 + i], [X, Y] = PL(x - L + 1.15 + i * 2.36, y + .05, z + 9), a = 1.15 + i * 2.36 - 1.05; tri(g, [p(a, z + 4.5), p(a + 2.1, z + 4.5), p(a + 2.1, z + 8), p(a, z + 8)], LINV[VACAS[v].l].cor); disco(g, X, Y, 17, '#a9a4ff', 8.5); disco(g, X, Y, 15, '#262250', 7.5); if (on && temI('v', v)) { if (linhaF('v', VACAS[v].l)) brilhoL(X, Y - 14, 24, .4); desVaca(v, X, Y - (calmo.matches ? 0 : Math.max(0, Math.sin(BL.t * 1.3 + v * 2.1) * 4 - 3) * 3), 0, 0, 1, 0, 1.3); } else vultoV(v, X, Y, 1.3, SOMBRAF); }
}
/* álbum dos leites: três degraus de oito */
function desEstL(r) {
  const [x, y0] = FZ.l.alb, y = y0 - r * 1.45, z = r * 15, L = 4.7, on = abreF('l'); caixaL(x, y, 0, L, .72, 0, z + 9, '#5b4bc4'); const p = (u, h) => PL(x - L + u, y + .73, h);
  for (let i = 0; i < 8; i++) { const v = (2 - r) * 8 + i, u = .62 + i * 1.17, [X, Y] = PL(x - L + u, y + .1, z + 9); tri(g, [p(u - .52, z + 4.5), p(u + .52, z + 4.5), p(u + .52, z + 8), p(u - .52, z + 8)], LINM[LEITES[v].l].cor); if (on && temI('l', v)) { if (linhaF('l', LEITES[v].l)) brilhoL(X, Y - 11, 15, .45); desGarrafa(v, X, Y, 1.12); } else desGarrafa(v, X, Y, 1.12, SOMBRAF); }
}
/* ---------- tudo que tem altura na praça ---------- */
function cenaFus(bota, ve, som_) {
  if (!temF() || cresceF() < 1) return; for (const k of ['v', 'l']) {
    const Z = FZ[k], on = abreF(k), cor = CORF[k][1], poe_ = ([x, y], m, f, o = 0) => ve(x, y, m) && bota(x + y + o, () => { g.save(); if (!on) g.globalAlpha = .38; f(...PL(x, y)); g.restore(); }), aum = (c, f, o) => poe_(c, 190, (X, Y) => { g.translate(X, Y); g.scale(Z.e, Z.e); f(0, 0); }, o);
    aum(Z.maq, k === 'v' ? desMaqV : desMaqL); const par = on ? parNaMaq(k) : k === 'v' ? [2, 5] : [0, 9], F = on ? BL.fus[k] : { est: '' };
    [-92, 92].forEach((d, i) => aum(ladoF(k, d), (X, Y) => { baseF(X, Y, 25, cor); const m = F.est === 'gira' && !calmo.matches ? Math.sin(F.t * 38 + i) * 1.6 : 0; if (F.est === 'gira') brilhoL(X, Y - 14, 34, .5); if (k === 'v') desVaca(par[i], X + m, Y - 1, 0, i ? 0 : 1, 1); else desGarrafa(par[i], X + m, Y + 3, 2.1); }, .1));
    poe_(Z.tan, 150, (X, Y) => { desTanque(X, Y, on ? S.lunar['tan' + k] / TIPOF[k].custo() : 0, 1.05); });
    for (const r of [2, 1, 0]) { const [x, y] = Z.alb; if (ve(x, y, 230)) bota(x + y - r * 1.75 - .4, () => { g.save(); if (!on) g.globalAlpha = .38; (k === 'v' ? desArqV : desEstL)(r); g.restore(); }); }
    if (!on && !vezF_(k)) poe_(Z.maq, 190, (X, Y) => { g.globalAlpha = 1; g.translate(X, Y - 66); g.scale(3, 3); icone('cadeado', 0, 0); }, 3);
  }
}
function rotulosFus(bal) {
  if (!temF()) return; for (const k of ['v', 'l']) { if (!abreF(k)) continue; const Z = FZ[k], F = BL.fus[k], n = S.lunar['tan' + k], c = TIPOF[k].custo(); if (!F.est && Math.hypot(EL.x - Z.maq[0], EL.y - Z.maq[1]) < 12) { const [X, Y] = PL(...Z.tan, 100); bal(X, Y, n >= c ? 'Pronto' : n + '/' + c, 'leite', n >= c ? '#ffd84a' : '#ffffff', .9); } if (Math.hypot(EL.x - Z.alb[0], EL.y - Z.alb[1]) < 10) { const z = meioDe(Z.abre), [X, Y] = PL(z.x, z.y, 14); bal(X, Y, meusF(k).length + '/' + TIPOF[k].album.length, '', '#ffffff', .85); } }
}
