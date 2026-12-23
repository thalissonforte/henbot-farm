/* Henbot Farm — monta os desenhos usados no jogo: roupas, prédios, árvores e chão. */
'use strict';
/* ---------- arte ---------- */
const A = {}, PAL = [['#8a5a3c', '#3f7fc4', '#d8cfa8', '#2f2018', 'black'], ['#f2c9a4', '#f07a2c', '#5a86b8', '#c98a4b', '', 'gorro', '#d8322c'], ['#d9a071', '#ffd9cf', '#a5926b', '#a3491f', 'coque'], ['#f2c9a4', '#ffffff', '#8f96a8', '#d9a441', 'longo'], ['#c98d62', '#6a4bb0', '#2f3a55', '#241a2a', '', 'bone', '#2ad1c0'], ['#e9b48a', '#2f9a5b', '#7a4a2f', '#4b3428', 'curto'], ['#b97a50', '#e2478c', '#3f4a78', '#1d1518', 'longo'], ['#f2c9a4', '#3d4252', '#a33b30', '#b8b8c0', ''], ['#ffd9bd', '#ffd23f', '#3f7fc4', '#e07b39', 'coque'], ['#7a4b30', '#ff8a3c', '#e6e0d0', '#15101a', '', 'bone', '#e2382f'], ['#e9b48a', '#8f5fd0', '#2f3a55', '#5a3a22', 'black'], ['#d9a071', '#37b6c9', '#7a4a2f', '#2a1d18', '', 'gorro', '#2f9a5b']];
/* fregueses = quem sempre volta, com o peso de cada um. só eles viram robô. PASSA = parte dos clientes que está só de passagem */
const FREG = { 0: 3, 2: 2.4, 3: 1.4, 5: 3, 6: 1, 8: 1.8, 10: 1.2 }, PASSA = .35, SPR = {}, DE_FORA = [1, 4, 7, 9, 11];
S.gente = Object.keys(FREG).map(i => ({ cor: +i, vezes: 0, est: 0 }));
const roupa = (i, e) => SPR[i + '-' + e] || (SPR[i + '-' + e] = (([pele, camisa, calca, cabelo, estilo, chapeu, corChapeu]) => vestir({ pele, camisa, calca, cabelo, estilo, chapeu, corChapeu, rob: e }))(PAL[i]));
/* tênis e mochila aparecem no personagem */
function vesteEu() { A.eu = vestir({ pele: '#e9b48a', camisa: S.fase > 1 ? '#ffffff' : '#ffd23f', calca: S.fase > 1 ? '#2b3a66' : '#3566c9', jardineira: 1, cabelo: '#6b3f22', chapeu: 'palha', mochila: S.n.bolsa ? 1 : 0, sapato: S.n.tenis ? '#e2382f' : '' }); }
function pinta() { for (const i in SPR) delete SPR[i]; vesteEu(); pintaBichos(); }
/* objetos lisos: refeitos quando a nitidez da tela muda */
const CH = {};
function pintaMundo() {
  const T = R.T, F2 = S.fase > 1, U = limX(), F = A.fixos = [], poe = (s, x, y) => F.push({ s, x, y });
  A.ovos = OVOS.map((_, i) => ovo(i)); A.chip = A.ovos[S.n.ovo]; A.band = bandeja(); A.nota = nota(); A.milho = A.milho || peca(6, 6, 3, 3, [.1, .1], b => { disco(b.g, 3, 3, 2.3, '#a8701a'); disco(b.g, 3, 3, 1.7, '#ffd23f'); }); A.bateria = spBateria(); A.monte = MONTES.map((_, i) => [spMonte(i, 0), spMonte(i, 1)]); A.vitC = null; A.dado = spDado(); MURO.x = MURO.y = null; A.labC = null; A.guind = spGuindaste(); A.banco = spBanco(); A.vagas = spPlacaVagas();
  A.casa1 = { ...(F2 ? moderno(3.6, 2.8, 31, 1, '#ff9d2e', 0) : galinheiro(3.6, 2.8, 31, '#fbe7b0', '#c9503f', 1)), x: 1.1, y: 1.1, alt: 42 };
  A.casa2 = { ...(F2 ? moderno(4.4, 3, 54, 2, '#a98bff', 1) : galinheiro(4.4, 3, 54, '#9fdfd6', '#5f5296', 2)), x: 11.5, y: 1, alt: 66 };
  A.balcao = { ...(F2 ? balcaoF() : balcao()), x: 8, y: 15, alt: 17 };
  if (F2) { A.incub = LUG.incub.map(p => ({ ...incubadora(), ...p, alt: 40 })); A.cupula = cupula(); A.torre = { ...torre(), ...LUG.torre, alt: 118 }; A.drone = [drone('#ff9d2e'), drone('#ff5fd0')]; }
  const e = F2 ? estacaF() : estaca(), pin = [0, 1, 2].map(F2 ? arvoreF : pinheiro), pin2 = [0, 1, 2].map(pinheiro), ar = arbusto(), cX = (F2 ? cercaF : cerca)('x'), cY = (F2 ? cercaF : cerca)('y');
  const N = S.poleiro ? [5, 6, 7] : [], PA = PATIO.tem(), UO = [...(PA ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : S.oficina ? [6, 7, 8] : []), ...(S.cidade ? [13, 14, 15] : [])]; if (S.ferro) N.push(29, 30, 31);
  for (let i = 0; i < U; i++) { if (!N.includes(i)) poe(cX, i, 0); if (i < T) { if (!(S.usina && i > 5 && i < 9)) poe(cY, 0, i); if (!UO.includes(i)) poe(cY, U, i); } if ((i < 7 || i > 12) && !(F2 && i > 19 && i < 26)) poe(cX, i, T); } poe(e, 7, T); poe(e, U, T);
  /* pátio: a parede da direita sai, e a cerca dá a volta no chão novo */
  if (PA) { const { x, y, w, h } = PATIO, portas = [LOTES.data, LOTES.lab].filter(L => L.tem()).map(L => L.pas), [, c, , d] = LOTES.oficina.pas; for (let i = x; i < x + w; i++) { if (!portas.some(([a, , b]) => i >= a && i < b)) poe(cX, i, y); poe(cX, i, y + h); } for (let i = y; i < y + h; i++) if (!S.oficina || i < c || i >= d) poe(cY, x + w, i); poe(e, x + w, y + h); const p = poste(); for (const q of [[x + w - 1, 5.6], [x + 1.2, y + h - .9], ...(S.lab ? [[49.4, .9], [47.6, y + h - .9]] : [])]) poe(p, ...q); if (S.lab) { poe(spCocho(), LAB.cocho[0], LAB.cocho[1]); for (const q of [[51.4, .9], [57.6, .8], [64.4, .8], [66.9, 7.6], [58.2, 11.2], [61.8, 11.2]]) poe(pin[(q[0] | 0) % 3], ...q); } } if (F2) { poe(e, 20, T); const p = poste(); for (const [x, y] of S.cidade ? [[6.4, 17.6]] : [[6.4, 17.6], [30.6, 16.8]]) poe(p, x, y); }
  for (let i = 0; i < 260; i++) {
    const x = rui(i, 1) * 70 - 20, y = rui(i, 2) * 52 - 18;
    if ((x > -1.6 && x < U + 1.6 && y > -1.6 && y < 27) || (y > T && y < 27.4) || emLote(x, y, 1.3) || (x > -9 && x < 0 && y > 12 && y < 20)) continue;
    const perto = F2 && x > -7 && x < U + 7 && y > -7; poe(rui(i, 3) > .24 ? (perto ? pin : pin2)[(rui(i, 4) * 3) | 0] : ar, x, y);
  }
  /* o vale continua à direita, em volta do que a central e o laboratório trouxeram */
  if (PA) for (let i = 0; i < 150; i++) { const x = 50 + rui(i, 101) * 46, y = rui(i, 102) * 56 - 26; if (emLote(x, y, 1.3) || (y > 14.6 && y < 27.4)) continue; poe(rui(i, 103) > .24 ? pin2[(rui(i, 104) * 3) | 0] : ar, x, y); }
  /* terrenos: comprado mostra tudo; trancado mostra a prévia cinza com correntes */
  A.previas = []; for (const id in LOTES) { const L = LOTES[id]; if (!L.tem()) { A.previas.push({ L, s: previa(id), k: Math.min(L.x + L.y + L.h, L.x + L.w + L.y) - .6 }); continue; } if (id === 'fabrica') continue;
    const P = L.pas, gx = i => L.dir === 'v' && L.x + i + 1 > P[0] + .1 && L.x + i < P[2] - .1, gy = i => L.dir === 'h' && L.y + i + 1 > P[1] + .1 && L.y + i < P[3] - .1, baixo = P[1] < L.y + L.h && P[3] > L.y + L.h, dir = P[2] > L.x + L.w;
    const at = (s, x, y) => F.push({ s, x, y, k: L.x + L.y - 1 }); for (let i = 0; i < L.w; i++) { if (!L.muro) at(cX, L.x + i, L.y); if (!(baixo && gx(i))) poe(cX, L.x + i, L.y + L.h); } for (let i = 0; i < L.h; i++) { if (!L.muro && (dir || !gy(i))) at(cY, L.x, L.y + i); if ((!dir || !gy(i))) poe(cY, L.x + L.w, L.y + i); } poe(e, L.x + L.w, L.y + L.h);
    /* portal na divisa com a granja */
    { const v = L.dir === 'v', [lx, ly] = L.porta || [v ? P[0] : P[0] < 0 ? 0 : U, v ? 0 : P[1]], c = v ? P[2] - P[0] : P[3] - P[1], po = spPosteP(F2, L.tom), z = [lx + (v ? c : 0), ly + (v ? 0 : c)]; F.push({ s: po, x: lx, y: ly, id }, { s: po, x: z[0], y: z[1], id }, { s: spViga(v ? 'x' : 'y', c, F2, L.tom, L.ic), x: lx, y: ly, id, k: lx + ly + c / 2 + .3 }); }
    for (const q of L.monta(F2, true)) F.push({ ...q, id, maq: 1, k: q.k === undefined ? q.x + q.y + (q.s.fp[0] + q.s.fp[1]) / 2 : q.k }); }
  /* chão: poucas formas grandes e chapadas */
  const pol = (v, P = new Path2D()) => { v.forEach((q, i) => P[i ? 'lineTo' : 'moveTo'](...iso(...q))); P.closePath(); return P; }, ret = (a, b, c, d, P) => pol([[a, b], [c, b], [c, d], [a, d]], P);
  CH.faixa = new Path2D(); for (let i = -60; i < 90; i += 6) ret(i, -70, i + 3, 100, CH.faixa);
  CH.borda = ret(-.4, -.4, U + .4, T + .4); CH.terra = ret(0, 0, U, T); if (PA) { const { x, y, w, h } = PATIO; ret(x - .5, y - .4, x + w + .4, y + h + .4, CH.borda); ret(x - .5, y, x + w, y + h, CH.terra); } CH.lotes = Object.keys(LOTES).filter(i => i !== 'fabrica' && LOTES[i].tem()).map(i => { const L = LOTES[i], P = L.pas; return { borda: ret(L.x - .4, L.y - .4, L.x + L.w + .4, L.y + L.h + .4), chao: ret(L.x, L.y, L.x + L.w, L.y + L.h), pas: ret(...P), cor: L.cor, tom: L.tom, ...trilhaDe(L, ret, pol) }; });
  CH.luz = new Path2D(); for (const [a, b, c, d] of [[0, 0, U, .12], [0, T - .12, 7, T], [13, T - .12, 20, T], [26, T - .12, U, T], [0, 0, .12, T], ...(PA ? [[U, 0, U + PATIO.w, .12], [U, 11.88, U + PATIO.w, 12], [U + PATIO.w - .12, 0, U + PATIO.w, 12], [U - .12, 12, U, T]] : [[U - .12, 0, U, T]]), [T - .06, 1.4, T + .06, 14.6]]) ret(a, b, c, d, CH.luz);
  CH.placas = [[2, 5.6, 6, 9.4], [8.6, 6.4, 12.4, 10.6], [3, 11, 6.6, 14], [18, 8, 22.4, 11.6], [24.2, 6.6, 27, 10], [28, 9.4, 31, 12]].map(q => ret(...q));
  { const [a, b, c, d] = ESPERA.chao; CH.espera = [ret(a - .3, b - .3, c + .3, d + .3), ret(a, b, c, d), ret(-3.4, d, -2, 20.4)]; }
  CH.doca = ret(19.8, T, 26.2, 17.4);
  /* acesso dos caminhões: as mesmas medidas de guia, faixa e calçada da rua */
  { const lado = n => { const v = []; for (let s = CURVA[0] - 2; s <= CURVA[1] + 2; s += .35) { const p = pose(s); v.push([p.x - Math.sin(p.a) * n, p.y + Math.cos(p.a) * n]); } return v; }, tira = (a, b, so) => { const P = new Path2D(), A1 = lado(a), B1 = lado(b); for (let i = 1; i < A1.length; i++) if (!so || so(A1[i])) pol([A1[i - 1], A1[i], B1[i], B1[i - 1]], P); return P; };
    CH.acCalc = pol(lado(-1.8).concat(lado(1.8).reverse())); CH.acRua = pol(lado(-1.2).concat(lado(1.2).reverse())); CH.acGuia = tira(-1.2, -1.06); CH.acGuia.addPath(tira(1.06, 1.2, q => q[1] < 21.02));
    CH.acRisco = new Path2D(); for (let s = CURVA[0] + .8; s <= CURVA[1]; s += 3) { const v = []; for (const [u, l] of [[-.8, -.09], [0, -.09], [.8, -.09], [.8, .09], [0, .09], [-.8, .09]]) { const p = pose(s + u); v.push([p.x - Math.sin(p.a) * l, p.y + Math.cos(p.a) * l]); } if (v.every(q => q[1] < 20.9)) pol(v, CH.acRisco); } }
  CH.listra = new Path2D(); for (let i = 0; i < 7; i++) pol([[19.8 + i, 16.1], [20.3 + i, 16.1], [20 + i, 16.5], [19.5 + i, 16.5]], CH.listra); CH.mancha = [pol([[1.2, 5.4], [4.6, 4.8], [7.2, 6], [6.4, 8.6], [3.4, 9.6], [1, 8.2]]), pol([[8.6, 8.4], [12.4, 7.4], [14.8, 9], [14.2, 11.8], [10.6, 12.4], [8.2, 10.8]]), pol([[2.6, 11.4], [5.8, 10.8], [7, 12.6], [5.4, 14.6], [2.4, 14.2]]), pol([[8.4, 3.6], [9.2, 5.4], [8, 7], [6.8, 5]])];
  CH.trilha = pol([[6.9, T], [13.1, T], [13.5, 17.6], [13.1, 19], [13.8, 20.5], [6.1, 20.5], [6.7, 18.8], [6.3, 17.4]]);
  CH.calc = ret(-90, 20.4, 120, 21); ret(-90, 26, 120, 26.6, CH.calc); CH.rua = ret(-90, 21, 120, 26); CH.guia = ret(-90, 21, 120, 21.14); CH.risco = new Path2D(); for (let i = -60; i < 90; i += 3) ret(i, 23.42, i + 1.6, 23.6, CH.risco);
  /* onde o ônibus voador pousa */
  { const z = CID.pouso; CH.pouso = ret(z.x, z.y, z.x + z.w, z.y + z.h); CH.pousoB = ret(z.x + .16, z.y + .16, z.x + z.w - .16, z.y + z.h - .16, ret(z.x, z.y, z.x + z.w, z.y + z.h)); }
  CH.pedra = new Path2D(); CH.tufo = new Path2D(); CH.flor = [new Path2D(), new Path2D()];
  for (let i = 0; i < 46; i++) { const x = rui(i, 21) * 15 + .5, y = rui(i, 22) * 15 + .5, k = .06 + rui(i, 23) * .1; pol([[x - k, y], [x, y - k], [x + k * 1.4, y], [x + k * .3, y + k]], CH.pedra); }
  for (let i = 0; i < 520; i++) {
    const x = rui(i, 11) * 78 - 24, y = rui(i, 12) * 60 - 22; if (emLote(x, y, .8) || (x > -1 && x < U + 1 && y > -1 && y < T + 1) || (y > 15 && y < 27 && (y > 20 || (x > 5 && x < 15) || (F2 && x > 11 && x < 35)))) continue;
    const [X, Y] = iso(x, y); if (rui(i, 13) < .74) { for (const d of [-2.4, 0, 2.4]) { CH.tufo.moveTo(X + d - .7, Y); CH.tufo.lineTo(X + d * 1.5, Y - 4 + Math.abs(d) * .4); CH.tufo.lineTo(X + d + .7, Y); } } else { const P = CH.flor[i % 2]; P.rect(X - 1.4, Y - 1.4, 2.8, 2.8); }
  }
  if (PA) for (let i = 0; i < 260; i++) { const x = 54 + rui(i, 111) * 40, y = rui(i, 112) * 52 - 26; if (emLote(x, y, .8) || (y > 14.6 && y < 27)) continue; const [X, Y] = iso(x, y); if (rui(i, 113) < .74) { for (const d of [-2.4, 0, 2.4]) { CH.tufo.moveTo(X + d - .7, Y); CH.tufo.lineTo(X + d * 1.5, Y - 4 + Math.abs(d) * .4); CH.tufo.lineTo(X + d + .7, Y); } } else CH.flor[i % 2].rect(X - 1.4, Y - 1.4, 2.8, 2.8); }
  /* sombras retas e compridas */
  const som = s => { const [L, P] = s.fp, k = s.alt * .06, x = s.x, y = s.y; return pol([[x + L, y], [x + L + k, y - k * .15], [x + L + k, y + P - k * .15], [x + L, y + P], [x, y + P], [x, y]]); };
  for (const s of [A.casa1, A.casa2, A.balcao].concat(F2 ? [...A.incub, A.torre] : [])) s.som = som(s);
  CH.somF = new Path2D(); for (const f of F) if (!f.id && f.s !== cX && f.s !== cY && f.s !== e) { const [X, Y] = iso(f.x, f.y), m = f.s === ar ? .5 : 1; pol([[0, 0]], new Path2D()); CH.somF.moveTo(X - 3 * m, Y); CH.somF.lineTo(X + 12 * m, Y - 9 * m); CH.somF.lineTo(X + 44 * m, Y - 6 * m); CH.somF.lineTo(X + 14 * m, Y + 5 * m); CH.somF.closePath(); }
}
/* caminho pintado: da granja até dentro do terreno, com setas */
function trilhaDe(L, ret, pol) {
  const P = L.pas, v = L.dir === 'v', a = v ? P[0] + .35 : P[1] + .35, b = v ? P[2] - .35 : P[3] - .35, m = (a + b) / 2, [i, f] = L.via || (v ? [4.6, -3.4] : [3.6, -3.6]), s = Math.sign(f - i), via = v ? ret(a, Math.min(i, f), b, Math.max(i, f)) : ret(Math.min(i, f), a, Math.max(i, f), b), setas = new Path2D();
  for (let t = i + s * .8; (f - t) * s > .9; t += s * 1.5) { const q = (u, w) => v ? [m + w, t + s * u] : [t + s * u, m + w]; pol([q(0, -.62), q(.62, 0), q(0, .62), q(.34, .62), q(.96, 0), q(.34, -.62)], setas); } return { via, setas };
}
/* prédios de pé neste momento */
const predios = () => [A.casa1, A.balcao].concat(S.nivel ? [A.casa2] : [], S.fase > 1 ? A.incub.slice(0, S.incub.length) : [], S.torre !== null ? [A.torre] : []);
