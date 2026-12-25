/* Henbot Farm — guarda o jogo neste aparelho e paga o que rendeu enquanto estava fechado. */
'use strict';
/* NUNCA mudar estes nomes nem o que os campos querem dizer: há jogadores com granja guardada aqui. testes/progresso.js confere. */
const VERSAO = '74066c78', FORMATO = 2; // publicar.py troca 'dev' pela marca de cada versão
const GAVETA = 'granja-de-robos-' + jogoN(), GAVETA_V = 'granja-de-robos-visual'; let apagado = false, vistoQ = 0; // vistoQ = a hora mais adiantada que o jogo já viu: voltar o relógio e adiantar de novo não paga duas vezes
const le = c => { try { return JSON.parse(localStorage.getItem(c)); } catch { return null; } }, grava = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch { /* sem espaço ou bloqueado: joga sem salvar */ } };
const lido = c => { try { return localStorage.getItem(c); } catch { return null; } };
let copiaS = null; // o último progresso, também na memória: dá para copiar mesmo se o navegador não deixar guardar
/* campos que esta versão não conhece: ficam como vieram, para uma versão não apagar o que outra guardou */
let bruto = {}, ultTotal = 0;
const comResto = o => { for (const k in bruto) if (!tem_(o, k) && k !== '__proto__') o[k] = bruto[k]; o.n = { ...soNumeros(bruto.n), ...o.n }; o.pago = { ...soNumeros(bruto.pago), ...o.pago }; return o; };
/* duas abas abertas: só a última grava. sem isto, a aba esquecida apagava o que a outra jogou */
const ABA = Math.random().toString(36).slice(2), donaAba = () => { try { localStorage.setItem(GAVETA + '-aba', ABA); } catch { /* bloqueado */ } };
function outraAba() { const d = lido(GAVETA + '-aba'); if (!d || d === ABA) return false; if (!apagado) { apagado = true; $('visual').hidden = true; aviso('Jogo aberto em outra aba', 'Seu progresso está salvo lá.', 'Continuar aqui', () => location.reload()); } return true; }
let avisouG = false;
function salva() {
  if (apagado || S.passo < 1 || outraAba()) return;
  if (![S.din, S.total, S.xp, S.niv, S.vend].every(Number.isFinite) || S.total < ultTotal) return; // conta quebrada por um erro: melhor ficar com o último progresso bom
  const o = comResto({ v: 2, q: Date.now(), maiorQ: vistoQ = Math.max(vistoQ, Date.now()), taxa: intacta(taxa), din: S.din + S.noCaixa + S.noCaixa2, total: S.total, vend: S.vend, compras: S.compras, vagas: S.vagas, nivel: S.nivel, gal: S.hen.length, passo: S.passo, n: S.n, gente: S.gente, xp: S.xp, niv: S.niv, premios: S.premios, oferta: S.oferta, bonus: S.bonus, feitas: S.feitas, mis: S.mis, nmis: S.nmis, voos: S.voos, cidade: S.cidade && { ovo: S.cidade.ovo, pint: S.cidade.pint, t: Math.max(8, S.cidade.t), quer: S.cidade.quer, n: S.cidade.n, vend: S.cidade.vend }, heli: S.heli && { n: S.heli.n, enc: S.heli.enc }, data: S.data && { ops: S.data.ops, mapa: S.data.mapa, est: S.data.est, leva: S.data.leva, tan: NAVE.est === 'conta' || NAVE.est === 'embarca' ? NAVE.gasto : S.data.tan, mesa: S.data.mesa, testes: S.data.testes, ordens: S.data.ordens, lev: S.data.lev }, lab: S.lab, lunar: S.lunar && { ...S.lunar, q: S.lunar.em ? Math.max(Date.now(), vistoQ) : S.lunar.q }, hack: S.hack && { t: Math.max(30, S.hack.t), q: S.hack.q, f: S.hack.f, conta: S.hack.conta, levou: S.hack.levou, pegos: S.hack.pegos, danos: S.hack.danos }, viu: S.viu, bots: robosC(), usina: S.usina, bat: S.bat, usadas: S.usadas, contratos: S.contratos, chegou: S.chegou, poleiro: S.poleiro, ferro: S.ferro, oficina: S.oficina, pecas: S.pecas, cavou: S.cavou, ferr: S.ferr, ajudas: S.ajudas, dicas: S.dicas, montes: S.montes, pess: S.pess.map(p => ({ cor: p.cor, nome: p.nome, ef: p.ef, sal: p.sal, prazo: p.prazo, posto: p.posto, feito: p.feito || 0 })), balcao: Math.min(S.balcao, val('balcao')), leva: S.leva, pago: Object.fromEntries(placas.map(p => [p.id, p.pago])),
    fase: S.fase, pint: S.pint, pintos: S.pintos, viagens: S.viagens, incub: S.incub.map(I => ({ ov: I.ov, t: 0, pr: I.pr })), torre: S.torre === null ? null : S.torre + S.corre.length, drones: S.drones.length, bau: (naDoca() || { n: 0 }).n, fim: S.fim, eu: [eu.x, eu.y] });
  copiaS = o; o.jv = VERSAO; const s = JSON.stringify(o); if (guardaEm(GAVETA, s)) { ultTotal = S.total; if (Date.now() - ultCopia > 72e6) guardaCopia(s, 'dia'); }
  else if (!avisouG && S.compras && !parado()) { avisouG = true; aviso('Progresso sem guardar', 'Este navegador não está guardando o jogo. Antes de fechar, use Copiar progresso no menu Aa.', 'Entendi'); }
}
/* cópias de segurança: antes de cada versão nova, uma por dia, e antes de trocar ou recomeçar. ficam as 3 últimas de cada tipo */
const COPIAS = GAVETA + '-copias'; let ultCopia = 0;
const copias = () => { const L = le(COPIAS); return (Array.isArray(L) ? L : []).filter(c => obj(c) && typeof c.t === 'string'); };
function guardaEm(c, s) { for (let i = 0; i < 2; i++) try { localStorage.setItem(c, s); return true; } catch { if (i || c !== GAVETA) return false; try { localStorage.setItem(COPIAS, JSON.stringify(copias().slice(0, 2))); } catch { return false; } } } // sem espaço: o jogo vale mais que as cópias
function guardaCopia(s, tipo) {
  let d = null; try { d = JSON.parse(s); } catch { /* estragado */ } if (!s || (tipo !== 'falhou' && !(obj(d) && d.total >= 100))) return;
  const vezes = {}, L = [{ t: s, tipo, q: Date.now(), din: obj(d) ? numero(d.din) || 0 : 0, niv: obj(d) ? numero(d.niv) || 1 : 1 }, ...copias().filter(c => c.t !== s)].filter(c => (vezes[c.tipo] = (vezes[c.tipo] || 0) + 1) <= 3);
  if (guardaEm(COPIAS, JSON.stringify(L)) && tipo !== 'falhou') ultCopia = Date.now();
}
/* confere o que veio do aparelho antes de usar: tipo certo e dentro do limite. o que estiver errado é descartado, e o jogo usa o valor inicial */
const TETO = { din: 1e15, total: 1e15, taxa: 1e12, vend: 1e12, xp: 5e4, niv: 9999, gal: 120, bots: 3, drones: 2, vagas: 120, compras: 9999, passo: 9, nivel: 1, fase: 2, bat: 2, pecas: 1e6, balcao: 500, leva: 500, pint: 500, bau: 99, torre: 200, nmis: 9999, voos: 1e6, viagens: 1e7, pintos: 1e9, cavou: 1e7, contratos: 1e5, chegou: 1e4, ajudas: 1e6, usadas: 1e6, q: 9e15 };
const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), numero = (v, m = 1e15) => typeof v === 'number' && Number.isFinite(v) ? lim(v, 0, m) : undefined, soNumeros = (o, m) => obj(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => numero(v) !== undefined).map(([k, v]) => [k, numero(v, m)])) : undefined, tem_ = (O, k) => Object.prototype.hasOwnProperty.call(O, k);
function confere(d) {
  for (const c in TETO) if (tem_(d, c) && d[c] !== null) d[c] = numero(d[c], TETO[c]); for (const c of ['din', 'gal', 'bots', 'passo', 'q', 'taxa']) if (d[c] === undefined || d[c] === null) d[c] = 0;
  d.n = soNumeros(d.n, 99) || {}; for (const c of ['bonus', 'feitas']) if (tem_(d, c)) d[c] = soNumeros(d[c], 99); if (d.v === 2) d.pago = soNumeros(d.pago) || {}; for (const c of ['ferr', 'dicas', 'viu']) if (tem_(d, c) && !obj(d[c])) d[c] = undefined; if (d.ferr) d.ferr = soNumeros(d.ferr, 3);
  if (d.bonus) for (const k in d.bonus) if (!tem_(SEMPRE, k)) delete d.bonus[k]; d.gente = Array.isArray(d.gente) ? d.gente.filter(obj).map(p => ({ cor: numero(p.cor, 11), vezes: numero(p.vezes) || 0, est: numero(p.est, 4) || 0, ...(Number.isInteger(p.outro) && PAL[p.outro] && { outro: p.outro }) })) : [];
  if (tem_(d, 'incub')) d.incub = Array.isArray(d.incub) ? d.incub.filter(obj).slice(0, 2).map(I => ({ ov: numero(I.ov, 999) || 0, t: 0, pr: numero(I.pr, 99) || 0 })) : undefined; if (d.fase > 1 && !(d.incub && d.incub.length)) d.incub = [{ ov: 0, t: 0, pr: 0 }];
  for (const [c, m, q] of [['usina', 1, 3], ['montes', 1, 5]]) if (d[c]) d[c] = Array.isArray(d[c]) ? d[c].slice(0, q).map(v => numero(v, m) || 0) : undefined; if (d.montes && d.montes.length < MONTES.length) d.montes = MONTES.map(() => 1); if (d.usina && d.usina.length < USINA.quantas) d.usina = Array(USINA.quantas).fill(0);
  if (tem_(d, 'premios')) d.premios = Array.isArray(d.premios) ? d.premios.filter(v => numero(v)).slice(0, 200) : []; const vale = o => obj(o) && (o.g ? tem_(ITEM, o.g) : o.s ? tem_(SEMPRE, o.s) : tem_(AGORA, String(o.a))); if (tem_(d, 'oferta')) d.oferta = [0, 1, 2].map(i => Array.isArray(d.oferta) && vale(d.oferta[i]) ? d.oferta[i] : null);
  if (tem_(d, 'mis')) d.mis = [0, 1, 2].map(i => { const q = Array.isArray(d.mis) ? d.mis[i] : null; return obj(q) && (METAS.some(m => m[0] === q.id) || PEDIDOS.some(p => p.id === q.p)) && Object.values(q).every(v => typeof v !== 'number' || Number.isFinite(v)) ? q : null; });
  d.pess = (Array.isArray(d.pess) ? d.pess : []).filter(p => obj(p) && Number.isInteger(p.cor) && p.cor >= 0 && p.cor < PAL.length).slice(0, 20).map(p => ({ ...p, nome: typeof p.nome === 'string' ? p.nome.slice(0, 14) : undefined, ef: numero(p.ef, 99), sal: numero(p.sal), prazo: numero(p.prazo, 9999), feito: numero(p.feito) || 0, posto: typeof p.posto === 'string' && tem_(POSTOS, p.posto) && !(p.posto === 'cidade' && !d.cidade) && !(p.posto === 'heli' && !d.heli) && !(p.posto === 'data' && !d.data) && !(p.posto === 'lab' && !d.lab) ? p.posto : null }));
  if (d.cidade) d.cidade = obj(d.cidade) ? { ovo: numero(d.cidade.ovo, 999) || 0, pint: numero(d.cidade.pint, 999) || 0, t: numero(d.cidade.t, 90) || 8, quer: d.cidade.quer === 'pint' ? 'pint' : 'ovo', n: numero(d.cidade.n) || 0, vend: numero(d.cidade.vend) || 0 } : null;
  if (d.heli) { const E = obj(d.heli) && obj(d.heli.enc) ? d.heli.enc : null; d.heli = { n: numero(d.heli.n) || 0, enc: E && [E.ovo, E.pint, E.t, E.pr].every(v => numero(v) !== undefined) ? { ovo: numero(E.ovo, 9999), pint: numero(E.pint, 9999), t: numero(E.t, 200), pr: numero(E.pr), i: numero(E.i, 2) || 0 } : null }; }
  /* a central. antes dela, só no teste, o lugar era de fileiras: a segunda vira as operações, a terceira o mapa, e o resto volta em dinheiro */
  if (d.data) { const D = obj(d.data) ? d.data : {}, f = Array.isArray(D.c) ? Math.min(6, D.c.length) : 0; d.data = novaSala(); for (const [c, m] of [['ops', 1], ['mapa', 1], ['est', DAT.cabe], ['leva', 99], ['tan', DAT.custo[1]], ['mesa', DAT.ordem - 1], ['testes', 1e6], ['ordens', 1e6], ['lev', 1e9]]) if (numero(D[c], m) !== undefined && !f) d.data[c] = Math.floor(numero(D[c], m)); if (f) { d.data.ops = f > 1 ? 1 : 0; d.data.mapa = f > 2 ? 1 : 0; d.din += [0, 0, 0, 0, 15e6, 36e6, 65e6][f]; } }
  /* o laboratório. alb = galinhas que já nasceram: n = quantas vezes, t = talento (1 a 3), a = aprovada no simulador */
  if (d.lab && !d.data) d.data = novaSala(); if (d.lab) { const D = obj(d.lab) ? d.lab : {}, L = { ...D, ...novoLab() }; for (const [c, m] of [['esc', 1], ['sim', 1], ['tan', LAB.custo[2]], ['azar', 99], ['fus', 1e6], ['trei', 99], ['apr', 99], ['lua', 1], ['nave', 1]]) L[c] = Math.floor(numero(D[c], m) || 0); if (obj(D.alb)) for (const i of Object.keys(D.alb)) { const q = tem_(GALA, i) && D.alb[i]; /* na ordem em que nasceram */ if (obj(q)) { delete L.alb[i]; L.alb[i] = { n: Math.max(1, Math.floor(numero(q.n, 1e6) || 1)), t: Math.floor(numero(q.t, 3) || 0), a: Math.floor(numero(q.a, 1) || 0) }; } } if (Array.isArray(D.par) && D.par.length === 2 && D.par[0] !== D.par[1] && D.par.every(i => typeof i === 'string' && tem_(L.alb, i))) L.par = [...D.par]; if (L.lua) L.nave = 1; /* chegou à Lua antes de existir a obra: o foguete já é dele */ d.lab = L; }
  if (tem_(d, 'lunar')) d.lunar = confereLunar(d.lunar);
  if (d.hack) { const h = obj(d.hack) ? d.hack : {}; d.hack = { ...novoHack(), t: numero(h.t, HK.entre[1]) || HK.primeiro, q: typeof h.q === 'string' && tem_(MAQ, h.q) ? h.q : null }; for (const [c, m] of [['f', 1], ['conta', HK.guarda], ['levou'], ['pegos', 1e6], ['danos', 1e6]]) d.hack[c] = numero(h[c], m) || 0; }
  if (!Array.isArray(d.eu) || d.eu.length !== 2 || !d.eu.every(v => typeof v === 'number' && Math.abs(v) < 200)) d.eu = [8, 9.4]; for (const c of ['poleiro', 'ferro', 'oficina', 'fim']) if (tem_(d, c)) d[c] = !!d[c]; return d;
}
/* abre a granja guardada. nada aqui apaga progresso: o que não abrir fica como está e é tentado de novo na próxima visita */
let travado = false, voltouCopia = false; const FALHOU = GAVETA + '-falhou';
function abreSalvo() {
  donaAba(); const t = lido(GAVETA), abreT = s => { try { const d = JSON.parse(s); return obj(d) ? d : null; } catch { return null; } }; let d = abreT(t), s = t;
  for (const c of ['-antes', '-copia']) { const v = lido(GAVETA + c); if (v && !copias().some(q => q.t === v)) guardaCopia(v, 'antes'); } // cópias da primeira versão pública
  ultCopia = Math.max(0, ...copias().filter(c => c.tipo !== 'falhou').map(c => numero(c.q) || 0));
  if (d && d.v === 0) return false; // recomeçou por vontade própria
  if (lido(FALHOU)) { try { localStorage.removeItem(FALHOU); } catch { /* bloqueado */ } apagado = travado = true; return false; }
  if (d && d.v > FORMATO) { apagado = travado = true; return false; } // guardado por uma versão mais nova que esta
  if (!d || (d.v !== 1 && d.v !== 2)) { if (t) guardaCopia(t, 'falhou'); const c = copias().filter(q => q.tipo !== 'falhou').sort((a, b) => b.q - a.q).find(q => { const k = abreT(q.t); return k && (k.v === 1 || k.v === 2); }); if (!c) return false; s = c.t; d = abreT(s); voltouCopia = true; }
  if (d.v === 2) bruto = { ...d }; const nova = d.jv !== VERSAO;
  try { carregaJogo(d); taxa(); trilhas(); } catch (e) { console.error(e); apagado = true; guardaCopia(s, 'falhou'); if (guardaEm(FALHOU, '1')) location.reload(); return false; }
  ultTotal = S.total; if (nova) guardaCopia(s, 'versao'); return true;
}
function carregaJogo(d) {
  confere(d); vistoQ = numero(d.maiorQ) || d.q;
  for (const c of ['din', 'total', 'vend', 'compras', 'vagas', 'nivel', 'passo', 'xp', 'niv', 'premios', 'oferta', 'bonus', 'feitas', 'mis', 'nmis', 'voos', 'viu', 'balcao', 'leva', 'fase', 'pint', 'pintos', 'viagens', 'incub', 'torre', 'fim', 'usina', 'bat', 'usadas', 'contratos', 'chegou', 'poleiro', 'ferro', 'oficina', 'pecas', 'cavou', 'ferr', 'ajudas', 'dicas', 'montes']) if (d[c] !== undefined) S[c] = d[c];
  /* quem chegou ao fim antigo da fábrica continua daqui */
  if (d.cidade) S.cidade = { bus: null, gente: [], ...d.cidade }; if (d.heli) S.heli = { t: 0, voo: 0, ...d.heli }; if (d.data) S.data = d.data; if (d.lab) S.lab = d.lab; if (d.lunar) S.lunar = d.lunar; S.fim = !!S.lab && !!S.lab.lua;
  if (S.usina) S.usina = S.usina.slice(0, USINA.quantas); if (S.fase > 1) modernizaLoja(); for (const i in ITEM) S.n[i] = lim(d.n[i] || 0, 0, ITEM[i].p.length); S.gente.forEach(p => { const q = d.gente.find(x => x.cor === p.cor); if (q) Object.assign(p, q); }); const V1 = ['robo', 'casa', 'robo2', 'fase', 'torre', 'drone', 'incub2', 'robo3', 'fase3'];
  placas.forEach(p => { p.pago = (d.v === 1 ? d.pago[V1.indexOf(p.id)] : d.pago[p.id]) || 0; }); S.incub.forEach(I => { I.pr = Math.min(I.pr, R.maxPronto); });
  /* jogo salvo quando as missões vinham uma por vez: marca as que já passaram e entra num nível à altura, com até 3 prêmios à espera */
  if (!d.feitas) { let i = d.meta || 0; if (d.v === 2 && d.metaId) { const j = METAS.findIndex(m => m[0] === d.metaId); if (j >= 0) i = j; } else if (d.v === 1) { let q = d.meta; i = 0; while (i < METAS.length && (q > 0 || METAS[i][5])) { if (!METAS[i][5]) q--; i++; } } for (const m of METAS.slice(0, i)) S.feitas[m[0]] = 1; S.nmis = i; S.niv = 1 + Math.floor(i / 4); for (let n = Math.max(2, S.niv - 2); n <= S.niv; n++) S.premios.push(n); }
  for (let i = 0; i < d.gal; i++) { const a = novaGalinha(sorte(3, 13), sorte(5, 12)); a.bota = sorte(.2, 5); if (S.poleiro) mudaGalinha(a, 1); } for (let i = 0; i < d.bots; i++) novoBot(8 + i, 10); if (S.torre === 0) S.torre = 6; if (S.fase > 1) { S.frota = [novoCaminhao(S_DOCA, 'doca')]; S.frota[0].n = Math.min(d.v === 1 ? d.cam || 0 : d.bau, val('bau') - 1); }
  for (let i = 0, n = d.v === 1 ? (d.drone ? 1 : 0) : d.drones; i < n; i++) S.drones.push({ x: 26 + i, y: 10, n: 0, t: i, i, alt: 0, novo: 0, volta: 1 });
  /* equipe. jogo salvo antes das porcentagens: quem já trabalhava fica com a eficácia dos primeiros a chegar */
  { const velho = (d.pess || []).some(q => !q.ef); if (velho) S.chegou = Math.max((d.pess || []).length, S.fase > 1 ? 6 : 0); (d.pess || []).forEach((q, i) => { const nome = q.nome || { 0: 'Bento', 2: 'Rosa', 3: 'Lia', 5: 'Téo', 6: 'Jade', 8: 'Nina', 10: 'Caio' }[q.cor] || NOMES[i], ef = q.ef || eficacia(i); const p = { cor: q.cor, nome, ef, sal: q.ef ? q.sal : Math.max(3, Math.round(ef * taxaBase() * 18)), prazo: q.prazo > 0 ? q.prazo : PRAZO, feito: q.ef ? q.feito : 0, posto: null, x: -4.4, y: 15.4, via: [], face: 'f', esp: false, passo: 0, t: 0 }; S.pess.push(p); if (q.posto) { p.posto = q.posto; if (q.posto === 'coleta') { p.x = 9; p.y = 11; viraBot(p); } else [p.x, p.y] = LOCAL[q.posto](); } }); }
  if (d.hack) { S.hack = d.hack; if (S.hack.q && !MAQ[S.hack.q].tem()) S.hack.q = null; }
  /* jogo salvo antes da dica existir: mostra uma vez */
  if (!S.dicas.robo) { const f = S.gente.find(q => q.est > 0); if (f) dicaR.espera = { p: f }; }
  [eu.x, eu.y] = d.eu; mexeu = true; mostra$ = S.din; S.txt.length = 0; S.taxaFora = d.taxa; S.fora = Math.max(0, (Date.now() - Math.max(d.q, vistoQ)) / 1000);
}
/* metade do ritmo, até o limite da bateria reserva */
function pagaFora() { const s = Math.min(S.fora || 0, val('silo') * 3600), v = Math.floor((S.taxaFora || 0) * s * .5); S.fora = 0; if (s < 60 || v < 20) return; aviso('Bem-vindo de volta!', 'A granja trabalhou sozinha e rendeu $' + dinheiro(v) + '.', 'Receber', () => { som('bau'); S.din += v; S.total += v; festa(eu.x, eu.y, 40); }); }
/* recomeçar guarda a granja de antes nas cópias. o { v: 0 } diz que foi de propósito */
function apagaJogo() { if (outraAba()) return; salva(); guardaCopia(lido(GAVETA), 'antes'); apagado = true; guardaEm(GAVETA, '{"v":0}'); location.reload(); }
/* pede ao navegador para não apagar o progresso quando faltar espaço. ele decide sozinho, sem mostrar nada na maioria deles */
let pediu = false;
function pedeGuarda() { if (pediu || !S.compras) return; pediu = true; try { const p = navigator.storage && navigator.storage.persist && navigator.storage.persist(); if (p) p.catch(() => {}); } catch { /* sem suporte */ } }
/* cópia do progresso em texto, para guardar fora do navegador ou levar para outro aparelho */
const SELO = 'GRANJA1.';
function codigo() { salva(); const s = (travado && lido(GAVETA)) || JSON.stringify(copiaS); return SELO + btoa(Array.from(new TextEncoder().encode(s), c => String.fromCharCode(c)).join('')); }
function abreCodigo(t) { try { t = String(t).replace(/\s+/g, ''); if (!t.startsWith(SELO) || t.length > 2e5) return null; const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(SELO.length)), c => c.charCodeAt(0)))); return obj(d) && (d.v === 1 || d.v === 2) ? d : null; } catch { return null; } }
/* troca o jogo atual por outro. o anterior fica nas cópias, e o novo passa por confere() ao abrir. volta como estava: o tempo desde a cópia não rende */
function trocaPor(d) { if (outraAba()) return false; salva(); guardaCopia(lido(GAVETA), 'antes'); d.q = d.maiorQ = Date.now(); if (!guardaEm(GAVETA, JSON.stringify(d))) return false; guardaEm('granja-de-robos-colou', '1'); apagado = true; location.reload(); return true; }
function usaCodigo(t) { const d = abreCodigo(t); return !!d && trocaPor(d); }
function usaCopia(c) { try { return trocaPor(JSON.parse(c.t)); } catch { return false; } }
function mudaJogo(n) { salva(); apagado = true; try { localStorage.setItem('granja-de-robos-qual', String(n)); } catch { /* sem espaço ou bloqueado */ } location.reload(); }
const guardaVisual = () => grava(GAVETA_V, { s: SOM });
addEventListener('pagehide', salva); addEventListener('pointerup', pedeGuarda); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ac) ac.suspend().catch(() => {}); salva(); S.saiu = Date.now(); } else if (S.saiu && !outraAba()) { S.fora = Math.max(0, (Date.now() - Math.max(S.saiu, vistoQ)) / 1000); S.taxaFora = intacta(taxa); S.saiu = 0; if (naLua()) foraL(S.fora); pagaFora(); } });
