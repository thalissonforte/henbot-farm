/* Henbot Farm — Heliporto: o jogador escolhe uma encomenda e entrega tudo antes do prazo. O drone cresce a cada 5 entregas. */
'use strict';
/* um lugar só, à direita da pista, longe do portal para nada ficar escondido: ali escolhe e ali entrega */
const LAR_H = { x: -2.7, y: -7, w: 2.2, h: 2.2 }, HELI = { balcao: LAR_H, carga: LAR_H, pista: [-6.3, -6], voo: 5, cresce: 5, max: 4 };
/* três tamanhos: quanto pede (em viagens do jogador), prazo e quanto paga (em segundos de renda) */
const ENCOMENDAS = [{ n: 'Pequena', ovo: 1, pint: 0, t: 70, seg: 45 }, { n: 'Média', ovo: 1, pint: 1, t: 110, seg: 95 }, { n: 'Grande', ovo: 2, pint: 2, t: 170, seg: 180 }];
const porteH = () => Math.min(HELI.max, S.heli.n / HELI.cresce | 0), pagaH = e => Math.round(Math.max(3000, taxaBase() * e.seg * (1 + .1 * porteH())));
function abreHeli() { S.heli = { enc: null, t: 0, n: 0, voo: 0 }; abreLote('heli'); }
const opcoesH = () => ENCOMENDAS.map((e, i) => ({ i, nome: e.n, ovo: Math.round(cap() * .9 * e.ovo), pint: Math.round(capP() * .9 * e.pint), t: e.t, pr: pagaH(e) }));
function aceitaH(o) { if (!S.heli || S.heli.enc || S.heli.voo > 0) return false; S.heli.enc = { ovo: o.ovo, pint: o.pint, t: o.t, pr: o.pr, i: o.i }; som('compra'); return true; }
const faltaH = p => S.heli.enc ? S.heli.enc[p] : 0;
let tHeli = 0, noBalcaoH = false;
function heliporto(dt) {
  const H_ = S.heli; tHeli -= dt; H_.t = Math.max(0, H_.t - dt); if (H_.voo > 0) H_.voo = Math.max(0, H_.voo - dt);
  const d = dentro(eu, HELI.balcao, .1); if (d && !noBalcaoH && !eu.anda && !H_.enc && H_.voo <= 0) { noBalcaoH = true; if (noLaco) abreEncomendas(); } if (!d) noBalcaoH = false;
  if (!S.fim && H_.n >= 5 && S.cidade.n >= 5 && H_.voo <= 0) { S.fim = true; aviso('Você está em dia!', 'O data center é o próximo lugar e ainda está em construção. Continue com os ônibus e as encomendas.'); return; }
  const E = H_.enc; if (!E) return;
  for (const p of ['ovo', 'pint']) if (tHeli <= 0 && !eu.anda && E[p] > 0 && dentro(eu, HELI.carga, .1) && (p === 'ovo' ? S.leva - S.indo > 0 : S.pint > 0)) { if (p === 'ovo') S.leva--; else S.pint--; poeNaCarga(p, eu.x, eu.y); tHeli = .05 / val('luva'); som('entrega'); }
  if (E.ovo <= 0 && E.pint <= 0) { H_.enc = null; H_.voo = HELI.voo; const antes = porteH(); H_.n++; ganha(E.pr); festa(HELI.pista[0], HELI.pista[1], 90); S.txt.push({ x: HELI.pista[0] - 2, y: HELI.pista[1], z: 80, v: -.2, s: '+$' + dinheiro(E.pr), cor: '#ffe27a', k: 2 }); som('grande'); ganhaXp(NIVEL.missao + 6 * E.i); if (porteH() > antes) S.depois.push({ t: 2, f: () => faixa('O drone cresceu!', 'As encomendas agora pagam ' + porteH() * 10 + '% a mais.', 'drone') }); return; }
  if ((E.t -= dt) <= 0) { H_.enc = null; S.txt.push({ x: eu.x, y: eu.y, z: 74, v: 0, s: 'Encomenda cancelada', cor: '#ffd0c8' }); }
}
function poeNaCarga(p, x, y) { S.heli.enc[p]--; voa(p === 'ovo' ? A.chip : A.pinto, pos(x, y, 34), pos(HELI.pista[0] + sorte(-.6, .6), HELI.pista[1] + sorte(-.6, .6), 20), null, .34, 30); }
/* escolha da encomenda: três cartões, como o prêmio de nível */
function abreEncomendas() {
  fecha(); $('encom').hidden = false; $('en-l').replaceChildren(...opcoesH().map(o => { const b = novo('button', 'premio encomenda'), it = novo('span', 'pede'); b.type = 'button'; for (const [p, ic] of [['ovo', 'chip'], ['pint', 'pint']]) if (o[p]) { const l = novo('i'); l.append(selo(ic, 24, 1.35), novo('em', '', String(o[p]))); it.append(l); } b.append(novo('span', '', o.nome), it, novo('b', '', '$' + dinheiro(o.pr)), novo('small', '', relogio(o.t))); b.setAttribute('aria-label', o.nome + ': ' + o.ovo + ' ovos, ' + o.pint + ' pintinhos, ' + relogio(o.t) + ', paga $' + dinheiro(o.pr)); b.addEventListener('click', () => { aceitaH(o); $('encom').hidden = true; atualizaTopo(); }); return b; }));
}
$('en-x').addEventListener('click', () => { $('encom').hidden = true; });
/* ---------- desenho ---------- */
function desHeli(bota) {
  const H_ = S.heli, [x, y] = HELI.pista, q = iso(x, y), u = H_.voo > 0 ? 1 - H_.voo / HELI.voo : 0, sobe_ = u < .5 ? suave(u * 2) : suave((1 - u) * 2), e = 2.1 + porteH() * .3, X = cx(q[0]) + sobe_ * 150, Y = cy(q[1]) - 14 - sobe_ * 190 + (H_.enc || u ? Math.sin(S.t * 5) * 1.6 : 0);
  bota(x + y + 1, () => { elipse(cx(q[0]) + sobe_ * 40, cy(q[1]), 26 * (1 - sobe_ * .6) * e / 2, '#261832', .26 * (1 - sobe_ * .7)); g.save(); g.translate(X, Y); g.scale(e, e); g.imageSmoothingEnabled = true; const s = A.drone[porteH() % 2]; g.drawImage(s.c, -s.ox, -s.oy, s.w, s.h); if (H_.enc || u && u < .5) { placaR(g, -8, 2, 16, 11, 1.4, '#c98d50'); g.fillStyle = '#ffe06a'; g.fillRect(-1.4, 2, 2.8, 11); } g.restore(); });
}
/* em cima da pista: o que falta levar e o tempo */
function rotulosHeli() {
  const E = S.heli.enc; if (!E) { if (S.heli.voo <= 0 && dist(eu, meioDe(HELI.balcao)) < 3.4) { const z = meioDe(HELI.balcao), q = iso(z.x, z.y - 1.4, 40); rot(cx(q[0]), cy(q[1]), () => { const s = 'Encomendas', b = balao(0, 0, larg(s) + 14, 20, '#ffd84a'); escreve(g, s, b[0] + 7, b[1] + 4, TINTA); }); } return; }
  const z = meioDe(HELI.carga), q = iso(z.x, z.y, 40), L = [['ovo', 'chip'], ['pint', 'pint']].filter(([p]) => E[p] > 0), T = L.map(([p]) => String(E[p])), w = L.reduce((a, _, i) => a + 24 + larg(T[i]), 6); rot(cx(q[0]), cy(q[1]), () => { const b = balao(0, 0, w, 21, '#ffffff'); let x = b[0] + 4; L.forEach(([, ic], i) => { icone(ic, x + 8, b[1] + 11); escreve(g, T[i], x + 18, b[1] + 4.5, TINTA); x += 24 + larg(T[i]); }); }, .95);
}
