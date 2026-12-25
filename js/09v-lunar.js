/* Henbot Farm — a granja lunar, primeira etapa: recomeçar pequeno, como na Terra. Pegar os ovos do chão, entregar no
   balcão, receber no quadrado e comprar. Quem compra são os alienígenas, que descem de um disco.
   É um mundo à parte, com chão, câmera e moeda próprios (cristais). A Terra continua rendendo enquanto o jogador está aqui.
   Só S.lunar é guardado. BL é o que está acontecendo agora e some ao fechar o jogo. */
'use strict';
const LU = {
  T: 16, chao: { x: 8, y: 8, r: 20 }, fog: [3, 3], emb: { x: .9, y: 5, w: 2.1, h: 2 },
  venda: { x: 7.7, y: 12.9, w: 4.4, h: 1.75 }, caixa: { x: 13.1, y: 12.9, w: 1.7, h: 1.7 },
  casa: [11.4, .9, 15.4, 4.1], pol: [2.6, -7.4, 15.4, -.6], cesto: { x: 8.2, y: 3, w: 2.2, h: 2 }, calha: [9.3, -2.2], ant: [-1.4, 8.4], discos: [[21, 17], [19, 22.6]], sai: 19.4,
  bota: [4.6, 7.4], cliente: [2.1, 3.5], fama: .1, fila: 5, vitrine: [.4, 2.4], maxChao: 60, antena: 1.8, fora: 7200
};
const EL = { x: 8, y: 9.4, anda: 0, face: 'f', esp: false, rota: null, preso: 0, leva: 0, indo: 0 };
const BL = { t: 0, gal: [], ovos: [], bots: [], cli: [], voa: [], txt: [], depois: [], naves: [], tCli: 0, tPega: 0, tSem: 0, tSolta: 0, tRec: 0, soma: 0, taxaT: 0, tTaxa: 0, ja: false, naPl: 0, fica: 0, centro: false, foco: null };
const VIA = { t: -1, vai: false, dur: 2.6 };
const naLua = () => !!S.lunar && !!S.lunar.em, podeLua = () => !!S.lab && !!S.lab.lua;
/* v 2 = esta etapa. ovos = ovos vendidos; atend = alienígenas atendidos; seres = quantos tipos já apareceram; caixa = cristais no chão */
const novaLunar = () => ({ v: 2, em: 0, q: 0, cr: 0, tot: 0, ids: [], casa: 0, pol: 0, bots: 0, antena: 0, balcao: 0, caixa: 0, passo: 0, peg: 0, ovos: 0, atend: 0, ups: 0, seres: 1, nmis: 0, n: {}, feitas: {}, pago: {}, ...novaBase(), ...novaLeite(), ...novaFusao(), ...novoCambio() });
/* as três da tripulação chegam primeiro. as outras vêm do álbum, das comuns às lendárias */
function proxGal() { const L = S.lunar.ids, F = q => q.filter(e => !L.includes(e.id)).sort((a, b) => a.r - b.r || a.n - b.n)[0]; return F(minhas()) || F(ALBUM); }
const maxGal = () => S.lunar.casa ? 16 : 6;
function ganhaL(v) { S.lunar.cr += v; S.lunar.tot += v; }
/* ---------- alienígenas: um tipo novo aparece a cada tanto de atendidos. quem chega depois pede mais ovos ---------- */
const SERES = [{ nome: 'Glub', de: 0 }, { nome: 'Zuni', de: 6 }, { nome: 'Orbi', de: 25 }, { nome: 'Luma', de: 70 }, { nome: 'Compri', de: 150 }];
/* ---------- loja: a mesma janela da Terra, com itens da Lua e preço em cristais. o nível de cada item fica em S.lunar.n ---------- */
const OVOL = [1, 5, 3, 4, 6], semRoboL = () => !S.lunar.bots && 'Compre o robô coletor antes';
const LOJAL = [
  { aba: 'Você', itens: [
    { id: 'lbota', ic: 'tenis', nome: 'Botas lunares', faz: 'Você anda mais rápido', dica: 'Aumenta a sua velocidade na Lua.', v: [5.2, 6, 6.8, 7.6, 8.4], p: [30, 80, 200, 480], mostra: pct(5.2) },
    { id: 'lbolsa', ic: 'bolsa', nome: 'Mochila espacial', faz: 'Você carrega mais ovos', dica: 'Quantos ovos você leva antes de aparecer “Cheio”.', v: [8, 14, 22, 32], p: [40, 150, 400], mostra: gol },
    { id: 'lima', ic: 'ima', nome: 'Ímã lunar', faz: 'Pega ovos de mais longe', dica: 'Puxa os ovos em volta de você, sem precisar passar por cima.', v: [1.05, 1.5, 2, 2.6], p: [60, 180, 450], mostra: pct(1.05) },
    { id: 'lluva', ic: 'luva', nome: 'Luvas do traje', faz: 'Pega e entrega mais rápido', dica: 'Diminui o tempo de juntar ovos e de colocar no balcão.', v: [1, 1.5, 2.2, 3.2], p: [50, 220, 700], mostra: pct(1) }] },
  { aba: 'Galinhas', itens: [
    { id: 'lracao', ic: 'racao', nome: 'Ração lunar', faz: 'Galinhas botam mais rápido', dica: 'Todas as galinhas da Lua passam a botar ovos em menos tempo.', v: [1, 1.15, 1.3, 1.5, 1.7], p: [80, 200, 460, 950], mostra: pct(1) },
    { id: 'lovo', ic: 'ovol', nome: 'Ovo lunar', faz: 'Cada ovo vale mais', dica: 'Troca o modelo do ovo. O alienígena paga mais cristais por cada um.', v: [3, 4, 5, 6, 8], p: [150, 420, 1000, 2200], mostra: v => OVOS[OVOL[ITEML.lovo.v.indexOf(v)]] + ' ◆' + v },
    { id: 'lduplo', ic: 'duplo', nome: 'Ovo em dobro', faz: 'Às vezes saem 2 ovos', dica: 'A chance de a galinha botar dois ovos de uma vez.', v: [0, .1, .2, .3], p: [120, 320, 760], mostra: v => Math.round(v * 100) + '%' }] },
  { aba: 'Robôs', itens: [
    { id: 'lpilha', ic: 'pilha', nome: 'Motor do coletor', faz: 'O robô coletor anda mais rápido', dica: 'Vale para todos os robôs que juntam ovos na Lua.', v: [3.5, 4.1, 4.7, 5.4], p: [90, 240, 560], mostra: pct(3.5), falta: semRoboL },
    { id: 'lcarga', ic: 'carga', nome: 'Bandeja do coletor', faz: 'O robô leva mais ovos', dica: 'Quantos ovos o robô junta antes de ir entregar.', v: [9, 14, 20, 27], p: [100, 260, 600], mostra: gol, falta: semRoboL },
    { id: 'lbalcao', ic: 'balcao', nome: 'Balcão maior', faz: 'Cabem mais ovos no balcão', dica: 'Guarda mais ovos à espera dos alienígenas. Sem espaço, o coletor fica parado.', v: [20, 30, 45, 60], p: [90, 280, 750], mostra: gol },
    { id: 'lcofre', ic: 'cristal', nome: 'Pagamento automático', faz: 'Os cristais caem direto na conta', dica: 'O quadrado azul some, e tudo o que vender entra sozinho nos seus cristais.', v: [0, 1], p: [700], mostra: v => v ? 'Ligado' : 'Desligado' }] },
  { aba: 'Alienígenas', itens: [
    { id: 'lsinal', ic: 'radio', nome: 'Sinal de rádio', faz: 'Chegam mais alienígenas', dica: 'Diminui o tempo entre um visitante e outro.', v: [1, 1.35, 1.8, 2.4], p: [70, 220, 600], mostra: pct(1) },
    { id: 'lcesta', ic: 'cesta', nome: 'Cesta espacial', faz: 'Cada alienígena leva mais ovos', dica: 'Soma ovos ao pedido de todos os visitantes.', v: [0, 1, 2, 4], p: [120, 380, 1000], mostra: v => '+' + v },
    { id: 'ltrad', ic: 'sino', nome: 'Tradutor', faz: 'A fila anda mais rápido', dica: 'O alienígena é servido e vai embora em menos tempo.', v: [1, 1.4, 1.9, 2.6], p: [80, 260, 700], mostra: pct(1) }] }
];
const ITEML = {}; for (const a of LOJAL) for (const i of a.itens) { i.lua = 1; ITEML[i.id] = i; }
const nivelL = id => S.lunar.n[id] || 0, valL = id => ITEML[id].v[nivelL(id)];
function melhoraL(i) { const L = S.lunar; L.cr -= precoDe(i); L.n[i.id] = nivelL(i.id) + 1; L.ups++; if (L.passo < 4) L.passo = 4; som('compra'); festaL(EL.x, EL.y, 24); if (i.id === 'lcofre') recolheL(); salva(); return true; }
/* o botão da galinha, no mesmo lugar e com o mesmo preço da Terra */
const precoGal = () => Math.round(10 * Math.pow(1.3, S.lunar.ids.length - 3));
function chocaL() { const L = S.lunar, p = precoGal(); if (L.ids.length >= maxGal() || L.cr < p) return false; L.cr -= p; if (L.passo < 4) L.passo = 4; const e = proxGal(); L.ids.push(e.id); const a = novaGalL(e.id, 5.6, 5); a.ax = sorte(6, 9); a.ay = sorte(6.4, 8.4); dizL(5.6, 5, 40, '+1'); som('compra'); return true; }
/* ---------- compras no chão, uma de cada vez, como na Terra ---------- */
const placasL = [
  { id: 'robo', ic: 'coletor', x: 13, y: 8.2, w: 2, h: 2, nome: 'Robô coletor', preco: 110, ve: () => S.lunar.ovos >= 12 && !S.lunar.bots, tem: () => S.lunar.bots > 0, faz() { S.lunar.bots = 1; novoBotL(14, 9.2); return ['Robô coletor pronto!', 'Junta os ovos e leva ao balcão sozinho.', 'coletor']; } },
  { id: 'casa', ic: 'ninhol', x: 11.6, y: 4.9, w: 3, h: 2, nome: 'Galinheiro lunar', preco: 260, ve: () => S.lunar.bots > 0 && !S.lunar.casa, tem: () => S.lunar.casa > 0, faz() { S.lunar.casa = 1; malhaL = null; festaL(13.4, 2.6, 60); return ['Galinheiro lunar pronto!', 'Agora cabem 16 galinhas.', 'ninhol']; } },
  { id: 'pol', ic: 'poleiro', x: 8.4, y: .8, w: 2.2, h: 2, nome: 'Poleiro lunar', preco: 340, ve: () => S.lunar.casa > 0 && !S.lunar.pol, tem: () => S.lunar.pol > 0, faz() { abrePolL(); return ['Poleiro lunar pronto!', 'As galinhas saíram do caminho. Os ovos descem para a bandeja.', 'poleiro']; } },
  { id: 'robo2', ic: 'coletor', x: 13, y: 8.2, w: 2, h: 2, nome: 'Outro coletor', preco: 480, ve: () => S.lunar.pol > 0 && S.lunar.bots === 1, tem: () => S.lunar.bots > 1, faz() { S.lunar.bots = 2; novoBotL(14, 9.2); return ['Outro coletor pronto!', 'Dois robôs juntam o dobro de ovos.', 'coletor']; } },
  { id: 'antena', ic: 'antena', x: .7, y: 8.2, w: 2.2, h: 2.2, nome: 'Antena', preco: 1500, ve: () => S.lunar.bots > 1 && !S.lunar.antena, tem: () => S.lunar.antena > 0, faz() { S.lunar.antena = 1; BL.naves.push({ t: 0 }); BL.foco = { x: 14, y: 14, t: 3 }; return ['Antena pronta!', 'Mais um disco ouviu o sinal e veio comprar.', 'antena']; } }
];
/* ---------- missões: o mesmo cartão da Terra, uma de cada trilha. o prêmio se recebe tocando ----------
   [id, trilha, texto, total, quanto já fez, prêmio, ícone]. NUNCA mudar um id: é ele que fica guardado */
const TRILUA = ['Vender', 'Construir', 'Visitantes'], PASSOSL = ['Pegue os ovos do chão', 'Entregue no balcão', 'Pegue os cristais no quadrado azul', 'Compre uma galinha no botão roxo'];
const METL = [
  ['v15', 0, 'Venda 15 ovos', 15, () => S.lunar.ovos, 20, 'ovol'], ['v60', 0, 'Venda 60 ovos', 60, () => S.lunar.ovos, 50, 'ovol'], ['v200', 0, 'Venda 200 ovos', 200, () => S.lunar.ovos, 140, 'ovol'], ['v500', 0, 'Venda 500 ovos', 500, () => S.lunar.ovos, 350, 'ovol'], ['v1000', 0, 'Venda 1.000 ovos', 1000, () => S.lunar.ovos, 800, 'ovol'],
  ['g5', 1, 'Tenha 5 galinhas na Lua', 5, () => S.lunar.ids.length, 15, 'gal'], ['robo', 1, 'Compre o robô coletor', 1, () => S.lunar.bots, 30, 'coletor'], ['casa', 1, 'Monte o galinheiro lunar', 1, () => S.lunar.casa, 60, 'ninhol'], ['pol', 1, 'Compre o poleiro lunar', 1, () => S.lunar.pol, 80, 'poleiro'], ['g9', 1, 'Tenha 9 galinhas na Lua', 9, () => S.lunar.ids.length, 80, 'gal'], ['robo2', 1, 'Compre outro coletor', 1, () => S.lunar.bots - 1, 120, 'coletor'], ['antena', 1, 'Levante a antena', 1, () => S.lunar.antena, 500, 'antena'], ['g16', 1, 'Tenha 16 galinhas na Lua', 16, () => S.lunar.ids.length, 1000, 'gal'],
  ['s2', 2, 'Conheça 2 alienígenas', 2, () => S.lunar.seres, 15, 'ser1'], ['m3', 2, 'Compre 3 melhorias', 3, () => S.lunar.ups, 30, 'tenis'], ['s3', 2, 'Conheça 3 alienígenas', 3, () => S.lunar.seres, 70, 'ser2'], ['cam1', 2, 'Troque dinheiro da Terra por cristais', 1, () => S.lunar.trocas, 30, 'cambio'], ['s4', 2, 'Conheça 4 alienígenas', 4, () => S.lunar.seres, 200, 'ser3'], ['m12', 2, 'Compre 12 melhorias', 12, () => S.lunar.ups, 250, 'radio'], ['s5', 2, 'Conheça os 5 alienígenas', 5, () => S.lunar.seres, 600, 'ser4']
];
const daTrilha = l => METL.find(m => m[1] === l && !S.lunar.feitas[m[0]]), trilhasL = () => (S.lunar.nmis === 0 ? [0] : S.lunar.nmis === 1 ? [1] : [0, 1, 2]).filter(daTrilha);
function verMissaoL(l) { const m = daTrilha(l); if (!m) return null; const v = lim(m[4](), 0, m[3]); return { ch: 'l:' + m[0], id: m[0], t: m[2], ic: m[6], v, alvo: m[3], pr: m[5] * (ehBau() ? 2 : 1), ok: v >= m[3] }; }
/* os mesmos três destaques da Terra: galinha, primeira missão e loja */
const destaqueL = () => { const L = S.lunar; if (L.passo < 4) return L.passo === 3 && L.cr >= precoGal() ? 'choca' : null; if (!L.nmis) { const q = verMissaoL(0); return q && q.ok ? 'meta' : null; } return L.nmis === 1 && L.ups < 2 && abas().some(a => a.itens.some(pode)) ? 'loja' : null; };
function recebeL(q) {
  const L = S.lunar; L.feitas[q.id] = 1; L.nmis++; ganhaL(q.pr); festaL(EL.x, EL.y, 60); dizL(EL.x, EL.y, 74, '+' + dinheiro(q.pr), '#8ff6ff', 1.6);
  if (q.id === 'g16' && noLaco) aviso('Primeira etapa completa!', 'A granja lunar está cheia. ' + (S.lunar.base ? 'A base lunar espera por você.' : 'Agora, abra a base lunar, ao lado.'), 'Continuar', () => { festaL(EL.x, EL.y, 90); salva(); });
  if (q.id === 'vc10' && noLaco) aviso('Segunda fase completa!', 'O curral está cheio. Agora, abra a leiteria.', 'Continuar', () => { festaL(EL.x, EL.y, 90); salva(); });
}
/* ---------- chão: o terreno é um quadrado, como o quintal. pedras e crateras ficam do lado de fora ---------- */
const CRAT = [], CRIS = []; {
  const f = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }, C = LU.chao;
  /* as primeiras são deste lado; as outras aparecem quando a base abre e a Lua cresce */
  for (const [C, n, s] of [[LU.chao, 160, 5], [{ x: 27, y: 9.5, r: 37 }, 460, 15], [{ x: 62, y: -4, r: 78 }, 900, 25]]) for (let i = 0; i < n; i++) { const a = f(i, s) * 6.283, r = Math.sqrt(f(i, s + 1)) * (C.r - 1.6), q = { x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r, r: .4 + f(i, s + 2) * f(i, s + 3) * 1.5 }, e = q.r + .6; if (q.x > -e && q.x < LU.T + e && q.y > -e && q.y < LU.T + e || q.x > 8 && q.y > 12 && q.x < 26 || s > 5 && (Math.hypot(q.x - 41, q.y - 11) < 18.6 + e || q.x > 12 && q.x < 30 && q.y > 8 - e && q.y < 14 + e)) continue; if (CRAT.every(o => Math.hypot(o.x - q.x, o.y - q.y) > o.r + q.r + .3)) CRAT.push(q); }
  for (const p of [[-3.4, 3.2], [2.6, -3.6], [11, -4.6], [18.2, 6], [-3.6, 13], [4.4, 19.4], [23, -3], [30, -9.5], [44, -11], [56, -4.5], [61.5, 7], [59.5, 18], [50, 30], [36, 32], [23.5, 25], [38, -26], [47, -46], [66, -52], [88, -42], [92, -20], [84, -1], [70, 5], [76, 24], [101, 2], [22, -30]]) CRIS.push(p);
}
const solidosL = () => [[1.2, 1.2, 4.8, 4.8], [7.95, 14.95, 12.05, 16.2]].concat(S.lunar.casa ? [LU.casa] : [], S.lunar.leiteria ? [LO.caixa, LO.loja] : [], solidosF());
/* o chão é o quintal mais a base: os quatro cantos do corpo precisam estar em algum dos dois */
const noChaoL = (x, y, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].every(([a, b]) => x + a >= 0 && x + a <= LU.T && y + b >= 0 && y + b <= LU.T || naBase(x + a, y + b));
const livreL = (x, y, r = .32) => noChaoL(x, y, r) && !(S.lunar.base && Math.hypot(x - LB.pen[0], y - LB.pen[1]) < raioC() + r) && !solidosL().some(([a, b, c, d]) => x > a - r && x < c + r && y > b - r && y < d + r);
/* a mesma busca de caminho da Terra, com a grade daqui */
let malhaL = null; function fazMalhaL() { if (malhaL) return malhaL; const [X0, Y0, X1, Y1] = limL(), n = (X1 - X0) * 2, m = (Y1 - Y0) * 2, ok = new Uint8Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) ok[j * n + i] = livreL(X0 + i / 2 + .25, Y0 + j / 2 + .25, .33) ? 1 : 0; return malhaL = { X0, Y0, n, m, ok }; }
const limL = () => temF() ? [0, Math.floor(FZ.c[1] - FZ.R), Math.ceil(FZ.c[0] + FZ.R), LB.c[1] + LB.R] : S.lunar.base ? [0, LB.c[1] - LB.R, LB.c[0] + LB.R, LB.c[1] + LB.R] : [0, 0, LU.T, LU.T];
/* se uma parte nasceu em cima do jogador, ele vai para o chão livre mais perto */
function desencaixaL() { if (livreL(EL.x, EL.y)) return; const { X0, Y0, n, m, ok } = fazMalhaL(); let p = null, d = 1e9; for (let q = 0; q < n * m; q++) if (ok[q]) { const x = X0 + q % n / 2 + .25, y = Y0 + (q / n | 0) / 2 + .25, e = Math.hypot(x - EL.x, y - EL.y); if (e < d) { d = e; p = [x, y]; } } if (p) { [EL.x, EL.y] = p; EL.rota = null; } }
/* ---------- chegar e voltar ---------- */
function novaGalL(id, x = sorte(4, 12), y = sorte(6, 11.6)) { const a = { id, x, y, ax: sorte(4, 12), ay: sorte(5.6, 11.6), bota: sorte(1.2, 4), para: 0, bot: 0, esp: 0, t: Math.random() * 9, pula: 0 }; BL.gal.push(a); if (S.lunar.pol) sobeL(a); return a; }
function novoBotL(x, y) { BL.bots.push({ x, y, leva: 0, alvo: null, entrega: false, esp: 0, t: 0, cor: BL.bots.length }); poL(x, y, 14); }
function montaLunar() {
  const L = S.lunar; malhaL = null; Object.assign(BL, { gal: [], ovos: [], bots: [], cli: [], voa: [], txt: [], depois: [], naves: [], tCli: 0, soma: 0, centro: false, tTaxa: 0, foco: null, ja: false, naPl: 0, cam: { t: 0, seg: 0, feliz: 0, conta: 0, ja: false, nv: 0 } }); Object.assign(EL, { x: 8, y: 9.4, anda: 0, face: 'f', rota: null, leva: 0, indo: 0 });
  L.ids.forEach(i => novaGalL(i)); if (L.pol) for (const a of BL.gal) { const v = vagaL(a.vaga); Object.assign(a, { x: v.x, y: v.y, em: 1, via: null }); } for (let i = 0; i < L.bots; i++) novoBotL(13.4, 7.6 + i * 1.6); const novo_ = !L.passo; for (let i = 0; i <= L.antena; i++) BL.naves.push({ t: novo_ ? -1.5 : 9 });
  for (const [x, y] of [[4.6, 9.4], [11.6, 9.8], [6.2, 11.6], [11.4, 7.2], [4.4, 6.8], [9.4, 7.4]]) if (L.pol) poeCestoL(); else BL.ovos.push({ x, y, t: 1 }); if (!novo_) { novoAlien(10.4); novoAlien(11.9); } montaBase(); montaLeite(); mostra$ = L.cr;
}
const relogioL = () => Math.max(Date.now(), vistoQ);
/* o que os coletores venderam sem o jogador: metade da renda, por no máximo duas horas */
function foraL(s) { S.lunar.camT = Math.max(0, S.lunar.camT - Math.max(0, s || 0)); const L = S.lunar, x = (L.bots ? taxaOvoL() : 0) + (nivelL('lluma') ? taxaCurral() : 0) + (L.rleite ? taxaLeite() : 0), v = x && s > 60 ? Math.floor(x * Math.min(LU.fora, s) * .5) : 0; if (v > 20) { ganhaL(v); mostra$ = S.lunar.cr; BL.fica = v; } }
function entraLua() {
  if (!podeLua()) return; if (!S.lunar) S.lunar = novaLunar(); const L = S.lunar, nova = !L.ids.length; if (nova) L.ids = (tripOk() ? tripula() : []).concat(['caipira', 'operaria', 'cometa']).filter((e, i, Q) => Q.indexOf(e) === i).slice(0, 3);
  L.em = 1; montaLunar(); eu.rota = null; S.foco = null; entrada = { x: 0, y: 0 }; if (L.q) foraL((relogioL() - L.q) / 1000); L.q = relogioL(); fecha(); telaLunar();
  if (nova) S.dicas.lunar = 1; if (nova && noLaco) faixa('Granja lunar', 'Tudo do zero: junte ovos e venda por cristais. A Terra continua rendendo.', 'cristal'); salva();
}
function saiLua() { const L = S.lunar; guardaLeite(); L.em = 0; L.q = relogioL(); L.balcao = Math.max(L.balcao, Math.min(valL('lbalcao'), L.balcao + EL.leva + BL.bots.reduce((s, b) => s + b.leva, 0))); EL.leva = EL.indo = 0; entrada = { x: 0, y: 0 }; $('faixa').hidden = true; telaLunar(); const p = iso(eu.x, eu.y); alvoCam.x = p[0] - W / 2; alvoCam.y = p[1] - H * .5; salva(); }
/* a viagem: a tela escurece, o foguete passa, e o outro lugar aparece */
function viaja() { if (VIA.t >= 0 || !podeLua()) return; const f = naLua() ? saiLua : entraLua; if (!noLaco || calmo.matches) { f(); return; } VIA.t = 0; VIA.vai = !naLua(); VIA.f = f; toque = null; fecha(); som('feito'); }
function andaVia(dt) { const a = VIA.t; VIA.t += dt; if (a < VIA.dur / 2 && VIA.t >= VIA.dur / 2) VIA.f(); if (VIA.t >= VIA.dur) VIA.t = -1; }
/* a viagem só acontece ao lado do foguete: parar no quadrado e esperar um pouco. sair antes desiste.
   depois de chegar, é preciso sair do quadrado antes de viajar de novo */
const IDA = { t: 0, dura: 2.5, fora: true };
function esperaVoo(dt) {
  const l = naLua(), z = l ? LU.emb : obraR(), p = l ? EL : eu; if (!podeLua() || !dentro(p, z)) { IDA.t = 0; IDA.fora = true; return; }
  if (!IDA.fora || p.anda || VIA.t >= 0 || NAVL.est) { IDA.t = 0; return; } IDA.t += dt; if (IDA.t >= IDA.dura) { IDA.t = 0; IDA.fora = false; viaja(); }
}
const textoIda = () => IDA.t > .2 ? 'Partindo em ' + Math.ceil(IDA.dura - IDA.t) : naLua() ? 'Voltar à Terra' : 'Ir para a Lua', zonaIda = z => { chaoZona(z, IDA.t ? '#2a2140' : '#ffd84a', '#ffffff', IDA.t ? IDA.t / IDA.dura : 1); marca(z, naLua() ? 'terra' : 'lua', .95); };
function festaL(x, y, n = 40) { for (let i = 0; i < n; i++) BL.txt.push({ x, y, z: 24, v: 0, po: 3, cor: COR_FESTA[i % 6], dx: sorte(-60, 60), dz: sorte(40, 110), gira: sorte(0, 6) }); }
const dizL = (x, y, z, s, cor = '#8ff6ff', k = 1) => BL.txt.push({ x, y, z, v: 0, s, cor, k }), poL = (x, y, n = 6) => { for (let i = 0; i < n; i++) BL.txt.push({ x: x + sorte(-.7, .7), y: y + sorte(-.7, .7), z: 3, v: sorte(0, .2), po: 1 }); };
const rotaL = q => { EL.rota = caminho(EL, q); }, tocaLua = (x, y) => { if (ABD.on) { tocaAbd(x, y); return; } const [a, b, c, d] = limL(); rotaL({ x: lim(x, a + .5, c - .5), y: lim(y, b + .5, d - .5) }); };
function voaL(im, a, b, dur = .22, fim, atraso = 0) { BL.voa.push({ im, a: { x: a.x, y: a.y, z: a.z || 0 }, b, t: -atraso, dur, fim }); }
/* ---------- renda: o que as galinhas botam ou o que os alienígenas levam, o que for menor ---------- */
const procuraL = () => valL('lsinal') * (1 + LU.fama * Math.max(0, S.lunar.ids.length - 5)) * (S.lunar.antena ? LU.antena : 1), pedidoL = () => 3 + (S.lunar.seres - 1) / 2 + valL('lcesta');
/* com o pasto cheio, cada vaca que o piloto traz também rende */
const taxaG = () => taxaOvoL() + taxaCurral() + taxaLeite(), taxaL = () => taxaG() * (temA(0) && S.lunar.vacas.length >= vagasV() ? 1 + LB.extraP / valL('lglub') : 1), precoOvoL = () => valL('lovo') * bonusE(2, 2) * bonusF('ovo') * dobroL(), taxaOvoL = () => { const bota = S.lunar.ids.length / 6.55 * valL('lracao') * (1 + valL('lduplo')), q = pedidoL(), leva = q / Math.max(2.8 / (procuraL() * LU.vitrine[1]), (q * .15 + .34) / valL('ltrad')); return Math.min(bota, leva) * precoOvoL(); };
/* ---------- a cada quadro ---------- */
function atualizaLua(dt) {
  BL.t += dt; const L = S.lunar; if (BL.cresP < 1) BL.cresP = Math.min(1, BL.cresP + dt * 1.1);
  /* os cristais já estão na conta quando este aviso aparece */
  if (BL.fica) { const v = BL.fica; BL.fica = 0; aviso('A granja lunar trabalhou sozinha', 'Os coletores juntaram ' + dinheiro(v) + ' cristais.', 'Receber', () => { som('bau'); festaL(EL.x, EL.y, 40); }); return; }
  for (const d of BL.depois) d.t -= dt; for (const d of BL.depois.filter(d => d.t <= 0)) d.f(); BL.depois = BL.depois.filter(d => d.t > 0); if (BL.foco && ((BL.foco.t -= dt) <= 0 || EL.anda && BL.foco.t < 1.4)) BL.foco = null;
  /* a Terra segue rendendo */
  if ((BL.tTaxa -= dt) <= 0) { BL.tTaxa = 5; BL.taxaT = intacta(taxa); } S.din += BL.taxaT * dt; S.total += BL.taxaT * dt;
  caminhaL(dt); pegaL(dt); entregaL(dt); recebeCaixa(dt); comprasL(dt); cambioL(dt); esperaVoo(dt); if (L.base) baseL(dt); if (L.leiteria) leiteL(dt);
  for (const a of BL.gal) galinhaL(a, dt); for (const c of BL.ovos) c.t += dt; for (const b of BL.bots) coletorL(b, dt);
  aliensL(dt);
  for (const v of BL.voa) v.t += dt; for (const v of BL.voa.filter(v => v.t >= v.dur)) if (v.fim) v.fim(); BL.voa = BL.voa.filter(v => v.t < v.dur); for (const t of BL.txt) t.v += dt * (t.k > 1 ? .6 : .9); BL.txt = BL.txt.filter(t => t.v < 1.2);
}
function caminhaL(dt) {
  let vx = entrada.x / 2 + entrada.y, vy = -entrada.x / 2 + entrada.y, m = Math.hypot(vx, vy), resta = 9; const f = Math.min(1, Math.hypot(entrada.x, entrada.y));
  if (m > .01) { EL.rota = null; vx = vx / m * f; vy = vy / m * f; } else { vx = vy = 0; while (EL.rota && EL.rota.length && dist(EL.rota[0], EL) < .12) EL.rota.shift(); if (EL.rota && EL.rota.length) { const a = EL.rota[0]; resta = dist(a, EL); vx = (a.x - EL.x) / resta; vy = (a.y - EL.y) / resta; } else EL.rota = null; }
  m = Math.hypot(vx, vy); if (m <= .05) { EL.anda = 0; EL.preso = 0; return; }
  const p = Math.min(valL('lbota') * dt, resta), x = EL.x + vx * p, y = EL.y + vy * p, x0 = EL.x, y0 = EL.y; if (livreL(x, EL.y)) EL.x = x; if (livreL(EL.x, y)) EL.y = y;
  const sx = vx - vy, sy = vx + vy; if (Math.abs(sx) > .08) EL.esp = sx > 0; if (Math.abs(sy) > .08) EL.face = sy >= 0 ? 'f' : 'c';
  if (Math.hypot(EL.x - x0, EL.y - y0) < p * m * .25) { EL.preso += dt; EL.anda = 0; if (EL.preso > .12) EL.rota = null; } else { EL.preso = 0; EL.anda += dt * (6 + valL('lbota') * .4) * m; }
}
/* ovo que um robô já ia buscar só é do jogador se ele esperar um instante */
function pegaL(dt) {
  const L = S.lunar; BL.tPega -= dt; if (EL.leva < valL('lbolsa') && BL.tPega <= 0) {
    let c = null, d = L.pol ? 9 : valL('lima'), tem = false; const na = dentro(EL, LU.cesto, valL('lima') - 1); for (const o of BL.ovos) { const e = dist(o, EL); if (o.t < .25 || (o.s === undefined ? e >= valL('lima') : !na)) continue; tem = true; if (e < d && (!o.dono || BL.tSem > .35)) { d = e; c = o; } } BL.tSem = tem && !c ? BL.tSem + dt : 0;
    if (c) { BL.ovos.splice(BL.ovos.indexOf(c), 1); EL.leva++; EL.indo++; L.peg++; som('pega'); voaL('ovo', c, { siga: EL, x: 0, y: 0, z: 26 }, .18, () => { EL.indo = Math.max(0, EL.indo - 1); }); BL.tPega = .05 / valL('lluva'); }
  }
  if (!L.passo && (EL.leva > 2 || EL.leva && !BL.ovos.length)) L.passo = 1;
}
function entregaL(dt) {
  const L = S.lunar; BL.tSolta -= dt; if (!dentro(EL, LU.venda) || EL.leva <= EL.indo || L.balcao >= valL('lbalcao') || BL.tSolta > 0) return;
  EL.leva--; const [x, y, z] = lugar(L.balcao++); voaL('ovo', { x: EL.x, y: EL.y, z: 28 }, { x, y, z }, .2); som('entrega'); BL.tSolta = .07 / valL('lluva'); if (L.passo < 2) L.passo = 2;
}
/* os cristais dos alienígenas esperam no quadrado. passar por cima recolhe tudo */
function recebeCaixa(dt) {
  const L = S.lunar; if (L.caixa <= 0 || !dentro(EL, LU.caixa, .45) || (BL.tRec -= dt) > 0) return; BL.tRec = .066; const q = Math.min(L.caixa, Math.max(1, Math.ceil(L.caixa / 8))), z = meioDe(LU.caixa); L.caixa -= q; ganhaL(q); BL.soma += q; som('moeda'); voaL('cris', { ...z, z: 6 }, { siga: EL, x: 0, y: 0, z: 30 }, .2);
  if (L.caixa <= 0) { L.caixa = 0; dizL(EL.x, EL.y, 66, '+' + dinheiro(BL.soma), '#8ff6ff', 1.2); BL.soma = 0; if (L.passo === 2) L.passo = 3; }
}
function recolheL() { const L = S.lunar, v = L.caixa; if (v > 0) { L.caixa = 0; ganhaL(v); if (L.passo === 2) L.passo = 3; const z = meioDe(LU.caixa); dizL(z.x, z.y, 40, '+' + dinheiro(v)); } }
/* só cobra de quem está parado, e depois de uma compra só cobra de novo quando o jogador se mexer */
function comprasL(dt) {
  const L = S.lunar, p = placasL.find(q => q.ve() && dentro(EL, q)); if (EL.anda) BL.ja = false; BL.naPl = p && !EL.anda && !BL.ja ? BL.naPl + dt : 0; if (!p || BL.naPl < .3 || L.cr <= 0) return;
  const ja = L.pago[p.id] || 0, v = Math.min(L.cr, p.preco - ja, Math.max(1, p.preco / 28) * dt / .045); L.cr -= v; L.pago[p.id] = ja + v; if (BL.t % .1 < dt) { som('moeda'); const z = meioDe(p); voaL('cris', { x: EL.x, y: EL.y, z: 30 }, { x: z.x, y: z.y, z: 2 }, .2); }
  if (L.pago[p.id] >= p.preco - 1e-6) { L.pago[p.id] = 0; L.cr = Math.round(L.cr * 100) / 100; BL.ja = true; BL.naPl = 0; if (L.passo < 4) L.passo = 4; const z = meioDe(p); som('lugar'); festaL(z.x, z.y, 50); const f = p.faz(); desencaixaL(); if (noLaco) faixa(...f); salva(); }
}
/* ---------- poleiro: as galinhas saem do quintal, e os ovos descem por uma calha até a bandeja, como na Terra ---------- */
const DEGL = [28, 18, 8], vagaL = n => ({ x: 4.2 + n % 6 * 1.92, y: -6.2 + (n / 6 | 0) * 1.3, z: DEGL[n / 6 | 0], k: -20 + (n / 6 | 0) }), LIXOL = 25;
const noCestoL = s => ({ x: LU.cesto.x + .3 + s % 5 * .4, y: LU.cesto.y + .28 + (s / 5 | 0) % 5 * .36, z: (s / LIXOL | 0) * 8 });
function poeCestoL() { const u = new Set(BL.ovos.map(o => o.s)); let s = 0; while (u.has(s)) s++; BL.ovos.push({ ...noCestoL(s), s, t: 0 }); }
function sobeL(a) { a.vaga = BL.gal.indexOf(a); a.para = a.bot = 0; a.em = 0; const v = vagaL(a.vaga); a.via = [[9.3, 2.4], [9.3, -1.4], [v.x, -1.4]]; }
function abrePolL() { S.lunar.pol = 1; BL.gal.forEach(sobeL); const n = BL.ovos.length; BL.ovos = []; for (let i = 0; i < n; i++) poeCestoL(); for (const b of BL.bots) b.alvo = null; festaL(9.3, -3, 60); BL.foco = { x: 9.3, y: -1, t: 3 }; BL.cresP = 0; }
function noPolL(a, dt) {
  if (!a.em) { const [x, y] = a.via[0], d = Math.hypot(x - a.x, y - a.y); if (d < .12) { a.via.shift(); if (!a.via.length) { const v = vagaL(a.vaga); Object.assign(a, { em: 1, pula: .4, x: v.x, y: v.y }); } return; } const p = Math.min(1, dt * 4.6 / d); a.x += (x - a.x) * p; a.y += (y - a.y) * p; a.esp = x - a.x - (y - a.y) > 0 ? 1 : 0; return; }
  if (a.para > 0) { a.para -= dt; if (a.para <= 0 && a.bot) { a.bot = 0; const v = vagaL(a.vaga), [cx_, cy_] = LU.calha; for (let q = Math.random() < valL('lduplo') ? 2 : 1; q--;) if (BL.ovos.length + BL.voa.filter(o => o.rola).length < LU.maxChao) { voaL('ovo', v, { x: v.x, y: cy_, z: 2 }, .3); const r = Math.abs(v.x - cx_) / 6.5, n = BL.voa.length; voaL('ovo', { x: v.x, y: cy_, z: 2 }, { x: cx_, y: cy_, z: 2 }, r + .01, null, .3 + q * .12); voaL('ovo', { x: cx_, y: cy_, z: 2 }, { x: cx_, y: LU.cesto.y + .5, z: 2 }, .8, poeCestoL, .31 + r + q * .12); BL.voa[n].reto = BL.voa[n + 1].reto = 1; BL.voa[n + 1].rola = 1; } } return; }
  if (a.bota <= 0) { a.bota = sorte(...LU.bota) / valL('lracao'); a.para = .55; a.bot = 1; }
}
function galinhaL(a, dt) {
  a.t += dt; a.bota -= dt; a.pula = Math.max(0, a.pula - dt); if (S.lunar.pol) { noPolL(a, dt); return; }
  if (a.para > 0) { a.para -= dt; if (a.para <= 0 && a.bot) { a.bot = 0; for (let q = Math.random() < valL('lduplo') ? 2 : 1; q--;) if (BL.ovos.length < LU.maxChao) BL.ovos.push({ x: a.x + (a.esp ? -.35 : .35) + q * .4, y: a.y + (a.esp ? .35 : -.35) + q * .2, t: 0 }); } return; }
  if (a.bota <= 0) { a.bota = sorte(...LU.bota) / valL('lracao'); a.para = .55; a.bot = 1; return; }
  const d = Math.hypot(a.ax - a.x, a.ay - a.y); if (d < .2) { a.ax = sorte(2, 14.4); a.ay = sorte(5.6, 12.2); a.para = sorte(.1, .9); a.bot = 0; return; }
  const p = dt * 1.6 / d; a.x += (a.ax - a.x) * p; a.y += (a.ay - a.y) * p; const s = (a.ax - a.x) - (a.ay - a.y); if (Math.abs(s) > .3) a.esp = s > 0 ? 1 : 0;
}
function coletorL(b, dt) {
  const L = S.lunar; b.t += dt; let ax, ay; b.sem = BL.ovos.some(o => !o.dono || o.dono === b) ? 0 : (b.sem || 0) + dt; if (b.leva >= valL('lcarga') || b.leva && b.sem > (L.pol ? 1.2 : 0)) b.entrega = true;
  if (b.entrega) { ax = 8.6 + b.cor * 1.6; ay = 14.1; if (Math.hypot(ax - b.x, ay - b.y) < .25) { if (L.balcao >= valL('lbalcao')) return; for (let j = 0; j < b.leva; j++) { const [x, y, z] = lugar(L.balcao++); voaL('ovo', { x: b.x, y: b.y, z: 36 }, { x, y, z }, .24 + j * .012); } b.leva = 0; b.entrega = false; return; } }
  else {
    if (!b.alvo || !BL.ovos.includes(b.alvo)) { b.alvo = null; let d = 1e9; for (const o of BL.ovos) if (!o.dono) { const e = dist(o, b); if (e < d) { d = e; b.alvo = o; } } if (b.alvo) b.alvo.dono = b; } if (b.alvo) { ax = b.alvo.x; ay = b.alvo.y; } else { ax = 11.4 + b.cor * 1.2; ay = 5.2; if (!L.pol || b.leva || Math.hypot(ax - b.x, ay - b.y) < .3) return; }
    if (b.alvo && Math.hypot(ax - b.x, ay - b.y) < .3) { BL.ovos.splice(BL.ovos.indexOf(b.alvo), 1); voaL('ovo', b.alvo, { siga: b, x: 0, y: 0, z: 28 }, .16); b.alvo = null; b.leva++; return; }
  }
  const d = Math.hypot(ax - b.x, ay - b.y), p = Math.min(1, dt * valL('lpilha') / d); b.x += (ax - b.x) * p; b.y += (ay - b.y) * p; const s = (ax - b.x) - (ay - b.y); if (Math.abs(s) > .2) b.esp = s > 0 ? 1 : 0;
}
/* ---------- alienígenas: descem no facho do disco, fazem fila, levam os ovos, deixam cristais e sobem de volta ---------- */
function novoAlien(x) {
  const L = S.lunar, novo_ = BL.estreia, s = novo_ || Math.random() * L.seres | 0, n = Math.random() * BL.naves.length | 0, [a, b] = LU.discos[n]; BL.estreia = 0;
  BL.cli.push({ s, n, x: x || a, y: x ? 17.3 : b, z: x ? 0 : 46, quer: 2 + (Math.random() * 3 | 0) + s + valL('lcesta'), tem: 0, vai: 0, ok: false, sp: 0, t: Math.random() * 6, anda: false, nova: novo_ ? 1 : 0 });
}
function aliensL(dt) {
  const L = S.lunar, F = BL.cli.filter(c => !c.vai), cheio = L.balcao / valL('lbalcao'); for (const d of BL.naves) d.t += dt;
  if (BL.naves[0].t > 2.4 && (BL.tCli -= dt) <= 0 && F.length < (L.balcao ? LU.fila : 3)) { novoAlien(); BL.tCli = sorte(...LU.cliente) / (procuraL() * (LU.vitrine[0] + (LU.vitrine[1] - LU.vitrine[0]) * Math.min(1, cheio * 1.4))); }
  const vai = (c, x, y, v) => { const d = Math.hypot(x - c.x, y - c.y), p = Math.min(1, v * dt / (d || 1)); c.anda = d > .06; c.x += (x - c.x) * p; c.y += (y - c.y) * p; return d <= .06; };
  F.forEach((c, i) => {
    c.t += dt; if (c.z > 0) { c.z = Math.max(0, c.z - dt * 70); return; } c.ok = vai(c, 10.4 + i * 1.5, 17.3, 4.4 * valL('ltrad')); if (!c.ok || i || (c.sp -= dt) > 0 || L.balcao <= 0) return;
    c.sp = .15 / valL('ltrad'); const [x, y, z] = lugar(--L.balcao); c.tem++; voaL('ovo', { x, y, z }, { siga: c, x: 0, y: 0, z: 26 }, .2); if (c.tem < c.quer) return;
    c.vai = 1; L.ovos += c.quer; L.atend++; const v = c.quer * precoOvoL(), cofre = nivelL('lcofre') > 0, m = meioDe(LU.caixa); som('entrega'); for (let j = 0; j < Math.min(5, c.quer); j++) voaL('cris', { x: c.x, y: c.y, z: 24 }, cofre ? { siga: EL, x: 0, y: 0, z: 30 } : { ...m, z: 4 }, .34, null, j * .06);
    if (cofre) { ganhaL(v); dizL(c.x, c.y, 60, '+' + v); if (L.passo === 2) L.passo = 3; } else L.caixa += v;
    /* quem chega pela primeira vez se apresenta */
    if (L.seres < SERES.length && L.atend >= SERES[L.seres].de) { BL.estreia = L.seres++; BL.tCli = 0; if (noLaco) { const e = SERES[BL.estreia]; som('feito'); faixa('Novo visitante: ' + e.nome, 'Ele pede mais ovos de cada vez.', 'ser' + BL.estreia); } }
  });
  /* de volta ao disco, por trás da fila */
  for (const c of BL.cli) if (c.vai) { c.t += dt; const [a, b] = LU.discos[c.n] || LU.discos[0]; if (c.vai === 1) { if (vai(c, c.x, LU.sai, 3.8)) c.vai = 2; } else if (c.vai === 2) { if (vai(c, a, LU.sai, 3.8)) c.vai = 3; } else if (c.vai === 3) { if (vai(c, a, b, 3.8)) c.vai = 4; } else { c.anda = false; c.z += dt * 60; } } BL.cli = BL.cli.filter(c => !(c.vai === 4 && c.z > 46));
}
/* ---------- o que vem do aparelho ---------- */
/* a primeira versão de teste da Lua (cúpula e jipe) não tinha v. o que ela guardou continua em ant, e a granja nova começa do zero */
function confereLunar(D) {
  if (!obj(D)) return null; if (D.v !== 2 && !(D.v > 2)) { const L = novaLunar(); L.em = numero(D.em, 1) || 0; if (Object.keys(D).length) L.ant = D; return L; }
  const L = { ...D, ...novaLunar(), v: D.v, ...confereBase(D), ...confereLeite(D, confereBase(D).vacas), ...confereFusao(D, confereBase(D).vacas) }; for (const [c, m] of [['em', 1], ['cr', 1e12], ['tot', 1e12], ['casa', 1], ['pol', 1], ['bots', 2], ['antena', 1], ['balcao', 999], ['caixa', 1e12], ['passo', 4], ['peg', 1e9], ['ovos', 1e9], ['atend', 1e9], ['ups', 9999], ['seres', SERES.length], ['nmis', 9999], ['q', 9e15], ['camT', CB.espera], ['trocas', 1e9]]) { const v = numero(D[c], m) || 0; L[c] = c === 'cr' || c === 'tot' || c === 'camT' ? v : Math.floor(v); } L.seres = Math.max(1, L.seres);
  L.camN = Math.max(Math.floor(numero(D.camN, CB.niveis.length) || 0), nivelVelho(D)); L.ids = (Array.isArray(D.ids) ? D.ids : []).filter((i, n, Q) => typeof i === 'string' && tem_(GALA, i) && Q.indexOf(i) === n).slice(0, ALBUM.length); L.pago = soNumeros(D.pago, 1e12) || {}; L.cr += devolveB(D, L.pago) + devolveL(L); L.feitas = soNumeros(D.feitas, 1) || {}; L.n = soNumeros(D.n, 99) || {}; for (const i in ITEML) if (L.n[i]) L.n[i] = Math.min(Math.floor(L.n[i]), ITEML[i].p.length); return L;
}
/* abriu o jogo já na Lua: monta a granja de novo */
function voltaLunar() { if (!naLua()) return; if (!podeLua()) { S.lunar.em = 0; return; } const s = S.lunar.q; S.lunar.em = 0; S.lunar.q = s; entraLua(); }
