# Mimo 2.0 — iPhone (projeto nativo)

Projeto pessoal, sem servidor, sem dependências de terceiros. Reaproveita a interface e os desafios do Mimo web, mas usa as APIs nativas do Tempo de Uso para bloquear os apps e sites selecionados. **Este ZIP contém código-fonte e um projeto Xcode, não um IPA assinado.**

## Instalação e configuração

Requisitos: Mac com Xcode compatível com iOS 17 ou mais recente, iPhone físico (o iPhone 16e é compatível), Apple Account e uma equipe de desenvolvimento com acesso a Family Controls e App Groups. A conta gratuita Personal Team pode não suportar todas as capabilities; se a assinatura falhar, use uma equipe elegível do Apple Developer Program. Não é necessário publicar na App Store para testar uma build de desenvolvimento, mas distribuição via TestFlight/App Store exige aprovação da capability Family Controls (inclusive nas extensões).

1. Extraia o ZIP. Abra `Mimo.xcodeproj` no Xcode.
2. Em Signing & Capabilities, configure **a mesma Team** nos quatro targets: Mimo, ShieldConfiguration, ShieldAction e Monitor. Mantenha Automatically manage signing ativado. A capability Family Controls deve estar habilitada em todos; App Groups, no app e no Monitor.
3. Se os identificadores já estiverem ocupados, escolha um prefixo exclusivo, por exemplo `com.seunome.mimofocus`, e use-o nos quatro targets (extensões devem começar com o identificador do app, seguido de um sufixo). Registre um App Group exclusivo, com prefixo `group.`, e substitua `group.com.mimo.focus.personal` nos entitlements de App e Monitor **e** em `Shared/Protection.swift`. Confira que os dois targets usam o mesmo grupo. Os entitlements estão incluídos, mas o Xcode deve gerar perfis de provisionamento compatíveis.
4. Conecte o iPhone ao Mac, desbloqueie, confie no computador, selecione o iPhone como destino e execute o scheme Mimo com Run. Habilite Modo de Desenvolvedor no aparelho se o iOS solicitar (Ajustes > Privacidade e Segurança > Modo de Desenvolvedor).
5. Abra o Mimo, toque em Configurar proteção real, autorize o Tempo de Uso com Face ID, selecione apps e/ou sites e ative o bloqueio. Comece selecionando um único app não essencial. Evite bloquear telefone, banco, mapas, autenticação e ferramentas de trabalho.
6. Abra o app selecionado pela tela inicial: a tela de proteção do Mimo deve cobri-lo. Voltar ao foco fecha o app bloqueado; por limitação das extensões, volte ao Mimo manualmente.
7. Complete um desafio (cálculo, xadrez, digitação ou flashcards) para liberar as seleções por cerca de 15 minutos. A proteção é restaurada pelo monitor do Tempo de Uso quando o iOS executa o callback, ou ao voltar ao Mimo. Iniciar um Pomodoro com proteção de foco ligada encerra uma pausa imediatamente. A duração da pausa nativa é fixa; a configuração de minutos da antiga interface refere-se somente aos atalhos de sites.

## Recursos e limitações

- FamilyControls: autorização individual e seletor de apps, sites e categorias. O usuário pode revogar a autorização; a proteção não é impossível de contornar.
- ManagedSettings: store nomeado para bloquear os conteúdos selecionados. O app não lê mensagens ou conteúdo dos apps bloqueados.
- ManagedSettingsUI: tela de proteção com ícone do mascote, texto e botão. O iOS controla o layout; não permite sobrepor um personagem animado arbitrariamente a outros apps.
- DeviceActivity: monitor para restaurar o bloqueio depois da pausa. A Apple documenta que os callbacks dependem do uso do dispositivo, portanto não é um alarme de precisão. Se o agendamento falhar, a liberação é recusada e o bloqueio permanece ativo. Uma pausa dura cerca de 15 min porque a API exige intervalo de monitoramento de pelo menos 15 min.
- WKWebView: Pomodoro, XP, mascote, desafios e histórico local. O armazenamento do app é separado da versão web; backups podem ser importados pela interface. Alguns fluxos de exportação de arquivos dependem do suporte do WKWebView e não foram validados em iPhone.
- Nenhuma voz/popup flutuante fora do app é criada pelo projeto. Para isso, use a automação de Atalhos abaixo.

## Alternativa imediata sem Mac: alerta falado pelo iOS

1. Abra Atalhos > Automação > + > App.
2. Selecione as redes sociais que quer controlar, marque Está Aberto, escolha Executar Imediatamente e continue com uma automação em branco.
3. Adicione Falar Texto: `Você precisa mesmo entrar aqui? Seu Mimo está esperando. Volte para o que você estava fazendo.` Escolha uma voz em português, ajuste o volume do iPhone.
4. Opcionalmente adicione Mostrar Alerta com a mesma mensagem; ou a ação Ir para Tela de Início (se disponível no seu iOS) para dificultar a entrada. O comportamento de alertas e execução em primeiro plano pode variar.
5. Salve e teste abrindo cada aplicativo. Essa automação é um lembrete/interrupção, não um bloqueio persistente. Para bloqueio sem instalar o projeto, configure Ajustes > Tempo de Uso > Limites de Apps e ative Bloquear ao Fim do Limite; é independente dos desafios do Mimo.

## Validação realizada e pendente

- Swift: análise sintática com swiftc -frontend -parse (Linux; sem SDK iOS).
- Projeto: validação da sintaxe OpenStep do pbxproj e dos plists/entitlements com plutil.
- JavaScript: node --check e teste do fluxo de desafio de cálculo, mensagem de conclusão, simulação da resposta nativa, início e pausa do Pomodoro e impedimento de desafio durante foco (Chromium, bridge nativa simulada).
- **Pendente no Mac/iPhone:** compilação real e type-check com o SDK iOS, assinatura/provisionamento, autorização e picker, comportamento visual da tela de proteção e ação de fechar, funcionamento de desbloqueio e restauração em segundo plano, persistência/reinicialização e exportações no WKWebView. Não considerar uma build final testada antes desses testes.

Referências oficiais:
- https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement
- https://developer.apple.com/documentation/xcode/configuring-family-controls
- https://developer.apple.com/documentation/managedsettingsui/shieldconfigurationdatasource
- https://developer.apple.com/documentation/deviceactivity/deviceactivitymonitor/intervaldidend(for:)
- https://support.apple.com/pt-br/guide/shortcuts/apde31e9638b/ios

## Atualização Mimo 3.0 — Liquid Glass

- Para compilar esta versão, use **Xcode com SDK iOS 26 ou posterior**; deployment target segue iOS 17. Em iOS 26, o painel de proteção usa `GlassEffectContainer`, `glassEffect` interativo e botões `glassProminent`; a barra flutuante usa o material Liquid Glass nativo com seleção animada. Para versões anteriores, usa material SwiftUI normal. Respeita redução de movimento na seleção.
- A interface HTML mantém os jogos existentes, com componentes de controle inspirados na referência Liquid Glass UI (lentes deslizantes, bordas ópticas, animação de mola e fallback). Não importa a biblioteca React/WebGL2 original, nem reproduz seu shader. Os controles nativos usam as APIs da Apple, e o conteúdo do jogo é local em WKWebView.
- Coleção com seis acessórios desbloqueáveis e equipáveis: Clássico, Pérolas (35 XP), Óculos (100), Coroa (200), Estrela (350), Astronauta (600). XP e equipamento persistem localmente. Toque no mascote para interagir; no app nativo há feedback tátil e voz opcional em português (habilite em Configurar > Voz do mascote).
- A tela de bloqueio usa a configuração e o layout autorizados pelo sistema. Não pode ter personagem animado livremente nem sintetizar fala sobre apps externos. Para isso, configure o alerta por Atalhos conforme `WINDOWS.md`.
- Incluído workflow GitHub Actions para build **sem assinatura** em macOS 26, não executado. Consulte `WINDOWS.md` para instalação real. A compilação iOS, assinatura e testes de Screen Time continuam pendentes.
- Referência de design: https://liquidglass.onemorethink.dev/docs/layout ; API nativa: https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views

### Validação 3.0

- Chromium, viewport 390 × 844: cronômetro, proteção durante foco, cálculo mental, xadrez, flashcards, digitação, XP, metas, histórico, configurações e salvamento/restauração simulados; coleção, equipamento persistente, navegação e bridge simulada passaram nos testes. O ambiente bloqueia navegação `file://`, portanto o HTML foi carregado diretamente e o localStorage foi simulado. Não é teste do WKWebView real.
- Swift: parse sintático de todos os arquivos; entitlements, Info.plist e pbxproj passaram em `plutil -lint`. O SDK iOS/Xcode não está disponível neste ambiente. Workflow de compilação macOS ainda não executado.
