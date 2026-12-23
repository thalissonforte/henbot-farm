/* Henbot Farm — painel das ferramentas: uma lista só, com a ferramenta de cada área. Não depende de quem trabalha nela. */
'use strict';
/* quanto a área passa a render a mais por minuto com a próxima ferramenta. sem ninguém trabalhando nela, nada */
function ganhoF(t) { const n = nivF(t); if (custoF(t) === undefined || !quemEsta(t)) return 0; const a = taxaBruta(); S.ferr[t] = n + 1; const b = taxaBruta(); if (n) S.ferr[t] = n; else delete S.ferr[t]; return Math.max(0, b - a) * 60; }
const fe = { t: 0, nota: '' }, pecasT = n => n + (n === 1 ? ' peça' : ' peças');
function montaFerramentas() {
  const L = [], passo = (ic, t) => { const d = novo('span'); d.append(selo(ic, 30, 1.6), novo('b', '', t)); return d; }, seta = () => novo('i', 'seta', '→'), tira = novo('div', 'como'); tira.append(passo('peca2', 'Ache peças'), seta(), passo('oficina', 'Faça upgrade'), seta(), passo('nota', 'A área rende mais')); L.push(tira);
  const tem = novo('div', 'minhas'); tem.append(selo('peca2', 26, 1.4), novo('b', '', pecasT(S.pecas)), botao('compra', 'Buscar peças', () => vaiLugar(lugaresM().find(q => q.id === 'ferro')))); L.push(tem); if (fe.nota) L.push(novo('p', 'dica feito', fe.nota)); if (!S.oficina) L.push(novo('p', 'dica', 'Compre a Oficina para fazer upgrades.'));
  const G = postos().map(t => [t, ganhoF(t)]), melhor = G.filter(([t, g_]) => g_ > 0 && podeF(t)).sort((a, b) => b[1] / custoF(b[0]) - a[1] / custoF(a[0]))[0];
  for (const [t, g_] of G) {
    const n = nivF(t), c = custoF(t), max = c === undefined, li = novo('div', 'item ferra'), tx = novo('span', 'tx'), fig = novo('span', 'troca'), pi = novo('span', 'pips'), b = botao('up', max ? 'Máximo' : 'Upgrade', () => { if (montaFerr(t)) { fe.nota = POSTOS[t].nome + ': ' + FERR[t][nivF(t)] + '!'; atualizaTopo(); montaFerramentas(); } });
    fig.append(selaFerr(t, n)); if (!max) fig.append(seta(), selaFerr(t, n + 1)); for (let i = 0; i < 3; i++) pi.append(novo('i', i < n ? 'ok' : '')); const nome = novo('b', '', POSTOS[t].nome); if (melhor && melhor[0] === t) nome.append(novo('i', 'dicaf', 'Melhor opção'));
    tx.append(nome, novo('span', 'mais', max ? FERR[t][n] : g_ >= .1 ? '+' + porMin(g_) : '+30% de rendimento'), pi); if (!max) { const p = novo('small'); p.append(selo('peca2', 14, .78), S.pecas < c ? S.pecas + '/' + c : String(c)); b.append(p); } b.disabled = !podeF(t); li.append(fig, tx, b); L.push(li);
  }
  $('fe-lista').replaceChildren(...L);
}
function abreFerramentas() { fecha(); fe.nota = ''; $('ferram').hidden = false; $('baixo').hidden = true; $('faixa').hidden = true; montaFerramentas(); $('fe-lista').scrollTop = 0; }
const renovaFerramentas = () => { if (!eq.dedo) montaFerramentas(); };
$('fe-lista').addEventListener('pointerdown', () => { eq.dedo = true; }); $('fe-x').addEventListener('click', () => fecha()); for (const i of ['bt-ferr', 'cx-pec']) $(i).addEventListener('click', () => { if ($('ferram').hidden) abreFerramentas(); else fecha(); });
