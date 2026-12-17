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
- Entre nos locais coloridos para decidir se vai explorar. Verde pede 2+, âmbar pede 3+ e vermelho pede 4+. Uma falha revela um inimigo. Em caso de sucesso, o suprimento fica visível no chão. O kit militar dos locais vermelhos recupera 25 pontos de sanidade.
- Na fronteira, escolha entre o gelo e a ronda. Mesmo se o dado falhar, Dmytro pode passar se suportar a perda de sanidade.

## Verificar

Com o servidor rodando, execute os testes de navegador. Substitua a URL se o Parcel indicar outra porta.

```sh
npx playwright install chromium
node scripts/e2e-full-run.js http://localhost:1234
node scripts/screenshot-check.js http://localhost:1234
npm run build -- --public-url ./
```

As capturas ficam em `test-artifacts/lcd/`. Os scripts antigos de simulação em grupo e de fotos documentam a versão anterior. Consulte [a arquitetura](ARCHITECTURE.md) para detalhes.

## Créditos

O jogo usa TypeScript, Parcel e Web Audio. As fontes Barlow Condensed e Chakra Petch são distribuídas pelo Fontsource sob a SIL Open Font License. Os créditos das fotos históricas estão em [img/places/ATTRIBUTIONS.md](img/places/ATTRIBUTIONS.md).

Licença do projeto — MIT.
