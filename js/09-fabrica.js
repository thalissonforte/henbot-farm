/* Henbot Farm — fase 2: incubadoras, torre, esteira, caminhão e drone. E o presente que passa voando. */
'use strict';
const novaIncub = () => { S.incub.push({ ov: 0, t: 0, pr: 0 }); };
/* leva a câmera até a novidade por um instante, para se ver funcionando */
const foca = (x, y, t = 2.4) => { S.foco = { x, y, t }; };
/* desenho do ciclo da fábrica, para a explicação */
function figFabrica() { const f = novo('div', 'evo'); [['chip', '4 ovos'], ['incub', 'Incubadora'], ['pint', '1 pintinho'], ['bau', 'Caminhão']].forEach(([ic, a], i) => { if (i) f.append(novo('i', 'seta', '→')); const d = novo('span'); d.append(selo(ic, 44, 2.3), novo('b', '', a)); f.append(d); }); f.classList.add('quatro'); return f; }
/* a fábrica soma ao que já existe: galinhas, dinheiro e melhorias continuam */
function abreFabrica() {
  S.fase = 2; modernizaLoja(); novaIncub(); S.incub[0].ov = 20; S.frota = [novoCaminhao(S_DOCA, 'doca')]; for (const a of S.hen) a.v = 1;
  pinta(); pintaMundo(); festa(14, 8, 60); festa(20, 6, 60); festa(8, 10, 40); foca(20.4, 5, 3.4);
  const conta_ = () => aviso('Como funciona a fábrica', 'Leve ovos à incubadora. Depois, leve os pintinhos ao caminhão, que vende quando enche.', 'Entendi', null, figFabrica());
  if (CENA) CENA_FIM = () => { CENA_FIM = null; conta_(); }; else conta_();
}
/* a torre já nasce trabalhando: metade das galinhas dentro, metade correndo para lá */
function abreTorre() { S.torre = 4; S.vagas = 40; S.fluxo = 3; for (let i = 0; i < 4; i++) S.corre.push({ x: 20 - i * 1.1, y: 6 + (i % 2) * .8, t: i }); festa(27.4, 3); foca(26, 5.4, 4); }
function novoDrone() { S.drones.push({ x: 29, y: 9.4, n: 0, t: 0, i: S.drones.length, alt: 150, novo: 7, volta: 1 }); festa(29, 9.4); foca(26.5, 7.5, 3.4); }
/* para onde o coletor leva: onde estiver mais vazio. -1 é o balcão */
const vaiPara = i => S.bots.reduce((a, b) => a + (b.dest === i ? b.leva : 0), 0) + S.esteira.reduce((a, e) => a + (e.i === i ? e.n : 0), 0);
/* reveza: quem acabou de ir ao balcão vai à incubadora na próxima, e o contrário, se lá estiver abaixo da metade */
function destino(b) { let m = -1, d = S.balcao / val('balcao'); const bal = d; S.incub.forEach((I, i) => { const e = (I.ov + vaiPara(i)) / R.maxIncub * .9; if (e < d || (m < 0 && b.foi === -1 && e < .5)) { d = e; m = i; } }); if (m >= 0 && b.foi >= 0 && bal < .5) m = -1; b.foi = m; return m; }
/* a esteira reveza entre as incubadoras. só pula a que estiver cheia */
function vezDaEsteira() { for (let k = 0; k < S.incub.length; k++) { const i = (S.vez + k) % S.incub.length; if (S.incub[i].ov + vaiPara(i) < R.maxIncub) { S.vez = i + 1; return i; } } return -1; }
const precoPinto = () => val('pinto'), prontoEm = i => { const z = LUG.sai(i); return n => { const [a, b, c] = MONTE[Math.min(8, n / 2 | 0)]; return [z.x + .85 + a * .5, z.y + .8 + b * .5, c]; }; };
/* monte: posições em pirâmide, para um punhado de figuras parecer uma pilha */
const MONTE = [[-.5, .5, 0], [.5, .5, 0], [.5, -.5, 0], [-.5, -.5, 0], [0, 0, 9], [-1.2, .2, 0], [.2, 1.2, 0], [1.2, -.2, 0], [0, .1, 17]];
const doBau = () => { const p = pose(S_DOCA); return [p.x - .8, p.y, 34]; };
function carrega(n) { const c = naDoca(); if (!c) return; c.n += n; c.pulo = 1; if (c.n >= val('bau')) parte(c); }
function parte(c) {
  const v = c.n * precoPinto() * vende(), [x, y] = doBau(); xpVenda(v); c.est = 'saindo'; c.t = 0; S.viagens++; S.pintos += c.n; S.txt.push({ x, y, z: 66, v: -.3, s: '+$' + dinheiro(v), cor: '#a8ff9e', k: 1.5 });
  const m = LUG.caixa, ce = S.n.cofre; for (let k = 0; k < 9; k++) S.depois.push({ t: k * .05, f: () => voa(A.nota, pos(x, y, 30), ce ? () => [cam.x + 20, cam.y + 16] : pos(m.x + 1, m.y + 1), null, .5, 40) });
  S.depois.push({ t: .5, f: () => { if (ce) { ganha(v); } else S.noCaixa2 += v; } });
}
let tP = 0, tQ = 0, somaC2 = 0;
function fabrica(dt) {
  tP -= dt; tQ -= dt; const mx = pos(eu.x, eu.y, 34);
  /* incubadoras */
  S.incub.forEach((I, i) => {
    if (I.ov >= R.ovosPorPinto && I.pr < R.maxPronto && !parou('inc' + i)) { I.t += dt * val('choco') * turbo('fabrica') / R.choco; while (I.t >= 1 && I.ov >= R.ovosPorPinto && I.pr < R.maxPronto) { I.t--; I.ov -= R.ovosPorPinto; const L = prontoEm(i)(I.pr++), p = LUG.incub[i]; voa(A.pinto, pos(p.x + 2.3, p.y + 2.4, 8), pos(...L), null, .3, 16); } } else I.t = 0;
    if (S.leva - S.indo > 0 && I.ov < R.maxIncub && tP <= 0 && dentro(eu, LUG.entra(i), .15)) { S.leva--; I.ov++; som('entrega'); tP = .06 / val('luva'); const p = LUG.incub[i]; voa(A.chip, mx, pos(p.x + 1.5, p.y + 1.2, 26), null, .26, 24); }
    if (I.pr > 0 && S.pint < capP() && tQ <= 0 && dentro(eu, LUG.sai(i), .3)) { const L = prontoEm(i)(--I.pr); S.pint++; som('pega'); tQ = .09 / val('luva'); voa(A.pinto, pos(...L), mx, null, .2, 18); }
  });
  /* caminhões: a frota cresce na loja; quem espera fica na rua */
  while (S.frota.length < val('frota')) S.frota.push({ ...novoCaminhao(), est: 'fora', t: 99 });
  for (const c of S.frota) { const a = c.est; anda(c, dt); if (c.est === 'fora' && a !== 'fora') c.n = 0; }
  const cd = naDoca(); if (cd && cd.n >= val('bau')) parte(cd);
  if (naDoca() && S.pint > 0 && tQ <= 0 && dentro(eu, LUG.doca, .15)) { S.pint--; som('entrega'); tQ = .08 / val('luva'); voa(A.pinto, mx, pos(...doBau()), null, .25, 22); carrega(1); }
  /* receber na fábrica */
  if (S.noCaixa2 > 0 && dentro(eu, LUG.caixa, .4) && (S.t * 30 | 0) % 2 === 0) { const q = Math.min(S.noCaixa2, Math.max(1, Math.ceil(S.noCaixa2 / 8))); S.noCaixa2 -= q; ganha(q); som('moeda'); somaC2 += q; voa(A.nota, pos(LUG.caixa.x + 1, LUG.caixa.y + 1, 6), mx, null, .2, 12); if (S.noCaixa2 <= 0) { S.txt.push({ x: eu.x, y: eu.y, z: 66, v: 0, s: '+$' + dinheiro(somaC2), cor: '#a8ff9e' }); somaC2 = 0; } }
  /* torre: galinhas correndo para dentro e ovos saindo pela esteira */
  for (const a of S.corre) { a.t += dt; const m = a.x < 25.6 ? { x: 26.2, y: 5.2 } : { x: 27.4, y: 4.7 }, d = dist(m, a), p = Math.min(1, dt * 6.5 / d); a.x += (m.x - a.x) * p; a.y += (m.y - a.y) * p; if (a.x > 27.2) { a.fim = 1; S.torre++; S.txt.push({ x: 27.4, y: 4.6, z: 26, v: 0, s: '+1' }); } }
  S.corre = S.corre.filter(a => !a.fim);
  if (S.torre && !parou('torre')) {
    S.fluxo = Math.min(12, S.fluxo + dt * S.torre * (1 + val('duplo')) * turbo('fabrica') / ((R.botaT[0] + R.botaT[1]) / 2 / val('racao') + .55)); const n = 2;
    /* bandejas com vários ovos, em vez de um ovo atrás do outro */
    if (S.fluxo >= n && !S.esteira.some(e => e.p < 2.6)) { const i = vezDaEsteira(), q = Math.min(9, Math.floor(S.fluxo)); if (i >= 0) { S.fluxo -= q; S.esteira.push({ p: 0, n: q, i }); } }
    for (const e of S.esteira) { e.p += dt * 5; if (e.p >= trilho(e.i).total) { e.fim = 1; S.incub[e.i].ov += e.n; } } S.esteira = S.esteira.filter(e => !e.fim);
  }
  /* drones: cada um cuida da sua incubadora e ajuda a outra quando a sua está vazia. sozinho, reveza */
  S.drones.forEach((d, k) => {
    d.t += dt; d.alt = Math.max(0, d.alt - dt * 120); if (d.novo > 0) d.novo -= dt; if (d.alt > 70) return;
    if (!d.n && (d.volta || !S.incub[d.i] || !S.incub[d.i].pr)) {
      const meu = S.drones.length > 1 ? k % S.incub.length : (d.volta ? (d.i + 1) % S.incub.length : d.i % S.incub.length);
      const i = S.incub[meu].pr ? meu : S.incub.reduce((m, I, j) => I.pr > S.incub[m].pr ? j : m, meu); if (S.incub[i].pr || d.volta) { d.i = i; d.volta = 0; }
    }
    const z = LUG.sai(d.i), b = doBau(), ha = naDoca(), al = d.n ? (ha ? { x: b[0] + (k ? .6 : -.5), y: b[1] } : { x: 21.6 + k * 2.2, y: 14.6 }) : { x: z.x + .8 + k * .4, y: z.y + .8 }, q = dist(al, d);
    if (q > .15) { const p = Math.min(1, dt * 7.5 * (turbo('fabrica') > 1 ? 1.5 : 1) / q); d.x += (al.x - d.x) * p; d.y += (al.y - d.y) * p; }
    else if (d.n) { if (ha) { const n = Math.min(d.n, val('bau') - ha.n); d.n -= n; if (!d.n) d.volta = 1; carrega(n); } }
    else if (S.incub[d.i].pr > 0) { d.n = quantoLeva(d.i, val('garra')); S.incub[d.i].pr -= d.n; }
  });
}
/* caminho da esteira: sai da torre e entra pela frente da incubadora i */
const TRI = {};
function trilho(i) { if (TRI[i]) return TRI[i]; const x = LUG.incub[i].x + 1.5, v = [[27.4, 5], [27.4, 7], [x, 7], [x, 3.9]], c = [0]; for (let k = 1; k < 4; k++) c.push(c[k - 1] + Math.hypot(v[k][0] - v[k - 1][0], v[k][1] - v[k - 1][1])); return TRI[i] = { v, c, total: c[3] }; }
function noTrilho(i, p) { const { v, c } = trilho(i); let k = 1; while (k < 3 && p > c[k]) k++; const u = Math.min(1, (p - c[k - 1]) / (c[k] - c[k - 1])); return [v[k - 1][0] + (v[k][0] - v[k - 1][0]) * u, v[k - 1][1] + (v[k][1] - v[k - 1][1]) * u]; }

