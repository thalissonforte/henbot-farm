/* Henbot Farm — começo da partida e laço principal. */
'use strict';
{ const v = le(GAVETA_V); if (v) { mudaSom(v.s); } mudaFonte(); }
const voltou = abreSalvo();
mede(); addEventListener('resize', mede); seloFixos();
if (!voltou) {
  for (const [x, y] of [[6, 7], [10, 8], [8.6, 6]]) novaGalinha(x, y);
  for (const [x, y] of [[4.6, 9.4], [11.6, 9.8], [6.2, 11.6], [11.4, 6.6], [4.2, 6.6], [12.4, 11.6]]) S.chips.push({ x, y, t: 1 });
}
desencaixa(); novoCliente(8.6); novoCliente(5);
{ const p = iso(eu.x, eu.y); alvoCam.x = p[0] - W / 2; alvoCam.y = p[1] - H * .5; }
let ant = 0, tTopo = 0, tSalva = 5, faseSelo = S.fase;
function volta(t) {
  const real = Math.min(.1, (t - ant) / 1000 || 0); let dt = real; ant = t;
  noLaco = true;
  if (S.foco && !parado()) { S.foco.t -= real; if (S.foco.t <= 0 || (toque && toque.arr && S.foco.t < 1.6)) S.foco = null; }
  if (VIA.t >= 0) andaVia(real); else if (LUAC.t >= 0) andaLua(real); else if (naLua()) { if (!parado()) { while (dt > 0) { const d = Math.min(dt, .034); if (ABD.on) { andaAbd(d); luaSozinha(d); } else atualizaLua(d); dt -= d; } if (segura) { tSeg -= real; if (tSeg <= 0) { choca(); tSeg = .16; } } } } else if (CENA) andaCena(real); else if (!parado()) { while (dt > 0 && !CENA) { const d = Math.min(dt, .034); atualiza(d); dt -= d; } if (segura) { tSeg -= real; if (tSeg <= 0) { choca(); tSeg = .16; } } }
  aproxima(real); desenha(); if (!naLua()) ambiente(real); if (CENA && CENA.fase === 'foto') fotografa(); if ((tTopo -= real) <= 0) { tTopo = .1; atualizaTopo(); if (faseSelo !== S.fase) { faseSelo = S.fase; seloFixos(); } } if ((tSalva -= real) <= 0) { tSalva = 5; if (!CENA) salva(); } if (S.lab && !naLua()) botaoSim();
  requestAnimationFrame(volta);
}
/* acabou de colar um progresso: confirma que voltou */
try { if (localStorage.getItem('granja-de-robos-colou')) { localStorage.removeItem('granja-de-robos-colou'); if (voltou) aviso('Progresso recuperado', 'Sua granja voltou como estava, com $' + dinheiro(S.din) + '.', 'Jogar'); } } catch { /* sem armazenamento */ }
if (travado) aviso('Sua granja está guardada', 'Esta versão não conseguiu abrir a sua granja. Nada foi apagado. Recarregue a página daqui a pouco.', 'Ver opções', abreVisual); else if (voltouCopia) aviso('Progresso recuperado', 'Sua granja voltou de uma cópia de segurança, com $' + dinheiro(S.din) + '.', 'Jogar');
voltaLunar(); atualizaTopo(); pagaFora(); requestAnimationFrame(volta);
window.jogo = { CB, topoCam, nivelCam, custoCam, maxCam, trocaCam, abreCam, fatiaDe, abertaF, naPraca, noChaoL, raioC, LU, EL, BL, VIA, IDA, podeLua, LOJAL, METL, placasL, naLua, entraLua, saiLua, viaja, atualizaLua, chocaL, taxaL, valL, SERES, CRIS, LB, estrela, cadaT, ABD, LANCA, VACAS, comecaAbd, andaAbd, luaSozinha, taxaCurral, temA, quantosA, LO, vagasO, faltaO, seguindo, taxaLeite, taxaOrd, precoLeite, FZ, TIPOF, LEITES, ORDV, LINV, LINM, temF, temI, meusF, quantosV, quantosM, linhaF, bonusF, faltaF, dentroF: k => dentro(EL, FZ[k].ent), chancesF, novaP, fundeF, cheioF, solidosF, guiaL, nivelL, ITEML, pagaT, vagasV, trilhasL, verMissaoL, rotaL, LAB, ALBUM, FUS, TRE, SIMU, LUAC, custoC, minhas, tripula, tripOk, alunaE, candidataS, funde, treina, anel, trocaRaia, rumo, naFaixa, podeSim, soltaS, linhaOk, HK, MAQ, pontoMaq, intacta, atacaMaq, DAT, VOOS, NAVE, custoT, modeloF, ordemAtiva, som, mudaSom, CID, HELI, opcoesH, aceitaH, precisaB, abreMapa, vaiLugar, lugaresM, etapas, taxaBruta, retorno, postos, contrata, vaiEmbora, taxaBase, candidata, folha, quemEsta, robosC, abreEquipe, abreFerramentas, ganhoF, eq, irEq, TOMADAS, tomadas, USINA, limites, LOTES, MONTES, CESTO, BANCADA, FERR, podeF, montaFerr, tocaLote, ondeEsta, nivF, LOJA, ITEM, abas, METAS, recebeMeta, verMissao, trilhas, abrePremio, escolhePremio, oferta, verPremio, precisa, ganhaXp, LUG, capP, totalGal, taxa, pegaPresente, salva, abre, val, precoDe, pode, melhora, S, eu, R, placas, zonaVenda, caixa, atualiza, choca, caminho, cap, livre, dist, desenha, limX, abreFabrica };
