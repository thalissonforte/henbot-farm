/* Henbot Farm — a abdução: o jogador pilota o disco num pasto da Terra, à noite. Parar em cima de uma vaca faz ela subir, mas elas percebem o disco e correm: as raras correm mais.
   No facho, a vaca ainda se arrasta para um lado: é preciso ir junto, ou ter um facho forte. Só a primeira viagem não tem isso.
   Acaba quando o disco enche ou o tempo termina. Nada se perde: a granja lunar continua trabalhando enquanto isso. */
'use strict';
const ABD = { on: false, t: 0, x: 9, y: 9, alvo: null, vacas: [], pegas: [], fim: 0, T: 20, raio: 1.35, alto: 54, ve: 3.3, sobe: 22, corre: [3.4, 3.7, 4, 4.8, 5.6], puxa: [1, 1.1, 1.2, 1.5, 1.8] };
function comecaAbd() {
  Object.assign(ABD, { on: true, t: 0, x: 10, y: 10, alvo: null, vacas: [], pegas: [], fim: 0 }); for (let i = 0; i < 10; i++) { let x, y; do { x = sorte(2.5, 17.5); y = sorte(2.5, 17.5); } while (Math.hypot(x - 10, y - 10) < 2.6); ABD.vacas.push({ tp: sorteiaVaca(), x, y, z: 0, ax: x, ay: y, para: sorte(0, 2), t: sorte(0, 9), esp: i % 2, foge: 0 }); }
  EL.rota = null; toque = null; entrada = { x: 0, y: 0 }; fecha(); $('baixo').hidden = true; $('faixa').hidden = true; som('feito');
}
function andaAbd(dt) {
  const A_ = ABD; A_.t += dt; if (A_.fim) { A_.fim += dt; if (A_.fim > 1.5) terminaAbd(); return; }
  let vx = entrada.x / 2 + entrada.y, vy = -entrada.x / 2 + entrada.y, m = Math.hypot(vx, vy), v = valL('lmotor') * Math.min(1, Math.hypot(entrada.x, entrada.y)); if (m > .01) { A_.alvo = null; vx /= m; vy /= m; } else if (A_.alvo) { vx = A_.alvo.x - A_.x; vy = A_.alvo.y - A_.y; m = Math.hypot(vx, vy); v = Math.min(valL('lmotor'), m / dt); if (m < .05) { A_.alvo = null; v = 0; } else { vx /= m; vy /= m; } } else v = 0;
  A_.x = lim(A_.x + vx * v * dt, 1, A_.T - 1); A_.y = lim(A_.y + vy * v * dt, 1, A_.T - 1);
  for (const c of [...A_.vacas]) {
    c.t += dt; c.foge = Math.max(0, c.foge - dt); const d = Math.hypot(c.x - A_.x, c.y - A_.y);
    if (A_.t > .6 && d < A_.raio && A_.pegas.length < valL('lcompri')) { if (!c.z) { som('entrega'); c.rumo = Math.atan2(c.y - A_.y, c.x - A_.x) + sorte(-1, 1); } c.z += dt * A_.sobe * valL('lfacho'); if (!S.lunar.abd) { c.x += (A_.x - c.x) * Math.min(1, dt * 4); c.y += (A_.y - c.y) * Math.min(1, dt * 4); } else { const f = A_.puxa[c.tp] * dt; c.x = lim(c.x + Math.cos(c.rumo) * f, 1.2, 18.8); c.y = lim(c.y + Math.sin(c.rumo) * f, 1.2, 18.8); } if (c.z >= A_.alto - 12) { A_.vacas.splice(A_.vacas.indexOf(c), 1); A_.pegas.push(c.tp); som('compra'); for (const o of A_.vacas) if (Math.hypot(o.x - A_.x, o.y - A_.y) < 4) { o.foge = 1.6; o.para = 0; o.ax = lim(o.x + (o.x - A_.x) * 1.5, 1.5, 18.5); o.ay = lim(o.y + (o.y - A_.y) * 1.5, 1.5, 18.5); } } continue; }
    if (c.z > 0) { c.z = Math.max(0, c.z - dt * 70); if (!c.z) { c.para = 0; c.ax = sorte(2, 18); c.ay = sorte(2, 18); c.foge = .8; } continue; }
    /* viu o disco chegando: corre para longe por um instante, cansa e só depois pode correr de novo */
    c.cansa = Math.max(0, (c.cansa || 0) - dt); if (A_.t > 1 && d < A_.ve && !c.cansa && A_.pegas.length < valL('lcompri')) { const a = Math.atan2(c.y - A_.y, c.x - A_.x) + sorte(-.7, .7); c.foge = .8; c.cansa = sorte(2, 3.2); c.para = 0; c.ax = lim(c.x + Math.cos(a) * 5, 1.5, 18.5); c.ay = lim(c.y + Math.sin(a) * 5, 1.5, 18.5); }
    if (c.para > 0) { c.para -= dt; continue; } const e = Math.hypot(c.ax - c.x, c.ay - c.y); if (e < .15) { c.para = sorte(1, 3.5); c.ax = lim(c.x + sorte(-3, 3), 1.5, 18.5); c.ay = lim(c.y + sorte(-3, 3), 1.5, 18.5); continue; } const p = Math.min(1, dt * (c.foge ? A_.corre[c.tp] : .8) / e); c.x += (c.ax - c.x) * p; c.y += (c.ay - c.y) * p; const s = (c.ax - c.x) - (c.ay - c.y); if (Math.abs(s) > .1) c.esp = s > 0 ? 1 : 0;
  }
  if (A_.t >= valL('ltempo') || A_.pegas.length >= valL('lcompri') || !A_.vacas.length) { A_.fim = .01; som('feito'); }
}
function terminaAbd() { ABD.on = false; $('baixo').hidden = false; entrada = { x: 0, y: 0 }; toque = null; BL.centro = false; ABD.pegas.forEach((tp, i) => { chegaVaca(tp, false, i * 42); }); if (ABD.pegas.length) som('lugar'); salva(); if (!ABD.pegas.length) dizL(...LB.disco, 50, 'Nenhuma desta vez', '#ffffff'); }
const tocaAbd = (x, y) => { ABD.alvo = { x: lim(x, 1, ABD.T - 1), y: lim(y, 1, ABD.T - 1) }; };
/* a Lua segue sozinha durante o voo, sem ouvir os controles */
function luaSozinha(dt) { const e = entrada; entrada = { x: 0, y: 0 }; atualizaLua(dt); entrada = e; }
/* ---------- desenho ---------- */
let pinA = null;
function desAbd() {
  const A_ = ABD, T = A_.T, calma = calmo.matches, sobe = A_.fim ? Math.pow(A_.fim / 1.5, 2) * 300 : Math.pow(1 - Math.min(1, A_.t / .6), 2) * 200, p = iso(A_.x, A_.y); cam.x = enc(p[0] - W / 2); cam.y = enc(p[1] - H * .54); g.imageSmoothingEnabled = false; g.fillStyle = '#1d4a45'; g.fillRect(0, 0, W, H);
  /* pasto, cerca e árvores em volta */
  for (let i = 0; i < 90; i++) { const [X, Y] = PL(rui(i, 71) * 34 - 7, rui(i, 72) * 34 - 7); if (X > -30 && X < W + 30 && Y > -20 && Y < H + 20) disco(g, X, Y, 12 + rui(i, 73) * 26, 'rgba(12,44,48,.28)', 5 + rui(i, 73) * 11); }
  tri(g, [PL(0, 0), PL(T, 0), PL(T, T), PL(0, T)], '#2f7a55'); for (let i = 0; i < T; i += 4) tri(g, [PL(i, 0), PL(i + 2, 0), PL(i + 2, T), PL(i, T)], 'rgba(255,255,255,.035)'); for (let i = 0; i < 120; i++) { const [X, Y] = PL(rui(i, 74) * T, rui(i, 75) * T); g.fillStyle = i % 9 ? '#235f45' : '#cfe6a0'; g.fillRect(X, Y - 3, 1.6, 4); g.fillRect(X + 2.4, Y - 2, 1.6, 3); }
  const q0 = PL(A_.x, A_.y), brilho = g.createRadialGradient(q0[0], q0[1] * 2, 0, q0[0], q0[1] * 2, 90); brilho.addColorStop(0, 'rgba(190,255,235,.55)'); brilho.addColorStop(.35, 'rgba(143,246,255,.28)'); brilho.addColorStop(1, 'rgba(143,246,255,0)'); g.save(); g.scale(1, .5); g.fillStyle = brilho; g.beginPath(); g.arc(q0[0], q0[1] * 2, 90, 0, 7); g.fill(); g.restore();
  g.strokeStyle = '#d7fff2'; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.beginPath(); g.ellipse(q0[0], q0[1], A_.raio * LARG, A_.raio * LARG / 2, 0, 0, 7); g.stroke(); g.setLineDash([]);
  const F = [], bota = (k_, f) => F.push({ k: k_, f }); if (!pinA) pinA = [0, 1, 2].map(pinheiro);
  const cerca_ = (a, b, c, d, k_) => bota(k_, () => { for (const z of [6, 12]) { g.strokeStyle = '#8b6a45'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(...PL(a, b, z)); g.lineTo(...PL(c, d, z)); g.stroke(); } const [X, Y] = PL(a, b); g.fillStyle = '#6d5236'; g.fillRect(X - 2, Y - 16, 4, 17); }); for (let i = 0; i < T; i += 2) { cerca_(i, 0, i + 2, 0, i); cerca_(0, i, 0, i + 2, i); cerca_(T, i, T, i + 2, T + i + 1); cerca_(i, T, i + 2, T, T + i + 1); }
  for (let i = 0; i < 34; i++) { const l = i % 4, a = rui(i, 76) * (T + 8) - 4, f = 1.6 + rui(i, 77) * 5, [x, y] = [[a, -f], [-f, a], [T + f, a], [a, T + f]][l], [X, Y] = PL(x, y); if (Math.hypot(x + 4, y - 7) > 4 && X > -40 && X < W + 40 && Y > -10 && Y < H + 70) bota(x + y, () => poe(pinA[i % 3], X, Y)); }
  bota(3.4, () => desCeleiro(-4, 7));
  for (const c of A_.vacas) bota(c.x + c.y, () => { const [X, Y] = PL(c.x, c.y), z = Math.min(c.z, A_.alto - 12); disco(g, X, Y, 15 - z * .1, 'rgba(8,20,30,.35)', 6 - z * .04); desVaca(c.tp, X, Y - z, c.z ? (c.t * 10 | 0) % 2 : c.para > 0 ? 0 : (c.t * (c.foge ? 11 : 5) | 0) % 2, c.esp, 0, c.z && !calma ? Math.sin(c.t * 7) * .16 : 0); if (VACAS[c.tp].m > 2 && !c.z) brilhoL(X, Y - 14, 26, .35); if (c.foge > .5) escreve(g, '!', X, Y - 46, '#ffe27a', LT, .5, TINTA); });
  bota(A_.x + A_.y + 1.4, () => { const [X, Y] = q0, v = Y - A_.alto - sobe + (calma ? 0 : Math.sin(A_.t * 3) * 2); if (!A_.fim) { const q = g.createLinearGradient(0, v, 0, Y); q.addColorStop(0, 'rgba(215,255,240,.6)'); q.addColorStop(1, 'rgba(143,246,255,.12)'); tri(g, [[X - 14, v + 5], [X + 14, v + 5], [X + A_.raio * LARG, Y], [X - A_.raio * LARG, Y]], q); } desPires(X, v, A_.t, 'eu', 1.15); });
  F.sort((a, b) => a.k - b.k); for (const f of F) f.f();
  if (A_.alvo) { const [X, Y] = PL(A_.alvo.x, A_.alvo.y); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, 10, 5, 0, 0, 7); g.stroke(); }
  /* quantas já subiram e quanto tempo falta */
  const n = valL('lcompri'), l = Math.max(92, n * 26 + 12), X = W / 2, Y = 52 * Q; g.save(); g.translate(X, Y); g.scale(Q, Q); quadro(-l / 2, 0, l, 36, '#171536', '#a9a4ff'); for (let i = 0; i < n; i++) { g.globalAlpha = A_.pegas[i] === undefined ? .28 : 1; ICL['vaca' + (A_.pegas[i] || 0)]((i - (n - 1) / 2) * 26, 13); } g.globalAlpha = 1; g.fillStyle = '#2f2b5c'; g.fillRect(-l / 2 + 7, 26, l - 14, 4); g.fillStyle = '#59e6ff'; g.fillRect(-l / 2 + 7, 26, (l - 14) * lim(1 - A_.t / valL('ltempo'), 0, 1), 4); g.restore();
  if (!S.lunar.abd && !A_.pegas.length && A_.t > .8 && !A_.fim) { const c = A_.vacas.reduce((a, b) => dist(b, A_) < dist(a, A_) ? b : a), [a, b] = PL(c.x, c.y, 34); if (dist(c, A_) > A_.raio) rot(a, b, () => { const s = 'Pare em cima', w = larg(s) + 14, q = balao(0, 0, w, 21, '#ffd84a'); escreve(g, s, q[0] + 7, q[1] + 4.5, TINTA); }); }
  desDedo(); const f = Math.max(1 - A_.t / .45, A_.fim ? (A_.fim - .9) / .5 : 0); if (f > 0) { g.globalAlpha = Math.min(1, f); g.fillStyle = '#0b0f26'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
function desCeleiro(x, y) { const [X, Y] = PL(x, y); caixaL(x, y, 0, 1.8, 1.5, 0, 34, '#a83c34'); const a = PL(x - 1.9, y - 1.6, 34), b = PL(x + 1.9, y - 1.6, 34), c = PL(x + 1.9, y + 1.6, 34), d = PL(x - 1.9, y + 1.6, 34), e = PL(x - 1.9, y, 58), h = PL(x + 1.9, y, 58); tri(g, [a, b, h, e], '#4c5470'); tri(g, [b, c, h], '#a83c34'); tri(g, [d, c, h, e], '#66708f'); const p = (u, z) => PL(x + 1.8, y + u, z); tri(g, [p(-.7, 0), p(.7, 0), p(.7, 22), p(-.7, 22)], '#ffffff'); tri(g, [p(-.55, 0), p(.55, 0), p(.55, 20), p(-.55, 20)], '#7a2a25'); disco(g, ...p(0, 40), 4, '#ffe27a', 5); }
