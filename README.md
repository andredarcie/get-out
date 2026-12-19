# Get Out • GO-01

Fevereiro de 2022. Dmytro parte sozinho da estação E6. Atravesse a cidade abandonada, chegue à cancela em E1 e cruze a fronteira antes de perder a sanidade.

## Jogar

Instale o Node.js 20 ou mais recente. Na pasta do projeto, rode `npm install` e depois `npm start`. Abra o endereço indicado pelo Parcel.

| Controle | Teclado | Função |
| --- | --- | --- |
| Direcional | Setas ou WASD | Andar, mudar a opção ou navegar no mapa |
| A | Enter, Espaço, E ou X | Interagir, confirmar ou lançar o dado |
| B | Esc ou Z | Menu ou voltar |
| Mapa / Bolsa / Diário | M / B / L | Consultar setores, cuidar de aflições ou rever acontecimentos |
| Som / Tela | V / F | Alternar áudio e tela cheia |

No celular, use os controles do aparelho ou toque no visor. Na estação, antes de andar, A abre as instruções. A jornada começa imediatamente. Recarregar a página reinicia a partida.

- A cidade tem 54 setores fixos. Cruze a borda para entrar no próximo. Cada setor novo custa uma hora e quatro pontos de sanidade, além do efeito da aflição atual. Voltar por onde você passou não cobra novamente.
- O mundo ocupa 9 × 6 setores. Cada setor tem uma grade de 11 × 7. Contorne rochas e sucata. Passe por cima dos suprimentos para recolher.
- No mapa, o fundo preto marca sua posição, o contorno marca o setor selecionado e a bandeira indica a fronteira. Uma, duas ou três barras indicam o risco. O visto marca os locais já explorados.
- Dmytro tem uma moldura clara com cantos vermelhos. Pise sobre um sobrevivente com balão de fala para conversar. Os quatro cantos claros em volta de um objeto indicam que ele pode ser recolhido.
- A exclamação indica que um inimigo detectou Dmytro. Após o alerta, ele anda uma casa a cada passo do jogador. O encontro vira um combate de dado.
- Entre nos locais coloridos para decidir se vai explorar. Verde pede 2+, âmbar pede 3+ e vermelho pede 4+. Uma falha revela um inimigo. Em caso de sucesso, o suprimento fica visível no chão. O local verde dá provisões (+10 de sanidade), o âmbar dá um estojo (+20) e o vermelho dá um kit militar (+30).
- Na Praça da Cultura e na fronteira há patrulhas nos dois flancos. Uma derrota contra um soldado custa 20 pontos de sanidade. Os demais adversários custam 14. Tirar 1 soma 8 à perda. Trauma e Medo custam mais 4 a cada setor novo. Curativos tratam Trauma e o crucifixo trata Medo.
- Guarde provisões para esperar a ronda ou pegue uma corda na piscina (D5) ou no palácio (F3) para cruzar o gelo. O símbolo da corda desaparece do mapa assim que você a recolhe.
- Na fronteira, compare as perdas de sanidade antes de jogar. A rota usa automaticamente uma unidade do recurso correspondente, se disponível. Sair sem jogar preserva a bolsa. Mesmo com uma falha, Dmytro atravessa se restar sanidade.

| Travessia | Mínimo | Perda no acerto | Perda na falha | Perda no dado 1 |
| --- | --- | --- | --- | --- |
| Gelo sem corda | 5+ | 0 | 60 | 80 |
| Gelo com corda | 3+ | 0 | 8 | 16 |
| Ronda sem provisões | 3+ | 10 | 50 | 80 |
| Ronda com provisões | 3+ | 0 | 15 | 27 |

A coluna do dado 1 mostra a perda total desse resultado. O visor marca **Fatal** quando a perda esgota a sanidade atual.

## Som

A trilha original começa no primeiro comando de jogo. Piano, cordas e vento acompanham a exploração. A pulsação avisa quando há inimigos em alerta, combate ou pouca sanidade. Na fronteira, uma segunda voz responde ao piano. Use **Som** ou **V** para silenciar a trilha e os efeitos. O navegador guarda a preferência e pausa o áudio quando a aba fica oculta.

## Verificar

Com o servidor rodando, execute os testes de navegador. Substitua a URL se o Parcel indicar outra porta.

```sh
npx playwright install chromium
node scripts/e2e-full-run.js http://localhost:1234
node scripts/audio-check.js http://localhost:1234
node scripts/screenshot-check.js http://localhost:1234
node scripts/playtest-solo.js http://localhost:1234
node scripts/playtest-solo.js http://localhost:1234 test-artifacts/desvios desvios
npm run build -- --public-url ./
```

O teste `playtest-solo.js` joga 100 partidas completas no Chromium sem interface, com os dados do próprio jogo. A rodada padrão intercala 20 partidas de cada estilo (flanco, centro, gelo, coleta e uso da bolsa). A rodada `desvios` divide 100 partidas entre o flanco com provisões de Iryna e a rota da corda em D5. Cada execução precisa de uma pasta de saída nova. O arquivo `partidas.jsonl` guarda ações, rolagens, perdas e resultado de cada partida.

As capturas ficam em `test-artifacts/lcd/`. Os scripts antigos de simulação em grupo e de fotos documentam a versão anterior. Consulte [a arquitetura](ARCHITECTURE.md) para detalhes.

## Créditos

O jogo usa TypeScript, Parcel e Web Audio. As fontes Barlow Condensed e Chakra Petch são distribuídas pelo Fontsource sob a SIL Open Font License. Os créditos das fotos históricas estão em [img/places/ATTRIBUTIONS.md](img/places/ATTRIBUTIONS.md).

Licença do projeto — MIT.
