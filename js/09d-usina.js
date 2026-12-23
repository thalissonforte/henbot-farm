/* Henbot Farm — o vale: usina solar à esquerda, baterias e turbo. Dá um trabalho ao jogador que nunca se automatiza. */
'use strict';
const USINA = {
  bat: { x: -11.5, y: 5.8, w: 1.9, h: 2.2 }, quantas: 2, base: i => [-12.6, 6.2 + i * 1.3], carga: 14, leva: 2,   // segundos para carregar cada bateria, e quantas cabem na mão
  dura: 45, max: 90   // segundos de turbo por bateria, e o máximo acumulado
};
/* tomadas: a área que cada bateria acelera */
const TOMADAS = { quintal: { nome: 'Quintal', x: 1.1, y: 4.9, w: 1.6, h: 1.4 }, balcao: { nome: 'Balcão', x: 5.3, y: 12.9, w: 1.6, h: 1.5 }, fabrica: { nome: 'Fábrica', x: 15.5, y: 5.6, w: 1.5, h: 1.5, fase: 2 } };
const tomadas = () => Object.keys(TOMADAS).filter(t => !TOMADAS[t].fase || S.fase >= TOMADAS[t].fase), turbo = t => S.turbo[t] > 0 ? 2 : 1;
function abreUsina() { S.usina = Array(USINA.quantas).fill(1); abreLote('usina'); }
let tB = 0;
function usina(dt) {
  for (const t in S.turbo) S.turbo[t] = Math.max(0, S.turbo[t] - dt); if (!S.usina) return; tB -= dt;
  if (!parou('usina')) for (let i = 0; i < USINA.quantas; i++) S.usina[i] = Math.min(1, S.usina[i] + dt / USINA.carga);
  if (S.bat < USINA.leva && tB <= 0 && dentro(eu, USINA.bat, .2)) { const i = S.usina.findIndex(c => c >= 1); if (i >= 0) { S.usina[i] = 0; S.bat++; som('bateria'); tB = .35; voa(A.bateria, pos(...USINA.base(i), 12), pos(eu.x, eu.y, 50), null, .3, 20); } }
  if (S.bat > 0 && tB <= 0) for (const t of tomadas()) if (S.turbo[t] < USINA.max - USINA.dura + 1 && dentro(eu, TOMADAS[t], .2)) {
    const z = meioDe(TOMADAS[t]); S.bat--; S.usadas++; som('turbo'); S.turbo[t] = Math.min(USINA.max, S.turbo[t] + USINA.dura); tB = .5; voa(A.bateria, pos(eu.x, eu.y, 50), pos(z.x, z.y, 4), null, .25, 16);
    S.txt.push({ x: z.x, y: z.y, z: 34, v: 0, s: TOMADAS[t].nome + ' em dobro!', cor: '#d7ff6a', k: 1.3 }); for (let i = 0; i < 16; i++) S.txt.push({ x: z.x + sorte(-1, 1), y: z.y + sorte(-1, 1), z: sorte(0, 40), v: sorte(0, .15), po: 2 }); break;
  }
}
/* ---------- desenho ---------- */
function desBateria(g, x, y, s, c = 1) { // c = carga de 0 a 1
  g.save(); g.translate(x, y); g.scale(s, s); placaR(g, -2, -14.4, 4, 2.4, .8, '#c9d1df'); placaR(g, -5, -12.6, 10, 12.6, 1.8, '#26304d'); for (let i = 0; i < 3; i++) { g.fillStyle = c > (i + .5) / 3 ? (c >= 1 ? '#7dff8f' : '#ffd84a') : '#46527a'; g.fillRect(-3.5, -3.9 - i * 3.6, 7, 2.7); }
  tri(g, [[1.4, -10.6], [-2.4, -5.4], [-.3, -5.4], [-1.3, -1.8], [2.6, -7.2], [.4, -7.2]], c >= 1 ? '#ffffff' : 'rgba(255,255,255,.35)'); g.restore();
}
const spBateria = () => peca(20, 26, 10, 23, [1, 1], b => desBateria(b.g, 10, 22, 1.25)), raioI = (x, y, s) => tri(g, [[1.6, -7], [-4, 1], [-.6, 1], [-1.8, 7], [4.2, -1.6], [.8, -1.6]].map(([a, b]) => [x + a * s, y + b * s]), '#ffd84a');
/* painel solar com o pé no centro */
const spPainel = () => peca(92, 74, 46, 50, [.1, .1], b => { b.caixa(-.2, .5, .2, .9, 0, 10, '#8c98ad'); b.p([[-1.25, -1.25, 24], [1.25, -1.25, 24], [1.25, 1.25, 8], [-1.25, 1.25, 8]], '#dfe6f1'); b.p([[-1.15, -1.15, 24.4], [1.15, -1.15, 24.4], [1.15, 1.15, 9.4], [-1.15, 1.15, 9.4]], '#2b57a3'); b.p([[-1.15, -1.15, 24.4], [-.2, -1.15, 24.4], [-1.15, .2, 15.6]], 'rgba(255,255,255,.16)'); for (let u = -1.15; u <= 1.16; u += .575) b.l([u, -1.15, 24.4], [u, 1.15, 9.4], '#7cc0f2', .8); for (const [v, z] of [[-.38, 19.4], [.38, 14.4]]) b.l([-1.15, v, z], [1.15, v, z], '#7cc0f2', .8); });
const PAINEIS = []; for (const y of [2.6, 5, 10.4, 12]) for (const x of [-12, -9.2, -6.4]) if (y < 5.1 || y < 11) PAINEIS.push([x, y]);
