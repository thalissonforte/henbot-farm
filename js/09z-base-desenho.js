/* Henbot Farm — desenho da base lunar: vacas, curral, equipe e visitantes. */
'use strict';
/* vaca em ponto grande, olhando para a direita. [corpo, manchas, focinho, chifre] */
const PELO = [['#f4f6fb', '#39405c', '#e0c3a0', '#c9b48a'], ['#c98a4b', '#a86b32', '#f0dcc0', '#f1e6c8'], ['#3b4160', '#f4f6fb', '#b9bfd6', '#e8dfc4'], ['#ffc936', '#ffe98a', '#fff3c4', '#ffffff'], ['#4b3aa8', '#8ff6ff', '#a98bff', '#ffe27a'],
  ['#6b3f26', '#3f2415', '#e8c9a8', '#f4e4c8'], ['#8fe6c4', '#4a2f22', '#dffbef', '#f4f6fb'], ['#ffc21f', '#3a2a1a', '#fff0c0', '#3a2a1a'], ['#a9ecff', '#4fb4e8', '#eefcff', '#59e6ff'], ['#1d2440', '#35e6f2', '#46507c', '#7dff8f'], ['#c9ced9', '#8f96a8', '#eef0f6', '#8f96a8'], ['#fff3b0', '#ff9d2e', '#ffffff', '#ffc52e']];
/* o que cada vaca nascida na fusão tem no corpo */
function pintaPelo(t, tp, m) {
  if (tp === 5) { t.re(3, 5, 17, 3, m); for (const [a, n] of [[4, 3], [8, 5], [12, 2], [16, 4]]) t.re(a, 8, 2, n, m); for (const [a, b, k_] of [[5, 6, '#ffffff'], [9, 5, '#ffc936'], [13, 6, '#7dffc0'], [17, 5, '#ffffff'], [8, 9, '#ff9d2e']]) t.re(a, b, 2, 1, k_); }
  if (tp === 6) for (const [a, b] of [[5, 6], [9, 9], [12, 6], [15, 10], [6, 11], [17, 7]]) t.re(a, b, 2, 2, m);
  if (tp === 7) { for (const a of [5, 10, 15]) t.re(a, 5, 2.5, 10, m); t.re(6, 1, 5, 4, '#dff6ff'); t.re(11, 0, 5, 5, '#ffffff'); }
  if (tp === 8) { t.po([[4, 5], [7, 0], [10, 5]], '#dffaff'); t.po([[9, 5], [13, 1], [16, 5]], '#59e6ff'); t.po([[5, 14], [9, 6], [12, 14]], m); t.po([[12, 12], [15, 6], [18, 13]], '#dffaff'); }
  if (tp === 9) { t.re(3, 5, 17, 1, m); t.re(3, 13, 17, 1, '#b983ff'); t.re(6, 8, 9, 1, '#7dff8f'); t.re(14, 8, 1, 4, '#7dff8f'); t.re(8, 11, 7, 1, m); }
  if (tp === 10) for (const [a, b, w] of [[5, 6, 4], [12, 9, 5], [7, 11, 3], [16, 6, 3]]) { t.re(a, b, w, w - 1, m); t.re(a, b, w, 1, '#6b7389'); }
  if (tp === 11) { t.re(4, 3, 14, 2, '#ff6b5a'); t.re(3, 5, 17, 2, m); t.re(3, 12, 17, 2, '#59e6ff'); t.re(10, 7, 2, 5, '#ffffff'); t.re(8, 8.5, 6, 2, '#ffffff'); }
}
const pintaVaca = (tp, q) => pintaSer(27, 21, t => {
  const [c, m, f, h] = PELO[tp], e = esc(c, .2); for (const [a, n] of [[5, q], [9, 1 - q], [15, q], [19, 1 - q]]) { t.re(a, 14, 3, 6 - n, a % 2 && a > 6 ? e : c); t.re(a, 18 - n, 3, 2, '#2a2d40'); } t.re(1, 6, 2, 8, e); t.re(0, 13, 3, 3, m); t.re(3, 5, 17, 10, c); t.re(3, 13, 17, 2, e); t.re(9, 15, 4, 1, f);
  if (tp === 2) t.re(8, 5, 6, 10, m); else if (tp === 4) for (const [a, b] of [[5, 7], [9, 11], [12, 6], [15, 10], [7, 13], [17, 7]]) t.re(a, b, 1.6, 1.6, m); else if (tp > 4) pintaPelo(t, tp, m); else { t.re(5, 5, 5, 4, m); t.re(12, 8, 5, 5, m); t.re(4, 11, 3, 2, m); }
  t.re(18, 1, 8, 10, c); t.re(18, 8, 8, 4, f); t.re(17, 0, 2, 2, h); t.re(24, 0, 2, 2, h); t.re(16, 3, 2, 2, e); const o = tp === 9 ? '#7dff8f' : '#1c1a30'; t.re(20, 4, 2, 3, o); t.re(24, 4, 2, 3, o); t.re(20, 4, 1, 1, '#ffffff'); t.re(24, 4, 1, 1, '#ffffff'); t.re(20, 9, 1, 1, '#5b4a3a'); t.re(23, 9, 1, 1, '#5b4a3a');
  if (tp === 9) t.re(18, 1, 8, 1, m); if (tp === 11) t.re(19, 0, 6, 1, '#ffc52e');
});
const figVaca = (tp, q) => PXL['v' + tp + q] || (PXL['v' + tp + q] = pintaVaca(tp, q));
function desVaca(tp, X, Y, q = 0, esp = 1, cap = 0, gira = 0, e = 1.6) { const c = figVaca(tp, q), w = 29 * e, h = 23 * e; g.save(); g.translate(X, Y); if (gira) { g.translate(0, -14); g.rotate(gira); g.translate(0, 14); } if (!esp) g.scale(-1, 1); g.imageSmoothingEnabled = false; g.drawImage(c, -w / 2, -h + 3, w, h); if (cap) { g.fillStyle = 'rgba(170,235,255,.28)'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.arc(12 * e / 1.6 + 1, -24 * e / 1.6, 13, 0, 7); g.fill(); g.stroke(); placaR(g, 4, -13, 18, 3.2, 1.4, '#ff9d2e'); } g.restore(); }
/* ícones das partes da base */
Object.assign(ICL, { disco: (x, y) => { g.save(); g.translate(x, y + 2); g.scale(.25, .25); desPires(0, 6, 0, -1); g.restore(); }, foto: (x, y) => { placaR(g, x - 9, y - 5.500, 18, 12.500, 2.500, '#1c1a30'); placaR(g, x - 7.700, y - 4.200, 15.400, 10, 1.600, '#eef2f8'); placaR(g, x - 3, y - 8, 6, 4, 1, '#ff9d2e'); disco(g, x, y + .8, 4, '#5b4bc4', 4); disco(g, x, y + .8, 2, '#171536', 2); }, ingresso: (x, y) => { g.save(); g.translate(x, y); g.rotate(-.25); placaR(g, -8, -5, 16, 10, 1.5, '#ffc52e'); g.fillStyle = '#fff3c4'; g.fillRect(-6, -3, 8.500, 6); g.fillStyle = '#b87a12'; for (const a of [-3.500, -.6, 2.300]) g.fillRect(4, a, 1.200, 1.600); g.restore(); desCristal(x - 1.500, y + 1.600, .38); } });
TRAJES.forEach((_, i) => { ICL['trip' + i] = (x, y) => desTripulante(i, x, y + 9, .34); });
VACAS.forEach((_, i) => { ICL['vaca' + i] = (x, y) => desVaca(i, x, y + 6.500, 0, 1, 0, 0, .66); });
/* ---------- a praça: aparece inteira com a base, junto com o resto da Lua daquele lado. o que está fechado fica apagado ---------- */
const chaoAgora = () => { if (!S.lunar.base) return LU.chao; const f = temF(), u = 1 - Math.pow(1 - (f ? cresceF() : BL.cresce), 3), A_ = f ? LB.chao : LU.chao, B = f ? FZ.chao : LB.chao; return { x: A_.x + (B.x - A_.x) * u, y: A_.y + (B.y - A_.y) * u, r: A_.r + (B.r - A_.r) * u }; };
const quadL = (x, y, w, h, c) => tri(g, [PL(x, y), PL(x + w, y), PL(x + w, y + h), PL(x, y + h)], c), rodaL = ([x, y], r, c, z = 0) => { const [X, Y] = PL(x, y, z); disco(g, X, Y, r * LARG, c, r * LARG / 2); };
function fatiaL(a, b, r, R_, cor) { const n = Math.max(6, Math.round((b - a) / 4)), P = []; for (let i = 0; i <= n; i++) P.push(PL(...naPraca(a + (b - a) * i / n, R_))); for (let i = n; i >= 0; i--) P.push(PL(...naPraca(a + (b - a) * i / n, r))); tri(g, P, cor); }
function chaoBase() {
  if (!S.lunar.base) return; const B = LB, L = S.lunar, C = B.c, calma = calmo.matches, u = 1 - Math.pow(1 - BL.cresce, 3), P = B.pas;
  rodaL(C, (B.R + .7) * u, 'rgba(38,24,50,.28)'); rodaL(C, (B.R + .35) * u, '#8a7bea'); rodaL(C, B.R * u, '#1a1d3b'); if (u < .98) { quadL(P[0], P[1], (P[2] - P[0]) * u, P[3] - P[1], '#aeb6cf'); return; }
  for (const f in B.fatias) { const [a, b, cor] = B.fatias[f], on = abertaF(f), v = on ? 1 - Math.pow(1 - (BL.cres[B.fatias[f][3]] ?? 1), 3) : 1; fatiaL(a + .7, b - .7, B.r + .35, B.R - .35, on ? '#a98bff' : '#343a66'); fatiaL(a + 1, b - 1, B.r + .5, B.R - .5, on && v === 1 ? cor : '#232747'); if (on && v < 1) fatiaL(a + 1, b - 1, B.r + .5, B.r + .5 + (B.R - B.r - 1) * v, cor); }
  chaoFusao();
  /* o meio livre, com um anel de luz, e a passarela que vem do quintal */
  rodaL(C, B.r, '#59e6ff'); rodaL(C, B.r - .22, '#2b2f52'); rodaL(C, 2.1, '#3a4070'); quadL(P[0], P[1] - .14, P[2] - P[0], P[3] - P[1] + .28, '#59e6ff'); quadL(P[0], P[1], P[2] - P[0], P[3] - P[1], '#aeb6cf'); g.strokeStyle = 'rgba(90,100,150,.35)'; g.lineWidth = 1; g.beginPath(); for (let x = P[0] + 1.5; x < P[2]; x += 1.5) { g.moveTo(...PL(x, P[1])); g.lineTo(...PL(x, P[3])); } g.stroke();
  const c = calma ? 1 : BL.t * 3; for (let i = 0; i < 13; i++) for (const v of [P[1] + .25, P[3] - .25]) { const [X, Y] = PL(P[0] + .7 + i * 1.5, v); disco(g, X, Y, 2.200, (i + 100 - (c | 0) % 4) % 4 ? '#7d86b0' : '#ffffff', 1.200); }
  { const [X, Y] = PL(...B.disco); disco(g, X, Y, 46, '#20233f', 23); disco(g, X, Y, 41, '#59e6ff', 20.5); disco(g, X, Y, 38, '#2b2f52', 19); if (temA(0)) { const [a, b] = PL(...B.piloto), q = BL.glub, f = lim(q.t / (valL('lglub') / 2), 0, 1); disco(g, a, b, 28, '#20233f', 14); g.fillStyle = q.est ? '#ffc936' : '#4fd3a2'; g.beginPath(); g.moveTo(a, b); g.ellipse(a, b, 28, 14, 0, -1.5708, -1.5708 + 6.2832 * f); g.closePath(); g.fill(); disco(g, a, b, 23.5, '#2b2f52', 11.7); } }
  /* o palco da foto, as marcas da fila e onde o disco dos visitantes pousa a luz */
  { const [a, b] = PL(...B.palco); disco(g, a, b + 3, 41, '#20233f', 20.500); disco(g, a, b, 40, '#ffc936', 20); disco(g, a, b, 36, '#5b4bc4', 18); const [p, q] = PL(...B.pose); disco(g, p, q, 17, '#ffc936', 8.500); disco(g, p, q, 14, '#5b4bc4', 7); for (let i = 0; i < 2; i++) { const [m, n] = PL(B.fila[0], B.fila[1] + i * 1.35); disco(g, m, n, 11, 'rgba(255,255,255,.28)', 5.500); disco(g, m, n, 8.500, B.fatias.fotos[2], 4.200); } const [m, n] = PL(...B.desce); disco(g, m, n, 27, 'rgba(12,12,34,.25)', 13); disco(g, m, n, 21, 'rgba(255,226,122,.35)', 10); }
  chaoLeite();
  /* o pasto redondo */
  const r = raioC(); rodaL(B.pen, r, '#3d8460'); rodaL(B.pen, r - .12, '#4f9d74'); for (let i = 0; i < (L.curral ? 40 : 20); i++) { const a = rui(i, 81) * 6.283, d = Math.sqrt(rui(i, 82)) * (r - .4), [q, s] = PL(B.pen[0] + Math.cos(a) * d, B.pen[1] + Math.sin(a) * d); g.fillStyle = '#7cc88f'; g.fillRect(q, s - 3, 1.500, 4); g.fillRect(q + 2.400, s - 2, 1.500, 3); }
}
function zonasBase(zona, pisca) {
  const L = S.lunar; if (!L.base) return; chaoZona(LB.pad, LANCA.t ? '#2a2140' : '#7dffc0', '#ffffff', LANCA.t ? LANCA.t / LANCA.dura : 1); marca(LB.pad, 'vaca0', .95); if (!temA(3)) zona(LB.camera, BL.tur.some(c => c.fase === 1), L.turistas < 3 && pisca ? '#ffe9a0' : '#ffc936', 'foto');
}
/* ---------- construções ---------- */
/* a cerca do pasto, em volta: a parte de trás fica atrás das vacas */
function cercaCurral(bota) { const n = S.lunar.curral ? 22 : 16, r = raioC(), P = i => [LB.pen[0] + Math.cos(i * 6.2832 / n) * r, LB.pen[1] + Math.sin(i * 6.2832 / n) * r]; for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1); bota((p[0] + p[1] + q[0] + q[1]) / 2, () => { for (const [z, cor] of [[6, '#8c98ad'], [12, '#7dffc0']]) { g.strokeStyle = cor; g.lineWidth = 2; g.beginPath(); g.moveTo(...PL(...p, z)); g.lineTo(...PL(...q, z)); g.stroke(); } const [X, Y] = PL(...p); g.fillStyle = '#eef2f8'; g.fillRect(X - 1.700, Y - 15, 3.400, 16); }); } }
/* fatia fechada: um holograma do que vai ter ali, com um cadeado. a próxima da vez brilha mais */
function desHolo(f, partes, x, y, l, alto) {
  const [X, Y] = PL(x, y), p = placasL.find(q => q.ve()), vez = !!p && p.id === LB.fatias[f][3], t = calmo.matches ? 0 : BL.t; const q = g.createLinearGradient(0, Y - alto, 0, Y); q.addColorStop(0, 'rgba(89,230,255,0)'); q.addColorStop(1, 'rgba(89,230,255,' + (vez ? .3 : .16) + ')'); disco(g, X, Y, l + 4, vez ? '#59e6ff' : '#3f5a8a', (l + 4) / 2); disco(g, X, Y, l, '#1a2146', l / 2);
  g.save(); g.globalAlpha = (vez ? .62 : .4) + Math.sin(t * 2.4) * .05; for (const f_ of partes) f_(); g.restore(); g.fillStyle = q; g.beginPath(); g.moveTo(X - l, Y); g.lineTo(X - l * .8, Y - alto); g.lineTo(X + l * .8, Y - alto); g.lineTo(X + l, Y); g.ellipse(X, Y, l, l / 2, 0, 0, Math.PI); g.closePath(); g.fill();
  g.fillStyle = 'rgba(143,246,255,' + (vez ? .3 : .17) + ')'; for (let i = 0; i < alto; i += 7) { const v = (i + t * 9) % alto, w = l * (1 - .2 * v / alto); g.fillRect(X - w, Y - v, w * 2, 1.200); } if (!vez) { g.save(); g.translate(X, Y + 4); g.scale(1.1 * LT, 1.1 * LT); icone('cadeado', 0, 0); g.restore(); }
}
/* o fundo da foto: um painel com a Terra e as estrelas, e o preço no letreiro */
function desFundo() {
  const p = (u, z) => PL(LB.palco[0] - 1.6 + u, LB.palco[1] - 1.8, z), q = (a, b, c, d, cor) => tri(g, [p(a, b), p(c, b), p(c, d), p(a, d)], cor); for (const u of [.2, 5.4]) q(u, 0, u + .2, 80, '#5b677f'); q(0, 8, 5.8, 62, '#ffc936'); q(.15, 10, 5.65, 60, '#171a45'); for (let i = 0; i < 16; i++) { const [X, Y] = p(.4 + rui(i, 91) * 5, 14 + rui(i, 92) * 42); g.fillStyle = '#ffffff'; g.fillRect(X, Y, 1.600, 1.600); }
  { const [X, Y] = p(1.1, 48); disco(g, X, Y, 8, '#2f8fe0', 8); disco(g, X - 2, Y - 1, 3.500, '#5fd08a', 3); disco(g, X + 3.500, Y + 3, 2.500, '#5fd08a', 2); } q(.9, 66, 4.9, 84, '#171536'); q(1, 67, 4.8, 83, '#ffc936');
  const [X, Y] = p(2.9, 75); g.save(); g.translate(X, Y); g.transform(1, .5, 0, 1, 0, 0); ICL.foto(-18, 0); desCristal(1, 5, .5); escreve(g, dinheiro(pagaT()), 7, -5, '#171536', .85, 0); g.restore();
}
function desCamera() {
  const [X, Y] = PL(LB.palco[0] + .5, LB.palco[1] + 2.7), t = BL.foto; for (const a of [-9, 9, 1]) tubo(g, X, Y - 24, X + a, Y + (a === 1 ? 4 : 0), 2.400, '#39405c'); placaR(g, X - 11, Y - 38, 22, 15, 3, '#1c1a30'); placaR(g, X - 9.500, Y - 36.500, 19, 12, 2, '#eef2f8'); disco(g, X, Y - 31, 5, '#5b4bc4', 5); disco(g, X, Y - 31, 2.600, '#171536', 2.600); placaR(g, X - 4, Y - 42, 8, 5, 1.500, BL.flash > .2 ? '#ffffff' : '#ff9d2e');
  if (t > 0) { g.lineWidth = 4; g.strokeStyle = '#171536'; g.beginPath(); g.arc(X, Y - 54, 8, 0, 7); g.stroke(); g.lineWidth = 2.600; g.strokeStyle = '#ffd84a'; g.beginPath(); g.arc(X, Y - 54, 8, -1.5708, -1.5708 + 6.2832 * t); g.stroke(); }
}
/* a foto que o alienígena leva: ele e a vaca */
function desFoto(X, Y, s, tp) { placaR(g, X - 14, Y - 21, 28, 23, 1.500, '#1c1a30'); placaR(g, X - 12.500, Y - 19.500, 25, 20, 1, '#ffffff'); g.fillStyle = '#2f8fc0'; g.fillRect(X - 10.500, Y - 17.500, 21, 13.500); desAlien(s, X - 5, Y - 4, 0, .36); desVaca(tp, X + 4, Y - 5, 0, 0, 0, 0, .42); }
/* ---------- tudo que tem altura na base ---------- */
function cenaBase(bota, ve, som_) {
  const L = S.lunar; if (!L.base) return; const calma = calmo.matches, trip = (i, x, y, ex, esp, q) => ve(x, y) && bota(x + y, () => { const [X, Y] = PL(x, y), p = calma ? 0 : Math.abs(Math.sin(BL.t * 3 + i)) * 2; som_(X, Y, 11); desTripulante(i, X, Y - p, 1, esp, q && q.anda && !calma ? (BL.t * 8 | 0) % 4 : 0); if (ex) ex(X, Y - p); });
  /* a mureta de luz, só na metade de trás do círculo */
  if (BL.cresce === 1) for (let a = 180; a < 360; a += 6) { const p = naPraca(a, LB.R), q = naPraca(a + 6, LB.R); if (ve(...p) && !(noVao(...p) || noVao(...q) || temF() && naVia(...p, .6))) bota(p[0] + p[1] - .2, () => { tri(g, [PL(...p), PL(...q), PL(...q, 9), PL(...p, 9)], '#4d4690'); g.strokeStyle = '#a98bff'; g.lineWidth = 2; g.beginPath(); g.moveTo(...PL(...p, 9)); g.lineTo(...PL(...q, 9)); g.stroke(); }); }
  if (ve(...LB.disco, 110) && !ABD.on) bota(LB.disco[0] + LB.disco[1], () => { const [X, Y] = PL(...LB.disco); desPires(X, Y - 24 + (calma ? 0 : Math.sin(BL.t * 2) * 2), BL.t, -1, 1.1); });
  if (temA(0)) { const q = BL.glub, d = valL('lglub'), u = !q.est ? 0 : q.t < 1.4 ? q.t / 1.4 : lim((d / 2 - q.t) / 1.5, 0, 1); if (!q.est) trip(0, ...LB.ravi, null, false); if (u < 1) bota(LB.piloto[0] + LB.piloto[1], () => { const [X, Y] = PL(...LB.piloto); desPires(X - u * 50, Y - 18 - u * u * 420, BL.t, q.est ? 'nave' : -1, .72); }); }
  cercaCurral(bota); for (const v of BL.vac) if (ve(v.x, v.y)) bota(v.x + v.y, () => { const [X, Y] = PL(v.x, v.y, Math.min(v.z, 400) + (v.i < L.ord ? 7 + Math.sin((v.pula || 0) * 3.14) * 22 : 0)), a = v.segue ? (v.anda ? (BL.t * 8 | 0) % 2 : 0) : v.em ? (Math.sin(v.t * .9 + v.i * 2) > .82 ? (v.t * 5 | 0) % 2 : 0) : (v.t * 8 | 0) % 2; if (v.z < 60) { const s = PL(v.x, v.y); som_(...s, 16); } g.globalAlpha = v.z > 46 ? 0 : v.z > 34 ? (46 - v.z) / 12 : 1; if (VACAS[v.tp].r > 1) brilhoL(X, Y - 14, 30, calma ? .35 : .35 + Math.sin(v.t * 2) * .12); desVaca(v.tp, X, Y - (v.em || v.z || calma || v.segue && !v.anda ? 0 : Math.abs(Math.sin(v.t * 9)) * 4), a, v.esp, 1); g.globalAlpha = 1; });
  if (BL.cresce === 1) { if (!L.leiteria && ve(...LO.car, 160)) bota(LO.car[0] + LO.car[1], () => desHolo('leiteria', [() => rodaL(LO.car, 2.6, '#eef2f8', 5), () => { const [X, Y] = PL(...LO.car, 6); desTanque(X, Y, .6); }], ...LO.car, 72, 96)); }
  /* quem já trabalha aqui */
  if (temA(1)) { const q = BL.bre; trip(1, q.x, q.y, q.faz ? (X, Y) => { const m = calma ? 0 : Math.sin(BL.t * 7) * 5; tubo(g, X + 8, Y - 16, X + 17 + m, Y - 24, 3, '#c98a4b'); placaR(g, X + 12 + m, Y - 28, 12, 5, 1, '#ffffff'); for (let i = 0; i < 3; i++) { const u = calma ? .5 : (BL.t * .8 + i / 3) % 1; circ(X + 12 + i * 8, Y - 32 - u * 16, 2, '#ffe27a', 1 - u); } } : null, q.esp, q); } if (temA(3)) trip(3, 28, 7.500, null, true); if (temA(2)) trip(2, 36.200, 3.200, (X, Y) => { tubo(g, X + 20, Y - 12, X + 20, Y - 40, 1.800, '#eef2f8'); tri(g, [[X + 20, Y - 40], [X + 34, Y - 35], [X + 20, Y - 30]], '#ffc936'); }); if (temA(4) && BL.ica.onde) trip(4, BL.ica.x, BL.ica.y, (X, Y) => { placaR(g, X - 21, Y - 26, 9, 13, 1, '#ffffff'); g.fillStyle = '#59e6ff'; g.fillRect(X - 19, Y - 23, 5, 1.500); g.fillRect(X - 19, Y - 20, 5, 1.500); }, BL.ica.esp, BL.ica);
  /* estúdio: fundo atrás, câmera na frente, disco que traz a fila */
  bota(LB.palco[0] + LB.palco[1] - 2, desFundo); bota(LB.palco[0] + LB.palco[1] + 3.2, desCamera);
  { const [x, y] = LB.desce, [X, Y] = PL(x, y), on = BL.tur.some(c => c.z > 0 && !c.fase); if (ve(x, y, 90)) bota(x + y + .8, () => { const v = Y - 54 + (calma ? 0 : Math.sin(BL.t * 2 + 2) * 2.500); if (on) { const q = g.createLinearGradient(0, v, 0, Y); q.addColorStop(0, 'rgba(255,240,180,.6)'); q.addColorStop(1, 'rgba(255,226,122,.15)'); tri(g, [[X - 13, v + 5], [X + 13, v + 5], [X + 24, Y + 2], [X - 24, Y + 2]], q); } desPires(X, v, BL.t, 4); }); }
  for (const c of BL.tur) if (ve(c.x, c.y)) bota(c.x + c.y, () => { const [X, Y] = PL(c.x, c.y, c.z), p = c.anda && !calma ? Math.abs(Math.sin(c.t * 9)) * 4 : 0, alto = MOLDE[c.s][1] * 1.6; if (!c.z) som_(X, Y, 11); if (c.fase === 3) { const [p, q] = PL(c.x, c.y), f = g.createLinearGradient(0, q - 130, 0, q); f.addColorStop(0, 'rgba(255,240,180,0)'); f.addColorStop(1, 'rgba(255,226,122,.5)'); tri(g, [[p - 17, q - 130], [p + 17, q - 130], [p + 17, q + 3], [p - 17, q + 3]], f); } g.globalAlpha = c.z > 30 ? lim((46 - c.z) / 16, 0, 1) : 1; desAlien(c.s, X, Y - p, c.anda ? (c.t * 7 | 0) % 2 : 0); if (c.fase > 1) desFoto(X, Y - p - alto - 5, c.s, c.foto); g.globalAlpha = 1; });
  if (BL.flash > 0) bota(LB.camera.x + LB.camera.y + .800, () => { const [X, Y] = PL(LB.palco[0] + 1.2, LB.palco[1], 14); brilhoL(X, Y, 90, BL.flash * (calma ? .35 : .9)); });
}
function rotulosBase(bal) {
  const L = S.lunar; if (!L.base) return; rotulosLeite(bal); rotulosFus(bal); const z = meioDe(LB.pad); if (dist(z, EL) < 4 && L.abd) { const [X, Y] = PL(z.x, z.y, LANCA.t ? 74 : 16); bal(X, Y, LANCA.t ? 'Partindo...' : 'Buscar vacas', '', LANCA.t ? '#ffd84a' : '#ffffff'); }
  if (temA(0)) { const q = BL.glub, [X, Y] = PL(...LB.piloto, q.est ? 22 : 62); bal(X, Y, (q.est ? 'Buscando vaca: ' : 'Próxima busca: ') + faltaP() + ' s', '', q.est ? '#ffd84a' : '#ffffff', .85); }
  { const c = BL.tur.find(c => c.fase === 1) || BL.tur.find(c => c.fase === 0 && !c.z); if (c && L.vacas.length) { const [X, Y] = PL(c.x, c.y, MOLDE[c.s][1] * 1.6 + 8); bal(X, Y, '1', 'foto', '#ffffff', MIUDO); } }
  if (dist(EL, { x: LB.pen[0], y: LB.pen[1] }) < 9) { const r = raioC() * .7071, [X, Y] = PL(LB.pen[0] - r, LB.pen[1] - r, 30); bal(X, Y, BL.vac.filter(noPasto).length + '/' + (vagasV() - L.ord - 1), 'vaca0', '#ffffff', .8); }
}
