/* Henbot Farm — regras do quintal, estado do jogo e compras no chão. */
'use strict';
const $ = id => document.getElementById(id), tela = $('tela');
let g = tela.getContext('2d'); // comG troca por um instante, para desenhar ícones fora da tela do jogo
const comG = (outro, f) => { const o = g; g = outro; f(); g = o; };
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const lim = (v, a, b) => v < a ? a : v > b ? b : v, sorte = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const iso = (x, y, z = 0) => [(x - y) * 16, (x + y) * 8 - z];

/* qual dos dois jogos guardados está aberto */
const jogoN = () => { try { return localStorage.getItem('granja-de-robos-qual') === '2' ? 2 : 1; } catch { return 1; } };

/* ---------- regras (tudo que se ajusta fica aqui) ---------- */
const R = {
  teste: false,          // true mostra botões de dinheiro no menu Aa, para testar
  T: 16,                 // lado do quintal; a fábrica soma mais 16 para a direita
  bota: [4.6, 7.4],        // segundos entre um ovo e outro, por galinha do quintal ou do poleiro
  botaT: [3.6, 6],       // o mesmo, por galinha da torre: esses ovos vão só para as incubadoras
  galinha: n => Math.round(10 * Math.pow(1.3, Math.min(n, 16) - 3) * Math.pow(1.22, Math.max(0, n - 16)) * val('ninho')),
  maxChao: 68,
  cliente: [2.1, 3.5],   // segundos entre um cliente e outro, antes da propaganda
  fama: .1, fila: 7,    // cada galinha acima de 5 traz mais 10% de clientes; quantos cabem na fila (sem ovo no balcão, só 4)
  vitrine: [.4, 2.4],   // balcão vazio chama menos clientes, balcão cheio chama mais: a venda se ajusta aos ovos
  etapa: 1,              // ovos a mais no pedido por etapa de robô
  /* fase 2 */
  ovosPorPinto: 4,       // ovos que a incubadora gasta em cada pintinho
  choco: 2,            // segundos por pintinho
  maxIncub: 60, maxPronto: 22,
  presente: [55, 95]     // segundos entre um presente voador e outro
};
const zonaVenda = { x: 7.7, y: 12.9, w: 4.4, h: 1.75 }, caixa = { x: 13.1, y: 12.9, w: 1.7, h: 1.7 };
const S = {
  din: 0, total: 0, leva: 0, indo: 0, balcao: 0, noCaixa: 0, vend: 0, compras: 0, vagas: 6, nivel: 0, hen: [], chips: [], cli: [], bots: [], voa: [], txt: [], depois: [], t: 0, passo: 0, n: {}, gente: [], viu: false, presente: null, tPres: 40,
  /* fase 2 */
  fase: 1, pint: 0, noCaixa2: 0, pintos: 0, viagens: 0, incub: [], torre: null, corre: [], esteira: [], fluxo: 0, frota: [], drones: [], vez: 0, foco: null, fim: false,
  /* vale e equipe */
  usina: null, bat: 0, usadas: 0, turbo: { quintal: 0, balcao: 0, fabrica: 0 }, pess: [], saem: [], chegou: 0, contratos: 0,
  poleiro: false, calha: [], naCalha: 0, ferro: false, montes: [], pecas: 0, cavou: 0, oficina: false, ferr: {}, ajudas: 0, nasce: null, dicas: {},
  /* nível da granja e missões. bonus = o que os prêmios somaram para sempre */
  xp: 0, niv: 1, premios: [], oferta: [null, null, null], bonus: {}, feitas: {}, mis: [null, null, null], nmis: 0, voos: 0, ultP: [],
  /* loja, encomendas, central e laboratório */
  cidade: null, heli: null, data: null, lab: null, lunar: null,
  /* hack = o que fica guardado; vil = o hacker que está na granja agora, que some ao fechar o jogo */
  hack: null, vil: null
};
const eu = { x: 8, y: 9.4, anda: 0, face: 'f', esp: false, rota: null };
const totalGal = () => S.hen.length + S.corre.length + (S.torre || 0), limX = () => S.fase > 1 ? R.T * 2 : R.T;
/* lugares da fábrica */
const LUG = {
  incub: [{ x: 17.7, y: 1.3 }, { x: 22.4, y: 1.3 }], torre: { x: 25.7, y: 1.3 },
  entra: i => ({ x: LUG.incub[i].x - .3, y: 4.2, w: 1.7, h: 1.6 }), sai: i => ({ x: LUG.incub[i].x + 1.7, y: 4.2, w: 1.7, h: 1.6 }),
  doca: { x: 20.4, y: 13, w: 4.8, h: 1.7 }, caixa: { x: 17.4, y: 12.9, w: 2, h: 2 }
};
/* compras no chão. aparecem uma de cada vez, para não encher a tela */
const placas = [
  { id: 'robo', nome: 'Robô coletor', ic: 'coletor', x: 13, y: 8.2, w: 2, h: 2, preco: 110, ve: () => S.vend >= 12 && !robosC(), faz() { novoBot(14, 9.2); }, diz: 'Junta os ovos e leva ao balcão sozinho.' },
  { id: 'casa', nome: 'Galinheiro', ic: 'casa', x: 10.2, y: 4.9, w: 3, h: 2, preco: 260, ve: () => robosC() > 0 && !S.nivel, faz() { S.nivel = 1; S.vagas = 16; festa(13.6, 3); }, diz: 'Agora cabem 16 galinhas.' },
  { id: 'robo2', nome: 'Outro coletor', ic: 'coletor', x: 13, y: 8.2, w: 2, h: 2, preco: 480, ve: () => S.nivel > 0 && robosC() === 1, faz() { novoBot(14, 9.2); }, diz: 'Dois robôs juntam o dobro de ovos.' },
  { id: 'poleiro', nome: 'Poleiro', feito: 'Poleiro pronto!', ic: 'poleiro', x: 4.6, y: 4.5, w: 2.4, h: 2, preco: 450, ve: () => robosC() >= 2 && !S.poleiro, faz() { abrePoleiro(); }, diz: 'As galinhas saem do caminho. Os ovos descem para a bandeja, e você só pega se entrar nela.' },
  { id: 'usina', nome: 'Usina solar', feito: 'Usina pronta!', ic: 'raio', x: .7, y: 6.5, w: 2.2, h: 2.2, preco: 800, ve: () => robosC() >= 2 && !S.usina, faz() { abreUsina(); }, diz: 'Pegue baterias lá e leve às tomadas. Cada área trabalha em dobro por 45 segundos.' },
  { id: 'fase', nome: 'Abrir a fábrica', ic: 'fabrica', x: 12.6, y: 7.4, w: 2.6, h: 2.6, preco: 5000, ve: () => robosC() === 2 && S.fase === 1, faz() { abreFabrica(); } },
  { id: 'torre', nome: 'Torre de galinhas', feito: 'Torre pronta!', ic: 'torre', x: 27.8, y: 5.2, w: 2.6, h: 2.2, preco: 13000, ve: () => S.fase > 1 && S.torre === null && S.viagens > 0, faz() { abreTorre(); }, diz: 'Já veio com 8 galinhas. Os ovos vão pela esteira até a incubadora.' },
  { id: 'ferro', nome: 'Ferro-velho', feito: 'Ferro-velho aberto!', ic: 'peca2', x: 24, y: 8.3, w: 2.4, h: 2, preco: 17000, ve: () => S.fase > 1 && S.torre !== null && !S.ferro, faz() { abreFerro(); }, diz: 'Encoste num monte para revistar. As peças viram ferramentas na oficina.' },
  { id: 'oficina', nome: 'Oficina', feito: 'Oficina pronta!', ic: 'oficina', x: 24, y: 8.3, w: 2.4, h: 2, preco: 40000, ve: () => S.ferro && !S.oficina, faz() { abreOficina(); }, diz: 'Troque peças por ferramentas na bancada, ou no botão do martelo, à direita.' },
  { id: 'drone', nome: 'Drone de carga', ic: 'drone', x: 27.8, y: 8.4, w: 2.4, h: 2.2, preco: 19000, ve: () => S.torre !== null && !S.drones.length, faz() { novoDrone(); }, diz: 'Leva os pintinhos ao caminhão sozinho.' },
  { id: 'incub2', nome: 'Outra incubadora', feito: 'Incubadora 2 pronta!', ic: 'incub', x: 22.6, y: 4.6, w: 2.6, h: 2.2, preco: 85000, ve: () => S.drones.length > 0 && S.incub.length === 1, faz() { novaIncub(); S.incub[1].ov = 16; festa(24, 2.6); foca(24, 4.4, 3.4); }, diz: 'A esteira divide os ovos entre as duas.' },
  { id: 'drone2', nome: 'Segundo drone', ic: 'drone', x: 27.8, y: 8.4, w: 2.4, h: 2.2, preco: 320000, ve: () => S.incub.length === 2 && S.drones.length === 1, faz() { novoDrone(); }, diz: 'Cuida da incubadora nova.' },
  { id: 'robo3', nome: 'Coletor da fábrica', ic: 'coletor', x: 27.8, y: 8.4, w: 2.4, h: 2.2, preco: 900000, ve: () => S.drones.length === 2 && robosC() === 2, faz() { novoBot(28, 9.4); }, diz: 'Mais um robô no chão, para juntar ovos.' },
  { id: 'cidade', nome: 'Loja da cidade', feito: 'Loja aberta!', ic: 'loja', x: 29.4, y: 13.3, w: 2.2, h: 2.1, preco: 2800000, ve: () => robosC() === 3 && !S.cidade, faz() { abreCidade(); }, diz: 'O ônibus voador avisa o que quer. Encha a vitrine antes que ele chegue. E tudo passa a vender por 20% a mais.' },
  { id: 'heli', nome: 'Heliporto', feito: 'Heliporto aberto!', ic: 'drone', x: .6, y: 9.8, w: 2.6, h: 2.2, preco: 6500000, ve: () => !!S.cidade && !S.heli, faz() { abreHeli(); }, diz: 'Escolha uma encomenda no balcão e entregue tudo antes do prazo. E tudo passa a vender por mais 20%.' },
  { id: 'data', nome: 'Central', feito: 'Central aberta!', ic: 'foguete', x: 29.4, y: 4.7, w: 2.3, h: 1.5, preco: 7500000, ve: () => !!S.heli && !S.data, faz() { abreData(); }, diz: 'Os servidores geram dados. Leve aos foguetes: cada teste vai mais alto e paga na hora.' },
  { id: 'ops', nome: 'Operações', feito: 'Operações no ar!', ic: 'camera', x: 43.4, y: -15.4, w: 2.4, h: 1.5, preco: 15000000, ve: () => !!S.data && !S.data.ops && S.data.testes > 0, faz() { abreCanto('ops', 44.6, -16); }, diz: 'Leve dados ao vigia, e ele põe a equipe inteira em dobro. As câmeras também mostram onde o hacker está.' },
  { id: 'mapa', nome: 'Mapa das estrelas', feito: 'Mapa das estrelas ligado!', ic: 'planeta', x: 36.9, y: -5.6, w: 2, h: 1.5, preco: 22000000, ve: () => !!S.data && !!S.data.ops && !S.data.mapa, faz() { abreCanto('mapa', 35.6, -6); }, diz: 'Mostra as paradas da viagem, e cada teste de foguete paga 40% a mais.' },
  { id: 'lab', nome: 'Laboratório de IA', feito: 'Laboratório aberto!', ic: 'lab', x: 44.6, y: 5.6, w: 2.4, h: 2, preco: 40000000, ve: () => !!S.data && S.data.testes >= VOOS.length && !S.lab, faz() { abreLab(); }, diz: 'Leve dados da Central à cápsula e junte duas galinhas. Nasce uma nova, e as duas continuam com você.' },
  { id: 'escola', nome: 'Escola de IA', feito: 'Escola aberta!', ic: 'escola', x: 64.2, y: -7.9, w: 2.4, h: 2, preco: 35000000, ve: () => !!S.lab && S.lab.fus > 0 && !S.lab.esc, faz() { abreCantoL('esc', 65.4, -6.9); }, diz: 'Corra na pista com a galinha nova. Ela sai com um talento e passa a trazer dinheiro.' },
  { id: 'simul', nome: 'Simulador lunar', feito: 'Simulador ligado!', ic: 'sim', x: 57.6, y: -6.5, w: 2.1, h: 2.1, preco: 55000000, ve: () => !!S.lab && !!S.lab.esc && S.lab.trei > 0 && !S.lab.sim, faz() { abreCantoL('sim', 55.3, -6.4); }, diz: 'Sem gravidade, a galinha flutua. Toque em Agora quando ela estiver na faixa verde.' },
  /* a última desta parte: só abre com todas as missões de Rumo às estrelas, e cada quinto pago ergue uma parte do foguete */
  { id: 'nave', nome: 'Foguete da Lua', feito: 'Foguete pronto!', ic: 'nave', x: 52, y: 9, w: 2.6, h: 1.8, preco: 2000000000, ve: () => !!S.lab && !S.lab.nave && !S.lab.lua && rumo().fase === 'obra', faz() { construiNave(); }, diz: 'A tripulação já está ao lado dele. Volte ao quadrado para embarcar.' }
];
for (const p of placas) p.pago = 0;
