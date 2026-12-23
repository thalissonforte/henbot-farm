/* Henbot Farm — álbum: as 24 galinhas do laboratório, em quatro linhas. Quem são, como se desenham e o que cada linha completa dá. */
'use strict';
/* diz = o que a linha completa dá, para sempre */
const LINHAS = [
  { nome: 'Quintal', cor: '#5fd06a', diz: 'Tudo vende por 10% a mais' }, { nome: 'Fábrica', cor: '#35c9ff', diz: 'Dados saem 25% mais rápido' },
  { nome: 'Cidade', cor: '#ff9d2e', diz: 'Ônibus e encomendas pagam 25% a mais' }, { nome: 'Espaço', cor: '#a98bff', diz: 'Foguetes pagam 50% a mais' }
];
/* peso = chance dentro da linha; seg = segundos de renda ao nascer pela primeira vez */
const RARAS = [{ nome: 'Comum', cor: '#dfe8f4', peso: 10, seg: 15 }, { nome: 'Rara', cor: '#4db4ff', peso: 5, seg: 30 }, { nome: 'Épica', cor: '#b983ff', peso: 2, seg: 60 }, { nome: 'Lendária', cor: '#ffc52e', peso: .8, seg: 150 }];
/* NUNCA mudar um id: é ele que fica guardado. l = linha, r = raridade, A e S = corpo e sombra, c = crista, x = o que ela usa */
const ALBUM = [
  { id: 'caipira', nome: 'Caipira', l: 0, r: 0, A: '#f4f7fb', S: '#b9c6d8', c: '#e2382f' }, { id: 'pintada', nome: 'Pintada', l: 0, r: 0, A: '#5d6880', S: '#434c63', c: '#e2382f', x: 'pintas' }, { id: 'ruiva', nome: 'Ruiva', l: 0, r: 0, A: '#e07b39', S: '#a8501f', c: '#ffd84a' },
  { id: 'fazendeira', nome: 'Fazendeira', l: 0, r: 1, A: '#fbe7b0', S: '#d9ad5a', c: '#e2382f', x: 'palha' }, { id: 'topetuda', nome: 'Topetuda', l: 0, r: 1, A: '#8fd8a0', S: '#4f9f68', c: '#2f6b45', x: 'topete' }, { id: 'rainha', nome: 'Rainha', l: 0, r: 2, A: '#ffffff', S: '#c9a3f0', c: '#ffc52e', x: 'coroa' },
  { id: 'operaria', nome: 'Operária', l: 1, r: 0, A: '#ffd98a', S: '#d9a24a', c: '#e2382f' }, { id: 'parafuso', nome: 'Parafuso', l: 1, r: 0, A: '#c3ccdb', S: '#8c98ad', c: '#5b677f', x: 'parafuso' }, { id: 'turbina', nome: 'Turbina', l: 1, r: 0, A: '#6fb8ee', S: '#2f7fc4', c: '#ffffff', x: 'helice' },
  { id: 'soldadora', nome: 'Soldadora', l: 1, r: 1, A: '#ff9d2e', S: '#c46a12', c: '#39435f', x: 'solda' }, { id: 'vapor', nome: 'Vapor', l: 1, r: 1, A: '#d08a5a', S: '#8f5226', c: '#ffd84a', x: 'chamine' }, { id: 'neon', nome: 'Neon', l: 1, r: 2, A: '#26314f', S: '#17203a', c: '#35e6f2', x: 'neon' },
  { id: 'taxista', nome: 'Taxista', l: 2, r: 0, A: '#ffd23f', S: '#d99a1a', c: '#23202e', x: 'taxi' }, { id: 'carteira', nome: 'Carteira', l: 2, r: 0, A: '#e6edf7', S: '#9fb0c9', c: '#2f6fc4', x: 'bone' }, { id: 'cozinheira', nome: 'Cozinheira', l: 2, r: 0, A: '#ffe2cf', S: '#e0a98a', c: '#e2382f', x: 'chef' },
  { id: 'dj', nome: 'DJ', l: 2, r: 1, A: '#8a63f0', S: '#5a3bb0', c: '#7dff8f', x: 'fones' }, { id: 'detetive', nome: 'Detetive', l: 2, r: 1, A: '#c9b089', S: '#8f7650', c: '#7d4c22', x: 'feltro' }, { id: 'famosa', nome: 'Famosa', l: 2, r: 2, A: '#ff6b5a', S: '#c43f35', c: '#ffd84a', x: 'oculos' },
  { id: 'cometa', nome: 'Cometa', l: 3, r: 0, A: '#5f8dff', S: '#345fd0', c: '#ffe27a', x: 'cauda' }, { id: 'marciana', nome: 'Marciana', l: 3, r: 0, A: '#8fe05a', S: '#559f2f', c: '#d7ff6a', x: 'antenas' }, { id: 'cratera', nome: 'Cratera', l: 3, r: 0, A: '#c9ced9', S: '#8f96a8', c: '#8f96a8', x: 'crateras' },
  { id: 'satelite', nome: 'Satélite', l: 3, r: 1, A: '#eef2f8', S: '#ffb52e', c: '#ff8a3c', x: 'paineis' }, { id: 'nebulosa', nome: 'Nebulosa', l: 3, r: 2, A: '#5a3bb0', S: '#33207a', c: '#8ff6ff', x: 'estrelas' }, { id: 'supernova', nome: 'Supernova', l: 3, r: 3, A: '#fff3b0', S: '#ffb52e', c: '#ffffff', x: 'nova' }
];
const GALA = {}; ALBUM.forEach((e, i) => { e.n = i; e.p = ALBUM.filter(q => q.l === e.l).indexOf(e); GALA[e.id] = e; });
const DO_COMECO = ['caipira', 'operaria'], temG = id => !!S.lab && tem_(S.lab.alb, id), minhas = () => ALBUM.filter(e => temG(e.id));
/* linha completa. durante a fusão, a galinha que ainda está na cápsula não conta: a surpresa vem primeiro */
const linhaOk = l => !!S.lab && ALBUM.every(e => e.l !== l || (temG(e.id) && FUS.id !== e.id)), linhaBonus = (l, v) => linhaOk(l) ? v : 1;
/* ---------- desenho: a galinha-robô de sempre, com outras cores e o que cada uma usa. pés em (14,34) ---------- */
function galinhaA(e, q, bota) {
  const b = new Px(33, 38), Y = bota ? 3 : (q ? 1 : 0), { A: a, S: s, c, x } = e, L = '#f08a1d', r = (X, y, w, h, cor) => b.r(X + 2, y + 10 + Y, w, h, cor), T = '#23202e';
  if (!bota) { b.r(q ? 10 : 12, 30, 1, 4, L); b.r(q ? 16 : 15, 30, 1, 4, L); b.r(q ? 8 : 10, 33, 3, 1, L); b.r(q ? 14 : 13, 33, 3, 1, L); }
  if (x === 'cauda') { r(20, 7, 6, 3, '#ff8a3c'); r(20, 11, 8, 3, '#ffe27a'); r(20, 15, 5, 2, '#ff8a3c'); } if (x === 'nova') { r(20, 4, 4, 3, '#ff6b5a'); r(21, 8, 6, 3, '#5fe07a'); r(20, 12, 7, 3, '#4db4ff'); }
  r(7, 10, 12, 10, a); r(6, 12, 14, 6, a); r(16, 11, 4, 8, s); r(8, 18, 11, 2, s); r(19, 8, 3, 6, a); r(21, 6, 2, 5, s); r(18, 9, 3, 3, a); r(10, 13, 7, 4, s); r(10, 13, 6, 1, cla(a, .5)); r(12, 15, 2, 1, '#2ad1c0');
  r(4, 3, 8, 10, a); r(10, 4, 2, 9, s); r(3, 5, 7, 4, '#1c2338'); r(4, 6, 2, 2, '#4ff2ff'); r(1, 8, 3, 2, '#ffab2e'); r(3, 10, 2, 2, '#e2382f');
  if (!['palha', 'topete', 'coroa', 'bone', 'chef', 'feltro', 'taxi', 'parafuso', 'antenas'].includes(x)) { r(5, 1, 2, 2, c); r(7, 0, 2, 3, c); r(9, 1, 2, 2, esc(c, .2)); }
  if (x === 'pintas') for (const [i, j] of [[8, 11], [14, 11], [18, 13], [7, 15], [13, 18], [17, 17], [5, 11], [9, 10]]) r(i, j, 1, 1, '#ffffff');
  if (x === 'palha') { r(5, -1, 7, 4, '#e8b944'); r(5, 1, 7, 1, '#c43f35'); r(1, 3, 14, 2, '#e8b944'); r(9, 4, 6, 1, '#b98325'); }
  if (x === 'topete') { r(3, -4, 10, 8, c); r(2, -2, 12, 5, c); r(4, -4, 5, 1, '#5fbf7d'); r(10, -2, 3, 5, '#1f4a30'); }
  if (x === 'coroa') { r(4, 0, 8, 3, c); for (const i of [4, 7, 10]) r(i, -3, 2, 3, c); r(6, 1, 1, 1, '#e2382f'); r(9, 1, 1, 1, '#4db4ff'); r(6, 10, 6, 2, '#e2382f'); }
  if (x === 'parafuso') { r(5, -1, 6, 3, c); r(7, 0, 2, 1, T); r(6, 2, 4, 1, '#8c98ad'); for (const [i, j] of [[8, 12], [18, 12], [8, 17], [17, 17]]) r(i, j, 1, 1, '#39435f'); }
  if (x === 'helice') { r(13, 3, 2, 8, '#8c98ad'); r(q ? 10 : 7, 2, q ? 8 : 14, 2, '#ffffff'); r(13, 1, 2, 2, '#ff9d2e'); }
  if (x === 'solda') { r(2, 3, 9, 8, '#39435f'); r(3, 5, 6, 3, '#7dff8f'); r(2, 3, 9, 1, '#5b677f'); }
  if (x === 'chamine') { r(14, 4, 4, 7, '#8f5226'); r(13, 3, 6, 2, '#ffd84a'); r(q ? 15 : 14, 0, 3, 2, '#eef2f8'); r(q ? 17 : 16, -3, 3, 2, '#eef2f8'); r(12, 15, 3, 3, '#ffd84a'); }
  if (x === 'neon') { r(7, 10, 12, 1, c); r(6, 17, 14, 1, '#b983ff'); r(10, 13, 7, 1, c); r(4, 3, 7, 1, c); r(21, 6, 2, 1, '#b983ff'); }
  if (x === 'taxi') { r(5, 0, 7, 3, '#ffffff'); r(6, 1, 5, 1, T); for (let i = 0; i < 7; i++) r(6 + i * 2, 12 + i % 2, 2, 1, T); for (let i = 0; i < 7; i++) r(6 + i * 2, 13 - i % 2, 2, 1, i % 2 ? '#ffffff' : '#ffffff'); }
  if (x === 'bone') { r(4, 0, 8, 4, c); r(0, 3, 6, 2, esc(c, .2)); r(5, 1, 2, 2, '#ffd84a'); r(11, 12, 6, 6, '#a5602c'); r(11, 12, 6, 2, '#c57a3a'); }
  if (x === 'chef') { r(3, -4, 10, 4, '#ffffff'); r(4, 0, 8, 3, '#ffffff'); r(4, 1, 8, 1, '#d5dbe6'); r(6, 11, 5, 2, '#e2382f'); }
  if (x === 'fones') { r(4, 1, 9, 2, T); r(9, 4, 4, 6, c); r(10, 5, 2, 4, T); }
  if (x === 'feltro') { r(4, -2, 8, 5, c); r(4, 1, 8, 1, T); r(1, 3, 13, 2, c); r(5, 11, 7, 3, '#7d4c22'); }
  if (x === 'oculos') { r(2, 4, 10, 5, '#ffd84a'); r(3, 5, 3, 3, T); r(7, 5, 3, 3, T); r(5, 11, 8, 2, '#ffffff'); r(11, 13, 3, 3, '#ffffff'); }
  if (x === 'antenas') { for (const i of [5, 10]) { r(i, -3, 1, 6, '#559f2f'); r(i - 1, -5, 3, 3, c); } r(3, 5, 7, 5, '#1c2338'); r(4, 6, 2, 3, '#d7ff6a'); r(7, 6, 2, 3, '#d7ff6a'); }
  if (x === 'crateras') for (const [i, j, w] of [[7, 11, 3], [15, 14, 3], [9, 17, 2], [18, 11, 2], [6, 9, 2]]) { r(i, j, w, w - 1, '#8f96a8'); r(i, j, w, 1, '#6b7389'); }
  if (x === 'paineis') { r(14, 7, 2, 5, '#8c98ad'); r(12, 1, 12, 6, '#274a86'); for (const i of [15, 19, 23]) r(i, 1, 1, 6, '#6fb4ee'); r(12, 4, 12, 1, '#6fb4ee'); }
  if (x === 'estrelas') { for (const [i, j] of [[8, 12], [13, 11], [18, 14], [7, 16], [15, 18], [5, 11], [19, 9]]) r(i, j, 1, 1, '#ffffff'); r(8, 14, 4, 2, '#b06bff'); r(15, 12, 4, 2, '#4db4ff'); }
  if (x === 'nova') { r(4, -3, 8, 1, '#ffd84a'); r(3, -2, 1, 1, '#ffd84a'); r(12, -2, 1, 1, '#ffd84a'); r(9, 14, 8, 1, '#ffffff'); r(12, 11, 2, 7, '#ffffff'); }
  b.borda(); return b.cv();
}
const SPG = {};
/* três poses, para os dois lados. escuro = a que ainda falta no álbum */
function figG(id, esp, i, escuro) {
  const k_ = id + esp + i + (escuro || ''); if (SPG[k_]) return SPG[k_]; let c = galinhaA(GALA[id], i === 1 ? 1 : 0, i === 2); if (esp) c = espelho(c);
  if (escuro) { const x = c.getContext('2d'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = escuro; x.fillRect(0, 0, c.width, c.height); } return SPG[k_] = emb(c, esp ? 19 : 14, 34);
}
/* desenha com os pés em X, Y. cap = capacete de astronauta; r = giro, para os tombos */
function poeG(id, X, Y, o = {}) {
  const f = figG(id, o.esp ? 1 : 0, o.i || 0, o.escuro), a = g.globalAlpha; g.save(); g.translate(enc(X), enc(Y)); if (o.r) { g.translate(0, -11); g.rotate(o.r); g.translate(0, 11); } if (o.s) g.scale(o.s, o.s); if (o.a !== undefined) g.globalAlpha = a * o.a; g.imageSmoothingEnabled = false; g.drawImage(f.c, -f.ox, -f.oy, f.w, f.h);
  if (o.cap) { const x = o.esp ? 4.5 : -4.5; g.fillStyle = 'rgba(170,235,255,.34)'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, -16.5, 9.6, 0, 7); g.fill(); g.stroke(); placaR(g, x - 6, -9, 12, 3, 1, '#ff9d2e'); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, -16.5, 7, 3.6, 4.6); g.stroke(); }
  g.restore();
}
