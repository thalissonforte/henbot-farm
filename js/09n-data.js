/* Henbot Farm — Central: uma sala, quatro cantos. Os servidores geram dados; o jogador escolhe para onde eles vão.
   Foguetes: cada teste vai mais alto e paga na hora. Operações: o vigia manda a equipe inteira trabalhar em dobro, e as câmeras acham o hacker. Mapa: mostra a viagem. */
'use strict';
const DAT = {
  racks: [[34.2, -18.6], [35.2, -18.6], [36.2, -18.6], [37.2, -18.6], [33.4, -17.4], [33.4, -16.4], [33.4, -15.4]],
  bandeja: { x: 35.8, y: -16.2, w: 2.4, h: .9 }, pega: { x: 35.5, y: -15.1, w: 3, h: 1.8 },   // onde os dados saem, e onde o jogador pega
  mesa: { x: 42.6, y: -16.7, w: 4, h: .9 }, ops: { x: 43.1, y: -15.6, w: 3, h: 1.7 },   // operações: a mesa do vigia, e onde se entrega
  base: [45.8, -6], fog: { x: 41.7, y: -7, w: 2.2, h: 2 },   // foguetes: o centro da plataforma, e onde se entrega e lança
  mapa: [35.6, -6],
  cabe: 14, ordem: 6, custo: [4, 18],   // dados prontos na bandeja; dados por ordem geral; dados do primeiro teste, e o limite
  seg: 3.2, rende: .12, soma: .04,   // segundos de renda por dado gasto num teste; parte da renda que cada canto soma; e cada modelo novo de foguete
  estrela: 1.4   // com o mapa das estrelas, cada teste paga isto
};
/* a altura de cada teste, em metros. a cada 3, um foguete novo. depois do último, cada voo leva um satélite */
const VOOS = [12, 40, 95, 250, 480, 1000, 3000, 6500, 12000, 30000, 62000, 100000], MODELO = ['Garrafa', 'Lata', 'Foguetinho', 'Dois motores', 'Orbital'], PARADAS = [['Nuvens', 6], ['Céu', 9], ['Espaço', 12], ['Lua', 1e9], ['Marte', 1e9]];
const modeloF = (n = S.data.testes) => Math.min(MODELO.length - 1, n / 3 | 0), passouP = i => i === 3 ? !!S.lab && !!S.lab.lua : S.data.testes >= PARADAS[i][1], custoT = () => Math.min(DAT.custo[1], Math.round(DAT.custo[0] + S.data.testes * 1.4)), altura = m => m < 1000 ? m + ' m' : dinheiro(m / 1000) + ' km';
/* o que a sala soma à renda mostrada. só cresce com compra ou foguete novo; cai apenas com canto estragado */
const rendeD = () => { const D = S.data; return D ? (parou('dat0') ? 0 : DAT.rende) + (D.ops && !parou('ops') ? DAT.rende : 0) + (D.mapa ? DAT.rende : 0) + (parou('fog') ? 0 : modeloF() * DAT.soma) : 0; };
const novaSala = () => ({ ops: 0, mapa: 0, est: 4, leva: 0, tan: 0, mesa: 0, testes: 0, ordens: 0, lev: 0 });
function abreData() { S.data = novaSala(); LIGA.dat0 = S.t; abreLote('data'); }
function abreCanto(c, x, y) { S.data[c] = 1; LIGA[c] = S.t; cacheS = ''; festa(x, y, 60); foca(x, y, 3); }
/* só para o desenho e para o voo: nada disto é guardado */
const LIGA = { dat0: -99, ops: -99, mapa: -99 }, NAVE = { est: '', t: 0, z: 0, alto: 0, tipo: 0, modelo: 0, conta: 0 }, VIGIA = { x: 44.6, y: -17.5, face: 'c', esp: false, passo: 0, t: 0, fala: 0 }, PESQ = { x: 44.4, y: -8.6, face: 'f', esp: true, passo: 0, t: 1, usa: 0, em: 0 };
let tDado = 0, tPegaD = 0, tDeixa = 0, pulsoD = [];
const pulso = para => { pulsoD.push({ para, t: 0 }); };
function dataCenter(dt) {
  const D = S.data; tPegaD -= dt; tDeixa -= dt; for (const p of pulsoD) p.t += dt * .9; pulsoD = pulsoD.filter(p => p.t < 1);
  /* servidores: um dado de cada vez, até encher a bandeja */
  if (!parou('dat0') && D.est < DAT.cabe && (tDado += dt) >= val('proc') / linhaBonus(1, 1.25)) { tDado = 0; D.est++; const [x, y] = DAT.racks[Math.random() * 4 | 0]; voa(A.dado, pos(x + .5, y + 1, 26), pos(...lugarDado(D.est - 1)), null, .4, 16); }
  if (D.est > 0 && D.leva < val('maleta') && tPegaD <= 0 && dentro(eu, DAT.pega, .1)) { D.est--; D.leva++; tPegaD = .09; som('pega'); voa(A.dado, pos(...lugarDado(D.est)), pos(eu.x, eu.y, 62), null, .2, 14); }
  /* operações: juntou os dados, sai a ordem */
  if (D.ops && !parou('ops') && D.leva > 0 && D.mesa < DAT.ordem && !ordemAtiva() && tDeixa <= 0 && dentro(eu, DAT.ops, .1)) { entregaD('mesa', DAT.mesa.x + 2, DAT.mesa.y + .4, 18); if (D.mesa >= DAT.ordem) ordemGeral(); }
  /* foguetes: enche o tanque. cheio, e com o jogador ali, começa a contagem */
  if (!parou('fog') && !NAVE.est && !NAVL.est && dentro(eu, DAT.fog, .1)) { if (D.leva > 0 && D.tan < custoT() && tDeixa <= 0) entregaD('tan', DAT.base[0] - 1.9, DAT.base[1] + .6, 24); if (D.tan >= custoT()) lanca(); }
  voo(dt); vigia(dt); pesquisador(dt);
  /* a missão final é explicada uma vez, quando o primeiro foguete chega ao espaço */
  if (!S.dicas.rumo && D.testes >= VOOS.length && !NAVE.est && !(S.lab && S.lab.lua) && !TRE.id) { S.dicas.rumo = S.dicas.espaco = 1; S.depois.push({ t: 1.5, f: () => aviso('Rumo às estrelas', 'Chegamos ao espaço! Agora vem a última missão desta parte: a Lua. Complete a lista e junte $2 bilhões para construir o foguete.' + (S.lab ? '' : ' A tripulação nasce no Laboratório de IA, ao lado da Central.'), 'Ver a missão', abreEvolucao, selo('nave', 96, 4.6)) }); }
}
function entregaD(c, x, y, z) { const D = S.data; D.leva--; D[c]++; D.lev++; tDeixa = .09; som('entrega'); voa(A.dado, pos(eu.x, eu.y, 62), pos(x, y, z), null, .22, 18); }
/* ---------- ordem geral: todos os funcionários em dobro ---------- */
let ordemT = 0; const ordemAtiva = () => ordemT > S.t;
function ordemGeral() {
  const D = S.data, d = val('radio'); D.mesa = 0; D.ordens++; ordemT = S.t + d; VIGIA.fala = 3; som('grande'); ganhaXp(NIVEL.ferramenta); pulso('ops'); festa(44.6, -15, 40);
  for (const p of S.pess) if (p.posto) { p.anima = Math.max(p.anima || 0, d); const q = ondeEsta(p); festa(q.x, q.y, 12); S.txt.push({ x: q.x, y: q.y, z: 66, v: -.3, s: 'Em dobro!', cor: '#7dff8f', k: 1.1 }); }
}
/* ---------- teste de foguete ---------- */
function lanca() { const D = S.data; NAVE.est = 'conta'; NAVE.t = 0; NAVE.conta = 4; NAVE.gasto = custoT(); NAVE.n = D.testes; NAVE.modelo = modeloF(); NAVE.m = VOOS[Math.min(D.testes, VOOS.length - 1)]; NAVE.orbita = D.testes >= VOOS.length - 1; NAVE.tipo = NAVE.orbita ? 3 : D.testes % 3; NAVE.z = 0; D.tan = 0; }
/* o prêmio é guardado no instante do lançamento: fechar o jogo no meio do voo não perde o teste */
function voo(dt) {
  const V = NAVE, D = S.data, [bx, by] = DAT.base; if (!V.est) return; V.t += dt;
  if (V.est === 'conta') { const c = Math.max(0, 3 - Math.floor(V.t / .7)); if (c < V.conta) { V.conta = c; if (c) { som('entrega'); S.txt.push({ x: bx, y: by, z: 84, v: 0, s: String(c), cor: '#ffe27a', k: 2.4 }); } } if (V.t >= 2.1) { V.est = 'sobe'; V.t = 0; V.dur = V.orbita ? 3.4 : 1.5 + Math.min(1.4, V.n * .15); V.alto = V.orbita ? 640 : Math.min(430, 90 + V.n * 36); V.pr = Math.round(taxaEquipe() * DAT.seg * V.gasto * val('fogo') * (D.mapa ? DAT.estrela : 1) * linhaBonus(3, 1.5)); D.testes++; ganha(V.pr); som('bau'); if (dist(eu, { x: bx, y: by }) < 12) S.foco = { x: bx, y: by, t: V.dur + 1.5 }; } }
  else if (V.est === 'sobe') {
    const u = Math.min(1, V.t / V.dur); V.z = V.alto * (V.orbita ? u * u : Math.sin(u * Math.PI / 2) * (.35 + .65 * u)); if (S.foco && S.foco.t < 9) { const s = Math.min(250, V.z * .75) / 16; if (dist(eu, { x: bx, y: by }) < 12) { S.foco.x = bx - s; S.foco.y = by - s; } }
    if (Math.random() < dt * 40) S.txt.push({ x: bx + sorte(-.15, .15), y: by + sorte(-.15, .15), z: Math.max(4, V.z - 6), v: 0, po: 1 }); if (V.t < .4) for (let i = 0; i < 2; i++) S.txt.push({ x: bx + sorte(-2, 2), y: by + sorte(-2, 2), z: 4, v: 0, po: 1 });
    if (u >= 1) chegaAlto();
  } else if (V.est === 'cai') { V.z = Math.max(0, V.alto * (1 - V.t / V.dur)); if (V.t >= V.dur) { V.est = ''; V.z = 0; som('compra'); for (let i = 0; i < 14; i++) S.txt.push({ x: bx + sorte(-1.4, 1.4), y: by + sorte(-1.4, 1.4), z: 4, v: 0, po: 1 }); } }
}
function chegaAlto() {
  const V = NAVE, D = S.data, [bx, by] = DAT.base, s = V.z / 16, novo_ = modeloF() > V.modelo; V.est = 'cai'; V.t = 0; V.dur = V.tipo === 1 ? 3 : V.tipo === 2 ? 1.6 : .9; som('grande'); ganhaXp(NIVEL.missao); pulso('fog');
  if (V.tipo === 0 || V.tipo === 3) for (let i = 0; i < 70; i++) { const a = i / 70 * 6.28, r = sorte(20, 90); S.txt.push({ x: bx, y: by, z: V.z + 14, v: 0, po: 3, cor: COR_FESTA[i % 6], dx: Math.cos(a) * r, dz: Math.sin(a) * r + 24, gira: a }); } else festa(bx, by, 40);
  const [x, y] = [bx - s, by - s]; S.txt.push({ x, y, z: 44, v: -.1, s: V.n < VOOS.length ? altura(V.m) + '!' : 'Satélite ' + (D.testes - VOOS.length) + ' no ar!', cor: '#8ff6ff', k: 2.2 }, { x, y, z: 16, v: -.3, s: '+$' + dinheiro(V.pr), cor: '#ffe27a', k: 1.8 });
  for (let i = 0; i < 16; i++) S.depois.push({ t: .3 + i * .04, f: () => { const a = bx - 3 + sorte(-2, 2), b = by + sorte(-2, 3); voa(A.nota, pos(a, b, 130), pos(a, b, 2), null, .6, 0); } });
  if (novo_) S.depois.push({ t: 1.8, f: () => { festa(bx, by, 60); som('premio'); faixa('Foguete novo: ' + MODELO[modeloF()], 'Vai mais alto, e a granja inteira rende mais.', 'foguete'); } });
}
/* ---------- quem trabalha na sala ---------- */
function passeia(o, x, y, v, dt) { const d = Math.hypot(x - o.x, y - o.y); if (d < .08) { o.passo = 0; return true; } const q = Math.min(1, dt * v / d), sx = (x - o.x) - (y - o.y), sy = x - o.x + y - o.y; o.x += (x - o.x) * q; o.y += (y - o.y) * q; if (Math.abs(sx) > .05) o.esp = sx > 0; if (Math.abs(sy) > .05) o.face = sy >= 0 ? 'f' : 'c'; o.passo += dt * 8; return false; }
const alarmeV = () => !!S.vil && (S.vil.est === 'mexe' || S.vil.est === 'vem');
function vigia(dt) { const o = VIGIA; if (!S.data.ops) return; o.fala = Math.max(0, o.fala - dt); if (parou('ops') || o.fala > 0) { o.passo = 0; o.face = 'f'; o.esp = false; return; } if ((o.t -= dt) <= 0) { o.t = alarmeV() ? .8 : sorte(2, 4.5); o.vai = sorte(43.2, 46.4); } if (passeia(o, o.vai || 44.6, -17.5, alarmeV() ? 5 : 2, dt)) o.face = 'c'; }
/* anda entre a plataforma e a bancada, mexe no foguete, e corre para longe na contagem */
const PONTOS_P = [[44.6, -8.2], [46.6, -8.5], [43.7, -4.9], [47.6, -8]];
function pesquisador(dt) {
  const o = PESQ; if (NAVE.est) { if (passeia(o, 42.6, -9.6, 6, dt)) { o.face = 'f'; o.esp = true; } o.usa = 0; return; } if (o.usa > 0) { o.usa -= dt; o.passo = 0; if (Math.random() < dt * 3 && !parou('fog')) faisca(o.x + .5, o.y + .5, 16, 1, ['#ffd84a', '#ffffff']); return; }
  const [x, y] = PONTOS_P[o.em]; if (passeia(o, x, y, 2.4, dt)) { o.usa = sorte(1.8, 3.4); o.em = (o.em + 1 + (Math.random() * 3 | 0)) % 4; o.face = o.y < -6 ? 'f' : 'c'; o.esp = true; }
}
/* ---------- desenho ---------- */
const lugarDado = i => { const j = i % 7, l = i / 7 | 0; return [DAT.bandeja.x + .25 + j * .32, DAT.bandeja.y + .25 + l * .42, 13]; };
/* um dado: cubo de luz, com o pé no centro */
function desDado(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); tri(g, [[-5, -7], [0, -4.4], [0, 1.6], [-5, -1]], '#3fe08f'); tri(g, [[5, -7], [0, -4.4], [0, 1.6], [5, -1]], '#1fae74'); tri(g, [[-5, -7], [0, -9.6], [5, -7], [0, -4.4]], '#c9ffe2'); g.fillStyle = '#0f4a3c'; g.fillRect(-3.7, -3.4, 1.4, 1.4); g.fillRect(1.8, -3.2, 1.4, 1.4); g.restore(); }
const spDado = () => peca(14, 16, 7, 13, [.1, .1], b => desDado(b.g, 7, 13, .95));
/* parede do fundo, um passo de cada vez, para ninguém aparecer através dela */
const spMuro = ao => peca(24, 74, ao === 'x' ? 4 : 20, 58, [.1, .1], b => { const h = 50; if (ao === 'x') { b.E(0, 1.02, 0, 0, h, '#33405f').E(0, 1.02, 0, 0, 4, '#222c47').E(0, 1.02, 0, h - 5, 1.6, NEON).T(0, -.14, 1.02, 0, h, BR); b.l([0, 0, 5], [0, 0, h - 6], '#3d4b70', .8); } else { b.D(0, 0, 1.02, 0, h, '#2a3552').D(0, 0, 1.02, 0, 4, '#1c253d').D(0, 0, 1.02, h - 5, 1.6, '#27b9c9').T(-.14, 0, 0, 1.02, h, '#dfe6f1'); b.l([0, 0, 5], [0, 0, h - 6], '#33405f', .8); } });
const MURO = {}, spMuroC = a => MURO[a] || (MURO[a] = spMuro(a));
const spRack = on => peca(40, 82, 20, 60, [1, 1], b => { const h = 40, c = on ? '#1f2947' : '#4b556c'; b.caixa(.04, .04, .96, .96, 0, h, c, { t: on ? '#3d4b78' : '#5d6880' }); b.E(.12, .88, .96, 3, h - 6, on ? '#10172b' : '#414a5f').D(.96, .12, .88, 3, h - 6, on ? '#0d1325' : '#3a4256'); for (let i = 0; i < 7; i++) { b.E(.18, .82, .96, 5 + i * 4.6, .9, on ? '#2b3a63' : '#4e586e').D(.96, .18, .82, 5 + i * 4.6, .9, on ? '#223052' : '#475066'); } b.E(.04, .96, .96, h - 2, 2, on ? NEON : '#5d6880').D(.96, .04, .96, h - 2, 2, on ? '#27b9c9' : '#566079'); });
const spBandeja = on => peca(76, 72, 20, 28, [2.4, .9], b => { b.caixa(0, 0, 2.4, .9, 0, 10, on ? BR : '#6a7489'); b.E(.15, 2.25, .9, 3, 4, on ? '#17324f' : '#566079'); if (on) neon(b, 0, 0, 2.4, .9, 8.6, 1.4, '#3fe08f'); b.T(.1, .1, 2.3, .8, 10, on ? '#17324f' : '#566079'); });
const spMesaV = on => peca(104, 96, 22, 44, [4, .9], b => { b.caixa(0, 0, 4, .9, 0, 12, on ? BR : '#6a7489'); b.E(.2, 3.8, .9, 3, 6, on ? '#2b3654' : '#566079'); if (on) neon(b, 0, 0, 4, .9, 10.4, 1.4, '#a98bff'); for (const x of [.4, 1.7, 3]) { b.caixa(x, .1, x + .7, .3, 12, 8, on ? '#26314f' : '#566079'); b.T(x, .45, x + .7, .75, 12.2, on ? '#a98bff' : '#4b556c'); } });
const spBase = on => peca(130, 110, 65, 62, [.2, .2], b => { const g = b.g, x = 65, y = 62; disco(g, x, y + 3, 42, on ? '#39435f' : '#5d6880', 21); disco(g, x, y, 42, on ? '#dfe6f1' : '#7d879c', 21); disco(g, x, y, 36, on ? '#39435f' : '#5d6880', 18); if (on) { g.save(); g.translate(x, y); g.scale(1, .5); g.strokeStyle = '#ffb52e'; g.lineWidth = 5; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(0, 0, 32, i * .5236, i * .5236 + .28); g.stroke(); } g.restore(); disco(g, x, y, 15, '#8c98ad', 7.5); disco(g, x, y, 10, '#23202e', 5); }
  /* torre de apoio, atrás do foguete */
  const T = [x - 24, y - 6], c = on ? '#e8503c' : '#7d879c'; for (const d of [-4, 4]) tubo(g, T[0] + d, T[1], T[0] + d, T[1] - 52, 1.8, c); g.strokeStyle = c; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(T[0] - 4, T[1] - i * 8.6); g.lineTo(T[0] + 4, T[1] - 8.6 - i * 8.6); g.stroke(); } tubo(g, T[0], T[1] - 40, T[0] + 13, T[1] - 36, 2, c); bola(g, T[0], T[1] - 54, 2.4, on ? '#ffd84a' : '#98a1b3'); });
const spBancadaF = () => peca(90, 84, 30, 42, [2.4, .9], b => { b.caixa(0, 0, 2.4, .9, 0, 12, '#8c98ad', { t: '#dfe6f1' }); b.E(.2, 2.2, .9, 3, 6, '#5b677f'); for (const [x, m, s] of [[.45, 0, .5], [1.15, 2, .42], [1.9, 1, .5]]) { const p = b.pt(x, .45, 12); desFoguete(b.g, p[0], p[1], m, s); } });
const spMapa = on => peca(80, 60, 40, 38, [.2, .2], b => { const g = b.g; disco(g, 40, 41, 30, on ? '#39435f' : '#5d6880', 15); disco(g, 40, 36, 28, on ? BR : '#7d879c', 14); disco(g, 40, 35, 23, on ? '#17324f' : '#5d6880', 11.5); if (on) { g.strokeStyle = NEON; g.lineWidth = 1.4; g.beginPath(); g.ellipse(40, 35, 18, 9, 0, 0, 7); g.stroke(); } });
/* foguete de pé: x, y = a base. cada modelo é maior e mais sério que o anterior */
function desFoguete(g, x, y, m, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); const as = (c, l, h) => { tri(g, [[-l, 0], [-l + 4, -h], [-l + 4, -2]], c); tri(g, [[l, 0], [l - 4, -h], [l - 4, -2]], esc(c, .25)); };
  if (m === 0) { as('#ff8a3c', 9, 11); placaR(g, -5.5, -21, 11, 19, 4.4, '#58d08a'); placaR(g, -5.5, -14, 11, 6, .6, '#ffffff'); placaR(g, -2.4, -27, 4.8, 8, 1.6, '#58d08a'); placaR(g, -3, -29, 6, 3.4, 1, '#e2382f'); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-3.8, -19, 1.6, 14); }
  if (m === 1) { as('#3fa9e0', 11, 13); placaR(g, -7, -27, 14, 25, 1.6, '#c9d1df'); placaR(g, -7, -20, 14, 9, .4, '#e2382f'); g.fillStyle = '#8c98ad'; for (const a of [-25, -5]) g.fillRect(-7, a, 14, 1.2); tri(g, [[-7, -27], [0, -39], [7, -27]], '#ffb52e'); tri(g, [[0, -39], [7, -27], [1, -27]], '#d98f1a'); }
  if (m === 2 || m === 3) { if (m === 3) for (const l of [-12, 12]) { placaR(g, l - 3.6, -26, 7.2, 25, 2, '#ff8a3c'); tri(g, [[l - 3.6, -25], [l, -34], [l + 3.6, -25]], '#ffffff'); } else as('#e2382f', 13, 17); placaR(g, -7.4, -36, 14.8, 34, 4, '#eef2f8'); tri(g, [[-7.2, -34], [0, -50], [7.2, -34]], m === 3 ? '#8a63f0' : '#e2382f'); disco(g, 0, -25, 4.4, '#39435f'); disco(g, 0, -25, 3.2, '#8ff6ff'); placaR(g, -7.4, -12, 14.8, 3, .4, m === 3 ? '#8a63f0' : '#e2382f'); if (m === 3) as('#8a63f0', 10, 9); }
  if (m === 4) { for (const l of [-14, 14]) { placaR(g, l - 4.2, -36, 8.4, 35, 2.4, '#dfe6f1'); tri(g, [[l - 4.2, -35], [l, -46], [l + 4.2, -35]], '#ff9d2e'); placaR(g, l - 4.2, -10, 8.4, 3, .4, NEON); } placaR(g, -9.4, -52, 18.8, 50, 5, '#ffffff'); tri(g, [[-9.2, -49], [0, -72], [9.2, -49]], '#ff9d2e'); placaR(g, -9.4, -18, 18.8, 3.4, .4, NEON); placaR(g, -9.4, -12, 18.8, 2, .4, '#ff9d2e'); disco(g, 0, -37, 7, '#39435f'); disco(g, 0, -37, 5.6, '#8ff6ff'); g.save(); g.beginPath(); g.arc(0, -37, 5.6, 0, 7); g.clip(); g.translate(0, -28.5); g.scale(.5, .5); galLisa(g, 0, 0, 1); g.restore(); }
  g.restore();
}
const fogoF = (x, y, s) => { const l = (12 + Math.sin(S.t * 50) * 4) * s; tri(g, [[x - 5 * s, y], [x + 5 * s, y], [x, y + l * 1.7]], '#ff8a3c'); tri(g, [[x - 2.8 * s, y], [x + 2.8 * s, y], [x, y + l]], '#ffe27a'); };
const artData = () => { if (!A.datC || A.datC.n !== NIT) A.datC = { n: NIT, rack: [spRack(0), spRack(1)], band: [spBandeja(0), spBandeja(1)], mesa: [spMesaV(0), spMesaV(1)], base: spBase(1), banc: spBancadaF(), mapa: [spMapa(0), spMapa(1)] }; return A.datC; };
const gentePesq = () => A.pesq || (A.pesq = vestir({ pele: '#f2c9a4', camisa: '#ffffff', calca: '#5a6488', cabelo: '#aab2c4', barba: '#c2c9d8', estilo: '', sapato: '#2a2c3a', rob: 0 })), genteVig = () => A.vig || (A.vig = vestir({ pele: '#f2c9a4', camisa: '#8a63f0', calca: '#2f3a55', cabelo: '#2f2018', chapeu: 'bone', corChapeu: '#35e6f2', rob: 4 }));
/* liga de 0 a 1 desde a compra */
const acende = (c, atraso = 0) => calmo.matches ? 1 : lim((S.t - LIGA[c] - .3 - atraso) / .5, 0, 1);
/* telas do vigia, presas na parede: o vale visto de cima com todo mundo andando, os números e as câmeras */
const TELAS_V = [[41.3, 21, 1.5, 13], [41.3, 36, 1.5, 9], [43.1, 18, 3.4, 27], [46.8, 21, 1.5, 13], [46.8, 36, 1.5, 9]];
function desTelas(on) {
  const alerta = alarmeV() && on, q0 = (x, z) => iso(x, -19, z);
  TELAS_V.forEach(([x, z, w, h], i) => {
    const q = q0(x, z + h), L = w * 16, u = on ? acende('ops', i * .16) : 0; g.save(); g.translate(cx(q[0]), cy(q[1])); g.transform(1, .5, 0, 1, 0, 0); g.fillStyle = '#0f1628'; g.fillRect(-1.6, -1.6, L + 3.2, h + 3.2); g.fillStyle = !u ? '#39435f' : alerta && (S.t * 4 | 0) % 2 ? '#7d1f2a' : '#123a4c'; g.fillRect(0, 0, L, h);
    if (u > .6) {
      g.beginPath(); g.rect(0, 0, L, h); g.clip();
      if (i === 2) { /* o vale inteiro, visto de cima */
        const e = L / 82, p = (a, b) => [(a + 16) * e, (b + 20) * e * .66 + 1]; for (const T of [{ x: 0, y: 0, w: 16, h: 16, tom: '#8fd8a0' }, ...Object.values(LOTES).filter(T => T.tem())]) { const [a, b] = p(T.x, T.y); g.globalAlpha = .5; g.fillStyle = T.tom || '#9fb4d8'; g.fillRect(a, b, T.w * e, T.h * e * .66); } g.globalAlpha = 1;
        const pt = (o, c, r) => { const [a, b] = p(o.x, o.y); g.fillStyle = c; g.fillRect(a - r / 2, b - r / 2, r, r); }; for (const b of S.bots) pt(b, '#ffffff', 1.4); for (const c of S.cli) pt(c, '#c9d6e6', 1.1); for (const s of S.pess) if (s.posto) pt(ondeEsta(s), '#7dff8f', 1.8); for (const d of S.drones) pt(d, '#ff9d2e', 1.4); pt(eu, '#ffd84a', 2.4); if (S.vil && S.vil.est !== 'foge') pt(S.vil, '#ff4d42', 2.6 + Math.sin(S.t * 12));
      } else if (i % 4 === 0) { g.strokeStyle = ordemAtiva() ? '#7dff8f' : NEON; g.lineWidth = 1.2; g.beginPath(); for (let n = 0; n <= 12; n++) g.lineTo(n * L / 12, h * .55 + Math.sin(n * 1.1 + S.t * (ordemAtiva() ? 9 : 3)) * h * .28); g.stroke(); }
      else if (i === 1) for (let n = 0; n < 5; n++) { const v = h * (.3 + .6 * Math.abs(Math.sin(S.t * .8 + n * 1.7))); g.fillStyle = ['#7dff8f', '#ffc52e', '#a98bff'][n % 3]; g.fillRect(2 + n * 4.4, h - v, 3, v); }
      else { g.fillStyle = 'rgba(143,246,255,.35)'; g.fillRect(0, S.t * 9 % h, L, 1.4); for (let n = 0; n < 3; n++) { g.fillStyle = '#ffd84a'; g.fillRect((S.t * 5 + n * 9) % (L + 4) - 3, h - 5, 3, 3); } }
      if (alerta && i !== 2) escreve(g, '!', L / 2, h / 2 - 6, '#ffffff', 1, .5, '#7d1f2a');
    } g.restore();
  });
}
/* cabos no chão, com os dados correndo dentro deles */
const CABOS = { ops: [[38.4, -17.1], [41, -17.1], [41, -16.2], [42.6, -16.2]], fog: [[38.4, -17.1], [40, -17.1], [40, -9.8], [45.8, -9.8], [45.8, -7.4]], mapa: [[34, -14.2], [34, -9.4], [35.6, -9.4], [35.6, -7]] };
function naLinha(v, u) { let t = 0; const d = v.slice(1).map((q, i) => Math.hypot(q[0] - v[i][0], q[1] - v[i][1])); for (const e of d) t += e; let r = u * t; for (let i = 0; i < d.length; i++) { if (r <= d[i]) { const k_ = r / d[i]; return [v[i][0] + (v[i + 1][0] - v[i][0]) * k_, v[i][1] + (v[i + 1][1] - v[i][1]) * k_]; } r -= d[i]; } return v[v.length - 1]; }
const CHAO_C = { dat0: [33.2, -18.8, 39.2, -13, '#35c9ff'], ops: [40.8, -18.8, 48.8, -13.6, '#a98bff'], fog: [41.4, -10.8, 48.8, -2.2, '#ff9d2e'], mapa: [33.2, -9, 38.4, -2.2, '#5f8dff'] };
function desData(bota, gente) {
  const D = S.data, M = artData(), calma = calmo.matches, meioQ = iso(41, -10); if (Math.abs(meioQ[0] - cam.x - W / 2) > W / 2 + 330 || meioQ[1] - cam.y < -250 || meioQ[1] - cam.y > H + 480) return;
  const tem = { dat0: 1, fog: 1, ops: D.ops, mapa: D.mapa }, X = p => cx(p[0]), Y = p => cy(p[1]);
  for (const c in CHAO_C) { const [a, b, e, f, cor] = CHAO_C[c]; g.globalAlpha = tem[c] ? .16 : .05; g.fillStyle = cor; g.beginPath(); [[a, b], [e, b], [e, f], [a, f]].forEach((p, i) => { const q = iso(...p); g[i ? 'lineTo' : 'moveTo'](X(q), Y(q)); }); g.fill(); } g.globalAlpha = 1;
  for (const c in CABOS) { const v = CABOS[c], on = tem[c] && !parou('dat0'); for (const [cor, l] of [['#1a2238', 5], [on ? '#2f6f78' : '#39435f', 2]]) { g.strokeStyle = cor; g.lineWidth = l; g.lineJoin = 'round'; g.beginPath(); v.forEach((p, i) => { const q = iso(...p); g[i ? 'lineTo' : 'moveTo'](X(q), Y(q)); }); g.stroke(); } if (on) for (let i = 0; i < 4; i++) { const q = iso(...naLinha(v, calma ? (i + .5) / 4 : (S.t * .16 + i / 4) % 1)); elipse(X(q), Y(q), 3, '#7dffc0'); } }
  for (const p of pulsoD) if (CABOS[p.para]) { const q = iso(...naLinha(CABOS[p.para], 1 - p.t)); elipse(X(q), Y(q), 7, '#ffffff', .8); }
  /* servidores: as luzes correm mais rápido quando a bandeja tem lugar */
  const dOn = !parou('dat0'), rapido = D.est < DAT.cabe; DAT.racks.forEach(([x, y], i) => bota(x + y + 1, () => { const u = acende('dat0', i * .12), q = iso(x, y), on = dOn && u > .4; poe(seParou('dat0', M.rack[on ? 1 : 0]), q[0] - cam.x, q[1] - cam.y - Math.sin(u * Math.PI) * 4); if (on) for (let n = 0; n < 14; n++) { const a = rui(Math.floor(S.t * (calma ? 0 : rapido ? 7 : 2)) + n * 5, i * 9 + 3); if (a < .42) continue; const z = 6.4 + (n % 7) * 4.6, r = n < 7 ? iso(x + .24 + (a * 5 % .5), y + .97, z) : iso(x + .97, y + .3 + (a * 5 % .5), z); g.fillStyle = ['#35e6f2', '#7dff8f', '#ffc52e'][a * 37 % 3 | 0]; g.fillRect(X(r), Y(r), 2.4, 1.5); } }));
  bota(DAT.bandeja.x + DAT.bandeja.y + 1.6, () => { const q = iso(DAT.bandeja.x, DAT.bandeja.y); poe(seParou('dat0', M.band[dOn ? 1 : 0]), q[0] - cam.x, q[1] - cam.y); for (let i = 0; i < D.est; i++) { const r = iso(...lugarDado(i)); poe(A.dado, r[0] - cam.x, r[1] - cam.y - (calma ? 0 : Math.sin(S.t * 3 + i) * 1)); } });
  /* operações */
  const oOn = D.ops && !parou('ops'); bota(23.4, () => desTelas(oOn)); if (D.ops) bota(VIGIA.x + VIGIA.y, gente({ x: VIGIA.x, y: VIGIA.y, face: VIGIA.face, esp: VIGIA.esp, passo: (VIGIA.passo | 0) % 4 }, genteVig(), 0));
  bota(DAT.mesa.x + DAT.mesa.y + 2.45, () => { const q = iso(DAT.mesa.x, DAT.mesa.y); poe(seParou('ops', M.mesa[D.ops ? 1 : 0]), q[0] - cam.x, q[1] - cam.y); for (let i = 0; i < D.mesa; i++) { const r = iso(DAT.mesa.x + .5 + i * .6, DAT.mesa.y + .7, 13); poe(A.dado, r[0] - cam.x, r[1] - cam.y); } });
  /* foguetes */
  const [bx, by] = DAT.base, V = NAVE, m = V.est ? V.modelo : modeloF(), e = 1.15; bota(bx + by - 1.4, () => { const q = iso(bx, by); poe(seParou('fog', M.base), q[0] - cam.x, q[1] - cam.y); });
  bota(bx + by + .1, () => {
    const q = iso(bx, by), x = X(q), t = V.est === 'conta' && !calma ? Math.sin(S.t * 60) * .8 : 0; let y = Y(q) - 3 - V.z; if (V.est === 'conta') { for (let i = 0; i < 6; i++) circ(x + Math.sin(i * 2.4 + S.t * 9) * (12 + V.t * 9), Y(q) - 2 + Math.cos(i * 3) * 5, 4 + V.t * 2.4, '#ffffff', .55); }
    if (V.est === 'sobe') { elipse(x, Y(q), 14, '#261832', .2); fogoF(x, y, e * (.8 + m * .15)); desFoguete(g, x, y, m, e); }
    else if (V.est === 'cai') { if (V.tipo === 1) { const b = Math.sin(V.t * 3) * 10; for (const a of [-13, 0, 13]) { g.strokeStyle = '#eef2f8'; g.lineWidth = .8; g.beginPath(); g.moveTo(x + b, y - 30); g.lineTo(x + b + a, y - 58); g.stroke(); } g.fillStyle = '#ff9d2e'; g.beginPath(); g.arc(x + b, y - 56, 16, Math.PI, 0); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + b, y - 56, 6, 16, 0, Math.PI, 0); g.fill(); desFoguete(g, x + b, y, m, e); } else if (V.tipo === 2) { g.save(); g.translate(x + Math.sin(V.t * 9) * 14, y - 18); g.rotate(V.t * 11); desFoguete(g, 0, 18, m, e); g.restore(); } }
    else desFoguete(g, x + t, y, parou('fog') ? 0 : m, e);
    /* o tanque ao lado enche a cada dado */
    if (V.est !== 'sobe' && V.est !== 'cai') { const r = iso(bx - 1.9, by + .6), h = 30, u = V.est ? 1 : D.tan / custoT(); placaR(g, X(r) - 5, Y(r) - h - 5, 10, h + 7, 2, '#26314f'); g.fillStyle = '#0f1628'; g.fillRect(X(r) - 3, Y(r) - h - 2, 6, h); g.fillStyle = u >= 1 && (S.t * 6 | 0) % 2 ? '#ffffff' : '#3fe08f'; g.fillRect(X(r) - 3, Y(r) - 2 - h * u, 6, h * u); }
  });
  bota(46.3 - 10.4 + 1.6, () => { const q = iso(46.3, -10.4); poe(M.banc, q[0] - cam.x, q[1] - cam.y); }); bota(PESQ.x + PESQ.y, PESQ.usa > 0 ? comFerr({ x: PESQ.x, y: PESQ.y, face: PESQ.face, esp: PESQ.esp, passo: 0 }, gentePesq(), 'fabrica', 0, vai01(S.t, .5)) : gente({ x: PESQ.x, y: PESQ.y, face: PESQ.face, esp: PESQ.esp, passo: (PESQ.passo | 0) % 4 }, gentePesq(), 0));
  /* mapa das estrelas: as paradas da viagem sobem em arco; as que já passaram ficam acesas */
  const [mx, my] = DAT.mapa; bota(mx + my + .3, () => {
    const q = iso(mx, my), x = X(q), y = Y(q); poe(M.mapa[D.mapa ? 1 : 0], q[0] - cam.x, q[1] - cam.y); const u = D.mapa ? acende('mapa') : 0; if (!u) return; const f = g.createLinearGradient(0, y - 90, 0, y); f.addColorStop(0, 'rgba(95,160,255,0)'); f.addColorStop(1, 'rgba(95,230,255,.4)'); g.globalAlpha = u; tri(g, [[x - 46, y - 92], [x + 46, y - 92], [x + 20, y - 4], [x - 20, y - 4]], f);
    const P = PARADAS.map((_, i) => [x - 30 + i * 15, y - 22 - i * 15 + (calma ? 0 : Math.sin(S.t * 1.6 + i) * 1.6)]); g.strokeStyle = '#8ff6ff'; g.lineWidth = 1.2; g.setLineDash([2.5, 3]); g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); g.setLineDash([]);
    PARADAS.forEach((_, i) => { const [a, b] = P[i], ok = passouP(i); g.globalAlpha = u * (ok ? 1 : .5); if (i === 0) { for (const [d, r] of [[-4, 3.4], [0, 4.8], [4.4, 3.2]]) disco(g, a + d, b, r, ok ? '#ffffff' : '#8fb4d8', r * .8); } else bola(g, a, b, [0, 5, 6.6, 6, 6.6][i], ok || i > 2 ? ['', '#7dc8ff', '#3fa9e0', '#c9ced9', '#e8704a'][i] : '#7f9cc4'); if (i === 2 && ok) { disco(g, a - 1.6, b - 1, 2.6, '#58d08a', 1.8); for (let s = 0; s < Math.min(6, D.testes - VOOS.length + 1); s++) { const w = S.t * 1.4 + s * 1.05; disco(g, a + Math.cos(w) * 11, b + Math.sin(w) * 4, 1.4, '#ffd84a'); } } if (i > 2 && !ok) cadeado(g, a, b, .42, '#ffc52e'); }); g.globalAlpha = 1;
  });
}
function rotulosData() {
  const D = S.data, conta = (z, s, ic, cor) => { const p = meioDe(z), q = iso(p.x, p.y, 26); rot(cx(q[0]), cy(q[1]), () => { const b = balao(0, 0, 27 + larg(s), 21, cor); icone(ic, b[0] + 11, b[1] + 11); escreve(g, s, b[0] + 21, b[1] + 4.5, TINTA); }, MIUDO); };
  if (!NAVE.est && !parou('fog') && estaEm('data')) conta(DAT.fog, D.tan >= custoT() ? 'Lançar!' : D.tan + '/' + custoT(), D.tan >= custoT() ? 'foguete' : 'dados', D.tan >= custoT() ? '#ffd84a' : '#ffffff');
  if (D.ops && !parou('ops') && dist(eu, meioDe(DAT.ops)) < 6) conta(DAT.ops, ordemAtiva() ? Math.ceil(ordemT - S.t) + ' s' : D.mesa + '/' + DAT.ordem, ordemAtiva() ? 'equipe' : 'dados', ordemAtiva() ? '#b8ffc4' : '#ffffff');
  if (VIGIA.fala > 0 && D.ops) { const q = iso(VIGIA.x, VIGIA.y, 66); rot(cx(q[0]), cy(q[1]), () => { const s = S.pess.some(p => p.posto) ? 'Todos em dobro!' : 'Cadê a equipe?', b = balao(0, 0, larg(s) + 14, 20, '#d9c9ff'); escreve(g, s, b[0] + 7, b[1] + 4, TINTA); }); }
  if (D.mapa && dist(eu, { x: DAT.mapa[0], y: DAT.mapa[1] }) < 3.6) { const p = PARADAS.find((q, i) => !passouP(i)), q = iso(...DAT.mapa, 108); rot(cx(q[0]), cy(q[1]), () => { const s = 'Próxima parada: ' + p[0], b = balao(0, 0, larg(s) + 14, 20, '#bfe0ff'); escreve(g, s, b[0] + 7, b[1] + 4, TINTA); }); }
}
/* dados na mão, por cima da cabeça */
function desDadosMao() { const n = S.data.leva, q = iso(eu.x, eu.y); for (let i = 0; i < n; i++) { const L = i / 4 | 0, m = Math.min(4, n - L * 4); poe(A.dado, cx(q[0]) + (i % 4 - (m - 1) / 2) * 10, cy(q[1]) - 60 - (S.leva || S.pint ? 14 : 0) - (S.bat ? 20 : 0) - L * 9 - (calmo.matches ? 0 : Math.sin(S.t * 4 + i) * 1.2)); } }
