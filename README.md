# Get Out • GO-01

O último trem partiu. Alguém escreveu na bilheteria que ainda há luzes ao norte. Dmytro parte a pé de E6, atravessa uma cidade abandonada e tenta imaginar a vida que poderia ter do outro lado da fronteira.

## Jogar

Instale o Node.js 20 ou mais recente. Na pasta do projeto, rode `npm install` e depois `npm start`. Abra o endereço indicado pelo Parcel.

| Controle | Teclado | Função |
| --- | --- | --- |
| Direcional | Setas ou WASD | Andar, mudar a opção ou navegar no mapa |
| A | Enter, Espaço, E ou X | Interagir ou confirmar uma escolha |
| B | Esc ou Z | Menu ou voltar |
| Mapa / Bolsa / Diário | M / B / L | Consultar setores, recordar objetos ou rever acontecimentos |
| Som / Tela | V / F | Alternar áudio e tela cheia |

No celular, use os controles do aparelho ou toque no visor. Na estação, antes de andar, A abre as instruções. A jornada começa imediatamente. Recarregar a página reinicia a partida.

## A caminho de E1

- A sanidade começa em 65 e vai de 0 a 100. Cada setor novo custa seis pontos pela solidão e adianta o relógio uma hora. Revisitar um setor é gratuito.
- Siga a silhueta com a seta vermelha. Os símbolos mais claros indicam posições livres. A cidade tem 54 setores de 11 × 7 casas. Atravesse uma borda para passar ao setor vizinho.
- Pise nos símbolos dos lugares, nos objetos com cantos claros e nas pessoas com balão de fala. Escolha como Dmytro interpreta o que encontrou. Você pode voltar com B antes de responder. Use A para retomar a cena.
- Uma, duas ou três barras no mapa indicam a intensidade emocional do lugar. As escolhas podem dar ou tirar sanidade. Um visto marca o lugar já visitado por dentro. A bandeira marca E1.
- Cada objeto guarda uma lembrança na bolsa. Você pode reler o que sentiu e recuperar até cinco pontos ao recordar cada objeto uma vez. O diário registra as decisões. Conversas já concluídas podem ser relidas sem alterar a sanidade.
- Chegue à bandeira de E1 com pelo menos 40 de sanidade. Se ainda estiver hesitando, retorne aos lugares conhecidos ou consulte a bolsa. Ao cruzar, escolha o que fazer primeiro. As conversas e lembranças podem mudar a última frase.
- Com zero de sanidade, Dmytro decide parar por hoje. Use A para começar outra jornada.

## Som

O primeiro comando inicia a trilha original. O volume baixa para as conversas e reflexões. Com 30 de sanidade ou menos, o piano se torna mais esparso e entra uma pulsação grave. Na fronteira, uma segunda voz acompanha o piano. O botão Som ou a tecla V salva a preferência localmente. A música pausa quando a aba fica oculta.

## Verificar

Com o servidor rodando, execute os testes abaixo. Ajuste a URL se necessário.

```sh
npx playwright install chromium
node scripts/e2e-full-run.js http://localhost:1234
node scripts/playtest-solo.js http://localhost:1234
node scripts/screenshot-check.js http://localhost:1234
node scripts/audio-check.js http://localhost:1234
npm run build -- --public-url ./
```

As capturas ficam em `test-artifacts/story` e `test-artifacts/lcd`. Consulte a [arquitetura](ARCHITECTURE.md) para saber quais sistemas e testes fazem parte desta versão.

## Créditos

O jogo usa TypeScript, Parcel e Web Audio. As fontes Barlow Condensed e Chakra Petch são distribuídas pelo Fontsource sob a SIL Open Font License. Os créditos das fotos históricas estão em [img/places/ATTRIBUTIONS.md](img/places/ATTRIBUTIONS.md).

Licença do projeto — MIT.
