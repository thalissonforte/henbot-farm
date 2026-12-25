/* Henbot Farm — itens da loja: nome, explicação, valor de cada nível e preço. */
'use strict';
/* v = valor em cada nível (o primeiro é o do começo); p = preço de cada nível; v2, p2 e nome2 chegam com a fábrica.
   faz = o que o jogador ganha, em poucas palavras; dica = explicação completa, ao tocar no item */
const pct = b => v => Math.round(v / b * 100) + '%', gol = v => v + (v === 1 ? ' ovo' : ' ovos');
const LOJA = [
  { aba: 'Você', itens: [
    { id: 'tenis', nome: 'Tênis', nome2: 'Botas a jato', faz: 'Você anda mais rápido', dica: 'Aumenta a sua velocidade em todo o terreno.', v: [5.2, 6, 6.8, 7.6, 8.4, 9.2], p: [30, 80, 200, 480, 1100], v2: [10.2, 11.4, 12.6], p2: [6000, 28000, 150000], mostra: pct(5.2) },
    { id: 'bolsa', nome: 'Mochila', nome2: 'Mochila antigravidade', faz: 'Você carrega mais ovos', dica: 'Quantos ovos você leva antes de aparecer “Cheio”. Na fábrica, também aumenta os pintinhos.', v: [8, 14, 22, 32, 45], p: [40, 150, 400, 1000], v2: [60, 80, 110], p2: [7000, 34000, 180000], mostra: gol },
    { id: 'ima', nome: 'Ímã', nome2: 'Ímã quântico', faz: 'Pega ovos de mais longe', dica: 'Puxa os ovos em volta de você, sem precisar passar por cima.', v: [1.05, 1.5, 2, 2.6, 3.3], p: [60, 180, 450, 1100], v2: [4.2, 5.4], p2: [8000, 45000], mostra: pct(1.05) },
    { id: 'luva', nome: 'Luvas', nome2: 'Luvas magnéticas', faz: 'Pega e entrega mais rápido', dica: 'Diminui o tempo de juntar ovos e de colocar no balcão.', v: [1, 1.5, 2.2, 3.2], p: [50, 220, 700], v2: [5, 8], p2: [5000, 32000], mostra: pct(1) }] },
  { aba: 'Galinhas', itens: [
    { id: 'racao', nome: 'Ração', nome2: 'Ração de energia', faz: 'Galinhas botam mais rápido', dica: 'Todas as galinhas passam a botar ovos em menos tempo.', v: [1, 1.15, 1.3, 1.5, 1.7, 2], p: [80, 200, 460, 950, 1900], v2: [2.5, 3.1, 3.8], p2: [9000, 75000, 380000], mostra: pct(1) },
    { id: 'ovo', nome: 'Ovo melhor', faz: 'Cada ovo vale mais', dica: 'Troca o modelo do ovo-robô. O cliente paga mais por cada um.', v: [3, 4, 5, 6, 8], p: [150, 420, 1000, 2200], v2: [12, 20], p2: [14000, 190000], mostra: v => OVOS[ITEM.ovo.v.indexOf(v)] + ' $' + v },
    { id: 'duplo', nome: 'Ovo em dobro', faz: 'Às vezes saem 2 ovos', dica: 'A chance de a galinha botar dois ovos de uma vez.', v: [0, .1, .2, .3, .4], p: [120, 320, 760, 1600], v2: [.55, .7], p2: [12000, 120000], mostra: v => Math.round(v * 100) + '%' },
    { id: 'ninho', nome: 'Desconto', faz: 'Galinha nova custa menos', dica: 'Diminui o preço do botão de galinha, lá embaixo na tela.', v: [1, .9, .8, .7], p: [100, 350, 900], mostra: v => v < 1 ? '-' + Math.round((1 - v) * 100) + '%' : '0%' }] },
  { aba: 'Equipe', itens: [
    { id: 'pilha', nome: 'Motor do coletor', faz: 'O robô coletor anda mais rápido', dica: 'Vale para todos os robôs que juntam ovos sozinhos.', v: [3.5, 4.1, 4.7, 5.4, 6.2], p: [90, 240, 560, 1200], v2: [7, 8.5], p2: [8000, 45000], mostra: pct(2.7), falta: () => !robosC() && 'Compre o robô coletor antes' },
    { id: 'carga', nome: 'Bandeja do coletor', faz: 'O robô leva mais ovos', dica: 'Quantos ovos o robô junta antes de ir entregar.', v: [9, 14, 20, 27, 36], p: [100, 260, 600, 1300], v2: [52, 75], p2: [8000, 50000], mostra: gol, falta: () => !robosC() && 'Compre o robô coletor antes' },
    { id: 'balcao', nome: 'Balcão maior', faz: 'Cabem mais ovos no balcão', dica: 'Guarda mais ovos à espera de clientes. Sem espaço, o coletor fica parado.', v: [20, 30, 45, 60], p: [90, 280, 750], v2: [90, 130], p2: [6000, 32000], mostra: gol },
    { id: 'cofre', nome: 'Pagamento automático', faz: 'O dinheiro cai direto na conta', dica: 'O quadrado verde some, e tudo o que vender entra sozinho no seu dinheiro.', v: [0, 1], p: [700], mostra: v => v ? 'Ligado' : 'Desligado' }] },
  { aba: 'Clientes', itens: [
    { id: 'placa', nome: 'Propaganda', nome2: 'Propaganda holográfica', faz: 'Chegam mais clientes', dica: 'Diminui o tempo entre um cliente e outro.', v: [1, 1.35, 1.8, 2.4, 3.2], p: [70, 220, 600, 1400], v2: [4.2, 5.5], p2: [8000, 45000], mostra: pct(1) },
    { id: 'cesta', nome: 'Cesta de compras', faz: 'Cada cliente leva mais ovos', dica: 'Soma ovos ao pedido de todos os clientes.', v: [0, 1, 2, 4], p: [120, 380, 1000], v2: [7, 10], p2: [9000, 55000], mostra: v => '+' + v },
    { id: 'sino', nome: 'Atendimento', nome2: 'Caixa inteligente', faz: 'A fila anda mais rápido', dica: 'O cliente é servido e vai embora em menos tempo.', v: [1, 1.4, 1.9, 2.6], p: [80, 260, 700], v2: [3.6, 5], p2: [7000, 38000], mostra: pct(1) },
    { id: 'peca', nome: 'Kit robô', faz: 'Clientes viram robô antes: robô compra mais ovos', dica: 'A cada tanto de compras, o cliente troca uma parte do corpo por peças de robô. Cada parte faz ele levar 1 ovo a mais, até 4. Com 100%, ele pode pedir emprego na granja. O número é quantas compras faltam para um cliente novo virar robô inteiro.', v: [28, 22, 16, 10], p: [100, 320, 850], mostra: v => v + ' compras' }] },
  { aba: 'Fábrica', fase: 2, itens: [
    { id: 'pinto', nome: 'Pintinho melhor', faz: 'Cada pintinho vale mais', dica: 'Troca o modelo do pintinho-robô que sai da incubadora.', v: [60, 115, 220, 420, 800], p: [4000, 9500, 90000, 560000], mostra: v => '$' + v },
    { id: 'choco', nome: 'Incubadora turbo', faz: 'Pintinhos nascem mais rápido', dica: 'Vale para todas as incubadoras. Cada pintinho gasta 4 ovos.', v: [1, 1.5, 2.2, 3.2, 4.5], p: [3000, 8000, 65000, 320000], mostra: pct(1) },
    { id: 'frota', nome: 'Mais caminhões', faz: 'Sai um, já chega outro', dica: 'Os caminhões a mais esperam na rua. Assim que um sai cheio, o próximo encosta.', v: [1, 2, 3, 4], p: [3500, 24000, 140000], mostra: v => v + (v > 1 ? ' caminhões' : ' caminhão') },
    { id: 'bau', nome: 'Caminhão maior', faz: 'Leva mais pintinhos por viagem', dica: 'O caminhão só sai cheio. Maior, cada viagem paga mais.', v: [10, 15, 22, 32, 46], p: [2500, 8500, 55000, 280000], mostra: v => v + ' pintinhos' },
    { id: 'rota', nome: 'Rota expressa', faz: 'O caminhão volta antes', dica: 'Diminui o tempo que o caminhão passa longe da granja.', v: [6, 4, 2.5, 1], p: [3000, 12000, 60000], mostra: v => String(v).replace('.', ',') + ' s fora' },
    { id: 'garra', nome: 'Garra dos drones', faz: 'O drone leva mais pintinhos', dica: 'Quantos pintinhos cada drone leva por vez até o caminhão.', v: [4, 7, 12, 18], p: [12000, 75000, 340000], mostra: v => v + ' pintinhos', falta: () => !S.drones.length && 'Compre o drone antes' },
    { id: 'silo', nome: 'Bateria reserva', faz: 'Ganha com o jogo fechado', dica: 'Por quanto tempo a granja trabalha, na metade do ritmo, enquanto você está fora.', v: [.5, 1, 2, 4, 8], p: [3000, 9000, 30000, 100000], mostra: v => v < 1 ? '30 min' : v + ' h' }] },
  { aba: 'Cidade', se: () => S.cidade, itens: [
    { id: 'vitrine', nome: 'Vitrine de luxo', faz: 'Cada ônibus paga mais', dica: 'Aumenta quanto os passageiros pagam pelo que levam da vitrine.', v: [45, 60, 80, 105], p: [1400000, 4500000, 12000000], mostra: pct(45) },
    { id: 'onibus', nome: 'Linha de ônibus', faz: 'O ônibus passa mais vezes', dica: 'Diminui o tempo entre um ônibus e outro.', v: [60, 45, 32], p: [2000000, 7000000], mostra: v => v + ' s' },
    { id: 'prat', nome: 'Vitrine maior', faz: 'Cabem mais produtos', dica: 'Guarda mais ovos e pintinhos, para já deixar pronto o próximo ônibus.', v: [40, 70, 120], p: [1000000, 3500000], mostra: v => v + ' de cada' }] },
  { aba: 'Central', se: () => S.data, itens: [
    { id: 'proc', nome: 'Processadores', faz: 'Os servidores geram dados mais rápido', dica: 'O tempo que os servidores levam para fazer cada dado.', v: [4, 3.2, 2.5, 2], p: [9000000, 28000000, 65000000], mostra: v => virg(v, 1) + ' s' },
    { id: 'maleta', nome: 'Maleta de dados', faz: 'Você leva mais dados', dica: 'Menos idas e voltas entre os cantos da Central.', v: [4, 7, 10, 15], p: [6000000, 20000000, 48000000], mostra: v => v + ' dados' },
    { id: 'fogo', nome: 'Combustível', nome2: 'Combustível', faz: 'Cada teste de foguete paga mais', dica: 'O dinheiro que cai quando o foguete chega lá em cima.', v: [1, 1.2, 1.45, 1.75], p: [12000000, 36000000, 80000000], mostra: pct(1) },
    { id: 'radio', nome: 'Rádio do vigia', faz: 'A ordem geral dura mais', dica: 'Quantos segundos a equipe inteira trabalha em dobro.', v: [30, 40, 50, 60], p: [10000000, 30000000, 70000000], mostra: v => v + ' s', falta: () => !S.data.ops && 'Abra as Operações' }] },
  { aba: 'Laboratório', se: () => S.lab, itens: [
    { id: 'capsula', nome: 'Cápsula melhor', faz: 'Cada fusão gasta menos dados', dica: 'Diminui os dados que a cápsula precisa para juntar duas galinhas.', v: [1, .85, .7, .55], p: [15000000, 40000000, 90000000], mostra: pct(1) },
    { id: 'genes', nome: 'Genética', faz: 'Nascem mais galinhas raras', dica: 'Aumenta a chance de nascer uma galinha rara, épica ou lendária.', v: [1, 1.5, 2.1, 3], p: [18000000, 45000000, 95000000], mostra: pct(1) },
    { id: 'aula', nome: 'Professor robô', faz: 'Galinha treinada rende mais', dica: 'Quanto cada galinha treinada soma à renda da granja.', v: [.02, .03, .04, .05], p: [20000000, 50000000, 100000000], mostra: v => '+' + Math.round(v * 100) + '% cada', falta: () => !S.lab.esc && 'Abra a Escola' },
    { id: 'traje', nome: 'Traje espacial', faz: 'A faixa verde fica maior', dica: 'No simulador lunar, fica mais fácil acertar a hora.', v: [1, 1.25, 1.5], p: [12000000, 35000000], mostra: pct(1), falta: () => !S.lab.sim && 'Abra o Simulador' }] }
];
const ITEM = {}; for (const a of LOJA) for (const i of a.itens) { ITEM[i.id] = i; S.n[i.id] = 0; i.base = i.p.length; }
/* a fábrica traz níveis novos e nomes modernos para os itens antigos */
function modernizaLoja() { for (const i in ITEM) { const q = ITEM[i]; if (q.v2 && q.p.length === q.base) { q.v = q.v.concat(q.v2); q.p = q.p.concat(q.p2); } } }
/* o prêmio de nível multiplica o valor do item; na mochila, em ovos inteiros */
const bonus = id => 1 + (S.bonus[id] || 0), comB = (id, v) => id === 'bolsa' ? Math.round(v * bonus(id)) : S.bonus[id] ? v * bonus(id) : v, comBonus = (id, n) => ITEML[id] ? ITEML[id].mostra(ITEML[id].v[n]) : ITEM[id].mostra(comB(id, ITEM[id].v[n]));
const val = id => comB(id, ITEM[id].v[S.n[id]]), nivelI = i => i.lua ? nivelL(i.id) : S.n[i.id], precoDe = i => i.p[nivelI(i)], pode = i => precoDe(i) !== undefined && !(i.falta && i.falta()) && (i.lua ? S.lunar.cr : S.din) >= precoDe(i), nomeDe = i => S.fase > 1 && i.nome2 ? i.nome2 : i.nome;
const abas = () => (naLua() ? LOJAL : LOJA).filter(a => (!a.fase || S.fase >= a.fase) && (!a.se || a.se()));
function melhora(i) {
  if (!pode(i)) return false; if (i.lua) return melhoraL(i); S.din -= precoDe(i); S.n[i.id]++; S.compras++; if (S.passo < 4) S.passo = 4; som('compra'); ganhaXp(NIVEL.melhoria); aplicaItem(i); return true;
}
/* o que muda no desenho ou no chão quando o item sobe de nível */
function aplicaItem(i) {
  if (i.id === 'cofre') recolhe(); if (i.id === 'ovo') { A.chip = A.ovos[S.n.ovo]; Object.assign(A.balcao, S.fase > 1 ? balcaoF() : balcao()); /* a placa mostra o ovo novo */ } if (i.id === 'pinto') A.pinto = A.pintos[S.n.pinto]; if (i.id === 'tenis' || i.id === 'bolsa') vesteEu();
}
