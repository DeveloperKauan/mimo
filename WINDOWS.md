# Mimo Liquid — usar a partir do Windows

**Este pacote é código-fonte; não é um aplicativo IPA assinado.** A interface do jogo pode ser aberta imediatamente no navegador, mas só a build nativa com a capability Family Controls pode bloquear outros apps.

## Opção imediata e gratuita

1. Abra `App/Web/index.html` no Edge ou Chrome. É a prévia do jogo (sem bloqueio nativo).
2. No iPhone, use Ajustes > Tempo de Uso > Limites de Apps > Adicionar Limite. Selecione redes sociais, ajuste o limite e habilite Bloquear ao Fim do Limite; ou configure Repouso. Evite limitar telefone, autenticação, mapas e apps essenciais. Isso não integra XP e desafios automaticamente.
3. Em Atalhos > Automação > App, escolha as redes sociais, Está Aberto e Executar Imediatamente. Adicione Falar Texto e/ou Mostrar Alerta: `Ei! Aqui é o Mimo. Você precisa mesmo entrar nesse aplicativo agora? Vamos voltar ao foco.` Se disponível, adicione Ir para Tela de Início. O comportamento depende do iOS. Esse alerta é uma interrupção, não um bloqueio real; o Tempo de Uso é que impõe o limite.

## Validar o projeto usando GitHub Actions

1. Extraia este ZIP. Crie um repositório **novo** privado ou público no GitHub. Suba o conteúdo da pasta do projeto na raiz, inclusive `.github/workflows/build-ios.yml` e `Mimo.xcodeproj` (não suba senhas, chaves ou certificados). Se usar Git no Windows, abra o PowerShell na pasta e execute:

```powershell
git init
git add .
git commit -m "Mimo Liquid"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

2. Na aba Actions do repositório, abra `Validar Mimo iOS` e clique em Run workflow. O workflow usa um runner macOS 26 com SDK iOS 26. Ele compila os quatro targets sem assinatura e disponibiliza um log. A build sem assinatura **não é instalável** no iPhone. O workflow ainda não foi executado; pode haver erros de compilação a corrigir. Confira a franquia do plano do GitHub antes de executar.

## Instalar o app com bloqueio real sem ter Mac

- Use uma equipe elegível do Apple Developer Program com Family Controls e App Groups. O programa custa US$ 99/ano (ou preço local), e não é suficiente só autorizar via Face ID. Não conte com Personal Team gratuito, AltStore ou Sideloadly para preservar as capabilities necessárias.
- Use o portal Apple Developer para criar identificadores únicos para o app e três extensões: `com.mimo.focus.personal`, `.shield`, `.action`, `.monitor` (confira os IDs exatos no projeto; se trocar o prefixo, altere os quatro). Habilite Family Controls em todos e App Groups no app e no Monitor. Registre o mesmo App Group utilizado pelo código e pelos entitlements. Para distribuição, solicite a entitlement Family Controls também para cada extensão e aguarde a aprovação da Apple.
- Conecte o repositório a um serviço de compilação macOS como Codemagic, ou use um Mac alugado/remoto. Use um Xcode com SDK iOS 26 ou superior. Crie perfis de assinatura separados para app e extensões, com todas as entitlements correspondentes. Não coloque certificados, API keys ou senhas no repositório ou no chat.
- Para testar por TestFlight, configure o app no App Store Connect, gere uma build assinada para distribuição e envie-a pelo serviço de CI. Após processamento e aprovação de permissões, adicione seu usuário como testador interno elegível, instale TestFlight no iPhone e aceite o convite. Alternativamente, distribuição Ad Hoc exige seu UDID registrado, certificado de distribuição e perfis Ad Hoc compatíveis para todos os targets.
- Ao abrir o Mimo, toque em Configurar, autorize Tempo de Uso, selecione inicialmente um único app não essencial, e ative a proteção. Teste a tela do mascote, o desafio, a pausa de aproximadamente 15 minutos e a reaplicação automática.

Não foi criada conta, feito upload, solicitado entitlement ou gerado IPA neste ambiente. Veja `README.md` para detalhes do Xcode e dos testes.

Referências: https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement ; https://developer.apple.com/help/account/reference/supported-capabilities-ios ; https://docs.codemagic.io/yaml-code-signing/signing-ios/ ; https://developer.apple.com/help/account/provisioning-profiles/create-an-ad-hoc-provisioning-profile/ ; https://github.com/actions/runner-images
