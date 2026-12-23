/* Henbot Farm — mapa: o vale inteiro numa folha, com todos os terrenos. Tocar em um leva o personagem até lá. */
'use strict';
const QUINTAL = { nome: 'Quintal', ic: 'casa', x: 0, y: 0, w: 16, h: 16, tem: () => true, cor: ['#dcb36c', '#d4dce8'], ir: () => ({ x: 7, y: 9.5 }), faz: 'Onde você vende os ovos.' };
const IR = { usina: () => meioDe(USINA.bat), poleiro: () => ({ x: 6.6, y: -4 }), fabrica: () => ({ x: 22, y: 9.6 }), ferro: () => ({ x: 26.4, y: -5 }), oficina: () => ({ x: LOTES.oficina.x + 3.4, y: LOTES.oficina.y + 8.6 }), cidade: () => ({ x: 38.4, y: 14.2 }), heli: () => ({ x: -1.6, y: -5.9 }), data: () => ({ x: 41, y: -8.4 }), lab: () => ({ x: 61, y: -8.6 }) };
const lugaresM = () => [QUINTAL, ...Object.keys(LOTES).map(i => ({ id: i, ir: IR[i], ...LOTES[i] }))], MP = { w: 0, h: 0, e: 1, ox: 0, oy: 0, t: 0 };
const ptM = (x, y) => [MP.ox + (x - y) * 16 * MP.e, MP.oy + (x + y) * 8 * MP.e];
/* leva até o lugar; trancado: leva até a placa, se já der para comprar, ou explica o que falta */
function vaiLugar(L) { if (!L.tem()) { fecha(); tocaLote(L); return; } fecha(); eu.rota = caminho(eu, L.ir()); }
function desMapa() {
  const c = $('mapa-c'), d = Math.min(3, devicePixelRatio || 1), w = c.clientWidth || 340; MP.w = w; MP.e = w / (124 * 16); MP.h = Math.round((S.lab ? 116 : 96) * 8 * MP.e) + 14; MP.ox = 32 * 16 * MP.e; MP.oy = 16 * 8 * MP.e + 12;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(MP.h * d)) { c.width = Math.round(w * d); c.height = Math.round(MP.h * d); c.style.height = MP.h + 'px'; }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#a4d65e'; x.fillRect(0, 0, w, MP.h);
  const pol = (v, f, b, l = 1.5) => { x.beginPath(); v.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...ptM(...q))); x.closePath(); x.fillStyle = f; x.fill(); if (b) { x.strokeStyle = b; x.lineWidth = l; x.lineJoin = 'round'; x.stroke(); } }, ret = (a, b, e, f_) => [[a, b], [e, b], [e, f_], [a, f_]], f2 = S.fase > 1 ? 1 : 0;
  pol(ret(-70, 20.4, 100, 26.6), '#dfe6f0'); pol(ret(-70, 21, 100, 26), f2 ? '#2f3750' : '#565a68'); for (const id in LOTES) { const L = LOTES[id]; if (L.pas && L.tem()) { pol(ret(...L.pas), L.tom); } } if (PATIO.tem()) pol(ret(PATIO.x, PATIO.y, PATIO.x + PATIO.w, PATIO.y + PATIO.h), '#d4dce8', '#ffffff');
  const V = lugaresM(); for (const L of V) { const ok = L.tem(), p = placaDo(L), abre_ = !ok && p && p.ve(); pol(ret(L.x, L.y, L.x + L.w, L.y + L.h), ok ? (L.cor || ['', '#d4dce8'])[f2] : '#98a1b3', ok ? '#ffffff' : abre_ ? '#ffc52e' : '#4a5268', abre_ ? 2.4 : 1.5); }
  for (const L of V) { const ok = L.tem(), p = placaDo(L), abre_ = !ok && p && p.ve(), [X, Y] = ptM(L.x + L.w / 2, L.y + L.h / 2); x.save(); if (ok) { x.translate(X, Y - 3); x.scale(.95, .95); comG(x, () => icone(L.ic, 0, 0)); } else cadeado(x, X, Y - 4, .62, abre_ ? '#ffc52e' : '#d5dae4'); x.restore();
    x.font = '800 9px ' + FONTES[FONTE][1]; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineWidth = 2.6; x.strokeStyle = TINTA; x.lineJoin = 'round'; const n = L.curto || L.nome; x.strokeText(n, X, Y + 14); x.fillStyle = '#ffffff'; x.fillText(n, X, Y + 14); }
  if (S.lab) { const [X, Y] = ptM(...RUMO.base); x.save(); x.translate(X, Y - 3); x.scale(.95, .95); comG(x, () => icone('nave', 0, 0)); x.restore(); }
  const [X, Y] = ptM(eu.x, eu.y), s = calmo.matches ? 0 : Math.abs(Math.sin(S.t * 4)) * 2; x.fillStyle = '#e2382f'; x.strokeStyle = '#ffffff'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y - s); x.lineTo(X - 4.6, Y - 8 - s); x.arc(X, Y - 9.6 - s, 4.8, Math.PI * .9, Math.PI * .1); x.closePath(); x.fill(); x.stroke();
}
function listaMapa() {
  $('mapa-l').replaceChildren(...lugaresM().map(L => { const ok = L.tem(), p = placaDo(L), abre_ = !ok && p && p.ve(), li = novo('div', 'item lugar'), tx = novo('span', 'tx'), b = novo('button', 'compra' + (ok ? ' vai' : ''), ok ? 'Ir' : abre_ ? 'Ir pagar' : 'Fechado'); tx.append(novo('b', '', L.nome), novo('span', 'faz', L.faz), novo('span', 'val' + (ok ? ' agora' : ''), ok ? 'Seu' : estadoLote(L)));
    b.type = 'button'; b.disabled = !ok && !abre_; b.addEventListener('click', () => vaiLugar(L)); li.append(selo(ok ? L.ic : 'cadeado', 40, 2), tx, b); return li; }));
}
function abreMapa() { fecha(); $('mapa').hidden = false; $('baixo').hidden = true; $('faixa').hidden = true; listaMapa(); desMapa(); }
$('bt-mapa').addEventListener('click', () => { if ($('mapa').hidden) abreMapa(); else fecha(); }); $('mapa-x').addEventListener('click', () => fecha());
$('mapa-c').addEventListener('click', e => { const r = $('mapa-c').getBoundingClientRect(), a = (e.clientX - r.left - MP.ox) / (16 * MP.e), b = (e.clientY - r.top - MP.oy) / (8 * MP.e), x = (a + b) / 2, y = (b - a) / 2, L = lugaresM().find(q => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); if (L) vaiLugar(L); });
