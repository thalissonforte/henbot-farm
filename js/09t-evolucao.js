/* Henbot Farm — Rumo às estrelas, a última missão desta parte: completar a lista, juntar o dinheiro, construir o foguete e embarcar.
   O cartão dourado do topo mostra em que ponto o jogador está, e a janela explica o que falta. Tudo é calculado do jogo: nada disto é guardado. */
'use strict';
const EVO = { data: 'Central', lab: 'Laboratório' };
/* melhorias da loja de um lugar: quantos níveis tem e quantos já comprou */
const itensE = id => LOJA.find(a => a.aba === EVO[id]).itens, niveisE = id => itensE(id).reduce((s, i) => s + S.n[i.id], 0), totalE = id => itensE(id).reduce((s, i) => s + i.p.length, 0);
/* a lista. cada missão: [ícone, texto, quanto já fez, total, onde ir]. sem lugar = ainda depende de outra; 'loja:' = compra na loja */
function missoesR() {
  const D = S.data, L = S.lab, tem = v => v ? 1 : 0, abre_ = id => placas.find(q => q.id === id).ve(), treinar = () => alunaE() ? 'esc' : 'fus';
  return [
    ['foguete', 'Chegar ao espaço', Math.min(D.testes, VOOS.length), VOOS.length, 'fog'], ['camera', 'Operações', tem(D.ops), 1, abre_('ops') ? 'ops' : 'fog'], ['planeta', 'Mapa das estrelas', tem(D.mapa), 1, abre_('mapa') ? 'mapa' : abre_('ops') ? 'ops' : 'fog'], ['data', 'Melhorias da Central', niveisE('data'), totalE('data'), 'loja:data'],
    ['lab', 'Laboratório de IA', tem(L), 1, abre_('lab') ? 'lab' : 'fog'], ['escola', 'Escola de IA', tem(L && L.esc), 1, L && (abre_('escola') ? 'escola' : 'fus')], ['sim', 'Simulador lunar', tem(L && L.sim), 1, L && (abre_('simul') ? 'simul' : L.esc ? treinar() : 'fus')], ['traje', 'Tripulação', L ? tripula().filter(Boolean).length : 0, 3, L && (candidataS() ? 'sim' : L.esc ? treinar() : 'fus')],
    ['lab', 'Melhorias do laboratório', L ? niveisE('lab') : 0, totalE('lab'), L && 'loja:lab'], ['album', 'Álbum de galinhas', L ? minhas().length : 0, ALBUM.length, L && 'fus']
  ];
}
/* em que ponto está: missoes, obra (juntar o dinheiro e construir), embarque, evoluir (já foi à Lua num jogo antigo, mas ainda falta algo) ou '' quando acabou */
function rumo() {
  if (!S.data) return { fase: '', M: [], feitas: 0, u: 0 }; const M = missoesR(), feitas = M.filter(m => m[2] >= m[3]).length, L = S.lab, tudo = feitas === M.length, O = obraR();
  return { M, feitas, u: M.reduce((s, m) => s + m[2] / m[3], 0) / M.length, tem: Math.min(O.preco, O.pago + S.din), preco: O.preco, fase: L && L.lua ? (tudo ? '' : 'evoluir') : L && L.nave ? 'embarque' : tudo || O.pago > 0 ? 'obra' : 'missoes' };
}
/* onde ir em cada missão */
const pontoE = { fog: () => meioDe(DAT.fog), sim: () => meioDe(LAB.sim), esc: () => meioDe(LAB.pista), fus: () => meioDe(LAB.fus), nave: () => meioDe(obraR()) };
function vaiE(onde) {
  if (onde.startsWith('loja:')) { fechaL(); ui.aberto = null; abre(abas().findIndex(a => a.aba === EVO[onde.slice(5)])); return; }
  fechaL(); fecha(); const p = placas.find(q => q.id === onde), z = p && p.ve() ? meioDe(p) : pontoE[onde] && pontoE[onde](); if (z) eu.rota = caminho(eu, z);
}
const DIZ_R = { missoes: n => 'A última missão! Complete as ' + n + ' missões e junte $2 bilhões para construir o foguete que leva a granja à Lua.', obra: () => 'Missões completas! Agora junte $2 bilhões e construa o foguete no pátio.', embarque: () => 'O foguete está pronto. A tripulação espera por você ao lado dele.', evoluir: () => 'A granja já chegou à Lua. Isto ainda pode crescer.', '': () => 'Tudo completo. A granja chegou à Lua!' };
function abreEvolucao() {
  const R_ = rumo(), topo = novo('div', 'ev-t'), P = [], barra = (ic, t, v, u, cor) => { const c = novo('div', 'ev-l'), cab = novo('div', 'ev-cab'), b = novo('span', 'ev-b'), i = novo('i'); i.style.width = lim(u, 0, 1) * 100 + '%'; i.style.background = cor; b.append(i); cab.append(selo(ic, 26, 1.4), novo('b', '', t), novo('em', '', v)); c.append(cab, b); P.push(c); return c; };
  topo.append(selo('nave', 76, 3.7), novo('p', '', DIZ_R[R_.fase](R_.M.length))); P.push(topo);
  const bt = (t, f) => { const b = novo('button', 'compra vai', t); b.type = 'button'; b.addEventListener('click', f); return b; }, c = barra('lua', 'Missões', R_.feitas + '/' + R_.M.length, R_.feitas / R_.M.length, '#ffd84a');
  for (const [ic, t, a, n, onde] of R_.M.filter(m => m[2] < m[3])) { const l = novo('div', 'ev-i' + (onde ? '' : ' nao')); l.append(selo(ic, 26, 1.4), novo('span', '', t), novo('small', '', n > 1 ? a + '/' + n : ''), onde ? bt(onde.startsWith('loja:') ? 'Loja' : 'Ir', () => vaiE(onde)) : selo('cadeado', 22, 1.1)); c.append(l); }
  const ok = R_.M.filter(m => m[2] >= m[3]); if (ok.length) { const l = novo('div', 'ev-ok'); l.append(...ok.map(m => { const s = novo('span'); s.title = m[1]; s.append(selo(m[0], 24, 1.25)); return s; })); c.append(l); }
  if (R_.fase === 'missoes' || R_.fase === 'obra') barra('nota', 'Dinheiro', '$' + dinheiro(R_.tem) + ' / $2B', R_.tem / R_.preco, '#3fe08f'); if (R_.fase === 'obra' || R_.fase === 'embarque') P.push(bt('Ir ao foguete', () => vaiE('nave')));
  janelaL('Rumo às estrelas', ...P);
}
/* o cartão do topo: aparece com a Central e fica até a chegada à Lua */
function avisoRumo() {
  const b = $('cx-rumo'), R_ = rumo(); b.hidden = !R_.fase; if (b.hidden) return; const o = R_.fase === 'obra', e = R_.fase === 'embarque'; if (!b.querySelector('.selo')) b.prepend(selo('nave', 30, 1.45));
  troca($('ru-t'), o ? 'Construa o foguete' : e ? 'Hora de embarcar' : 'Rumo às estrelas'); troca($('ru-n'), o ? '$' + dinheiro(R_.tem) + ' / $2B' : e ? 'Rumo à Lua' : R_.feitas + '/' + R_.M.length); $('ru-b').style.width = (o ? R_.tem / R_.preco : e ? 1 : R_.u) * 100 + '%'; b.classList.toggle('pressa', e || o && R_.tem >= R_.preco);
}
$('cx-rumo').addEventListener('click', abreEvolucao);
