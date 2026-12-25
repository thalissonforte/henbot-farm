/* Henbot Farm — toque, arrasto, teclado e botões. */
'use strict';
/* ---------- controles: arrastar, tocar no chão ou teclado ---------- */
let toque = null, segura = false; const tec = {};
tela.addEventListener('pointerdown', e => { if (LUAC.t >= 0) { pulaLua(); return; } if (CENA) { pulaCena(); return; } if (!$('painel').hidden || !$('equipe').hidden || !$('mapa').hidden || !$('ferram').hidden) { fecha(); return; } if (!parado() && trocaRaia()) { e.preventDefault(); return; } if (toque) return; tela.setPointerCapture(e.pointerId); toque = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), arr: false }; e.preventDefault(); });
tela.addEventListener('pointermove', e => {
  /* a base fica onde o dedo encostou; só a bolinha anda */
  if (!toque || e.pointerId !== toque.id) return; const dx = e.clientX - toque.x, dy = e.clientY - toque.y, d = Math.hypot(dx, dy), M = raio() * k / dpr, u = Math.max(M, d);
  if (d > 7) toque.arr = true; entrada = d > 5 ? { x: dx / u, y: dy / u } : { x: 0, y: 0 };
});
const larga = e => {
  if (!toque || e.pointerId !== toque.id) return;
  if (naLua()) { if (!toque.arr && performance.now() - toque.t < 350 && e.type === 'pointerup') { const q = k / dpr, X = (e.clientX / q + cam.x) / 16, Y = (e.clientY / q + cam.y) / 8; tocaLua((X + Y) / 2, (Y - X) / 2); } }
  else if (!toque.arr && performance.now() - toque.t < 350 && e.type === 'pointerup') { const q = k / dpr; if (tocaPresente(e.clientX / q, e.clientY / q)) { toque = null; return; } if (tocaPessoa(e.clientX / q + cam.x, e.clientY / q + cam.y)) { toque = null; return; } const X = (e.clientX / q + cam.x) / 16, Y = (e.clientY / q + cam.y) / 8; const x = (X + Y) / 2, y = (Y - X) / 2; const L = loteEm(x, y); if (L && !L.tem()) tocaLote(L); else { const [a, b, c, d] = limites(); eu.rota = caminho(eu, { x: lim(x, a + .4, c - .4), y: lim(y, b + .4, d - .4) }); } }
  toque = null; entrada = { x: 0, y: 0 };
};
tela.addEventListener('pointerup', larga); tela.addEventListener('pointercancel', larga); tela.addEventListener('lostpointercapture', larga);
const teclado = () => { const x = (tec.arrowright || tec.d ? 1 : 0) - (tec.arrowleft || tec.a ? 1 : 0), y = (tec.arrowdown || tec.s ? 1 : 0) - (tec.arrowup || tec.w ? 1 : 0), m = Math.hypot(x, y) || 1; if (!toque && !CENA) entrada = { x: x / m, y: y / m }; };
/* dentro de um campo de texto, teclado e toque longo são do campo, para dar para digitar e colar */
const noCampo = e => !!e.target && e.target.tagName === 'TEXTAREA';
addEventListener('keydown', e => { if (noCampo(e)) return; if (correndo() && !parado() && /^(arrow|[wasd]$)/i.test(e.key)) { if (!e.repeat) trocaRaia(); e.preventDefault(); return; } const t = e.key.toLowerCase(); if (/^arrow|^[wasd]$/.test(t)) { tec[t] = 1; teclado(); e.preventDefault(); } });
addEventListener('keyup', e => { tec[e.key.toLowerCase()] = 0; teclado(); });
addEventListener('blur', () => { for (const t in tec) tec[t] = 0; entrada = { x: 0, y: 0 }; toque = null; segura = false; });
/* botão de galinha: segurar compra várias */
const bt = $('choca'); let tSeg = 0;
bt.addEventListener('pointerdown', () => { segura = true; tSeg = .35; choca(); atualizaTopo(); });
for (const e of ['pointerup', 'pointercancel', 'pointerleave']) bt.addEventListener(e, () => { segura = false; });
bt.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { choca(); e.preventDefault(); } });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('painel').hidden || !$('equipe').hidden || !$('mapa').hidden || !$('ferram').hidden) { fecha(); $('loja').focus({ preventScroll: true }); } else $('visual').hidden = $('labj').hidden = true; });
document.addEventListener('contextmenu', e => { if (!noCampo(e)) e.preventDefault(); });
