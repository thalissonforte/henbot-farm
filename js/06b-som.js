/* Henbot Farm — sons do jogo, calculados aqui mesmo. a única gravação é a do caminhão, em 09j2-gravacao.js.
   Poucos sons e simples: pegar, entregar, dinheiro, comprar, conquista e conquista grande. Todos na mesma escala de cinco notas,
   para combinarem mesmo quando se sobrepõem. O instrumento é a kalimba, escolhida em teste. */
'use strict';
let SOM = 'kalimba', ac = null, mestre = null, busP = null, busF = null;
const SONS = { kalimba: 'Ligado', nenhum: 'Desligado' };
const TX = 44100, G2 = Math.PI * 2; let semente = 7; const ale = () => { semente = (semente * 1103515245 + 12345) & 0x7fffffff; return semente / 0x3fffffff - 1; }, entre = (a, b) => a + (ale() + 1) / 2 * (b - a);
/* escala: dó, ré, mi, sol, lá. grau 0 = dó no meio do teclado agudo (523 Hz); -5 = uma oitava abaixo */
const PENTA = [0, 2, 4, 7, 9], tomN = (base, esc, g) => base * Math.pow(2, (Math.floor(g / esc.length) * 12 + esc[((g % esc.length) + esc.length) % esc.length]) / 12), DO = g => tomN(523.25, PENTA, g);

/* ---------- instrumentos novos. todos somam em F, uma fita de amostras ---------- */
/* um modo de vibração. entra macio, no tempo em que a baqueta fica encostada; some em duas velocidades, como madeira de verdade;
   e são dois tons quase iguais, que respiram juntos em vez de ficarem parados como um apito */
function modo(F, f, t, v, dura, toque) {
  if (f > 15000) return; const i0 = t * TX | 0, n = Math.min(F.length - i0, dura * 1.5 * TX | 0), at = Math.max(24, toque * TX), k1 = Math.exp(-9 / (dura * TX)), k2 = Math.exp(-4.6 / (dura * TX)), w1 = G2 * f * (1 - .0007) / TX, w2 = G2 * f * (1 + .0009) / TX; let e1 = .62, e2 = .38;
  /* cada seno sai do anterior por uma conta simples: bem mais rápido que chamar o seno a cada amostra */
  const c1 = 2 * Math.cos(w1), c2 = 2 * Math.cos(w2); let a1 = 0, a0 = -Math.sin(w1), b1 = Math.sin(.4), b0 = Math.sin(.4 - w2);
  for (let i = 0; i < n; i++) { let x = (a1 * .6 + b1 * .4) * (e1 + e2) * v; if (i < at) x *= .5 - .5 * Math.cos(Math.PI * i / at); if (n - i < 600) x *= (n - i) / 600; F[i0 + i] += x; const a = c1 * a1 - a0, b = c2 * b1 - b0; a0 = a1; a1 = a; b0 = b1; b1 = b; e1 *= k1; e2 *= k2; }
}
/* o contato: um sopro curtíssimo abafado, passando pela caixa de madeira. não chia */
function contato(F, t, v, f, dura) { const i0 = t * TX | 0, n = Math.min(F.length - i0, dura * TX | 0), a = 1 - Math.exp(-G2 * f / TX); let y = 0, z = 0, g_ = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (ale() - y) * a; z += (y - z) * a; g_ += (z - g_) * .02; F[i0 + i] += (z - g_) * v * 3 * Math.sin(Math.PI * Math.min(1, u * 6) / 2) * Math.exp(-u * 5) * (1 - u); } }
const vivo = (a = .06) => 1 + ale() * a; // nenhuma batida sai igual à outra
/* kalimba: nota pura e um único harmônico bem alto, que some logo (medido em instrumentos reais: 5,9 a 6,8 vezes a nota) */
function kalimba(F, g, t, v = 1, d = 1) { const f = DO(g) * (1 + ale() * .0015), L = 1.05 * Math.pow(523 / f, .6) * d; contato(F, t, .4 * v * vivo(.2), 1500, .018); modo(F, f, t, v * vivo(), L, .0022); modo(F, f * 6.27, t, v * .13 * vivo(.3), .085, .0012); modo(F, 236, t, v * .16, .07, .004); modo(F, 415, t, v * .08, .05, .003); }
/* toque em madeira oca ou casca. alt = altura; oco = quanto a caixa responde */
function toquinho(F, alt, t, v = 1, oco = 1) { const a = vivo(.03); contato(F, t, .7 * v * vivo(.2), alt * 1.6, .022); modo(F, alt * a, t, v * vivo(), .075, .0018); modo(F, alt * 1.83 * a, t, v * .38 * vivo(.3), .042, .0014); modo(F, alt * 2.9 * a, t, v * .16 * vivo(.4), .024, .001); modo(F, alt * .46, t, v * .5 * oco * vivo(.2), .085, .003); }
/* sala pequena e difusa: muitos ecos fracos espalhados ao acaso, cada vez mais abafados. diferente em cada ouvido */
function quarto(F, molhado, seg) {
  const n = F.length, A_ = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { y += (F[i] - y) * .38; A_[i] = y; } let z = 0; const B_ = new Float32Array(n); for (let i = 0; i < n; i++) { z += (A_[i] - z) * .22; B_[i] = z; }
  return [0, 1].map(() => { const S_ = F.slice(), N = 84; for (let q = 0; q < N; q++) { const u = q / N, d = ((.007 + u * seg) * TX + ale() * TX * seg / N) | 0, v = (ale() > 0 ? 1 : -1) * Math.exp(-u * 4.2) * molhado * .25, L = u < .3 ? A_ : B_; for (let i = Math.max(0, d); i < n; i++) S_[i] += L[i - d] * v; } return S_; });
}
/* ---------- os sons: seis de sempre, e os três do hacker. cada um é uma lista de tomadas: notas diferentes do mesmo gesto ---------- */
const N_ = kalimba, GESTO = {
  pega: [2, 3, 4, 5, 6, 7].map(g => F => N_(F, g, .002, .8, .55)), entrega: [-2, -1, 0, 1, 2].map(g => F => N_(F, g, .002, .85, .5)), moeda: [7, 8, 9, 10].map(g => F => N_(F, g, .002, .7, .5)), compra: [F => { N_(F, 0, .002, .8, .7); N_(F, 3, .085, .9, .9); }], feito: [F => { [0, 2, 3].forEach((g, i) => N_(F, g, .002 + i * .105, .75 + i * .05, .9)); N_(F, 5, .33, .95, 1.4); }],
  alarme: [F => { [0, -2, 0, -2].forEach((g, i) => N_(F, g, .002 + i * .16, .85, .5)); }], paulada: [F => { toquinho(F, 260, .002, 1, 1); toquinho(F, 180, .012, .7, .8); }], quebra: [F => { toquinho(F, 190, .002, 1, 1); toquinho(F, 140, .11, .8, 1); N_(F, -2, .16, .6, .7); N_(F, -5, .32, .7, 1.1); }],
  grande: [F => { N_(F, -5, .002, .5, 1.3); [-5, -2, 0, 2].forEach((g, i) => N_(F, g, .012 + i * .03 + Math.abs(ale()) * .006, .62, 1.4)); N_(F, 2, .42, .7, .9); N_(F, 3, .56, .75, .9); N_(F, -5, .74, .4, 1.4); [0, 3].forEach((g, i) => N_(F, g, .745 + i * .02, .5, 1.6)); N_(F, 5, .79, .95, 1.8); }]
};
/* ---------- quando toca. db = volume; espera = intervalo mínimo entre dois; festa = segundos até a próxima conquista poder tocar ---------- */
const TOQUES = {
  pega: { s: .55, db: -26, espera: .095, passeia: 1 }, entrega: { s: .6, db: -26, espera: .1, passeia: 1 }, moeda: { s: .5, db: -27, espera: .11, passeia: 1 }, compra: { s: 1, db: -23 }, feito: { s: 1.7, db: -21, festa: .7 }, alarme: { s: 1.2, db: -22 }, paulada: { s: .5, db: -21 }, quebra: { s: 1.5, db: -23 }, grande: { s: 2.9, db: -19.5, festa: 1.3 },
  /* momentos do jogo que usam um dos seis de cima. null = em silêncio */
pronta: { vira: null }, bateria: { vira: 'pega' }, turbo: { vira: 'feito' }, peca: { vira: 'compra' }, missao: { vira: 'feito' }, voo: { vira: 'feito' }, premio: { vira: 'feito' }, bau: { vira: 'grande' }, lugar: { vira: 'grande' }, nivel: { vira: 'grande' }
};
/* volume pedido em dB, com mais peso para os agudos, como o ouvido; e fim suave */
function acerta(E, db) { const n = E[0].length, j = Math.round(.06 * TX); let m = 0; for (let a = 0; a < n; a += j >> 1) { let e = 0; for (let i = Math.max(1, a); i < Math.min(n, a + j); i++) { const x = E[0][i] * .55 + (E[0][i] - E[0][i - 1]) * 1.6; e += x * x; } m = Math.max(m, e / j); } const v = Math.pow(10, db / 20) / Math.sqrt(m || 1); for (const L of E) for (let i = 0; i < n; i++) { const x = L[i] * v; L[i] = (Math.abs(x) > .7 ? Math.tanh(x) : x) * Math.min(1, (n - i) / Math.min(n * .3, TX * .12)); } return E; }
/* calcula uma tomada inteira: instrumento, sala e volume */
function calcula(id, k = 0) { const q = TOQUES[id]; semente = 11 + id.length * 97 + k * 1013; const F = new Float32Array(Math.round((q.s + .1) * TX)); GESTO[id][k](F); return acerta(quarto(F, .65, .32), q.db); }
/* ---------- tocar ---------- */
const PRONTO = {}, ultimo = {}, onde = {}; let livreF = 0, tFila = 0;
const guarda = (c, E) => { const b = ac.createBuffer(2, E[0].length, TX); b.getChannelData(0).set(E[0]); b.getChannelData(1).set(E[1]); return PRONTO[c] = b; }, gravado = (id, k = 0) => PRONTO[id + k] || guarda(id + k, calcula(id, k));
/* prepara os sons aos poucos, sem travar o jogo */
function adianta() { clearTimeout(tFila); if (!ac || SOM === 'nenhum') return; for (const id in GESTO) for (let k = 0; k < GESTO[id].length; k++) if (!PRONTO[id + k]) { gravado(id, k); tFila = setTimeout(adianta, 50); return; } adiantaV(); }
function toca(id, t, k = 0, vol = 1) { const s = ac.createBufferSource(), g_ = ac.createGain(); s.buffer = gravado(id, k); g_.gain.value = vol; s.connect(g_); g_.connect(TOQUES[id].festa ? busF : busP); s.start(t); }
/* repetido, passeia para uma nota vizinha, mais para cima do que para baixo: vira uma melodia solta, e não uma escada */
function proxima(id, seguido) { const n = GESTO[id].length; if (n < 2) return 0; let k = onde[id]; k = seguido && k !== undefined ? k + [1, 1, -1, 2, -2][Math.random() * 5 | 0] : Math.random() * Math.min(3, n) | 0; if (k >= n) k = n - 2 - (Math.random() * 2 | 0); if (k < 0) k = 1; return onde[id] = Math.min(n - 1, k); }
function som(id, vol = 1) {
  if (SOM === 'nenhum' || !ac || ac.state !== 'running') return; if (TOQUES[id].vira !== undefined) id = TOQUES[id].vira; if (!id) return;
  const q = TOQUES[id], agora = ac.currentTime, foi = ultimo[id] === undefined ? -9 : ultimo[id]; if (agora - foi < (q.espera || .08)) return; ultimo[id] = agora; let t = agora + .003;
  /* uma conquista de cada vez. enquanto ela toca, os sons pequenos ficam mais baixos */
  if (q.festa) { if (livreF - agora > .9) return; t = Math.max(t, livreF); livreF = t + q.festa; const b = busP.gain; b.cancelScheduledValues(agora); b.setTargetAtTime(.35, t, .03); b.setTargetAtTime(1, t + q.festa, .2); }
  toca(id, t, proxima(id, agora - foi < .7), vol * (q.passeia ? .82 + Math.random() * .3 : 1));
}
/* o aparelho só libera o áudio depois de um toque; depois de uma ligação ou de trocar de app, o próximo toque liga de novo */
function ligaSom() {
  if (SOM === 'nenhum') return; const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
  try { if (!ac) { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* aparelho sem essa opção */ } ac = new K(); preparaSaida(); tFila = setTimeout(adianta, 30); } if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } } catch { ac = null; }
}
function preparaSaida() { mestre = ac.createGain(); mestre.gain.value = 1.25; busP = ac.createGain(); busF = ac.createGain(); busP.connect(mestre); busF.connect(mestre); const c = ac.createDynamicsCompressor(); c.threshold.value = -8; c.ratio.value = 4; c.attack.value = .006; c.release.value = .2; mestre.connect(c); c.connect(ac.destination); }
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, ligaSom, true);
/* amostra do conjunto: pegar, entregar, dinheiro, comprar, conquista e nível */
let tAmostra = 0;
function amostra() {
  clearTimeout(tAmostra); if (ac) { mestre.gain.value = 0; preparaSaida(); } /* corta a amostra anterior */ ligaSom(); if (!ac || SOM === 'nenhum') return;
  const vai = () => { if (ac.state !== 'running') return; const A_ = ['pega', 'entrega', 'moeda', 'compra', 'feito', 'grande']; for (const i of A_) gravado(i); const t = ac.currentTime + .06; let u = 0; for (const [i, n, p] of [['pega', 6, .13], ['entrega', 5, .13], ['moeda', 5, .13]]) { for (let k = 0; k < n; k++) toca(i, t + u + k * p, proxima(i, k > 0), .82 + Math.random() * .3); u += n * p + .3; } toca('compra', t + u); toca(A_[4], t + u + .8); toca(A_[5], t + u + 2); livreF = t + u + 3.2; adianta(); };
  if (ac.state === 'running') vai(); else tAmostra = setTimeout(vai, 150);
}
const mudaSom = s => { if (SONS[s]) SOM = s; };
