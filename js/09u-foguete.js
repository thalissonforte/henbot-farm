/* Henbot Farm — o foguete da Lua, no meio do pátio. Enquanto faltam missões ele é só um holograma. Depois, cada quinto do dinheiro pago ergue uma parte de verdade. */
'use strict';
const RUMO = { base: [53.4, 6], partes: ['Motores', 'Tanques', 'Corpo', 'Cabine', 'Ponta'], n: -1, fora: true }, NAVL = { est: '', t: 0, z: 0, conta: 0, dentro: 0, dur: 4, alto: 900 };
const obraR = () => placas.find(p => p.id === 'nave'), partesR = () => { const p = obraR(); return S.lab && S.lab.nave ? 5 : Math.min(4, Math.floor(p.pago / p.preco * 5 + 1e-9)); };
/* a obra anda, e o quadrado do foguete: abre a explicação enquanto faltam missões, recebe o dinheiro e, no fim, embarca */
function rumoLua(dt) {
  const n = partesR(), [x, y] = RUMO.base; if (RUMO.n < 0) RUMO.n = n; if (n > RUMO.n) { RUMO.n = n; som('grande'); festa(x, y, 60); S.txt.push({ x, y, z: 50, v: -.2, s: n < 5 ? RUMO.partes[n - 1] + '!' : 'Foguete pronto!', cor: '#ffe27a', k: 1.7 }); } RUMO.n = n;
  const p = obraR(); if (!S.lab.lua && !S.lab.nave && p.pago > 0 && n < 5 && Math.random() < dt * 5) faisca(x + sorte(-1, 1), y + sorte(-1, 1), 10 + n * 38, 2, ['#ffd84a', '#ffffff']);
  esperaVoo(dt); if (podeLua()) RUMO.fora = false; else if (!dentro(eu, p)) RUMO.fora = true; else if (RUMO.fora && !eu.anda && !NAVL.est) { const f = rumo().fase; if (f === 'missoes' || f === 'evoluir') { RUMO.fora = false; abreEvolucao(); } else if (vaiLua() && !NAVE.est) { RUMO.fora = false; embarca(); } }
  /* uma vez: o que é a missão final, e quando as missões acabam */
  if (!S.dicas.rumo2 && !S.lab.lua && p.ve()) { S.dicas.rumo2 = 1; S.depois.push({ t: 1.5, f: () => { festa(x, y, 90); if (noLaco) { foca(x, y, 4); faixa('Missões completas!', 'Junte $2 bilhões e construa o foguete da Lua, no pátio.', 'nave'); } } }); }
}
function construiNave() { S.lab.nave = 1; RUMO.fora = false; festa(...RUMO.base, 120); foca(RUMO.base[0] - 1, RUMO.base[1] - 1, 4); }
/* ---------- desenho ---------- */
/* o foguete em pé, com a base em x, y, parte por parte de baixo para cima. cor troca todas as cores, para a sombra */
function desNave(g, x, y, s = 1, de = 0, ate = 5, cor) {
  const c = v => cor || v, luz = (a, b, w, h) => { if (!cor) { g.fillStyle = 'rgba(38,49,79,.13)'; g.fillRect(a, b, w, h); } }, P = [
    () => { for (const a of [-13, 13, 0]) tri(g, [[a - 5, -14], [a + 5, -14], [a + 8, -1], [a - 8, -1]], c(a ? '#4b556c' : '#5b677f')); for (const d of [-1, 1]) tri(g, [[d * 20, -40], [d * 42, -2], [d * 33, -2], [d * 20, -13]], c(d < 0 ? '#ff9d2e' : '#d97a16')); placaR(g, -22, -30, 44, 18, 3, c('#8c98ad')); luz(8, -30, 14, 18); },
    () => { for (const a of [-29, 29]) { placaR(g, a - 7, -72, 14, 58, 4, c('#dfe6f1')); tri(g, [[a - 7, -70], [a, -88], [a + 7, -70]], c('#ff9d2e')); placaR(g, a - 7, -30, 14, 5, 1, c(NEON)); luz(a + 2, -70, 5, 54); } placaR(g, -21, -78, 42, 50, 1, c('#ffffff')); placaR(g, -21, -44, 42, 6, 0, c('#ff9d2e')); luz(8, -78, 13, 50); },
    () => { placaR(g, -21, -116, 42, 40, 1, c('#ffffff')); placaR(g, -21, -80, 42, 4, 0, c(NEON)); luz(8, -116, 13, 40); if (!cor) { disco(g, 0, -97, 13, '#39435f'); disco(g, 0, -97, 11, '#8ff6ff'); g.save(); g.beginPath(); g.arc(0, -97, 11, 0, 7); g.clip(); g.translate(0, -82); g.scale(.86, .86); galLisa(g, 0, 0, 1); g.restore(); } },
    () => { placaR(g, -20, -147, 40, 33, 2, c('#eef2f8')); placaR(g, -20, -119, 40, 4, 0, c('#ff9d2e')); luz(8, -147, 12, 33); if (!cor) [['#ffd84a', -11], ['#8ff6ff', 0], ['#ff8a3c', 11]].forEach(([v, a]) => { disco(g, a, -132, 5.2, '#39435f'); disco(g, a, -132, 3.8, v); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(a - 2.2, -134.6, 1.6, 2); }); },
    () => { g.fillStyle = c('#ff9d2e'); g.beginPath(); g.moveTo(-20, -145); g.quadraticCurveTo(-18, -176, 0, -192); g.quadraticCurveTo(18, -176, 20, -145); g.closePath(); g.fill(); if (!cor) { g.fillStyle = 'rgba(38,49,79,.16)'; g.beginPath(); g.moveTo(8, -145); g.quadraticCurveTo(9, -176, 0, -192); g.quadraticCurveTo(18, -176, 20, -145); g.closePath(); g.fill(); } placaR(g, -20, -150, 40, 5, 0, c('#ffffff')); tubo(g, 0, -190, 0, -202, 1.6, c('#8c98ad')); disco(g, 0, -203, 2.4, c('#e2382f')); }];
  g.save(); g.translate(x, y); g.scale(s, s); for (let i = de; i < ate; i++) P[i](); g.restore();
}
const spPadL = () => peca(200, 130, 100, 64, [.2, .2], b => { const g = b.g, x = 100, y = 64; disco(g, x, y + 5, 70, '#39435f', 35); disco(g, x, y, 70, '#dfe6f1', 35); disco(g, x, y, 63, '#39435f', 31.5); g.save(); g.translate(x, y); g.scale(1, .5); g.strokeStyle = '#ffd84a'; g.lineWidth = 6; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(0, 0, 57, i * .3927, i * .3927 + .22); g.stroke(); } g.restore(); disco(g, x, y, 42, '#5b677f', 21); disco(g, x, y, 34, '#c9ced9', 17); for (const [a, c, r] of [[-15, -4, 6], [12, 5, 7], [14, -7, 4], [-4, 9, 4]]) disco(g, x + a, y + c, r, '#9aa1b3', r / 2); });
const artNave = () => { if (!A.naveC || A.naveC.n !== NIT) A.naveC = { n: NIT, pad: spPadL(), fan: peca(100, 216, 50, 210, [.2, .2], b => desNave(b.g, 50, 210, 1, 0, 5, '#8ff0ff')), partes: RUMO.partes.map((_, i) => peca(100, 216, 50, 210, [.2, .2], b => desNave(b.g, 50, 210, 1, i, i + 1))) }; return A.naveC; };
/* torre de serviço: cresce com a obra */
function desTorreN(x, y, n) {
  const h = 34 + n * 34, a = x - 58, b = x - 44; for (let i = 0; i * 12 < h; i++) { const z = y - 4 - i * 12, t = Math.max(y - 4 - h, z - 12); tubo(g, a, z, b, t, 1.4, '#c98a1c'); tubo(g, b, z, a, t, 1.4, '#c98a1c'); } for (const c of [a, b]) tubo(g, c, y - 4, c, y - 4 - h, 2.8, '#ffb52e'); tubo(g, a - 3, y - 4 - h, x - 24, y - 4 - h, 3, '#ffb52e'); disco(g, a, y - 8 - h, 2.6, (S.t * 2 | 0) % 2 ? '#ff4d42' : '#7d1f2a');
}
function desFogueteLua(bota) {
  const [bx, by] = RUMO.base, q = iso(bx, by), X = cx(q[0]), Y = cy(q[1]), V = NAVL, voa_ = V.est === 'sobe'; if (Math.abs(X - W / 2) > W / 2 + 130 || Y < -130 || (!voa_ && Y > H + 260)) return; const M = artNave(), n = partesR(), calma = calmo.matches, obra = S.lab.nave || obraR().pago > 0;
  bota(bx + by - 3.6, () => poe(M.pad, q[0] - cam.x, q[1] - cam.y)); if (obra) bota(bx + by - .4, () => desTorreN(X, Y, n));
  bota(bx + by + .1, () => {
    const e = iso(eu.x, eu.y), tras = eu.x + eu.y < bx + by && Math.abs(cx(e[0]) - X) < 44 && Y - cy(e[1]) < 200, y = Y - 5 - V.z + (V.est === 'conta' && !calma ? Math.sin(S.t * 60) * .9 : 0);
    if (n < 5) { const f = g.createLinearGradient(0, Y - 190, 0, Y); f.addColorStop(0, 'rgba(95,230,255,0)'); f.addColorStop(1, 'rgba(95,230,255,.42)'); tri(g, [[X - 62, Y - 190], [X + 62, Y - 190], [X + 36, Y], [X - 36, Y]], f); g.globalAlpha = calma ? .4 : .38 + Math.sin(S.t * 2.2) * .07; poe(M.fan, X, y); g.globalAlpha = 1; if (!calma) { const u = S.t * .35 % 1; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X - 38, Y - 8 - u * 180, 76, 1.4); } }
    if (V.est === 'conta') for (let i = 0; i < 9; i++) circ(X + Math.sin(i * 2.4 + S.t * 9) * (22 + V.t * 16), Y - 2 + Math.cos(i * 3) * 9, 6 + V.t * 4, '#ffffff', .6); if (voa_) { elipse(X, Y, 26, '#261832', .2); for (const a of [-13, 13, 0]) fogoF(X + a, y - 1, 1.7); }
    if (tras && !voa_) g.globalAlpha = .45; for (let i = 0; i < n; i++) poe(M.partes[i], X, y); g.globalAlpha = 1;
  });
}
function rotuloRumo() {
  if (NAVL.est || dist(eu, { x: RUMO.base[0], y: RUMO.base[1] }) > 9) return; const R_ = rumo(), t0 = { missoes: 'Rumo às estrelas ' + R_.feitas + '/' + R_.M.length, obra: '$' + dinheiro(R_.tem) + ' / $2B', embarque: 'Embarcar!' }[R_.fase], t = podeLua() ? textoIda() : t0; if (!t) return; const q = iso(...RUMO.base, 216);
  rot(cx(q[0]), Math.max(cy(q[1]), 150 / zoom), () => { const b = balao(0, 0, larg(t) + 28, 21, '#ffd84a'); icone('nave', b[0] + 11, b[1] + 11); escreve(g, t, b[0] + 21, b[1] + 4.5, TINTA); }, MIUDO);
}
