/* Henbot Farm — topo, botões, loja, visual e avisos, em HTML por cima do jogo. */
'use strict';
const novo = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
/* desenha um ícone do jogo dentro de um canvas pequeno */
function selo(n, px = 40, e = 2.1) { const c = novo('canvas', 'selo'), d = Math.min(3, devicePixelRatio || 1); c.width = c.height = px * d; c.style.width = c.style.height = px + 'px'; c.setAttribute('aria-hidden', 'true'); repinta(c, n, px, e); return c; }
function repinta(c, n, px, e) { const x = c.getContext('2d'), d = Math.min(3, devicePixelRatio || 1); x.setTransform(d * e, 0, 0, d * e, 0, 0); x.clearRect(0, 0, 99, 99); comG(x, () => icone(n, px / 2 / e, px / 2 / e)); }
const ui = { aba: null, aberto: null, taxa: 0, xp: 1 };
const troca = (e, t) => { if (e.textContent !== t) e.textContent = t; }, temLoja = () => S.passo >= 4;

/* ---------- topo e botões, atualizados algumas vezes por segundo ---------- */
let mostra$ = 0;
function atualizaTopo() {
  if (naLua()) { topoLunar(); return; }
  /* o número do dinheiro sobe rolando, para dar gosto */
  const d = S.din - mostra$; mostra$ = Math.abs(d) < 2 ? S.din : mostra$ + d * .35; troca($('v-din'), dinheiro(mostra$));
  /* renda calculada: só muda com compra ou melhoria, e pulsa quando sobe */
  const x = temLoja() ? taxa() : 0, tx = x ? '$' + (x < 100 ? virg(x, 1) : dinheiro(x)) + ' por segundo' : ''; if ($('v-taxa').textContent !== tx) { if (x > ui.taxa + .05) anima($('v-taxa'), [{ transform: 'none', color: '#a8ff9e' }, { transform: 'scale(1.18)', color: '#a8ff9e' }, { transform: 'none', color: '#ffffff' }], { duration: 700, easing: 'ease-out' }); ui.taxa = x; troca($('v-taxa'), tx); }
  const n = totalGal(), p = R.galinha(n), cheio = n >= S.vagas; troca($('v-gal'), n + '/' + S.vagas);
  const b = $('choca'); b.disabled = cheio || S.din < p; troca($('v-choca'), cheio ? 'Cheio' : '$' + dinheiro(p)); b.setAttribute('aria-label', cheio ? 'Sem espaço para galinhas' : 'Comprar galinha por $' + dinheiro(p));
  $('loja').hidden = !temLoja(); $('bt-equipe').hidden = !S.pess.length; $('bt-equipe').classList.toggle('tem', S.pess.some(p => !p.posto)); if (!$('equipe').hidden && (eq.t -= .1) <= 0) { eq.t = 1; renovaEquipe(); } if (!$('ferram').hidden && (fe.t -= .1) <= 0) { fe.t = 1; renovaFerramentas(); } mostraDicas(); $('loja').classList.toggle('tem', abas().some(a => a.itens.some(pode))); $('loja').classList.toggle('chama', !S.viu);
  { const b = $('bt-ferr'), pf = S.oficina && postos().some(podeF); b.hidden = !S.oficina; b.classList.toggle('tem', pf); } $('bt-mapa').hidden = !temLoja(); $('bt-mapa').classList.toggle('tem', placas.some(p => p.ve() && Object.values(LOTES).some(L => L.placa === p.id) && S.din >= p.preco - p.pago)); if (!$('mapa').hidden) desMapa(); avisosTopo(); $('cx-pec').hidden = !S.ferro || !(noTopo('ferro') || noTopo('oficina')); troca($('v-pec'), String(S.pecas)); document.body.classList.toggle('f2', S.fase > 1); atualizaMeta(); atualizaNivel(); mostraDestaque(); botaoSim(); if (!$('painel').hidden) atualizaLoja();
}

/* do outro lado da rua: o próximo ônibus e a encomenda, com o tempo. tocar leva até lá */
const TOPO = {};
function avisoT(id, ic, texto, pressa) { const b = $(id); b.hidden = !texto; if (!texto) return; if (TOPO[id] !== ic) { TOPO[id] = ic; b.querySelectorAll('.selo').forEach(q => q.remove()); b.prepend(...ic.split(' ').map(i => selo(i, 20, 1.1))); } troca(b.querySelector('span'), texto); b.classList.toggle('pressa', !!pressa); }
/* o topo mostra só o lugar mais novo e a missão da Lua. o contador de um lugar antigo volta enquanto o jogador está nele */
const estaEm = id => { const L = LOTES[id]; return eu.x > L.x - 1 && eu.x < L.x + L.w + 1 && eu.y > L.y - 1 && eu.y < L.y + L.h + 1; }, novoL = () => S.lab ? 'lab' : S.data ? 'data' : S.heli ? 'heli' : S.cidade ? 'cidade' : S.oficina ? 'oficina' : 'ferro', noTopo = id => novoL() === id || estaEm(id);
function avisosTopo() {
  const C = noTopo('cidade') ? S.cidade : null, E = noTopo('heli') && S.heli && S.heli.enc; avisoT('cx-bus', C ? 'onibus ' + IC_P[C.quer] : '', C ? (C.bus && C.bus.est !== 'sai' ? 'Chegou' : C.bus ? '...' : relogio(Math.ceil(C.t))) : '', C && !C.bus && C.t < 15 && C[C.quer] < precisaB()); avisoT('cx-enc', 'encomenda', E ? relogio(Math.ceil(E.t)) : '', E && E.t < 20);
  avisoHacker(); avisoRumo();
  /* a ordem geral só aparece enquanto vale */
  const D = S.data, o = D && noTopo('data') && ordemAtiva(); avisoT('cx-ord', 'equipe', o ? '2x ' + Math.ceil(ordemT - S.t) + ' s' : ''); $('cx-ord').classList.toggle('dobro', !!o);
  /* com o laboratório, quanto falta para a fusão. antes dele, quantos foguetes já subiram dos que liberam o laboratório. o combustível fica ao lado da base */
  if (S.lab) { const L = S.lab, q = L.tan >= custoC(); avisoT('cx-frio', q || FUS.est ? 'lab' : 'dados', estaEm('data') ? '' : FUS.est ? '...' : q ? 'Nova galinha!' : L.tan + '/' + custoC(), q && !FUS.est); return; }
  avisoT('cx-frio', 'foguete', D ? Math.min(D.testes, VOOS.length) + '/' + VOOS.length + ' foguetes' : '', !!D && D.testes >= VOOS.length);
}
for (const [b, l] of [['cx-bus', 'cidade'], ['cx-enc', 'heli'], ['cx-ord', 'data'], ['cx-frio', '']]) $(b).addEventListener('click', () => vaiLugar(lugaresM().find(q => q.id === (l || (S.data.testes >= VOOS.length ? 'lab' : 'data')))));
/* ---------- primeiras vezes: só três destaques, um por vez: galinha, receber a primeira missão e loja ---------- */
function destaque() {
  if (CENA || parado() || ['painel', 'equipe', 'mapa', 'ferram'].some(i => !$(i).hidden)) return null; if (naLua()) return destaqueL(); const galinha = totalGal() < S.vagas && S.din >= R.galinha(totalGal()), loja = temLoja() && abas().some(a => a.itens.some(pode));
  if (S.passo === 3) return galinha ? 'choca' : null; if (S.passo < 3) return null;
  if (S.nmis === 0 && verMissao(0) && verMissao(0).ok) return 'meta'; return S.nmis === 1 && S.compras < 2 && loja ? 'loja' : null;
}
let alvoD = null;
function mostraDestaque() {
  const id = destaque(); if (id !== alvoD) { if (alvoD) $(alvoD).classList.remove('pula'); if (id) $(id).classList.add('pula'); alvoD = id; }
}
/* ---------- loja ---------- */
const linhas = [];
/* eq: abre a equipe da Lua, que usa a mesma janela da loja */
function abre(i, eq = 0) {
  const A_ = abas().filter(a => !!a.eq === !!eq); troca($('pn-t'), eq ? 'Equipe' : 'Loja'); $('abas').hidden = !!eq; ui.aba = lim(i, 0, A_.length - 1); S.viu = true; const nav = $('abas'), lista = $('lista'); $('painel').hidden = false; $('baixo').hidden = true; $('faixa').hidden = true;
  nav.replaceChildren(...A_.map((a, j) => { const b = novo('button', j === ui.aba ? 'aba at' : 'aba', a.aba); b.type = 'button'; b.setAttribute('aria-pressed', j === ui.aba); b.addEventListener('click', () => { ui.aberto = null; abre(j, eq); }); return b; })); if (nav.children[ui.aba].scrollIntoView) nav.children[ui.aba].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  linhas.length = 0; lista.replaceChildren(...A_[ui.aba].itens.map(it => {
    const li = novo('div', 'item'), icn = it.ic || it.id, info = novo('button', 'info'), tx = novo('span', 'tx'), nome = novo('b'), faz = novo('span', 'faz', it.faz), v = novo('span', 'val'), pi = novo('span', 'pips'), aj = novo('i', 'aj', '?'), compra = novo('button', 'compra'), dica = novo('p', 'dica', it.dica), ic = selo(icn, 44, 2.35);
    info.type = compra.type = 'button'; tx.append(nome, faz, v, pi); info.append(ic, tx, aj); li.append(info, compra, dica); dica.hidden = ui.aberto !== it.id;
    info.addEventListener('click', () => { const ab = dica.hidden; for (const l of linhas) l.dica.hidden = true; dica.hidden = !ab; ui.aberto = ab ? it.id : null; info.setAttribute('aria-expanded', ab); });
    compra.addEventListener('click', () => { if (melhora(it)) { li.classList.remove('pulo'); void li.offsetWidth; li.classList.add('pulo'); repinta(ic, icn, 44, 2.35); atualizaTopo(); } });
    linhas.push({ it, li, nome, v, pi, compra, dica }); return li;
  })); atualizaLoja();
}
function atualizaLoja() {
  for (const { it, li, nome, v, pi, compra } of linhas) {
    const n = nivelI(it), c = precoDe(it), fa = it.falta && it.falta(); troca(nome, nomeDe(it)); troca(v, fa || (c === undefined ? comBonus(it.id, n) : comBonus(it.id, n) + ' → ' + comBonus(it.id, n + 1)));
    v.classList.toggle('erro', !!fa); troca(compra, c === undefined ? 'Máximo' : cif(c)); compra.disabled = !pode(it); compra.classList.toggle('max', c === undefined); compra.setAttribute('aria-label', nomeDe(it) + ': ' + (c === undefined ? 'no máximo' : 'comprar por ' + cif(c)));
    if (pi.childElementCount !== it.p.length) pi.replaceChildren(...it.p.map(() => novo('i'))); for (let j = 0; j < it.p.length; j++) if (pi.children[j]) pi.children[j].classList.toggle('ok', j < n); li.classList.toggle('trava', !!fa); compra.classList.remove('pula');
  }
  chamaCompra();
}
/* na primeira visita, o primeiro item que dá para comprar também chama */
function chamaCompra() { if (S.compras < 1) { const l = linhas.find(q => pode(q.it)); if (l) l.compra.classList.add('pula'); } }
function fecha() { $('equipe').hidden = $('mapa').hidden = $('ferram').hidden = true; ui.aba = null; $('painel').hidden = true; $('baixo').hidden = false; }

/* ---------- avisos e escolha de visual ---------- */
function aviso(titulo, texto, botao = 'Continuar', f, figura) { fecha(); $('av-f').replaceChildren(...(figura ? [figura] : [])); troca($('av-t'), titulo); troca($('av-p'), texto); troca($('av-b'), botao); $('aviso').hidden = false; ui.depois = f; $('av-b').focus({ preventScroll: true }); }
const parado = () => !$('aviso').hidden || !$('visual').hidden || !$('premio').hidden || !$('encom').hidden || !$('labj').hidden || LUAC.t >= 0 || VIA.t >= 0;
function mudaFonte() { document.documentElement.style.setProperty('--fonte', FONTES[FONTE][1]); }
function abreVisual() {
  $('vs-cam').replaceChildren(...CAMERAS.map(([n], i) => { const b = novo('button', i === modoCam ? 'op at' : 'op', n); b.type = 'button'; b.setAttribute('aria-pressed', i === modoCam); b.addEventListener('click', () => { trocaCamera(i); abreVisual(); }); return b; }));
  const opcoes = (id, O, at, f) => $(id).replaceChildren(...Object.keys(O).map(k => { const b = novo('button', k === at ? 'op at' : 'op', O[k]); b.type = 'button'; b.setAttribute('aria-pressed', k === at); b.addEventListener('click', () => { f(k); guardaVisual(); abreVisual(); }); return b; }));
  opcoes('vs-sons', SONS, SOM, k => { mudaSom(k); amostra(); });
  fecha(); if ($('visual').hidden) { $('vs-cod').hidden = $('vs-usa').hidden = $('vs-msg').hidden = $('vs-copias').hidden = true; $('vs-volta').hidden = !podeVoltar().length; } $('visual').hidden = false;
}
const recado = t => { troca($('vs-msg'), t); $('vs-msg').hidden = !t; };
$('vs-copia').addEventListener('click', async () => { const c = $('vs-cod'); $('vs-usa').hidden = $('vs-copias').hidden = true; c.value = codigo(); if (!copiaS && !travado) { c.hidden = true; recado('Jogue um pouco antes de copiar.'); return; } try { await navigator.clipboard.writeText(c.value); c.hidden = true; recado('Copiado. Cole nas suas notas para guardar.'); } catch { c.hidden = false; c.readOnly = true; c.focus(); c.select(); c.setSelectionRange(0, c.value.length); recado('Segure o texto para copiar e guarde nas suas notas.'); } });
$('vs-cola').addEventListener('click', () => { const c = $('vs-cod'); $('vs-copias').hidden = true; c.readOnly = false; c.value = ''; c.hidden = $('vs-usa').hidden = false; recado('Cole o código. Ele troca o Jogo ' + jogoN() + '.'); c.focus(); });
$('vs-usa').addEventListener('click', () => { if (!usaCodigo($('vs-cod').value)) recado('Esse código não é válido. Copie de novo, inteiro.'); });
/* cópias de segurança que abrem, da mais nova para a mais antiga */
const podeVoltar = () => copias().filter(c => c.tipo !== 'falhou').sort((a, b) => b.q - a.q).slice(0, 6);
$('vs-volta').addEventListener('click', () => { $('vs-cod').hidden = $('vs-usa').hidden = true; recado('Escolha uma cópia. O jogo de agora também fica guardado.'); $('vs-copias').hidden = false; $('vs-copias').replaceChildren(...podeVoltar().map(c => { const q = new Date(c.q), z = n => String(n).padStart(2, '0'), b = novo('button', 'op', z(q.getDate()) + '/' + z(q.getMonth() + 1) + ' às ' + z(q.getHours()) + ':' + z(q.getMinutes()) + ', nível ' + c.niv + ', $' + dinheiro(c.din)); b.type = 'button'; b.addEventListener('click', () => usaCopia(c)); return b; })); });
/* dinheiro para teste: entra na conta na hora, sem contar como renda nem como venda */
/* só aparece em aparelho que já tinha jogo antes desta regra, ou com o jogo aberto direto do disco. ali, cinco toques em "Opções" mostram ou escondem. para quem chega pelo link, não existe */
const chaveT = 'granja-de-robos-teste', guardado = c => { try { return localStorage.getItem(c); } catch { return null; } }, poeT = v => { try { localStorage.setItem(chaveT, v); } catch { /* sem espaço ou bloqueado */ } $('vs-teste').hidden = v !== '1'; };
if (R.teste) { const v = guardado(chaveT) || (guardado('granja-de-robos-1') || guardado('granja-de-robos-2') ? '1' : '0'), dono = v !== '0' || location.protocol === 'file:'; poeT(v); let n = 0, t0 = 0; if (dono) $('vs-t').addEventListener('click', () => { const t = performance.now(); n = t - t0 < 700 ? n + 1 : 1; t0 = t; if (n === 5) { n = 0; poeT($('vs-teste').hidden ? '1' : 'escondido'); } }); $('vs-din').replaceChildren(...[[1e3, '+$1 mil'], [1e5, '+$100 mil'], [1e7, '+$10 mi']].map(([v, t]) => { const b = novo('button', 'op', t); b.type = 'button'; b.addEventListener('click', () => { S.din += v; mostra$ = S.din; if (S.passo < 4) S.passo = 4; atualizaTopo(); salva(); }); return b; })); }
/* dois jogos guardados: dá para testar o começo sem perder a granja */
$('vs-jogos').replaceChildren(...[1, 2].map(n => { const at = n === jogoN(), b = novo('button', at ? 'op at' : 'op', 'Jogo ' + n); b.type = 'button'; b.setAttribute('aria-pressed', at); b.addEventListener('click', () => { if (!at) mudaJogo(n); }); return b; }));
/* botão da câmera: cada toque passa para a próxima distância */
let tCam = 0;
function mostraCamera() { const n = CAMERAS[modoCam][0]; $('zoom').setAttribute('aria-label', 'Câmera: ' + n.toLowerCase() + '. Tocar para mudar'); [...$('zm-n').children].forEach((e, i) => e.classList.toggle('ok', i === modoCam)); }
function trocaCamera(i) { mudaCamera(i); mostraCamera(); }
$('zoom').addEventListener('click', () => { trocaCamera(modoCam + 1); troca($('zm-t'), 'Câmera: ' + CAMERAS[modoCam][0].toLowerCase()); $('zm-t').hidden = false; clearTimeout(tCam); tCam = setTimeout(() => { $('zm-t').hidden = true; }, 1400); });
/* a loja abre onde há algo que dá para comprar: a aba nova pode estar fora da tela */
$('loja').addEventListener('click', () => { const A = abas().filter(a => !a.eq), i = ui.aba || 0; abre(A[i] && A[i].itens.some(pode) ? i : Math.max(0, A.findIndex(a => a.itens.some(pode)))); }); $('fecha').addEventListener('click', fecha); $('opcoes').addEventListener('click', abreVisual); $('vs-ok').addEventListener('click', () => { if (travado) location.reload(); $('visual').hidden = true; });
$('av-b').addEventListener('click', () => { $('aviso').hidden = true; if (ui.depois) ui.depois(); ui.depois = null; });
let certeza = 0; $('vs-zera').addEventListener('click', () => { if (!certeza) { certeza = 1; troca($('vs-zera'), 'Toque de novo para recomeçar o Jogo ' + jogoN()); setTimeout(() => { certeza = 0; troca($('vs-zera'), 'Recomeçar do zero'); }, 3000); return; } apagaJogo(); });
/* ícones fixos do topo e dos botões. refeitos quando a fábrica abre */
const seloFixos = () => { for (const [id, n, px, e] of [['cx-din', 'nota', 22, 1.15], ['cx-gal', 'gal', 24, 1.35], ['choca', 'gal', 30, 1.7], ['loja', 'loja', 24, 1.25], ['cx-pec', 'peca2', 20, 1.15], ['bt-mapa', 'mapa', 26, 1.4], ['bt-ferr', 'oficina', 26, 1.4], ['bt-equipe', 'equipe', 24, 1.25]]) { const c = $(id).querySelector('.selo'); if (c) c.remove(); $(id).prepend(selo(n, px, e)); } };
