/* Henbot Farm — sons da vizinhança, só de perto: robôs conversando, caminhão, painéis solares, esteira e clientes pegando ovos.
   Escolhas feitas em teste: voz Bip-bop e caminhão com gravação de verdade, em 09j2-gravacao.js. */
'use strict';
/* ---------- caminhão: dois trechos da mesma gravação. chega = vem crescendo e some quando ele para; sai = vai embora. ao parar, silêncio ---------- */
/* [começo e fim na gravação, em segundos; entrada e saída suaves; volume] */
const CENA_M = { chega: [0, 3, .35, .75, -21], sai: [2.75, 5.85, .12, 1.3, -22] }; let fitaM = null;
/* desfaz a compressão de 8 bits, uma vez só */
function gravacao() { if (fitaM) return fitaM; const s = atob(FURGAO.amostras); fitaM = new Float32Array(s.length); for (let i = 0; i < s.length; i++) { const v = (s.charCodeAt(i) - 128) / 127; fitaM[i] = Math.sign(v) * (Math.pow(256, Math.abs(v)) - 1) / 255; } return fitaM; }
function trecho([de, ate, entra, sai]) { const G = gravacao(), q = FURGAO.taxa / TX, n = (ate - de) * TX | 0, F = new Float32Array(n + .05 * TX | 0); for (let i = 0; i < n; i++) { const x = de * FURGAO.taxa + i * q, j = x | 0, u = x - j, a = Math.min(1, i / (entra * TX)), b = Math.min(1, (n - i) / (sai * TX)); F[i] = ((G[j] || 0) * (1 - u) + (G[j + 1] || 0) * u) * a * a * (3 - 2 * a) * b * b * (3 - 2 * b); } return F; }
/* ---------- vozes ---------- */
const uma = L => L[Math.min(L.length - 1, (ale() + 1) / 2 * L.length | 0)];
/* bip-bop: assobios redondos que escorregam, sem tremor de máquina */
function assobio(F, t, f0, f1, d, v) { const i0 = t * TX | 0, n = Math.min(F.length - i0, d * TX | 0); let p = 0; for (let i = 0; i < n; i++) { const u = i / n, s = u * u * (3 - 2 * u); p += f0 * Math.pow(f1 / f0, s) / TX; F[i0 + i] += (Math.sin(G2 * p) + .1 * Math.sin(G2 * 2 * p)) * v * Math.pow(Math.sin(Math.PI * Math.min(1, u * 4) / 2), 2) * Math.pow(Math.sin(Math.PI * Math.min(1, (1 - u) * 2.2) / 2), 2); } }
function bip(F, tipo, alto) { let t = .01; const n = tipo === 'ri' ? 4 : 3 + ((ale() + 1) | 0); for (let i = 0; i < n; i++) { const fim = i === n - 1, a = DO(uma([0, 1, 2, 3, 4, 5])) * alto, b = fim ? a * (tipo === 'pergunta' ? 1.6 : .66) : a * (1 + ale() * .28), d = tipo === 'ri' ? .06 : fim ? .17 : entre(.055, .11); assobio(F, t, a, b, d, 1); t += d + entre(.012, .04); } }
const FALAS = ['pergunta', 'responde', 'ri'], ALTO = [.88, 1, 1.15];
/* ---------- painéis, esteira e balcão ---------- */
const OUTROS = {
  /* o sol batendo: duas notas de kalimba bem altas e leves */
  sol: [.9, -31, [[10, 12], [9, 12], [12, 10], [11, 13]].map(([a, b]) => F => { N_(F, a, .002, .7, .9); N_(F, b, .11, .5, 1.1); })], cheia: [.9, -26, [F => { N_(F, 5, .002, .8, .8); N_(F, 7, .09, .8, 1); }]],
  /* cliente pegando um ovo: nota curta e abafada, com um toque de madeira. baixinha, porque acontece o tempo todo */
  leva: [.36, -35, [0, 1, 2, 3, 4].map(g => F => { N_(F, g, .003, .6, .3); toquinho(F, 330 + g * 22, .003, .45, .8); })],
  rolo: [.22, -33, [520, 560, 490, 600, 540, 510, 580].map((a, i) => F => { toquinho(F, a, .002, 1, .7); if (i % 3 === 1) toquinho(F, a * .93, .03, .4, .5); })]
};
/* nome do som: m-momento, v-fala, ou um dos outros */
function calculaV(id, k = 0) {
  const [a, c] = id.split('-'); semente = 31 + id.length * 71 + k * 911; let F, db, eco_ = .4; if (a === 'm') { F = trecho(CENA_M[c]); db = CENA_M[c][4]; eco_ = .12; } else if (a === 'v') { F = new Float32Array(1.15 * TX | 0); bip(F, c, ALTO[k % 3]); db = -25; } else { const [s, d, T] = OUTROS[id]; F = new Float32Array((s + .12) * TX | 0); T[k](F); db = d; } return acerta(quarto(F, eco_, .24), db);
}
const tomadasV = id => id[0] === 'm' ? 1 : id[0] === 'v' ? 6 : OUTROS[id][2].length, usadosV = () => [...Object.keys(CENA_M).map(c => 'm-' + c), ...FALAS.map(c => 'v-' + c), ...Object.keys(OUTROS)], gravadoV = (id, k = 0) => PRONTO['z' + id + k] || guarda('z' + id + k, calculaV(id, k));
function adiantaV() { if (!ac || SOM === 'nenhum') return; for (const id of usadosV()) for (let k = 0; k < tomadasV(id); k++) if (!PRONTO['z' + id + k]) { gravadoV(id, k); tFila = setTimeout(adiantaV, 60); return; } }
/* ---------- tocar ---------- */
const ouve = (x, y, R_) => Math.pow(Math.max(0, 1 - Math.hypot(x - eu.x, y - eu.y) / R_), .8), ladoT = (x, y) => lim(((x - y) * 16 - cam.x - W / 2) / (W / 2), -1, 1) * .5;
function tocaV(id, k, x, y, v, t = 0) { const s = ac.createBufferSource(), g_ = ac.createGain(); s.buffer = gravadoV(id, k); g_.gain.value = v; s.connect(g_); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = ladoT(x, y); g_.connect(p); p.connect(busP); } else g_.connect(busP); s.start(t); return s.buffer.duration; }
/* ---------- quem conversa: funcionários, quem espera emprego, coletores e fregueses que já viraram robô ---------- */
const PAPO = { t: 0, ult: null, vez: 0, so: true }; let tViz = 0, tRolo = 0, tCam_ = 0, kRolo = 0, tSol = 1;
function robosPerto() { const L = [], ve = (o, id, voz) => { if (Math.hypot(o.x - eu.x, o.y - eu.y) < 4.2) L.push({ o, id, voz }); }; for (const b of S.bots) ve(b, b.p || b, b.p ? b.p.cor % 3 : 2); for (const p of S.pess) if (!S.bots.some(b => b.p === p)) ve(p, p, p.cor % 3); for (const c of S.cli) if (c.est > 3) ve(c, c, c.p.cor % 3); return L; }
function papo(dt) {
  PAPO.t -= dt; const L = robosPerto(); if (!L.length) { PAPO.so = true; PAPO.vez = 0; PAPO.t = Math.min(PAPO.t, 4); return; } if (PAPO.so) { PAPO.so = false; if (PAPO.t < 4) PAPO.t = .25; } if (PAPO.t > 0) return;
  const outros = L.filter(q => q.id !== PAPO.ult), q = (outros.length ? outros : L)[Math.random() * (outros.length || L.length) | 0], c = PAPO.vez && outros.length ? (Math.random() < .75 ? 'responde' : 'ri') : 'pergunta', d = tocaV('v-' + c, q.voz + (Math.random() < .5 ? 3 : 0), q.o.x, q.o.y, ouve(q.o.x, q.o.y, 7)); PAPO.ult = q.id;
  /* um puxa, outro responde, e uma pausa longa */
  if (L.length > 1 && ++PAPO.vez < 2 + (Math.random() * 2 | 0)) PAPO.t = d * .8 + sorte(0, .25); else { PAPO.vez = 0; PAPO.t = d + sorte(7, 12); }
}
/* o caminhão soa ao se aproximar e ao sair. com vários na fila, só um por vez */
function caminhaoV(dt) {
  tCam_ -= dt; for (const c of S.frota) { const foi = c.somEst; c.somEst = c.est; if (c.est === 'fora') { c.avisou = false; continue; } const p = naRota(c.s), v = ouve(p.x, p.y, 17); if (v < .05) continue; const m = 'm-';
    if (c.est === 'indo' && !c.avisou && S_DOCA - c.s < 19 && S_DOCA - c.s > 8) { c.avisou = true; if (tCam_ <= 0) { tCam_ = 3.6; tocaV(m + 'chega', 0, PISTA.parada - 4, p.y, ouve(PISTA.parada, PISTA.doca, 17)); } }
    if (foi === 'doca' && c.est === 'saindo' && tCam_ <= 0) { tCam_ = 3.6; tocaV(m + 'sai', 0, p.x, p.y, v); } }
}
/* esteira: um toquinho de cada vez, em intervalos nunca iguais, enquanto há ovos passando */
function esteiraV(dt) {
  if ((tRolo -= dt) > 0 || S.torre === null || !S.esteira.length) return; tRolo = .15 + Math.random() * .07; let m = 0, X = 0, Y = 0; S.incub.forEach((_, i) => { const v = trilho(i).v; for (let k = 1; k < v.length; k++) { const [a, b] = v[k - 1], [c, d] = v[k], x = lim(eu.x, Math.min(a, c), Math.max(a, c)), y = lim(eu.y, Math.min(b, d), Math.max(b, d)), o = ouve(x, y, 6.5); if (o > m) { m = o; X = x; Y = y; } } });
  if (m > .05) { kRolo = (kRolo + 1 + (Math.random() * 5 | 0)) % 7; tocaV('rolo', kRolo, X, Y, m * (.6 + Math.random() * .4)); }
}
/* painéis: de vez em quando um brilho, e um aviso quando a bateria enche */
let cheias = 0;
function solV(dt) { const n = S.usina.filter(c => c >= 1).length, v = ouve(-9.5, 7, 10); if (n > cheias && v > .05) tocaV('cheia', 0, ...USINA.base(0), v); cheias = n; if ((tSol -= dt) > 0) return; tSol = sorte(2.4, 4.6); if (v > .05) tocaV('sol', Math.random() * 4 | 0, -9.5 + sorte(-3, 3), 7, v); }
/* chamado a cada quadro com o tempo real */
function ambiente(dt) { if ((tViz += dt) < .05) return; const d = tViz; tViz = 0; if (SOM === 'nenhum' || !ac || ac.state !== 'running' || parado() || CENA) return; papo(d); if (S.usina) solV(d); if (S.fase > 1) { caminhaoV(d); esteiraV(d); } }
/* cada ovo que um cliente ou passageiro pega. só de perto, e nunca dois juntos */
let tLeva = 0, kLeva = 0;
function somLeva(x, y) { if (SOM === 'nenhum' || !ac || ac.state !== 'running' || CENA) return; const t = ac.currentTime, v = ouve(x, y, 9); if (v < .05 || t - tLeva < .1) return; kLeva = t - tLeva < .5 ? lim(kLeva + (Math.random() < .6 ? 1 : -1), 0, 4) : Math.random() * 3 | 0; tLeva = t; tocaV('leva', kLeva, x, y, v * (.75 + Math.random() * .25)); }
