import type { Content } from './types'

// What may go in here: README.md, "What never goes in". Every figure is one we measured, and the version it
// belongs to is said beside it when it matters.

export const pt: Content = {
  meta: {
    pages: {
      home: { nav: 'Início', title: 'Porto: um jogo do Xbox Series no seu PC', description: 'O Porto é um programa gratuito para Windows que roda no PC um jogo de mundo aberto feito para o Xbox Series. Baixe a versão mais nova.' },
      changelog: { nav: 'Novidades', title: 'Novidades do Porto, versão por versão', description: 'Tudo o que mudou em cada versão do Porto, da mais nova para a mais antiga.' },
      native: { nav: 'Nativo', title: 'Renderização nativa no Porto', description: 'O que é a renderização nativa, quanto a tradução pesa hoje, o que já provamos e o que ainda falta.' },
      about: { nav: 'Sobre', title: 'Sobre o Porto', description: 'Como o Porto funciona, o que ele quer entregar e a explicação técnica, para quem entende um pouco de PC.' },
      contributors: { nav: 'Equipe', title: 'Quem faz o Porto', description: 'As pessoas que contribuem com o Porto, os pontos de cada uma e como ajudar.' },
    },
    skip: 'Pular para o conteúdo',
    home: 'Porto, página inicial',
    menu: 'Menu',
    pagesLabel: 'Páginas',
    language: 'Idioma',
    loading: 'Carregando…',
    discord: 'Comunidade no Discord',
    youtube: 'Ao vivo no YouTube',
    github: 'Versões no GitHub',
    footer: 'O Porto é um projeto da comunidade, gratuito, com licença GPL-3.0.',
    credits: 'Ele se apoia em projetos abertos feitos por outras pessoas, também sob a GPL. Os créditos e as licenças estão completos na pasta do launcher.',
    disclaimer: 'O Porto **não distribui o jogo** nem nenhum arquivo dele, e não tem ligação com quem fez ou publica o jogo. Cada pessoa usa a **sua própria cópia**.',
    greeting: 'Boas festas!',
    notFound: { title: 'Esta página não existe', text: 'O endereço pode ter mudado: o site ganhou páginas novas.', back: 'Ir para o início' },
  },

  home: {
    title: ['Um jogo de mundo aberto do Xbox Series,', 'rodando no seu PC'],
    lead: 'O Porto é um programa gratuito para Windows. Ele roda a versão de console do jogo no PC e deixa você ajustar gráficos, upscaler, geração de quadros e controles. O jogo não vem junto: você usa a sua própria cópia.',
    download: 'Baixar o Porto',
    portable: 'Versão portátil (.zip)',
    system: 'Windows 10 ou 11, 64 bits',
    windowAlt: 'A tela de configurações do launcher do Porto, com resolução, upscaler e geração de quadros.',
    news: { title: 'Novidades da versão', all: 'Ver todas as versões' },
    native: {
      title: 'Renderização nativa, em construção',
      text: 'Hoje o processador do seu PC traduz os pedidos de imagem do jogo, em todos os quadros. Estamos trocando esse tradutor, parte por parte, por um motor feito para PC. Ainda está em testes. A primeira parte, as sombras do sol, é o plano da próxima versão, a 0.2.0.',
      more: 'Ver o que já provamos',
    },
    next: { title: 'O que vem na versão', intro: 'A ideia é lançar uma versão a cada 3 ou 4 dias, com algo novo sempre que der. O trabalho principal da equipe agora é a renderização nativa. Nada aqui tem data marcada: cada parte sai quando passar nos testes.' },
    pc: {
      title: 'O PC de que você precisa',
      rows: [
        ['Sistema', 'Windows 10 ou 11, 64 bits'],
        ['Placa de vídeo', 'Com ray tracing e 6 GB ou mais: RTX 20 ou mais nova, RX 6000 ou mais nova. Ainda não recomendamos Intel Arc: em uma B580, a imagem saiu quase toda branca e a placa caiu.'],
        ['Memória RAM', '16 GB. Recomendamos 32 GB.'],
        ['Espaço', '15 GB livres em um SSD, além do jogo'],
        ['O jogo', 'A sua própria cópia'],
      ],
      before: {
        title: 'Antes da primeira partida',
        items: [
          '**A primeira abertura demora.** O Porto prepara os shaders, os pequenos programas que a placa usa para desenhar. Levou 17 minutos em um PC com RX 9060 XT e 28 em um notebook com RTX 3060. Depois, só quando uma versão nova pedir.',
          '**É uma versão beta.** Salve à mão antes de missões longas.',
          '**Placas AMD:** deixe o ray tracing ligado. Em algumas, a placa ainda pode cair, ao entrar no mundo ou jogando. Se acontecer, mande os logs.',
        ],
      },
    },
    talk: { title: 'Ajuda e conversa no Discord', text: 'Deu problema? No launcher, abra Configurações, aperte Salvar logs e mande o arquivo no Discord. É assim que a gente acha a maioria dos defeitos. Os testes também passam ao vivo no YouTube.' },
  },

  changelog: {
    title: 'Novidades do Porto',
    lead: 'O que mudou em cada versão, da mais nova para a mais antiga.',
    versions: 'Versões',
    onlyEnglish: 'As notas desta versão só foram escritas em inglês.',
    notes: 'Ler as notas completas',
    installer: 'Baixar o instalador',
    portable: 'Baixar o .zip',
    files: 'Ver no GitHub',
  },

  lanes: {
    today: { name: 'Hoje, com tradutor', steps: ['O jogo pede do jeito do console', 'O processador traduz o pedido', 'O driver recebe DirectX 12', 'A placa desenha'] },
    native: { name: 'Nativo', steps: ['O nosso motor olha a cena', 'O driver recebe DirectX 12', 'A placa desenha'] },
  },

  native: {
    title: 'Renderização nativa: o jogo sem tradutor',
    lead: 'Hoje existe um tradutor entre o jogo e a sua placa de vídeo, e ele trabalha em todos os quadros. Estamos trocando esse tradutor, parte por parte, por um motor feito para PC. Aqui está o que já provamos, o que deu errado e o que falta.',
    status: 'Em testes. Desligada para quem joga.',
    updated: 'Situação em',
    onPage: 'Nesta página',
    what: {
      title: 'O que o tradutor faz',
      text: [
        'Para montar um quadro, o jogo manda milhares de pedidos para a placa de vídeo: desenhe esta parede, este carro, esta sombra. A versão que roda no Porto é a do console, então ela escreve esses pedidos para o chip gráfico do console, do jeito dele.',
        'A sua placa não entende esse jeito. Por isso existe uma **camada de tradução**: um código que pega cada pedido, acha as texturas e as formas certas na memória do PC e escreve tudo de novo em DirectX 12, que é o que o driver da placa entende.',
        'Pense em uma conversa com intérprete. Todo mundo se entende, mas cada frase é dita duas vezes, e aqui a conversa recomeça a cada quadro. **Nativo** é a conversa direta: o pedido já sai em DirectX 12.',
      ],
      aside: { title: 'O que já é direto', text: 'O processador do console e o do PC são do mesmo tipo, então o código do jogo roda nele sem tradução. E os shaders, os pequenos programas que a placa usa para desenhar, são traduzidos uma vez só, antes de você jogar.' },
    },
    cost: {
      title: 'Quanto o tradutor pesa',
      intro: 'O trabalho dele é todo no processador.',
      text: 'O processador divide o trabalho em **threads**, filas que andam ao mesmo tempo. Oito delas só preparam os desenhos do quadro. Em uma cena pesada, as oito somaram 134 ms de trabalho por quadro, e 71 ms eram o nosso tradutor.',
      chart: {
        title: 'Trabalho das oito threads em um quadro',
        ours: 'Nosso tradutor',
        rest: 'O jogo, o driver e o Windows',
        note: 'Ryzen 7 5700X com RX 9060 XT, versão 0.1.6. A soma passa do tempo do quadro porque as oito andam juntas.',
      },
      facts: [
        { title: '22.662 listas por quadro', text: 'O jogo monta uma lista para dizer o que cada desenho usa: qual textura, qual forma, qual posição. São 154.575 itens em um quadro, e tudo passa pelo tradutor.' },
        { title: 'Nem todo PC sente', text: 'O quadro só fica pronto quando o mais lento termina, processador ou placa. No nosso notebook com RTX 3060, a placa trabalhou 36 dos 37 ms do quadro. Ali, tirar o tradutor não traz FPS.' },
      ],
    },
    measure: {
      title: 'Como medimos',
      intro: 'FPS sozinho engana: ele muda com a rua, com a hora do jogo e com a temperatura do PC. Por isso as nossas medidas seguem cinco regras.',
      items: [
        { title: 'Mesmo lugar, câmera parada', text: 'O mesmo save, a mesma rua e a câmera sem mexer. O que muda entre duas medidas é só o que a gente mudou.' },
        { title: 'Ligado e desligado na mesma partida', text: 'A novidade tem um interruptor. Alternamos várias vezes sem fechar o jogo.' },
        { title: 'Processador e placa separados', text: 'Olhamos o tempo do quadro, o da placa e o de cada thread do processador. Assim dá para ver quem está segurando o jogo.' },
        { title: 'Uma AMD e uma NVIDIA', text: 'Um PC com Ryzen 7 5700X e RX 9060 XT, e um notebook com RTX 3060. O que ajuda em um pode não fazer nada no outro.' },
        { title: 'Diferença pequena não conta', text: 'Duas medidas iguais nunca dão o mesmo número. Se o ganho cabe nessa variação, para nós ele não existe.' },
      ],
      meter: { title: 'O medidor também foi conferido', text: 'Comparamos o nosso painel F9 com o PresentMon, um programa de fora. FPS e tempo de quadro bateram. O tempo da placa, não: até a 0.1.10, com o jogo travado em 30 FPS, o F9 podia mostrar 0,0 ms enquanto ela trabalhava 28,4 ms. A 0.1.11 trouxe o conserto. Mesmo assim, ganho de placa só vale com o PresentMon do lado.' },
    },
    one: {
      title: 'Fase 1: trocar cada desenho, um por um',
      text: 'A primeira ideia foi a mais direta: deixar o jogo pedir do jeito dele e trocar só o último passo. O nosso código lia cada pedido e escrevia a versão em DirectX 12, no lugar do tradutor.',
      worked: {
        title: 'O que funcionou',
        items: ['O nosso motor chegou a cerca de **94 % dos desenhos** da cena.', 'No primeiro trecho que trocamos, comparamos o resultado com o original **2.523 vezes**, sem nenhuma diferença.'],
      },
      failed: { title: 'O que não funcionou', text: 'Ficou mais pesado. As mesmas oito threads trabalharam **21 % a mais** em uma cena leve e **25 % a mais** em uma pesada.' },
      chart: { title: 'Trabalho das oito threads por quadro', light: 'Cena leve', heavy: 'Cena pesada', today: 'Com tradutor', ours: 'Fase 1', note: 'Menos é melhor. Ryzen 7 5700X com RX 9060 XT, uma partida para cada lado.' },
      why: { title: 'Por que ficou mais pesado', text: 'Mudou o intérprete, mas o pedido continuava chegando na língua do console, e alguém ainda tinha de ler tudo. De cada 9,1 microssegundos (milionésimos de segundo) gastos em um desenho, 5,2 existiam só por causa do formato do console. A lição: não basta traduzir melhor. É preciso parar de receber o pedido nesse formato.' },
    },
    two: {
      title: 'Fase 2: refazer partes inteiras do quadro',
      text: [
        'Agora o nosso motor não espera os pedidos. Ele olha a lista de objetos da cena e desenha uma parte inteira do quadro, como um jogo de PC faria.',
        'A primeira parte é a **sombra do sol**. Antes de pintar a rua, o jogo olha a cena a partir do sol e anota a distância de cada coisa. O que o sol não alcança fica na sombra. Essa anotação se chama mapa de sombra. Ela quase não usa textura, só formas, e por isso é um bom lugar para começar.',
      ],
      drawing: { alt: 'O sol ilumina a rua, e um prédio impede que a luz chegue ao carro que está atrás dele.', sun: 'O sol olha a cena', lit: 'Ele vê a rua', shadow: 'O carro ficou na sombra' },
      findings: 'O que já descobrimos',
      solved: 'provado',
      open: 'em aberto',
      items: [
        { solved: true, title: 'Lemos a cena certo', text: 'Em 868 quadros conferidos, em duas vistas, a nossa leitura dos objetos bateu com a do jogo. Ela cobre 131 de 149 desenhos em uma vista e 229 de 268 na outra.' },
        { solved: true, title: 'Cada objeto custa dez vezes menos', text: '4,5 microssegundos do processador, contra 47 a 53 no caminho de hoje, em uma cena pesada. Medimos só na placa AMD.' },
        { solved: true, title: 'A nossa sombra entrou no lugar da do jogo', text: 'O jogo deixou de desenhar os objetos soltos mais simples nos quatro mapas de sombra do sol, e nós desenhamos no lugar dele. Na cena pesada, os quatro mapas saíram iguais. Comparando só os objetos, as 41 comparações das duas cenas bateram até o último dígito, e um erro posto de propósito foi acusado todas as vezes. Se o nosso desenho falha, o jogo volta a desenhar no mesmo quadro. Hoje as duas cenas saem iguais, em uma RX 9060 XT e em uma RTX 3060.' },
        { solved: false, title: 'O ganho ainda é pequeno', text: 'Com quase toda a sombra do sol desenhada por nós, em um PC com Ryzen 7 5700X e RX 9060 XT, as threads que a preparam foram de 23,9 para 14,5 ms por quadro, somando todas. O quadro ficou 0,4 ms mais curto em uma cena leve, de 18,2 ms, e 0,8 em uma pesada, de 22,1. Foi uma partida só, e falta repetir. No notebook com RTX 3060, as threads trabalharam 10,7 ms a menos, mas o quadro não mudou: a placa já era o limite. E a sombra tem um teto. Sem nenhuma sombra do sol, o quadro ficaria só 1,85 ms mais curto na cena pesada.' },
      ],
      steps: 'Os passos da fase 2',
      states: { done: 'feito', now: 'agora', next: 'depois' },
    },
    goal: {
      title: 'A meta, e quem ganha com ela',
      text: 'Nenhum desenho traduzido enquanto você joga, e cada textura e cada forma guardada uma vez só na memória.',
      who: [
        { title: 'Processador mais fraco', text: 'É quem mais deve ganhar, porque nele o preparo dos desenhos segura o quadro. Isso é conta nossa: ainda não medimos.' },
        { title: 'Placa já no limite', text: 'Quase nada muda no FPS, como no nosso notebook com RTX 3060.' },
        { title: 'Placa com pouca memória', text: 'O ganho vem mais tarde, quando chegarmos à memória. Hoje, parte dos dados existe duas vezes no PC.' },
      ],
      stays: { title: 'O que nunca some', text: 'O programa do jogo continua sendo o do console. Ele sempre vai chamar funções que o Windows não tem, e alguém precisa responder. Fica uma ponte fina, como em qualquer jogo levado do console para o PC.' },
      promise: 'Não prometemos data nem FPS. Cada parte só será ligada para quem joga depois de passar nos testes.',
    },
  },

  about: {
    title: 'Sobre o Porto',
    lead: 'O Porto roda no PC um jogo de mundo aberto feito para o Xbox Series. É um projeto da comunidade e é gratuito. A primeira parte desta página explica a ideia. A segunda abre o capô.',
    onPage: 'Nesta página',
    how: {
      title: 'Como o Porto funciona',
      steps: [
        { title: 'O launcher prepara o PC', text: 'Você aponta a pasta da sua cópia do jogo. Ele confere o driver, sugere os ajustes para o seu PC e prepara os shaders, os pequenos programas que a placa usa para desenhar.' },
        { title: 'O Porto responde no lugar do console', text: 'O jogo chama funções do sistema do console: arquivos, som, controle, vídeo. O Porto responde a elas usando o Windows.' },
        { title: 'A sua placa desenha', text: 'Os pedidos de imagem são traduzidos para DirectX 12. O ray tracing roda no hardware da placa.' },
      ],
    },
    want: {
      title: 'O que queremos entregar',
      intro: 'São metas. Algumas partes já estão no Porto de hoje, outras ainda não chegaram lá.',
      items: [
        { title: '30 FPS de verdade', text: 'O jogo foi feito para 30 quadros por segundo. Queremos 30 estáveis em todas as cenas, sem contar quadros gerados. Em PCs mais fortes, há cenas que já passam disso. Nas cenas pesadas e nas placas menores, ainda não.' },
        { title: 'AMD, NVIDIA e Intel', text: 'O que só existe em uma marca, como o DLSS, entra como opção.' },
        { title: 'Menos memória', text: 'Rodar bem com 16 GB de RAM e 6 GB na placa. Hoje roda, mas ainda aperta.' },
        { title: 'Processadores mais simples', text: 'Aliviar o processador é o motivo da renderização nativa.' },
        { title: 'Extras de PC', text: 'FSR, DLSS, XeSS, geração de quadros, ultrawide e um menu com tudo isso dentro do jogo. Já estão no Porto.' },
        { title: 'Gráficos melhores que os do console', text: 'Para quem tem placa sobrando, com opções que você liga se quiser.' },
      ],
    },
    isNot: {
      title: 'O que o Porto não faz',
      items: ['Não traz o jogo, nem nenhum arquivo dele.', 'Não conta quadro gerado como desempenho. A meta é de quadros de verdade.', 'Não está pronto. É uma versão beta, com defeitos conhecidos, e eles estão nas notas de cada versão.'],
    },
    credits: { title: 'Projetos abertos por trás do Porto', text: 'O Porto não nasceu do zero. Ele se apoia em projetos abertos feitos por outras pessoas, sob a licença GPL, e também é GPL-3.0. Os créditos e as licenças de tudo o que ele usa estão completos na pasta do launcher.' },
    technical: {
      title: 'Explicação técnica',
      intro: 'Entre o jogo e o seu PC existem cinco camadas. Cada uma faz um tipo de trabalho e está em um ponto diferente.',
      head: ['Camada', 'O que faz', 'Como está hoje'],
      layers: [
        ['Comandos', 'Cada desenho e cada cálculo que o jogo manda para a placa.', 'Traduzidos em todos os quadros. É o alvo da renderização nativa.'],
        ['Tabelas', 'As listas que dizem o que cada desenho usa: textura, forma, posição.', 'Convertidas em todos os quadros, no processador.'],
        ['Memória', 'No console, processador e placa dividem a mesma memória. No PC, cada um tem a sua.', 'O Porto copia os dados de um lado para o outro e vigia o que mudou. Parte deles existe duas vezes.'],
        ['Shaders', 'Os programas que a placa roda para cada material, luz e efeito.', 'Traduzidos uma vez, antes de jogar, e guardados no seu PC.'],
        ['Sistema', 'Arquivos, som, controle, saves e janela.', 'A maior parte já usa o Windows direto.'],
      ],
      points: [
        { title: 'Ray tracing no hardware da placa', text: 'O jogo pede os raios do jeito do console. O Porto monta as estruturas de novo para o DirectX 12, e quem calcula os raios é a parte da placa feita para isso. É por isso que a placa precisa ter ray tracing.' },
        { title: 'Upscaler e geração de quadros', text: 'FSR, DLSS e XeSS recebem uma imagem menor e a ampliam, o que alivia a placa. A geração de quadros cria imagens entre os quadros de verdade. O movimento fica mais fluido, mas o comando não responde mais rápido.' },
        { title: 'Memória da placa', text: 'Quando ela enche, o Windows manda parte para a RAM, e o jogo engasga. Por isso o F9 mostra o VRAM Swap: perto de 0 é o normal. Se subir e ficar alto, escolha um modo mais leve.' },
      ],
    },
    path: {
      title: 'Como uma mudança chega até você',
      intro: 'Tudo o que muda o jogo passa por este caminho.',
      steps: [
        { title: 'Nasce desligada', text: 'Toda novidade começa atrás de um interruptor. Se der errado, desliga.' },
        { title: 'É comparada', text: 'Ligada contra desligada, no mesmo lugar do jogo, olhando FPS, travadas e a imagem.' },
        { title: 'Roda em duas marcas', text: 'O motor roda em uma placa AMD e em uma NVIDIA. Se o pacote final só rodou em uma delas, as notas dizem.' },
        { title: 'Sai, ou volta', text: 'O que piora FPS ou estabilidade fica de fora. O que não deu para testar é dito nas notas.' },
      ],
      tasks: 'tarefas do projeto prontas, de um total de',
      tasksNote: 'O número conta tarefas, e elas têm tamanhos muito diferentes.',
    },
    faq: {
      title: 'Perguntas frequentes',
      items: [
        { q: 'Vai rodar na minha placa?', a: 'Ela precisa ter ray tracing e 6 GB ou mais: RTX 20 ou mais nova, RX 6000 ou mais nova. Os nossos testes são em uma RX 9060 XT e em uma RTX 3060 de notebook. Ainda não recomendamos Intel Arc: em uma B580, a imagem saiu quase toda branca e a placa caiu. Estamos procurando a causa com a ajuda de quem testou.' },
        { q: 'Por que a primeira abertura demora tanto?', a: 'O Porto está traduzindo os shaders do jogo para a sua placa. Isso é feito uma vez e fica guardado. Algumas versões novas pedem para refazer, e as notas avisam.' },
        { q: 'O jogo fechou sozinho. E agora?', a: 'Abra o launcher, vá em Configurações, aperte Salvar logs e mande o arquivo no Discord. Já corrigimos uma causa de queda em placas AMD, mas há outras: em algumas, a placa ainda pode cair, ao entrar no mundo ou jogando.' },
        { q: 'Posso usar geração de quadros para chegar a 30 FPS?', a: 'Pode, mas o resultado não é bom: a imagem fica mais fluida e o comando continua lento. Ela funciona melhor quando o jogo já passa de 30.' },
        { q: 'Por que DirectX 12, e não Vulkan?', a: 'O jogo de console já foi escrito para um parente do DirectX 12, então esse é o caminho mais curto. Vulkan pode ser avaliado depois.' },
        { q: 'Quando sai a próxima versão?', a: 'A ideia é uma a cada 3 ou 4 dias, mas sem data marcada: ela sai quando passar nos testes. O que está sendo feito aparece na página inicial.' },
      ],
    },
  },

  ranking: {
    title: 'Quem faz o Porto',
    lead: 'O Porto é feito por pessoas da comunidade, no tempo livre delas. Aqui está quem contribui, quanto cada um já fez e como você pode ajudar.',
    intro: 'Cada contribuição aceita (um PR) vale de **1 a 20 pontos**, pelo tamanho, pela dificuldade e pelas provas. Toque em uma pessoa para ver as notas dela.',
    list: 'Ranking de contribuidores',
    help: {
      title: 'Como ajudar o Porto',
      intro: 'Tem trabalho para quem programa e para quem não programa.',
      items: [
        { title: 'Testar', text: 'Jogue, compare e mande os logs. Quanto mais PCs diferentes, melhor. Placas Intel e processadores de seis núcleos fazem falta.' },
        { title: 'Investigar', text: 'Descobrir como uma parte do jogo funciona e escrever o que achou.' },
        { title: 'Programar', text: 'O motor é escrito em Rust. Cada tarefa tem um dono por vez.' },
        { title: 'Revisar', text: 'Ler o trabalho de outra pessoa, testar no seu PC e apontar o que está errado.' },
      ],
      cta: 'A porta de entrada é o Discord. O código fica em repositórios fechados, e o acesso é dado por lá.',
    },
    rules: 'Como os pontos são contados',
    rule: [
      '**Tamanho, de 0 a 6:** as linhas de código adicionadas, mais metade das linhas de documentação, divididas por 250. Arquivos gerados e de dados não contam.',
      '**Dificuldade, de 0 a 10:** de um erro de digitação até algo que ninguém tinha conseguido.',
      '**Papelada:** todos os PRs de dificuldade 0 ou 1 que uma pessoa mesclou na mesma semana valem **1 ponto no total** (de segunda a domingo, em UTC).',
      '**Testes e provas, de 0 a 4:** de nada que dê para conferir até várias rodadas no jogo, com os números publicados.',
      '**As mesmas rodadas no jogo contam uma vez só:** se o código e o registro vêm em PRs separados, os pontos das rodadas ficam no PR que publicou os números primeiro.',
      '**Revisar o PR de outra pessoa:** só conta revisão que ajuda. Aprovação, elogio ou resumo valem 0. Apontar algo a corrigir vale 1; um erro técnico real que foi corrigido vale 3. Testar o PR na sua máquina e postar a máquina, o que rodou e o resultado soma +2. Em PR de papelada (dificuldade 0 ou 1), só ganha ponto a revisão que achou um problema técnico real ou que testou na máquina **com evidência**; detalhe de texto, link ou metadado, ou teste sem evidência, vale 0.',
      '**Notas às cegas:** a dificuldade, as provas e as revisões são avaliadas pelo **Claude**, uma IA que não vê quem é o autor. O motivo de cada nota é privado, e quem pedir a própria nota recebe o motivo. Se alguém contestar uma nota, quem decide é o mantenedor.',
      '**Empate:** fica na frente quem teve um PR mesclado primeiro.',
      '**Fora da lista:** o mantenedor (os agentes também abrem PRs com a conta dele) e bots.',
    ],
    repos: { porto: 'porto', engine: 'motor', old: 'base antiga', study: 'estudos', site: 'site', docs: 'documentos', other: 'outro' },
    head: { points: 'pontos', pr: 'PR', prs: 'PRs', review: 'revisão', reviews: 'revisões' },
    detail: {
      size: 'Tamanho',
      difficulty: 'Dificuldade',
      evidence: 'Provas',
      total: 'Total',
      pending: 'avaliação pendente',
      reviewPoints: 'Pontos por revisões',
      profile: 'Perfil no GitHub',
      hint: 'ver as notas',
    },
    generated: 'Calculado em',
    empty: 'O ranking ainda não foi calculado. Ele aparece no próximo merge.',
    prizes: {
      title: 'Prêmios',
      intro: 'Os lugares vêm do ranking ponderado desta página, e os prêmios são pagos no fim do projeto.',
      places: [
        ['1º', 'R$ 500'],
        ['2º', 'R$ 400'],
        ['3º', 'R$ 300'],
        ['4º', 'R$ 250'],
        ['5º', 'R$ 150'],
        ['6º a 10º', 'Acesso gratuito ao curso "Método Mapa"'],
      ],
    },
    scale: {
      title: 'A escala das notas',
      intro: 'A mesma régua vale para todo mundo. Na dificuldade, uma nota entre dois níveis usa o número do meio.',
      groups: [
        {
          name: 'Dificuldade',
          levels: [
            ['0', 'Um erro de digitação, um link ou uma linha óbvia.'],
            ['2', 'Rotina: registrar um resultado, um ajuste pequeno, um documento curto.'],
            ['4', 'Trabalho comum, com caminho conhecido.'],
            ['6', 'Difícil: vários módulos, medições dentro do jogo ou um estudo com muitas fontes conferidas.'],
            ['8', 'Muito difícil: descobrir como uma parte do jogo funciona, ou um desenho que outras tarefas vão seguir.'],
            ['10', 'Destrava uma etapa do plano, ou resolve algo que ninguém tinha conseguido.'],
          ],
        },
        {
          name: 'Testes e provas',
          levels: [
            ['0', 'Nada que dê para conferir.'],
            ['1', 'Os testes do projeto passam, ou as fontes estão citadas.'],
            ['2', 'Um teste novo que falharia sem a mudança, ou a própria medida feita.'],
            ['3', 'Rodou no jogo, com a chave ligada e desligada.'],
            ['4', 'Várias rodadas, cenas ou máquinas, com os números publicados.'],
          ],
        },
        {
          name: 'Revisões de PRs de outra pessoa',
          levels: [
            ['0', 'Aprovação, elogio ou resumo.'],
            ['1', 'Um ponto a corrigir: um erro, um link quebrado, um texto.'],
            ['3', 'Achou um erro técnico real, e ele foi corrigido.'],
            ['+2', 'Testado na máquina de quem revisou, com a máquina, o que rodou e o resultado postados.'],
          ],
        },
      ],
    },
  },
}
