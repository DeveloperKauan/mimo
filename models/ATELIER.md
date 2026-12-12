# Mimo · provador web

O provador abre em Loja → Pets. A primeira adoção é gratuita. A jardineira, o boné e o brotinho são itens iniciais. O aplicativo mantém os itens e os saldos gravados em versões anteriores. O conjunto experimentado só é aplicado depois da confirmação. O saldo pendente de uma compra de minutos é reservado.

## Arte

Execute `blender -b -t 8 -P models/atelier.py` na raiz do projeto com Blender 4.3. O script usa os materiais e as funções geométricas de build.py. Os renders de corpo, cabeça, roupas e acessórios compartilham câmera ortográfica e coordenadas. Os dois pacotes de WebP são gerados em models/pets.js e models/looks.js. Não são necessários arquivos temporários externos.

O catálogo web contém 26 animais, 24 roupas e 11 acessórios de cabeça. Cada categoria de acessórios também inclui uma opção de remoção. O código distingue o animal duckling do companheiro duck. Os seis avatares originais mantêm suas posições. Os demais usam a ordem de adoptionIds, que deve permanecer estável para cartões antigos.

## Verificação

Com Playwright instalado, execute `python tests/atelier.py` na raiz. CHROME pode apontar para o binário Chromium. O teste usa eventos de toque para verificar arraste, abandono do gesto, troca de categorias, adoção sem saldo, compra, restauração, perfil, interruptor e início do foco. Execute também os testes em tests/*.mjs, tests/club.py e tests/studio.py. Para conferir no iPhone, use a versão web em Safari ou adicionada à tela inicial. O projeto Xcode arquivado não incorpora automaticamente mudanças da web.
