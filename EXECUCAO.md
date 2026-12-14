# Mimo azul • revisão do piloto

[Alterações completas](https://github.com/DeveloperKauan/mimo/pull/1) · [Plano e critérios de aceite](PLANO.md)

A branch mimo-azul concentra as entregas em um PR de revisão. A versão de produção continua separada. Para testar localmente, execute `python3 -m http.server 8080` na raiz e abra http://localhost:8080/diario/. A apresentação fica em /index.html#inicio. Para testar a instalação no iPhone use uma prévia HTTPS no Safari e adicione à Tela de Início.

## Situação das 14 entregas

| Etapa | Disponível | Validação ou trabalho restante |
|---|---|---|
| 01 Preservação | Histórico local, agenda, acesso a foco.html e backup | Ensaiar restauração com perfis legados em aparelhos diferentes |
| 02 Componentes | Paleta azul e amarela, Pingo, fontes, grafismos, duração editável | VoiceOver e texto ampliado no iPhone |
| 03 Sessão | Retomada, pausa, identificação e controle de revisão | Simular escritas simultâneas reais e encerramento abrupto pelo iOS |
| 04 Hoje | Foco livre ou com tarefa, edição e agenda | Medir tempo até o primeiro foco |
| 05 Amanhã | Próximo passo, check-in e troca de dia | Piloto de sete dias |
| 06 Origem | Conversão local de tarefas permitidas | Integrar botão no produto de origem e ampliar formatos |
| 07 Importação | Prévia, seleção, cópia em conflito, deduplicação e desfazer antes de novas mudanças | Mesclar campos individualmente e validar troca de domínio |
| 08 Evolução | Histórico, revisão, exportação e mapa de atividade | Conferir com quatro semanas de uso |
| 09 Mundo | Pingo animado e personalização rápida, provador clássico preservado | Revisar encaixes de cada combinação 3D e medir quadros e memória |
| 10 Turma | Cartões, prévia, metas e classificação local | Validar salas online, consentimento e permissões com duas contas |
| 11 Jornada | Projetos, hábitos, leitura e retomada em Hoje | Ampliar treinos, oportunidades e migração histórica |
| 12 Análise | Medidas, linha de base, I–MR e comparação de períodos | Validar conclusões com dados reais de 28 dias |
| 13 Comercial | Fluxo clássico e testes simulados do Plus | Ofertas, checkout de homologação, portal e reconciliação antes de cobrar |
| 14 Lançamento | Manifesto, cache, testes e roteiro | Teste com cinco pessoas, métricas consentidas, suporte e liberação gradual |

## Transferir a rotina

No computador de origem, execute `node tools/exportar-rotina.mjs origem.json rotina.json` sobre o backup v2. Confira o texto livre de cada tarefa antes de digitar s. A ferramenta gera um arquivo novo com as tarefas selecionadas. Mantenha o backup integral fora do Mimo e do repositório. Em Perfil e dados, guarde uma cópia privada antes de importar. Revise os itens marcados. Um conflito pode gerar uma segunda tarefa. Desfaça imediatamente se necessário. Os dados locais dependem do navegador e do domínio.

## Testar e liberar

- Execute `for t in tests/*.mjs; do node "$t" || exit 1; done`. Os dez scripts passaram. As suítes Python de navegador dependem de um Chromium funcional e ficaram pendentes.
- Em 390 × 844, foram exercitados criação, pausa, recarga, salvamento parcial, histórico, adiamento, grupo local, prévia do cartão e retomada de projeto. Repetir em iPhone físico, inclusive com tela bloqueada, modo avião após a primeira carga, pouco espaço, movimento reduzido e teclado aberto.
- Para homologar salas, siga [o guia do serviço](service/README.md). Configure a mesma API HTTPS em studio.js e SERVICE_URL em diario/rede.js e incremente a versão do cache em sw.js. Verifique entrada, saída, revogação e perda de rede com duas contas de teste. Mantenha cobrança real desligada até validar o ciclo completo em ambiente de teste.
- Antes da liberação, guardar backups e identificar a versão estável do momento. Em caso de perda de sessão, duplicação ou quebra de navegação, suspender a expansão, republicar a versão estável com cache renovado e preservar o armazenamento local. A referência inicial é 85d615e. Reverter código não restaura dados.
