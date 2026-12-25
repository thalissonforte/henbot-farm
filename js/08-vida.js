/* Henbot Farm — andar, colisão, galinhas, coletores, clientes e dinheiro. */
'use strict';
/* ---------- colisão e caminho ---------- */
let cacheS = '', listaS = [], malha = null;
const solidos = () => {
  const c = S.nivel + '/' + S.incub.length + '/' + (S.torre !== null) + '/' + !!S.usina + S.poleiro + S.ferro + S.oficina + S.fase + !!S.cidade + !!S.heli + !!S.data + (S.lab ? 'L' + S.lab.sim : ''); if (c === cacheS) return listaS; cacheS = c; malha = null;
  return listaS = [[1, 1, 4.8, 4.0], [7.95, 14.95, 12.05, 16.2]].concat(S.nivel ? [[11.4, .9, 15.98, 4.1]] : [], S.incub.map((_, i) => { const p = LUG.incub[i]; return [p.x - .1, .2, p.x + 3.1, p.y + 2.5]; }), S.torre !== null ? [[LUG.torre.x - .2, .2, LUG.torre.x + 3.6, LUG.torre.y + 3.4]] : [], S.usina ? [[-13.5, 1.2, -5, 5.7], [-13.5, 9.3, -5, 12.8], [-13.4, 5.6, -11.9, 8.1]] : [], S.poleiro ? [[1.2, -14, 14.6, -5.9]] : [], S.ferro ? MONTES.map(([x, y]) => [x - 1.05, y - 1.05, x + 1.05, y + 1.05]).concat([[23.4, -8.4, 25, -6.8]]) : [], S.oficina ? [[.9, .2, 8.1, 4.7], [4.6, 6.6, 7.4, 7.8], [9.3, .9, 10.9, 5.3]].map(([a, b, c, d]) => { const { x, y } = LOTES.oficina; return [x + a, y + b, x + c, y + d]; }) : [], S.cidade ? [[43.1, 13.1, 47, 16.2], [35.1, 16, 38.5, 17.35], [38.7, 16, 42.1, 17.35]] : [], S.data ? [...DAT.racks.map(([x, y]) => [x, y, x + 1, y + 1]), ...[DAT.bandeja, DAT.mesa].map(z => [z.x, z.y, z.x + z.w, z.y + z.h]), [DAT.base[0] - 1.6, DAT.base[1] - 1.6, DAT.base[0] + 1.6, DAT.base[1] + 1.6], [46.3, -10.4, 48.7, -9.5], [DAT.mapa[0] - .9, DAT.mapa[1] - .9, DAT.mapa[0] + .9, DAT.mapa[1] + .9]] : [], S.lab ? solidosLab() : []);
};
/* dentro da granja, de um terreno comprado ou da passagem entre eles */
const noChaoDe = (x, y, r) => { if (x > r && x < limX() - r && y > r && y < R.T - r) return true; if (PATIO.tem() && x > PATIO.x - 1 && x < PATIO.x + PATIO.w - r && y > PATIO.y + r && y < PATIO.y + PATIO.h - r) return true; for (const i in LOTES) { const L = LOTES[i]; if (!L.pas || !L.tem()) continue; if (x > L.x + r && x < L.x + L.w - r && y > L.y + r && y < L.y + L.h - r) return true; const [a, b, c, d] = L.pas, h = L.dir === 'h'; if (x > a + (h ? 0 : r) && x < c - (h ? 0 : r) && y > b + (h ? r : 0) && y < d - (h ? r : 0)) return true; } return false; };
/* retângulo que cobre tudo onde dá para andar */
const limites = () => { let a = 0, b = 0, c = limX(), d = R.T; for (const i in LOTES) { const L = LOTES[i]; if (L.pas && L.tem()) { a = Math.min(a, L.x); b = Math.min(b, L.y); c = Math.max(c, L.x + L.w); d = Math.max(d, L.y + L.h); } } return [a, b, c, d]; };
const livre = (x, y, r = .32) => naLua() ? livreL(x, y, r) : noChaoDe(x, y, r) && !solidos().some(([a, b, c, d]) => x > a - r && x < c + r && y > b - r && y < d + r);
/* grade de meio passo com o que está livre. só é refeita quando um prédio ou terreno aparece */
function fazMalha() { if (naLua()) return fazMalhaL(); solidos(); if (malha) return malha; const [X0, Y0, X1, Y1] = limites(), n = Math.round((X1 - X0) * 2), m = Math.round((Y1 - Y0) * 2), ok = new Uint8Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) ok[j * n + i] = livre(X0 + i / 2 + .25, Y0 + j / 2 + .25, .33) ? 1 : 0; return malha = { X0, Y0, n, m, ok }; }
function caminho(a, b) { // busca em largura na grade
  const { X0, Y0, n, m, ok } = fazMalha(), k = (i, j) => j * n + i, ce = (v, q) => lim(Math.floor(v * 2), 0, q - 1), de = new Int32Array(n * m).fill(-1), px = q => X0 + (q % n) / 2 + .25, py = q => Y0 + ((q / n) | 0) / 2 + .25;
  /* começa no pedaço livre mais perto: encostado num canto, a própria casa pode não estar livre */
  let ini = 0, md = 1e9; for (let q = 0; q < n * m; q++) if (ok[q]) { const d = Math.hypot(px(q) - a.x, py(q) - a.y); if (d < md) { md = d; ini = q; } }
  let alvo = k(ce(b.x - X0, n), ce(b.y - Y0, m)), f = [ini], perto = ini, pd = 1e9; de[ini] = ini;
  for (let h = 0; h < f.length; h++) {
    const c = f[h], i = c % n, j = (c / n) | 0, d = Math.hypot(px(c) - b.x, py(c) - b.y); if (d < pd) { pd = d; perto = c; } if (c === alvo) break;
    for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const I = i + p, J = j + q; if (I < 0 || J < 0 || I >= n || J >= m) continue; const w = k(I, J); if (de[w] >= 0 || !ok[w] || (p && q && (!ok[k(I, j)] || !ok[k(i, J)]))) continue; de[w] = c; f.push(w);
    }
  }
  const r = []; let c = de[alvo] >= 0 ? alvo : perto; for (;;) { if (c !== ini || md > .36) r.unshift({ x: px(c), y: py(c) }); if (c === ini) break; c = de[c]; }
  if (de[alvo] >= 0 && livre(b.x, b.y)) r.push({ x: b.x, y: b.y }); return r;
}
const dentro = (p, z, m = 0) => p.x > z.x - m && p.x < z.x + z.w + m && p.y > z.y - m && p.y < z.y + z.h + m;

/* se um prédio nasceu em cima do jogador, leva para o chão livre mais perto */
function desencaixa() { if (livre(eu.x, eu.y)) return; let m = null, d = 1e9; const [X0, Y0, X1, Y1] = limites(); for (let x = X0 + .5; x < X1; x += .5) for (let y = Y0 + .5; y < Y1; y += .5) if (livre(x, y, .4)) { const e = Math.hypot(x - eu.x, y - eu.y); if (e < d) { d = e; m = [x, y]; } } if (m) { eu.x = m[0]; eu.y = m[1]; eu.rota = null; } }

/* ---------- dinheiro e festa ---------- */
function ganha(v, x, y, z = 40) { S.din += v; S.total += v; if (x !== undefined) S.txt.push({ x, y, z, v: 0, s: '+$' + dinheiro(v), cor: '#a8ff9e' }); }
const COR_FESTA = ['#ff5fd0', '#ffd84a', '#35e6f2', '#5fe07a', '#ff8a3c', '#ffffff'];
function festa(x, y, n = 34) { poeira(x, y); for (let i = 0; i < n; i++) S.txt.push({ x, y, z: 20, v: 0, po: 3, cor: COR_FESTA[i % 6], dx: sorte(-46, 46), dz: sorte(50, 120), gira: sorte(0, 6) }); }

/* pagamento automático: o que estava no chão vai voando para a conta, e as marcas verdes somem */
function recolhe() {
  for (const [c, v] of [[caixa, S.noCaixa], [LUG.caixa, S.noCaixa2]]) if (v > 0) { const m = meioDe(c); ganha(v, m.x, m.y, 30); for (let k = 0; k < Math.min(14, 3 + v / 20); k++) S.depois.push({ t: k * .035, f: () => voa(A.nota, pos(m.x + sorte(-.5, .5), m.y + sorte(-.5, .5), 8), () => [cam.x + 20, cam.y + 16], null, .55, 40) }); }
  S.noCaixa = S.noCaixa2 = 0;
}

/* ---------- criaturas ---------- */
function novaGalinha(x = 2.9, y = 4.4) { const a = { x, y, ax: sorte(4, 12), ay: sorte(5, 11), bota: sorte(1.2, 4), para: 0, esp: 0, v: S.fase > 1 ? 1 : 0, t: Math.random() * 9 }; S.hen.push(a); if (S.poleiro) mudaGalinha(a); return a; }
function novoBot(x, y) { S.bots.push({ x, y, leva: 0, alvo: null, esp: 0, t: 0, cor: robosC() }); poeira(x, y); }
function novoCliente(x = -5) {
  const L = S.gente.filter(p => !S.cli.some(c => c.p === p)); let p;
  if (!L.length || Math.random() < PASSA) p = { cor: DE_FORA[Math.random() * DE_FORA.length | 0], est: 0, passa: true };
  else { let s = Math.random() * L.reduce((a, q) => a + FREG[q.cor], 0); for (const q of L) { p = q; s -= FREG[q.cor]; if (s <= 0) break; } }
  S.cli.push({ p, est: p.est, x, y: 17.6, quer: 2 + (Math.random() * 3 | 0) + p.est * R.etapa + val('cesta'), tem: 0, vai: false, t: 0, esp: 1, face: 'f', sp: 0 });
}
/* cada compra conta. de tempos em tempos o freguês ganha mais uma parte de robô */
function fregues(c) {
  const p = c.p; if (p.passa) return; p.vezes++; const e = Math.min(4, Math.max(p.est, Math.floor(p.vezes / (val('peca') / 4)))); if (e === p.est) return;
  p.est = e; if (!S.dicas.robo) dicaR.espera = c; S.depois.push({ t: .3, f: () => { c.est = e; if (e === 4) som('pronta'); for (let i = 0; i < 12; i++) S.txt.push({ x: c.x + sorte(-.6, .6), y: c.y + sorte(-.6, .6), z: sorte(4, 44), v: sorte(0, .15), po: 2 }); S.txt.push({ x: c.x, y: c.y, z: 62, v: 0, s: e === 4 ? 'Virou robô!' : e * 25 + '%', cor: '#8ff6ff' }); } });
}
function poeira(x, y) { for (let i = 0; i < 14; i++) S.txt.push({ x: x + sorte(-1.6, 1.6), y: y + sorte(-1.2, 1.2), z: 4, v: 0, po: 1 }); }
function voa(im, a, b, fim, dur = .22, alt = 14) { S.voa.push({ im, a, b, t: 0, dur, alt, fim }); }
/* ovos carregados: bandejas de três. olho = quantos aparecem: até 9 é um por um, depois a pilha cresce devagar até 12 */
const vao = n => Math.min(10, 60 / Math.max(1, Math.ceil(n / 3))), olho = n => n < 10 ? n : Math.min(12, 9 + Math.ceil((n - 9) / 14)), naPilha = (j, n) => { n = olho(n); j = Math.min(j, Math.max(0, n - 1)); return [[-6, 6, 0][j % 3], -(j / 3 | 0) * vao(n) + (j % 3 === 2 ? 3 : 0)]; };
function pilha(X, Y, n) { n = olho(n); for (let j = 0; j < n; j++) { const a = naPilha(j, n); if (j % 3 === 0) poe(A.band, X, Y + a[1]); poe(A.chip, X + a[0], Y + a[1]); } }
const mao = () => { const f = eu.face === 'f', s = eu.esp ? 1 : -1, p = iso(eu.x, eu.y); return [p[0] + s * 11, p[1] - altMao() + 2 - (f ? 0 : 4)]; };
const cap = () => val('bolsa'), capP = () => Math.ceil(cap() / 2), pos = (x, y, z = 0) => () => iso(x, y, z);

let tSem = 0, vezRobo = false, tBand = 0, preso = 0, entrada = { x: 0, y: 0 }, mexeu = false, tPega = 0, tSolta = 0, tPaga = 0, tCli = 0, naPlaca = 0, jaComprou = false, somaCx = 0;
const caminhoes = [{ x: -10, cor: 0 }, { x: -88, cor: 1 }]; // mesma velocidade: nunca se alcançam

function atualiza(dt) {
  S.t += dt;
  for (const d of S.depois) d.t -= dt; for (const d of S.depois.filter(d => d.t <= 0)) d.f(); S.depois = S.depois.filter(d => d.t > 0);
  /* jogador */
  let resta = 1e9, vx = entrada.x / 2 + entrada.y, vy = -entrada.x / 2 + entrada.y, m = Math.hypot(vx, vy), forca = Math.min(1, Math.hypot(entrada.x, entrada.y));
  if (correndo()) vx = vy = 0; /* na pista da escola quem leva é a corrida */
  else if (m > .01) { eu.rota = null; vx = vx / m * forca; vy = vy / m * forca; }
  else {
    vx = vy = 0; while (eu.rota && eu.rota.length && dist(eu.rota[0], eu) < .12) eu.rota.shift();
    if (eu.rota && eu.rota.length) { const a = eu.rota[0], d = dist(a, eu); vx = (a.x - eu.x) / d; vy = (a.y - eu.y) / d; resta = d; }
  }
  m = Math.hypot(vx, vy);
  if (m > .05) {
    /* nunca passa do ponto de destino: com o tênis no máximo ele ficaria indo e voltando */
    mexeu = true; const p = Math.min(val('tenis') * dt, resta), x = eu.x + vx * p, y = eu.y + vy * p, x0 = eu.x, y0 = eu.y;
    if (livre(x, eu.y)) eu.x = x; if (livre(eu.x, y)) eu.y = y;
    const sx = vx - vy, sy = vx + vy; if (Math.abs(sx) > .08) eu.esp = sx > 0; if (Math.abs(sy) > .08) eu.face = sy >= 0 ? 'f' : 'c';
    /* sem espaço para seguir: larga o destino e fica parado */
    if (Math.hypot(eu.x - x0, eu.y - y0) < p * m * .25) { preso += dt; eu.anda = 0; if (preso > .12) eu.rota = null; } else { preso = 0; eu.anda += dt * (6 + val('tenis') * .58) * m; if (S.n.tenis && m > .8 && (S.t * 12 | 0) % 2 && Math.random() < .12 * S.n.tenis) S.txt.push({ x: eu.x - vx * .3, y: eu.y - vy * .3, z: 1, v: .15, po: 1 }); }
  } else { if (!correndo()) eu.anda = 0; preso = 0; }
  /* 1. pegar */
  tPega -= dt;
  /* cruzar a bandeja correndo não pega. parou nela, pega na hora */
  tBand = S.poleiro && dentro(eu, CESTO, imaCesto()) ? tBand + (eu.anda ? dt : .6) : 0;
  /* com o poleiro, só pega quem entra na bandeja. com bateria na mão, não pega */
  if (S.leva < cap() && tPega <= 0 && !S.bat && (!S.poleiro || tBand > .55)) {
    /* divide com os robôs: um para ele, um para quem está de mãos vazias. mas nunca espera mais que um instante: aí pega até o que um robô já ia buscar */
    let c = null, d = S.poleiro ? 9 : val('ima'), tem = false; const quer = tSem < .35, cede = quer && vezRobo && S.bots.some(b => !b.entrega && !b.alvo); for (const k of S.chips) { const e = dist(k, eu); if (e < (S.poleiro ? 9 : val('ima')) && k.t > .25) { tem = true; if (e < d && !cede && !(quer && k.dono)) { d = e; c = k; } } }
    tSem = tem && !c ? tSem + dt : 0;
    if (c) { vezRobo = true; S.chips.splice(S.chips.indexOf(c), 1); const n = S.leva++; S.indo++; som('pega'); voa(A.chip, pos(c.x, c.y, c.z || 0), () => { const h = mao(), a = naPilha(n, S.leva); return [h[0] + a[0], h[1] + a[1]]; }, () => { S.indo--; }, .18, 18); tPega = .05 / val('luva'); }
  }
  if (S.passo === 0 && (S.leva > 2 || (S.leva && !S.chips.length))) S.passo = 1;
  /* 2. vender */
  tSolta -= dt;
  if (dentro(eu, zonaVenda) && S.leva - S.indo > 0 && S.balcao < val('balcao') && tSolta <= 0) {
    som('entrega'); const h = mao(), n = --S.leva, i = S.balcao++; const a = naPilha(n, n + 1); voa(A.chip, () => [h[0] + a[0], h[1] + a[1]], pos(...lugar(i)), null, .2, 16); tSolta = .07 / val('luva'); if (S.passo < 2) S.passo = 2;
  }
  if (S.n.cofre && (S.noCaixa || S.noCaixa2)) recolhe();
  /* 3. receber */
  if (S.noCaixa > 0 && dentro(eu, caixa, .45) && (S.t * 30 | 0) % 2 === 0) {
    const q = Math.min(S.noCaixa, Math.max(1, Math.ceil(S.noCaixa / 8))); S.noCaixa -= q; ganha(q); som('moeda'); somaCx += q;
    voa(A.nota, pos(caixa.x + .85, caixa.y + .85, 6), () => { const p = iso(eu.x, eu.y); return [p[0], p[1] - 30]; }, null, .2, 12);
    if (S.noCaixa <= 0) { S.noCaixa = 0; S.txt.push({ x: eu.x, y: eu.y, z: 66, v: 0, s: '+$' + dinheiro(somaCx), cor: '#a8ff9e' }); somaCx = 0; if (S.passo === 2) S.passo = 3; }
  }
  /* 4. comprar. só parado: quem passa por cima não paga. e, depois de uma compra, só cobra de novo quando o jogador se mexer: a placa que nasce no mesmo lugar não leva o troco */
  if (eu.anda) jaComprou = false;
  const pl = placas.find(p => p.ve() && dentro(eu, p)); naPlaca = pl && !eu.anda && !jaComprou ? naPlaca + dt : 0; tPaga -= dt;
  if (pl && naPlaca > .3 && S.din > 0 && tPaga <= 0) {
    const q = Math.min(S.din, pl.preco - pl.pago, Math.max(1, Math.ceil(pl.preco / 28))); S.din -= q; pl.pago += q; som('moeda'); tPaga = .045;
    voa(A.nota, () => { const p = iso(eu.x, eu.y); return [p[0], p[1] - 26]; }, pos(pl.x + pl.w / 2, pl.y + pl.h / 2), null, .18, 10);
    if (pl.pago >= pl.preco) { jaComprou = true; S.txt.push({ x: pl.x + pl.w / 2, y: pl.y + pl.h / 2, z: 30, v: 0, s: pl.nome + '!' }); S.foco = null; if (S.passo < 4) S.passo = 4; som('lugar'); ganhaXp(NIVEL.lugar); const conta_ = () => { if (pl.diz) faixa(pl.feito || pl.nome + ' pronto!', pl.diz, pl.ic); }, L = Object.values(LOTES).find(q => q.placa === pl.id);
      /* terreno novo: cena que mostra o antes virando o depois. o resto só ganha um olhar rápido da câmera */
      if (L && noLaco) { comecaCena(pl, L, () => pl.faz(), () => (CENA_FIM || conta_)()); return; } pl.faz(); desencaixa(); conta_(); if (!S.foco) foca(pl.x + pl.w / 2, pl.y + pl.h / 2); }
  }
  /* galinhas */
  for (const a of S.hen) {
    if (noPoleiro(a, dt)) continue; a.pula = Math.max(0, (a.pula || 0) - dt);
    a.t += dt; a.bota -= dt;
    if (a.para > 0) { a.para -= dt; if (a.para <= 0 && a.bot) { a.bot = 0; for (let q = Math.random() < val('duplo') ? 2 : 1; q--;) if (S.chips.length < R.maxChao) S.chips.push({ x: a.x + (a.esp ? -.35 : .35) + q * .4, y: a.y + (a.esp ? .35 : -.35) + q * .2, t: 0 }); } continue; }
    if (a.bota <= 0) { a.bota = sorte(...R.bota) / (val('racao') * turbo('quintal')); a.para = .55 / turbo('quintal'); a.bot = 1; continue; }
    const d = Math.hypot(a.ax - a.x, a.ay - a.y); if (d < .2) { a.ax = sorte(2, 14.4); a.ay = sorte(4.6, 12.2); a.para = sorte(.1, .9); a.bot = 0; continue; }
    const p = dt * 1.7 / d, x = a.x + (a.ax - a.x) * p, y = a.y + (a.ay - a.y) * p; if (livre(x, y, .2)) { a.x = x; a.y = y; } else { a.ax = 8; a.ay = 8; if (!livre(a.x, a.y, .2)) { a.x = x; a.y = y; } }
    const s = (a.ax - a.x) - (a.ay - a.y); if (Math.abs(s) > .3) a.esp = s > 0;
  }
  for (const c of S.chips) c.t += dt;
  if (S.fase > 1) fabrica(dt);
  usina(dt); if (!correndo()) hacker(dt); lugares(dt); equipe(dt); ajuda(dt);
  voador(dt);
  /* coletores */
  for (const b of S.bots) {
    b.t += dt; b.pega = Math.max(0, (b.pega || 0) - dt); let ax, ay;
    /* cheio ou sem nada para pegar: vai ao balcão e só sai de lá de mãos vazias */
    const vb = val('pilha') * turbo('quintal') * (b.p && b.p.anima > 0 ? 1.4 : 1), cg = Math.round(val('carga') * (b.p ? .7 : 1)); if (b.p) b.p.faz = b.entrega ? 'Levando ' + b.leva + ' ovos' : b.alvo ? 'Juntando ovos' : 'Esperando ovos';
    if (b.leva >= cg || (b.leva && !S.chips.some(c => !c.dono || c.dono === b))) b.entrega = true;
    if (b.entrega) {
      /* escolhe onde falta mais: balcão ou incubadora */
      if (b.dest === undefined) b.dest = destino(b); const I = b.dest >= 0 ? S.incub[b.dest] : null;
      if (I) { const z = LUG.entra(b.dest); ax = z.x + z.w / 2; ay = z.y + z.h / 2 + .2; } else { ax = b.p ? 10.9 : 8.6 + b.cor * 1.2; ay = 14.1; }
      if (Math.hypot(ax - b.x, ay - b.y) < .25) {
        if (I) { if (I.ov >= R.maxIncub) { b.dest = undefined; continue; } const p = LUG.incub[b.dest]; for (let j = 0; j < b.leva; j++) voa(A.chip, pos(b.x, b.y, 34), pos(p.x + 1.5, p.y + 1.2, 26), null, .3 + j * .012, 26); I.ov += b.leva; b.leva = 0; b.entrega = false; b.dest = undefined; continue; }
        if (S.balcao >= val('balcao')) { if (S.fase > 1) b.dest = undefined; continue; } // balcão cheio: espera. abriu espaço, solta a carga inteira
        const n = b.leva;
        for (let j = 0; j < n; j++) { const z = 36 - naPilha(b.leva - 1 - j, b.leva)[1]; voa(A.chip, pos(b.x, b.y, z), pos(...lugar(S.balcao++)), null, .24 + j * .012, 14); }
        b.leva = 0; b.entrega = false; b.dest = undefined; continue;
      }
    }
    else {
      if (!b.alvo || !S.chips.includes(b.alvo)) { b.alvo = null; let d = 1e9; for (const c of S.chips) if (!c.dono) { const e = dist(c, b); if (e < d) { d = e; b.alvo = c; } } if (b.alvo) { b.alvo.dono = b; vezRobo = false; } }
      /* sem o que pegar: sai de cima da bandeja e espera ao lado, sem atrapalhar o jogador */
      if (!b.alvo) { if (!S.poleiro || b.leva) continue; const n = S.bots.indexOf(b); ax = 11.4 + n % 4 * .8; ay = 5 + n % 4 * .8; if (Math.hypot(ax - b.x, ay - b.y) < .3) continue; }
      else { ax = b.alvo.x; ay = b.alvo.y; } if (b.alvo && Math.hypot(ax - b.x, ay - b.y) < .3) { const c = b.alvo; S.chips.splice(S.chips.indexOf(c), 1); b.alvo = null; b.leva++; b.pega = .2; voa(A.chip, pos(c.x, c.y, c.z || 0), pos(b.x, b.y, 28), null, .16, 10); continue; }
    }
    const d = Math.hypot(ax - b.x, ay - b.y), p = Math.min(1, dt * vb / d), sy = ax - b.x + ay - b.y; if (Math.abs(sy) > .2) b.face = sy > 0 ? 'f' : 'c'; b.x += (ax - b.x) * p; b.y += (ay - b.y) * p; const s = (ax - b.x) - (ay - b.y); if (Math.abs(s) > .2) b.esp = s > 0;
  }
  /* clientes */
  tCli -= dt; const fila = S.cli.filter(c => !c.vai); if (tCli <= 0 && fila.length < (S.balcao ? R.fila : 4)) { novoCliente(); tCli = sorte(...R.cliente) / (vitrine() * procura() * turbo('balcao')); }
  fila.forEach((c, i) => {
    const ax = 10.4 - i * 1.5, ay = 17.3, d = Math.hypot(ax - c.x, ay - c.y);
    if (d > .06) { const p = Math.min(1, dt * 4.4 * sinoT() / d); c.x += (ax - c.x) * p; c.y += (ay - c.y) * p; c.t += dt * 9; c.esp = 1; c.face = 'f'; c.ok = false; }
    else { c.t = 0; c.ok = true; c.face = 'c'; c.esp = 1; if (!i) { c.sp -= dt; if (c.sp <= 0 && S.balcao > 0) { c.sp = .15 / sinoT(); S.balcao--; c.tem++; somLeva(c.x, c.y); const at = quemEsta('balcao'); if (at) { at.golpe = .3; if (!at.alvo && !at.anda) S.txt.push({ x: c.x, y: c.y, z: 34, v: .1, po: 2 }); } voa(A.chip, pos(...lugar(S.balcao)), pos(c.x, c.y, 24), null, .2, 14); if (c.tem >= c.quer) { c.vai = true; fregues(c); const v = c.quer * val('ovo') * vende(), cofre = S.n.cofre; S.vend += c.quer; xpVenda(v); for (let k = 0; k < Math.min(5, c.quer); k++) S.depois.push({ t: k * .06, f: () => voa(A.nota, pos(c.x, c.y, 20), cofre ? () => [cam.x + 20, cam.y + 16] : pos(caixa.x + .85, caixa.y + .85), null, cofre ? .5 : .3, 26) }); S.depois.push({ t: .32, f: () => { if (cofre) { ganha(v, c.x, c.y, 70); } else S.noCaixa += v; } }); } } } }
  });
  for (const c of S.cli) if (c.vai) { const alvo = c.y < 19.5 ? { x: c.x - .2, y: 19.7 } : { x: -16, y: 19.7 }, d = dist(alvo, c), p = Math.min(1, dt * 3.4 / d); c.x += (alvo.x - c.x) * p; c.y += (alvo.y - c.y) * p; c.t += dt * 9; c.face = c.y >= 19.5 ? 'c' : 'f'; c.esp = 0; } // sai pela calçada, longe dos caminhões
  S.cli = S.cli.filter(c => c.x > -14);
  for (const c of caminhoes) { c.x += 5.4 * dt; if (c.x > 84) c.x -= 156; } if (S.cidade) cidade(dt); if (S.heli) heliporto(dt); if (S.data) dataCenter(dt); if (S.lab) laboratorio(dt);
  for (const v of S.voa) { v.t += dt; if (v.t >= v.dur && v.fim) v.fim(); } S.voa = S.voa.filter(v => v.t < v.dur);
  for (const t of S.txt) t.v += dt; S.txt = S.txt.filter(t => t.v < (t.po === 3 ? 1.2 : t.po ? .5 : 1.3));
}
const lugar = i => { i %= 16; const c = i % 8, n = (i / 8) | 0; return [8.4 + (c % 4) * .74, 15.28 + ((c / 4) | 0) * .44, 17 + n * 8]; };
/* propaganda e tamanho da granja: mais galinhas atraem mais clientes, para a venda acompanhar os ovos */
const procura = () => val('placa') * (1 + R.fama * Math.max(0, S.hen.length - 5));
const vitrine = () => R.vitrine[0] + (R.vitrine[1] - R.vitrine[0]) * Math.min(1, S.balcao / val('balcao') * 1.4);
const sinoT = () => val('sino') * turbo('balcao');
/* o jogador divide com os robôs, e ninguém para de trabalhar. na bandeja, os ovos são alternados (ver "pegar", em atualiza).
   na incubadora, com ele por perto, drone e funcionário levam só metade do que está pronto */
const imaCesto = () => .25 + (val('ima') - 1) * .3;
const quantoLeva = (i, n) => Math.min(n, S.pint < capP() && dist(eu, meioDe(LUG.sai(i))) < 5 ? Math.ceil(S.incub[i].pr / 2) : S.incub[i].pr);
function choca() {
  if (naLua()) return chocaL();
  const n = totalGal(), p = R.galinha(n); if (n >= S.vagas || S.din < p) return false; S.din -= p; if (S.passo < 4) S.passo = 4; ganhaXp(NIVEL.galinha); som('compra'); poeGalinha(); return true;
}
function poeGalinha() {
  /* com a torre, a galinha nova corre para lá até encher; depois fica no quintal */
  if (S.torre !== null && S.torre + S.corre.length < 24) S.corre.push({ x: 2.9, y: 4.6, t: 0 }); else { const a = novaGalinha(); a.ax = sorte(6, 9); a.ay = sorte(6, 8); }
  S.txt.push({ x: 2.9, y: 4.2, z: 40, v: 0, s: '+1' });
}
