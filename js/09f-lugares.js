/* Henbot Farm — poleiro (galinhas fora do caminho), ferro-velho (peças) e oficina (ferramentas da equipe). */
'use strict';
/* ---------- poleiro ---------- */
const CESTO = { x: 8, y: 4.9, w: 2.5, h: 2 }, CALHA = { x: 9.15, y: -5.4, fim: 5.2 };
const noCesto = i => { const [a, b, c] = MONTAO[Math.min(MONTAO.length - 1, i < 6 ? i : 6 + ((i - 6) / 5 | 0))]; return { x: 9.25 + a * .5, y: 5.95 + b * .5, z: c }; };
/* bandeja: até 6 ovos aparecem um por um; depois, o monte ganha um a cada 5 */
const MONTAO = [[-.5, .5, 0], [.5, .5, 0], [.5, -.5, 0], [-.5, -.5, 0], [1.4, -.4, 0], [-.4, 1.4, 0], [0, 0, 10], [1.3, .6, 0], [.6, 1.3, 0], [.9, -.1, 10], [-.1, .9, 10], [-1.3, .4, 0], [.4, -1.3, 0], [.8, .8, 10], [.4, .4, 19], [-.6, .5, 10]];
function poeNoCesto() { const u = new Set(S.chips.map(c => c.s)); let i = 0; while (u.has(i)) i++; const c = { ...noCesto(i), s: i, t: .3 }; S.chips.push(c); return c; }
function mudaGalinha(a, ja) { const u = new Set(S.hen.map(h => h.vaga)); let n = 0; while (u.has(n)) n++; if (n > 17) return; a.vaga = n; a.para = 0; a.bot = 0; const v = vaga(n); if (ja) { a.x = v.x; a.y = v.y; a.em = 1; } else a.via = [[5.9, 4.8], [6.4, -4], [v.x, -4.6]]; }
function abrePoleiro() { S.poleiro = true; abreLote('poleiro'); S.hen.forEach(a => mudaGalinha(a)); const v = S.chips; S.chips = []; for (const c of v) { const n = poeNoCesto(); voa(A.chip, pos(c.x, c.y), pos(n.x, n.y, n.z), null, .6, 40); } for (const b of S.bots) b.alvo = null; }
function noPoleiro(a, dt) { // devolve true quando a galinha é do poleiro
  if (a.vaga === undefined) return false; a.t += dt; a.pula = Math.max(0, (a.pula || 0) - dt);
  if (!a.em) { const al = a.via[0], d = Math.hypot(al[0] - a.x, al[1] - a.y); if (d < .15) { a.via.shift(); if (!a.via.length) { const v = vaga(a.vaga); a.em = 1; a.pula = .4; a.x = v.x; a.y = v.y; } return true; } const p = Math.min(1, dt * 4.6 / d); a.x += (al[0] - a.x) * p; a.y += (al[1] - a.y) * p; a.esp = (al[0] - a.x) - (al[1] - a.y) > 0; return true; }
  if (parou('poleiro')) return true;
  if (a.para > 0) { a.para -= dt; if (a.para <= 0 && a.bot) { a.bot = 0; const n = Math.random() < val('duplo') ? 2 : 1; for (let q = 0; q < n; q++) if (S.chips.length + S.naCalha + S.calha.reduce((t, c) => t + c.n, 0) < R.maxChao) { S.naCalha++; } const v = vaga(a.vaga); voa(A.chip, pos(v.x, v.y, v.z), pos(a.x, CALHA.y, 2), null, .32, 12); } return true; }
  if ((a.bota -= dt) <= 0) { a.bota = sorte(...R.bota) / (val('racao') * turbo('quintal')); a.para = .55 / turbo('quintal'); a.bot = 1; } return true;
}
const posCalha = c => [CALHA.x, CALHA.y + c.p];
/* ---------- ferro-velho ---------- */
const PRECO_FERR = [8, 20, 45], CAVA = { raio: 2.25, tempo: .9, volta: 24 };
function abreFerro() { S.ferro = true; S.montes = MONTES.map(() => 1); abreLote('ferro'); }
function abreOficina() { S.oficina = true; abreLote('oficina'); }
function sucata(dt) {
  if (!parou('ferro')) S.montes = S.montes.map(c => Math.min(1, c + dt / CAVA.volta)); let i = -1, d = CAVA.raio; MONTES.forEach(([x, y], n) => { const e = Math.hypot(x - eu.x, y - eu.y); if (S.montes[n] >= 1 && e < d) { d = e; i = n; } });
  if (i < 0) { eu.cava = 0; eu.monte = -1; return; } if (eu.monte !== i) { eu.monte = i; eu.cava = 0; } const a = eu.cava; eu.cava += dt; const [x, y] = MONTES[i]; if ((a * 6 | 0) !== (eu.cava * 6 | 0)) S.txt.push({ x, y, z: 14, v: .5, po: 3, cor: COR_SUCATA[Math.random() * 7 | 0], dx: sorte(-40, 40), dz: sorte(60, 110), gira: 1 });
  if (eu.cava < CAVA.tempo) return; const raro = Math.random() < .12, n = raro ? 6 : 1 + (Math.random() * 3 | 0), v = Math.max(5, Math.round(taxaBruta() * 2)); S.montes[i] = 0; eu.cava = 0; S.pecas += n; S.cavou++; som(raro ? 'voo' : 'peca'); ganha(v);
  S.txt.push({ x, y, z: 44, v: 0, s: (raro ? 'Peça rara! +' : '+') + n + (n > 1 ? ' peças' : ' peça'), cor: raro ? '#ffe27a' : '#8ff6ff', k: raro ? 1.5 : 1.15 }); S.txt.push({ x, y, z: 24, v: 0, s: '+$' + dinheiro(v), cor: '#a8ff9e' }); festa(x, y, raro ? 50 : 14);
}
/* ---------- oficina ---------- */
const BANCADA = { get x() { return LOTES.oficina.x + 4.4; }, get y() { return LOTES.oficina.y + 8; }, w: 3, h: 1.8 };
const FERR = { galinhas: ['Balde', 'Balde grande', 'Semeador', 'Semeador de ouro'], coleta: ['Rede', 'Rede larga', 'Rede magnética', 'Rede de ouro'], balcao: ['Leitor', 'Leitor rápido', 'Leitor a laser', 'Leitor de ouro'], fabrica: ['Chave', 'Martelo', 'Martelo elétrico', 'Martelo de ouro'], caminhao: ['Carrinho', 'Carrinho leve', 'Carrinho a jato', 'Carrinho de ouro'], cidade: ['Espanador', 'Espanador macio', 'Espanador elétrico', 'Espanador de ouro'], heli: ['Prancheta', 'Prancheta digital', 'Prancheta esperta', 'Prancheta de ouro'], data: ['Maleta', 'Maleta rápida', 'Maleta blindada', 'Maleta de ouro'], lab: ['Lupa', 'Lupa dupla', 'Lupa a laser', 'Lupa de ouro'] };
const nivF = t => S.ferr[t] || 0, custoF = t => PRECO_FERR[nivF(t)], podeF = t => S.oficina && !parou('oficina') && custoF(t) !== undefined && S.pecas >= custoF(t);
function montaFerr(t) { if (!podeF(t)) return false; S.pecas -= custoF(t); S.ferr[t] = nivF(t) + 1; som('premio'); ganhaXp(NIVEL.ferramenta); const p = quemEsta(t); if (p) { const q = ondeEsta(p); festa(q.x, q.y, 40); S.txt.push({ x: q.x, y: q.y, z: 66, v: 0, s: FERR[t][nivF(t)] + '!', cor: '#ffe27a', k: 1.3 }); } return true; }
let naBancada = false;
function lugares(dt) {
  if (S.nasce && (S.nasce.t += dt) > 1.1) S.nasce = null;
  /* os ovos juntam no cocho e descem em grupos */
  if (S.naCalha && !parou('poleiro') && !S.calha.some(c => c.p < 3)) { const n = Math.min(9, S.naCalha); S.naCalha -= n; S.calha.push({ p: 0, n }); }
  for (const c of S.calha) { c.p += dt * 6.5; if (posCalha(c)[1] >= CALHA.fim) { c.fim = 1; for (let i = 0; i < c.n; i++) poeNoCesto(); } } S.calha = S.calha.filter(c => !c.fim);
  if (S.ferro) sucata(dt);
  if (S.oficina) { const d = dentro(eu, BANCADA, .1); if (d && !naBancada && !eu.anda) { naBancada = true; abreFerramentas(); } if (!d) naBancada = false; }
}
