/* Henbot Farm — equipe: fregueses que viram robô pedem emprego. Cada um soma uma porcentagem à renda, igual em qualquer área, e sempre rende mais do que custa. */
'use strict';
const POSTOS = {
  galinhas: { nome: 'Galinhas', faz: 'Dá milho às galinhas', ic: 'gal' }, coleta: { nome: 'Coleta', faz: 'Junta e entrega ovos', ic: 'chip' }, balcao: { nome: 'Balcão', faz: 'Atende os clientes', ic: 'balcao' },
  fabrica: { nome: 'Fábrica', faz: 'Cuida das incubadoras', ic: 'incub', fase: 2 }, caminhao: { nome: 'Caminhão', faz: 'Carrega os pintinhos', ic: 'bau', fase: 2 },
  cidade: { nome: 'Loja da cidade', faz: 'Repõe a vitrine', ic: 'loja', se: () => S.cidade, abre: 'Abre com a loja' }, heli: { nome: 'Heliporto', faz: 'Ajuda nas encomendas', ic: 'drone', se: () => S.heli, abre: 'Abre com o heliporto' },
  data: { nome: 'Central', faz: 'Leva dados aos foguetes', ic: 'dados', se: () => S.data, abre: 'Abre com a central' },
  lab: { nome: 'Laboratório', faz: 'Faz dados para a cápsula', ic: 'lab', se: () => S.lab, abre: 'Abre com o laboratório' }
};
const postos = () => Object.keys(POSTOS).filter(p => POSTOS[p].se ? POSTOS[p].se() : !POSTOS[p].fase || S.fase >= POSTOS[p].fase);
/* cada pessoa tem uma eficácia só, igual em qualquer área: ef = parte da renda da granja que ela soma. a ferramenta da área aumenta isso */
const NOMES = ['Bento', 'Rosa', 'Lia', 'Téo', 'Jade', 'Nina', 'Caio', 'Dora', 'Igor', 'Malu', 'Otto', 'Vera', 'Beto', 'Cora', 'Davi', 'Elis', 'Gael', 'Iara', 'Joca', 'Luna', 'Noel', 'Olga', 'Raul', 'Sara', 'Tito', 'Zeca', 'Ana', 'Enzo', 'Flora', 'Hugo', 'Ivo', 'Lara', 'Mel', 'Nico', 'Pilar', 'Rui'];
/* quem chega depois é melhor: a n-ésima pessoa. o crescimento diminui, mas nunca para, para sempre valer a pena trocar */
const eficacia = n => (n < 14 ? .045 * Math.pow(1.165, n) : .38 + .02 * (n - 14)) * sorte(.95, 1.06), PRAZO = 300;
const forca = (p, posto) => p.ef * (1 + (parou('oficina') ? 0 : .3 * nivF(posto))), quemEsta = posto => S.pess.find(p => p.posto === posto);
const robosC = () => S.bots.reduce((a, b) => a + (b.p ? 0 : 1), 0), folha = () => S.pess.reduce((a, p) => a + (p.posto && !parouPosto(p.posto) ? p.sal : 0), 0);
/* quanto a pessoa rende por segundo nesta área. o salário é combinado abaixo disso e não muda: nunca dá prejuízo */
const retorno = (p, posto) => forca(p, posto) * taxaBase();
/* espera: um canto na calçada, fora do quintal, com banco e placa. três lugares na frente e o resto atrás */
const ESPERA = { x: -7.2, y: 13.9, w: 6, h: 3.2, chao: [-7.2, 13.9, -1.2, 17.1] }, naEspera = i => [-6 + (i % 3) * 1.6, 15.3 + (i / 3 | 0) * 1.1], CALCADA = 18.6;
function candidata(cor, x = -13, y = CALCADA) {
  const n = S.chegou++, usados = S.pess.map(p => p.nome), nome = NOMES.slice(n % NOMES.length).concat(NOMES).find(q => !usados.includes(q)), ef = eficacia(n), p = { cor: +cor, nome, ef, sal: Math.max(3, Math.round(ef * taxaBase() * 60 * sorte(.25, .38))), prazo: PRAZO, posto: null, x, y, via: [[x, CALCADA], [-4.4, CALCADA]], face: 'f', esp: false, passo: 0, t: 0 }; S.pess.push(p);
  if (!S.dicas.espera && !CENA) { S.dicas.espera = 1; S.depois.push({ t: 5, f: () => { foca(-4.4, 15.6, 2.6); faixa(nome + ' quer trabalhar', 'Toque nele, ou no botão Equipe. Quem espera vai embora em 5 minutos.', 'equipe'); } }); } return p;
}
/* vaga ocupada: pessoa nova demite quem estava. quem já trabalha em outra área troca de lugar */
function contrata(p, posto) {
  if (p.posto === posto || (!p.posto && S.din < p.sal)) return false; const o = quemEsta(posto), de = p.posto; som('premio'); if (!de) { S.din -= p.sal; S.contratos++; festa(p.x, p.y, 30); } if (o) { if (de) poeEm(o, de); else vaiEmbora(o); } poeEm(p, posto); if (S.passo < 4) S.passo = 4; return true;
}
function poeEm(p, posto) { dispensaBot(p); p.posto = posto; p.via = p.y > 13.8 && p.y < 22 && p.x < 0 ? [[-2, CALCADA], [12.55, CALCADA], [12.55, 14.2]] : []; p.alvo = null; p.cam = null; p.usa = 0; p.leva = 0; if (posto === 'coleta' && !p.via.length) viraBot(p); }
const viraBot = p => S.bots.push({ x: p.x, y: p.y, leva: 0, alvo: null, esp: 0, t: 0, cor: 0, p, face: 'f' });
function dispensaBot(p) { const i = S.bots.findIndex(b => b.p === p); if (i >= 0) { const b = S.bots[i]; p.x = b.x; p.y = b.y; for (const c of S.chips) if (c.dono === b) c.dono = null; for (let k = 0; k < b.leva; k++) S.chips.push({ x: b.x + sorte(-.7, .7), y: b.y + sorte(-.7, .7), t: 0 }); S.bots.splice(i, 1); } }
/* demitido, recusado ou cansado de esperar: sai andando pela calçada */
function vaiEmbora(p) { dispensaBot(p); const i = S.pess.indexOf(p); if (i >= 0) S.pess.splice(i, 1); const q = { cor: p.cor, x: p.x, y: p.y, face: 'f', esp: false, passo: 0, cam: null, via: [[-15, CALCADA]] }; if (p.x > 0 || p.y < 13.8) { vaiA(q, 12.55, 15.2); q.via.unshift([12.55, CALCADA]); } else q.via.unshift([p.x, CALCADA]); S.saem.push(q); }
function quemSai(dt) { for (const p of S.saem) { if (!segue(p, dt, 5)) continue; const al = p.via.shift(); if (al) p.cam = [{ x: al[0], y: al[1] }]; else p.fim = 1; } S.saem = S.saem.filter(p => !p.fim); }
/* onde cada um aparece ao abrir o jogo salvo. o trabalho em si está em 09g-trabalho.js */
const LOCAL = { galinhas: () => S.poleiro ? [sorte(3, 12), -4.6] : [sorte(2.5, 13), sorte(5.5, 11.5)], balcao: () => [12.3, 14.3], fabrica: () => [sorte(18.4, 21.8), 6.35], caminhao: () => [sorte(20.8, 25), 12.6], cidade: () => [sorte(36, 41), 15.2], heli: () => [sorte(-8, -4), -1.8], data: () => [40.6, -11], lab: () => [...LAB.cientista] };
let tPaga2 = 60, tCand = 8;
function equipe(dt) {
  /* cada um entrega o que rendeu de tempos em tempos, e o salário sai uma vez por minuto. rende sempre mais do que custa */
  for (const p of S.pess) if (p.posto && !p.via.length && !parouPosto(p.posto)) { p.tr = (p.tr === undefined ? sorte(2, 8) : p.tr) - dt; p.junta = (p.junta || 0) + dt * (p.anima > 0 ? 2 : 1); if (p.tr <= 0) { p.tr = 8; const v = Math.floor(retorno(p, p.posto) * p.junta), q = ondeEsta(p); if (v > 0) { p.junta = 0; p.feito = (p.feito || 0) + v; S.din += v; S.total += v; S.txt.push({ x: q.x, y: q.y, z: 58, v: 0, s: '+$' + dinheiro(v), cor: '#a8ff9e', k: .8 }); } } }
  if ((tPaga2 -= dt) <= 0) { tPaga2 = 60; for (const p of S.pess) if (p.posto && !parouPosto(p.posto)) S.din = Math.max(0, S.din - p.sal); }
  /* depois do primeiro cliente 100% robô, chega gente nova de tempos em tempos. no máximo três esperando, cada um com 5 minutos de paciência */
  if ((tCand -= dt) <= 0) { tCand = 5; if (S.gente.some(q => q.est > 3) && S.pess.filter(p => !p.posto).length < 3) {
    tCand = sorte(75, 110); const livre_ = PAL.map((_, i) => i).filter(i => !S.pess.some(p => p.cor === i)), c = S.cli.find(k => !k.vai && k.p.est > 3 && !k.p.passa && livre_.includes(k.p.outro === undefined ? k.p.cor : k.p.outro));
    if (c) { const f = c.p, cor = f.outro === undefined ? f.cor : f.outro; candidata(cor, c.x, c.y); S.cli.splice(S.cli.indexOf(c), 1); const r = livre_.filter(i => i !== cor); if (r.length) f.outro = r[Math.random() * r.length | 0]; } else if (livre_.length) candidata(livre_[Math.random() * livre_.length | 0]);
  } }
  for (const p of S.pess.filter(q => !q.posto && !q.via.length)) if ((p.prazo -= dt) <= 0) vaiEmbora(p);
  quemSai(dt);
  let fila = 0; for (const p of S.pess) {
    if (p.posto && S.bots.some(b => b.p === p)) continue;
    if (p.posto && !p.via.length) { if (vaiVer(p, S.pess.indexOf(p), dt)) continue; if (parouPosto(p.posto)) { p.passo = 0; p.usa = 0; p.faz = 'Esperando o conserto'; } else TAREFA[p.posto](p, dt); continue; }
    if (!p.posto && p.cam && p.cam.length) { segue(p, dt, 3.6); continue; }
    p.t -= dt; let al = p.via[0]; if (!al) al = naEspera(fila++);
    const d = Math.hypot(al[0] - p.x, al[1] - p.y); if (d < .12) { p.passo = 0; if (p.via.length) { p.via.shift(); if (p.posto === 'coleta' && !p.via.length) viraBot(p); } else { p.face = 'f'; p.esp = true; } continue; }
    const q = Math.min(1, dt * (p.posto ? 7 : 4) / d), sx = (al[0] - p.x) - (al[1] - p.y), sy = al[0] - p.x + al[1] - p.y; p.x += (al[0] - p.x) * q; p.y += (al[1] - p.y) * q; if (Math.abs(sx) > .05) p.esp = sx > 0; if (Math.abs(sy) > .05) p.face = sy >= 0 ? 'f' : 'c'; p.passo += dt * 8;
  }
}

/* ---------- painel da equipe ---------- */
const eq = { tela: 'areas', posto: 'coleta', cor: 0, t: 0, dedo: false, nota: '' };
const nomeP = p => p.nome, porMin = v => '$' + (v < 10 ? virg(v, 1) : dinheiro(v)) + '/min', maisP = p => '+' + Math.round(p.ef * 100) + '%', relogio = v => (v / 60 | 0) + ':' + String(Math.floor(v % 60)).padStart(2, '0');
function retrato(p) { const c = novo('canvas', 'selo'), x = c.getContext('2d'), s = roupa(p.cor, 4).f00; c.width = c.height = 132; c.style.width = c.style.height = '44px'; x.imageSmoothingEnabled = s.c.width !== s.w; x.drawImage(s.c, 66 - s.ox * 3, 176 - s.oy * 3 + 4, s.w * 3, s.h * 3); return c; }
/* desenho do cliente virando robô, para as explicações */
function figEvolucao(cor = 5) {
  const f = novo('div', 'evo'); [[0, 'Cliente', ''], [2, '50% robô', '+2 ovos'], [4, '100% robô', '+4 ovos']].forEach(([e, a, b], i) => { if (i) f.append(novo('i', 'seta', '→')); const d = novo('span'), c = novo('canvas'), x = c.getContext('2d'), s = roupa(cor, e).f00; c.width = 132; c.height = 186; c.style.width = '44px'; c.style.height = '62px'; x.imageSmoothingEnabled = s.c.width !== s.w; x.drawImage(s.c, 66 - s.ox * 3, 180 - s.oy * 3, s.w * 3, s.h * 3); d.append(c, novo('b', '', a), novo('small', '', b)); f.append(d); }); return f;
}
function mostraEq(tela) { fecha(); if (!S.dicas.equipe && tela !== 'ajuda') { eq.volta = tela; tela = 'ajuda'; } eq.tela = tela; eq.nota = ''; $('equipe').hidden = false; $('baixo').hidden = true; $('faixa').hidden = true; montaEquipe(); $('eq-lista').scrollTop = 0; }
/* sempre em duas partes, igual para todos: primeiro a área, depois a pessoa */
function abreEquipe() { mostraEq('areas'); }
function fechaEquipe() { $('equipe').hidden = true; $('baixo').hidden = false; }
const irEq = tela => { eq.tela = tela; eq.nota = ''; montaEquipe(); $('eq-lista').scrollTop = 0; }, botao = (cl, t, f) => { const b = novo('button', cl, t); b.type = 'button'; b.addEventListener('click', f); return b; };
/* o que a pessoa traz e o que custa, na mesma medida: por minuto */
function conta(p, t) { const r = retorno(p, t) * 60, d = novo('span', 'conta'); d.append(novo('span', 'mais', 'Rende ' + porMin(r)), novo('span', 'menos', 'Custa ' + porMin(p.sal))); return { l: r - p.sal, d }; }
const nomeEf = (p, n) => { const b = novo('b', '', (n ? n + '. ' : '') + nomeP(p) + ' '); b.append(novo('i', 'ef', maisP(p))); return b; };
function poeNaVaga(p, t) { const o = quemEsta(t), novo_ = !p.posto; if (!contrata(p, t)) return; atualizaTopo(); eq.tela = 'areas'; eq.nota = nomeP(p) + ' agora trabalha em: ' + POSTOS[t].nome + '.' + (o ? (novo_ ? ' ' + nomeP(o) + ' saiu da granja.' : ' ' + nomeP(o) + ' foi para: ' + POSTOS[o.posto].nome + '.') : ''); montaEquipe(); $('eq-lista').scrollTop = 0; }
/* ferramenta da área: fica nela, mesmo se a pessoa mudar */
function selaFerr(t, n) { const c = novo('canvas', 'selo'), x = c.getContext('2d'); c.width = c.height = 132; c.style.width = c.style.height = '44px'; x.scale(3, 3); x.translate(20, t === 'coleta' || t === 'fabrica' ? 30 : 20); x.scale(1.25, 1.25); desFerr(x, t, n, 0, 0, 1, .5); return c; }
const TELAS = {
  /* primeira vez, e no botão "?" */
  ajuda() {
    const p = (n, t, d, f) => { const li = novo('div', 'passo-eq'), x = novo('span', 'tx'); x.append(novo('b', '', t), novo('span', 'faz', d)); li.append(novo('i', 'n', n), x); if (f) li.append(f); return li; };
    return ['Como funciona', [p(1, 'O cliente vira robô', 'A cada tanto de compras, ele troca uma parte. Com 100%, pede emprego.', figEvolucao()), p(2, 'Escolha a área, depois a pessoa', 'Cada área tem 1 vaga só.'), p(3, 'Quem chega depois rende mais', 'A porcentagem é quanto a pessoa soma à renda, igual em qualquer área. Todos rendem mais do que custam.'), p(4, 'Troque quando valer a pena', 'Quem entra numa vaga ocupada fica no lugar, e quem estava é demitido.'), p(5, 'Responda em 5 minutos', 'Depois disso, quem pediu emprego vai embora.'), p(6, 'Passe perto de quem trabalha', 'A pessoa rende em dobro por 30 segundos.'), botao('sim', 'Entendi', () => { S.dicas.equipe = 1; irEq(eq.volta || 'areas'); eq.volta = ''; })]];
  },
  /* parte 1: qual área */
  areas() {
    const L = [], T = Object.keys(POSTOS).filter(t => !POSTOS[t].se || S.fase > 1), pedem = S.pess.filter(q => !q.posto).sort((a, b) => b.ef - a.ef), topo = pedem[0]; if (eq.nota) L.push(novo('p', 'dica feito', eq.nota));
    L.push(passoEq(1, 'Escolha a área'));
    for (const t of T) { const P = POSTOS[t], q = quemEsta(t), ab = postos().includes(t), li = botao('area', undefined, () => { eq.posto = t; irEq('area'); }), tx = novo('span', 'tx'), v = novo('span', 'vaga'); tx.append(novo('b', '', P.nome), novo('span', 'val', P.faz)); if (q && topo && conta(topo, t).l > conta(q, t).l) tx.append(novo('span', 'selinho', 'Tem gente melhor')); if (q) { const n = novo('small', '', nomeP(q) + ' '); n.append(novo('i', 'ef', maisP(q))); v.append(retrato(q), n); } else v.append(novo('span', 'vazia', ab ? 'Vaga livre' : P.abre || 'Abre com a fábrica')); li.disabled = !ab; li.append(selo(P.ic, 40, 2), tx, v); L.push(li); }
    if (pedem.length) { const d = novo('div', 'pedem'); for (const p of pedem) { const c = novo('span'); c.append(retrato(p), nomeEf(p), novo('small', p.prazo < 60 ? 'pressa' : '', 'Espera ' + relogio(p.prazo)), botao('nao', 'Dizer não', () => dizNao(p))); d.append(c); } L.push(novo('h3', '', 'Esperando emprego'), d); }
    return ['Equipe', L];
  },
  /* parte 2: quem trabalha nela, do melhor ao pior */
  area() {
    const t = eq.posto, P = POSTOS[t], q = quemEsta(t), L = [], lq = q ? conta(q, t).l : 0;
    if (q) { const li = novo('div', 'item pess dentro'), tx = novo('span', 'tx'); tx.append(nomeEf(q), novo('span', 'val agora', q.anima > 0 ? 'Rendendo em dobro por ' + Math.ceil(q.anima) + ' s' : q.faz || 'A caminho'), conta(q, t).d); if (q.feito >= 1) tx.append(novo('span', 'val', 'Já rendeu $' + dinheiro(q.feito))); li.append(retrato(q), tx, botao('compra sai', 'Demitir', () => { vaiEmbora(q); atualizaTopo(); montaEquipe(); })); L.push(novo('h3', '', 'Trabalhando aqui'), li); }
    const ord = O => O.map(p => [p, conta(p, t)]).sort((a, b) => b[1].l - a[1].l), livres = ord(S.pess.filter(p => !p.posto)), outros = ord(S.pess.filter(p => p.posto && p !== q)), sup = livres.length && livres[0][1].l > lq;
    L.push(passoEq(2, 'Escolha a pessoa')); if (q && livres.length) L.push(novo('p', 'val', sup ? 'Quem entrar fica com a vaga, e ' + nomeP(q) + ' sai da granja.' : nomeP(q) + ' ainda rende mais do que quem está esperando.'));
    livres.forEach(([p, c], i) => { const li = novo('div', 'item pess' + (i || !sup ? '' : ' melhor')), tx = novo('span', 'tx'), bs = novo('span', 'acoes'), b = botao('compra aceita', q ? 'Trocar' : 'Contratar', () => poeNaVaga(p, t)); if (!i && sup) tx.append(novo('span', 'selinho', q ? 'Rende mais que ' + nomeP(q) : 'Melhor escolha')); tx.append(nomeEf(p, i + 1), c.d, novo('span', 'val' + (p.prazo < 60 ? ' erro' : ''), 'Espera mais ' + relogio(p.prazo))); b.disabled = S.din < p.sal; bs.append(b, botao('nao', 'Dizer não', () => dizNao(p))); li.append(retrato(p), tx, bs); L.push(li); });
    if (!livres.length) L.push(novo('p', 'val', 'Ninguém esperando agora. Clientes que viram 100% robô vêm pedir emprego.'));
    if (outros.length) { const d = novo('div', 'ocupados'); d.append(novo('h3', '', 'Já trabalham em outra área')); for (const [p, c] of outros) { const li = novo('div', 'item pess'), tx = novo('span', 'tx'); tx.append(nomeEf(p), novo('span', 'val', 'Está em: ' + POSTOS[p.posto].nome), c.d); li.append(retrato(p), tx, botao('compra sai', q ? 'Trocar de lugar' : 'Mudar para cá', () => poeNaVaga(p, t))); d.append(li); } L.push(d); }
    return [P.nome, L];
  }
};
function dizNao(p) { vaiEmbora(p); eq.nota = nomeP(p) + ' foi embora. Outras pessoas vão aparecer.'; eq.tela = 'areas'; atualizaTopo(); montaEquipe(); }
function passoEq(n, t) { const d = novo('div', 'parte'); d.append(novo('i', 'n', n), novo('b', '', t), novo('small', '', n + ' de 2')); return d; }
function montaEquipe() { const [t, L] = TELAS[eq.tela](), f = folha(); troca($('eq-t'), t); $('eq-volta').hidden = eq.tela === 'areas' || eq.tela === 'ajuda'; $('eq-ajuda').hidden = eq.tela === 'ajuda'; troca($('eq-folha'), eq.tela === 'areas' && f ? 'Salários: ' + porMin(f) : ''); $('eq-lista').replaceChildren(...L); }
/* renova os números sem trocar os botões debaixo do dedo */
function renovaEquipe() { if (!eq.dedo && eq.tela !== 'ajuda') montaEquipe(); }
$('eq-lista').addEventListener('pointerdown', () => { eq.dedo = true; }); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { setTimeout(() => { eq.dedo = false; }, 350); });
$('eq-fecha').addEventListener('click', fechaEquipe); $('bt-equipe').addEventListener('click', () => naLua() ? abre(0, 1) : abreEquipe()); $('eq-volta').addEventListener('click', () => irEq('areas')); $('eq-ajuda').addEventListener('click', () => { eq.volta = eq.tela; irEq('ajuda'); });
/* tocar na pessoa, pedindo emprego ou trabalhando, abre a escolha da área */
function tocaPessoa(x, y) { const m = Math.max(15, 22 * dpr / k), L = S.pess.map(p => [p, iso(ondeEsta(p).x, ondeEsta(p).y)]).filter(([p, q]) => Math.abs(x - q[0]) < m + (p.posto ? 0 : 12) && y < q[1] + 8 && y > q[1] - (p.posto ? 58 : 58 + 18 * LT)); if (!L.length) return false; abreEquipe(); return true; }

/* ---------- dica: o primeiro cliente com parte de robô ---------- */
const dicaR = { espera: null, t: 0 };
function mostraDicas() {
  if (CENA || S.dicas.robo || !dicaR.espera || toque || parado() || !$('painel').hidden || !$('equipe').hidden || !$('mapa').hidden) return; const c = dicaR.espera; if (!dicaR.t) { dicaR.t = S.t; if (c.x !== undefined) foca(c.x, c.y, 1.8); } if (S.t - dicaR.t < 1.4) return; S.dicas.robo = 1; dicaR.espera = null;
  aviso('Um cliente está virando robô!', 'Quem compra sempre troca o corpo por peças, aos poucos. Cada parte faz ele levar 1 ovo a mais. Com 100%, ele pode virar seu funcionário.', 'Entendi', null, figEvolucao(c.p ? c.p.cor : 5));
}
