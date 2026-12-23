/* Henbot Farm — renda por segundo: cálculo do que a granja aguenta, e não medição do que acabou de cair.
   Por isso o número fica parado e só cai com máquina estragada pelo hacker. Fora isso, só muda com compra, melhoria, galinha nova ou freguês virando robô. */
'use strict';
/* o gargalo manda, mas de leve: melhorar qualquer etapa sempre soma um pouco */
const gargalo = (...v) => v.some(x => x <= 0) ? 0 : Math.pow(v.reduce((a, x) => a + Math.pow(x, -3), 0), -1 / 3);
function etapas() {
  const dobro = 1 + val('duplo'), ciclo = (R.bota[0] + R.bota[1]) / 2 / val('racao'), cicloT = (R.botaT[0] + R.botaT[1]) / 2 / val('racao'), quintal = parou('poleiro') ? 0 : S.hen.length * dobro / (ciclo + .3), torre = parou('torre') ? 0 : Math.min(10, ((S.torre || 0) + S.corre.length) * dobro / (cicloT + .55));
  /* quanto o jogador e os coletores conseguem carregar */
  const vb = val('pilha'), c = val('carga'), vj = val('tenis'), m = val('bolsa'), pol = S.poleiro, rob = (v, q) => q / (q * (pol ? .3 : 1.1) / v + (pol ? 15 : 12) / v), robos_ = robosC() * rob(vb, c), eu_ = .7 * m / (m * (pol ? .1 : .95) / vj + m * .11 / val('luva') + 16 / vj), leva = gargalo(quintal, robos_ + eu_);
  /* quanto os clientes compram */
  let p = 0, e = 0; for (const q of S.gente) { p += FREG[q.cor]; e += FREG[q.cor] * q.est; } const pedido = 3 + val('cesta') + (1 - PASSA) * e / p * R.etapa, clientes = gargalo(procura() / ((R.cliente[0] + R.cliente[1]) / 2), val('sino') / (.15 * pedido + .4));
  const r = { ovos: 0, pintos: 0 };
  if (S.fase > 1) {
    const maos = S.drones.length * val('garra') / 4 + .5 * capP() / (capP() * .18 / val('luva') + 22 / vj), volta_ = Math.max(2.6, (10.5 + val('rota')) / val('frota'));
    r.pintos = gargalo((leva * .5 + torre) / R.ovosPorPinto, S.incub.filter((_, i) => !parou('inc' + i)).length * val('choco') / R.choco, maos, val('bau') / volta_);
  }
  /* o balcão fica com os ovos que as incubadoras não gastam */
  r.ovos = gargalo(leva - Math.min(leva * .5, Math.max(0, r.pintos * R.ovosPorPinto - torre)), clientes * pedido); return r;
}
/* AJUSTE veio de comparar esta conta com partidas simuladas, dos 6 aos 54 minutos de jogo */
const AJUSTE = 1.22;
/* bruta = o que entra; taxa = o que sobra depois dos salários */
const taxa = () => Math.max(0, taxaBruta() - folha() / 60);
/* base = a granja sem funcionários. cada um soma a sua porcentagem sobre ela, e cada canto da central e do laboratório soma sobre a granja com a equipe */
const taxaEquipe = () => taxaPropria() + taxaBase() * S.pess.reduce((a, p) => a + (p.posto && !parouPosto(p.posto) ? forca(p, p.posto) : 0), 0);
function taxaBruta() { return taxaEquipe() * (1 + rendeD() + rendeL()); }
/* própria = o que a granja faz agora, com a máquina estragada parada. base = a granja intacta: prêmio e pedido não encolhem por causa do hacker */
const taxaBase = () => intacta(taxaPropria);
function taxaPropria() { const e = etapas(); return AJUSTE * vende() * (e.ovos * val('ovo') + e.pintos * val('pinto')); }
