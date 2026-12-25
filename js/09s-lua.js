/* Henbot Farm — a viagem à Lua: com o foguete da Lua pronto, a tripulação embarca. A equipe inteira para e vem assistir. */
'use strict';
const LUAC = { vai: [], t: -1, pr: 0 }, EMB = { dura: 7.2, sobe: [2.2, 3.3, 4.4], onde: [[56.9, 5.4], [56.8, 6.8], [56.2, 8.2]] }, PLATEIA = [[48.6, 3.4], [48.2, 4.8], [48, 6.2], [48.2, 7.6], [48.8, 9], [50, 10.2], [57, 10.2], [58, 9.2], [49.6, 2.4]];
const vaiLua = () => !!S.lab && !S.lab.lua && !!S.lab.nave && tripOk(), assistem = () => !!NAVL.est;
/* o voo da Lua: embarque, contagem, subida e pouso. o feito é guardado quando o foguete sai do chão */
function embarca() { Object.assign(NAVL, { est: 'embarca', t: 0, z: 0, conta: 4, dentro: 0 }); LUAC.vai = tripula(); som('grande'); S.foco = { x: RUMO.base[0] - 1.5, y: RUMO.base[1] - 1.5, t: 7 }; }
function vooLua(dt) {
  const V = NAVL, [bx, by] = RUMO.base; if (!V.est) return; V.t += dt; if (V.est === 'embarca') { embarque(); if (V.t >= EMB.dura) { V.est = 'conta'; V.t = 0; } return; }
  if (V.est === 'conta') {
    const c = Math.max(0, 3 - Math.floor(V.t / .7)); if (c < V.conta) { V.conta = c; if (c) { som('entrega'); S.txt.push({ x: bx, y: by, z: 120, v: 0, s: String(c), cor: '#ffe27a', k: 3 }); } } if (V.t < 2.1) return;
    V.est = 'sobe'; V.t = 0; LUAC.pr = Math.round(taxaEquipe() * LAB.lua); S.lab.lua = 1; ganha(LUAC.pr); som('bau'); S.foco = { x: bx, y: by, t: V.dur + 1.5 }; return;
  }
  const u = Math.min(1, V.t / V.dur), s = Math.min(250, u * u * V.alto * .75) / 16; V.z = V.alto * u * u; if (S.foco) { S.foco.x = bx - s; S.foco.y = by - s; } for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) S.txt.push({ x: bx + sorte(-.5, .5), y: by + sorte(-.5, .5), z: Math.max(4, V.z - 8), v: 0, po: 1 }); if (V.t < .6) for (let i = 0; i < 3; i++) S.txt.push({ x: bx + sorte(-3, 3), y: by + sorte(-3, 3), z: 4, v: 0, po: 1 });
  if (u >= 1) { V.est = ''; V.z = 0; som('grande'); ganhaXp(NIVEL.missao); chegaLua(LUAC.pr); }
}
function embarque() {
  const V = NAVL; for (let i = 0; i < 3; i++) if (V.t > EMB.sobe[i] && (V.dentro || 0) <= i) { V.dentro = i + 1; som('pega'); const T = TALENTOS[i], [x, y] = EMB.onde[i]; S.txt.push({ x, y, z: 60, v: -.3, s: T.cargo + ' a bordo!', cor: T.cor, k: 1.2 }); }
}
/* cada funcionário larga o que faz e corre para ver. devolve true enquanto a pessoa está ocupada com isso */
function vaiVer(p, i, dt) {
  if (!assistem()) { if (p.ve) { p.ve = 0; p.cam = null; p.alvo = null; p.usa = 0; p.passo = 0; } return false; } const [x, y] = PLATEIA[i % PLATEIA.length]; if (!p.ve) { p.ve = 1; vaiA(p, x, y); p.faz = 'Vendo o voo para a Lua'; } if (segue(p, dt, 13)) { p.face = 'f'; p.esp = true; p.usa = 0; } return true;
}
/* a tripulação espera ao lado do foguete desde que fica pronta */
function desTripulacao(bota) {
  if (!S.lab || S.lab.lua && !assistem()) return; const V = NAVL, T = V.est ? LUAC.vai : tripOk() ? tripula() : []; T.forEach((id, i) => {
    const [x, y] = EMB.onde[i], [bx, by] = RUMO.base, u = V.est ? V.est === 'embarca' ? lim((V.t - EMB.sobe[i]) / .8, 0, 1) : 1 : 0; if (u >= 1) return; bota(x + y + u * .1, () => { const q = iso(x + (bx - x) * u, y + (by - y) * u), j = u ? Math.sin(u * Math.PI) * 70 + u * 110 : calmo.matches ? 0 : Math.max(0, Math.sin(S.t * 4 + i * 1.4)) * 5; if (!u) sombra(x, y, 9); poeG(id, cx(q[0]), cy(q[1]) - j, { esp: 1, cap: 1, s: 1 - u * .5, i: 0 }); });
  });
}
/* ---------- a chegada, em tela cheia ---------- */
const TL = { voa: 3.4, pousa: 2.4, desce: 5.2 }, LUAT = TL.voa + TL.pousa + TL.desce;
function chegaLua(pr) { LUAC.pr = pr; if (!noLaco) { fimLua(); return; } LUAC.t = 0; toque = null; entrada = { x: 0, y: 0 }; eu.rota = null; S.foco = null; fecha(); $('faixa').hidden = true; document.body.classList.add('cena', 'lua'); }
function fimLua() { LUAC.t = -1; LUAC.vai = []; document.body.classList.remove('cena', 'lua'); S.fim = true; atualizaTopo(); if (noLaco) aviso('A granja chegou à Lua!', 'A viagem rendeu $' + dinheiro(LUAC.pr) + '. Agora começa a granja lunar, do zero e com outra moeda. A Terra continua rendendo.', 'Descer na Lua', () => { festa(eu.x, eu.y, 90); salva(); entraLua(); }); }
const pulaLua = () => { if (LUAC.t > 1.2) LUAC.t = Math.max(LUAC.t, LUAT); };
function andaLua(dt) { const a = LUAC.t; LUAC.t += dt; const p = TL.voa + TL.pousa; if (a < p && LUAC.t >= p) som('paulada'); if (a < p + 2.6 && LUAC.t >= p + 2.6) som('grande'); if (LUAC.t >= LUAT + .6) fimLua(); }
function desLua() {
  const t = LUAC.t; if (t < 0) return; const e = Math.min(W / 236, H / 420), cX = W / 2, f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#0a0e24'); f.addColorStop(1, '#231c4e'); g.fillStyle = f; g.fillRect(0, 0, W, H); const s = calmo.matches ? 0 : t;
  for (let i = 0; i < 110; i++) { const v = .3 + rui(i, 91), y = (rui(i, 92) * H + (t < TL.voa ? s * 46 * v : TL.voa * 46 * v)) % H; circ(rui(i, 93) * W, y, .4 + v * .7, '#ffffff', .4 + Math.abs(Math.sin(s * 1.5 + i)) * .6); }
  const lua = (x, y, r) => { disco(g, x, y, r * 1.06, 'rgba(220,226,255,.14)'); bola(g, x, y, r, '#c9ced9'); for (const [a, b, c] of [[-.4, -.3, .2], [.3, -.5, .13], [.1, .1, .24], [-.3, .4, .15], [.55, .2, .12]]) { disco(g, x + a * r, y + b * r, c * r, '#9aa1b3'); disco(g, x + (a + .02) * r, y + (b + .025) * r, c * r * .84, '#aeb5c5'); } };
  const nave = (x, y, k_, fogo) => { if (fogo) fogoF(x, y, 2.2 * k_); desNave(g, x, y, .42 * k_); };
  if (t < TL.voa) { const u = suave(t / TL.voa); bola(g, cX - W * .2, H + 60 * e + u * 120, 120 * e * (1 - u * .3), '#3fa9e0'); disco(g, cX - W * .2 - 24 * e, H - 10 * e + u * 120, 34 * e * (1 - u * .3), '#58d08a', 20 * e); lua(cX + W * .16, H * .27, (24 + u * 34) * e); const x = cX - W * .22 + u * W * .3, y = H * .82 - u * H * .4; g.save(); g.translate(x, y); g.rotate(.42); nave(0, 0, (1.5 - u * .8) * e, 1); g.restore(); escreve(g, 'Rumo à Lua', cX, H * .1, '#ffffff', 2 * e, .5, '#0a0e24'); }
  else {
    const chao = H * .66, p = t - TL.voa, d = p - TL.pousa; bola(g, cX + W * .24, H * .2, 27 * e, '#3fa9e0'); disco(g, cX + W * .24 - 9 * e, H * .2 - 4 * e, 9 * e, '#58d08a', 6 * e); disco(g, cX + W * .24 + 12 * e, H * .2 + 12 * e, 6 * e, '#58d08a', 4 * e); disco(g, cX + W * .24 - 2 * e, H * .2 - 13 * e, 8 * e, 'rgba(255,255,255,.75)', 2 * e);
    g.fillStyle = '#c9ced9'; g.beginPath(); g.moveTo(-5, H + 5); g.lineTo(-5, chao + 14 * e); g.quadraticCurveTo(cX, chao - 26 * e, W + 5, chao + 14 * e); g.lineTo(W + 5, H + 5); g.fill(); for (const [a, b, r] of [[-.36, 40, 17], [.33, 62, 24], [-.08, 96, 30], [.1, 30, 9], [-.24, 128, 14], [.38, 130, 12]]) { disco(g, cX + W * a, chao + b * e, r * e, '#8f96a8', r * .38 * e); disco(g, cX + W * a + 1.5 * e, chao + (b + 1.8) * e, r * .86 * e, '#a8afbf', r * .3 * e); }
    const u = suave(Math.min(1, p / TL.pousa)), x = cX - W * .2, y = chao + 16 * e - (1 - u) * (chao + 60 * e); if (u > .7) for (let i = 0; i < 8; i++) { const v = Math.min(1, (u - .7) / .3) + Math.max(0, d) * .5; if (v < 1.8) circ(x + (i - 3.5) * 9 * e * (1 + v), chao + 17 * e + Math.sin(i * 2) * 3 * e, (3 + v * 4) * e, '#e3e7ef', Math.max(0, .7 - v * .38)); } nave(x, y, 1.35 * e, u < 1);
    /* as três descem aos pulos, devagar, e fincam a bandeira */
    if (d > .3) { LUAC.vai.forEach((id, i) => { const v = lim((d - .3 - i * .55) / 1.5, 0, 1); if (!v) return; const a = x + (W * (.18 + i * .15)) * v, j = v < 1 ? Math.abs(Math.sin(v * Math.PI * 2)) * 30 * e : d > 2.7 && !calmo.matches ? Math.abs(Math.sin(d * 2.6 + i * .8)) * 15 * e : 0; disco(g, a, chao + (30 + i % 2 * 12) * e, 10 * e, 'rgba(38,24,50,.25)', 4 * e); poeG(id, a, chao + (30 + i % 2 * 12) * e - j, { cap: 1, esp: v < 1 ? 1 : i === 2 ? 0 : 1, s: 1.35 * e }); });
      const b = lim((d - 2.4) / .35, 0, 1); if (b) { const a = cX + W * .37, c = chao + 22 * e, o = calmo.matches ? 0 : Math.sin(t * 5) * 2 * e; tubo(g, a, c, a, c - 62 * e * b, 2 * e, '#eef2f8'); if (b > .9) { tri(g, [[a - 1 * e, c - 61 * e], [a - 38 * e, c - 58 * e + o], [a - 38 * e, c - 36 * e + o], [a - 1 * e, c - 38 * e]], '#35e6f2'); desOvo(g, a - 19 * e, c - 40 * e + o * .6, 1.05 * e, 1); } }
      if (d > 2.6) { const k_ = 1 + Math.max(0, 2.9 - d) * 2; escreve(g, 'Chegamos à Lua!', cX, H * .36, '#ffe27a', 1.75 * e * k_, .5, '#0a0e24'); for (let i = 0; i < 46; i++) { const v = (d - 2.6) * .55 + rui(i, 96) * .3, y1 = H * .3 + v * H * .5 * (.5 + rui(i, 97)); if (y1 > H) continue; g.save(); g.translate(rui(i, 98) * W, y1); g.rotate(i + t * 3); g.fillStyle = COR_FESTA[i % 6]; g.fillRect(-2, -1.2, 4, 2.4); g.restore(); } } }
  }
  const ap = t < .5 ? 1 - t * 2 : t > LUAT ? lim((t - LUAT) / .5, 0, 1) : 0; if (ap) { g.fillStyle = 'rgba(255,255,255,' + ap + ')'; g.fillRect(0, 0, W, H); }
}
