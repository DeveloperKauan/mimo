# Mimo · Plano de execução e unificação

**Revisão 2 · 12 de dezembro de 2026 · Prioridade para o iPhone 16e**

[Abrir a prévia privada](https://mimo-clube-estudos-ky.rayo-da-vila-5801.chatgpt.site) · [Testar o Pingo e ver a identidade](https://mimo-clube-estudos-ky.rayo-da-vila-5801.chatgpt.site/#marca) · [Repositório de destino](https://github.com/DeveloperKauan/mimo)

> **Promessa para quem estuda**  
> Abra o Mimo, comece pelo que importa e volte amanhã sabendo de onde continuar.

### O que colocar no ar primeiro

A primeira entrega em produção será um ciclo de dois dias. Hoje, uma pessoa abre o app, ajusta o tempo se quiser e começa um bloco. Ao parar, escolhe se acabou a tarefa ou quer retomá-la. Amanhã, encontra o ponto em que parou e recomeça com um toque. **O primeiro piloto termina quando esse retorno funciona no iPhone com dados reais e sem perda de tempo registrado.**

A prévia privada é a referência visual e de interação. O código de referência é a revisão `11ade4f` da prévia. Ela não substitui o repositório de produção. Use o plano para portar as telas aos dados reais por etapas e preservar as contas, o histórico e os itens já conquistados.

| Área | O que já se pode testar na prévia | Próxima entrega no Mimo principal |
|---|---|---|
| Hoje | Ajustar minutos, iniciar em um toque, pausar, recarregar, retomar, encerrar, concluir e reabrir tarefas | Unificar sessões e tarefas existentes, recuperar o próximo passo após a virada do dia e operar sem rede |
| Pingo e pet | Quatro poses do anfitrião, gato, coelho e capivara com três visuais por animal, seleção local | Vincular a escolha ao inventário real e respeitar itens antigos e compatibilidade de poses |
| Diário | Check-in rápido no aparelho, editável no mesmo dia | Guardar uma resposta por data e conectar sono, energia e revisão semanal com adesão opcional |
| Turma | Colegas fictícios identificados e total pessoal calculado pelo navegador | Convites, grupos privados, permissões, ranking por período e modos cooperativos |
| Evolução | Sete dias e sessões de hoje com dados locais | Histórico completo, entregas, retomada e exportação |
| Receita | Provador gratuito com nove combinações | Medir interesse em cosméticos e Plus. Cobrar apenas após validar entrega e restauração |

### Percurso de revisão em dois minutos

1. Em **Hoje**, toque no relógio. Digite 1 minuto e aplique. Toque em **Começar foco**. Veja o Pingo com o livro e o pet no lago.
2. Pause e retome. O botão continua no mesmo lugar. Abra **Turma** e depois **Evolução**. O tempo restante acompanha você.
3. Espere o bloco terminar. Confira a comemoração e o registro único em Evolução. Volte a Hoje, marque uma tarefa e observe a reação na própria linha.
4. Em **Meu pet**, troque o visual e confirme. Verifique a mesma escolha em Turma. Volte ao relógio e escolha 25 min.
5. Para comparar os quatro movimentos sem esperar outro bloco, abra o guia visual pelo logotipo e procure **Pingo em movimento**.

**Verificação desta revisão.** Em navegador com área de 390 × 844 px, o ajuste rápido de 15 min funcionou, o cronômetro pausado manteve 14:54 após recarregar e uma sessão personalizada de 1 min terminou em Evolução, com um registro. Pausar e Retomar coincidiram em posição e altura. O visual do pet e o check-in persistiram no recarregamento. A validação física no iPhone, VoiceOver, bloqueio de tela, atualização do app instalado e concorrência entre abas continuam pendentes. Os números de prazo, preço, desempenho e conversão são hipóteses ou metas.

**Como executar.** Produto e design usam as seções 1, 3, 4 e 5. Engenharia começa pela seção 2 e pelas tarefas da seção 11. As seções 6 a 8 delimitam a migração e os contratos de dados. As seções 9 e 10 definem os testes comerciais. As seções 12 e 13 orientam a liberação e a reversão.

## 1. A decisão de produto

O Mimo será a casa da rotina diária. O Preço do Não continua disponível com seus dados atuais, independente, para decisões financeiras e de carreira que envolvam dinheiro. A unificação traz para o Mimo intenção, evidência, continuidade, aprendizagem e acompanhamento da rotina. O usuário antigo escolhe o que importar. Ninguém precisa conhecer o segundo produto para usar o primeiro.

**Primeira entrega a colocar na mão de alguém** — abrir pelo celular, iniciar um foco sem cadastro, sair do navegador, voltar, receber a recompensa uma única vez, registrar o resultado e ver o próximo passo ao retornar. Esse percurso precisa funcionar antes de acrescentar outra tela de análise.

| Decisão | Compromisso verificável |
|---|---|
| Três destinos permanentes | Hoje, Turma e Evolução. Sem “Mais”, carrossel de guias ou segundo menu fixo. |
| Começar pelo uso | Da página pública ao timer rodando em até dois toques, sem preencher campos. Quem volta começa com um. |
| Pouca navegação, alta descoberta | Ações diárias à vista. Cada ferramenta tem nome e ponto de entrada visível na área em que faz sentido. Gestos são atalhos. |
| Um registro por ação | Planejar, estudar e finalizar alimentam o mesmo histórico. Sem recadastrar tarefas, minutos ou dias. |
| Diversão voluntária | Pet, mundos e roupas respondem ao que se fez. Descansar, faltar e recusar uma compra não geram punição. |
| Receita sustentável | O gratuito fecha o ciclo diário. Primeiro validar o valor do Plus, depois cobrar. |
| Privacidade por padrão | Diário e medidas ficam no aparelho. Participar de uma turma não publica o diário. |

O cronômetro fica em Hoje. O projeto e seus avanços ficam em Evolução, com a próxima ação em Hoje. Amigos e grupos vivem em Turma. O provador abre por **Meu pet** no cenário. Peças e preços ficam ao lado do animal em prova. A barra inferior conserva três destinos.

## 2. Base de implementação

O levantamento técnico do plano inicial examinou a branch padrão de [DeveloperKauan/mimo](https://github.com/DeveloperKauan/mimo) e O Preço do Não v6, revisão local `f0c615d`. As linhas abaixo registram o ponto de partida daquela análise. Antes da primeira alteração, confirmar a revisão publicada, o estado dos serviços, os caminhos e o que mudou no repositório.

| Ponto de partida | Ação de engenharia |
|---|---|
| [index.html](https://github.com/DeveloperKauan/mimo/blob/HEAD/index.html) e [manifesto](https://github.com/DeveloperKauan/mimo/blob/HEAD/manifest.webmanifest) | Manter uma entrada pública e a abertura direta do app instalado. Preservar convites, cartões, perfil, pet e Plus ao mudar a navegação. |
| [foco.html](https://github.com/DeveloperKauan/mimo/blob/HEAD/foco.html) | O timer, o histórico, as moedas e o XP já existem. Extrair a lógica em etapas. A função atual de conclusão gera o ID ao terminar. Criar o ID no início para reconciliar duas abas e retomadas. |
| [study.js](https://github.com/DeveloperKauan/mimo/blob/HEAD/study.js) | Reutilizar matérias, agenda, tarefas e estatísticas. Dar ID estável a cada tarefa. Ligar uma tarefa ao foco principal e admitir várias sessões por tarefa. |
| [atelier.js](https://github.com/DeveloperKauan/mimo/blob/HEAD/atelier.js) e [mimo-menus.js](https://github.com/DeveloperKauan/mimo/blob/HEAD/mimo-menus.js) | Preservar prova antes de gastar, toque e arraste. Testar combinação de roupas, pet e cenário. Evitar sobrepor outra implementação de gesto. |
| [club.js](https://github.com/DeveloperKauan/mimo/blob/HEAD/club.js) e [studio.js](https://github.com/DeveloperKauan/mimo/blob/HEAD/studio.js) | Separar a renderização da turma das estatísticas pessoais. Substituir as sucessivas redefinições de funções de navegação por um controlador único. |
| [Serviço web](https://github.com/DeveloperKauan/mimo/blob/HEAD/service/README.md) e [servidor](https://github.com/DeveloperKauan/mimo/blob/HEAD/service/server.mjs) | Há código para salas, conta, relatório e cobrança. Na leitura, `api` está vazia em `studio.js`. Tratar a versão pública como prévia local até comprovar o serviço em produção. |
| [sw.js](https://github.com/DeveloperKauan/mimo/blob/HEAD/sw.js) | Rever atualização e cache por versão. Uma falha ao baixar uma roupa não pode impedir a abertura do timer. |
| O Preço do Não | Portar regras de `daily.js`, `quality.js`, `methods.js` e partes de `strategy.js` com testes. Descartar a interface antiga, o segundo timer e os formulários financeiros na integração. |

A implementação-alvo é o site instalável. Preservar os contratos da ponte nativa e testar a versão Xcode separadamente. Bloqueio pelo Tempo de Uso só aparece como ativo quando confirmado pelo aplicativo nativo. A web oferece os recursos que consegue executar e explica qualquer limitação antes da ação.

## 3. Arquitetura da experiência

### 3.1 A tela Hoje no iPhone

Composição de referência em 390 × 844 pontos CSS. Usar a altura dinâmica disponível, respeitando recortes, teclado, barras do Safari e indicador inferior. Alturas abaixo são orçamentos de protótipo. Em texto ampliado, permitir rolagem e preservar conteúdo.

| Ordem | Componente | Conteúdo e interação |
|---|---|---|
| 1 | Cabeçalho | Marca e data. Na versão integrada, a data abre a Agenda com rótulo. Durante um bloco, o tempo restante ocupa esse espaço nas outras telas. |
| 2 | Paisagem, cerca de 160 px em repouso | Pet à esquerda sobre a margem do lago. “Meu pet” à direita abre o provador. Durante a sessão o cenário cresce e mantém o mesmo tamanho na pausa. |
| 3 | Foco | Matéria ou “Foco livre”, relógio com lápis e “Editar”, tarefa atual e uma única ação azul de largura total, “Começar foco”. O relógio inteiro responde ao toque. A duração já está nos dígitos. |
| 4 | Pra hoje | “Adicionar”, tarefas com conclusão à esquerda e início direto à direita. Tocar no título abre a edição. O Pingo acompanha “Como você está hoje?”. Em telas curtas, a lista continua na rolagem. |
| 5 | Navegação, 60–72 px mais área segura | Hoje, Turma e Evolução com texto e ícone. Durante uma sessão, o tempo restante acompanha as demais áreas e volta ao foco com um toque. |

Se a altura diminuir, reduzir primeiro o cenário e o espaço decorativo. Depois deslocar tarefas secundárias para a continuação vertical. Não encolher o botão principal para caber na tela. Exigir que pet, foco e início estejam visíveis sem rolagem em 390 × 844 com tamanho de texto padrão.

### 3.2 Onde encontrar cada recurso

Contar toques a partir da área indicada até abrir o recurso, excluindo digitação e confirmações necessárias. O mapa a seguir descreve a versão integrada. A tabela inicial separa os recursos presentes na prévia. Na versão de produção, incluir um acesso “Perfil” com nome no fim de Hoje e um acesso equivalente em Evolução.

| Quero… | Entrada visível | Toques |
|---|---|---:|
| Estudar agora | Hoje → Começar foco | 1 |
| Retomar o que deixei | Hoje → Retomar, se pausado, ou Começar foco com a sugestão já preenchida | 1 |
| Alterar duração ou matéria | Hoje → Relógio com “Editar” ou nome da matéria → opção | 2 |
| Planejar outro dia | Hoje → Agenda → data | 2 |
| Registrar sono, energia ou humor | Hoje → Como você está? | 1 |
| Treinar cálculo, xadrez, digitação ou flashcards | Hoje → Desafios → modalidade | 2 |
| Usar atalhos de sites e proteção | Hoje → Proteção | 1 |
| Ver roupas ou trocar de pet | Hoje → Meu pet | 1 |
| Explorar cosméticos ou mundos | Hoje → Meu pet → Coleções ou Cenários | 2 |
| Entrar em grupo ou chamar alguém | Turma → Entrar com convite ou Convidar | 1 |
| Conferir ranking | Turma → grupo ou Amigos | 1 |
| Criar projeto ou hábito | Evolução → Novo projeto ou Novo hábito | 1 |
| Revisar a semana ou exportar | Evolução → Revisão semanal → Exportar | 1–2 |
| Ver gráfico de rotina ou testar mudança | Evolução → Indicador → Detalhes ou Experimento | 2 |
| Guardar ideia ou oportunidade | Hoje → Adicionar → Ideia ou Oportunidade | 2 |
| Recuperar notas, treinos e projetos | Evolução → Biblioteca ou Projetos | 1 |
| Configurar, fazer backup ou importar | Hoje → Perfil → Dados e backup | 2 |
| Conhecer ou cancelar o Plus | Perfil → Mimo Plus → Gerenciar | 1–2 |

**Tratamento da continuação da página** — Desafios, Proteção e Adicionar ficam em uma faixa de ações com texto logo após a rotina. Em Evolução, mostrar uma síntese por seção e uma ação explícita. Em Turma, mostrar o grupo recente aberto e os demais por nome. Evitar abas internas. Filtros de período e ordenação mudam a lista no lugar.

### 3.3 Interação, estados e retorno

- Uma superfície por vez. Seletores pequenos abrem uma folha inferior. Agenda e relatórios longos usam tela inteira. Nunca empilhar duas folhas. Voltar restaura posição, filtros, foco do teclado e rascunho.
- Dar foco ao campo apenas após toque explícito. Com teclado aberto, manter “Salvar” acima dele, permitir concluir pelo teclado e evitar que a barra inferior cubra campos.
- Salvar mudanças simples imediatamente com “Desfazer”. Usar confirmação para gastar, substituir dados, apagar registros ou publicar informações. Identificar “Salvo neste aparelho”, “Sem conexão” e “Não foi possível salvar” conforme o resultado real.
- Permitir remover uma sugestão sem apagar a tarefa. Mostrar uma sugestão por vez. Prioridade para sessão em curso, próximo passo escolhido, tarefa agendada e, por fim, foco livre.
- Toda ação contextual continua acessível por um caminho fixo. Ao concluir a revisão, a sugestão desaparece e o treino continua na Biblioteca.

## 4. Jornadas a implementar como testes de aceitação

### A. Primeira visita

1. A página pública mostra um pet utilizável, uma frase como **“Um pouco de foco, na companhia do seu Mimo.”** e “Experimentar agora”.
2. O toque leva direto a Hoje com pet padrão, 25 min e “Começar foco”. Quem quiser escolher o pet pode fazê-lo no próprio cenário. Sem tour obrigatório, e-mail, notificações ou checkout. Na conta nova, começar com foco livre. Tarefas de demonstração ficam exclusivas da prévia.
3. Após a primeira sessão, mostrar resultado e uma ação opcional de personalização. Após uma segunda visita útil, oferecer instalação com instruções específicas do dispositivo e “Agora não”.
4. Quem volta pelo mesmo navegador abre Hoje. Um convite válido abre o contexto do grupo com prévia e consentimento. Preservar a volta ao timer. Quem chega por um link de campanha mantém a ação pretendida.
5. Abaixo da primeira dobra pública, demonstrar o ciclo, um ranking marcado como exemplo, privacidade e diferenças entre gratuito e Plus. Sem contadores fabricados ou depoimentos fictícios.

**Aceite** — uma pessoa sem conta inicia o primeiro bloco em até 20 segundos. A segunda visita dispensa a página pública. Uma tentativa de cadastro abandonada mantém todo o progresso local.

### B. Sessão real com interrupção

Uma estudante escolhe “Probabilidade”, escreve “Resolver a lista 6” e toca em “Começar foco”. O Pingo abre o livro, o pet fica no cenário e a interface destaca o tempo e a tarefa. Pausar e Retomar mantêm a posição. “Encerrar bloco” vem abaixo. Ao navegar para Turma, o relógio no cabeçalho leva de volta à sessão.

- Gravar o início antes da animação. Reconstruir o tempo com datas e intervalos de pausa, inclusive após bloquear a tela, recarregar, ficar sem rede ou abrir duas abas.
- Oferecer duração predefinida, personalizada e contagem crescente. Se trocar o modo durante a sessão, preservar o bloco até confirmação. Não anunciar alarmes em segundo plano sem suporte confirmado.
- Ao encerrar cedo, mostrar o tempo contado e oferecer “Salvar minutos”, “Continuar” ou “Descartar”. Pausas e desafios ficam fora do ranking de estudo. Exibir a regra de recompensa antes de descartar.
- Uma sessão concluída registra minutos, XP e moedas uma vez. A tarefa pode continuar aberta. Uma pausa recomendada pode ser pulada. Não iniciar outro bloco sem intenção do usuário.

**Aceite** — dois blocos de 25 minutos para a mesma tarefa produzem 50 minutos, duas sessões e no máximo uma conclusão daquela tarefa. Dez minutos de pausa não entram no total.

### C. Resultado e dia seguinte

Ao terminar, o Pingo comemora. O painel exibe “Tempo salvo em Probabilidade · 25 min”. A pessoa pode tocar em “Concluir tarefa”, “Continuar depois” ou fechar. Vincular o tempo antes de exibir a resposta. Uma tarefa concluída pode virar entrega após confirmação. Tempo sozinho não conta como entrega.

Em “Continuar depois”, oferecer um campo opcional com a pergunta **“De onde quer continuar amanhã?”**. Uma resposta possível seria “Refazer a questão 3”. Aceitar, editar ou pular. Na primeira abertura do próximo dia, mostrar o texto no lugar da tarefa atual, manter “Começar foco” e oferecer “Trocar”. Após uma ausência longa, oferecer retomar ou arquivar. Nunca empilhar pendências automaticamente.

**Aceite** — a pessoa consegue fechar o navegador logo após o timer e registrar o resultado depois. Uma sugestão concluída, recusada ou arquivada não reaparece no dia seguinte.

### D. Check-in de dez segundos

Mostrar cinco expressões com rótulos de humor, energia em três níveis e horas de sono opcionais. Um toque registra a resposta com opção de desfazer. Os demais campos continuam opcionais. Após o primeiro uso, priorizar indicadores escolhidos pela pessoa. O pet pode reagir com delicadeza, sem tristeza punitiva e sem recompensar respostas positivas.

Separar minutos cronometrados de minutos de foco percebido. Quando houver tempo medido, oferecê-lo como sugestão para confirmação. Nunca somar os dois automaticamente. Dados ausentes ficam vazios. Zero é uma resposta válida quando faz sentido.

### E. Turma, identidade e retorno social

- O primeiro acesso vazio já oferece “Criar grupo”, “Entrar com convite” e “Adicionar amigo”. Sem ranking global obrigatório ou pessoas fictícias na conta real.
- Mostrar por padrão o período semanal, o próprio lugar, os colegas próximos e o total coletivo. Hoje, semana e mês mudam no mesmo controle. Separar amigos de cada grupo. Definir fuso do grupo, início da semana, empates e atualização.
- Oferecer estudo individual, meta cooperativa e competição opcional. Cinco amigos podem, por exemplo, acumular 10 horas na semana e desbloquear uma decoração coletiva sem valor monetário.
- Cartão compartilhável com prévia dos campos. Convites permitem recusar, sair, bloquear, denunciar e revogar. Ocultar histórico anterior à entrada por padrão. Até implementar essa regra no serviço, informar o alcance real e manter a adesão limitada.
- Interações iniciais por reações predefinidas e presença opcional. Sem mensagens abertas ou busca pública de estudantes no piloto. Nunca enviar títulos de tarefas, humor, sono, notas, conteúdo de diário ou dados de cobrança ao ranking.

### F. Semana e evolução

A primeira tela de Evolução mostra quanto estudei, o que avancei e o que quero repetir. Exibir minutos e sessões por matéria, entregas distintas, mapa de 28 dias e um próximo passo. Tocar em uma data abre o registro daquele dia. Um único controle de período vale para o resumo e os gráficos compatíveis.

Sem dados suficientes, mostrar o que já existe e qual registro falta. Após sete dias, oferecer uma revisão curta com uma conquista, uma dificuldade e uma decisão. Gerar a próxima ação em Hoje somente após confirmação. Não pedir a mesma informação pela segunda vez.

### G. Projeto, hábito e aprendizagem na mesma rotina

Um estudante cria o projeto “Passar em Probabilidade I” e escolhe “Resolver duas questões sem consulta” para segunda, quarta e sexta. A ocorrência aparece nas tarefas de Hoje. Ao iniciar, o Mimo vincula a matéria e o projeto. Ao concluir, oferece “Rever em 3 dias”. A revisão entra na Agenda sem criar uma segunda cópia do hábito.

- Projeto começa apenas com nome e próxima ação. Prazo, critério de sucesso, fontes e evidências são opcionais. O projeto agrega sessões pelo ID da tarefa. Encerrar o projeto oferece suspender as recorrências associadas.
- Hábito começa com ação e dias da semana. Permitir marcar sem timer, pular, pausar por intervalo e editar só esta ocorrência ou as futuras. Não converter um hábito marcado manualmente em minutos ou XP de foco.
- Cada ocorrência tem identidade única por hábito e data. Acompanhar realizações sobre dias previstos, excluir períodos suspensos e mostrar faltas sem punição. Não levar tarefas que venceram durante uma pausa para o primeiro dia de volta.
- Uma leitura vira nota com aplicação prática. Um treino registra tentativa, feedback e reteste. Uma oportunidade exige somente título e aceita uma data de retorno. Todos usam a mesma ação “Levar para Hoje”. Se já houver prioridade, oferecer manter ambas na agenda ou trocar o destaque.

**Aceite** — uma tarefa pode contar como avanço de projeto, ocorrência de hábito e estudo de uma matéria. Continua sendo uma única tarefa com uma sessão. A pessoa consegue arquivar o projeto sem perder o histórico.

## 5. Direção de arte, movimento e acessibilidade

O Mimo atende primeiro a vestibulandos e universitários que estudam pelo celular em intervalos curtos ou em blocos combinados com amigos. O desenho precisa funcionar com uma mão, em poucos segundos e mesmo quando a pessoa está cansada. **O Pingo representa a plataforma. O pet representa o estudante.** O primeiro explica mudanças de estado. O segundo acompanha a pessoa, veste os itens e ocupa o lugar dela na turma.

### Referência para implementação

| Arquivo da prévia | O que portar |
|---|---|
| `dist/index.html` e `dist/marca.svg` | Assinatura com a estrela no ponto do i, hierarquia de Hoje e guia acessível em `#marca` |
| `dist/style.css` | Cores, regras responsivas, formas dos botões, movimento, tipografia e redução de movimento |
| `dist/grafismos.js` | Sol, balões, bandeira, pássaros, margem, brilhos e horizonte da semana |
| `dist/app.js` | Comportamento das ações e estados de referência. Adaptar as funções ao controlador do produto principal |
| `mimo.webp`, `pets.webp` e `horizonte.webp` | Quatro poses, nove visuais e cenário com o tratamento de cor definido no HTML. Preservar a cor original dos personagens ao mudar o fundo |

Para reproduzir a paisagem azul, levar também o filtro SVG `azul-mimo` de `index.html`. O arquivo do lago isolado tem outras cores. Manter as fontes locais com as respectivas licenças. A prévia contém dados de demonstração e armazenamento próprio. Integrar a interface por componentes e conservar os dados do Mimo em produção.

| Elemento | Especificação de partida |
|---|---|
| Superfícies | Azul Mimo `#403BFA` para ações e seleção, amarelo `#FFEC45` para luz e detalhes, tinta `#101126` para leitura, fundo `#FAFAF7` e apoio `#EDEDFF`. Usar branco sobre azul. Manter a paleta fixa em todo cenário. |
| Tipografia | Space Grotesk Bold no relógio com números tabulares. Fraunces Bold Italic em títulos curtos. DM Sans regular e negrito no restante. Corpo e campos a partir de 16 px, títulos de 27 a 34 px, relógio de cerca de 86 px no 16e. Alvos de toque de pelo menos 44 × 44 px. |
| Navegação | Fundo claro sólido, rótulos permanentes, seleção azul e detalhe amarelo. O sol nasce em Hoje, os dois balões se encontram em Turma e a bandeira sobe em Evolução. Sem sublinhado repetido. |
| Botões | Ação principal azul com dois cantos mais abertos, contorno de tinta, base curta e ícone amarelo. O botão desce ao pressionar. Ações secundárias têm texto ou símbolo contextual. Não recolocar um relógio dentro de uma estrela ao lado do botão de início. |
| Duração | Um toque nos dígitos abre 5, 15, 25, 45 e 60 min. Um toque no tempo pronto aplica e fecha. Digitar ou arrastar de 1 a 99 min só muda o bloco ao tocar em Aplicar. Fechar conserva a escolha anterior. |
| Personalidade | Preservar o lago, as montanhas, os pássaros e os brilhos. Repetir o horizonte no resumo semanal e os brilhos na celebração. Cada novo grafismo precisa ajudar a entender um estado ou ligar a ação ao cenário. |
| Feedback forte | Reservar pulso visual ou háptico compatível para conclusão e compra confirmada. Sem tremer a interface em cada toque. Sons opcionais. Redução de movimento troca deslocamento por mudança simples de estado. |
| Acessibilidade | Contraste mínimo proposto 4,5:1 no texto comum e 3:1 em componentes. VoiceOver, navegação por teclado, texto ampliado a 200%, alto contraste e sequência de foco coerente. Ler o timer sob demanda e anunciar transições, nunca cada segundo. |

### Roteiro de movimento do Pingo

| Momento | Gesto e duração de referência | Quando parar |
|---|---|---|
| Abertura | O pet pousa no lago em 740 ms. O Pingo chega correndo no check-in em 880 ms | Uma vez na abertura. Preservar o toque desde o primeiro quadro |
| Escolha de tempo | O relógio se acomoda em 380 ms. Os pequenos raios acompanham por 660 ms | Não repetir a cada segundo |
| Começo e retorno | O Pingo entra com o livro ao lado da tarefa em 880 ms | Ao se acomodar, manter a pose. Parar o movimento do pet, pássaros e brilhos no foco |
| Pausa | O Pingo coloca os fones em 750 ms | O botão continua na mesma coordenada. A legenda informa o estado |
| Tarefa concluída | O Pingo salta no espaço livre à direita por 1,5 s. Brilhos saem da marca de conclusão | Não cobrir título, próxima tarefa ou toque de reabrir |
| Bloco salvo | O Pingo comemora em 890 ms. Mostrar o tempo e as ações imediatamente | Uma celebração por conclusão. Não disparar ao descartar |
| Troca de destino | Conteúdo se desloca por 315 ms. O ícone ativo ganha gesto de 620 a 650 ms | O restante da barra fica parado. Tocar de novo no mesmo destino volta ao topo |
| Evolução | As barras crescem por 620 ms a partir da linha de base | Valores legíveis desde a entrada |

Com redução de movimento, conservar a pose, o rótulo e o estado do controle. Nenhum efeito interfere na contagem, bloqueia a interface ou exige que o estudante espere. Validar em conjunto o toque rápido, a redução de movimento e a volta de uma aba em segundo plano.

### Provador e diversidade visual

1. Inventariar os pets de perfil e os equipáveis. Mapear IDs estáveis, âncoras, camadas, recortes, poses e áreas de toque. Unificar a identidade do pet entre Hoje, provador, cartão e ranking.
2. Corrigir primeiro acessórios flutuando, roupa cortada, item invisível e incompatibilidades de pose. Validar por matriz pet × peça × pose com capturas automatizadas e revisão artística das combinações críticas.
3. Dar a cada pet silhueta, movimento e reação próprios. Explorar temas de biblioteca, dia de chuva e fim de semestre na primeira coleção. Cada conjunto tem opção gratuita e combinação completa visível antes de comprar.
4. No provador, deixar o pet fixo e os itens rolarem. Exibir “Meu”, “Experimentar”, “Equipar” ou preço. Conservar o rascunho ao trocar de categoria. Mostrar total, saldo final e confirmação explícita. Cancelar restaura o visual anterior.
5. Para aparelhos com pouca memória, iniciar com imagem leve na pose correta e carregar só o mundo atual. Carregar 3D sob demanda. Se o renderizador falhar, usar a versão estática equivalente. Nunca bloquear o timer pelo download de um modelo.

### Orçamento de fluidez para aprovação

- No aparelho de referência, buscar 60 fps na interação principal, com pelo menos 95% dos quadros abaixo de 20 ms em uma sequência de 30 segundos de arraste, troca de cenário e abertura de folha. Medir com e sem efeitos. Quedas repetidas exigem reduzir partículas, resolução e camadas.
- Quando houver volume suficiente, medir no percentil 75 as metas de LCP até 2,5 s, INP até 200 ms e CLS até 0,1. Em laboratório, registrar separadamente abertura fria em 4G limitado e retorno com cache. Meta de retorno até ação utilizável em 1 s com cache no 16e.
- Renderizar só a cena ativa. Suspender animações em aba oculta. Atualizar dígitos apenas quando mudarem. Evitar remontar o cenário, o teclado ou o formulário inteiro durante o timer.
- Após 20 alternâncias de mundo, conferir memória, listeners, texturas e áudio. Um único cronômetro e uma única animação ativa. Fazer uma sessão real de 25 minutos para observar aquecimento e consumo comparados à versão de referência.

## 6. O que unificar e o que separar

| Origem | Destino no Mimo | Regra |
|---|---|---|
| Intenção, área e minutos planejados | Tarefa em destaque de Hoje | Uma prioridade por data, outras tarefas na Agenda. Minutos planejados não viram minutos estudados. |
| Evidência, aprendizado e próximo passo | Resultado privado e revisão | Preservar o texto completo. Links nunca aparecem em cartões de turma. |
| Leituras e revisão | Biblioteca em Evolução | Guardar ideia, fonte, aplicação e data. “Usar hoje” oferece criar ou vincular tarefa. |
| Bússola, treino e narrativa | Projetos e Biblioteca | Direção curta, prática, feedback, reteste e história do projeto. Abrir campos avançados só ao editar. |
| Apostas e oportunidades | Projetos opcionais | Traduzir “aposta” para “projeto” ou “teste”. Uma hipótese, um critério, um prazo e uma ação. Manter referências de origem. |
| Indicadores, linhas de base, experimentos | Evolução → Rotina | Preservar definições e unidades. Validar compatibilidade antes de unir séries. |
| Revisões e exportações | Revisão semanal | Markdown e JSON selecionáveis com prévia. Ações para IA são opcionais, nunca automáticas. |
| Timer duplicado, painel antigo e exemplos | Descartar na integração | Usar o timer Mimo. Não converter demonstrações em progresso ou XP. |
| Dados patrimoniais, orçamento, metas monetárias, propostas e cenários | Somente O Preço do Não | Sem campos, atalhos comerciais, consultas cruzadas, sincronização ou importação desses módulos. |

### Fronteira financeira e migração

**Separação de produtos** — o simulador, Monte Carlo, horizonte de demissão, patrimônio, salários, propostas, fluxo de caixa, despesas, versões e relatórios financeiros permanecem no produto original. O Mimo pode cobrar pelo próprio serviço e administrar moedas virtuais. A cobrança não consulta finanças pessoais. Não compartilhar banco, cookies de sessão, backup integral ou identidade entre os dois produtos.

**Caminho preferido** — adicionar ao O Preço do Não uma exportação dedicada “Levar minha rotina ao Mimo”. Executar ali a seleção e a filtragem, antes de gerar o arquivo. O Mimo aceita apenas o pacote de rotina versionado. Se o usuário escolher o backup integral antigo, explicar onde gerar o pacote correto. Não fazer upload do backup antigo para conversão.

1. Na origem, partir de uma lista permitida de campos. Excluir `cfg`, `lifeText`, `goals`, `offer`, `offers`, `actuals`, `scenarios`, `decisions` e `experiments` financeiros. Os experimentos de rotina ficam em `quality` e têm schema próprio. Nunca copiar objetos inteiros por conveniência.
2. Excluir por padrão itens da área financeira, remuneração em oportunidades, métricas monetárias e documentos de revisão. Notas livres, URLs, nomes de projetos, comentários e indicadores personalizados exigem prévia e escolha explícita. Texto livre pode conter valores pessoais mesmo após a filtragem.
3. No destino, validar versão, tipo, tamanho, data, limites, enumerações, URLs e referências. Tratar texto como texto. Mostrar contagem por categoria, ignorados e conflitos. Oferecer manter o atual, usar o importado ou guardar como nota privada. Preservar vínculos por mapa de IDs.
4. Salvar uma cópia local do Mimo antes da operação. Importar em transação com chave estável por origem, tipo e ID. Repetir o arquivo não duplica eventos. Reverter em caso de falha. Se houve edição posterior, oferecer reversão seletiva com prévia.
5. Nunca conceder moedas, sequência, posição social ou tempo de estudo por importação. Não apagar a origem. Permitir usar o Mimo sem migrar. Testar com dados sintéticos e marcadores financeiros exclusivos, verificando ausência no pacote, destino, logs, rede e exportações.

**Usuários do Mimo atual** — manter leitura compatível com `mimo-focus-native-v1`, `mimo.club.1`, agenda, inventário, saldo, apelidos, preferências, desafios e histórico. Se mudar do GitHub Pages para domínio próprio, disponibilizar exportação no endereço antigo e importação no novo antes de redirecionar. Nunca prometer que a troca de domínio transfere armazenamento automaticamente. Preservar um caminho para recuperar dados na origem.

## 7. Inteligência pessoal que ajuda a decidir

### Camada gratuita

- Resumo diário e semanal com minutos, tarefas, resultados e cobertura dos registros. Exibir histórico próprio e permitir exportação mesmo após cancelamento.
- Apresentar uma única observação útil por vez. Uma sugestão possível é “Você concluiu duas tarefas de manhã e deixou três abertas à noite. Quer testar a próxima pela manhã?”. Mostrar os dias usados e permitir dispensar.
- A partir de dados de projeto, propor um reteste ou um passo pendente. Jamais inferir que muitas horas significam domínio ou que um dia sem registro foi ruim.

### Camada avançada

- Comparar períodos equivalentes e explicitar contagem de dias observados, mediana, variação e definições. Para humor ordinal, priorizar distribuição por categoria. Para sono e minutos, informar unidade e dispersão.
- Para explorar relações, começar com pelo menos 14 dias pareados e cinco por grupo comparado. Mostrar dados faltantes e separar dia útil de fim de semana quando possível. Suprimir percentuais com denominador zero ou muito pequeno. Esses limites são filtros de produto, não garantias de evidência.
- Preservar a carta I–MR avançada com linha de base fixada manualmente em 20 dias consecutivos elegíveis. Exigir série quantitativa comparável, sinalizar lacunas e variação nula. Não interpretar limites como metas nem aplicar automaticamente a humor ordinal. Mostrar o gráfico técnico em “Ver cálculo”.
- Experimentos pessoais com uma mudança escolhida, duração, indicador e critério escritos antes de começar. Comparar janelas iguais e informar cobertura. Um primeiro teste pode deixar o celular fora da mesa por 14 dias. Outro pode deslocar a revisão de flashcards para a manhã. Mostrar alternativas explicativas, sem diagnóstico ou promessa causal.
- Primeira versão baseada em regras locais. Adicionar IA somente se a revisão estruturada já gerar ações úteis. Antes de enviar, mostrar campos, destino, custo e consentimento. O relatório continua disponível sem IA.

## 8. Arquitetura para uma rotina confiável

### Contratos propostos

| Entidade | Obrigatório | Invariante |
|---|---|---|
| Tarefa | ID, data local, título, estado, área, projeto opcional | Mudar de data preserva o ID. Destaque é uma referência. |
| Sessão | ID, modo, início, fim, pausas, duração ativa, matéria, tarefa opcional, fuso | Uma conclusão por ID. Guardar segundos e arredondar só para exibição. |
| Dia | Data, foco principal, resultado, evidência, próximo passo, revisão | Edição posterior não altera o tempo já registrado. |
| Medida | ID do indicador, data, valor, unidade, fonte e versão | Separar medição automática de autorrelato. Não converter ausência em zero. |
| Movimento de recompensa | ID de evento, origem, quantidade, motivo | Repetir a mesma operação não altera o saldo duas vezes. |
| Inventário | Item, variante, origem, estado e slot | Provar não compra. Compra real depende de confirmação do servidor. |
| Participação social | ID público, grupo, ingresso, privacidade, totais autorizados | O resumo público é construído do zero com campos permitidos. |
| Assinatura | Identificador de conta, produto, validade e situação confirmada | Permissões pagas são decididas no servidor. |

### Sequência técnica

1. Criar testes de caracterização antes de alterar `foco.html`. Extrair estado, relógio, recompensas, agenda, navegação e persistência em módulos independentes, mantendo a experiência atual operante sob uma opção de versão.
2. Centralizar comandos de iniciar, pausar, retomar, encerrar e registrar resultado. O timer pode estar pronto, rodando, pausado ou encerrado. Estado do resultado separado. Processar sessão, recompensa e histórico na mesma transação local. Bloquear gravação duplicada entre abas.
3. Usar IndexedDB para histórico estruturado, rascunhos e operações pendentes. Manter preferências pequenas separadas. Migrar por versão com leitura de verificação antes da troca. Se o aparelho negar gravação, exibir aviso e oferecer exportação imediata.
4. Guardar instante e fuso. Dividir o tempo ativo atravessando meia-noite pelos dias locais, descontando pausas. Uma recompensa por sessão. Manter dados legados sem intervalos como totais antigos, sem inventar horários. Testar troca de fuso, relógio alterado e dia sem internet.
5. Separar sincronização, envio social e relatório Plus. Fila de envio com ID estável, confirmação e novas tentativas limitadas. Operação local não espera a rede. Parar envios sociais ao revogar consentimento. Mostrar “Atualizado há…” em vez de presença simulada.
6. Preservar os links `#app`, `#turma`, `#perfil`, `#pet=`, `#card=`, `#plus` e `#unlock`. Mapear o antigo destino de progresso conforme a ação. Tratar link inválido com retorno a Hoje. Testar Voltar, recarregar e abrir por atalho.
7. Pré-armazenar o mínimo para abrir, estudar, pausar, finalizar e exportar. Versionar JS, estilos e ativos em conjunto. Oferecer atualização ao finalizar a sessão. Não cachear respostas de conta, cobrança ou mensagens de grupo.

### Backend e limites da oferta atual

O serviço existente usa Node e SQLite e tem rotas para autenticação, conta, relatório, sala e cobrança. Reutilizar os contratos após revisão. Antes de ativar a API, preparar origem isolada, HTTPS, segredos apenas no servidor, volume persistente, recuperação de backup, limitação de requisições e testes de permissão entre contas. Não publicar contas em uma origem compartilhada com projetos independentes.

O relatório atual considera o **maior total enviado por dia**. Se o celular informar 25 minutos e o computador 40, esse modelo pode mostrar 40. Para prometer 65 é preciso transmitir eventos identificáveis sem duplicação, tratar sobreposições e garantir que os dois totais correspondam a sessões diferentes. Até essa entrega, usar “Relatório de totais enviados”. Não vender backup completo ou sincronização integral.

Antes de abrir o social a estudantes, revisar privacidade, retenção, segurança, moderação, faixa etária e consentimento com responsáveis pelo produto. Incluir exclusão de perfil, saída de grupo, revogação de convite, denúncia, bloqueio e distinção entre apagar dados e cancelar assinatura. Testar acesso negado entre grupos. Não ativar rankings públicos ou prêmios de valor com tempo autodeclarado.

## 9. Monetização sem atrapalhar o foco

**O que testar primeiro.** Depois de observar a primeira semana de retorno, abrir em Meu pet uma coleção pequena de três peças com uma alternativa gratuita. A pessoa deve poder provar, trocar de animal e sair sem custo. Uma opção “Quero essa coleção” mede intenção, com aviso explícito de que ainda não há venda. Medir pessoas que provaram, que salvaram um visual, que demonstraram interesse e que voltaram ao foco. Separar curiosidade, intenção e pagamento real.

Testar o Plus em uma segunda rodada, após a revisão semanal provar utilidade. Escolher qual oferta implementar primeiro com base no uso repetido e no custo de entrega. O Pingo, os três animais básicos, o registro de tempo e as reações essenciais permanecem gratuitos. Não vender vantagem no ranking. A cobrança por itens do Mimo fica isolada da gestão financeira pessoal do outro produto.

| Gratuito permanente | Plus a validar | Cosméticos opcionais |
|---|---|---|
| Foco ilimitado, tarefas, check-in, três pets de base e mundo inicial, inventário atual, amigos, grupos privados e rankings básicos | Comparação orientada de quatro semanas, experimentos avançados, revisões personalizadas e mundos extras | Conjuntos completos, roupas, cenários e animações com prévia no pet |
| Histórico local, mapa de 28 dias, revisão básica, exportação e recuperação | Relatório entre aparelhos com escopo declarado e, futuramente, sincronização por sessão | Parte do catálogo conquistável com foco e moedas virtuais |
| Acessibilidade, privacidade, segurança e controles de conta | Apenas benefícios que a conta já consegue usar | Sem vantagem em ranking, multiplicador de estudo ou sorteio pago |

### Caminho de conversão

1. A primeira sessão termina com recompensa gratuita e convite para vestir o pet. A primeira revisão mostra o valor do histórico sem tela de cobrança.
2. Disponibilizar “Conhecer o Plus” no perfil desde o início. Oferta contextual apenas após um momento útil, como abrir a comparação de semanas. Mostrar uma prévia rotulada, explicar o benefício e deixar “Continuar grátis” igualmente acessível.
3. Nunca interromper foco, check-in, recuperação, exportação ou convite. Após dispensar uma sugestão comercial, aguardar pelo menos sete dias antes de outra oferta proativa. Não usar humor, privação de sono ou queda de desempenho como sinal de venda.
4. Começar com **R$ 9,90/mês** como hipótese do serviço existente. Confrontar **R$ 14,90/mês** quando análises e personalização tiverem valor demonstrado. Testar uma oferta por vez se o público for pequeno. Honrar o preço aceito e mostrar renovação, escopo e cancelamento antes do checkout.
5. No piloto sem cobrança, usar “Quero testar” com inscrição voluntária. Não simular venda. A prévia visual atual é privada e não processa pagamentos. Benefícios cobrados precisam de entrega verificável e não podem depender só de esconder um botão no navegador.
6. Com cobrança habilitada, validar conta e produto no servidor, usar checkout hospedado e portal de gestão. Confirmar status no provedor, reconciliar eventos repetidos ou fora de ordem e liberar acesso uma única vez. Tratar retorno interrompido, pendência, pagamento recusado, cancelamento, renovação e reembolso. O retorno por URL sozinho não libera o Plus.
7. No cancelamento, mostrar data de término e manter dados e compras permanentes. Diferenciar empréstimos da assinatura de itens adquiridos. Antes de cobrar por cosméticos, criar recibos persistentes e restauração de compra. Não vender saldo que só existe no aparelho.

**Critério econômico** — calcular receita líquida por pagante menos taxas, tributos aplicáveis, reembolsos, infraestrutura variável, suporte e eventual IA. Registrar custos fixos à parte. Ponto de equilíbrio em pagantes = custos fixos mensais divididos pela contribuição positiva por pagante, arredondado para cima. Se a contribuição for nula ou negativa, rever a oferta antes de investir em aquisição.

## 10. Medição de uso e retenção

**Métrica principal** — pessoas que estudaram de verdade no produto em pelo menos três dias distintos nos últimos sete. Para medição, um dia ativo exige pelo menos cinco minutos válidos de foco acumulado. É uma convenção para análise, sem penalidade para sessões curtas. Acompanhar também usuários que fizeram apenas check-in, sem misturá-los ao foco.

| Pergunta | Cálculo | Decisão |
|---|---|---|
| Entenderam a primeira tela? | Visitantes novos que iniciaram em até 60 s ÷ novos visitantes elegíveis | Se cair, observar a primeira interação e testar menos decisões. |
| O foco virou uso real? | Novos usuários com pelo menos 5 min ativos no primeiro dia ÷ novos usuários que abriram Hoje | Separar desistência de timer interrompido pelo sistema. |
| O usuário volta? | Ativados que voltam com dia ativo em D1, D7 e D28 ÷ ativados com a janela completa | Mostrar numerador, denominador e coorte. Não contar abertura vazia. |
| A continuidade ajuda? | Sugestões retomadas com foco ÷ sugestões exibidas | Verificar também dispensas e tarefas repetidas por engano. |
| O social ajuda ou afasta? | Convites aceitos, membros ativos, saídas, bloqueios e denúncias por grupo | Comparar perfis semelhantes e evitar atribuir causalidade à adesão espontânea. |
| A oferta vale dinheiro? | Pagantes confirmados ÷ pessoas expostas à oferta, renovação, cancelamento e margem | Medir junto com retenção gratuita e abandono após oferta. |

Para **instrumentação mínima**, prever os eventos `landing_view`, `today_ready`, `focus_started`, `focus_saved`, `result_saved`, `next_step_used`, `checkin_saved`, `group_joined`, `review_opened`, `offer_viewed`, `checkout_started` e `paid_confirmed`. O último vem do servidor. Usar eventos deduplicados, coorte, variante, dia e duração em faixa. Não coletar textos, matérias, valores do check-in, URLs livres, contatos, nomes, códigos de convite ou conteúdo de grupos. Telemetria opcional e separada da conta. Sem consentimento, manter as estatísticas pessoais locais. Informar o viés de seleção da amostra.

### Experimentos em ordem

| Ordem | Hipótese e comparação | Medida e proteção |
|---|---|---|
| 1 | Começar direto versus escolher pet antes | Ativação em 60 s e conclusão do primeiro bloco. Preservar escolha posterior. |
| 2 | Próximo passo de ontem versus campo vazio | Dias ativos na semana seguinte, dispensas e tempo até começar. |
| 3 | Recompensa com ação de vestir versus apenas saldo | Segunda sessão e uso do provador. Não aumentar a demora do fechamento. |
| 4 | Meta coletiva versus ranking como primeira visão | Retorno semanal, saídas e denúncias. Sortear por grupo quando adequado. |
| 5 | Prévia de revisão avançada versus apresentação de recursos | Conversão confirmada, renovação e retenção gratuita. Só depois de provar o benefício. |

Primeiro fazer testes moderados de usabilidade. Depois medir uma linha de base com janela completa. Antes de cada teste quantitativo, registrar hipótese, métrica primária, efeito mínimo útil, amostra, prazo e critério de interrupção. Com pouco tráfego, usar observação e contagens como evidência exploratória. Não declarar ganho de retenção a partir de cliques de uma noite.

## 11. Ordem de execução e entregas

Estimativas de esforço para uma pessoa desenvolvedora em dedicação integral, com revisão de design e testes incorporada. Não são prazos de calendário. Se houver trabalho em paralelo no Mimo, registrar o commit de partida por PR e integrar sem sobrescrever mudanças de terceiros.

| Etapa | Esforço indicativo | Entrega pronta para testar | Condição para avançar |
|---|---:|---|---|
| P0 · Inventário | 2–3 dias | Fluxos atuais, gravações internas, baseline de desempenho, dados sintéticos v1 e v6, inventário de rotas e itens | Restaurar cópia e reproduzir os principais fluxos antes de editar |
| P1 · Interface e teste | 3–5 dias | Portar a referência já navegável, completar estados vazios e retorno de amanhã, conferir em 390 × 844 e no iPhone físico | Cinco pessoas testam sem tutorial. Corrigir bloqueios antes da migração |
| P2 · Núcleo diário | 6–9 dias | Novo shell, agenda, timer único, retomada, fechamento, check-in, estado offline e recompensas | Percurso completo por dois dias, sem perda ou duplicação |
| P3 · Continuidade | 5–8 dias | Pacote de rotina, importação, mapa de 28 dias, revisão básica e exportação | Repetir importação e reverter. Nenhum marcador financeiro no Mimo |
| P4 · Mundo e turma | 5–8 dias | Provador corrigido, cenários, cartões, grupos privados, ranking e controles de segurança | Um grupo piloto consegue estudar junto sem expor tarefas. Se o servidor faltar, lançar apenas cartões locais rotulados |
| P5 · Valor recorrente | 5–8 dias | Projetos, hábitos, biblioteca, retestes, experimentos e relatório avançado em prévia | Usuários conseguem explicar uma decisão tomada a partir da revisão |
| P6 · Receita e operação | 5–8 dias | Origem isolada, gestão de conta, Plus de teste, recuperação de compra, suporte, indicadores e reversão | Passar matriz de pagamento e privacidade. Cobrança real depende de produto entregue e configuração aprovada |

**Primeiro piloto diário** — P0 a P2, 11–17 dias de esforço. **Escopo completo estimado** — 31–49 dias de esforço. Não inclui espera por domínio, contas externas, aprovações, criação de novos modelos 3D do zero nem os 28 dias de observação de uma coorte. Para dedicação parcial, planejar em blocos pequenos e recalibrar após P1.

### Como dividir os primeiros cinco pedidos de alteração

| Ordem | Trabalho e responsável sugerido | Evidência para integrar |
|---|---|---|
| 01 | Engenharia levanta as versões reais, protege uma cópia e reproduz uma conta com histórico | Um arquivo de teste restaura itens, nomes, total e tarefas sem duplicação. Links antigos continuam funcionando |
| 02 | Design e frontend levam identidade, movimento e controles ao app, com dados sintéticos | Rever a tela de referência e repetir os dois minutos de teste. Nenhuma alteração no inventário da conta |
| 03 | Engenharia conecta o relógio ao histórico e ao registro de recompensas | Abrir duas abas, pausar, retomar e terminar. Um ID, uma sessão e um crédito. Recarga preserva o estado |
| 04 | Frontend une tarefas, matéria e check-in à tela Hoje | Primeiro uso sem exemplos obrigatórios, início em um toque, ajuste do tempo e retorno de Turma sem perder contexto |
| 05 | Produto e engenharia ligam resultado e próxima ação | Fechar o app após o bloco, abrir no dia seguinte, iniciar a pendência e recusar a sugestão sem apagar a tarefa |

Liberar o piloto pessoal com as cinco entregas. Enquanto a parte social real não estiver pronta, restringir personagens fictícios à demonstração identificada. O piloto usa estado vazio com convite para a turma quando o serviço estiver habilitado. Não importar dados privados antes de validar as entregas 06 e 07.

### Backlog inicial em ordem de integração

- [ ] **PR 01 · Preservação** — fixar versão de referência, testes legados, exemplos de backup, contrato de links e opção de voltar ao shell anterior.
- [ ] **PR 02 · Componentes** — portar cores, fontes, grafismos, Pingo, relógio editável, comportamento do botão único e três destinos da referência privada. Cobrir erros, telas vazias e movimento reduzido.
- [ ] **PR 03 · Sessão** — ID no início, relógio recuperável, concorrência, gravação atômica, recompensas e pausa. Incluir teste de duas abas.
- [ ] **PR 04 · Hoje** — página de entrada, início livre, tarefa vinculada, agenda, modo imersivo e retorno da Turma.
- [ ] **PR 05 · Amanhã** — resultado, sugestão única, check-in, rascunhos e virada do dia. Abrir piloto pessoal.
- [ ] **PR 06 · Origem separada** — exportador seletivo no O Preço do Não, versão do contrato e testes de exclusão financeira. Entrega separada da publicação Mimo.
- [ ] **PR 07 · Importador** — prévia, deduplicação, conflitos, restauração e teste de troca de domínio.
- [ ] **PR 08 · Evolução** — histórico, mapa, revisão semanal, exportação e decisões acionáveis.
- [ ] **PR 09 · Mundo** — correção de encaixes, animações, cenários, modo leve e orçamento de desempenho.
- [ ] **PR 10 · Turma** — cartões, perfil, convites e permissões. Habilitar salas reais separadamente após implantação.
- [ ] **PR 11 · Jornada** — projetos, hábitos, biblioteca, treinos, oportunidades e sugestões limitadas.
- [ ] **PR 12 · Análise** — medidas, linha de base, experimentos, tratamento de ausência e comparação de quatro semanas.
- [ ] **PR 13 · Comercial** — prévia, testes de oferta, checkout de teste, portal e reconciliação. Ativar cobrança por configuração independente.
- [ ] **PR 14 · Lançamento** — documentação, suporte, testes físicos, migração gradual, métricas e procedimento de reversão.

**Se o tempo apertar**, adiar novas roupas, IA, chat, análises adicionais e venda de cosméticos. Preservar início rápido, dados, check-in, retomada, acessibilidade, privacidade e visual do pet. O piloto pode começar antes das integrações comerciais.

## 12. Testes e critérios de liberação

### Teste com pessoas, sem explicar a interface

Convidar cinco pessoas para a primeira rodada, combinando estudantes que já usam timer e iniciantes. Incluir alguém que abandonou outro app de produtividade. Observar o primeiro toque, hesitações, voltas, erros e tempo. Não sugerir nomes de botões.

| Missão | Meta proposta |
|---|---|
| “Você tem 15 minutos. Comece uma sessão.” | Pelo menos 4 de 5 descobrem o relógio sem dica. Todos conseguem iniciar sem tocar em um botão errado. |
| “Faça uma pausa e volte à tarefa.” | Todos retomam sem procurar o botão. Perguntar depois o que mudou na tela e anotar se perceberam o Pingo espontaneamente. |
| “Qual destes personagens aparece para seus amigos?” | Pelo menos 4 de 5 identificam o pet como avatar e distinguem o Pingo. |
| “Você tem 25 minutos até a aula. Comece a estudar.” | 5 de 5 iniciam sem ajuda. Mediana até 20 s. |
| “Você recebeu uma mensagem. Saia do app e retome.” | 5 de 5 retomam com tempo correto. |
| “Terminou só a metade. Deixe o resto para amanhã.” | Ao menos 4 de 5 registram e recuperam sem ajuda. |
| “Registre seu sono e descubra quanto estudou na semana.” | Ao menos 4 de 5 encontram ambos em até 30 s. |
| “Vista seu pet e depois desista da compra.” | 5 de 5 saem sem gasto involuntário. |
| “Convide uma amiga e mostre o que ela verá.” | 5 de 5 identificam que tarefas e humor são privados. |
| “Encontre o backup e descubra como cancelar o Plus.” | 5 de 5 encontram os dois sem suporte antes de ativar cobrança. |

Tratar os cinco testes como diagnóstico de fricção. Repetir as tarefas que falharem com pessoas novas. Em seguida, piloto de sete dias com uma turma pequena e entrevista sobre o motivo real de retorno ou abandono. Reavaliar após quatro semanas completas.

### Matriz técnica de regressão

- [ ] **Dispositivos** — iPhone 16e físico no Safari e instalado, retrato, paisagem, modo escuro, teclado e VoiceOver. Também 320, 375, 390 e 430 px, Android intermediário e desktop com mouse e teclado.
- [ ] **Resiliência** — modo avião após primeira carga, internet lenta, bloqueio do aparelho, retorno após expiração, armazenamento negado ou cheio, atualização durante foco, duas abas e troca de dia.
- [ ] **Integridade** — iniciar sem tarefa, concluir duas sessões da mesma tarefa, cancelar pausa, editar resultado, excluir registro, importar duas vezes, interromper migração e restaurar backup.
- [ ] **Privacidade** — conferir payloads e logs com marcadores sintéticos. Revogar acesso à turma, sair, excluir, recusar telemetria, testar convite expirado e conta sem assinatura.
- [ ] **Visual** — testar pet e roupas em movimento, cena clara e escura, nomes extensos, listas longas, contraste, arraste cancelado, redução de movimento e rolagem sem conflito com o gesto do sistema.
- [ ] **Comercial** — checkout cancelado, pagamento pendente, confirmação repetida, sessão expirada, compra restaurada, falha de cobrança, cancelamento no portal e usuário gratuito após expiração.
- [ ] **Regressões existentes** — rodar os testes aplicáveis do Mimo, incluindo `node tests/social.mjs`, `node tests/plus.mjs` e `python tests/club.py` no ambiente apropriado. Na origem, rodar `npm run check`. Adaptar seletores desatualizados preservando as verificações de comportamento. Criar testes de ponta a ponta para as jornadas A–G.

### Liberação e reversão

1. Ativar por opções independentes para interface, importação, salas e cobrança. Começar com uso próprio. Após aprovação, convidar o grupo de teste e então ampliar de forma gradual.
2. Manter a versão anterior acessível para recuperação. Se o formato novo não couber no leitor antigo, voltar a interface em modo compatível ou somente leitura com exportação. Não restaurar cópia antiga por cima de sessões novas.
3. Interromper expansão por perda de dados, vazamento, cobrança indevida, recompensa duplicada ou falha recorrente de início. Desligar a parte afetada e manter o estudo local quando seguro.
4. Publicar notas curtas indicando onde ficaram os recursos antigos, o que continua local e o que o Plus realmente entrega. Separar evidências de teste em navegador, aparelho físico e produção.

## 13. Definição de pronto

A unificação está pronta quando uma pessoa consegue começar sem cadastro, interromper e voltar, concluir sem duplicação, registrar a rotina, localizar os recursos sem tutorial e retornar no dia seguinte com uma ação útil. O pet funciona mesmo em modo leve. Os dados financeiros permanecem no produto original. A área social respeita o que foi autorizado. O gratuito continua útil após cancelar o Plus.

**A decisão de lançar o produto e a decisão de cobrar são independentes.** Se o diário e o foco estiverem bons, lançar o piloto. Se a oferta ainda não demonstrar valor recorrente, manter o Plus em prévia e aprender com o uso.
