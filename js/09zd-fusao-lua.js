/* Henbot Farm — quarta etapa da Lua: a praça de fusão, do lado direito da base. Um círculo só, com um corredor no meio.
   Metade de cima: a fusão de vacas. Duas vacas e alguns latões de leite fazem outra vaca, que entra no álbum e também vai para o pasto.
   Metade de baixo: a mistura de leites, que só abre depois. Cada vaca do álbum dá um tipo de leite, e dois leites fazem outro.
   As duas funcionam igual à fusão de galinhas: o jogador enche a máquina, escolhe o par e vê as chances. As que ele usa continuam com ele.
   O que se guarda fica em S.lunar; o que acontece agora, em BL.fus. */
'use strict';
/* um ponto da praça, em pontos da tela a partir do centro dela */
const FZ = { c: [63.82, -25.4], R: 21, w: 1.5, chao: { x: 62, y: -4, r: 78 }, garante: 3, certa: .6, repete: 20, linha: 120, ajuda: 9, seg: [20, 40, 80, 200] /* repetidas até a próxima ser nova com certeza; chance da mistura quando o par é o dela; prêmios, em segundos de renda da Lua; segundos por latão que o cientista leva; e o prêmio de cada raridade */ };
const naTela = (dx, dy) => [FZ.c[0] + dx / 32 + dy / 16, FZ.c[1] - dx / 32 + dy / 16], zonaF = (dx, dy, r = 1.1) => { const [x, y] = naTela(dx, dy); return { x: x - r, y: y - r, w: 2 * r, h: 2 * r }; };
/* maq = máquina, com o tamanho e; tan = tanque; ent = onde se entrega o leite e se escolhe o par; alb = álbum e onde ele se abre; gente = o cientista */
Object.assign(FZ, {
  via: [naPraca(347, 6), naTela(-445, 0)], larg: 1.9,
  v: { maq: naTela(-235, -118), e: 1.25, tan: naTela(-85, -160), ent: zonaF(-235, -44), alb: naTela(185, -88), abre: zonaF(40, -42), gente: naTela(-40, -58), placa: zonaF(-330, 0, 1.05) },
  l: { maq: naTela(210, 134), e: 1.1, tan: naTela(42, 112), ent: zonaF(165, 190), alb: naTela(-172, 132), abre: zonaF(-30, 187), gente: naTela(10, 160), placa: zonaF(130, 0, 1.05) }
});
/* a praça aparece com a leiteria. fechadas, as metades ficam em holograma; o corredor é sempre livre */
const temF = () => S.lunar.leiteria > 0, cresceF = () => BL.cres && BL.cres.leiteria !== undefined ? BL.cres.leiteria : 1, abreF = k => S.lunar['fus' + k] > 0;
function naVia(x, y, folga = 0) { const [[a, b], [c, d]] = FZ.via, L = Math.hypot(c - a, d - b), u = ((x - a) * (c - a) + (y - b) * (d - b)) / L, v = Math.abs((x - a) * (d - b) - (y - b) * (c - a)) / L; return u >= 0 && u <= L && v <= FZ.larg + folga; }
function naFus(x, y) { if (!temF()) return false; if (naVia(x, y)) return true; const X = x - FZ.c[0], Y = y - FZ.c[1]; if (Math.hypot(X, Y) > FZ.R - .6) return false; const s = X + Y; return Math.abs(s) <= FZ.w * 1.4142 + .06 || abreF(s < 0 ? 'v' : 'l'); }
const solidosF = () => { if (!temF()) return []; const q = ([x, y], r) => [x - r, y - r, x + r, y + r], L = []; for (const k of ['v', 'l']) if (abreF(k)) { const Z = FZ[k], [a, b] = Z.alb, lado = d => [Z.maq[0] + d * Z.e / 32, Z.maq[1] - d * Z.e / 32]; L.push(q(Z.maq, 1.55 * Z.e), q(lado(92), .95 * Z.e), q(lado(-92), .95 * Z.e), q(Z.tan, .85), k === 'v' ? [a - 4.7, b - 4.4, a + 4.7, b + .87] : [a - 4.7, b - 3.65, a + 4.7, b + .72]); } return L; };
/* ---------- os dois álbuns ---------- */
/* diz = o que a linha completa dá, para sempre */
const LINV = [{ nome: 'Pasto', cor: '#5fd06a', diz: 'Fotos pagam 20% a mais' }, { nome: 'Sabor', cor: '#ff9d2e', diz: 'Leite vale 25% a mais' }, { nome: 'Tesouro', cor: '#35c9ff', diz: 'Ovos valem 25% a mais' }, { nome: 'Espaço', cor: '#a98bff', diz: 'A Lua toda rende 25% a mais' }];
const LINM = [{ nome: 'Da fazenda', cor: '#5fd06a', diz: 'Leite vale 15% a mais' }, { nome: 'Raros', cor: '#35c9ff', diz: 'Vacas dão leite 25% mais rápido' }, { nome: 'Batidos', cor: '#ff9d2e', diz: 'Leite vale 40% a mais' }, { nome: 'Cósmicos', cor: '#a98bff', diz: 'A Lua toda rende 40% a mais' }];
/* a ordem das vacas no álbum, de linha em linha. o leite de número i vem da vaca ORDV[i] */
const ORDV = [0, 1, 2, 5, 6, 7, 3, 8, 9, 4, 10, 11];
/* leites. NUNCA mudar a ordem: o número fica guardado. os 12 primeiros vêm das vacas; os outros, da mistura de dois (de).
   c e d = cores; x = enfeite */
const LEITES = [
  { nome: 'Natural', l: 0, r: 0, c: '#ffffff' }, { nome: 'Caramelo', l: 0, r: 0, c: '#d98b3a' }, { nome: 'Baunilha', l: 0, r: 1, c: '#fff0a8' }, { nome: 'Chocolate', l: 0, r: 0, c: '#7a4527' }, { nome: 'Menta', l: 0, r: 0, c: '#8fe6c4' }, { nome: 'Mel', l: 0, r: 1, c: '#ffb51f' },
  { nome: 'Dourado', l: 1, r: 1, c: '#ffd84a', x: 'brilho' }, { nome: 'Cristal', l: 1, r: 1, c: '#a9ecff', x: 'gelo' }, { nome: 'Neon', l: 1, r: 2, c: '#7dff8f', x: 'neon' }, { nome: 'Estelar', l: 1, r: 2, c: '#5a43c4', x: 'estrela' }, { nome: 'Lunar', l: 1, r: 1, c: '#b9bfd0', x: 'cratera' }, { nome: 'Supernova', l: 1, r: 3, c: '#ffe98a', d: '#ff8a3c', x: 'estrela' },
  { nome: 'Doce de leite', l: 2, r: 0, c: '#c9742a', d: '#ffffff', de: [0, 1] }, { nome: 'Achocolatado', l: 2, r: 0, c: '#8a5230', d: '#ffffff', de: [0, 3] }, { nome: 'Flocos', l: 2, r: 0, c: '#fff6d0', x: 'pinta', de: [2, 3] }, { nome: 'Choco-menta', l: 2, r: 1, c: '#8fe6c4', d: '#5a3320', de: [3, 4] }, { nome: 'Favo', l: 2, r: 1, c: '#ffb51f', d: '#fff0a8', x: 'brilho', de: [2, 5] }, { nome: 'Ouro líquido', l: 2, r: 2, c: '#ffc21f', d: '#fff3b0', x: 'brilho', de: [5, 6] },
  { nome: 'Via Láctea', l: 3, r: 1, c: '#35297f', d: '#ffffff', x: 'estrela', de: [0, 9] }, { nome: 'Geada', l: 3, r: 1, c: '#dffaff', d: '#59b8ff', x: 'gelo', de: [2, 7] }, { nome: 'Eclipse', l: 3, r: 1, c: '#2a2035', d: '#ffb52e', de: [3, 10] }, { nome: 'Aurora', l: 3, r: 2, c: '#35e6b0', d: '#a98bff', x: 'neon', de: [4, 8] }, { nome: 'Cometa', l: 3, r: 2, c: '#4a6bff', d: '#ffe27a', x: 'estrela', de: [6, 9] }, { nome: 'Big Bang', l: 3, r: 3, c: '#ff6b5a', d: '#ffe27a', x: 'estrela', de: [10, 11] }
];
/* tudo o que muda entre as duas metades. album = na ordem em que aparece; tenta = o que pode sair da máquina; temN = já é do jogador, mesmo que ainda esteja saindo dela */
const TIPOF = {
  v: { lista: VACAS, album: ORDV, tenta: ORDV, lin: LINV, ic: 'vaca', temN: i => S.lunar.avac[i] > 0, custo: () => Math.min(20, 6 + ORDV.filter(TIPOF.v.temN).length), titulo: 'Escolha duas vacas', faz: 'Fundir', nova: 'nova', duas: 'As duas continuam com você.', cheio: 'Álbum completo. A fusão paga em cristais.', nomes: 'Vacas' },
  l: { lista: LEITES, album: LEITES.map((_, i) => i), tenta: LEITES.map((_, i) => i).filter(i => i > 11), lin: LINM, ic: 'gar', temN: i => i < 12 ? TIPOF.v.temN(ORDV[i]) && !escondeF('v', ORDV[i]) : S.lunar.asab[i] > 0, custo: () => Math.min(24, 8 + LEITES.filter((_, i) => TIPOF.l.temN(i)).length * .7 | 0), titulo: 'Escolha dois leites', faz: 'Misturar', nova: 'novo', duas: 'Os dois continuam com você.', cheio: 'Álbum completo. A mistura paga em cristais.', nomes: 'Leites' }
};
/* o que ainda está dentro da máquina não aparece: a surpresa vem primeiro */
const escondeF = (k, i) => !!BL.fus && BL.fus[k].id === i, temI = (k, i) => TIPOF[k].temN(i) && !escondeF(k, i), meusF = k => TIPOF[k].album.filter(i => temI(k, i)), quantosV = () => meusF('v').length, quantosM = () => meusF('l').length, cheioF = k => TIPOF[k].tenta.every(TIPOF[k].temN);
const linhaF = (k, l) => abreF(k) && TIPOF[k].album.every(i => TIPOF[k].lista[i].l !== l || temI(k, i));
/* cada vaca do álbum vale 10% a mais em todas as fotos, e cada leite, 10% a mais em todo latão. as linhas completas somam o que dizem */
function bonusF(q) {
  const v = (k, l, m) => linhaF(k, l) ? m : 1, tudo = v('v', 3, 1.25) * v('l', 3, 1.4); if (q === 'ordenha') return v('l', 1, 1.25); if (q === 'ovo') return v('v', 2, 1.25) * tudo;
  if (q === 'foto') return (abreF('v') ? 1 + .1 * quantosV() : 1) * v('v', 0, 1.2) * tudo; return (abreF('l') ? 1 + .1 * quantosM() : 1) * v('v', 1, 1.25) * v('l', 0, 1.15) * v('l', 2, 1.4) * tudo;
}
/* ---------- compras no chão, no corredor. o preço destas duas é o final ---------- */
placasL.push(
  { id: 'fusv', ic: 'vaca9', ...FZ.v.placa, nome: 'Fusão de vacas', preco: 600000, ve: () => S.lunar.leiteria > 0 && S.lunar.vleite + S.lunar.viag > 0 && !S.lunar.fusv, tem: () => S.lunar.fusv > 0, faz() { abreParte('fusv', ...FZ.v.maq); return ['Fusão de vacas aberta!', 'Leve leite até a máquina e escolha duas vacas. Cada vaca nova no álbum vale 10% a mais em todas as fotos.', 'vaca9']; } },
  { id: 'fusl', ic: 'gar18', ...FZ.l.placa, nome: 'Mistura de leites', preco: 4000000, ve: () => S.lunar.rleite > 0 && S.lunar.fusv > 0 && quantosV() >= 6 && !S.lunar.fusl, tem: () => S.lunar.fusl > 0, faz() { abreParte('fusl', ...FZ.l.maq); return ['Mistura de leites aberta!', 'Cada vaca do álbum dá um tipo de leite. Misture dois e descubra outro.', 'gar18']; } }
);
/* ---------- o que se guarda ---------- */
/* fusv e fusl = as metades abertas; avac e asab = quantas vezes cada uma saiu; tan = latões na máquina; az = repetidas seguidas; fv e fl = quantas fusões; par = o último par */
const novaFusao = () => ({ fusv: 0, fusl: 0, avac: {}, asab: {}, tanv: 0, tanl: 0, azv: 0, azl: 0, fv: 0, fl: 0, parv: [], parl: [] });
function confereFusao(D, vacas) {
  const L = novaFusao(), so = (o, de, ate) => Object.fromEntries(Object.entries(soNumeros(o, 1e9) || {}).filter(([i, n]) => /^\d+$/.test(i) && +i >= de && +i < ate && n >= 1).map(([i, n]) => [+i, Math.floor(n)]));
  for (const c of ['fusv', 'fusl', 'tanv', 'tanl', 'azv', 'azl', 'fv', 'fl']) L[c] = Math.floor(numero(D[c], c.startsWith('fus') ? 1 : c.startsWith('tan') ? 24 : 1e9) || 0);
  L.avac = so(D.avac, 0, VACAS.length); L.asab = so(D.asab, 12, LEITES.length); for (const v of vacas) if (!L.avac[v]) L.avac[v] = 1; for (const c of ['parv', 'parl']) L[c] = (Array.isArray(D[c]) ? D[c] : []).filter(i => Number.isInteger(i) && i >= 0 && i < 24).slice(0, 2); return L;
}
const novoFus = () => ({ v: { est: '', t: 0, sai: 0, id: -1, na: false, alb: false }, l: { est: '', t: 0, sai: 0, id: -1, na: false, alb: false } });
/* ---------- encher, escolher e fundir ---------- */
const faltaF = k => abreF(k) && !BL.fus[k].est ? Math.max(0, TIPOF[k].custo() - S.lunar['tan' + k]) : 0;
function enche(k, de) { const [x, y] = FZ[k].tan; S.lunar['tan' + k]++; voaL('leite', { x: de.x, y: de.y, z: 36 }, { x, y, z: 70 }, .3); }
/* a chance de cada uma. vacas: a linha vem de uma das duas, e às vezes de outra. leites: o par certo puxa a mistura dele. depois de três repetidas, a próxima é nova */
function chancesF(k, a, b) {
  const T = TIPOF[k], M = T.lista, cheio = cheioF(k), certa = !cheio && S.lunar['az' + k] >= FZ.garante, P = {}; let soma = 0;
  for (let l = 0; l < 4; l++) { const E = T.tenta.filter(i => M[i].l === l), V = E.filter(i => !certa || !T.temN(i)); if (!V.length || !cheio && E.every(T.temN)) continue; const la = M[a].l, lb = M[b].l, w = k === 'l' ? 1 : la === lb ? l === la ? .76 : .08 : l === la || l === lb ? .38 : .12, t = V.reduce((s, i) => s + RARAS[M[i].r].peso, 0); for (const i of V) { P[i] = w * RARAS[M[i].r].peso / t; soma += P[i]; } }
  for (const i in P) P[i] /= soma; if (k === 'l') { const j = M.findIndex(q => q.de && q.de.includes(a) && q.de.includes(b)); if (P[j] !== undefined && !T.temN(j)) for (const i in P) P[i] = P[i] * (1 - FZ.certa) + (+i === j ? FZ.certa : 0); } return P;
}
const novaP = (k, P) => Object.keys(P).reduce((s, i) => s + (TIPOF[k].temN(+i) ? 0 : P[i]), 0), raraP = (k, P) => RARAS.map((_, r) => Object.keys(P).reduce((s, i) => s + (TIPOF[k].lista[i].r === r ? P[i] : 0), 0));
/* entra no álbum na hora: fechar o jogo no meio da fusão não perde nada. a vaca também vai para o pasto, no lugar da pior */
function fundeF(k, a, b) {
  const L = S.lunar, F = BL.fus[k], T = TIPOF[k]; if (!abreF(k) || F.est || L['tan' + k] < T.custo() || a === b || !temI(k, a) || !temI(k, b)) return false; const P = chancesF(k, a, b); let u = Math.random(), i = +Object.keys(P)[0]; for (const j in P) { i = +j; if ((u -= P[j]) <= 0) break; }
  const nova = !T.temN(i), A_ = k === 'v' ? L.avac : L.asab; Object.assign(F, { est: 'gira', t: 0, sai: i, nova, id: nova ? i : -1, a, b }); L['tan' + k] = 0; L['f' + k]++; L['par' + k] = [a, b]; A_[i] = (A_[i] || 0) + 1; L['az' + k] = nova ? 0 : L['az' + k] + 1; if (k === 'v') chegaVaca(i, true, 0, true);
  som('compra'); if (dist(EL, meioDe(FZ[k].ent)) < 6) BL.foco = { x: FZ[k].maq[0], y: FZ[k].maq[1], t: 6 }; return true;
}
const TFL = { gira: 2.4, ovo: 2, sai: 1.6 };
function fusaoL(dt) {
  for (const k of ['v', 'l']) {
    if (!abreF(k)) continue; const Z = FZ[k], F = BL.fus[k], d = dentro(EL, Z.ent, .1);
    if (d && !F.est) { if (EL.lt > 0 && faltaF(k) > 0) { if (BL.tMao <= 0) { EL.lt--; BL.tMao = .1 / valL('lluva'); som('entrega'); enche(k, EL); } } else if (!faltaF(k) && !EL.anda && !F.na) { F.na = true; if (noLaco) abreFusL(k); } } if (!d) F.na = false;
    { const q = dentro(EL, Z.abre, .1); if (q && !F.alb && !EL.anda) { F.alb = true; if (noLaco) abreAlbL(k); } if (!q) F.alb = false; }
    if (!F.est) continue; F.t += dt; const [x, y] = Z.maq, cor = RARAS[TIPOF[k].lista[F.sai].r].cor;
    if (F.est === 'gira') { if (Math.random() < dt * 24) BL.txt.push({ x: x + sorte(-1, 1), y: y + sorte(-1, 1), z: sorte(20, 100), v: 0, po: 2 }); if (F.t >= TFL.gira) { F.est = 'ovo'; F.t = 0; F.bate = 0; som('entrega'); } }
    else if (F.est === 'ovo') { if (F.t > .45 + F.bate * .5 && F.bate < 3) { F.bate++; som('entrega'); festaL(x, y, 6); } if (F.t >= TFL.ovo) nasceF(k, F, cor); }
    else if (F.t >= TFL.sai) F.est = '';
  }
}
function nasceF(k, F, cor) {
  const T = TIPOF[k], e = T.lista[F.sai], [x, y] = FZ[k].maq, L = S.lunar, m = taxaG(); F.est = 'sai'; F.t = 0; F.id = -1; let v = Math.round(m * (F.nova ? FZ.seg[e.r] : FZ.repete)); ganhaL(v); festaL(x, y, 40 + e.r * 30); som(F.nova ? 'grande' : 'feito');
  dizL(x, y, 150, F.nova ? e.nome + '!' : 'Repetid' + (k === 'v' ? 'a' : 'o'), cor, F.nova ? 1.8 : 1.3); dizL(x, y, 128, '+' + dinheiro(v), '#8ff6ff', 1.3);
  if (F.nova && noLaco) faixa((k === 'v' ? 'Vaca ' : 'Leite ') + e.nome + '!', RARAS[e.r].nome + ' da linha ' + T.lin[e.l].nome + '. ' + (k === 'v' ? 'Todas as fotos' : 'Todos os latões') + ' valem mais.', T.ic + F.sai);
  /* uma vaca nova também dá um leite novo, e ele pode completar uma linha dos leites */
  if (F.nova) { const O = [[k, e.l]]; if (k === 'v' && L.fusl) O.push(['l', LEITES[ORDV.indexOf(F.sai)].l]); for (const [q, l] of O) if (linhaF(q, l)) BL.depois.push({ t: 3, f: () => { const p = Math.round(taxaG() * FZ.linha), n = TIPOF[q].lin[l]; ganhaL(p); som('grande'); festaL(EL.x, EL.y, 80); dizL(EL.x, EL.y, 80, '+' + dinheiro(p), '#8ff6ff', 1.6); if (noLaco) faixa('Linha ' + n.nome + ' completa!', n.diz + ', para sempre.', TIPOF[q].ic + F.sai); } }); }
  const tudo = cheioF('v') && cheioF('l'); if (tudo && F.nova) BL.depois.push({ t: 6, f: () => { if (noLaco) aviso('Quarta etapa completa!', 'Os dois álbuns estão cheios. Agora, cada mistura deixa a Lua inteira em dobro por 1 minuto.', 'Continuar', () => { festaL(EL.x, EL.y, 90); salva(); }); } }); if (tudo && k === 'l' && !F.nova) { BL.turbo = LO.dura; som('premio'); dizL(EL.x, EL.y, 90, 'Tudo em dobro!', '#7dffc0', 1.6); } if (noLaco) salva();
}
/* ---------- para onde ir, só na primeira vez de cada máquina. a placa fica longe do meio da base: com os cristais na mão, o caminho até ela aparece ---------- */
function guiaF() {
  const L = S.lunar, em = (z, s) => ({ ...meioDe(z), z: 14, s }); for (const p of placasL) if (p.id.startsWith('fus') && p.ve() && L.cr >= p.preco - (L.pago[p.id] || 0) && dist(EL, meioDe(p)) > 6) return { ...meioDe(p), z: 40, s: p.nome }; for (const k of ['v', 'l']) { if (!abreF(k) || L['f' + k] || BL.fus[k].est) continue; const f = faltaF(k); if (!f) return em(FZ[k].ent, k === 'v' ? 'Escolha duas vacas' : 'Escolha dois leites'); if (EL.lt && (EL.lt >= Math.min(f, valL('llata')) || !L.leite)) return em(FZ[k].ent, 'Encha a máquina'); return L.leite || EL.lt ? em(LO.tanque, 'Pegue o leite') : null; } return null;
}
/* ---------- janelas: as mesmas da fusão e da galeria das galinhas ---------- */
let parL = null, vezL = 0, verL = -1;
const seloF = (k, i, px, falta) => selo(TIPOF[k].ic + (falta ? 'F' : '') + i, px, px * (k === 'v' ? .05 : .048));
function abreFusL(k) { parL = S.lunar['par' + k].filter((i, n, Q) => temI(k, i) && Q.indexOf(i) === n); for (const i of meusF(k)) if (parL.length < 2 && !parL.includes(i)) parL.push(i); vezL = 0; if (parL.length > 1) montaFusL(k); }
function montaFusL(k) {
  const T = TIPOF[k], M = T.lista, P = chancesF(k, ...parL), R_ = raraP(k, P), topo = novo('div', 'lb-par'), ch = novo('div', 'lb-ch'), gr = novo('div', 'lb-g'), sim = botaoL('sim', () => { if (fundeF(k, ...parL)) { fechaL(); atualizaTopo(); salva(); } });
  parL.forEach((id, i) => { const e = M[id], c = botaoL('lb-pai' + (i === vezL ? ' at' : ''), () => { vezL = i; montaFusL(k); }); c.style.borderBottomColor = T.lin[e.l].cor; c.append(seloF(k, id, 68), novo('b', '', e.nome), novo('small', '', T.lin[e.l].nome)); if (i) topo.append(novo('i', '', '+')); topo.append(c); });
  RARAS.forEach((r, i) => { const s = novo('span', '', r.nome); s.style.color = r.cor; s.append(novo('b', '', porcento(R_[i]))); ch.append(s); });
  for (const i of meusF(k)) { const e = M[i], c = botaoL('lb-c' + (parL.includes(i) ? ' at' : ''), () => { const j = parL.indexOf(i); if (j >= 0) vezL = 1 - j; else { parL[vezL] = i; vezL = 1 - vezL; } montaFusL(k); }); c.setAttribute('aria-label', e.nome); c.style.borderBottomColor = T.lin[e.l].cor; c.append(seloF(k, i, 44)); gr.append(c); }
  const rola = $('lb-c').querySelector('.lb-g'), y = rola ? rola.scrollTop : 0; sim.textContent = T.faz; janelaL(T.titulo, topo, ch, novo('p', 'lb-n', cheioF(k) ? T.cheio : 'Chance de ser ' + T.nova + ': ' + porcento(novaP(k, P)) + '. ' + T.duas), gr, sim); gr.scrollTop = y;
}
function abreAlbL(k) { verL = -1; montaAlbL(k); }
function dicaL(k, i) {
  const T = TIPOF[k], e = T.lista[i]; if (temI(k, i)) return e.nome + '. ' + RARAS[e.r].nome + (k === 'v' ? '. Dá leite ' + LEITES[ORDV.indexOf(i)].nome.toLowerCase() + '.' : '.');
  if (k === 'l') return RARAS[e.r].nome + '. ' + (i < 12 ? 'Vem da vaca ' + VACAS[ORDV[i]].nome + '.' : 'Dica: ' + LEITES[e.de[0]].nome + ' com ' + LEITES[e.de[1]].nome + '.'); return RARAS[e.r].nome + '. ' + (T.album.some(j => VACAS[j].l === e.l && temI(k, j)) ? 'Use uma vaca da linha ' + T.lin[e.l].nome + ' na fusão.' : 'Qualquer fusão pode trazer a primeira desta linha.');
}
function montaAlbL(k) {
  const T = TIPOF[k], L = T.lin.map((q, l) => { const li = novo('div', 'lb-l' + (linhaF(k, l) ? ' ok' : '')), cab = novo('span', 'lb-cab'), gr = novo('div', 'lb-g seis' + (k === 'v' ? ' tres' : '')); li.style.borderLeftColor = q.cor; cab.append(novo('b', '', q.nome), novo('small', '', q.diz));
    for (const i of T.album.filter(j => T.lista[j].l === l)) { const ok = temI(k, i), c = botaoL('lb-c' + (verL === i ? ' at' : ''), () => { verL = i; montaAlbL(k); }); c.style.borderBottomColor = RARAS[T.lista[i].r].cor; c.setAttribute('aria-label', ok ? T.lista[i].nome : 'Ainda não tem'); c.append(seloF(k, i, k === 'v' ? 54 : 46, !ok)); if (k === 'v') c.append(novo('small', '', ok ? T.lista[i].nome : '?')); gr.append(c); } li.append(cab, gr); return li; });
  janelaL(T.nomes + ': ' + meusF(k).length + ' de ' + T.album.length, ...L, novo('p', 'lb-n', verL >= 0 ? dicaL(k, verL) : (k === 'v' ? 'Cada vaca aqui vale 10% a mais em todas as fotos.' : 'Cada leite aqui vale 10% a mais em todo latão.') + ' Linha completa dá o bônus dela.'));
}
