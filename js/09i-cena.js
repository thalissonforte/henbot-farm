/* Henbot Farm — cena de abertura: ao comprar um lugar, a câmera se afasta, mostra o antes, e uma onda transforma tudo no depois.
   O jogador vê o que já tinha mudando no mesmo lugar, e não um corte para um cenário novo. */
'use strict';
let CENA = null, CENA_FIM = null, noLaco = false; // noLaco: o jogo está rodando na tela. nos testes sem navegador, a compra é imediata
const suave = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const TEMPO_C = { chega: .75, pausa: .35, fica: .75 };
/* L = terreno que abre. a fábrica varre da esquerda para a direita: primeiro o quintal, depois o terreno novo. os outros abrem em círculo a partir do jogador */
function comecaCena(pl, L, aplica, fim) {
  const fab = L === LOTES.fabrica, perto = S.fase > 1 ? [eu.x - 6, eu.y - 5, eu.x + 6, eu.y + 5] : [0, 0, 16, 16], C = []; for (const [a, b, c, d] of [perto, [L.x, L.y, L.x + L.w, L.y + L.h], ...(L === LOTES.data ? [[PATIO.x, PATIO.y, PATIO.x + PATIO.w + 6, PATIO.y + PATIO.h]] : L === LOTES.lab ? [[48, 0, 70, 12]] : [])]) for (const q of [[a, b], [c, b], [c, d], [a, d]]) C.push(iso(...q));
  const X = C.map(q => q[0]), Y = C.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y) - 40, y1 = Math.max(...Y), lw = innerWidth * dpr / base, lh = innerHeight * dpr / base;
  CENA = { L, aplica, fim, fab, t: 0, fase: 'chega', foto: null, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, z: Math.max(L === LOTES.lab ? .24 : .3, Math.min(zoom, lw / ((x1 - x0) * 1.06), lh * .72 / (y1 - y0))), de: { x: eu.x, y: eu.y }, dur: fab ? 3 : 1.7, zi: zoom, estourou: false };
  { const p = iso(eu.x, eu.y); CENA.r = Math.max(...C.map(q => Math.hypot(q[0] - p[0], (q[1] - p[1]) * 2))) + 90; }
  toque = null; entrada = { x: 0, y: 0 }; eu.rota = null; eu.anda = 0; segura = false; S.foco = null; S.txt = S.txt.filter(q => q.s === undefined); fecha(); $('faixa').hidden = true; document.body.classList.add('cena');
}
/* onde a onda está, de 0 a 1. na fábrica ela para um instante na divisa, com o quintal já pronto */
const ondaX = t => { const u = t / 3; return u < .42 ? -4 + suave(u / .42) * 20 : u < .52 ? 16 : 16 + suave((u - .52) / .48) * 24; };
function andaCena(dt) {
  const c = CENA; c.t += dt; S.t += dt; for (const q of S.txt) q.v += dt; S.txt = S.txt.filter(t => t.v < (t.po === 3 ? 1.2 : t.po ? .5 : 1.3));
  if (c.fase === 'chega') { if (c.t >= TEMPO_C.chega + TEMPO_C.pausa) { c.fase = 'foto'; } return; }
  if (c.fase === 'onda') {
    const L = c.L, passou = c.fab ? ondaX(c.t) > 17 : c.t > c.dur * .4; if (passou && S.nasce && (S.nasce.t += dt) > 1.1) S.nasce = null;
    if (passou && !c.estourou) { c.estourou = true; for (let i = 0; i < 70; i++) S.txt.push({ x: L.x + rui(i, 91) * L.w, y: L.y + rui(i, 92) * L.h, z: 24, v: 0, po: 3, cor: i % 3 ? '#8791a6' : '#3a4154', dx: sorte(-60, 60), dz: sorte(40, 130), gira: sorte(0, 6) }); festa(L.x + L.w / 2, L.y + L.h / 2, 50); }
    if (c.fab) { const x = ondaX(c.t); for (let i = 0; i < 3; i++) S.txt.push({ x: x + sorte(-.6, .2), y: sorte(0, 16), z: sorte(0, 50), v: sorte(0, .2), po: 2 }); }
    if (c.t >= c.dur) { c.fase = 'fica'; c.t = 0; c.foto = null; } return;
  }
  if (c.fase === 'fica' && c.t >= TEMPO_C.fica) { CENA = null; S.nasce = null; document.body.classList.remove('cena'); const f = c.fim; if (f) S.depois.push({ t: .7, f }); atualizaTopo(); salva(); }
}
/* a foto do antes sai da própria tela, com a câmera já parada. só então o jogo muda de verdade */
function fotografa() {
  const c = CENA, f = document.createElement('canvas'); f.width = tela.width; f.height = tela.height; f.getContext('2d').drawImage(tela, 0, 0); c.foto = f; c.cam = { x: cam.x, y: cam.y }; c.aplica(); S.foco = null; S.clarao = 0; S.txt = S.txt.filter(t => t.po !== 3 && t.s === undefined); desencaixa(); c.fase = 'onda'; c.t = 0; if (calmo.matches) c.dur = .8;
}
const pulaCena = () => { if (CENA && CENA.fase === 'onda') CENA.t = Math.max(CENA.t, CENA.dur - .15); };
/* câmera da cena: vai de onde estava até o enquadramento, e fica parada enquanto a onda passa */
function cameraCena() {
  const c = CENA; if (c.cam) { cam.x = c.cam.x; cam.y = c.cam.y; alvoCam.x = cam.x; alvoCam.y = cam.y; return; }
  const u = calmo.matches ? 1 : suave(c.t / TEMPO_C.chega); if (!c.ini) { c.ini = { x: alvoCam.x + W / 2, y: alvoCam.y + H / 2 }; } zoom = c.zi + (c.z - c.zi) * u; escala();
  alvoCam.x = c.ini.x + (c.cx - c.ini.x) * u - W / 2; alvoCam.y = c.ini.y + (c.cy - c.ini.y) * u - H / 2; cam.x = enc(alvoCam.x); cam.y = enc(alvoCam.y);
}
/* por cima do cenário novo, a foto do antigo só onde a onda ainda não chegou */
function desenhaCena() {
  const c = CENA; if (!c || !c.foto || c.fase !== 'onda') return; g.save();
  if (calmo.matches) { g.globalAlpha = Math.max(0, 1 - c.t / c.dur); g.drawImage(c.foto, 0, 0, W, H); g.restore(); return; }
  const p = new Path2D(), borda = new Path2D();
  if (c.fab) { const x = ondaX(c.t), a = iso(x, -90), b = iso(x, 110), d = iso(x + 200, 110), e = iso(x + 200, -90); [a, b, d, e].forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0] - cam.x, q[1] - cam.y)); p.closePath(); borda.moveTo(a[0] - cam.x, a[1] - cam.y); borda.lineTo(b[0] - cam.x, b[1] - cam.y); g.clip(p); }
  else { const q = iso(c.de.x, c.de.y), r = suave(c.t / c.dur) * c.r; p.rect(-10, -10, W + 20, H + 20); p.ellipse(q[0] - cam.x, q[1] - cam.y, r, r / 2, 0, 0, 7); borda.ellipse(q[0] - cam.x, q[1] - cam.y, r, r / 2, 0, 0, 7); g.clip(p, 'evenodd'); }
  g.imageSmoothingEnabled = false; g.drawImage(c.foto, 0, 0, W, H); g.restore(); for (const [l, cor, a] of [[16, NEON, .25], [7, NEON, .6], [2.4, '#ffffff', 1]]) { g.globalAlpha = a; g.strokeStyle = cor; g.lineWidth = l / Math.max(.5, zoom) * .7; g.stroke(borda); } g.globalAlpha = 1;
}
