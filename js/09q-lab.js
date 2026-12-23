/* Henbot Farm — Laboratório de IA: onde nasce a tripulação da Lua. Uma sala, quatro cantos.
   Fusão: duas galinhas e os dados da Central fazem uma nova. Escola: corrida na pista, e ela sai com um talento. Simulador: flutua sem peso, e o jogador solta na hora certa. Galeria: as 24, vivas. */
'use strict';
const LAB = {
  cap: [55.9, -15.3], pods: [[53.9, -13.1], [57.9, -17.3]], fus: { x: 57.1, y: -13.9, w: 2.4, h: 2 },   // cápsula, onde ficam os pais, e onde se entrega
  gal: { x: 61.2, y: -18.8, w: 7.9, p: 1.15, z: [35, 25, 15, 5] }, alb: { x: 63.6, y: -13.7, w: 3, h: 1.5 },   // degraus da galeria, e onde se abre o álbum
  esc: [65.4, -6.9], raias: [2.35, 3.45], corre: [1.7, 1.05, 1.35], passo: [1.95, 1.6, 1.9], pista: { x: 64.2, y: -7.9, w: 2.4, h: 2 }, prof: [62.5, -10.1], espera: [65.1, -7],
  cam: [55.3, -6.4], sim: { x: 57.6, y: -6.5, w: 2.1, h: 2.1 }, trip: [[54, -3], [55.4, -3], [56.8, -3]],
  mesa: { x: 52.35, y: -11.5, w: .9, h: 2.5 }, cientista: [54, -10.2], cocho: [60.4, 5.6], volta: [[58.4, 2.6], [65.8, 2.6], [65.8, 9.4], [58.4, 9.4]], passeiam: 3,   // raias da pista, velocidade e distância entre anéis de cada talento; a volta das treinadas no pátio, e quantas vão
  custo: [5, .5, 16], garante: 3, repete: 20,   // dados da fusão: primeiro, quanto soma por galinha, e o limite; repetidas até a próxima ser nova com certeza; segundos de renda da repetida
  rende: .1, paga: 6, treino: 25, aprova: 45, lua: 300,   // parte da renda que cada canto soma; de quantos em quantos segundos as galinhas entregam; prêmios, em segundos de renda
  acertos: 3, faixa: .13, estuda: 12   // acertos para passar no simulador; metade da faixa verde; segundos por dado que o cientista faz
};
const TALENTOS = [{ nome: 'Veloz', cargo: 'Piloto', ic: 'raio', cor: '#ffd84a', faz: 'Corre bem rápido' }, { nome: 'Forte', cargo: 'Mecânica', ic: 'peso', cor: '#ff8a3c', faz: 'Puxa um peso, devagar' }, { nome: 'Esperta', cargo: 'Navegadora', ic: 'ideia', cor: '#8ff6ff', faz: 'O anel muda de raia' }];
const novoLab = () => ({ esc: 0, sim: 0, tan: 0, azar: 0, fus: 0, trei: 0, apr: 0, lua: 0, nave: 0, par: [...DO_COMECO], alb: Object.fromEntries(DO_COMECO.map(i => [i, { n: 1, t: 0, a: 0 }])) });
function abreLab() { S.lab = novoLab(); LIGA.lab = S.t; abreLote('lab'); }
function abreCantoL(c, x, y) { S.lab[c] = 1; LIGA[c + 'L'] = S.t; cacheS = ''; festa(x, y, 60); foca(x, y, 3); }
Object.assign(LIGA, { lab: -99, escL: -99, simL: -99 });
/* só para o desenho e para o treino em andamento: nada disto é guardado, e nada se perde ao fechar */
const FUS = { est: '', t: 0, id: '', nova: false }, TRE = { id: '', tal: 0, n: 0, x: 0, y: 0, tomba: 0, ang: 0, r: 0, raia: 0, em: 0, alvo: 0 }, SIMU = { f: 0, ac: 0, erro: 0, ok: 0, id: '' }; let juntaL = 0, tPagaL = 0, naFusao = false, naPista = false, noAlbum = false;
const custoC = () => Math.max(3, Math.round(Math.min(LAB.custo[2], LAB.custo[0] + minhas().length * LAB.custo[1]) * val('capsula')));
const ALB = () => S.lab.alb, semTreino = () => S.lab ? minhas().filter(e => !ALB()[e.id].t && FUS.id !== e.id && TRE.id !== e.id) : [], treinadas = () => S.lab ? minhas().filter(e => ALB()[e.id].t) : [];
/* a tripulação: a primeira aprovada de cada talento */
const tripula = () => [1, 2, 3].map(t => S.lab ? (minhas().find(e => ALB()[e.id].t === t && ALB()[e.id].a) || {}).id : undefined), tripOk = () => tripula().every(Boolean);
/* quem vai ao simulador: primeiro quem completa a tripulação */
const candidataS = () => { if (!S.lab || !S.lab.sim) return ''; const T = tripula(), L = treinadas().filter(e => !ALB()[e.id].a); return (L.find(e => !T[ALB()[e.id].t - 1]) || L[0] || {}).id || ''; };
/* quem ir treinar agora: a mais nova na granja */
const alunaE = () => { const L = semTreino(), O = Object.keys(S.lab ? ALB() : {}); return L.sort((a, b) => O.indexOf(b.id) - O.indexOf(a.id))[0]; };
/* o que o laboratório soma à renda. as galinhas entregam esse dinheiro de verdade, andando pela granja */
const rendeL = () => { const L = S.lab; return L ? (parou('fus') ? 0 : LAB.rende) + (L.esc ? LAB.rende : 0) + (L.sim && !parou('sim') ? LAB.rende : 0) + L.trei * val('aula') : 0; };
/* dentro da sala, ou na porta dela */
const noLab = () => !!S.lab && eu.x > LOTES.lab.x && eu.y < .6;
const solidosLab = () => { const c = ([x, y], r) => [x - r, y - r, x + r, y + r], { gal, mesa, cocho, trip } = LAB; return [c(LAB.cap, 1.2), ...LAB.pods.map(p => c(p, .5)), [gal.x, gal.y, gal.x + gal.w, gal.y + gal.p * 4], c(LAB.cam, 1.6), c(RUMO.base, 2), [mesa.x, mesa.y, mesa.x + mesa.w, mesa.y + mesa.h], [cocho[0], cocho[1], cocho[0] + 3.4, cocho[1] + 1], ...(S.lab.sim ? trip.map(p => c(p, .3)) : [])]; };
/* o que fazer agora: só na primeira vez de cada canto, e no embarque */
function guiaLab() {
  const L = S.lab, D = S.data, leva = (z, s, falta) => D.leva && (D.leva >= val('maleta') || D.leva >= falta || !D.est) || falta <= 0 ? { ...meioDe(z), z: 40, s } : D.est || D.leva ? { ...meioDe(DAT.pega), z: 16, s: 'Pegue os dados' } : null;
  if (!L.fus) return leva(LAB.fus, L.tan >= custoC() ? 'Faça a fusão' : 'Ponha dados na cápsula', custoC() - L.tan); if (FUS.est) return null;
  if (TRE.id) return null; if (L.esc && !L.trei) return alunaE() ? { ...meioDe(LAB.pista), z: 40, s: 'Treine sua galinha' } : null;
  if (L.sim && !L.apr && SIMU.id && !dentro(eu, LAB.sim)) return { ...meioDe(LAB.sim), z: 40, s: 'Entre no simulador' };
  if (NAVL.est) return null; const p = obraR(); return vaiLua() ? { ...meioDe(p), z: 24, s: 'Hora de embarcar' } : p.ve() && S.din >= p.preco - p.pago ? { ...meioDe(p), z: 24, s: 'Construa o foguete' } : null;
}
/* ---------- fusão ---------- */
/* a chance de cada galinha. a linha vem de uma das duas, e às vezes de outra; pais raros e a Genética puxam as raras. linha completa não sai mais */
function chances(a, b) {
  const la = GALA[a].l, lb = GALA[b].l, g_ = val('genes') * (1 + .2 * (GALA[a].r + GALA[b].r)), cheio = minhas().length >= ALBUM.length, certa = !cheio && S.lab.azar >= LAB.garante, P = {}; let soma = 0;
  for (let l = 0; l < 4; l++) { const E = ALBUM.filter(e => e.l === l), falta = E.some(e => !temG(e.id)); if (!cheio && !falta) continue; const w = la === lb ? (l === la ? .76 : .08) : l === la || l === lb ? .38 : .12, V = E.filter(e => !certa || !temG(e.id)), p = e => RARAS[e.r].peso * (e.r ? g_ : 1), t = V.reduce((q, e) => q + p(e), 0); for (const e of V) { P[e.id] = w * p(e) / t; soma += P[e.id]; } }
  for (const i in P) P[i] /= soma; return P;
}
const chanceR = P => RARAS.map((_, r) => Object.keys(P).reduce((s, i) => s + (GALA[i].r === r ? P[i] : 0), 0)), chanceN = P => Object.keys(P).reduce((s, i) => s + (temG(i) ? 0 : P[i]), 0);
/* a galinha entra no álbum na hora: fechar o jogo no meio da fusão não perde nada */
function funde(a, b) {
  const L = S.lab; if (!L || FUS.est || parou('fus') || L.tan < custoC() || a === b || !temG(a) || !temG(b)) return false; const P = chances(a, b); let u = Math.random(), id = Object.keys(P)[0]; for (const i in P) { id = i; if ((u -= P[i]) <= 0) break; }
  FUS.nova = !temG(id); FUS.id = FUS.nova ? id : ''; FUS.sai = id; FUS.est = 'gira'; FUS.t = 0; L.par = [a, b]; L.tan = 0; L.fus++; if (FUS.nova) { L.alb[id] = { n: 1, t: 0, a: 0 }; L.azar = 0; } else { L.alb[id].n++; L.azar++; } som('compra'); if (dist(eu, meioDe(LAB.fus)) < 9) S.foco = { x: 56.4, y: -14.2, t: 6 }; return true;
}
const TF = { gira: 2.4, ovo: 2.2, sai: 1.3 };
function fusao(dt) {
  const L = S.lab, D = S.data, d = dentro(eu, LAB.fus, .1);
  if (d && !FUS.est && !parou('fus')) { if (D.leva > 0 && L.tan < custoC() && tDeixa <= 0) { D.leva--; L.tan++; D.lev++; tDeixa = .09; som('entrega'); voa(A.dado, pos(eu.x, eu.y, 62), pos(...LAB.cap, 40), null, .24, 18); } if (L.tan >= custoC() && !eu.anda && !naFusao) { naFusao = true; if (noLaco) abreFusao(); } } if (!d) naFusao = false;
  if (!FUS.est) return; FUS.t += dt; const [x, y] = LAB.cap, e = GALA[FUS.sai], r = RARAS[e.r];
  if (FUS.est === 'gira') { if (Math.random() < dt * 26) S.txt.push({ x: x + sorte(-1, 1), y: y + sorte(-1, 1), z: sorte(10, 70), v: 0, po: 2 }); if (FUS.t >= TF.gira) { FUS.est = 'ovo'; FUS.t = 0; FUS.pio = 0; som('entrega'); } }
  else if (FUS.est === 'ovo') { if (FUS.t > .5 + FUS.pio * .55 && FUS.pio < 3) { FUS.pio++; som('entrega'); faisca(x, y, 40, 5, [r.cor, '#ffffff']); } if (FUS.t >= TF.ovo) nasceG(e, r); }
  else if (FUS.t >= TF.sai) { FUS.est = ''; FUS.sai = ''; FUS.nova = false; }
}
function nasceG(e, r) {
  const L = S.lab, [x, y] = LAB.cap, v = Math.round(taxaEquipe() * (FUS.nova ? r.seg : LAB.repete)); FUS.est = 'sai'; FUS.t = 0; FUS.id = ''; ganha(v); festa(x, y, 50 + e.r * 40); faisca(x, y, 40, 14 + e.r * 10, [r.cor, '#ffffff', LINHAS[e.l].cor]); som(FUS.nova ? 'grande' : 'feito'); ganhaXp(FUS.nova ? NIVEL.missao : NIVEL.melhoria);
  S.txt.push({ x, y, z: 92, v: -.6, s: FUS.nova ? e.nome + '!' : 'Repetida', cor: r.cor, k: FUS.nova ? 1.9 : 1.3 }, { x, y, z: 72, v: -.5, s: '+$' + dinheiro(v), cor: '#ffe27a', k: 1.3 });
  if (FUS.nova && noLaco) faixa(e.nome + ' nasceu!', r.nome + ' da linha ' + LINHAS[e.l].nome + '. Você tem ' + minhas().length + ' de ' + ALBUM.length + '.', 'g:' + e.id);
  if (FUS.nova && linhaOk(e.l)) S.depois.push({ t: 2.6, f: () => { const q = LINHAS[e.l], p = Math.round(taxaEquipe() * 120); ganha(p); cacheS = ''; som('grande'); festa(65, -15, 110); foca(65, -15, 3); S.txt.push({ x: 65, y: -14, z: 70, v: -.6, s: '+$' + dinheiro(p), cor: '#ffe27a', k: 1.8 }); if (noLaco) faixa('Linha ' + q.nome + ' completa!', q.diz + ', para sempre.', 'album'); } });
}
/* ---------- onde as galinhas ficam: todas na galeria, cada uma no seu lugar. só três treinadas saem, em fila, e fazem sempre a mesma volta pelo pátio ---------- */
const foraDaqui = id => TRE.id === id || SIMU.id === id || (tripOk() && !S.lab.lua && tripula().includes(id)) || LUAC.vai.includes(id);
const naVolta = s => { const V = LAB.volta; let p = ((s % LAB.voltaT) + LAB.voltaT) % LAB.voltaT; for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (p <= d) return { x: a[0] + (b[0] - a[0]) * p / d, y: a[1] + (b[1] - a[1]) * p / d, esp: (b[0] - a[0]) - (b[1] - a[1]) > 0 ? 1 : 0 }; p -= d; } return { x: V[0][0], y: V[0][1], esp: 1 }; };
LAB.voltaT = LAB.volta.reduce((s, a, i, V) => s + Math.hypot(V[(i + 1) % V.length][0] - a[0], V[(i + 1) % V.length][1] - a[1]), 0);
const filaG = () => treinadas().filter(e => !foraDaqui(e.id)).slice(-LAB.passeiam).map((e, i) => ({ id: e.id, t: S.t + i * .3, ...naVolta(S.t * 1.7 - i * 1.5) }));
/* o lugar de cada uma nos degraus: x, y e altura */
const lugarG = e => [LAB.gal.x + .68 + e.p * 1.3, LAB.gal.y + e.l * LAB.gal.p + .56, LAB.gal.z[e.l] + 1];
/* ---------- escola: corrida na pista. o jogador fica preso às duas raias e corre sozinho com a galinha atrás; tocar troca de raia, para passar por dentro dos anéis ---------- */
const N_ANEL = 7, naPistaR = (ang, r) => ({ x: LAB.esc[0] + Math.cos(ang) * r, y: LAB.esc[1] + Math.sin(ang) * r }), anel = () => naPistaR(TRE.alvo, LAB.raias[TRE.em]), correndo = () => !!TRE.id;
/* nunca três seguidos na mesma raia, e o primeiro já pede uma troca */
function poeAnel(dist_) { const T = TRE, igual = T.em === T.antes; T.antes = T.em; T.em = T.em === undefined ? 1 - T.raia : igual || Math.random() < .62 ? 1 - T.em : T.em; T.alvo = T.ang + dist_; T.pula = T.tal === 2 && Math.random() < .6 ? 1 : 0; }
function treina(id, tal) {
  if (!S.lab || !S.lab.esc || TRE.id || !temG(id) || ALB()[id].t) return false; Object.assign(TRE, { id, tal, n: 0, ang: 2.3, raia: 0, r: LAB.raias[0], rg: LAB.raias[0], em: undefined, antes: undefined, erros: 0, trocas: 0, tomba: 0, t: 0, larga: .9 }); poeAnel(LAB.passo[tal] + .5); Object.assign(TRE, gPista()); Object.assign(eu, naPistaR(TRE.ang, TRE.r), { rota: null }); som('compra'); return true;
}
/* a galinha corre um pouco atrás do jogador */
function gPista() { const T = TRE, p = naPistaR(T.ang - (T.tal === 1 ? .5 : .4), T.rg); return { x: p.x, y: p.y, esp: -Math.sin(T.ang) - Math.cos(T.ang) > 0 ? 1 : 0 }; }
function trocaRaia() { if (!TRE.id) return false; TRE.raia = 1 - TRE.raia; TRE.trocas++; som('pega'); return true; }
function escola(dt) {
  const T = TRE, d = dentro(eu, LAB.pista, .1); if (d && !T.id && !eu.anda && !naPista && alunaE()) { naPista = true; if (noLaco) abreTalento(); } if (!d) naPista = false; if (!T.id) return;
  T.t += dt; if (T.tomba > 0) T.tomba -= dt; const v = T.larga > 0 ? 0 : LAB.corre[T.tal] * (T.tomba > 0 ? .6 : 1); if (T.larga > 0) T.larga -= dt; T.ang += v * dt; T.r += (LAB.raias[T.raia] - T.r) * Math.min(1, dt * 13); T.rg += (T.r - T.rg) * Math.min(1, dt * 7);
  const p = naPistaR(T.ang, T.r), dx = -Math.sin(T.ang), dy = Math.cos(T.ang); eu.x = p.x; eu.y = p.y; eu.rota = null; eu.esp = dx - dy > 0; eu.face = dx + dy >= 0 ? 'f' : 'c'; eu.anda = v ? eu.anda + dt * 11 : 0; Object.assign(T, gPista()); if (noLaco) S.foco = { x: LAB.esc[0], y: LAB.esc[1], t: .4 };
  if (T.tal === 1 && v && Math.random() < dt * 9) S.txt.push({ x: T.x, y: T.y, z: 2, v: .1, po: 1 });
  /* na esperta, o anel às vezes muda de raia quando ela já está chegando */
  if (T.pula && T.alvo - T.ang < LAB.passo[2] * .62) { T.pula = 0; T.em = 1 - T.em; som('entrega'); }
  if (T.ang < T.alvo) return; const a = anel(), cor = TALENTOS[T.tal].cor;
  if (T.raia === T.em) { T.n++; som('pega'); faisca(a.x, a.y, 24, 9, [cor, '#ffffff']); } else { T.erros++; T.tomba = .6; som('entrega'); S.txt.push({ x: T.x, y: T.y, z: 40, v: 0, s: 'Ops!', cor: '#ffd0c8' }); }
  if (T.n < N_ANEL) { poeAnel(LAB.passo[T.tal]); return; }
  const L = S.lab, e = GALA[T.id], q = TALENTOS[T.tal], limpo = !T.erros, pr = Math.round(taxaEquipe() * LAB.treino * (limpo ? 1.5 : 1)); L.alb[e.id].t = T.tal + 1; L.trei++; T.id = ''; eu.anda = 0; ganha(pr); som('grande'); ganhaXp(NIVEL.ferramenta); festa(eu.x, eu.y, limpo ? 90 : 60); S.txt.push({ x: eu.x, y: eu.y, z: 84, v: -.5, s: limpo ? 'Perfeito!' : q.nome + '!', cor: q.cor, k: 1.9 }, { x: eu.x, y: eu.y, z: 62, v: -.4, s: '+$' + dinheiro(pr), cor: '#ffe27a', k: 1.2 }); desencaixa(); if (noLaco && L.trei === 1) faixa(e.nome + ' já trabalha', 'Galinha treinada traz dinheiro sozinha.', 'g:' + e.id);
}
/* ---------- simulador lunar: ela sobe e desce sem peso. soltar dentro da faixa verde, três vezes ---------- */
const alturaS = () => .5 + .46 * Math.sin(SIMU.f), faixaS = () => [[.5, .74, .28][SIMU.ac % 3], LAB.faixa * val('traje')], naFaixa = () => Math.abs(alturaS() - faixaS()[0]) <= faixaS()[1], podeSim = () => !!SIMU.id && !parou('sim') && SIMU.ok <= 0 && SIMU.erro <= 0 && dentro(eu, LAB.sim, .15);
function simulador(dt) {
  if (SIMU.ok > 0) { if ((SIMU.ok -= dt) <= 0) SIMU.id = ''; return; } if (!SIMU.id) { SIMU.id = candidataS(); SIMU.ac = 0; } if (!SIMU.id || parou('sim')) return; if (SIMU.erro > 0) { SIMU.erro -= dt; return; } SIMU.f += dt * (1.7 + SIMU.ac * .45);
}
function soltaS() {
  if (!podeSim()) return false; const [x, y] = LAB.cam, L = S.lab; if (!naFaixa()) { SIMU.erro = .8; som('entrega'); S.txt.push({ x, y, z: 96, v: 0, s: 'Quase!', cor: '#ffd0c8', k: 1.2 }); return false; }
  SIMU.ac++; som('feito'); faisca(x, y, 20 + alturaS() * 50, 9, ['#7dff8f', '#ffffff']); if (SIMU.ac < LAB.acertos) { S.txt.push({ x, y, z: 96, v: 0, s: SIMU.ac + ' de ' + LAB.acertos, cor: '#a8ff9e', k: 1.3 }); return true; }
  const e = GALA[SIMU.id], antes = tripOk(), v = Math.round(taxaEquipe() * LAB.aprova); L.alb[e.id].a = 1; L.apr++; SIMU.ok = 1.6; ganha(v); som('grande'); ganhaXp(NIVEL.missao); festa(x, y, 80); S.txt.push({ x, y, z: 104, v: -.6, s: 'Aprovada!', cor: '#7dff8f', k: 1.9 }, { x, y, z: 82, v: -.5, s: '+$' + dinheiro(v), cor: '#ffe27a', k: 1.3 });
  if (tripOk() && !antes && !L.lua) S.depois.push({ t: 2.2, f: () => { festa(...EMB.onde[1], 60); if (noLaco) { foca(...EMB.onde[1], 3.4); faixa('Tripulação pronta!', 'As três esperam no pátio, ao lado da base do foguete da Lua.', 'traje'); } } }); return true;
}
/* ---------- tudo junto ---------- */
function laboratorio(dt) {
  const L = S.lab; fusao(dt); if (L.esc) escola(dt); if (L.sim) simulador(dt); rumoLua(dt); vooLua(dt);
  { const d = dentro(eu, LAB.alb, .1); if (d && !noAlbum && !eu.anda) { noAlbum = true; if (noLaco) abreAlbum(); } if (!d) noAlbum = false; }
  juntaL += rendeL() * taxaEquipe() * dt; if ((tPagaL += dt) >= LAB.paga) { tPagaL = 0; const v = Math.floor(juntaL), P = filaG(), q = P[Math.random() * P.length | 0]; if (v > 0) { juntaL -= v; S.din += v; S.total += v; if (q) { S.txt.push({ x: q.x, y: q.y, z: 36, v: 0, s: '+$' + dinheiro(v), cor: '#a8ff9e', k: .8 }); } } }
}
/* ---------- janelas: fusão, talento e álbum ---------- */
const seloG = (id, px, falta) => { const c = novo('canvas', 'selo'), d = Math.min(3, devicePixelRatio || 1), x = c.getContext('2d'), f = figG(id, 0, 0, falta ? '#46557f' : ''), e = Math.floor(px * d / 34) || 1; c.width = c.height = px * d; c.style.width = c.style.height = px + 'px'; x.imageSmoothingEnabled = false; x.drawImage(f.c, (px * d - f.w * e) / 2 | 0, px * d - 35.5 * e | 0, f.w * e, f.h * e); return c; };
const botaoL = (cl, f) => { const b = novo('button', cl); b.type = 'button'; b.addEventListener('click', f); return b; }, porcento = v => v > 0 && v < .01 ? '<1%' : Math.round(v * 100) + '%';
function janelaL(t, ...L) { if ($('labj').hidden) fecha(); troca($('lb-t'), t); $('lb-c').replaceChildren(...L.filter(Boolean)); $('labj').hidden = false; }
const fechaL = () => { $('labj').hidden = true; }; $('lb-x').addEventListener('click', fechaL);
let parF = null, vezF = 0;
function abreFusao() { const L = S.lab; parF = L.par.filter(temG); if (parF.length < 2 || parF[0] === parF[1]) parF = minhas().slice(0, 2).map(e => e.id); vezF = 0; montaFusao(); }
function montaFusao() {
  const [a, b] = parF, P = chances(a, b), R_ = chanceR(P), topo = novo('div', 'lb-par'), ch = novo('div', 'lb-ch'), gr = novo('div', 'lb-g'), sim = botaoL('sim', () => { if (funde(...parF)) { fechaL(); atualizaTopo(); salva(); } });
  parF.forEach((id, i) => { const e = GALA[id], c = botaoL('lb-pai' + (i === vezF ? ' at' : ''), () => { vezF = i; montaFusao(); }); c.style.borderBottomColor = LINHAS[e.l].cor; c.append(seloG(id, 68), novo('b', '', e.nome), novo('small', '', LINHAS[e.l].nome)); if (i) topo.append(novo('i', '', '+')); topo.append(c); });
  RARAS.forEach((r, i) => { const s = novo('span', '', r.nome); s.style.color = r.cor; s.append(novo('b', '', porcento(R_[i]))); ch.append(s); });
  for (const e of minhas()) { const c = botaoL('lb-c' + (parF.includes(e.id) ? ' at' : ''), () => { const j = parF.indexOf(e.id); if (j >= 0) { vezF = 1 - j; } else { parF[vezF] = e.id; vezF = 1 - vezF; } montaFusao(); }); c.setAttribute('aria-label', e.nome); c.style.borderBottomColor = LINHAS[e.l].cor; c.append(seloG(e.id, 44)); gr.append(c); }
  const rola = $('lb-c').querySelector('.lb-g'), y = rola ? rola.scrollTop : 0, cheio = minhas().length >= ALBUM.length; sim.textContent = 'Fundir'; janelaL('Escolha duas galinhas', topo, ch, novo('p', 'lb-n', cheio ? 'Álbum completo. A fusão paga em dinheiro.' : 'Chance de ser nova: ' + porcento(chanceN(P)) + '. As duas continuam com você.'), gr, sim); gr.scrollTop = y;
}
function abreTalento() {
  const e = alunaE(); if (!e) return; const T = tripula(), L = TALENTOS.map((t, i) => { const b = botaoL('premio', () => { if (treina(e.id, i)) fechaL(); }), falta = !T[i] && !treinadas().some(q => ALB()[q.id].t === i + 1); b.append(selo(t.ic, 48, 2.6), novo('b', '', t.nome), novo('span', '', t.faz), novo('small', falta ? 'falta' : '', falta ? 'Falta: ' + t.cargo : t.cargo)); return b; }), d = novo('div', 'lb-t'), topo = novo('div', 'lb-par'), c = novo('div', 'lb-pai'); c.append(seloG(e.id, 68)); topo.append(c); d.append(...L); janelaL('Treinar a ' + e.nome, topo, novo('p', 'lb-n', 'Escolha o talento. Na corrida, toque para trocar de raia.'), d);
}
let verA = '';
function abreAlbum() { verA = ''; montaAlbum(); }
function montaAlbum() {
  const T = tripula(), L = LINHAS.map((q, l) => { const li = novo('div', 'lb-l' + (linhaOk(l) ? ' ok' : '')), cab = novo('span', 'lb-cab'), gr = novo('div', 'lb-g seis'); li.style.borderLeftColor = q.cor; cab.append(novo('b', '', q.nome), novo('small', '', q.diz)); for (const e of ALBUM.filter(x => x.l === l)) { const ok = temG(e.id) && FUS.id !== e.id, c = botaoL('lb-c' + (verA === e.id ? ' at' : ''), () => { verA = e.id; montaAlbum(); }); c.style.borderBottomColor = RARAS[e.r].cor; c.setAttribute('aria-label', ok ? e.nome : 'Ainda não nasceu'); c.append(seloG(e.id, 44, !ok)); if (ok && ALB()[e.id].t) c.append(selo(TALENTOS[ALB()[e.id].t - 1].ic, 15, .82)); gr.append(c); } li.append(cab, gr); return li; });
  const e = GALA[verA], ok = e && temG(e.id) && FUS.id !== e.id, q = ok && ALB()[e.id]; let t = 'Complete uma linha para ganhar o bônus dela.'; if (e) t = (ok ? e.nome : 'Ainda não nasceu') + '. ' + RARAS[e.r].nome + (ok ? q.t ? ', ' + TALENTOS[q.t - 1].nome.toLowerCase() + (T.includes(e.id) ? '. ' + TALENTOS[q.t - 1].cargo + ' da tripulação.' : q.a ? '. Aprovada para a Lua.' : '.') : '. Sem treino.' : '. Use uma galinha da linha ' + LINHAS[e.l].nome + ' na fusão.'); janelaL('Galeria: ' + minhas().length + ' de ' + ALBUM.length, ...L, novo('p', 'lb-n', t));
}
/* botão do simulador: grande, embaixo, só com o jogador na marca */
$('sim-b').addEventListener('pointerdown', e => { e.preventDefault(); if (!trocaRaia()) soltaS(); }); $('sim-b').addEventListener('keydown', e => { if (e.key === 'Enter' && !trocaRaia()) soltaS(); }); addEventListener('keydown', e => { if (e.key === ' ' && correndo() && !noCampo(e) && !parado()) { if (!e.repeat) trocaRaia(); e.preventDefault(); } else if (e.key === ' ' && S.lab && !noCampo(e) && !parado() && dentro(eu, LAB.sim, .15)) { soltaS(); e.preventDefault(); } });
function botaoSim() { const b = $('sim-b'), c = correndo() && !parado() && !CENA, v = c || !!S.lab && !!S.lab.sim && !!SIMU.id && SIMU.ok <= 0 && !parou('sim') && !parado() && !CENA && dentro(eu, LAB.sim, .15); b.hidden = !v; if (v) { troca(b, c ? 'Trocar de raia' : 'Agora!'); b.disabled = !c && SIMU.erro > 0; } }
