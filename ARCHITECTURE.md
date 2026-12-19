# Get Out • Arquitetura do portátil

## Partida solo

`src/Game.ts` concentra o estado da jornada de Dmytro. A entrada por toque e teclado passa por `src/index.ts`, que envia comandos para `Game.press`. A lógica de jogo independe do DOM. O estado inicial é a exploração em E6, com 65 de sanidade às 08h. O reinício cria um estado limpo na mesma instância e mantém os controles conectados.

- `world/WorldMap.ts` define setores, conexões e objetos sólidos. A grade global mede 9 × 6 e cada setor tem 11 × 7 posições. O canto superior esquerdo é a origem. As coordenadas impressas usam colunas A–I e linhas 1–6.
- `visited` controla a passagem de tempo e o custo de seis pontos de sanidade por setor novo. `explored` guarda as cenas de lugar concluídas, `conversations` preserva cada resposta e `bag` guarda as lembranças e o uso de cada recordação.
- `world/Reflections.ts` reúne 53 cenas por coordenada e 12 objetos. `world/Survivors.ts` define os diálogos e as frases que podem reaparecer no desfecho. Cada escolha tem uma resposta e uma variação de sanidade. A intensidade do local determina a amplitude dessa variação.
- `world/Tactics.ts` posiciona obstáculos, objetos e pessoas. Objetos de uma mesma categoria compartilham uma lembrança. Após uma escolha, as outras cópias deixam de aparecer.
- As decisões têm efeito ao serem confirmadas. Em E1, Dmytro precisa de 40 de sanidade para atravessar. Com menos, pode voltar à cidade. A zero, ele encerra a tentativa.
- Os arquivos antigos de dados, itens, aflições e travessia em `entities`, `seeds` e `world/Crossing.ts` estão fora do fluxo da aplicação.

## Apresentação

O HTML e o CSS compõem o portátil. O SVG de 800 × 584 combina o fundo de `Terrain.ts`, os panoramas de `Print.ts`, os sprites de `BoardArt.ts`, os retratos de `Portrait.ts`, o mapa de `Atlas.ts` e os segmentos de `Segments.ts`. O `LcdRenderer` desenha os painéis e as áreas de toque. O `AudioManager` usa Web Audio e acompanha a sanidade e as cenas.

## Testes

`window.render_game_to_text()` descreve o estado e `window.advanceTime()` redesenha o visor para inspeção. O tempo da jornada avança apenas ao entrar em um setor novo. `scripts/e2e-full-run.js` percorre a cidade por comandos reais. `scripts/playtest-solo.js` verifica as duas escolhas de cada cena, a travessia e a pausa de Dmytro. `scripts/screenshot-check.js` inspeciona as casas e os painéis dos 54 setores e os controles em cinco dimensões. `scripts/audio-check.js` verifica o sinal de áudio e a preferência de som.
