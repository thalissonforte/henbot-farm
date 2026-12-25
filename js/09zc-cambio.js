/* Henbot Farm — câmbio da Lua: um alienígena meio humano troca dinheiro da Terra por cristal, na primeira etapa.
   Parar no quadrado abre a janela, e o jogador escolhe quanto quer, até um máximo por troca. O câmbio sobe de nível a cada
   parte aberta na Lua, e o máximo cresce com ele. Depois de qualquer troca, mesmo pequena, são 3 minutos de espera.
   Só vai da Terra para a Lua. */
'use strict';
const CB = { zona: { x: .3, y: 12, w: 2.1, h: 2 }, balcao: [-.55, 13], vidro: [-.55, 12.4], pilha: [-.55, 13.6], preco: 1e9, espera: 180, teto: 60,
  /* o máximo por troca em cada nível e o que abre o nível: o id de uma parte de placasL, ou [texto, já tem?]. sobem na ordem em que a Lua cresce */
  niveis: [[80], [150, 'robo'], [300, 'casa'], [700, 'pol'], [900, 'robo2'], [2200, 'base'], [6000, ['Equipe completa', () => quantosA() >= 5]], [12000, 'curral'], [25000, ['300 fotos', () => S.lunar.turistas >= 300]], [90000, 'leiteria'], [350000, 'fusv'], [500000, ['6 vacas no álbum', () => quantosV() >= 6]], [800000, 'rleite'], [1200000, 'fusl'], [2000000, 'ordg']] };
/* camT = segundos até poder trocar de novo; trocas = quantas já foram feitas; camN = o nível que o jogador já tinha antes de o radar e o laboratório saírem: não desce dele */
const novoCambio = () => ({ camT: 0, trocas: 0, camN: 0 }), nivelVelho = D => D.fusv !== undefined ? 0 : D.ordg ? 15 : D.labl ? D.estud >= 6 ? 14 : D.estud >= 4 ? 13 : 12 : D.radar ? D.leiteria ? 11 : 10 : 0;
const abreNv = i => { const q = CB.niveis[i][1]; if (Array.isArray(q)) return q; const p = placasL.find(o => o.id === q); return [p.nome, p.tem]; };
/* o nível é contado do que já foi aberto */
const nivelCam = () => { let n = 1; while (n < CB.niveis.length && abreNv(n)[1]()) n++; return Math.max(n, Math.min(CB.niveis.length, S.lunar.camN)); };
/* custa sempre $1 bilhão pelo máximo, e uma parte custa a parte igual. nunca passa de 1 minuto da renda da Lua: jogar rende sempre mais do que trocar */
const topoCam = () => Math.floor(Math.max(20, Math.min(CB.niveis[nivelCam() - 1][0], CB.teto * taxaG() / dobroL()))), custoCam = n => Math.ceil(n * CB.preco / topoCam());
const cresceCam = () => 1 - lim(S.lunar.camT / CB.espera, 0, 1), maxCam = () => S.lunar.camT > 0 ? 0 : Math.min(topoCam(), Math.floor(S.din * topoCam() / CB.preco));
function trocaCam(n) {
  const L = S.lunar, C = BL.cam; n = Math.floor(n); if (!(n > 0) || n > maxCam()) return false; const v = custoCam(n), [x, y] = CB.vidro, [a, b] = CB.pilha; if (v > S.din) return false;
  L.camT = CB.espera; S.din -= v; ganhaL(n); L.trocas++; C.conta = 1.2; C.feliz = 3;
  for (let j = 0; j < 6; j++) voaL('nota', { x: EL.x, y: EL.y, z: 30 }, { x: a, y: b, z: 20 }, .3, null, j * .12); for (let j = 0; j < 5; j++) voaL('cris', { x, y, z: 26 }, { siga: EL, x: 0, y: 0, z: 30 }, .4, null, 1 + j * .08);
  dizL(EL.x, EL.y, 70, '+' + dinheiro(n), '#8ff6ff', 1.4); festaL(EL.x, EL.y, 20); som('feito'); salva(); return true;
}
/* a janela abre uma vez a cada parada no quadrado. para abrir de novo, é preciso sair dele. na espera, só a contagem aparece */
function cambioL(dt) {
  const L = S.lunar, C = BL.cam; if (L.camT > 0) L.camT = Math.max(0, L.camT - dt); C.t += dt; if (C.feliz > 0) C.feliz -= dt; if (C.conta > 0) C.conta -= dt;
  /* subiu de nível: avisa depois do aviso da compra */
  const nv = nivelCam(); if (C.nv && nv > C.nv && L.passo >= 4) BL.depois.push({ t: 4.5, f: () => { if (noLaco && nivelCam() === nv) faixa('Câmbio nível ' + nv, 'Agora ele troca até ' + cif(topoCam()) + ' de cada vez.', 'cambio'); } }); C.nv = nv;
  if (!dentro(EL, CB.zona)) { C.ja = false; C.seg = 0; return; } if (EL.anda || C.ja || L.passo < 4 || L.camT > 0) { C.seg = 0; return; } if ((C.seg += dt) > .25) { C.ja = true; if (noLaco) abreCam(); }
}
const minSeg = s => { s = Math.ceil(s); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
/* ---------- a janela: o que sai da Terra, o que entra na Lua, e a barra para escolher ---------- */
function abreCam() {
  const m = maxCam(), topo_ = topoCam(), passo = Math.max(1, Math.round(m / 20)); let n = Math.max(1, m);
  const lado = (ic, t, p) => { const c = novo('div', 'lb-pai'), b = novo('b', 'cb-v'); c.append(selo(ic, 44, 2.3), novo('span', '', t), b, novo('small', '', p)); return [c, b]; }, [da, vDa] = lado('nota', 'Você dá', 'Na Terra: $' + dinheiro(S.din)), [ga, vGa] = lado('cristal', 'Você recebe', 'Máximo: ' + dinheiro(topo_));
  const topo = novo('div', 'lb-par'), linha = novo('div', 'cb-l'), barra = novo('input', 'cb-b'), sim = botaoL('sim', () => { if (trocaCam(n)) { fechaL(); atualizaTopo(); } });
  const poe_ = v => { n = lim(Math.round(v), 1, Math.max(1, m)); barra.value = n; troca(vDa, '$' + dinheiro(m ? custoCam(n) : 0)); troca(vGa, '◆ ' + dinheiro(m ? n : 0)); }, bot = (t, d, nome) => { const b = botaoL('op', () => poe_(n + d * passo)); b.textContent = t; b.setAttribute('aria-label', nome); b.disabled = !m; return b; };
  barra.type = 'range'; barra.min = 1; barra.max = Math.max(1, m); barra.step = 1; barra.disabled = m < 2; barra.setAttribute('aria-label', 'Quantos cristais comprar'); barra.addEventListener('input', () => poe_(+barra.value));
  topo.append(da, novo('i', '', '='), ga); linha.append(bot('−', -1, 'Menos'), barra, bot('+', 1, 'Mais')); sim.disabled = !m; sim.textContent = m ? 'Trocar' : 'Falta dinheiro da Terra'; poe_(n);
  const nv = nivelCam(), sobe = CB.niveis[nv], barraN = novo('div', 'cb-n'); CB.niveis.forEach((_, i) => barraN.append(novo('i', i < nv ? 'ok' : ''))); const prox = novo('p', 'lb-n cb-p'); if (sobe) prox.append(novo('span', '', 'Nível ' + (nv + 1) + ': '), novo('b', '', abreNv(nv)[0]), novo('span', '', ', até ' + cif(sobe[0]))); else prox.textContent = 'O câmbio está no nível máximo.';
  janelaL('Câmbio nível ' + nv, barraN, prox, topo, linha, sim, novo('p', 'lb-n', (topo_ < CB.niveis[nv - 1][0] ? 'Este nível chega a ' + cif(CB.niveis[nv - 1][0]) + ' quando a sua renda na Lua subir. ' : '') + 'Depois de trocar, espere ' + CB.espera / 60 + ' minutos.'));
}
/* ---------- desenho ---------- */
/* gente no corpo e no cabelo, alienígena na pele e nas antenas. respira sem capacete */
const roupaCam = () => PXL['cam' + ESTILO] || (PXL['cam' + ESTILO] = vestir({ pele: '#5fb4f5', camisa: '#ffffff', calca: '#3b3570', cabelo: '#2a2140', estilo: '', sapato: '#1c1a30' }));
function desCambista(X, Y, e = 1, notas = 0, esp = false, passo = 0) {
  g.save(); g.translate(X, Y); g.scale(e, e); for (const d of [-1, 1]) { tubo(g, d * 5, -50, d * 9, -63, 2, '#3f8fd8'); disco(g, d * 9, -64, 3.4, '#1c1a30'); disco(g, d * 9, -64, 2.4, '#7dffc0'); }
  poe(roupaCam()['f' + (notas ? 1 : 0) + passo + (esp ? 'm' : '')], 0, 0); tri(g, [[-1.8, -23], [1.8, -23], [2.6, -14], [0, -11.5], [-2.6, -14]], '#ffc936'); for (let i = 0; i < notas; i++) poe(A.nota, esp ? 11 : -11, -altMao() + 1 - i * 3); g.restore();
}
ICL.cambio = (x, y) => { poe(A.nota, x - 3.4, y + 4); desCristal(x + 4.4, y + 2, .62); };
function zonaCam() { const on = S.lunar.passo >= 4 && maxCam() > 0; chaoZona(CB.zona, on ? '#7dffc0' : '#9aa0bd', on ? '#ffffff' : 'rgba(0,0,0,0)'); marca(CB.zona, 'cambio', on ? .95 : .35); }
function cenaCam(bota, ve, som_) {
  const [x, y] = CB.balcao; if (!ve(x, y, 150)) return; const calma = calmo.matches, C = BL.cam, L = S.lunar;
  /* a placa, atrás dele */
  bota(x + y - 1.9, () => { const p = (v, z) => PL(-2, v, z); for (const v of [12, 14]) tubo(g, ...p(v, 0), ...p(v, 70), 3, '#5b677f'); tri(g, [p(11.8, 70), p(14.2, 70), p(14.2, 98), p(11.8, 98)], '#7dffc0'); tri(g, [p(11.9, 72), p(14.1, 72), p(14.1, 96), p(11.9, 96)], '#171536'); const [X, Y] = p(13, 84); g.save(); g.translate(X, Y); g.transform(1, -.5, 0, 1, 0, 0); poe(A.nota, -11, 3); g.fillStyle = '#ffffff'; g.fillRect(-2.5, -2.4, 6, 1.6); g.fillRect(-2.5, 1, 6, 1.6); desCristal(13, 4, .9); g.restore(); });
  /* ele vai do vidro à pilha de notas, e conta o dinheiro na troca */
  { const u = calma || C.feliz > 0 ? 0 : C.t % 9, v = u < 4 ? 0 : u < 4.8 ? (u - 4) / .8 : u < 8.2 ? 1 : (9 - u) / .8, anda = u > 4 && u < 4.8 || u > 8.2, ay = 12.75 + v * .6; bota(x + y - .9, () => { const [X, Y] = PL(-1.4, ay); som_(X, Y, 11); desCambista(X, Y - (C.feliz > 0 && C.conta <= 0 && !calma ? Math.abs(Math.sin(C.feliz * 9)) * 6 : 0), 1, C.conta > 0 ? 1 + Math.floor((1.2 - C.conta) * 4) : 0, u > 8.2 || u < 4, anda ? (C.t * 7 | 0) % 4 : 0); }); }
  bota(x + y, () => {
    caixaL(x, y, 0, .38, .98, 0, 15, '#4a5478'); caixaL(x, y, 0, .48, 1.06, 15, 17.500, '#eef2f8'); const a = PL(x + .39, y - .98, 5), b = PL(x + .39, y + .98, 5); tri(g, [a, b, [b[0], b[1] - 3.4], [a[0], a[1] - 3.4]], '#7dffc0');
    { const [X, Y] = PL(...CB.pilha, 17.500); for (let i = 0; i < Math.min(6, 1 + L.trocas); i++) poe(A.nota, X, Y - i * 3); }
    /* o cristal cresce dentro do vidro */
    const [X, Y] = PL(...CB.vidro, 17.500), u = cresceCam(); disco(g, X, Y, 13, '#5b677f', 6.5); disco(g, X, Y - 2, 11.5, '#2a2140', 5.6); if (u >= 1) brilhoL(X, Y - 12, 24, calma ? .55 : .5 + Math.sin(BL.t * 4) * .2); desCristal(X, Y - 5, .3 + u * .95); g.fillStyle = 'rgba(170,235,255,.24)'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X, Y - 12, 11, 17, 0, Math.PI, 0); g.lineTo(X + 11, Y - 2); g.ellipse(X, Y - 2, 11, 5.4, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
  });
}
function rotuloCam(bal) {
  if (S.lunar.passo < 4 || dist(EL, meioDe(CB.zona)) > 5) return; const [X, Y] = PL(-1.4, 13, 108), n = S.lunar.camT <= 0; bal(X, Y, n ? 'Câmbio nível ' + nivelCam() + ': até ' + cif(topoCam()) : 'Próxima troca: ' + minSeg(S.lunar.camT), '', n ? '#7dffc0' : '#ffffff', .9);
}
