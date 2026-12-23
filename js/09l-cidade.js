/* Henbot Farm — Loja da cidade, ao lado da fábrica. Um ônibus voador avisa o que os passageiros querem, e o jogador enche a vitrine antes. */
'use strict';
const CID = {
  vit: { ovo: { x: 35.2, y: 16.1, w: 3.2, h: 1.2 }, pint: { x: 38.8, y: 16.1, w: 3.2, h: 1.2 } }, zona: { ovo: { x: 35.2, y: 14.5, w: 3.2, h: 1.5 }, pint: { x: 38.8, y: 14.5, w: 3.2, h: 1.5 } },
  pouso: { x: 41.6, y: 17.6, w: 6, h: 1.9 }, porta: [46.7, 19.7], desvio: [40.9, 19.5], voo: 2.6, espera: 34, passageiros: 8, leva: { ovo: 5, pint: 3 }, bonus: .25, parte: .22   // unidades por passageiro; bônus quando todos compram; ver segundoDe
};
const IC_P = { ovo: 'chip', pint: 'pint' }, precisaB = () => CID.passageiros * CID.leva[S.cidade.quer];
/* a loja e o heliporto fazem tudo vender por 20% a mais, cada um */
const vende = () => bonus('venda') * (S.cidade ? 1.2 : 1) * (S.heli ? 1.2 : 1) * linhaBonus(0, 1.1);
function abreCidade() { S.cidade = { ovo: 0, pint: 0, t: 30, quer: 'ovo', n: 0, bus: null, gente: [], vend: 0 }; abreLote('cidade'); }
/* ---------- vitrine e passageiros ---------- */
let tVit = 0;
function cidade(dt) {
  const C = S.cidade; tVit -= dt;
  /* o jogador enche a vitrine, só parado: quem passa na frente não perde nada */
  for (const p of ['ovo', 'pint']) if (tVit <= 0 && !eu.anda && C[p] < val('prat') && dentro(eu, CID.zona[p], .1) && (p === 'ovo' ? S.leva - S.indo > 0 : S.pint > 0)) { if (p === 'ovo') S.leva--; else S.pint--; C[p]++; tVit = .06 / val('luva'); som('entrega'); const v = CID.vit[p]; voa(p === 'ovo' ? A.chip : A.pinto, pos(eu.x, eu.y, 34), pos(v.x + sorte(.4, 2.8), v.y + .6, 16), null, .24, 22); }
  const B = C.bus; if (!B) { if (!parou('cidade') && (C.t -= dt) <= 0) C.bus = { est: 'vem', t: 0, desce: 0, ok: 0 }; return; }
  B.t += dt; if (B.est === 'vem') { if (B.t >= CID.voo) { B.est = 'para'; B.t = 0; } }
  else if (B.est === 'para') {
    if (B.desce < CID.passageiros && B.t > .5 + B.desce * .28) { const c = [...DE_FORA, 0, 3, 5, 6, 8][Math.random() * 10 | 0]; C.gente.push({ cor: c, i: B.desce++, x: CID.porta[0], y: CID.porta[1], via: [CID.desvio], est: 'vai', tem: 0, quer: CID.leva[C.quer], sp: 0, passo: 0, face: 'f', esp: false }); }
    const cansou = B.t > CID.espera; if (cansou) for (const g_ of C.gente) if (g_.est === 'fila') { g_.est = 'volta'; g_.via = [CID.desvio, CID.porta]; }
    if (B.desce >= CID.passageiros && !C.gente.length) { B.est = 'sai'; B.t = 0; if (B.ok === CID.passageiros) { const v = valorB() * CID.bonus; C.n++; ganha(v); festa(39, 17.5, 70); S.txt.push({ x: 39, y: 17.5, z: 60, v: 0, s: 'Ônibus feliz! +$' + dinheiro(v), cor: '#ffe27a', k: 1.5 }); som('feito'); ganhaXp(NIVEL.missao); } }
  } else { if (B.t >= CID.voo) { C.bus = null; C.t = val('onibus'); C.quer = Math.random() < .5 ? 'ovo' : 'pint'; } }
  /* passageiros: descem, fazem fila na vitrine certa, compram um de cada vez e voltam */
  const V = CID.vit[C.quer], fila = C.gente.filter(q => q.est === 'fila' || q.est === 'vai').sort((a, b) => a.i - b.i);
  for (const q of C.gente) {
    let al = q.via[0]; if (!al && q.est === 'vai') q.est = 'fila'; if (!al) { const j = fila.indexOf(q); al = [V.x + .9 + (C.quer === 'ovo' ? 1 : -1) * (j % 4), V.y + 1.75 + (j / 4 | 0) * 1.05]; } const d = Math.hypot(al[0] - q.x, al[1] - q.y);
    if (d < .1) { q.passo = 0; if (q.via.length) { q.via.shift(); if (!q.via.length && q.est === 'volta') q.fim = 1; } else if (fila[0] === q) { q.face = 'c'; q.esp = true; if ((q.sp -= dt) <= 0 && C[C.quer] > 0) { q.sp = .16; C[C.quer]--; q.tem++; C.vend++; somLeva(q.x, q.y); voa(C.quer === 'ovo' ? A.chip : A.pinto, pos(V.x + .5, V.y + .6, 16), pos(q.x, q.y, 24), null, .2, 14); if (q.tem >= q.quer) { B.ok++; q.est = 'volta'; q.via = [CID.desvio, CID.porta]; const v = valorB() / CID.passageiros; ganha(v, q.x, q.y, 66); xpVenda(taxaBase() * val('vitrine') / CID.passageiros); /* o nível não acelera com a equipe */ if (dist(eu, q) < 12) som('moeda'); } } } continue; }
    const m = Math.min(1, dt * 5.2 / d), sx = (al[0] - q.x) - (al[1] - q.y), sy = al[0] - q.x + al[1] - q.y; q.x += (al[0] - q.x) * m; q.y += (al[1] - q.y) * m; if (Math.abs(sx) > .05) q.esp = sx > 0; if (Math.abs(sy) > .05) q.face = sy >= 0 ? 'f' : 'c'; q.passo += dt * 9;
  }
  C.gente = C.gente.filter(q => !q.fim);
}
/* quanto vale um segundo no ônibus e na encomenda: uma parte da granja com a equipe, para o pagamento crescer junto com ela. nunca menos que a granja sem equipe */
const segundoDe = parte => Math.max(taxaBase(), intacta(taxaEquipe) * parte);
/* quanto um ônibus cheio paga. o funcionário enche a vitrine sozinho, por isso a parte é menor que a da encomenda */
const valorB = () => Math.max(2000, segundoDe(CID.parte) * val('vitrine') * linhaBonus(2, 1.25));
/* ---------- desenho ---------- */
const spVitrineC = cor => peca(110, 96, 30, 50, [3.2, 1.2], b => { b.caixa(0, 0, 3.2, 1.2, 0, 11, BR); neon(b, 0, 0, 3.2, 1.2, 8, 1.4, cor); b.T(.1, .1, 3.1, 1.1, 11.4, '#cfe9f2'); });
/* vitrine baixa, sem toldo, para o jogador aparecer atrás dela */
const spVidroC = cor => peca(110, 96, 30, 50, [3.2, 1.2], b => { b.E(0, 3.2, 1.2, 11, 8, 'rgba(180,235,250,.3)').D(3.2, 0, 1.2, 11, 8, 'rgba(120,190,215,.34)'); for (const [x, y] of [[0, 1.2], [3.2, 1.2], [3.2, 0]]) b.l([x, y, 11], [x, y, 19], '#ffffff', 1.2); b.E(0, 3.2, 1.2, 19, 1.8, cor).D(3.2, 0, 1.2, 19, 1.8, esc(cor, .2)); });
const spOnibus = () => peca(170, 140, 48, 72, [6, 1.9], b => { b.caixa(0, 0, 6, 1.9, 4, 34, '#ffc52e', { d: '#e39a12', t: '#ffe08a' }); b.E(.25, 5.7, 1.9, 19, 12, '#28466d'); for (let x = .25; x < 5.6; x += 1.09) b.p([[x + .1, 1.9, 20], [x + .4, 1.9, 20], [x + .75, 1.9, 30], [x + .45, 1.9, 30]], '#79b8de').E(x - .06, x + .06, 1.9, 19, 12, '#ffc52e'); b.E(0, 6, 1.9, 13, 2.4, '#ffffff'); b.D(6, .15, 1.75, 16, 16, '#28466d').D(6.01, .2, .7, 17, 13, '#79b8de'); for (const y of [.15, 1.45]) b.D(6.02, y, y + .3, 7, 4, '#fff6c9'); b.D(6.01, .3, 1.6, 33, 4, '#23202e'); b.E(4.7, 5.5, 1.92, 5, 25, '#1d3552').E(5.06, 5.14, 1.93, 5, 25, '#ffc52e'); b.E(.3, 5.7, 1.92, 1.6, 2.6, NEON).D(6.01, .25, 1.65, 1.6, 2.6, NEON); });
function desCidade(bota, gente) {
  const C = S.cidade; if (!A.vitC || A.vitC.n !== NIT) A.vitC = { n: NIT, ovo: [spVitrineC('#ff9d2e'), spVidroC('#ff9d2e')], pint: [spVitrineC('#ff5fd0'), spVidroC('#ff5fd0')], bus: spOnibus() };
  for (const p of ['ovo', 'pint']) { const v = CID.vit[p], q = iso(v.x, v.y); if (Math.abs(q[0] - cam.x - W / 2) < W / 2 + 90) bota(v.x + v.y + 2.2, () => { const X = q[0] - cam.x, Y = q[1] - cam.y; poe(A.vitC[p][0], X, Y); const n = Math.min(15, Math.ceil(C[p] / val('prat') * 15)); for (let j = 0; j < n; j++) { const r = iso(v.x + .35 + (j % 5) * .6, v.y + .25 + (j / 5 | 0) * .32, 11.4); poe(p === 'ovo' ? A.chip : A.pinto, r[0] - cam.x, r[1] - cam.y); } poe(A.vitC[p][1], X, Y); }); }
  for (const q of C.gente) bota(q.x + q.y, gente({ x: q.x, y: q.y, face: q.face, esp: q.esp, passo: (q.passo | 0) % 4 }, roupa(q.cor, 0), C.quer === 'ovo' ? q.tem : 0, C.quer === 'pint' ? q.tem : 0));
  /* ônibus voador: desce do alto, pousa e sobe de novo */
  const B = C.bus; if (B) { const z = CID.pouso, q = iso(z.x, z.y), u = B.est === 'para' ? 0 : B.est === 'vem' ? 1 - suave(B.t / CID.voo) : suave(B.t / CID.voo), alt = u * 330, lado_ = u * u * (B.est === 'vem' ? -260 : 300); bota(z.x + z.y + (u > .02 ? 40 : 4.6), () => { g.globalAlpha = 1 - u * .8; sombraR(z.x + lado_ / 40, z.y, 6, 1.9); g.globalAlpha = 1; poe(A.vitC.bus, q[0] - cam.x + lado_, q[1] - cam.y - 3 - alt - Math.sin(S.t * 3) * 1.1); }); }
}
const sombraR = (x, y, w, h) => { g.fillStyle = 'rgba(30,24,60,.24)'; g.beginPath(); [[0, 0], [w + .5, 0], [w + .5, h - .1], [0, h - .1]].forEach(([a, b], i) => { const q = iso(x + a, y + b); g[i ? 'lineTo' : 'moveTo'](q[0] - cam.x, q[1] - cam.y); }); g.fill(); };
/* em cima da vitrine pedida: quanto já tem e quanto o ônibus quer */
function rotulosCidade() { const C = S.cidade, v = CID.vit[C.quer], q = iso(v.x + 1.6, v.y + .6, 44), n = precisaB(), s = Math.min(C[C.quer], n) + '/' + n; if (C.bus && C.bus.est === 'sai') return; rot(cx(q[0]), cy(q[1]), () => { const ok = C[C.quer] >= n, b = balao(0, 0, 29 + larg(s), 21, ok ? '#c9ffb0' : '#ffd84a'); icone(IC_P[C.quer], b[0] + 12, b[1] + 11); escreve(g, s, b[0] + 23, b[1] + 4.5, TINTA); }, .9); }
