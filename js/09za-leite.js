/* Henbot Farm — terceira etapa da Lua: a leiteria, ao lado da base.
   O jogador leva as vacas do curral até o carrossel, que gira e ordenha. O leite junta no tanque, e quem carrega escolhe: vender no balcão, para os alienígenas, como os ovos, ou levar para as máquinas da praça de fusão (09zd-fusao-lua.js).
   O que se guarda fica em S.lunar; o que acontece agora, em BL. */
'use strict';
const LO = {
  car: [53, 13.3], raio: 2.15, caixa: [50.1, 10.4, 55.9, 16.2], porta: { x: 41.4, y: 17.4, w: 1.9, h: 1.6 }, sobe: { x: 47.8, y: 11.9, w: 1.9, h: 2.2 }, tanque: { x: 47.8, y: 14.9, w: 1.9, h: 2 },
  loja: [46.6, 19.6, 50.4, 20.8], carga: { x: 47, y: 17.5, w: 3, h: 1.7 }, fila: [49.9, 22], disco: [54.3, 21.7],
  seg: 12, volta: 3.6, junto: 2, dura: 60   // segundos por latão da malhada; segundos entre um freguês do leite e outro; vacas que seguem o jogador de cada vez; segundos com tudo em dobro, depois dos álbuns completos
};
/* as oito descobertas do laboratório do leite, que saiu do jogo. quem já tinha alguma continua com o que ela dá: S.lunar.estud diz quantas */
const DESCOB = 8; const achou = i => S.lunar.estud > i, bonusE = (i, m) => achou(i) ? m : 1, vagasO = () => S.lunar.ordg ? 8 : 4, dobroL = () => BL.turbo > 0 ? 2 : 1, precoLeite = () => dobroL() * valL('lcreme') * bonusE(0, 1.5) * bonusE(4, 2) * bonusE(7, 2) * bonusF('leite'), voltaN = () => LO.volta * bonusE(6, 1 / 3), ritmoO = () => valL('lordenha') * bonusE(3, 1.4) * bonusF('ordenha');
LOJAL.push({ aba: 'Leite', se: () => S.lunar.leiteria, itens: [
  { id: 'llata', ic: 'leite', nome: 'Carrinho de leite', faz: 'Você leva mais latões', dica: 'Quantos latões você carrega de cada vez, do tanque ao balcão ou às máquinas de fusão.', v: [4, 8, 14], p: [30000, 250000], mostra: v => v + ' por vez' },
  { id: 'lcreme', ic: 'vaca0', nome: 'Leite cremoso', faz: 'Cada latão vale mais', dica: 'Aumenta o que os alienígenas pagam por cada latão.', v: [500, 750, 1100, 1700], p: [45000, 450000, 3500000], mostra: v => '◆' + dinheiro(v) + ' por latão' },
  { id: 'lordenha', ic: 'carrossel', nome: 'Ordenha rápida', faz: 'As vacas dão leite mais rápido', dica: 'Vale para todas as vacas que estão no carrossel.', v: [1, 1.35, 1.8, 2.4], p: [60000, 550000, 4500000], mostra: pct(1) },
  { id: 'ltanque', ic: 'tanquel', nome: 'Tanque maior', faz: 'Guarda mais leite', dica: 'Com o tanque cheio, o carrossel espera.', v: [12, 24, 48], p: [35000, 300000], mostra: v => v + ' latões' },
  { id: 'lnave', ic: 'leite', nome: 'Balcão de leite', faz: 'Cada alienígena leva mais leite', dica: 'Cabem mais latões no balcão, e o pedido de cada visitante também cresce.', v: [10, 18, 30], p: [70000, 1200000], mostra: v => v + ' latões' },
  { id: 'lleva', ic: 'leiteiro', nome: 'Bandeja do leiteiro', faz: 'O robô leva mais latões', dica: 'Quantos latões o robô leiteiro carrega de cada vez.', v: [3, 6, 10], p: [200000, 1500000], mostra: v => v + ' por vez', falta: () => !S.lunar.rleite && 'Compre o robô leiteiro antes' }] });
for (const i of LOJAL[LOJAL.length - 1].itens) { i.lua = 1; ITEML[i.id] = i; }
placasL.push(
  { id: 'leiteria', ic: 'leite', ...placaF('leiteria'), nome: 'Leiteria', preco: 60000, ve: () => S.lunar.curral > 0 && S.lunar.vacas.length > 4 && !S.lunar.leiteria, tem: () => S.lunar.leiteria > 0, faz() { abreParte('leiteria', 51.4, 16); BL.foco.t = 4; return ['Leiteria aberta!', 'Busque as vacas no curral e leve até o carrossel de ordenha.', 'leite']; } },
  { id: 'rleite', ic: 'leiteiro', ...placaF('leiteria'), nome: 'Robô leiteiro', preco: 400000, ve: () => S.lunar.fusv > 0 && S.lunar.fv > 0 && !S.lunar.rleite, tem: () => S.lunar.rleite > 0, faz() { abreParte('rleite', 46.6, 16.6); return ['Robô leiteiro!', 'Ele leva o leite sozinho até o balcão.', 'leiteiro']; } },
  { id: 'ordg', ic: 'carrossel', ...placaF('leiteria'), nome: 'Mais vagas no carrossel', preco: 1800000, ve: () => S.lunar.fusl > 0 && S.lunar.fl > 0 && !S.lunar.ordg, tem: () => S.lunar.ordg > 0, faz() { abreParte('ordg', ...LO.car); return ['Carrossel com 8 vagas!', 'Leve mais vacas do curral.', 'carrossel']; } }
);
METL.push(
  /* n1, n8 e n40 foram do cargueiro; labl, e1, e3, e5 e e8, do laboratório do leite. saíram: não usar de novo */
  ['q5', 0, 'Venda 5 latões de leite', 5, () => S.lunar.vleite, 6000, 'leite'], ['q80', 0, 'Venda 80 latões de leite', 80, () => S.lunar.vleite, 25000, 'leite'], ['q600', 0, 'Venda 600 latões de leite', 600, () => S.lunar.vleite, 150000, 'leite'],
  ['leiteria', 1, 'Abra a leiteria', 1, () => S.lunar.leiteria, 8000, 'leite'], ['ord4', 1, 'Ponha 4 vacas no carrossel', 4, () => S.lunar.ord, 10000, 'carrossel'], ['fusv', 1, 'Abra a fusão de vacas', 1, () => S.lunar.fusv, 15000, 'vaca9'], ['rleite', 1, 'Compre o robô leiteiro', 1, () => S.lunar.rleite, 30000, 'leiteiro'], ['fusl', 1, 'Abra a mistura de leites', 1, () => S.lunar.fusl, 60000, 'gar18'], ['ord8', 1, 'Ponha 8 vacas no carrossel', 8, () => S.lunar.ord, 60000, 'carrossel'],
  ['l10', 2, 'Tire 10 latões de leite', 10, () => S.lunar.lata, 6000, 'leite'],
  ['fv1', 2, 'Funda duas vacas', 1, () => S.lunar.fv, 15000, 'vaca5'], ['av6', 2, 'Tenha 6 vacas no álbum', 6, () => quantosV(), 50000, 'vaca6'], ['fl1', 2, 'Misture dois leites', 1, () => S.lunar.fl, 100000, 'gar12'], ['av9', 2, 'Tenha 9 vacas no álbum', 9, () => quantosV(), 150000, 'vaca8'], ['al16', 2, 'Tenha 16 leites no álbum', 16, () => quantosM(), 400000, 'gar14'], ['av12', 2, 'Complete o álbum de vacas', 12, () => quantosV(), 800000, 'vaca11'], ['al24', 2, 'Complete o álbum de leites', 24, () => quantosM(), 2000000, 'gar23']
);
/* ---------- renda do leite: o que as vacas do carrossel dão ou o que os alienígenas levam, o menor dos dois. com o robô, conta também o que ele consegue carregar ---------- */
const taxaOrd = () => S.lunar.vacas.slice(0, S.lunar.ord).reduce((s, v) => s + VACAS[v].m, 0) / LO.seg * ritmoO(), taxaLeite = () => { const L = S.lunar; return L.leiteria && L.ord ? Math.min(Math.min(taxaOrd(), L.rleite ? valL('lleva') / (2.7 + valL('lleva') * .09) : 99), pedeO() / voltaN()) * precoLeite() : 0; };
/* ---------- montar e desmontar ---------- */
const novaLeite = () => ({ leiteria: 0, labl: 0, rleite: 0, ordg: 0, ord: 0, leite: 0, lata: 0, carga: 0, valeC: 0, viag: 0, estud: 0, estq: 0, bleite: 0, vleite: 0, aleite: 0 }), pedeO = () => Math.round(valL('lnave') * .4), LIMLE = { leiteria: 1, labl: 1, rleite: 1, ordg: 1, ord: 8, leite: 99, carga: 99, bleite: 99, estud: DESCOB, estq: 999 };
function confereLeite(D, vacas) { const L = novaLeite(); for (const c in L) L[c] = Math.floor(numero(D[c], LIMLE[c] || 1e12) || 0); L.labl = L.estq = 0; L.ord = Math.min(L.ord, Math.max(0, vacas.length - 1), L.ordg ? 8 : 4); return L; }
/* o que estava no cargueiro, que saiu do jogo, vira cristais ao abrir */
const devolveL = L => { const v = L.carga ? L.valeC : 0; L.carga = L.valeC = 0; return v; };
function montaLeite() { Object.assign(BL, { giro: 0, tMao: 0, fre: [], tFre: 0, turbo: 0, rob: { x: 46.6, y: 16.6, lt: 0, t: 0, esp: 1, usa: 0 } }); EL.lt = 0; for (const v of BL.vac) { v.leite = sorte(2, LO.seg); if (v.i < S.lunar.ord) [v.x, v.y] = lugarO(v.i); } }
/* o que estava na mão volta para o tanque ao viajar */
function guardaLeite() { if (!BL.rob) return; S.lunar.leite = Math.min(99, S.lunar.leite + (EL.lt || 0) + BL.rob.lt); EL.lt = BL.rob.lt = 0; }
const lugarO = i => { const a = BL.giro + i * 6.2832 / vagasO(); return [LO.car[0] + Math.cos(a) * LO.raio, LO.car[1] + Math.sin(a) * LO.raio]; };
/* ---------- a cada quadro ---------- */
function leiteL(dt) {
  const L = S.lunar, m = 1 / valL('lluva'), cap_ = valL('llata'); BL.giro = (BL.giro + dt * .22) % 6.2832; BL.tMao -= dt;
  conduzL(dt);
  /* ordenha: cada vaca enche um latão no seu ritmo. com o tanque cheio, esperam */
  for (const v of BL.vac) if (v.i < L.ord && !v.z) { v.leite -= dt * VACAS[v.tp].m * ritmoO(); if (v.leite <= 0) { if (L.leite >= valL('ltanque')) { v.leite = .4; continue; } v.leite += LO.seg; L.leite++; L.lata++; voaL('leite', { x: v.x, y: v.y, z: 16 }, { x: LO.car[0], y: LO.car[1], z: 40 }, .4); } }
  /* o jogador: enche o carrinho no tanque; entrega no balcão. as máquinas de fusão recebem em fusaoL */
  if (BL.tMao <= 0) {
    if (L.leite > 0 && EL.lt < cap_ && dentro(EL, LO.tanque, .1)) { L.leite--; EL.lt++; BL.tMao = .1 * m; som('pega'); voaL('leite', { x: LO.car[0], y: LO.car[1] + 1, z: 26 }, { siga: EL, x: 0, y: 0, z: 40 }, .2); }
    else if (EL.lt > 0 && cabeO() && dentro(EL, LO.carga, .1)) { EL.lt--; BL.tMao = .1 * m; som('entrega'); poeCarga(EL); }
  }
  BL.turbo = Math.max(0, BL.turbo - dt); freguesO(dt);
  if (L.rleite) leiteiroL(BL.rob, dt);
}
/* vacas seguem o jogador do curral ao carrossel. quem não chegou lá continua sendo do curral */
const seguindo = () => BL.vac.filter(v => v.segue), faltaO = () => Math.min(vagasO(), estrela()) - S.lunar.ord;
function conduzL(dt) {
  const L = S.lunar, F = seguindo(); let alvo = EL;
  if (F.length < Math.min(LO.junto, faltaO()) && dentro(EL, LO.porta, .2) && (BL.tChama = (BL.tChama || 0) - dt) <= 0) { BL.tChama = .35; const pos = L.ord + F.length; let j = -1; for (const v of BL.vac) if (v.i >= pos && v.i !== estrela() && v.em && !v.z && (j < 0 || VACAS[v.tp].m > VACAS[L.vacas[j]].m)) j = v.i;
    if (j >= 0) { const a = BL.vac.find(v => v.i === j), b = BL.vac.find(v => v.i === pos); if (b && a !== b) { [L.vacas[j], L.vacas[pos]] = [L.vacas[pos], L.vacas[j]]; b.i = j; b.em = 0; a.i = pos; } a.segue = 1; a.em = 0; som('pega'); dizL(a.x, a.y, 40, VACAS[a.tp].nome, '#ffffff'); } }
  for (const v of seguindo().sort((a, b) => a.i - b.i)) { const d = Math.hypot(alvo.x - v.x, alvo.y - v.y), q = 1.15; v.t += 0; if (d > q) { const p = Math.min(1, (d - q) / d, dt * (valL('lbota') + 1) / d), dx = alvo.x - v.x, dy = alvo.y - v.y; v.x += dx * p; v.y += dy * p; if (Math.abs(dx - dy) > .1) v.esp = dx - dy > 0 ? 1 : 0; v.anda = 1; } else v.anda = 0; alvo = v; }
  if (F.length && dentro(EL, LO.sobe, .25)) { const v = F.sort((a, b) => a.i - b.i)[0]; if (Math.hypot(v.x - EL.x, v.y - EL.y) < 2.2 && (BL.tSobe = (BL.tSobe || 0) - dt) <= 0) { BL.tSobe = .5; v.segue = v.anda = 0; v.em = 1; v.pula = 1; v.leite = 3; v.de = [v.x, v.y]; L.ord++; som('lugar'); dizL(...LO.car, 60, L.ord + '/' + vagasO(), '#7dffc0', 1.2); } }
  for (const v of BL.vac) if (v.i < L.ord) { const [x, y] = lugarO(v.i); v.em = 1; v.segue = 0; if (v.pula > 0) { v.pula = Math.max(0, v.pula - dt * 2); const u = 1 - v.pula; v.x = v.de[0] + (x - v.de[0]) * u; v.y = v.de[1] + (y - v.de[1]) * u; } else { v.x = x; v.y = y; } const a = BL.giro + v.i * 6.2832 / vagasO(); v.esp = -Math.sin(a) - Math.cos(a) > 0 ? 1 : 0; }
}
/* ---------- balcão do leite: os alienígenas descem do disco, fazem fila, levam os latões, pagam e sobem dali mesmo ---------- */
const cabeO = () => S.lunar.bleite < valL('lnave'), lugarB = i => [LO.loja[0] + .55 + i % 5 * .66, LO.loja[1] + .35 + (i / 5 | 0) % 2 * .45, 19 + (i / 10 | 0) * 11];
function poeCarga(de) { const [x, y, z] = lugarB(S.lunar.bleite++); voaL('leite', { x: de.x, y: de.y, z: 36 }, { x, y, z }, .25); }
function freguesO(dt) {
  const L = S.lunar, F = BL.fre.filter(c => !c.vai); if ((BL.tFre -= dt) <= 0 && F.length < 2) { BL.fre.push({ s: Math.random() * L.seres | 0, x: LO.disco[0], y: LO.disco[1], z: 46, quer: Math.max(2, pedeO() + (Math.random() * 3 | 0) - 1), tem: 0, vai: 0, sp: 0, t: Math.random() * 6, anda: false }); BL.tFre = voltaN(); }
  for (const c of BL.fre) if (c.vai) { c.t += dt; if ((c.vai -= dt) < .1) { c.vai = .1; c.z += dt * 75; } }
  F.forEach((c, i) => {
    c.t += dt; if (c.z > 0) { c.z = Math.max(0, c.z - dt * 70); return; } const x = LO.fila[0] + i * 1.6, y = LO.fila[1], d = Math.hypot(x - c.x, y - c.y), p = Math.min(1, 6 * dt / (d || 1)); c.anda = d > .06; c.x += (x - c.x) * p; c.y += (y - c.y) * p; if (c.anda || i || (c.sp -= dt) > 0 || L.bleite <= 0) return;
    c.sp = .1; const [a, b, z] = lugarB(--L.bleite); c.tem++; voaL('leite', { x: a, y: b, z }, { siga: c, x: 0, y: 0, z: 26 }, .18); if (c.tem < c.quer) return;
    const v = Math.round(c.quer * precoLeite()); c.vai = .5; L.vleite += c.quer; L.aleite++; ganhaL(v); som('moeda'); dizL(c.x, c.y, 70, '+' + dinheiro(v), '#8ff6ff', 1.4); if (!L.rleite) for (let j = 0; j < 5; j++) voaL('cris', { x: c.x, y: c.y, z: 24 }, { siga: EL, x: 0, y: 0, z: 30 }, .5, null, j * .06);
  });
  BL.fre = BL.fre.filter(c => !(c.vai && c.z > 46));
}
/* ---------- robô leiteiro: do tanque ao balcão, sem parar ---------- */
function leiteiroL(b, dt) {
  const L = S.lunar, n = valL('lleva'), vai = z => { const q = meioDe(z), d = Math.hypot(q.x - b.x, q.y - b.y); b.anda = d > .15; if (!b.anda) return true; const p = Math.min(1, dt * 4.6 / d), dx = q.x - b.x, dy = q.y - b.y; b.x += dx * p; b.y += dy * p; if (Math.abs(dx - dy) > .1) b.esp = dx - dy > 0; b.t += dt; return false; };
  b.usa = Math.max(0, b.usa - dt); if (b.usa) { b.anda = false; return; }
  if (b.lt) { if (vai(LO.carga) && cabeO()) { b.lt--; poeCarga(b); b.usa = .09; } return; }
  if (vai(LO.tanque) && L.leite >= Math.min(n, 3)) { b.lt = Math.min(n, L.leite); L.leite -= b.lt; voaL('leite', { x: LO.car[0], y: LO.car[1] + 1, z: 26 }, { x: b.x, y: b.y, z: 40 }, .25); b.usa = .35; }
}
/* ---------- para onde ir, só na primeira vez de cada coisa ---------- */
function guiaO() {
  const L = S.lunar, em = (z, s, h = 14) => ({ ...meioDe(z), z: h, s }); if (!L.leiteria) return null; const f = seguindo().length; if (f && (f >= Math.min(LO.junto, faltaO()) || !dentro(EL, LO.porta, .6))) return em(LO.sobe, 'Suba as vacas'); if (L.ord < vagasO() && faltaO() > 0 && (L.ord < 4 || L.ordg)) return em(LO.porta, 'Chame as vacas');
  if (!L.vleite) { if (EL.lt && (EL.lt >= valL('llata') || !L.leite)) return em(LO.carga, 'Venda o leite'); return L.leite ? em(LO.tanque, 'Pegue o leite') : null; } return null;
}
/* ---------- o ritmo da Lua inteira: quanto cada etapa custa a mais que os preços escritos acima. o primeiro nível de cada item sobe menos, para o começo não travar ---------- */
const CUSTOL = { quintal: 2, base: 2.1, leite: 5.5 };
{
  const arruma = v => { const c = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / c) * c; }, etapa = a => a === 'Leite' ? 'leite' : a === 'Base' || a === 'Tripulação' ? 'base' : 'quintal';
  for (const a of LOJAL) for (const i of a.itens) { const m = CUSTOL[etapa(a.aba)]; i.p = i.p.map((v, n) => arruma(v * (n || m === CUSTOL.leite ? m : 1 + (m - 1) / 2))); }
  for (const p of placasL) p.preco = arruma(p.preco * (p.id === 'robo' ? 1.4 : CUSTOL[['leiteria', 'rleite', 'ordg'].includes(p.id) ? 'leite' : ['base', 'curral'].includes(p.id) ? 'base' : 'quintal']));
}
