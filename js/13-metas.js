/* Henbot Farm — três missões ao mesmo tempo, uma de cada tipo: vender, construir e equipe. */
'use strict';
const somaF = () => Object.values(S.ferr).reduce((a, n) => a + n, 0), robos = () => S.gente.filter(p => p.est > 3).length;
/* [texto, alvo, quanto já fez, prêmio, ícone, nova]. nova = entrou depois da primeira versão com jogo salvo */
const F2_ = () => S.fase > 1;
const METAS = [
  ['Venda 15 ovos', 15, () => S.vend, 30, 'chip'], ['Compre 2 melhorias na loja', 2, () => S.compras, 40, 'loja'], ['Compre o robô coletor', 1, robosC, 60, 'coletor'], ['Venda 80 ovos', 80, () => S.vend, 90, 'chip'],
  ['Faça um cliente começar a virar robô', 1, () => S.gente.reduce((a, p) => a + p.est, 0), 120, 'rob'], ['Construa outro galinheiro', 1, () => S.nivel, 160, 'casa'], ['Tenha 10 galinhas', 10, totalGal, 200, 'gal'], ['Venda 400 ovos', 400, () => S.vend, 300, 'chip'],
  ['Compre 15 melhorias', 15, () => S.compras, 350, 'loja'], ['Tenha 1 cliente 100% robô', 1, robos, 450, 'rob'], ['Tenha 2 coletores', 2, robosC, 500, 'coletor'], ['Contrate um funcionário', 1, () => S.contratos, 500, 'equipe', 1], ['Venda 1.200 ovos', 1200, () => S.vend, 700, 'chip'],
  ['Compre o poleiro', 1, () => S.poleiro ? 1 : 0, 600, 'poleiro', 1], ['Compre a usina solar', 1, () => S.usina ? 1 : 0, 700, 'raio', 1], ['Use 3 baterias', 3, () => S.usadas, 800, 'bateria', 1], ['Chegue perto de um funcionário', 1, () => S.ajudas, 700, 'equipe', 1], ['Compre 25 melhorias', 25, () => S.compras, 700, 'loja'], ['Tenha 2 clientes 100% robô', 2, robos, 800, 'rob'], ['Abra a fábrica', 1, () => S.fase - 1, 1000, 'fabrica'],
  ['Encha o caminhão uma vez', 1, () => S.viagens, 800, 'bau'], ['Construa a torre', 1, () => S.torre === null ? 0 : 1, 2000, 'torre'], ['Tenha 3 funcionários', 3, () => S.pess.filter(p => p.posto).length, 3000, 'equipe', 1], ['Tenha 24 galinhas', 24, totalGal, 3500, 'gal'], ['Abra o ferro-velho', 1, () => S.ferro ? 1 : 0, 4000, 'peca2', 1], ['Reviste 5 montes', 5, () => S.cavou, 4500, 'peca2', 1], ['Tenha 2 caminhões', 2, () => S.frota.length, 3500, 'frota', 1], ['Faça 10 viagens', 10, () => S.viagens, 5000, 'bau'], ['Abra a oficina', 1, () => S.oficina ? 1 : 0, 6000, 'oficina', 1], ['Monte 1 ferramenta', 1, somaF, 6500, 'oficina', 1], ['Compre o drone', 1, () => S.drones.length, 8000, 'drone'],
  ['Tenha 5 clientes robôs', 5, robos, 10000, 'rob'], ['Venda 400 pintinhos', 400, () => S.pintos, 15000, 'pint'], ['Compre 45 melhorias', 45, () => S.compras, 15000, 'loja'], ['Venda 900 pintinhos', 900, () => S.pintos, 18000, 'pint'], ['Monte 5 ferramentas', 5, somaF, 18000, 'oficina', 1], ['Use 25 baterias', 25, () => S.usadas, 19000, 'bateria', 1], ['Tenha 2 incubadoras', 2, () => S.incub.length, 20000, 'incub'], ['Anime a equipe 15 vezes', 15, () => S.ajudas, 22000, 'equipe', 1], ['Tenha 2 drones', 2, () => S.drones.length, 24000, 'drone', 1], ['Tenha 40 galinhas', 40, totalGal, 30000, 'gal'],
  ['Venda 1.500 pintinhos', 1500, () => S.pintos, 38000, 'pint'], ['Compre 52 melhorias', 52, () => S.compras, 40000, 'loja'], ['Tenha 7 clientes robôs', 7, robos, 42000, 'rob'], ['Faça 60 viagens', 60, () => S.viagens, 45000, 'bau'], ['Venda 2.500 pintinhos', 2500, () => S.pintos, 60000, 'pint'], ['Faça 120 viagens', 120, () => S.viagens, 65000, 'bau'], ['Compre 62 melhorias', 62, () => S.compras, 70000, 'loja'], ['Venda 4.000 pintinhos', 4000, () => S.pintos, 90000, 'pint'],
  ['Abra a loja da cidade', 1, () => S.cidade ? 1 : 0, 400000, 'loja', 1], ['Lote 1 ônibus', 1, () => S.cidade ? S.cidade.n : 0, 300000, 'onibus', 1], ['Lote 4 ônibus', 4, () => S.cidade ? S.cidade.n : 0, 700000, 'onibus', 1], ['Abra o heliporto', 1, () => S.heli ? 1 : 0, 800000, 'drone', 1], ['Entregue 1 encomenda', 1, () => S.heli ? S.heli.n : 0, 600000, 'encomenda', 1], ['Entregue 5 encomendas', 5, () => S.heli ? S.heli.n : 0, 1500000, 'encomenda', 1], ['Lote 12 ônibus', 12, () => S.cidade ? S.cidade.n : 0, 2000000, 'onibus', 1], ['Entregue 15 encomendas', 15, () => S.heli ? S.heli.n : 0, 4000000, 'encomenda', 1]
];
/* cada missão mora numa trilha, pelo ícone: 0 vender, 1 construir, 2 equipe e clientes */
const TRILHA = { chip: 0, pint: 0, bau: 0, onibus: 0, encomenda: 2, rob: 2, equipe: 2, bateria: 2, peca2: 2, oficina: 2 }, tipoDe = m => TRILHA[m[4]] === undefined ? 1 : TRILHA[m[4]];
/* só aparece quando já dá para fazer */
const NOME_SE = { 'Contrate um funcionário': () => S.pess.length, 'Abra o ferro-velho': () => S.torre !== null, 'Compre o drone': () => S.torre !== null, 'Tenha 2 drones': () => S.incub.length > 1, 'Tenha 2 incubadoras': () => S.drones.length, 'Tenha 24 galinhas': () => S.vagas >= 24, 'Tenha 40 galinhas': () => S.vagas >= 40, 'Compre o poleiro': () => robosC() > 1, 'Compre a usina solar': () => robosC() > 1, 'Abra a oficina': () => S.ferro, 'Abra a loja da cidade': () => robosC() > 2, 'Abra o heliporto': () => S.cidade, 'Compre o robô coletor': () => S.vend >= 12, 'Tenha 3 funcionários': () => S.pess.length > 1 };
const IC_SE = { onibus: () => S.cidade, encomenda: () => S.heli, pint: F2_, bau: F2_, frota: F2_, torre: F2_, bateria: () => S.usina, peca2: () => S.ferro, oficina: () => S.oficina, equipe: () => S.pess.some(p => p.posto) }, podeVir = m => { const f = NOME_SE[m[0]] || IC_SE[m[4]]; return !f || f(); };
/* pedidos: quando a trilha não tem missão da lista, entra um pedido do tamanho da granja. nunca acabam */
const redondo = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1)); return Math.max(1, Math.ceil(n / p) * p); };
const PEDIDOS = [
  { id: 'ovos', tr: 0, ic: 'chip', n: () => redondo(Math.max(20, etapas().ovos * 110)), ja: () => S.vend, t: n => 'Venda ' + dinheiro(n) + ' ovos' }, { id: 'pintos', tr: 0, ic: 'pint', se: F2_, n: () => redondo(Math.max(10, etapas().pintos * 120)), ja: () => S.pintos, t: n => 'Venda ' + dinheiro(n) + ' pintinhos' }, { id: 'viagens', tr: 0, ic: 'bau', se: F2_, n: () => redondo(Math.max(2, etapas().pintos * 120 / val('bau'))), ja: () => S.viagens, t: n => 'Faça ' + n + (n > 1 ? ' viagens' : ' viagem') }, { id: 'onibus', tr: 0, ic: 'onibus', se: () => S.cidade, n: () => 2, ja: () => S.cidade.n, t: n => 'Lote ' + n + ' ônibus' }, { id: 'encomendas', tr: 2, ic: 'encomenda', se: () => S.heli, n: () => 2, ja: () => S.heli.n, t: n => 'Entregue ' + n + ' encomendas' },
  { id: 'melhorias', tr: 1, ic: 'loja', se: () => itensG(2).length > 2, n: () => 3, ja: () => S.compras, t: n => 'Compre ' + n + ' melhorias' }, { id: 'galinhas', tr: 1, ic: 'gal', se: () => vagasG() > 2 && R.galinha(totalGal() + 2) < taxaBase() * 70, n: () => 3, ja: totalGal, t: n => 'Compre ' + n + ' galinhas' }, { id: 'grana', tr: 1, ic: 'nota', n: () => redondo(Math.max(60, taxaBase() * 150)), ja: () => S.total, t: n => 'Ganhe $' + dinheiro(n) },
  { id: 'voos', tr: 2, ic: 'tesouro', n: () => 1, ja: () => S.voos, t: () => 'Pegue um prêmio no céu' }, { id: 'baterias', tr: 2, ic: 'bateria', se: () => S.usina, n: () => 4, ja: () => S.usadas, t: n => 'Use ' + n + ' baterias' }, { id: 'montes', tr: 2, ic: 'peca2', se: () => S.ferro, n: () => 4, ja: () => S.cavou, t: n => 'Reviste ' + n + ' montes' }, { id: 'anima', tr: 2, ic: 'equipe', se: () => S.pess.some(p => p.posto), n: () => 2, ja: () => S.ajudas, t: n => 'Anime a equipe ' + n + ' vezes' }
];
/* as primeiras missões vêm sozinhas; depois, uma por trilha */
const trilhas = () => S.nmis === 0 ? [0] : S.nmis === 1 ? [1] : [0, 1, 2];
/* missão já cumprida não entra. quem ainda não pode aparecer espera a vez */
function escolheMissao(l) {
  for (const m of METAS) if (tipoDe(m) === l && !S.feitas[m[0]]) { if (m[2]() >= m[1]) S.feitas[m[0]] = 1; else if (podeVir(m)) return { id: m[0] }; }
  const P = PEDIDOS.filter(p => p.tr === l && (!p.se || p.se())), Q = P.filter(p => p.id !== S.ultP[l]), p = (Q.length ? Q : P)[Math.random() * (Q.length || P.length) | 0]; if (!p) return null; S.ultP[l] = p.id; return { p: p.id, de: p.ja(), n: p.n(), pr: Math.max(40, redondo(taxaBase() * 50)) };
}
/* a cada 5 missões recebidas o prêmio é um baú, com o dobro */
const ehBau = () => S.nmis % 5 === 4;
function verMissao(l) {
  let q = S.mis[l]; if (!q) { q = S.mis[l] = escolheMissao(l); if (!q) return null; } const b = ehBau() ? 2 : 1;
  if (q.p) { const p = PEDIDOS.find(x => x.id === q.p); if (p) { const v = lim(p.ja() - q.de, 0, q.n); return { ch: q.p + q.de, t: p.t(q.n), ic: p.ic, v, alvo: q.n, pr: q.pr * b, ok: v >= q.n }; } }
  const m = METAS.find(x => x[0] === q.id); if (!m) { S.mis[l] = null; return null; } const v = Math.min(m[1], m[2]()); return { ch: m[0], t: m[0], ic: m[4], v, alvo: m[1], pr: m[3] * b, ok: v >= m[1] };
}
const PASSOS = ['Pegue os ovos do chão', 'Entregue no balcão', 'Pegue o dinheiro no quadrado verde', 'Compre uma galinha no botão vermelho'];
/* ---------- cartão da missão ---------- */
const MT = { i: -2, ok: false, preso: 0, l: 0 };
function montaMeta(passo, ic, rot_, titulo, valor) {
  const c = $('mt-ic').querySelector('.selo'); if (c) c.remove(); $('mt-ic').prepend(selo(ic, 40, 2.05)); troca($('mt-r'), rot_); troca($('mt-t'), titulo); troca($('mt-v'), valor); const bau = ehBau();
  const q = $('mt-pr').querySelector('.selo'); if (q) q.remove(); if (valor) $('mt-pr').prepend(selo(bau ? 'tesouro' : 'nota', bau ? 26 : 22, bau ? 1.5 : 1.15));
  $('mt-5').hidden = passo; if (!passo) $('mt-5').replaceChildren(...[0, 1, 2, 3, 4].map(k => novo('i', (k < S.nmis % 5 ? 'ok' : k === S.nmis % 5 ? 'ja' : '') + (k === 4 ? ' bau' : ''))));
}
function anima(e, q, op) { if (!calmo.matches && e.animate) return e.animate(q, op); return null; }
const TIPO = ['Vender', 'Construir', 'Equipe'];
/* o cartão grande mostra uma missão; as outras duas ficam ao lado, só com ícone e barra. tocar numa troca de lugar, ou recebe se já terminou */
const mini = [$('mini0'), $('mini1')].map(b => { b.addEventListener('click', () => { const l = +b.dataset.l, q = verMissao(l); if (!q) return; if (q.ok) recebeMeta(l, b); else { MT.l = l; atualizaMeta(); } }); return b; });
function atualizaMeta() {
  const b = $('meta'), passo = S.passo < 4, T = passo ? [] : trilhas(); if (!passo && !T.includes(MT.l)) MT.l = T[0];
  { const R_ = T.filter(l => l !== MT.l); $('minis').hidden = !R_.length; R_.forEach((l, i) => { const q = verMissao(l), e = mini[i]; e.style.visibility = q ? '' : 'hidden'; if (!q) return; const c = l + q.ch; if (e.dataset.c !== c) { e.dataset.c = c; e.dataset.l = l; const s = e.querySelector('.selo'); if (s) s.remove(); e.prepend(selo(q.ic, 24, 1.25)); } e.classList.toggle('ok', q.ok); e.querySelector('i').style.width = q.v / q.alvo * 100 + '%'; e.setAttribute('aria-label', q.t + (q.ok ? '. Concluída. Receber $' + dinheiro(q.pr) : '. Ver esta missão')); }); }
  if (MT.preso) return; const m = passo ? null : verMissao(MT.l), chave = passo ? 'p' + S.passo : m && MT.l + m.ch + ehBau(); b.hidden = !passo && !m; if (b.hidden) return;
  if (MT.i !== chave) { MT.i = chave; MT.ok = false; if (passo) montaMeta(true, ['chip', 'balcao', 'nota', 'gal'][S.passo], 'Passo ' + (S.passo + 1) + ' de 4', PASSOS[S.passo], ''); else montaMeta(false, m.ic, TIPO[MT.l], m.t, '$' + dinheiro(m.pr)); b.className = passo ? 'passo' : ''; anima(b, [{ transform: 'translateY(30px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' }); }
  if (passo) { b.disabled = true; $('mt-b').style.width = S.passo * 25 + 6 + '%'; troca($('mt-n'), ''); return; }
  $('mt-b').style.width = m.v / m.alvo * 100 + '%'; troca($('mt-n'), m.ok ? '' : dinheiro(m.v) + ' / ' + dinheiro(m.alvo)); b.disabled = !m.ok; b.setAttribute('aria-label', m.t + (m.ok ? '. Concluída. Receber $' : '. Prêmio de $') + dinheiro(m.pr));
  if (m.ok && !MT.ok) { MT.ok = true; som('pronta'); b.className = 'ok'; troca($('mt-r'), 'Missão concluída!'); $('mt-5').hidden = true; anima(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.09) rotate(-1deg)' }, { transform: 'scale(.98) rotate(.6deg)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' }); }
}
/* moedas voam do cartão até o dinheiro lá em cima */
function chuvaDeMoedas(n, de) {
  if (calmo.matches) return; const a = de.getBoundingClientRect(), z = $('cx-din').getBoundingClientRect(); if (!(a.width > 0)) return;
  for (let i = 0; i < n; i++) { const e = novo('i', 'moeda', '$'), x = a.left + a.width / 2, y = a.top + a.height / 2, dx = sorte(-90, 90), dy = sorte(-120, -30); e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e);
    const an = anima(e, [{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.25) rotate(180deg)`, offset: .4, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${z.left + 20 - x}px),calc(-50% + ${z.top + 14 - y}px)) scale(.6) rotate(400deg)` }], { duration: 760 + i * 45, easing: 'cubic-bezier(.1,.8,.3,1)' });
    if (an) an.onfinish = () => { e.remove(); anima($('cx-din'), [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 160 }); }; else e.remove(); }
}
function recebeMeta(l = MT.l, de) {
  const q = S.passo >= 4 && trilhas().includes(l) && verMissao(l); if (!q || !q.ok) return false; const bau = ehBau(); if (S.mis[l].id) S.feitas[S.mis[l].id] = 1; S.mis[l] = null; S.nmis++; som(bau ? 'bau' : 'missao'); S.din += q.pr; S.total += q.pr; ganhaXp(NIVEL.missao);
  festa(eu.x, eu.y, bau ? 90 : 45); S.txt.push({ x: eu.x, y: eu.y, z: 74, v: 0, s: '+$' + dinheiro(q.pr), cor: '#ffe27a', k: bau ? 2 : 1.6 }); chuvaDeMoedas(bau ? 22 : 12, de || $('mt-pr'));
  if (de) { atualizaMeta(); return q.t; }
  /* o cartão se despede antes de a próxima missão entrar */
  const an = anima($('meta'), [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.06)', opacity: 1, offset: .3 }, { transform: 'translateY(-26px) scale(.9)', opacity: 0 }], { duration: 420, easing: 'ease-in' }); if (an) { MT.preso = 1; an.onfinish = () => { MT.preso = 0; atualizaMeta(); }; } else atualizaMeta(); return q.t;
}
$('meta').addEventListener('click', () => recebeMeta());
/* aviso curto no alto da tela: o que acabou de ser comprado e o que ele faz */
let tFaixa = 0;
function faixa(titulo, texto, ic) { const f = $('faixa'), c = f.querySelector('.selo'); if (c) c.remove(); f.prepend(selo(ic, 38, 2)); troca($('fx-t'), titulo); troca($('fx-p'), texto); f.hidden = false; anima(f, [{ transform: 'translate(-50%,-70px)' }, { transform: 'translate(-50%,0)' }], { duration: 360, easing: 'cubic-bezier(.2,1.3,.4,1)' }); clearTimeout(tFaixa); tFaixa = setTimeout(() => { f.hidden = true; }, 4800); }
