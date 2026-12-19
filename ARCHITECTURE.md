# Get Out • Arquitetura do portátil

## Partida solo

`src/Game.ts` concentra o estado da jornada de Dmytro. A entrada por toque e teclado passa por `src/index.ts`, que envia comandos para `Game.press`. A lógica de jogo independe do DOM. O estado inicial é a exploração em E6, com 100 de sanidade às 08h. O reinício cria um estado limpo na mesma instância e mantém os controles conectados.

- `world/WorldMap.ts` define setores, conexões e objetos sólidos. A grade global mede 9 × 6 e cada setor tem 11 × 7 posições. O canto superior esquerdo é a origem. As coordenadas impressas usam colunas A–I e linhas 1–6.
- `visited` controla o custo de viagem. `explored` registra os encontros resolvidos e `gifts` registra os presentes dos sobreviventes. Consultar um evento e voltar antes de escolher preserva o encontro.
- `seeds/EventSeeds.ts` associa cada título a um teste, busca, refúgio ou travessia. A aflição aumenta o custo de entrar em um setor novo. O risco do local determina o suprimento da busca em `searchRewards`. A bolsa agrupa objetos iguais. As associações entre itens e aflições estão em `ItemSeeds` e `AfflictionSeeds`.
- `world/Crossing.ts` calcula as condições de cada rota conforme a bolsa. A prévia, o mínimo do dado e o desfecho consultam a mesma tabela de custos. A confirmação do resultado consome uma unidade do equipamento da rota, inclusive em caso de falha.
- `advanceTime` controla a animação do dado. O resultado é sorteado uma única vez no fim do intervalo. A tela de resultado e a aplicação da consequência consultam `rollEffect`. O fim da partida ocorre ao perder toda a sanidade ou concluir a travessia.

## Apresentação

O HTML e o CSS formam a carcaça, o direcional e os botões. `world/Terrain.ts` compõe o fundo fixo do setor e a iluminação acompanha o relógio. `world/BoardArt.ts` desenha as peças e as áreas de toque da grade. `world/Atlas.ts` fornece a cartografia e os símbolos de cada tipo de lugar. `world/Portrait.ts` gera os retratos das conversas e dos combates. `world/Tactics.ts` gera os obstáculos, a posição do local e os inimigos, e calcula caminhos por busca em largura. O visor é um SVG de 800 × 584. `world/Print.ts` gera a ilustração colorida por setor. `world/Segments.ts` desenha os dígitos de sete segmentos, as poses de Dmytro, os objetos e os dados. `world/LcdRenderer.ts` combina a impressão com os segmentos ativos e inativos e as áreas de toque. As consultas, escolhas e finais usam o mesmo visor.

`managers/AudioManager.ts` sintetiza os efeitos com Web Audio após a primeira interação. O jogo carrega as fontes locais pelo Parcel.

## Testes

`window.render_game_to_text()` informa posição, inventário, sanidade, obstáculos, ação selecionada e dados. `window.advanceTime(ms)` adianta o visor e a rolagem. A inspeção por `window.__game` permite simular rotas sobre cópias da partida. O teste de telas usa busca em largura a partir da estação e verifica os alvos dos botões em diferentes dimensões. O teste de jornada usa toque e teclado, com resultados de dado controlados no navegador de teste.
