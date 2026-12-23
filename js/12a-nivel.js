/* Henbot Farm — nível da granja: enche com vendas, melhorias e missões. Cada nível dá um prêmio à escolha entre três. */
'use strict';
/* a venda conta em segundos de renda, e não em dinheiro: assim o nível sobe no mesmo ritmo no quintal e na fábrica */
const NIVEL = { base: 60, soma: 18, teto: 330, venda: .5, maxVenda: 12, melhoria: 4, galinha: 1, lugar: 20, missao: 10, ferramenta: 6, grande: 5 };
const precisa = n => Math.min(NIVEL.teto, NIVEL.base + NIVEL.soma * (n - 1)), ehGrande = n => n % NIVEL.grande === 0;
const xpVenda = v => ganhaXp(Math.min(NIVEL.maxVenda, v / Math.max(.6, taxaBase()) * NIVEL.venda));
function ganhaXp(q) {
  if (S.passo < 4) return; S.xp += q;
  while (S.xp >= precisa(S.niv)) { S.xp -= precisa(S.niv); S.niv++; som('nivel'); S.premios.push(S.niv); festa(eu.x, eu.y, ehGrande(S.niv) ? 90 : 50); if (noLaco) subiuNivel(); }
}
/* ---------- prêmios ---------- */
const porc = v => '+' + Math.round(v * 100) + '%', SEG = 100;
/* sempre: soma para o resto do jogo. q = quanto soma, max = limite */
const SEMPRE = {
  venda: { t: 'Tudo vende por mais', ic: 'nota', q: .05 }, racao: { t: 'Ovos saem mais rápido', ic: 'racao', q: .05 }, placa: { t: 'Vêm mais clientes', ic: 'placa', q: .06 }, tenis: { t: 'Você anda mais rápido', ic: 'tenis', q: .04, max: .24 },
  bolsa: { t: 'Cabe mais na mochila', ic: 'bolsa', q: .1 }, pilha: { t: 'Coletor mais rápido', ic: 'pilha', q: .06, max: .6, se: () => robosC() > 0 }, choco: { t: 'Pintinho nasce antes', ic: 'choco', q: .08, se: () => S.fase > 1 }
};
/* agora: vale uma vez, na hora */
const vagasG = () => S.vagas - totalGal(), AGORA = {
  grana: { t: 'Dinheiro agora', ic: 'tesouro', v: m => '$' + dinheiro(granaP(m)), faz(m) { const v = granaP(m); S.din += v; S.total += v; } },
  galinha: { t: 'Galinhas grátis', ic: 'gal', se: m => vagasG() >= 2 * m, v: m => '+' + 2 * m, faz(m) { for (let i = 0; i < 2 * m && vagasG() > 0; i++) poeGalinha(); } },
  dobro: { t: 'Tudo em dobro', ic: 'raio', v: m => 60 * m + ' s', faz(m) { for (const t of tomadas()) S.turbo[t] += 60 * m; } },
  pecas: { t: 'Peças', ic: 'peca2', se: () => S.oficina && postos().some(t => custoF(t) !== undefined), v: m => '+' + 10 * m, faz(m) { S.pecas += 10 * m; } }
};
const granaP = m => Math.max(40, Math.round(taxaBase() * SEG * m)), multP = () => ehGrande(S.premios[0] || 1) ? 2 : 1;
/* melhoria grátis: um item da loja que ainda custa alguns minutos de renda */
const itensG = m => abas().flatMap(a => a.itens).filter(i => precoDe(i) !== undefined && !(i.falta && i.falta()) && precoDe(i) <= Math.max(120, taxaBase() * 150 * m));
const valeP = (o, m) => o.g ? itensG(m).some(i => i.id === o.g) : o.s ? (q => (!q.se || q.se()) && (!q.max || (S.bonus[o.s] || 0) < q.max))(SEMPRE[o.s]) : (q => !q.se || q.se(m))(AGORA[o.a]);
function sorteiaPremio(m, fora) {
  const tira = L => L[Math.random() * L.length | 0], sempre = Object.keys(SEMPRE).map(s => ({ s })), g = itensG(m).sort((a, b) => precoDe(b) - precoDe(a)).slice(0, 5), agora = Object.keys(AGORA).map(a => ({ a })).concat(g.length ? [{ g: tira(g).id }] : []);
  return L => tira([sempre, agora, sempre.concat(agora)][L].filter(o => valeP(o, m) && !fora.some(f => f.s === o.s && f.a === o.a && f.g === o.g)));
}
/* a oferta fica guardada: fechar e abrir de novo não sorteia outra */
function oferta() {
  const m = multP(), v = S.oferta; for (let L = 0; L < 3; L++) if (!v[L] || !valeP(v[L], m)) { v[L] = null; v[L] = sorteiaPremio(m, v.filter(Boolean))(L); } return v;
}
function verPremio(o, m) {
  if (o.g) { const i = ITEM[o.g]; return { ic: i.id, t: nomeDe(i), v: 'Grátis', p: comBonus(i.id, S.n[i.id]) + ' → ' + comBonus(i.id, S.n[i.id] + 1) }; }
  if (o.s) { const q = SEMPRE[o.s], a = S.bonus[o.s] || 0; return { ic: q.ic, t: q.t, v: porc(q.q * m), p: a ? 'já tem ' + porc(a) : 'para sempre' }; }
  const q = AGORA[o.a]; return { ic: q.ic, t: q.t, v: q.v(m), p: 'na hora' };
}
function escolhePremio(L) {
  const o = S.oferta[L], m = multP(); if (!S.premios.length || !o || !valeP(o, m)) return false; const q = verPremio(o, m);
  if (o.g) { const i = ITEM[o.g]; S.n[i.id]++; S.compras++; aplicaItem(i); } else if (o.s) { S.bonus[o.s] = (S.bonus[o.s] || 0) + SEMPRE[o.s].q * m; } else AGORA[o.a].faz(m);
  som('premio'); S.premios.shift(); S.oferta = [null, null, null]; festa(eu.x, eu.y, 60); S.txt.push({ x: eu.x, y: eu.y, z: 74, v: 0, s: q.v === 'Grátis' ? q.t + '!' : q.v, cor: '#ffe27a', k: 1.7 }); return true;
}
/* ---------- tela ---------- */
function abrePremio() {
  if (!S.premios.length) return; fecha(); const m = multP(), n = S.premios[0]; $('premio').hidden = false; troca($('pr-t'), 'Nível ' + n); troca($('pr-s'), m > 1 ? 'Prêmio em dobro! Escolha um' : 'Escolha um prêmio'); $('pr-j').classList.toggle('grande', m > 1);
  $('pr-l').replaceChildren(...oferta().map((o, L) => { const q = verPremio(o, m), b = novo('button', 'premio'); b.type = 'button'; b.append(selo(q.ic, 54, 2.9), novo('b', '', q.v), novo('span', '', q.t), novo('small', '', q.p));
    b.addEventListener('click', () => { if (!escolhePremio(L)) return; b.classList.add('foi'); for (const x of $('pr-l').children) x.disabled = true; atualizaTopo(); salva(); setTimeout(() => { $('premio').hidden = true; if (S.premios.length) abrePremio(); }, calmo.matches ? 0 : 420); });
    anima(b, [{ transform: 'translateY(40px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: L * 70, fill: 'backwards', easing: 'cubic-bezier(.2,1.5,.4,1)' }); return b; }));
}
/* subiu de nível: o aviso aparece grande e voa para o botão dourado, para mostrar onde está o prêmio */
function subiuNivel() {
  const c = $('subiu'); if (c.hidden === false && c.getAnimations().length) { troca($('sb-t'), 'Nível ' + S.niv + '!'); return; } troca($('sb-t'), 'Nível ' + S.niv + '!'); troca($('sb-s'), ehGrande(S.niv) ? 'Prêmio em dobro' : 'Você ganhou um prêmio'); c.hidden = false; atualizaNivel(); const a = c.getBoundingClientRect(), b = $('nivel').getBoundingClientRect(), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, fim = () => { c.hidden = true; };
  if (calmo.matches || !b.width) { setTimeout(fim, 1900); return; }
  c.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .12 }, { transform: 'scale(1)', opacity: 1, offset: .2 }, { transform: 'scale(1)', opacity: 1, offset: .76, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translate(${dx}px,${dy}px) scale(.25)`, opacity: .5 }], { duration: 2300, easing: 'ease-out' }).onfinish = () => { fim(); anima($('nivel'), [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 380 }); };
}
function atualizaNivel() {
  const b = $('nivel'), tem = S.premios.length > 0; b.hidden = !temLoja(); b.classList.toggle('tem', tem); b.disabled = !tem; troca($('nv-t'), 'Nível ' + S.niv); $('nv-p').hidden = !tem; $('nv-q').hidden = S.premios.length < 2; troca($('nv-q'), String(S.premios.length)); const c = S.xp / precisa(S.niv), i = $('nv-b'); i.style.width = (tem ? 100 : c * 100) + '%';
  if (!tem && c > ui.xp + .03) { i.classList.remove('sobe'); void i.offsetWidth; i.classList.add('sobe'); } ui.xp = c;
  b.setAttribute('aria-label', tem ? 'Nível ' + S.niv + '. Escolher prêmio' : 'Nível ' + S.niv + ', ' + Math.floor(S.xp / precisa(S.niv) * 100) + '% até o próximo');
}
$('nivel').addEventListener('click', abrePremio); $('pr-x').addEventListener('click', () => { $('premio').hidden = true; });
