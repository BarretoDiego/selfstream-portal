---
title: "Licença GNU AGPL-3.0-or-later, Atribuição e Contribuição"
description: "Entenda os termos da licença GNU AGPL-3.0-or-later adotada pelo {{marca}}, as regras de atribuição a Diego Barreto, o modelo de lojas oficiais e como contribuir."
section: "Comunidade & Legal"
order: 7
readingTime: "5 min"
updatedAt: "2026-11-24"
keywords:
  - gnu agpl-3.0-or-later
  - licenca open source copyleft
  - atribuicao diego barreto
  - contribuir {{marca-minuscula}}
---

## Por que GNU AGPL-3.0-or-later?

Todo o código original do **{{marca}}** — incluindo servidores, web PWAs, aplicativos mobile, clientes desktop, o pacote `@selfstream/kit` e este próprio Portal — é distribuído sob a licença **GNU Affero General Public License v3.0 or later (`AGPL-3.0-or-later`)**.

Essa escolha protege usuários e contribuidores de forma equilibrada:

- **100% gratuito e open source** para uso pessoal, estudo, auditoria de segurança, modificação e redistribuição.
- **Copyleft forte em rede:** se alguém modificar um servidor da suite e oferecê-lo como serviço em rede (SaaS ou instância modificada), **é obrigatório disponibilizar o código-fonte correspondente sob a mesma licença AGPL-3.0-or-later**.
- **Atribuição preservada:** avisos de copyright, licença e créditos ao autor original permanecem intactos em derivados.

## Regras de atribuição em projetos derivados

Em conformidade com a Seção 7 da GNU AGPLv3, ao distribuir forks, binários modificados ou instâncias derivadas:

1. Mantenha o arquivo `LICENSE` original intacto na raiz do repositório.
2. Preserve os avisos de copyright nos arquivos-fonte e a tela **Sobre & Licenças** no aplicativo.
3. Inclua atribuição clara ao projeto original na documentação (`README.md`) e na interface do usuário:

> Baseado em **\<Nome do App\>** do **{{marca}}**, por **Diego Barreto** ([https://github.com/BarretoDiego](https://github.com/BarretoDiego)) — licenciado sob GNU AGPL-3.0-or-later.

4. Disponibilize integralmente o código-fonte correspondente de todas as modificações sob `AGPL-3.0-or-later`.

## Publicação oficial nas lojas (App Store, Google Play & F-Droid)

Assim como projetos open source consolidados (Signal, Immich e Nextcloud), o detentor dos direitos autorais (**Diego Barreto**) vai publicar os binários oficiais na **Apple App Store**, no **Google Play**, no **F-Droid/Obtainium**, no **Homebrew** e no **GHCR**, mantendo 100% do código-fonte aberto sob AGPL-3.0-or-later no GitHub. Vários apps já têm o pipeline de build pronto; a ficha de cada um mostra o estado real de cada canal.

Todos os builds públicos seguem um checklist rigoroso de higiene:

- **Zero hardcoding pessoal:** nenhuma URL de tailnet pessoal, IP privado ou token entra no código-fonte público nem nos artefatos de loja.
- **Zero telemetria e zero anúncios:** seus dados trafegam apenas entre o aparelho e o servidor que você escolher.
- **Modo demonstração (`DEMO_MODE=1`):** permite testar os aplicativos sem homelab configurado e facilita auditorias de loja.
- **Créditos de terceiros (`THIRD-PARTY-NOTICES`):** todos os projetos open source utilizados são creditados — consulte nossa página de [Ecossistema & Dependências](/ecossistema).

## Como contribuir

Contribuições de código, traduções, correções de acessibilidade, testes e melhorias de documentação serão muito bem-vindas nos repositórios de [github.com/BarretoDiego](https://github.com/BarretoDiego) assim que forem publicados (a publicação está em preparação):

1. **Abra uma issue antes de grandes mudanças** para alinhar escopo, portas e contratos compartilhados.
2. **Respeite o registro canônico de portas** e o contrato `/.well-known/suite-service.json`.
3. **Preserve o vetor de teste `625877`** em qualquer alteração relacionada ao [Pareamento](/docs/pareamento).
4. **Rode a suíte local antes do PR:** typecheck, testes unitários/E2E e verificação de higiene (garantindo ausência de segredos ou domínios pessoais).

Consulte o texto integral da licença em [gnu.org/licenses/agpl-3.0.txt](https://www.gnu.org/licenses/agpl-3.0.txt).
