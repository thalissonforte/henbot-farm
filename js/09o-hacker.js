/* Henbot Farm — o hacker: entra escondido, mexe numa máquina e, se ninguém o parar, ela estraga e fica parada até o jogador consertar.
   O que a máquina deixou de render fica com ele. Pegar o hacker devolve tudo em dobro, mais um prêmio; depois que estraga, não dá mais para pegá-lo. Só aparece para quem está jogando. */
'use strict';
const HK = {
  primeiro: 60, entre: [150, 230],   // segundos até o primeiro ataque depois da fábrica, e entre um e outro
  mexe: [12, 26], folga: 8,   // tempo para chegar até ele: o caminho do jogador com folga, dentro destes limites
  conserta: 6, perto: 1.4,   // segundos parado junto da máquina, e a que distância vale
  premio: 20, dobro: 2, guarda: 60,   // segundos de renda ao pegar o hacker; quanto volta do que ele levou; até quantos segundos de máquina parada ele leva
  golpe: .5, bate: .2, tonto: .7,   // a paulada: quanto dura, quando acerta, e quando ele sai correndo
  anda: 3, corre: 9, parado: 25   // velocidades dele; sem o jogador andar por este tempo, ele não vem
};
/* todas as máquinas da granja. em = onde se encosta nela; alto = centro da máquina, para a fumaça; posto = a pessoa que fica sem trabalho */
const maqIncub = i => ({ nome: 'Incubadora', tem: () => !!S.incub[i], em: () => [LUG.incub[i].x + 1.45, 4.25], alto: () => [LUG.incub[i].x + 1.5, LUG.incub[i].y + 1.2, 30], posto: 'fabrica' });
const MAQ = {
  inc0: maqIncub(0), inc1: maqIncub(1),
  torre: { nome: 'Torre', tem: () => S.torre !== null, em: () => [LUG.torre.x + 1.7, LUG.torre.y + 3.9], alto: () => [LUG.torre.x + 1.7, LUG.torre.y + 1.6, 70] },
  usina: { nome: 'Usina', lote: 'usina', tem: () => !!S.usina, em: () => [USINA.bat.x + .5, USINA.bat.y + 1.1], alto: () => [USINA.bat.x + .4, USINA.bat.y - 1.4, 22] },
  poleiro: { nome: 'Poleiro', lote: 'poleiro', tem: () => S.poleiro, em: () => [CALHA.x + 1.2, CALHA.y + .5], alto: () => [CALHA.x, CALHA.y - 1.4, 26], posto: 'galinhas' },
  ferro: { nome: 'Guindaste', tem: () => S.ferro, em: () => [24.2, -6.2], alto: () => [24.2, -7.6, 44] },
  oficina: { nome: 'Oficina', lote: 'oficina', tem: () => S.oficina, em: () => [BANCADA.x + 1.6, BANCADA.y - 2.6], alto: () => [BANCADA.x + 1.6, BANCADA.y - 5, 34] },
  cidade: { nome: 'Loja', lote: 'cidade', tem: () => !!S.cidade, em: () => [CID.vit.pint.x + 3.7, CID.vit.pint.y - 2.1], alto: () => [CID.vit.pint.x + 6.2, CID.vit.pint.y - 1.6, 38], posto: 'cidade' },
  heli: { nome: 'Heliporto', tem: () => !!S.heli, em: () => [HELI.pista[0] + .6, HELI.pista[1] + 1.9], alto: () => [HELI.pista[0], HELI.pista[1], 18], posto: 'heli' },
  dat0: { nome: 'Servidores', tem: () => !!S.data, em: () => [37, -14.4], alto: () => [36.7, -17.6, 40] },
  ops: { nome: 'Operações', tem: () => !!S.data && !!S.data.ops, em: () => [44.6, -14.8], alto: () => [44.8, -18.9, 40] },
  fog: { nome: 'Foguetes', tem: () => !!S.data, em: () => [43.2, -6], alto: () => [DAT.base[0], DAT.base[1], 34], posto: 'data' },
  fus: { nome: 'Cápsula', tem: () => !!S.lab, em: () => [LAB.fus.x + 1, LAB.fus.y + 1], alto: () => [LAB.cap[0], LAB.cap[1], 60], posto: 'lab' },
  sim: { nome: 'Simulador', tem: () => !!S.lab && !!S.lab.sim, em: () => [LAB.sim.x + 1, LAB.sim.y + 1], alto: () => [LAB.cam[0], LAB.cam[1], 60] }
};
/* intacta: faz uma conta como se nada estivesse quebrado. prêmio, pedido e ganho com o jogo fechado usam a granja intacta */
let fingeInteira = 0;
const intacta = f => { fingeInteira++; try { return f(); } finally { fingeInteira--; } }, parou = id => !fingeInteira && !!S.hack && S.hack.q === id;
const parouPosto = p => !fingeInteira && !!S.hack && !!S.hack.q && MAQ[S.hack.q].posto === p;
/* ponto livre mais perto do lugar marcado: se um prédio mudar de posição, dá para chegar mesmo assim */
function pontoMaq(id) { const [x, y] = MAQ[id].em(); if (livre(x, y)) return { x, y }; for (let r = .25; r < 4; r += .25) for (let a = 0; a < 6.28; a += .4) { const p = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }; if (livre(p.x, p.y)) return p; } return { x, y }; }
const compr = (a, L) => L.reduce((s, p) => { const d = s + dist(a, p); a = p; return d; }, 0), novoHack = () => ({ t: HK.primeiro, q: null, f: 0, conta: 0, levou: 0, pegos: 0, danos: 0 });
let ultMaq = '', semAndar = 0, golpeC = 0;
/* um canto livre a poucos passos da máquina, longe do jogador: por ali ele entra e por ali some */
function esconde(p, min, max) { let m = null; for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, r = sorte(min, max), q = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r }; if (!livre(q.x, q.y) || (m && dist(q, eu) <= dist(m, eu))) continue; if (compr(q, caminho(q, p)) < max * 2) { m = q; if (dist(q, eu) > 9) break; } } return m || { ...p }; }
function atacaMaq(id) {
  const vale = Object.keys(MAQ).filter(i => MAQ[i].tem()), longe = vale.filter(i => i !== ultMaq && dist(pontoMaq(i), eu) > 7), L = longe.length ? longe : vale; id = id || L[Math.random() * L.length | 0]; if (!id) return;
  const p = pontoMaq(id), e = esconde(p, 5, 9); ultMaq = id; S.vil = { id, x: e.x, y: e.y, em: p, est: 'vem', t: 0, dur: 0, face: 'f', esp: false, passo: 0, cam: caminho(e, p) };
}
/* tempo justo: o caminho de verdade, na velocidade que o jogador tem agora, com folga */
function comecaMexer(v) { v.est = 'mexe'; v.t = 0; v.golpe = 0; v.face = 'c'; v.dur = lim(compr(eu, caminho(eu, v.em)) / val('tenis') * 1.3 + HK.folga, ...HK.mexe); v.visto = !!S.data && !!S.data.ops && !parou('ops') ? 1 : 0; som('alarme'); if (noLaco) faixa(v.visto ? 'Hacker em: ' + MAQ[v.id].nome : 'Hacker atacando!', v.visto ? 'As câmeras acharam. Siga os pontos e encoste nele.' : S.hack.levou >= 1 ? 'Ele levou $' + dinheiro(S.hack.levou) + ' seus. Pegue e receba o dobro.' : S.hack.pegos + S.hack.danos ? 'Uma máquina está em perigo.' : 'Ele está mexendo em uma máquina. Encontre e encoste nele.', 'hacker'); }
/* encostou nele: uma paulada. o prêmio cai na hora da pancada, e só depois ele foge */
function bateHacker(v) { const dx = v.x - eu.x, dy = v.y - eu.y; v.est = 'apanha'; v.t = 0; v.lado = dx - dy >= 0 ? 1 : -1; eu.pau = HK.golpe; eu.rota = null; eu.esp = v.lado > 0; eu.face = dx + dy >= 0 ? 'f' : 'c'; }
function pegaHacker(v) {
  const h = S.hack, p = Math.max(50, Math.round(intacta(taxaBruta) * HK.premio)), d = Math.round(h.levou * HK.dobro); v.pego = 1; h.pegos++; h.levou = 0; h.t = sorte(...HK.entre); ganha(p + d); ganhaXp(NIVEL.missao); som('paulada'); S.depois.push({ t: .25, f: () => som(d ? 'grande' : 'feito') }); festa(v.x, v.y, d ? 90 : 50); faisca(v.x, v.y, 44, 12, ['#ffffff', '#ffd84a']);
  S.txt.push({ x: v.x, y: v.y, z: 78, v: -.4, s: '+$' + dinheiro(p + d), cor: '#ffe27a', k: d ? 2 : 1.6 }); if (d) S.txt.push({ x: v.x, y: v.y, z: 58, v: -.4, s: 'Devolveu em dobro!', cor: '#a8ff9e', k: 1.1 });
  for (let i = 0; i < (d ? 14 : 7); i++) S.depois.push({ t: i * .03, f: () => voa(A.nota, pos(v.x + sorte(-.5, .5), v.y + sorte(-.5, .5), 20), () => iso(eu.x, eu.y, 34), null, .35, 34) });
}
/* foge a pé até a saída do quintal e some pela calçada, como quem vai embora da equipe */
function fogeHacker(v) { v.est = 'foge'; v.t = 0; v.cam = [...caminho(v, { x: 12.55, y: 15.2 }), { x: 12.55, y: CALCADA }, { x: -15, y: CALCADA }]; }
function estraga(id) {
  const h = S.hack, [x, y, z] = MAQ[id].alto(); h.q = id; h.f = 0; h.conta = 0; h.danos++; som('quebra'); faisca(x, y, z, 26, ['#ffd84a', '#ff8a3c', '#ffffff']); for (let i = 0; i < 10; i++) S.txt.push({ x: x + sorte(-1, 1), y: y + sorte(-1, 1), z: z + sorte(-10, 10), v: sorte(0, .1), po: 1 });
  if (noLaco) { faixa('Um hacker atacou sua estrutura', 'Ela está danificada: ' + MAQ[id].nome + '.' + (S.dicas.hacker ? '' : ' Fique parado ao lado para consertar.'), 'oficina'); S.dicas.hacker = 1; }
}
function arruma() { const h = S.hack, [x, y] = MAQ[h.q].em(); h.q = null; h.f = 0; h.t = sorte(...HK.entre); som('feito'); festa(x, y, 46); ganhaXp(NIVEL.ferramenta); S.txt.push({ x, y, z: 66, v: -.2, s: 'Consertada!', cor: '#8ff6ff', k: 1.4 }); }
function hacker(dt) {
  if (S.fase < 2) return; const h = S.hack || (S.hack = novoHack()), v = S.vil; semAndar = eu.anda ? 0 : semAndar + dt; eu.arruma = 0; eu.pau = Math.max(0, (eu.pau || 0) - dt);
  if (h.q) {
    /* a perda é de verdade: a renda cai. até um minuto dela fica guardado com o hacker */
    if (h.conta < HK.guarda) { h.conta += dt; h.levou += Math.max(0, intacta(taxaBruta) - taxaBruta()) * dt; }
    const p = pontoMaq(h.q); if (!eu.anda && dist(eu, p) < HK.perto) { const [x, y, z] = MAQ[h.q].alto(); eu.arruma = 1; eu.face = 'c'; eu.esp = true; h.f += dt / HK.conserta; if ((golpeC -= dt) <= 0) { golpeC = .4; som('entrega'); faisca(lim(x, eu.x - 1, eu.x + 1), lim(y, eu.y - 1.2, eu.y), Math.min(z, 16), 5, ['#ffd84a', '#ffffff', '#ff9d2e']); } if (h.f >= 1) arruma(); }
  }
  if (!v) { if (!h.q && (h.t -= dt) <= 0 && semAndar < HK.parado) atacaMaq(); return; }
  v.t += dt; if ((v.est === 'vem' || v.est === 'mexe') && dist(eu, v) < HK.perto) { bateHacker(v); return; }
  if (v.est === 'apanha') { if (!v.pego && v.t >= HK.bate) pegaHacker(v); if (v.t >= HK.tonto) fogeHacker(v); }
  else if (v.est === 'vem') { if (segue(v, dt, HK.anda) || v.t > 14) comecaMexer(v); }
  else if (v.est === 'mexe') { if ((v.golpe -= dt) <= 0) { v.golpe = .5; faisca(v.x, v.y - .6, 20, 3, ['#7dff8f', '#d7ff6a']); } if (v.t >= v.dur) { estraga(v.id); fogeHacker(v); } }
  else if (segue(v, dt, HK.corre) || v.t > 25) S.vil = null;
}
/* ---------- desenho ---------- */
const roupaHacker = () => A.vil || (A.vil = vestir({ pele: '#d9a071', camisa: '#2c2f3e', calca: '#1f212c', cabelo: '#15101a', chapeu: 'gorro', corChapeu: '#20222e', sapato: '#111218', mascara: 1 }));
/* a mesma figura, queimada e rachada */
const QUEIMA = new WeakMap(), estragado = s => {
  let q = QUEIMA.get(s.c); if (q) return q; const c = document.createElement('canvas'), w = c.width = s.c.width, a = c.height = s.c.height, x = c.getContext('2d'), e = w / s.w, X = i => (.18 + rui(i, 41) * .64) * w, Y = i => (.3 + rui(i, 42) * .5) * a; x.drawImage(s.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(38,32,44,.58)'; x.fillRect(0, 0, w, a);
  for (let i = 0; i < 6; i++) { const r = (9 + rui(i, 43) * 15) * e, d = x.createRadialGradient(X(i), Y(i), 0, X(i), Y(i), r); d.addColorStop(0, 'rgba(12,9,14,.85)'); d.addColorStop(1, 'rgba(12,9,14,0)'); x.fillStyle = d; x.fillRect(X(i) - r, Y(i) - r, r * 2, r * 2); }
  x.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const L = [[X(i + 9), Y(i + 9)]]; for (let j = 1; j < 5; j++) L.push([L[j - 1][0] + (rui(i * 7 + j, 44) - .4) * 13 * e, L[j - 1][1] + (3 + rui(i * 7 + j, 45) * 5) * e]); for (const [cor, l] of [['#0d0a10', 2.4], ['#ff8a3c', .7]]) { x.strokeStyle = cor; x.lineWidth = l * e; x.beginPath(); L.forEach((p, n) => x[n ? 'lineTo' : 'moveTo'](...p)); x.stroke(); } }
  q = { ...s, c }; QUEIMA.set(s.c, q); return q;
};
/* figura estragada se for da máquina parada */
const seParou = (id, s) => parou(id) ? estragado(s) : s, seLote = f => f.maq && S.hack && S.hack.q && MAQ[S.hack.q].lote === f.id ? estragado(f.s) : f.s;
function desHacker(bota, gente) {
  const v = S.vil, h = S.hack; if (v) { const o = { x: v.x, y: v.y, face: v.face, esp: v.esp, passo: (v.passo | 0) % 4 }; bota(v.x + v.y, () => {
    const q = iso(v.x, v.y); g.globalAlpha = v.est === 'vem' ? .5 : 1; if (v.est === 'mexe') comFerr({ ...o, face: 'c' }, roupaHacker(), 'fabrica', 0, vai01(v.t, .5))(); else if (v.est === 'apanha' && v.pego) { const u = lim((v.t - HK.bate) / (HK.tonto - HK.bate), 0, 1); g.save(); g.translate(cx(q[0]) + v.lado * 7 * u, cy(q[1]) - Math.sin(u * Math.PI) * 9); g.rotate(v.lado * Math.sin(u * Math.PI) * .5); g.translate(-cx(q[0]), -cy(q[1])); gente(o, roupaHacker(), 0)(); g.restore(); } else gente(o, roupaHacker(), 0)(); g.globalAlpha = 1;
    /* tonto da pancada */
    if (v.pego && (v.est === 'apanha' || v.t < 1.6)) for (let i = 0; i < 3; i++) { const a = S.t * 7 + i * 2.1; disco(g, cx(q[0]) + Math.cos(a) * 11, cy(q[1]) - 60 + Math.sin(a) * 4, 1.9, '#ffd84a'); }
    if (v.est === 'foge' && !v.pego) { const X = cx(q[0]) + (v.esp ? -9 : 9), Y = cy(q[1]) - 20; disco(g, X, Y, 8, '#b98a4a'); placaR(g, X - 3, Y - 11, 6, 4, 1, '#8a5f2a'); escreve(g, '$', X, Y - 4, '#ffe27a', .7, .5, TINTA); } }); }
  if (h && h.q) { const [x, y, z] = MAQ[h.q].alto(); bota(x + y + 3, () => { const q = iso(x, y, z), X = cx(q[0]), Y = cy(q[1]); for (let i = 0; i < 6; i++) { const t = calmo.matches ? i / 6 : (S.t * .42 + i / 6) % 1; circ(X + Math.sin(i * 2.1 + t * 3) * 7 + t * 10, Y - t * 46, 4 + t * 9, i % 2 ? '#3a3542' : '#5a5464', (1 - t) * .62); } if (!calmo.matches && (S.t * 3 | 0) % 3 === 0) for (let i = 0; i < 3; i++) raioI(X + Math.sin(S.t * 31 + i * 2) * 12, Y + 6 + Math.cos(S.t * 23 + i) * 6, .8); }); }
}
function rotulosHacker() {
  const v = S.vil, h = S.hack, anel = (x, y, z, p, cor) => { const q = iso(x, y, z), X = cx(q[0]), Y = cy(q[1]); g.lineWidth = 4.4; g.strokeStyle = TINTA; g.beginPath(); g.arc(X, Y, 8, 0, 7); g.stroke(); g.lineWidth = 2.8; g.strokeStyle = cor; g.beginPath(); g.arc(X, Y, 8, -1.57, -1.57 + p * 6.28); g.stroke(); };
  if (v && v.est === 'mexe') anel(v.x, v.y, 76, 1 - v.t / v.dur, '#ff4d42');
  if (h && h.q) { if (eu.arruma) anel(eu.x, eu.y, 80, h.f, '#7dff8f'); else { const p = pontoMaq(h.q), q = iso(p.x, p.y, 30); rot(cx(q[0]), cy(q[1]), () => { const s = 'Consertar', b = balao(0, 0, larg(s) + 30, 22, '#ffb0a6'); icone('oficina', b[0] + 12, b[1] + 11); escreve(g, s, b[0] + 23, b[1] + 5, TINTA); }); } }
}
/* o taco, na mão do jogador, por cima do que ele estiver levando */
function desTaco() { const q = iso(eu.x, eu.y), u = 1 - eu.pau / HK.golpe, s = eu.esp ? 1 : -1, t = HK.bate / HK.golpe, a = u < t ? -1.1 + Math.pow(u / t, 2) * 2.7 : 1.6 - (u - t) * .5; g.save(); g.translate(cx(q[0]) + s * 9, cy(q[1]) - altMao() - 3); g.scale(s, 1); g.rotate(a); g.lineCap = 'round'; tubo(g, 0, 3, 0, -10, 2.6, '#8a5526'); tubo(g, 0, -11, 0, -24, 5.6, '#c98d50'); g.restore(); }
/* no topo: só o tempo que falta, sem dizer onde. o conserto se pede em cima da máquina, e não aqui */
function avisoHacker() { const v = S.vil; avisoT('cx-hack', 'hacker', v && v.est === 'mexe' ? Math.ceil(v.dur - v.t) + ' s' + (v.visto ? ' ' + MAQ[v.id].nome : '') : '', true); }
