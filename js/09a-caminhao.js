/* Henbot Farm — caminhões: caminho com curvas, aceleração, fila e desenho em qualquer direção. */
'use strict';
/* pista de carga (perto da cerca) só para quem busca pintinhos; os outros passam na de fora. ninguém se cruza */
const PISTA = { carga: 22.2, fora: 24.65, doca: 17.7, parada: 23 };
const ROTA = (() => {
  const p = [], bez = (a, b, c, d, n = 40) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])); } }, L = PISTA.carga, D = PISTA.doca;
  p.push([-26, L], [12, L]); bez([12, L], [16.4, L], [15.6, D], [20, D]); p.push([26, D]); bez([26, D], [30.4, D], [29.6, L], [34, L]); p.push([78, L]);
  const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, c, total: c[c.length - 1] };
})();
function naRota(s) { const { p, c } = ROTA; let i = 1; while (i < p.length - 1 && s > c[i]) i++; const t = Math.max(0, Math.min(1, (s - c[i - 1]) / (c[i] - c[i - 1]))); return { x: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, y: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t }; }
/* o ângulo olha um pouco atrás e à frente, para a curva sair macia */
function pose(s) { const o = naRota(s), a = naRota(Math.max(0, s - 1.3)), b = naRota(Math.min(ROTA.total, s + 1.3)); return { ...o, a: Math.atan2(b.y - a.y, b.x - a.x) }; }
const S_DOCA = (() => { let s = 0; while (naRota(s).x < PISTA.parada) s += .02; return s; })(), CURVA = [ROTA.c[1] - 1, ROTA.c[ROTA.c.length - 2]];
const novoCaminhao = (s = 0, est = 'indo') => ({ s, v: est === 'doca' ? 0 : 11, n: 0, est, t: 0, pulo: 0, pitch: 0 }), naDoca = () => S.frota.find(c => c.est === 'doca');
function anda(c, dt) {
  dt *= turbo('fabrica') > 1 ? 1.35 : 1; // o turbo apressa a viagem inteira
  c.t += dt; c.pulo = Math.max(0, c.pulo - dt * 4);
  if (c.est === 'fora') { if (c.t >= val('rota') / turbo('fabrica') && !S.frota.some(o => o !== c && o.est !== 'fora' && o.s < 7)) { c.est = 'indo'; c.s = 0; c.v = 11; } return; }
  /* para na doca, e sempre atrás de quem está na frente */
  let livreAte = c.est === 'saindo' ? 1e9 : S_DOCA - c.s; for (const o of S.frota) if (o !== c && o.est !== 'fora' && o.s > c.s) livreAte = Math.min(livreAte, o.s - c.s - 5.8);
  const emCurva = c.s > CURVA[0] && c.s < CURVA[1], alvo = Math.min(emCurva ? 7 : c.s > CURVA[1] ? 20 : 12, Math.sqrt(2 * 8 * Math.max(0, livreAte))), dv = lim(alvo - c.v, -16 * dt, 7 * dt); c.v = Math.max(0, c.v + dv); c.pitch += ((dt ? dv / dt : 0) * .14 - c.pitch) * Math.min(1, dt * 7);
  c.s += Math.min(c.v * dt, Math.max(0, livreAte)); if (c.est === 'indo' && S_DOCA - c.s < .06) { c.s = S_DOCA; c.v = 0; c.est = 'doca'; c.t = 0; } if (c.s >= ROTA.total) { c.est = 'fora'; c.t = 0; }
}
/* ---------- desenho: caixas viradas para o ângulo do caminhão ---------- */
function caminhaoIso(X, Y, a, o, s = 0, z0 = 0, pitch = 0, carga = 0) {
  const C = Math.cos(a), N = Math.sin(a), P = (u, v, z) => { const q = iso(X + u * C - v * N, Y + u * N + v * C, z + z0 + u * pitch); return [q[0] - cam.x, q[1] - cam.y]; };
  const pol = (v, c) => { g.beginPath(); v.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(...p))); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = .3; g.stroke(); };
  const norm = { f: [C, N], r: [-C, -N], e: [-N, C], d: [N, -C] }, ve = l => norm[l][0] + norm[l][1] > .03, luz = (l, c) => { const [x, y] = norm[l]; return esc(c, .3 * lim(x / (Math.abs(x) + Math.abs(y)), 0, 1)); };
  /* sombra no chão */
  g.fillStyle = 'rgba(30,24,60,.24)'; g.beginPath(); [[-2.4, -1], [2.5, -1], [2.5, 1], [-2.4, 1]].forEach(([u, v], i) => { const q = iso(X + u * C - v * N + .45, Y + u * N + v * C - .1); g[i ? 'lineTo' : 'moveTo'](q[0] - cam.x, q[1] - cam.y); }); g.fill();
  /* retângulo colado numa face: p e q ao longo dela, z de baixo e de cima */
  const face = (l, p, q, z, h, c, uf = 2.3, ur = -2.3, w = .92) => { if (!ve(l)) return; const m = l === 'f' ? t => [uf, t] : l === 'r' ? t => [ur, t] : l === 'e' ? t => [t, w] : t => [t, -w]; pol([[...m(p), z], [...m(q), z], [...m(q), z + h], [...m(p), z + h]], luz(l, c)); };
  const roda = (u, l) => { if (!ve(l)) return; const w = l === 'e' ? .95 : -.95, q = P(u, w, 5.2); g.save(); g.translate(...q); g.transform(C - N, (C + N) / 2, 0, 1, 0, 0); disco(g, 0, 0, 5.4, '#1c2130'); disco(g, 0, 0, 3.1, o.f2 ? NEON : '#aeb7c8'); disco(g, 0, 0, 2.1, '#e8eef7'); g.rotate(s * 1.9 * (l === 'e' ? 1 : -1)); g.fillStyle = '#5b677f'; g.fillRect(-2.6, -.45, 5.2, .9); g.fillRect(-.45, -2.6, .9, 5.2); g.restore(); };
  const chassi = () => { for (const l of ['e', 'd']) face(l, -2.2, 2.2, 5, 4, '#2b3654'); face('r', -.86, .86, 5, 4, '#2b3654'); if (o.f2) for (const l of ['e', 'd']) face(l, -2.2, 2.2, 6, 1.3, NEON); };
  const bau = () => {
    for (const l of ['e', 'd']) face(l, -2.3, .75, 9, 32, '#f1f4fa'); face('r', -.9, .9, 9, 32, '#e6ebf4'); face('f', -.9, .9, 9, 32, '#dfe5ef', .75);
    pol([[-2.3, -.9, 41], [.75, -.9, 41], [.75, .9, 41], [-2.3, .9, 41]], '#ffffff'); if (o.f2) pol([[-2.1, -.7, 41.2], [.55, -.7, 41.2], [.55, .7, 41.2], [-2.1, .7, 41.2]], '#2d5698');
    for (const l of ['e', 'd']) if (ve(l)) {
      if (o.vidro) { face(l, -2.1, .55, 14, 21, '#1d4a6b', 0, 0, .93); face(l, -2.1, .55, 13, 1.6, NEON, 0, 0, .93); const fino = Math.abs(C - N); for (let j = 0; j < carga && fino > .22; j++) { const q = P(-1.78 + (j % 4) * .67, l === 'e' ? .94 : -.94, 15 + (j >> 2) * 10); g.save(); g.translate(...q); g.scale(.72 * Math.min(1, fino), .72); g.lineCap = 'round'; pintinho(g, S.n.pinto); g.restore(); } }
      else { face(l, -2.3, .75, 14, 5, o.cor, 0, 0, .93); const q = P(-.8, l === 'e' ? .94 : -.94, 21); g.save(); g.translate(...q); g.transform(Math.max(.25, Math.abs(C - N)), 0, 0, 1, 0, 0); desOvo(g, 0, 0, 1.35, o.f2 ? 1 : 0); g.restore(); }
    }
    if (ve('r')) { face('r', -.03, .03, 10, 29, '#aab4c6', 0, -2.31); for (const v of [-.85, .62]) face('r', v, v + .23, 10, 3, '#ff4438', 0, -2.32); }
  };
  const cabine = () => {
    const lado = (v, l) => { if (!ve(l)) return; const c = luz(l, o.cor); pol([[.85, v, 9], [2.3, v, 9], [2.3, v, 20], [1.88, v, 35], [.85, v, 35]], c); pol([[1.05, v * 1.01, 21], [2.14, v * 1.01, 21], [1.8, v * 1.01, 32], [1.05, v * 1.01, 32]], luz(l, '#28466d')); }; face('r', -.88, .88, 9, 26, o.cor, 0, .85);
    lado(.88, 'e'); lado(-.88, 'd'); pol([[.85, -.88, 35], [1.88, -.88, 35], [1.88, .88, 35], [.85, .88, 35]], cla(o.cor, .25));
    if (ve('f')) { face('f', -.88, .88, 9, 11, o.cor, 2.3); pol([[2.3, -.88, 20], [2.3, .88, 20], [1.88, .88, 35], [1.88, -.88, 35]], luz('f', '#2f5482')); pol([[2.26, -.5, 21.5], [2.26, -.2, 21.5], [1.93, .1, 33.5], [1.93, -.2, 33.5]], '#79b8de'); for (const v of [-.8, .5]) face('f', v, v + .3, 12, 3.4, '#fff6c9', 2.32); if (o.f2) face('f', -.8, .8, 16.6, 1.2, NEON, 2.32); }
  };
  chassi(); const partes = C + N > 0 ? [bau, cabine] : [cabine, bau]; for (const f of partes) f(); for (const l of ['e', 'd']) for (const u of [-1.5, 1.45]) roda(u, l);
}
