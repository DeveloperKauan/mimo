# Mimo Plus para a web

A publicação está em prévia. Com api vazia em studio.js não há tráfego para o servidor nem checkout. Todos podem testar o relatório local. O pacote Xcode permanece independente.

## Oferta inicial

Mantenha o cronômetro, tarefas, mundo, loja virtual e últimos sete dias gratuitos. O Plus acrescenta a comparação de quatro semanas com totais disponíveis entre dispositivos. O usuário escolhe quando enviar os dados. Em cada data vale o maior total enviado, sem somar sessões de dispositivos diferentes. Não representa backup do app. Acesso ao relatório remoto depende da assinatura confirmada no servidor. O cálculo local é público.

Antes de cobrar, teste a prévia com usuários recorrentes. Pergunte qual decisão o relatório ajudou a tomar e se voltariam toda semana. R$ 9,90/mês é uma hipótese para teste, sem preço fixado no código. Acompanhe assinaturas, cancelamentos e receita no Stripe. Não há rastreadores na aplicação. Para medir retenção no produto, defina consentimento e coleta mínima antes de instrumentar.

## Implantação

1. Crie no Stripe em modo de teste um preço mensal fixo em reais, com quantidade 1. Ative o portal do cliente com cancelamento e atualização de pagamento. Use um produto dedicado. Não habilite troca de preço pelo portal nesta versão.
2. Verifique um domínio de envio no Resend. Configure limites de envio e alertas de custo.
3. Execute com Node 24 ou construa a imagem com `docker build -t mimo-plus service` na raiz. Use uma única réplica, volume persistente gravável por node em /data, cópias de segurança protegidas e HTTPS. Não exponha o arquivo SQLite nem guarde segredos no repositório. Use o gerenciador de segredos da hospedagem.
4. Defina APP_URL=https://developerkauan.github.io/mimo/ e DB_PATH=/data/mimo.sqlite. Defina SECRET com pelo menos 32 bytes aleatórios, STRIPE_KEY com a chave secreta de teste, PRICE_ID com o identificador do preço, RESEND_KEY com a chave de envio e FROM com o remetente verificado. PORT padrão 8080. TRUST_PROXY=1 somente se o proxy sobrescrever X-Real-IP e impedir acesso direto ao servidor. Caso contrário o limite por IP pode agrupar visitantes atrás do proxy. Aplique limite adicional na borda.
5. Em uma cópia de homologação ajuste APP_URL ao endereço da cópia e configure a constante api no início de studio.js com a origem HTTPS do serviço sem barra final. Atualize a versão de studio.js no HTML e no sw.js e incremente CACHE a cada publicação.
6. Valide login, código incorreto e expirado, reenvio, saída, checkout abandonado, pagamento aprovado e recusado, portal, cancelamento no fim do ciclo e recuperação com o mesmo e-mail em outro navegador. Confira os totais nos dois aparelhos. Após retorno use Atualizar plano se necessário. A API consulta o Stripe diretamente a cada leitura. Não confia no redirecionamento. Não há webhooks nem cobrança própria. Em indisponibilidade do Stripe o relatório remoto não abre. A sessão dura até 30 dias no servidor e fica no sessionStorage da aba.
7. Antes da produção publique termos, política de privacidade, identificação do fornecedor, contato de suporte e fluxo de exclusão de conta. Revise uso por menores, retenção, obrigações fiscais e atendimento a reembolsos com profissionais responsáveis. Valide o domínio e o isolamento de origem, preferencialmente em domínio exclusivo. Configure monitoramento de falhas sem registrar códigos ou tokens. Só então substitua as credenciais e o preço pelos de produção.

## Dados e testes

O servidor mantém e-mail e ID de cliente, hashes de códigos e sessões, contadores de limite e totais por data. A limpeza de sessões e códigos vencidos ocorre nas requisições. Totais anteriores à janela de retenção de aproximadamente 30 dias são removidos quando há consultas de relatório. Excluir totais não cancela assinatura nem apaga a conta. A exclusão completa exige atendimento manual no banco e provedores. Não há sincronização em segundo plano.

Na raiz, rode `node tests/plus.mjs` para o teste HTTP com SQLite em memória e respostas simuladas de Stripe e Resend. Para a interface instale Playwright Python e Chromium e rode `python tests/studio.py` com CHROME opcional apontando ao executável. Rode os demais arquivos tests/*.mjs com Node. Os testes simulados não validam credenciais, entrega de e-mail ou dinheiro real.

## Turmas

A página inicial está em index.html e o app em foco.html. Para abrir a landing mesmo com histórico salvo use index.html#inicio. O service worker trata os dois documentos separadamente. A pasta models contém os renders WebP e a fonte Blender em Python. Recrie os modelos a partir da raiz com `blender -b -t 8 -P models/build.py`. Rode `python tests/club.py` na raiz com o mesmo ambiente Playwright descrito acima.

Sem API, cada convite é um retrato do momento. O fragmento #card= contém dados legíveis por quem obtiver o link. Não inclui tarefas, e-mail ou token de sessão. Os nomes são apelidos, as pontuações são autodeclaradas e não devem ser usadas para premiação. Segunda-feira inicia a semana. Cada participante fornece as datas no fuso local. Cartões de outro período ficam fora da classificação atual.

Os grupos de cartões são filtros locais, sem sincronização. O serviço online é independente e requer login por e-mail, com adesão explícita em Turma. Para hospedar só o social, omita STRIPE_KEY e PRICE_ID. A API usa POST /room e expira convites de uso único em 24 horas. O dono cria convites, remove membros e encerra o grupo. Amigos aceitos são uma relação separada. Um grupo comporta até 50 contas, cada conta pode participar de 20 grupos e ter 100 amizades. Os convites são credenciais temporárias. Gere outro código para invalidar o anterior ou use Revogar convite.

O ranking online considera os minutos registrados pela API desde a adesão, pelo horário de Brasília. O navegador sinaliza atividade durante uma sessão. Intervalos acima de 90 segundos ficam de fora. A suspensão do navegador pode reduzir a contagem. O servidor não aceita os totais do cartão para classificar contas online. A presença do navegador não comprova que alguém estudou. Não atribua prêmios de valor. Quem entra no grupo vê os totais do período, inclusive de antes da entrada. O nome, avatar, lema e status ficam visíveis a amigos e membros. Nenhuma tarefa ou matéria é enviada. Registros de tempo com mais de 35 dias são removidos ao acessar o serviço. A exclusão da participação social apaga vínculos, perfil social, tempos e grupos próprios. Não cancela a cobrança ou exclui a conta no provedor.

Antes de ativar a API, hospede o app em origem própria e isolada dos demais projetos, use HTTPS e defina APP_URL nessa origem. Não compartilhe a origem com conteúdo não confiável. O GitHub Pages público roda sem API. Teste limites, denúncias e moderação antes de permitir entrada pública. Rode node tests/social.mjs, node tests/plus.mjs e python tests/club.py para validar permissões, tempo, fluxos de cartões e agenda.
