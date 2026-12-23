/* Henbot Farm — o que cada funcionário faz: anda até a tarefa, usa a ferramenta e mexe nas coisas. Passar perto anima a pessoa. */
'use strict';
const ondeEsta = p => S.bots.find(b => b.p === p) || p;
const levaMax = p => 4 + nivF('caminhao') * 2;
const vaiA = (p, x, y) => { p.cam = caminho(p, { x, y }); };
/* anda pelo caminho. devolve true quando chegou */
function segue(p, dt, v) {
  while (p.cam && p.cam.length && dist(p.cam[0], p) < .1) p.cam.shift(); if (!p.cam || !p.cam.length) { p.passo = 0; return true; }
  const a = p.cam[0], d = dist(a, p), q = Math.min(1, dt * v / d), sx = (a.x - p.x) - (a.y - p.y), sy = a.x - p.x + a.y - p.y; p.x += (a.x - p.x) * q; p.y += (a.y - p.y) * q; if (Math.abs(sx) > .05) p.esp = sx > 0; if (Math.abs(sy) > .05) p.face = sy >= 0 ? 'f' : 'c'; p.passo += dt * 9; return false;
}
const faisca = (x, y, z, n, cores) => { for (let i = 0; i < n; i++) S.txt.push({ x, y, z, v: .35, po: 3, cor: cores[Math.random() * cores.length | 0], dx: sorte(-46, 46), dz: sorte(20, 70), gira: 1 }); };
const TAREFA = {
  /* joga milho para as galinhas, e elas pulam */
  galinhas(p, dt) {
    if (p.usa > 0) { p.usa -= dt; p.golpe -= dt; if (p.golpe <= 0) { p.golpe = .42; const L = S.hen.filter(a => S.poleiro ? a.em && Math.abs(a.x - p.x) < 3 : dist(a, p) < 3.4), a = L[Math.random() * L.length | 0]; if (a) { const v = a.em ? vaga(a.vaga) : { x: a.x, y: a.y, z: 0 }; for (let i = 0; i < 4; i++) voa(A.milho, pos(p.x, p.y, 26), pos(v.x + sorte(-.4, .4), v.y + sorte(-.3, .3), v.z), i ? null : () => { a.pula = .4; }, .3 + i * .05, 22); } } p.faz = 'Dando milho às galinhas'; return; }
    if (!p.alvo) { const a = S.hen[Math.random() * S.hen.length | 0]; if (S.poleiro) vaiA(p, sorte(3, 13), -4.7); else if (a) vaiA(p, lim(a.x + 1, 2, 14), lim(a.y + 1, 5, 12.5)); p.alvo = 1; } p.faz = 'Buscando milho'; if (segue(p, dt, 3.4)) { p.alvo = null; p.usa = sorte(2.4, 3.6); p.golpe = .2; if (S.poleiro) p.face = 'c'; }
  },
  /* atende: cada ovo vendido passa pela mão dele */
  balcao(p, dt) {
    const c = S.cli.find(q => !q.vai && q.ok); p.golpe = Math.max(0, (p.golpe || 0) - dt); p.usa = p.golpe > 0 ? .1 : 0; p.faz = c ? 'Atendendo um cliente' : 'Limpando o balcão';
    if (c ? Math.abs(p.x - 12.3) > .3 && !p.alvo : !p.alvo && (p.t -= dt) <= 0) { vaiA(p, c ? 12.3 : sorte(12, 12.6), 14.3); p.alvo = 1; p.t = sorte(1.4, 2.6); } if (p.alvo) { if (segue(p, dt, 3.6)) p.alvo = null; } else { p.passo = 0; p.face = 'f'; p.esp = false; if (!c) p.usa = .1; }
  },
  /* conserta a incubadora que está chocando */
  fabrica(p, dt) {
    if (p.usa > 0) { p.usa -= dt; p.golpe -= dt; if (p.golpe <= 0) { p.golpe = .36; const i = LUG.incub[p.onde]; S.incub[p.onde].bate = .16; faisca(i.x + 1.5, i.y + 2.5, 12, 5, ['#ffd84a', '#ffffff', '#ff9d2e']); } p.faz = 'Ajustando a incubadora ' + (p.onde + 1); return; }
    if (!p.alvo) { p.onde = ((p.onde || 0) + 1) % S.incub.length; vaiA(p, LUG.incub[p.onde].x + 1.45, 4.25); p.alvo = 1; } p.faz = 'Indo à incubadora ' + (p.onde + 1); if (segue(p, dt, 3.4)) { p.alvo = null; p.usa = sorte(3, 4.4); p.golpe = .2; p.face = 'c'; p.esp = true; }
  },
  /* passa de vitrine em vitrine e repõe o que o próximo ônibus quer, até a metade */
  cidade(p, dt) { const C = S.cidade, v = CID.vit[p.onde || C.quer]; if (p.usa > 0) { p.usa -= dt; if (p.usa <= 0 && C[p.onde] < Math.min(precisaB(), val('prat')) / 2) { C[p.onde] += 2; for (let i = 0; i < 2; i++) voa(p.onde === 'ovo' ? A.chip : A.pinto, pos(44.6, 16.2, 14), pos(v.x + sorte(.4, 2.6), v.y + .6, 16), null, .5 + i * .1, 40); } p.faz = 'Repondo a vitrine'; return; } if (!p.alvo) { p.onde = Math.random() < .75 ? C.quer : 'ovo'; const w = CID.vit[p.onde]; vaiA(p, w.x + sorte(.5, 2.7), w.y - .8); p.alvo = 1; } p.faz = 'Indo à vitrine'; if (segue(p, dt, 3.4)) { p.alvo = null; p.usa = sorte(2, 3); p.face = 'f'; } },
  /* anota no balcão e leva parte da encomenda */
  heli(p, dt) { const E = S.heli.enc; if (p.usa > 0) { p.usa -= dt; p.faz = E ? 'Separando a encomenda' : 'Anotando pedidos'; if (p.usa <= 0 && E) { const q = E.ovo >= E.pint ? 'ovo' : 'pint'; for (let i = 0; i < 2 && E[q] > 1; i++) poeNaCarga(q, p.x, p.y); } return; } if (!p.alvo) { if (E) vaiA(p, sorte(-3.4, -3), sorte(-7.6, -4.4)); else vaiA(p, sorte(-8, -4), -1.8); p.alvo = 1; } p.faz = 'A caminho'; if (segue(p, dt, 3.4)) { p.alvo = null; p.usa = sorte(1.8, 2.6); p.face = 'c'; p.esp = !!E; } },
  /* leva dados da bandeja ao tanque, e com o vigia deixa quatro para o jogador. o lançamento e as ordens ficam para o jogador */
  data(p, dt) {
    const D = S.data, v = 3.2 * (1 + nivF('data') * .15) * (p.anima > 0 ? 1.4 : 1); if (p.usa > 0) { p.usa -= dt; return; } p.dados = p.dados || 0;
    if (p.dados) { if (p.alvo !== 'tan') { p.alvo = 'tan'; vaiA(p, 43.3, -7.6); } p.faz = 'Levando dados aos foguetes'; if (!segue(p, dt, v)) return; p.face = 'f'; p.esp = true; const n = NAVE.est || parou('fog') ? 0 : Math.min(p.dados, custoT() - D.tan); if (!n) { p.faz = NAVE.est ? 'Vendo o foguete subir' : 'Esperando você lançar'; return; } for (let i = 0; i < n; i++) voa(A.dado, pos(p.x, p.y, 34), pos(DAT.base[0] - 1.9, DAT.base[1] + .6, 24), null, .24 + i * .05, 18); D.tan += n; p.dados -= n; p.usa = .4; return; }
    if (p.alvo !== 'pega') { p.alvo = 'pega'; vaiA(p, 38.6, -14.4); } p.faz = 'Esperando dados'; if (!segue(p, dt, v)) return; p.face = 'c'; p.esp = false; const n = Math.min(D.est - (D.ops ? 4 : 0), 2 + nivF('data')); if (n < 2) return; for (let i = 0; i < n; i++) voa(A.dado, pos(...lugarDado(D.est - 1 - i)), pos(p.x, p.y, 34), null, .2 + i * .05, 16); D.est -= n; p.dados = n; p.usa = .4;
  },
  /* estuda na bancada e coloca um dado na cápsula de tempos em tempos. a fusão fica para o jogador */
  lab(p, dt) {
    const L = S.lab, [x, y] = LAB.cientista; if (!p.alvo) { p.alvo = 1; vaiA(p, x, y); } p.faz = 'Indo à bancada'; if (!segue(p, dt, 3.4)) return; p.face = 'c'; p.esp = false; p.usa = 0; if (L.tan >= custoC() || FUS.est) { p.faz = 'Esperando a sua fusão'; return; }
    p.faz = 'Estudando os ovos'; p.usa = .1; p.estuda = (p.estuda || 0) + dt * (1 + nivF('lab') * .3) * (p.anima > 0 ? 2 : 1); if (p.estuda >= LAB.estuda) { p.estuda = 0; L.tan++; voa(A.dado, pos(p.x, p.y, 34), pos(...LAB.cap, 40), null, .5, 30); }
  },
  /* carrega pintinhos de verdade, da incubadora ao caminhão */
  caminhao(p, dt) {
    const v = 3.6 * (1 + nivF('caminhao') * .12) * (p.anima > 0 ? 1.5 : 1); p.leva = p.leva || 0;
    if (p.leva) { p.faz = 'Levando ' + p.leva + ' pintinhos'; if (p.alvo !== 'doca') { vaiA(p, 21.6, 12.7); p.alvo = 'doca'; } if (segue(p, dt, v)) { p.face = 'f'; const c = naDoca(); if (!c) { p.faz = 'Esperando o caminhão'; return; } const n = Math.min(p.leva, val('bau') - c.n); for (let i = 0; i < n; i++) voa(A.pinto, pos(p.x, p.y, 34), pos(...doBau()), null, .24 + i * .03, 26); p.leva -= n; carrega(n); if (!p.leva) p.alvo = null; } return; }
    const i = S.incub.reduce((m, I, j) => I.pr > S.incub[m].pr ? j : m, 0), z = LUG.sai(i); if (!p.alvo || p.alvo === 'doca' || (p.onde !== i && !S.incub[p.onde || 0].pr)) { p.onde = i; p.alvo = 'inc'; vaiA(p, z.x + z.w / 2, z.y + z.h + .1); } p.faz = 'Esperando pintinhos';
    if (segue(p, dt, v)) { p.face = 'c'; const I = S.incub[p.onde]; if (I.pr >= Math.min(levaMax(p), 3)) { const n = quantoLeva(p.onde, levaMax(p)), f = prontoEm(p.onde); for (let k = 0; k < n; k++) voa(A.pinto, pos(...f(I.pr - 1 - k)), pos(p.x, p.y, 34), null, .2 + k * .03, 20); I.pr -= n; p.leva = n; } }
  }
};
/* passar perto anima a pessoa: rende em dobro por um tempo e depois descansa. sem aviso na tela, só o brilho */
const ANIMA = { dura: 30, descansa: 90 };
function ajuda(dt) {
  for (const p of S.pess) {
    p.anima = Math.max(0, (p.anima || 0) - dt); p.cansa = Math.max(0, (p.cansa || 0) - dt); if (!p.posto) continue; const q = ondeEsta(p);
    if (p.anima > 0) { if (Math.random() < dt * 5) S.txt.push({ x: q.x + sorte(-.5, .5), y: q.y + sorte(-.5, .5), z: sorte(10, 50), v: .1, po: 2 }); continue; }
    if (!p.cansa && !p.via.length && dist(q, eu) < 1.9) { p.anima = ANIMA.dura; p.cansa = ANIMA.dura + ANIMA.descansa; S.ajudas++; festa(q.x, q.y, 14); }
  }
}

/* ---------- ferramentas na mão ---------- */
const COR_F = ['#8c98ad', '#3fa9e0', '#a98bff', '#ffc52e'];
/* x,y = mão; s = lado (1 direita, -1 esquerda); a = 0 a 1, quanto do golpe já foi */
function desFerr(g, t, n, x, y, s, a) {
  const c = COR_F[n], C2 = esc(c, .3); g.save(); g.translate(x, y); g.scale(s, 1); g.lineCap = 'round';
  if (t === 'galinhas') { g.rotate(-a * .7); g.strokeStyle = '#5b677f'; g.lineWidth = 1.1; g.beginPath(); g.arc(1, 0, 5.4, Math.PI, 0); g.stroke(); tri(g, [[-5.4, 0], [7.4, 0], [5.6, 10], [-3.6, 10]], c); tri(g, [[2, 0], [7.4, 0], [5.6, 10], [2, 10]], C2); disco(g, 1, 0, 6.4, '#ffd23f', 2.4); disco(g, 0, -.8, 3.4, '#ffe88a', 1.3); }
  if (t === 'coleta') { g.rotate(-.5 + a); tubo(g, -3, 6, 7, -16, 2, '#b57a40'); g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.ellipse(9.5, -21, 7, 5.4, .5, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); }
  if (t === 'balcao') { g.rotate(-.1 - a * .3); if (a > 0) { g.globalAlpha = .6; tri(g, [[8, -3], [24, 3], [20, 12]], n > 1 ? '#7dff8f' : '#ff5b4d'); g.globalAlpha = 1; } placaR(g, -1, -6, 11, 5.4, 1.8, c); placaR(g, 0, -2, 4, 8, 1.4, C2); disco(g, 9.6, -3.4, 1.7, '#ff4d42', 2); }
  if (t === 'fabrica') { g.rotate(.9 - a * 1.7); tubo(g, 0, 3, 3, -15, 2.6, n ? '#b57a40' : c); if (n) { placaR(g, -4, -20, 14, 6.6, 1.4, c); placaR(g, 7, -20, 3.4, 6.6, .8, C2); if (n > 1) disco(g, 2, -16.6, 1.6, '#ffffff'); } else { disco(g, 3.4, -17.5, 4.6, c); tri(g, [[1.4, -23], [5.8, -23], [3.6, -17.4]], '#ffffff'); } }
  if (t === 'caminhao') { tubo(g, 1, -9, 7, 13, 1.9, c); tubo(g, 7, 13, 14, 13, 1.9, C2); tubo(g, -1, -9, 3, -9, 1.9, '#39435f'); disco(g, 6, 14.6, 3.2, '#23202e'); disco(g, 6, 14.6, 1.3, c); }
  if (t === 'cidade') { g.rotate(.5 - a * .9); tubo(g, 0, 5, 2, -6, 1.8, '#b57a40'); bola(g, 3, -11, 5.4, c, 7); bola(g, 1.6, -13, 2.2, cla(c, .4), 3); }
  if (t === 'heli') { placaR(g, 0, -9, 11, 14, 1.4, '#7d4c22'); placaR(g, 1.2, -7, 8.6, 11, .8, '#ffffff'); g.fillStyle = c; for (const y of [-5, -2.4, .2]) g.fillRect(2.4, y, 6.2, 1.2); placaR(g, 3.4, -10.2, 4.2, 2.6, .8, C2); }
  if (t === 'data') { g.strokeStyle = '#39435f'; g.lineWidth = 1.6; g.beginPath(); g.arc(3, 1, 3, Math.PI, 0); g.stroke(); placaR(g, -5, 1, 16, 10.5, 1.6, c); placaR(g, 5, 1, 6, 10.5, 1.4, C2); g.fillStyle = '#3fe08f'; g.fillRect(-2.4, 4.4, 4, 4); }
  if (t === 'lab') { g.rotate(-.3 - a * .5); tubo(g, 0, 4, 4, -5, 2.2, '#39435f'); disco(g, 7, -10, 6.4, c); disco(g, 7, -10, 4.8, '#c9f6ff'); disco(g, 5.4, -11.6, 1.5, '#ffffff'); if (n) disco(g, 12, -4.6, 2.6, C2); }
  if (t === 'pano') { placaR(g, -2 + Math.sin(a * 6.3) * 4, 4, 9, 4, 1.4, '#ffffff'); }
  if (t === 'pa') { g.rotate(.5 - a * 1.3); tubo(g, -2, 8, 6, -8, 2, '#b57a40'); placaR(g, 2.6, -18, 8, 10, 2.6, '#aab4c8'); }
  g.restore();
}
/* boneco com ferramenta: braços à frente e o golpe acompanhando a tarefa */
function comFerr(o, B, t, n, a) {
  const q = iso(o.x, o.y), X = cx(q[0]), Y = cy(q[1]); return () => { sombra(o.x, o.y, 11); const s = o.esp ? 1 : -1, f = o.face === 'f', F = () => desFerr(g, t, n, X + s * 9, Y - altMao() + (f ? 1 : -3), s, a); if (!f) F(); poe(B[o.face + 1 + (o.passo | 0) % 4 + (o.esp ? 'm' : '')], X, Y - (a > .5 ? .8 : 0)); if (f) F(); };
}
const vai01 = (t, dur) => calmo.matches ? .5 : Math.abs(Math.sin(t * Math.PI / dur));
/* escolhe a figura de quem trabalha */
function desPessoa(p) {
  const B = roupa(p.cor, 4), o = { x: p.x, y: p.y, face: p.face, esp: p.esp, passo: (p.passo | 0) % 4 }, t = p.posto; if (!t || (t === 'caminhao' && p.leva)) return null;
  const a = p.usa > 0 ? (t === 'fabrica' ? vai01(p.golpe, .72) : t === 'galinhas' ? vai01(p.golpe, .84) : t === 'balcao' ? (p.golpe > 0 ? 1 : (S.t * .8) % 1) : t === 'cidade' ? vai01(S.t, .5) : t === 'lab' ? vai01(S.t, 1.1) : 0) : 0; return comFerr(o, B, t === 'balcao' && p.usa > 0 && !(p.golpe > 0) ? 'pano' : t, nivF(t), a);
}
