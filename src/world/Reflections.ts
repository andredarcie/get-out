import { sectorCode, type WorldSector } from './WorldMap';

export type Choice = { label: string; text: string; delta: number; homecoming?: string };
export type Reflection = { name: string; prompt: string; choices: Choice[] };

// A fragment of the city and two different ways Dmytro can read it.
type Scene = [string, string, string, string, string];
const places: Record<string, Scene> = {
    A1: ['A água continua passando pela eclusa.', 'Seguir o curso da água', 'O rio passa pela mesma cidade e chega a outras.', 'Contar as voltas da corrente', 'Reconheço a mesma folha pela terceira vez.'],
    B1: ['Uma corda balança no cais vazio.', 'Imaginar a próxima chegada', 'Ainda consigo ouvir o casco tocando a madeira.', 'Esperar o barco de ontem', 'A tarde inteira cabe nessa espera.'],
    C1: ['No vidro da torre, vejo duas cidades.', 'Olhar além do meu reflexo', 'Na outra margem uma janela se abre.', 'Olhar só para trás', 'Daqui até a minha rua parece pequena demais para ter existido.'],
    D1: ['O formulário pede um endereço de destino.', 'Escrever “a descobrir”', 'Pela primeira vez, o espaço em branco me parece meu.', 'Escrever o endereço antigo', 'É o único que sei de cor. Já não há quem abra a porta.'],
    F1: ['A cancela ficou aberta pela metade.', 'Ver o espaço que sobrou', 'Há lugar para mim nessa passagem.', 'Ouvir o rangido', 'Por um instante parece que a cidade está me chamando de volta.'],
    G1: ['Há nomes riscados no banco da plataforma.', 'Acrescentar o meu', 'É bom estar entre tantos nomes.', 'Procurar um nome conhecido', 'Passo o dedo até a última letra. Nenhum.'],
    H1: ['Um microfone ainda aponta para a cadeira vazia.', 'Anunciar a previsão de amanhã', 'Digo que vai fazer sol. Tinha saudade de falar de amanhã.', 'Esperar que alguém responda', 'O silêncio parece maior com os fones nos ouvidos.'],
    I1: ['Há uma trilha nova entre os pinheiros.', 'Seguir as pegadas', 'Alguém passou por aqui depois da última neve.', 'Procurar a velha trilha', 'A neve apagou até o caminho de casa.'],
    A2: ['Um casco inacabado repousa no estaleiro.', 'Dar um nome ao barco', 'Chamo de Junho. Ainda quero ver o verão.', 'Medir o que falta', 'Tudo aqui parece ter parado no meio de uma frase.'],
    B2: ['O sino do porto oscila com o vento.', 'Tocar uma vez', 'O som chega inteiro à outra margem.', 'Esperar a resposta', 'Só o eco devolve minha pergunta.'],
    C2: ['As bombas pararam. Uma gota marca o tempo.', 'Inventar um compasso', 'Lembro uma canção que achei ter esquecido.', 'Contar os segundos', 'Nem sei mais quanto tempo faz que parti.'],
    D2: ['Há dois pares de marcas na neve.', 'Caminhar ao lado delas', 'Por uma quadra quase tenho companhia.', 'Ver onde se separam', 'As duas pessoas tomaram rumos diferentes.'],
    E2: ['Uma janela acende na margem norte. Uma figura pendura uma camisa no varal.', 'Imaginar meu próprio varal', 'Quero ter uma terça-feira comum de novo.', 'Procurar a janela de casa', 'Sei exatamente onde ela estaria. Do lado de cá, tudo escuro.'],
    F2: ['Um livro guarda as assinaturas de quem saiu.', 'Ler os destinos', 'Há tantos lugares onde se pode começar.', 'Ler as datas', 'Tanta gente partiu enquanto eu adiava a decisão.'],
    G2: ['O reservatório reflete o céu.', 'Procurar as nuvens', 'Até aqui consigo ver o céu da outra margem.', 'Procurar meu rosto', 'O vento desfaz a imagem antes que eu me reconheça.'],
    H2: ['Uma fileira de postes termina no escuro.', 'Seguir os fios', 'Eles chegam a um bairro iluminado.', 'Contar as lâmpadas apagadas', 'Cada uma me lembra uma família que partiu.'],
    I2: ['Uma cadeira espera à sombra da varanda.', 'Puxar outra cadeira', 'Imagino uma visita num domingo qualquer.', 'Sentar no lugar do meu pai', 'Meus pés já alcançam o chão. Ele não está aqui para ver.'],
    A3: ['Digo meu nome na pedreira. A pedra responde.', 'Gritar “estou indo”', 'Ouço minha própria voz dizer isso outra vez.', 'Chamar por quem ficou', 'A resposta vem na minha voz.'],
    B3: ['Na serraria, uma tábua traz as medidas de uma mesa.', 'Imaginar quem vai se sentar', 'Penso numa mesa comprida, com espaço para mais um.', 'Contar os lugares vazios', 'Conheço de cor a falta de cada pessoa.'],
    C3: ['Há flores de papel presas à cerca.', 'Endireitar uma pétala', 'Alguém ainda cuida desta rua.', 'Ler as dedicatórias', 'Todas terminam com a mesma palavra. Saudade.'],
    D3: ['Debaixo do viaduto, alguém desenhou um horizonte.', 'Completar o sol', 'O amarelo fica nos meus dedos.', 'Apagar a linha com a manga', 'O concreto por baixo é da cor do céu de hoje.'],
    E3: ['A placa do ônibus ainda diz “Centro”. Alguém escreveu “Norte” por cima.', 'Seguir a letra à mão', 'Outra pessoa precisou inventar um caminho antes de mim.', 'Esperar o ônibus de sempre', 'Eu sabia o nome do motorista. Não sei para onde ele foi.'],
    F3: ['Um piano ocupa o meio do salão vazio.', 'Tocar os primeiros acordes', 'Meus dedos ainda sabem voltar ao começo.', 'Abrir a partitura do dueto', 'Paro no ponto em que entrava a outra mão.'],
    G3: ['Uma seta pintada aponta para oeste.', 'Renovar a tinta', 'Quem vier depois vai encontrar o caminho.', 'Procurar quem a pintou', 'Ninguém ficou para me dizer se deu certo.'],
    H3: ['Um ônibus sem rodas conserva o letreiro.', 'Mudar o destino', 'Escolho uma cidade onde nunca estive.', 'Sentar no último banco', 'Escolar, fábrica, casa. A mesma volta durante anos.'],
    I3: ['Os cabos da antena cantam ao vento.', 'Assobiar junto', 'Minha voz ainda muda o som de um lugar.', 'Ouvir a interferência', 'Por pouco não ouço a voz da minha mãe.'],
    A4: ['A cinza cobriu a lagoa de desenhos.', 'Desenhar um barco', 'A corrente leva meu barco para longe.', 'Escrever o nome da cidade', 'Antes de terminar, as primeiras letras somem.'],
    B4: ['É a primeira vez que vejo as chaminés paradas.', 'Escutar os pássaros', 'Como eu nunca tinha ouvido esse canto?', 'Procurar o apito do turno', 'Perdi a hora que organizava os meus dias.'],
    C4: ['O balanço se move sem ninguém.', 'Dar um impulso', 'Por um instante lembro como era voar baixo.', 'Segurá-lo até parar', 'O parque inteiro fica imóvel.'],
    D4: ['Os trilhos se encontram no horizonte.', 'Imaginar o reencontro', 'Talvez eu ainda reconheça alguém na chegada.', 'Olhar o espaço entre os trilhos', 'De perto, eles nunca se tocam.'],
    E4: ['No mural da praça, os vizinhos escreveram onde vão estar na primavera.', 'Deixar um endereço possível', 'Escrevo “biblioteca da margem norte, aos sábados”. Agora tenho um compromisso.', 'Contar quem já foi embora', 'Sou o último do prédio a passar por aqui.'],
    F4: ['A roda parou com uma cabine no alto.', 'Imaginar a vista de lá', 'Deve dar para ver as duas margens ao mesmo tempo.', 'Olhar a fila vazia', 'Minha irmã sempre guardava meu lugar.'],
    G4: ['Um mural mostra uma casa com três sóis.', 'Desenhar mais uma janela', 'Uma criança inventou três sóis. Posso inventar uma janela.', 'Procurar a assinatura', 'A chuva apagou o nome.'],
    H4: ['Uma lista de compras ficou presa na porta.', 'Ler o último pedido', '“Velas de aniversário.” Alguém planejava uma festa.', 'Ler as tarefas riscadas', 'O cotidiano acabou no meio da lista.'],
    I4: ['Uma árvore tem duas iniciais gravadas.', 'Notar os brotos', 'Há folhas novas em volta das letras.', 'Tentar lembrar o segundo nome', 'Tenho medo de esquecer o primeiro também.'],
    A5: ['No chão há um mapa de estradas desenhado a giz.', 'Traçar uma saída', 'Uma curva nova muda o desenho inteiro.', 'Refazer o caminho de volta', 'Meu dedo para no portão de casa.'],
    B5: ['A poeira escura guarda a marca de uma mão.', 'Pôr a minha ao lado', 'Dois desconhecidos no mesmo lugar, em horas diferentes.', 'Limpar a parede', 'Agora nem sei se havia mesmo uma marca.'],
    C5: ['O calendário ainda está em fevereiro.', 'Virar a página', 'Março tem uma fotografia de um rio cheio de barcos.', 'Reler os dias marcados', 'Eu tinha tantos planos para esta semana.'],
    D5: ['Na piscina vazia, o eco demora a voltar.', 'Dizer “até amanhã”', 'Ouço uma promessa que posso cumprir.', 'Dizer “adeus”', 'Não estava pronto para ouvir a resposta.'],
    E5: ['Nos Correios há um envelope para “quem chegar primeiro”. Dentro, o desenho de uma ponte.', 'Deixar uma resposta', 'Desenho duas pessoas sobre a ponte. Uma delas sou eu.', 'Procurar o remetente', 'Viro o papel três vezes. Nunca vou saber quem me escreveu.'],
    F5: ['No batente há marcas de altura de uma criança.', 'Imaginar como cresceu', 'Talvez hoje seja mais alta do que eu.', 'Medir a última marca', 'A data é de muitos invernos atrás.'],
    G5: ['No chão, blocos de madeira formam meia palavra.', 'Completar “amanhã”', 'Encontro a última letra sob uma cadeira.', 'Deixar como encontrei', 'Fico tentando adivinhar o que a criança ia dizer.'],
    H5: ['Os lençóis ainda balançam no varal.', 'Passar por entre eles', 'Lembro uma brincadeira e sorrio sozinho.', 'Dobrar o menor', 'Não sei mais a quem devolver.'],
    I5: ['Todas as varandas parecem iguais.', 'Procurar uma diferença', 'Há um moinho de papel girando no terceiro andar.', 'Procurar a minha', 'Por um instante já não sei qual era.'],
    A6: ['Uma correia solta bate no metal.', 'Acompanhar com os pés', 'Meu passo encontra um ritmo.', 'Escutar até o vento parar', 'O silêncio pesa mais que o barulho.'],
    B6: ['Um vagão tem o nome de uma cidade distante.', 'Pronunciar o nome', 'Gosto de como soa. Quero aprender mais palavras de lá.', 'Ler a data de partida', 'Esse trem tinha de ter saído comigo.'],
    C6: ['Na sala de espera, alguém deixou um livro aberto.', 'Ler a página seguinte', 'A personagem decide mudar de cidade. Continuo lendo.', 'Procurar o fim', 'Alguém arrancou as páginas finais.'],
    D6: ['Um mural anuncia os nomes dos recém-nascidos de um verão distante.', 'Imaginar quem são hoje', 'Podemos até ter nos cruzado na estação.', 'Procurar a minha data', 'A letra da minha mãe ainda me faz falta.'],
    E6: ['O último trem partiu. No vidro da bilheteria, alguém escreveu “Há luzes ao norte”.', 'Copiar a frase no diário', 'Se alguém as viu, eu também posso vê-las. Vou a pé até E1.', 'Conferir o último horário', 'Foi há três dias. Passei esse tempo esperando aqui.'],
    F6: ['Uma janela conserva estrelas de papel.', 'Dobrar uma estrela', 'Ainda sei fazer as pontas se encontrarem.', 'Espiar a sala vazia', 'A parede guarda o contorno dos móveis.'],
    G6: ['No quadro, uma redação sobre o futuro.', 'Escrever a primeira linha', '“Na minha próxima casa haverá uma mesa junto à janela.”', 'Ler a minha antiga carteira', 'Eu tinha tanta certeza do que seria.'],
    H6: ['Entre dois sulcos de terra há uma folha verde.', 'Marcar o lugar com uma pedra', 'Na primavera alguém vai saber onde olhar.', 'Olhar o resto da horta', 'Tantos canteiros vazios para uma única folha.'],
    I6: ['O relógio do pátio parou às oito.', 'Acertar os ponteiros', 'Por um minuto, o pátio volta a acompanhar o mundo.', 'Recordar a primeira aula', 'Quase ouço a chamada. Meu nome fica sem resposta.'],
};

export function place(sector: WorldSector): Reflection {
    const [prompt, light, hope, dark, doubt] = places[sectorCode(sector)];
    const choices = [
        { label: light, text: hope, delta: 8 + 3 * sector.danger },
        { label: dark, text: doubt, delta: -6 - 4 * sector.danger },
    ];
    if ((sector.x + sector.y) % 2) choices.reverse();
    return { name: sector.name, prompt, choices };
}

export const keepsakes: Reflection[] = [
    ['Carta', 'Uma carta começa com “quando você chegar”.', 'Ler a frase em voz alta', 'Alguém acredita na minha chegada.', 'Procurar uma data', 'O papel já amareleceu.'],
    ['Chave', 'Uma chave com uma etiqueta sem endereço.', 'Imaginar outra porta', 'Penso na primeira vez que vou entrar em casa outra vez.', 'Experimentar na porta antiga', 'A fechadura foi trocada.'],
    ['Fotografia', 'Duas pessoas riem fora de foco.', 'Recordar a piada', 'Ainda acho graça no final.', 'Tentar reconhecer os rostos', 'A memória não devolve os detalhes.'],
    ['Relógio', 'Um relógio de bolso parado às seis.', 'Dar corda', 'O primeiro tique me faz levantar os olhos.', 'Contar as horas perdidas', 'A espera parece não ter fim.'],
    ['Fita cassete', 'Na etiqueta, “lado B, verão”.', 'Cantar o refrão', 'Ainda lembro todas as palavras.', 'Procurar o gravador', 'Falta a voz que cantava comigo.'],
    ['Caderno', 'Restam três folhas em branco.', 'Anotar o que quero aprender', 'Quero saber os nomes das ruas do norte.', 'Reler a última página', 'A frase termina pela metade.'],
    ['Bilhete', 'Uma passagem só de ida, sem data.', 'Escolher um dia', 'Hoje serve.', 'Procurar a volta', 'Não há nada no verso.'],
    ['Estrela de papel', 'Uma dobra se soltou.', 'Refazer a ponta', 'Minhas mãos ainda sabem criar alguma coisa.', 'Desdobrar o papel', 'É um pedaço da planta da minha casa.'],
    ['Desenho', 'Uma casa desenhada a lápis.', 'Acrescentar uma janela', 'Deixo a luz acesa.', 'Contar as janelas fechadas', 'Ninguém me vê da rua.'],
    ['Botão azul', 'Reconheço o botão de um casaco.', 'Lembrar o abraço', 'Por um instante volto a me sentir acolhido.', 'Procurar o casaco', 'Só sobrou o cabide.'],
    ['Postal', 'A margem norte num dia de sol.', 'Escolher uma rua para conhecer', 'Quero ver as árvores daquela praça.', 'Comparar com a cidade vazia', 'E se essa fotografia também for antiga?'],
    ['Partitura', 'Há notas a lápis nas margens.', 'Assobiar a melodia', 'O último compasso pede um começo.', 'Ler a dedicatória', 'Era para tocarmos juntos.'],
].map(([name, prompt, light, hope, dark, doubt], i) => {
    const choices = [{ label: light, text: hope, delta: 8 }, { label: dark, text: doubt, delta: -5 }];
    if (i % 2) choices.reverse();
    return { name, prompt, choices };
});
