# Get Out • GO-01

Fevereiro de 2022. Dmytro parte sozinho da estação C4. Atravesse a cidade abandonada, chegue à cancela em C1 e cruze a fronteira antes de perder a sanidade.

## Jogar

Instale o Node.js 20 ou mais recente. Na pasta do projeto, rode `npm install` e depois `npm start`. Abra o endereço indicado pelo Parcel.

| Controle | Teclado | Função |
| --- | --- | --- |
| Direcional | Setas ou WASD | Andar, mudar a opção ou navegar no mapa |
| A | Enter, Espaço, E ou X | Interagir, confirmar ou lançar o dado |
| B | Esc ou Z | Menu, voltar ou guardar os achados marcados |
| Mapa / Bolsa / Diário | M / B / L | Consultar setores, cuidar de aflições ou rever acontecimentos |
| Som / Tela | V / F | Alternar áudio e tela cheia |

No celular, use os controles do aparelho ou toque no visor. Na estação, antes de andar, A abre as instruções. A jornada começa imediatamente. Recarregar a página reinicia a partida.

- A cidade tem 20 setores. Cruze a borda para entrar no próximo. Cada setor novo custa uma hora e quatro pontos de sanidade, além do efeito da aflição atual. Voltar por onde você passou não cobra novamente.
- Aproxime-se de malas, placas e alertas. Escolha até dois dos quatro achados por busca. A bolsa mostra a aflição que cada item alivia.
- No teste, o dado da esquerda mostra o mínimo. O da direita mostra a rolagem. Um 6 dá sucesso crítico e um 1 dá falha crítica. Aperte A para aplicar o resultado.
- No palácio, escolha entre descansar e vasculhar. Na fronteira, escolha entre o gelo e a ronda. Mesmo se o dado falhar, Dmytro pode passar se suportar a perda de sanidade.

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
