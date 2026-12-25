# Henbot Farm

Uma granja de robôs no navegador. Neste jogo *arcade idle*, galinhas-robô botam ovos eletrônicos, você junta, vende, melhora a granja e aos poucos automatiza tudo.

### [▶ Jogar agora](https://thalissonforte.github.io/henbot-farm/)

Funciona no celular e no computador, sem instalar nada e sem criar conta.

![A granja completa vista de cima](imagens/mapa.png)

| Quintal | Fábrica | Loja da cidade |
|:---:|:---:|:---:|
| <img src="imagens/quintal.png" width="240" alt="O quintal, com galinhas, ovos no chão e clientes no balcão"> | <img src="imagens/fabrica.png" width="240" alt="A fábrica, com incubadoras, esteiras e drones"> | <img src="imagens/loja.png" width="240" alt="A loja da cidade, com passageiros e o ônibus voador"> |

## Como jogar

1. Ande até os ovos para juntar.
2. Leve ao balcão e venda aos clientes.
3. Pegue o dinheiro e compre galinhas e melhorias.
4. Contrate robôs, drones e funcionários para fazer o trabalho por você.

| Aparelho | Andar | Interagir |
|---|---|---|
| Celular | Arraste o dedo ou toque no chão | Chegue perto e pare |
| Computador | Setas, WASD, arrastar ou clicar no chão | Chegue perto e pare |

## O que tem no jogo

- **Dez lugares:** quintal, usina solar, poleiro, fábrica, ferro-velho, oficina, loja da cidade, heliporto, central e laboratório.
- **Rumo à Lua:** lance foguetes na central, junte 24 galinhas no laboratório, treine a tripulação e construa o foguete.
- **Granja na Lua:** recomece com outra moeda, venda ovos a alienígenas, busque vacas na Terra, tire leite e faça fusões de vacas e misturas de leites.
- **Automação:** robôs coletores, drones, caminhões e uma equipe com salário e ferramentas.
- **Progresso constante:** três missões ao mesmo tempo, nível da granja com prêmio à escolha e pedidos sem fim.
- **Ganho com o jogo fechado:** a granja continua rendendo, até um limite.
- **Som:** uma kalimba gerada por código, que dá para desligar.

## Progresso salvo

O jogo salva sozinho no navegador, a cada 5 segundos. Não há servidor, conta nem coleta de dados: o progresso fica só no seu aparelho.

- Em outro navegador ou aparelho, a granja começa do zero. Para levar a sua, abra o menu Aa e use **Copiar progresso** e **Colar progresso**.
- Aba anônima e limpeza dos dados do navegador apagam o progresso.
- **Atualizações não apagam a granja.** Antes de cada versão nova, o jogo guarda uma cópia. Ela fica em Aa, **Voltar a uma cópia**, junto com uma cópia por dia.
- **No iPhone,** o Safari pode apagar os dados de sites sem uso por 7 dias. Para evitar isso, use Compartilhar e Adicionar à Tela de Início. O ícone guarda um jogo separado do Safari: use **Copiar progresso** antes e **Colar progresso** ao abrir por ele.

## Tecnologia

Feito em **JavaScript puro**, com HTML e CSS. Não usa biblioteca, framework, motor de jogo nem etapa de build.

- **Desenho:** Canvas 2D em visão isométrica. Prédios, personagens e ícones são desenhados por código.
- **Áudio:** Web Audio, com os sons calculados na hora. A única gravação é a do caminhão.
- **Dados:** `localStorage`. Todo jogo salvo é conferido antes de abrir.

### Rodar no seu computador

Baixe o projeto e abra o `index.html` no navegador. Não precisa de servidor.

```bash
git clone https://github.com/thalissonforte/henbot-farm.git
```

### Como o código está organizado

Os arquivos de `js/` carregam em ordem numérica e dividem as mesmas variáveis.

| Arquivos | O que fazem |
|---|---|
| `01` e `02` | Regras, preços e itens da loja |
| `03` a `07` | Personagens, prédios, terrenos, som e montagem do cenário |
| `08` | Andar, coletar e vender |
| `09` a `09m` | Fábrica, caminhões, equipe, mapa, loja da cidade e heliporto |
| `09n` a `09u` | Central, hacker, laboratório, viagem à Lua e obra do foguete |
| `09v` a `09ze` | Granja lunar, base, leiteria, câmbio e praça de fusão |
| `10` a `12` | Desenho da tela, painéis e controles |
| `12a` e `13` | Nível, prêmios e missões |
| `14` e `15` | Progresso salvo e laço principal |

## Créditos

Som do caminhão: [Van that passes slowly](https://bigsoundbank.com/van-that-passes-slowly-s0512.html), de Joseph Sardin (BigSoundBank), licença CC0.
