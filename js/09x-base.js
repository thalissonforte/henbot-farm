/* Henbot Farm — segunda fase da Lua: a base lunar. Um lugar só, com partes que se liberam por dentro, como a Central.
   Disco: o jogador vai à Terra e abduz vacas (09y-abducao.js). Estúdio: os alienígenas nunca viram uma vaca e pagam por uma foto com ela.
   Cada fatia tem uma coisa só. A que ainda não foi comprada aparece apagada, com um holograma do que vai ter: a leiteria. Do lado direito fica a entrada da praça de fusão (09zd-fusao-lua.js). A equipe se contrata no botão Equipe, ao lado da Loja.
   Tudo o que se guarda fica em S.lunar; o que acontece agora, em BL. */
'use strict';
const LB = {
  /* a praça: um círculo dividido em fatias. o meio (até r) fica livre, e a passarela do quintal passa entre as fatias de fotos e de voo */
  c: [41, 11], R: 18, r: 6.2, pas: [16, 9.5, 36, 12.5], chao: { x: 27, y: 9.5, r: 37 },
  /* fatia: de que ângulo a que ângulo (0 = direita da tela, 90 = para baixo), cor, o que ela precisa ter comprado e o nome */
  fatias: { fotos: [225, 286, '#463c78', 'base'], entrada: [286, 399, '#2b2f52', 'base'], leiteria: [399, 471, '#3d5180', 'leiteria'], pasto: [471, 529, '#364f6b', 'base'], voo: [529, 585, '#3a3f66', 'base'] },
  disco: [29.4, 16.2], pad: { x: 29.6, y: 19.2, w: 2.2, h: 2 }, piloto: [34.2, 16.8], pen: [39.9, 23.5],
  ravi: [34.9, 18],
  /* estúdio: a vaca no palco, o alienígena ao lado dela, a câmera na frente e a fila à direita. quem já tem a foto sobe dali mesmo, sem cruzar com a fila */
  palco: [28.2, 3.4], pose: [30.8, 3], camera: { x: 27.8, y: 6.1, w: 2.2, h: 2 }, fila: [33.3, 2.8], desce: [33.6, -.4],
  vem: 2.6, extra: 8, extraP: 3   // segundos por foto; segundos de renda da vaca que volta para casa (com o jogador e com o piloto)
};
/* um ponto da praça: ângulo e distância do centro */
const naPraca = (a, r) => { const q = a * Math.PI / 180, u = Math.cos(q) * r * .7071, v = Math.sin(q) * r * .7071; return [LB.c[0] + u + v, LB.c[1] + v - u]; };
const meioF = f => (LB.fatias[f][0] + LB.fatias[f][1]) / 2, abertaF = f => !!S.lunar[LB.fatias[f][3]], placaF = f => { const [x, y] = naPraca(meioF(f), 4.3); return { x: x - 1.05, y: y - 1, w: 2.1, h: 2 }; };
/* em que fatia está este ponto. '' = meio; null = fora da praça */
function fatiaDe(x, y) { const X = x - LB.c[0], Y = y - LB.c[1], d = Math.hypot(X, Y); if (d > LB.R) return null; if (d < LB.r) return ''; const a = (Math.atan2(X + Y, X - Y) * 57.29578 + 360) % 360; for (const f in LB.fatias) { const [p, q] = LB.fatias[f]; if (a >= p && a < q || a + 360 >= p && a + 360 < q) return f; } return null; }
const noVao = (x, y) => x < LB.c[0] && Math.abs(y - LB.c[1]) < 1.6, naBase = (x, y) => { if (!S.lunar.base) return false; const P = LB.pas; if (x >= P[0] && x <= P[2] && y >= P[1] && y <= P[3]) return true; const f = fatiaDe(x, y); return f === '' || !!f && abertaF(f) || naFus(x, y); };
/* m = quanto a foto vale por causa dela, comparado com a malhada; l = linha do álbum; r = raridade. da Terra só vêm as três primeiras: as outras nascem na fusão. NUNCA mudar a ordem: o número fica guardado */
const VACAS = [{ nome: 'Malhada', m: 1, l: 0, r: 0 }, { nome: 'Caramelo', m: 1.2, l: 0, r: 0 }, { nome: 'Cinta-branca', m: 1.5, l: 0, r: 1 }, { nome: 'Dourada', m: 2.5, l: 2, r: 1 }, { nome: 'Estelar', m: 4, l: 3, r: 2 },
  { nome: 'Cacau', m: 1.7, l: 1, r: 0 }, { nome: 'Menta', m: 1.8, l: 1, r: 0 }, { nome: 'Abelha', m: 2.2, l: 1, r: 1 }, { nome: 'Cristal', m: 2.6, l: 2, r: 1 }, { nome: 'Neon', m: 3.6, l: 2, r: 2 }, { nome: 'Lunar', m: 3, l: 3, r: 1 }, { nome: 'Supernova', m: 6, l: 3, r: 3 }];
const raioC = () => S.lunar.curral ? 4.7 : 3.4, vagasV = () => (S.lunar.curral ? 10 : 4) + S.lunar.ord, /* quem sobe no carrossel abre lugar no pasto */ noPasto = v => v.i >= S.lunar.ord && v.i !== estrela(), estrela = () => S.lunar.vacas.length - 1; /* a vaca da foto é sempre a mesma: a primeira que chegou, guardada no fim da lista */
/* o curral é redondo. as vacas ficam em três fileiras, vistas da tela, sem uma cobrir a outra */
const VAGA3 = [[0, -1], [-1.6, 1.4], [1.6, 1.4]], VAGA9 = [[0, .4], [-2.9, .4], [2.9, .4], [-2.2, 3.4], [2.2, 3.4], [-2.2, -2.6], [2.2, -2.6], [0, 3.4], [0, -2.6]];
function lugarV(v) { if (v.i === estrela()) return LB.palco; if (v.vaga === undefined) { const u = new Set(BL.vac.filter(q => q !== v && noPasto(q)).map(q => q.vaga)); v.vaga = 0; while (u.has(v.vaga)) v.vaga++; } const V = S.lunar.curral ? VAGA9 : VAGA3, [a, b] = V[v.vaga % V.length]; return [LB.pen[0] + .7071 * (a + b), LB.pen[1] + .7071 * (b - a)]; }
/* a equipe é de astronautas, cada um com um trabalho. os alienígenas são só clientes. nível 0 = ainda não trabalha aqui */
const nivelA = ['lglub', 'lfungo', 'ltrio', 'lluma', 'lcompri'], temA = i => nivelL(nivelA[i]) > 0, quantosA = () => nivelA.filter((_, i) => temA(i)).length;
/* eq: esta lista abre pelo botão Equipe, ao lado da Loja, e não aparece dentro da loja */
const temEquipeL = () => S.lunar.base > 0 && S.lunar.turistas > 2;
LOJAL.push({ aba: 'Tripulação', eq: 1, se: temEquipeL, itens: [
  { id: 'lluma', ic: 'trip3', nome: 'Stela, fotógrafa', faz: 'Tira as fotos sozinha', dica: 'Fica na câmera, e os cristais caem direto na conta. Promovida, as fotos dela valem mais.', v: [0, 1, 1.3, 1.7], p: [2500, 14000, 70000], mostra: v => v ? pct(1)(v) : 'Contratar' },
  { id: 'lfungo', ic: 'trip1', nome: 'Breno, tratador', faz: 'Vacas bonitas: a foto vale mais', dica: 'Escova todas as vacas antes de elas irem para a foto.', v: [1, 1.4, 1.8, 2.3], p: [3500, 18000, 85000], mostra: v => v > 1 ? pct(1)(v) : 'Contratar' },
  { id: 'lglub', ic: 'trip0', nome: 'Ravi, piloto', faz: 'Busca vacas sozinho', dica: 'Vai à Terra com um disco só dele. Você continua podendo ir quando quiser.', v: [0, 40, 28, 18], p: [4500, 20000, 90000], mostra: v => v ? 'A cada ' + v + ' s' : 'Contratar' },
  { id: 'ltrio', ic: 'trip2', nome: 'Aya, guia', faz: 'A fila da foto anda mais rápido', dica: 'Chama o próximo da fila assim que a foto sai.', v: [1, 1.4, 1.9, 2.5], p: [5000, 24000, 100000], mostra: v => v > 1 ? pct(1)(v) : 'Contratar' },
  { id: 'lcompri', ic: 'trip4', nome: 'Ícaro, cientista', faz: 'Cabem mais vacas no disco', dica: 'Quantas vacas você traz em cada viagem. Ele também leva leite do tanque para as máquinas de fusão.', v: [2, 3, 4, 6], p: [6000, 28000, 110000], mostra: v => v + ' vacas' }] },
{ aba: 'Base', se: () => S.lunar.base, itens: [
  { id: 'lingresso', ic: 'foto', nome: 'Moldura da foto', faz: 'Cada foto paga mais', dica: 'O preço da foto sobe para cada vaca que você tem. Vaca rara conta mais.', v: [10, 15, 22, 33], p: [2000, 16000, 80000], mostra: v => '◆' + v + ' por vaca' },
  { id: 'lfacho', ic: 'disco', nome: 'Facho forte', faz: 'As vacas sobem mais rápido', dica: 'Menos tempo parado em cima de cada vaca, na Terra.', v: [1, 1.4, 1.9], p: [6000, 30000], mostra: pct(1) },
  { id: 'lmotor', ic: 'foguete', nome: 'Motor do disco', faz: 'O disco voa mais rápido', dica: 'Você alcança as vacas antes que elas corram.', v: [7, 8.6, 10.5], p: [8000, 36000], mostra: pct(7) },
  { id: 'ltempo', ic: 'bateria', nome: 'Bateria do disco', faz: 'Mais tempo na Terra', dica: 'Quantos segundos dura cada viagem.', v: [14, 18, 24], p: [10000, 42000], mostra: v => v + ' s' }] });
for (const a of LOJAL) for (const i of a.itens) { i.lua = 1; ITEML[i.id] = i; }
/* ---------- compras no chão. a primeira abre a base; as outras, dentro dela, uma de cada vez ---------- */
const abreParte = (c, x, y) => { S.lunar[c] = 1; malhaL = null; festaL(x, y, 60); BL.foco = { x, y, t: 2.6 }; BL.cres[c] = 0; };
placasL.push(
  { id: 'base', ic: 'disco', x: 13, y: 9.9, w: 2.2, h: 2.2, nome: 'Base lunar', preco: 3000, ve: () => S.lunar.antena > 0 && !S.lunar.base, tem: () => S.lunar.base > 0, faz() { abreParte('base', ...LB.c); BL.foco.t = 4; BL.cresce = 0; return ['Base lunar aberta!', 'Os alienígenas nunca viram uma vaca. Busque uma na Terra e venda fotos com ela.', 'foto']; } },
  { id: 'curral', ic: 'vaca0', ...placaF('pasto'), nome: 'Curral maior', preco: 9000, ve: () => quantosA() > 0 && !S.lunar.curral, tem: () => S.lunar.curral > 0, faz() { abreParte('curral', ...LB.pen); return ['Curral maior pronto!', 'Agora cabem 10 vacas.', 'vaca0']; } }
);
/* os ids 'posto', 'hangar', 'radar', 'mar1' e 'rara' já foram usados por missões que saíram. não usar de novo */
METL.push(
  ['t5', 0, 'Tire 5 fotos com a vaca', 5, () => S.lunar.turistas, 500, 'foto'], ['t40', 0, 'Tire 40 fotos', 40, () => S.lunar.turistas, 2500, 'foto'], ['t150', 0, 'Tire 150 fotos', 150, () => S.lunar.turistas, 9000, 'foto'], ['t500', 0, 'Tire 500 fotos', 500, () => S.lunar.turistas, 25000, 'foto'],
  ['base', 1, 'Abra a base lunar', 1, () => S.lunar.base, 400, 'disco'], ['curral', 1, 'Aumente o curral', 1, () => S.lunar.curral, 1500, 'vaca0'], ['disco1', 1, 'Melhore o disco', 1, () => nivelL('lfacho') + nivelL('lmotor') + nivelL('ltempo'), 3000, 'disco'], ['vc10', 1, 'Tenha 10 vacas na Lua', 10, () => S.lunar.vacas.length, 15000, 'vaca1'],
  ['a2', 2, 'Abduza 2 vacas', 2, () => S.lunar.abd, 400, 'vaca0'], ['c1', 2, 'Contrate 1 astronauta', 1, quantosA, 800, 'trip3'], ['c3', 2, 'Contrate 3 astronautas', 3, quantosA, 3000, 'trip1'], ['a15', 2, 'Abduza 15 vacas', 15, () => S.lunar.abd, 4000, 'vaca1'], ['c5', 2, 'Contrate os 5 astronautas', 5, quantosA, 8000, 'trip4']
);
/* ---------- renda das fotos ---------- */
const pagaT = () => Math.round(S.lunar.vacas.reduce((s, v) => s + VACAS[v].m, 0) * bonusE(1, 1.5) * bonusE(5, 2) * bonusF('foto') * dobroL() * valL('lingresso') * valL('lfungo') * Math.max(1, valL('lluma'))), cadaT = () => LB.vem / valL('ltrio');
const taxaCurral = () => S.lunar.base && S.lunar.vacas.length ? pagaT() / cadaT() : 0;
/* ---------- montar ---------- */
function montaBase() {
  const L = S.lunar; Object.assign(BL, { vac: [], tur: [], tTur: 1, foto: 0, flash: 0, cres: {}, glub: { t: 0, est: '' }, cresce: 1, ica: { x: 0, y: 0, t: 0, onde: '' }, fus: novoFus(), bre: { x: 38, y: 25.4, t: 0, v: null, faz: 0 } }); Object.assign(LANCA, { t: 0, fora: true }); ABD.on = false;
  if (L.ingr) { L.cr += L.ingr; L.tot += L.ingr; L.ingr = 0; }
  L.vacas.forEach((tp, i) => { const v = { tp, i, z: 0, em: 1, t: sorte(0, 9), esp: i % 2 }; [v.x, v.y] = lugarV(v); BL.vac.push(v); });
}
/* uma vaca chegou. com o curral cheio, a melhor fica no lugar da pior; se não for melhor, ela é estudada, rende cristais e volta para casa */
function chegaVaca(tp, so, alto = 0, nasceu = false) {
  const L = S.lunar, [a, b] = so ? LB.piloto : LB.disco; if (!nasceu) { L.abd++; if (!L.avac[tp]) L.avac[tp] = 1; } if (L.vacas.length < vagasV()) { const e = L.vacas.length, i = Math.max(0, e - 1), s = BL.vac.find(v => v.i === e - 1); L.vacas.splice(i, 0, tp); if (s) s.i = e; BL.vac.push({ tp, i, x: a, y: b, z: 46 + alto, em: 0, t: 0, esp: 1, leite: 5 }); return; }
  let p = 0; L.vacas.forEach((v, i) => { if (i !== estrela() && VACAS[v].m < VACAS[L.vacas[p]].m) p = i; }); if (VACAS[tp].m > VACAS[L.vacas[p]].m) { L.vacas[p] = tp; const v = BL.vac.find(q => q.i === p); if (v) Object.assign(v, { tp, x: a, y: b, z: 46 + alto, em: 0 }); dizL(a, b, 60, VACAS[tp].nome + '!', '#ffe27a', 1.4); return; }
  const v = Math.max(80, Math.round(taxaG() * (so ? LB.extraP : LB.extra))); ganhaL(v); dizL(a, b, 60, '+' + dinheiro(v), '#8ff6ff', 1.3); for (let i = 0; i < 4; i++) voaL('cris', { x: a, y: b, z: 20 }, { siga: EL, x: 0, y: 0, z: 30 }, .5, null, i * .06);
}
/* ---------- partir para a Terra: parar no quadrado do disco. depois de voltar, é preciso sair dele antes de ir de novo ---------- */
const LANCA = { t: 0, dura: 1.4, fora: true };
function esperaAbd(dt) { if (!dentro(EL, LB.pad)) { LANCA.t = 0; LANCA.fora = true; return; } if (!LANCA.fora || EL.anda || ABD.on || VIA.t >= 0) { LANCA.t = 0; return; } LANCA.t += dt; if (LANCA.t >= LANCA.dura) { LANCA.t = 0; LANCA.fora = false; comecaAbd(); } }
/* ---------- a cada quadro ---------- */
function baseL(dt) {
  const L = S.lunar; BL.cresce = Math.min(1, BL.cresce + dt * .8); esperaAbd(dt);
  for (const v of BL.vac) { v.t += dt; if (v.z > 0) { v.z = Math.max(0, v.z - dt * 60); continue; } if (v.em || v.segue) continue; if (v.i < L.ord) continue; const [x, y] = lugarV(v), d = Math.hypot(x - v.x, y - v.y), p = Math.min(1, dt * 3.4 / (d || 1)); v.x += (x - v.x) * p; v.y += (y - v.y) * p; v.esp = 1; if (d < .08) { v.em = 1; v.esp = v.i % 2; } }
  for (const c in BL.cres) BL.cres[c] = Math.min(1, BL.cres[c] + dt * 1.1); fotosL(dt); if (temA(0)) glubL(BL.glub, dt); if (temF()) fusaoL(dt); if (temA(1)) brenoL(BL.bre, dt); if (temA(4)) icaroL(BL.ica, dt);
}
/* estúdio. fase 0: chega e fica na fila; 1: faz pose ao lado da vaca; 2: mostra a foto; 3: sobe num facho de luz */
const fotografa_ = () => temA(3) || dentro(EL, LB.camera, .1), vacaPronta = () => { const v = BL.vac.find(q => q.i === estrela()); return !!v && !!v.em && !v.z; };
function fotosL(dt) {
  const L = S.lunar, T = BL.tur, [a, b] = LB.desce, vel = 4.4 * Math.pow(valL('ltrio'), .9), F = T.filter(c => c.fase === 0); BL.flash = Math.max(0, BL.flash - dt * 3.5);
  if ((BL.tTur -= dt) <= 0 && F.length < 2 && L.vacas.length) { T.push({ s: Math.random() * L.seres | 0, x: a, y: b, z: 46, fase: 0, t: Math.random() * 6, anda: false }); BL.tTur = cadaT() * .8; }
  if (F.length && vacaPronta() && !T.some(c => c.fase === 1 || c.fase > 1 && c.z < 12) && Math.hypot(F[0].x - LB.fila[0], F[0].y - LB.fila[1]) < .5) { F[0].fase = 1; BL.foto = 0; }
  let n = 0; for (const c of T) {
    c.t += dt; if (c.fase > 1) { if ((c.sobe -= dt) <= 0) { c.fase = 3; c.z += dt * 75; } continue; } if (c.z > 0) { c.z = Math.max(0, c.z - dt * 70); if (c.fase === 0) n++; continue; }
    const alvo = c.fase === 0 ? [LB.fila[0], LB.fila[1] + n++ * 1.35] : LB.pose;
    const [x, y] = alvo, d = Math.hypot(x - c.x, y - c.y), p = Math.min(1, dt * vel / (d || 1)); c.x += (x - c.x) * p; c.y += (y - c.y) * p; c.anda = d > .06; if (c.anda) continue;
    if (c.fase === 1) { if (vacaPronta() && fotografa_()) { BL.foto += dt / (cadaT() * .62); if (BL.foto >= 1) { const v = pagaT(); BL.foto = 0; BL.flash = 1; c.fase = 2; c.sobe = Math.min(.6, cadaT() * .2); c.anda = false; c.foto = L.vacas[estrela()]; if (++L.turistas === 3 && noLaco) faixa('Equipe liberada!', 'Contrate astronautas no botão ao lado da loja.', 'trip3'); ganhaL(v); som('moeda'); dizL(c.x, c.y, 66, '+' + dinheiro(v), '#8ff6ff', 1.3); if (!temA(3)) for (let j = 0; j < 5; j++) voaL('cris', { x: c.x, y: c.y, z: 24 }, { siga: EL, x: 0, y: 0, z: 30 }, .4, null, j * .05); } } }
  }
  BL.tur = T.filter(c => !(c.fase === 3 && c.z > 46));
}
/* o piloto contratado: metade do tempo ao lado do disco, contando até a próxima busca; na outra metade, busca uma vaca */
const faltaP = () => Math.max(1, Math.ceil(valL('lglub') / 2 - BL.glub.t));
function glubL(q, dt) { q.t += dt; if (q.t < valL('lglub') / 2) return; q.t = 0; if (!q.est) { q.est = 'fora'; return; } q.est = ''; chegaVaca(sorteiaVaca(), true); }
/* o tratador escova uma vaca do pasto de cada vez; o cientista se divide entre as duas máquinas de fusão, e leva a elas um pouco do leite do tanque */
const vaiT = (q, x, y, v, dt) => { const d = Math.hypot(x - q.x, y - q.y); q.anda = d > .1; if (!q.anda) return true; const p = Math.min(1, dt * v / d), dx = x - q.x, dy = y - q.y; q.x += dx * p; q.y += dy * p; if (Math.abs(dx - dy) > .1) q.esp = dx - dy > 0; return false; };
function brenoL(q, dt) {
  q.t += dt; if (!q.v || !BL.vac.includes(q.v) || !noPasto(q.v) || q.v.segue || !q.v.em) { q.faz = 0; const V = BL.vac.filter(v => noPasto(v) && v.em && !v.segue && !v.z && v !== q.ult); q.v = V[Math.random() * V.length | 0] || null; if (!q.v) { vaiT(q, 38, 25.4, 2, dt); return; } }
  if (vaiT(q, q.v.x + .3, q.v.y + 1, 2, dt)) { q.esp = true; if ((q.faz += dt) > 4) { q.ult = q.v; q.v = null; } }
}
function icaroL(q, dt) {
  const L = S.lunar, O = { v: FZ.v.gente, l: FZ.l.gente, voo: [33.6, 20.2] }, tem = [L.fusv && 'v', L.fusl && 'l'].filter(Boolean); if (!tem.length) tem.push('voo'); if (!tem.includes(q.onde)) { q.onde = tem[0]; q.t = q.junta = 0; [q.x, q.y] = O[q.onde]; }
  if (!vaiT(q, ...O[q.onde], 2.6, dt)) return; q.esp = false; if ((q.t += dt) > 24 && tem.length > 1) { q.t = 0; q.onde = q.onde === 'v' ? 'l' : 'v'; return; }
  if (q.onde !== 'voo' && (q.junta = (q.junta || 0) + dt) > FZ.ajuda) { q.junta = 0; if (L.leite > 0 && faltaF(q.onde) > 0) { L.leite--; enche(q.onde, { x: q.x, y: q.y }); } }
}
function sorteiaVaca() { const r = Math.random(), L = S.lunar; return r > .72 && L.abd >= 6 ? 2 : r > .42 ? 1 : 0; }
/* ---------- para onde ir agora, só na primeira vez de cada parte ---------- */
function guiaB() {
  const L = S.lunar, em = (z, s, h = 14) => ({ ...meioDe(z), z: h, s }); if (!L.base) return null; if (!L.abd) return em(LB.pad, 'Buscar vacas');
  if (L.turistas < 3 && !dentro(EL, LB.camera) && BL.tur.some(c => c.fase === 1)) return em(LB.camera, 'Tire a foto'); return guiaF() || guiaO();
}
/* ---------- o que vem do aparelho ---------- */
/* posto, hangar, radar e laboratório do leite saíram do jogo. quem pagou por eles recebe os cristais de volta ao abrir, uma vez só. as descobertas já feitas (estud) continuam valendo */
const devolveB = (D, pago) => { let v = 0; for (const [c, p] of [['posto', 2000], ['hangar', 26000], ['radar', 190000], ['labl', 500000]]) { v += D[c] === 1 ? p : pago[c] || 0; delete pago[c]; } return v; };
const novaBase = () => ({ base: 0, posto: 0, curral: 0, hangar: 0, radar: 0, vacas: [], abd: 0, turistas: 0, ingr: 0, sinal: 0, marc: 0 });
function confereBase(D) { const L = novaBase(); for (const c in L) if (c !== 'vacas') L[c] = Math.floor(numero(D[c], c === 'ingr' ? 1e12 : c === 'abd' || c === 'turistas' || c === 'marc' ? 1e9 : c === 'sinal' ? 4 : 1) || 0); L.posto = L.hangar = L.radar = L.sinal = 0; L.vacas = (Array.isArray(D.vacas) ? D.vacas : []).filter(v => Number.isInteger(v) && VACAS[v]).slice(0, (L.curral ? 10 : 4) + (Math.floor(numero(D.ord, 8)) || 0)); return L; }
