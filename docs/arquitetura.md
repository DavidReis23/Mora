# Arquitetura do Mora

## 1. Visão geral

O Mora é uma plataforma imobiliária para explorar,
comprar, alugar e anunciar imóveis.

O frontend utiliza Next.js, React, TypeScript e
CSS Modules. A autenticação utiliza Supabase Auth.

## 2. Organização do projeto

### src/app

Responsável pelas rotas e pela composição das páginas.

### src/components

Contém os componentes reutilizáveis da interface.

- auth: formulários, campos e layout de autenticação.
- home: seções da página inicial.
- properties: cartões, ações e apresentação de imóveis.
- layout: cabeçalho e rodapé.
- brand: elementos visuais da marca.

### src/lib

Contém funções e serviços compartilhados.

- auth: autenticação, validação e redirecionamento.
- properties: apresentação e regras auxiliares dos imóveis.
- supabase: configuração dos clientes Supabase.

### src/types

Define os contratos TypeScript utilizados pelo projeto.

### src/constants

Centraliza opções e constantes reutilizáveis.

### src/mocks

Contém dados demonstrativos utilizados durante o
desenvolvimento.

## 3. Princípios arquiteturais

- Separação de responsabilidades.
- Componentes reutilizáveis.
- Tipagem com TypeScript.
- Validações separadas dos formulários.
- Serviços separados da interface.
- Estilização organizada com CSS Modules.

## 4. Estado atual

A apresentação dos imóveis utiliza dados demonstrativos.

A autenticação está integrada ao Supabase.

As ações de favoritar e enviar mensagens ainda precisam
de implementação persistente.

## 5. Próximas evoluções

- Integração dos anúncios reais ao banco de dados.
- Persistência de favoritos e mensagens.
- Regras de autorização e políticas de segurança.
- Testes automatizados dos fluxos principais.

## 6. Componentes e responsabilidades

### 6.1. Página inicial

A página inicial é implementada em `src/app/page.tsx`.

Ela utiliza os seguintes componentes:

- `Header`: navegação principal da plataforma.
- `Hero`: apresentação inicial do Mora.
- `FeaturedPropertiesSection`: exibição de imóveis em destaque.
- `AnnounceSection`: convite para anunciar imóveis.
- `AboutSection`: apresentação da plataforma e seus benefícios.
- `Footer`: rodapé da aplicação.

A página utiliza os dados demonstrativos de `src/mocks/properties`
para selecionar os três primeiros imóveis em destaque.

Cada componente possui seu próprio CSS Module, mantendo
a estilização separada da composição da página.

### 6.2. Componentes de imóveis

O componente `PropertyCard` recebe um objeto do tipo `Property`
e apresenta as principais informações de um imóvel.

Suas responsabilidades incluem:

- Exibir a imagem ilustrativa.
- Apresentar título e localização.
- Exibir características do imóvel.
- Apresentar preço e unidade de cobrança.
- Exibir ações opcionais.

Componentes relacionados:

- `PropertyAdvertiser`: apresenta as informações do anunciante.
- `PropertyActionButton`: controla as ações disponíveis no cartão.

As funções de apresentação ficam em
`src/lib/properties/presentation.ts`.

O contrato dos imóveis é definido em `src/types/property.ts`.

Atualmente, as imagens dos cartões são selecionadas por tipo
de imóvel. A utilização das fotografias próprias dos anúncios
será uma evolução futura.

### 6.3. Componentes de autenticação

A autenticação utiliza formulários específicos:

- `LoginForm`: entrada na conta.
- `RegisterForm`: criação de conta.
- `PasswordRecoveryForm`: solicitação de recuperação de senha.
- `ResetPasswordForm`: definição de uma nova senha.

Componentes compartilhados:

- `FormField`: estrutura visual dos campos.
- `PasswordField`: campo de senha com controle de visibilidade.
- `AuthLayout`: estrutura visual das páginas de autenticação.

A interface utiliza CSS Modules.

As regras de validação e as operações do Supabase ficam
fora dos componentes de apresentação.

## 7. Serviços e funções compartilhadas

### 7.1. authService.ts

Localização: `src/lib/auth/authService.ts`

Centraliza operações de autenticação:

- `signInWithEmail()`: realiza login.
- `registerAccount()`: cria uma conta.
- `requestPasswordReset()`: solicita recuperação de senha.
- `getCurrentUser()`: consulta o usuário autenticado.
- `updatePasswordAndSignOut()`: atualiza a senha e encerra a sessão.

Essas funções utilizam o cliente do Supabase.

### 7.2. validation.ts

Localização: `src/lib/auth/validation.ts`

Centraliza as validações dos formulários:

- `validateLogin()`
- `validateRegister()`
- `validateRecoveryEmail()`
- `validatePasswordReset()`

As funções recebem os dados, verificam as regras e retornam
as mensagens de erro correspondentes.

### 7.3. redirect.ts

Localização: `src/lib/auth/redirect.ts`

Contém a função `getPostLoginDestination()`.

Ela determina o redirecionamento após o login, considerando
o destino permitido na URL e o tipo de conta do usuário.

### 7.4. checkAuthentication.ts

Localização: `src/lib/auth/checkAuthentication.ts`

Verifica a autenticação do usuário.

A função pode retornar:

- `authenticated`: usuário autenticado.
- `unauthenticated`: usuário não autenticado.
- `error`: não foi possível verificar a autenticação.

Essa verificação é utilizada pelas ações dos imóveis.

Não substitui a autorização no servidor nem as políticas
de segurança do banco de dados.

## 8. Principais fluxos de dados

### 8.1. Exibição de imóveis

1. A página consulta os dados demonstrativos.
2. Os imóveis são enviados para os componentes.
3. `PropertyCard` recebe as informações de cada imóvel.
4. Funções de apresentação formatam os dados.
5. O cartão exibe as informações ao usuário.

### 8.2. Login

1. O usuário preenche o formulário.
2. `LoginForm` coleta os valores.
3. `validateLogin()` verifica os dados.
4. `signInWithEmail()` realiza a autenticação no Supabase.
5. O formulário apresenta o erro ou sucesso.
6. Quando aplicável, o usuário é redirecionado.

### 8.3. Recuperação de senha

1. O usuário solicita a recuperação por e-mail.
2. `requestPasswordReset()` solicita o envio ao Supabase.
3. O usuário abre o link recebido.
4. A rota `/auth/callback` confirma o link de recuperação.
5. O usuário acessa `/redefinir-senha`.
6. A nova senha é validada e enviada ao Supabase.
7. Após o sucesso, a sessão é encerrada.

### 8.4. Ações dos imóveis

1. O usuário clica em favoritar ou enviar mensagem.
2. `PropertyActionButton` chama `checkAuthentication()`.
3. Caso não esteja autenticado, o usuário é enviado ao login.
4. O endereço de retorno pode ser preservado na URL.
5. Após a autenticação, o usuário pode retornar ao anúncio.

A persistência de favoritos e o envio real de mensagens
ainda não estão implementados.

---

## 9. Aplicação dos princípios SOLID

O Mora adota princípios de organização e desenvolvimento de software para facilitar a manutenção, reutilização e evolução de suas funcionalidades.

A aplicação dos princípios SOLID é proporcional às necessidades atuais do projeto, evitando abstrações desnecessárias.

### 9.1. SRP — Princípio da Responsabilidade Única

O SRP orienta que cada módulo tenha uma responsabilidade bem definida.

No Mora, esse princípio é observado na separação entre componentes visuais, validações e serviços.

**Exemplos:**

- `LoginForm.tsx`: controla a interação do usuário com o formulário de login.
- `RegisterForm.tsx`: controla a interação com o cadastro.
- `validation.ts`: centraliza as regras de validação dos formulários.
- `authService.ts`: centraliza operações de autenticação.
- `PropertyCard.tsx`: apresenta as informações de um imóvel.
- `PropertyAdvertiser.tsx`: apresenta as informações do anunciante.

Essa separação reduz a mistura entre regras de negócio, interface e comunicação com serviços externos.

### 9.2. OCP — Princípio Aberto/Fechado

O OCP orienta que o software permita extensões sem exigir modificações desnecessárias em funcionalidades existentes.

O `PropertyCard` recebe um objeto `Property` e pode apresentar diferentes imóveis utilizando a mesma implementação.

O componente também permite controlar a exibição das ações por meio da propriedade opcional `showActions`.

Os mapeamentos de tipos, finalidades e imagens ficam separados do componente, facilitando sua manutenção.

A inclusão de novas categorias ainda pode exigir alterações nos contratos TypeScript e nos mapeamentos. Isso não significa que o `PropertyCard` precise ser reescrito para cada categoria.

### 9.3. LSP — Princípio da Substituição de Liskov

O LSP estabelece que implementações compatíveis com um contrato possam substituir umas às outras sem violar o comportamento esperado.

Nos componentes analisados, o Mora não utiliza herança ou múltiplas implementações intercambiáveis de um mesmo contrato.

Portanto, não foi identificada uma aplicação direta desse princípio que justifique alterações no código atual.

O projeto utiliza tipagens TypeScript para estabelecer contratos consistentes, que poderão apoiar futuras abstrações quando necessário.

### 9.4. ISP — Princípio da Segregação de Interfaces

O ISP orienta que os módulos não dependam de interfaces com informações ou operações desnecessárias.

No Mora, os componentes possuem contratos específicos.

**Exemplos:**

- `PropertyActionButton` recebe a ação solicitada, o título do imóvel e propriedades opcionais de apresentação.
- `PropertyAdvertiser` recebe informações específicas do anunciante.
- `PropertyCard` recebe os dados de um imóvel e uma opção para exibir ações.

Essa organização evita que componentes especializados precisem conhecer detalhes que não utilizam.

### 9.5. DIP — Princípio da Inversão de Dependência

O DIP orienta que módulos de alto nível dependam de abstrações, em vez de depender diretamente de implementações concretas.

No Mora, a interface utiliza funções intermediárias para acessar a autenticação.

Por exemplo:

- `PropertyActionButton` utiliza `checkAuthentication()`.
- `LoginForm` utiliza `signInWithEmail()`.
- `RegisterForm` utiliza `registerAccount()`.

Essas funções centralizam operações realizadas com o Supabase.

Entretanto, os serviços ainda dependem diretamente da implementação do Supabase. Portanto, a inversão de dependência está aplicada apenas parcialmente.

No estágio atual, não foi considerada necessária a criação de interfaces adicionais ou mecanismos de injeção de dependência.

## 10. Decisões técnicas e arquiteturais

### 10.1. Utilização de TypeScript

O TypeScript foi adotado para definir contratos e identificar inconsistências durante o desenvolvimento.

O tipo `Property`, definido em `src/types/property.ts`, estabelece os dados utilizados na apresentação dos imóveis.

Isso contribui para a consistência entre páginas, componentes e funções compartilhadas.

### 10.2. Utilização de CSS Modules

Os componentes utilizam CSS Modules para organizar seus estilos e reduzir conflitos entre classes CSS.

As cores e dimensões compartilhadas são centralizadas, quando apropriado, no arquivo `src/app/globals.css`.

As regras específicas de cada componente permanecem em seus respectivos arquivos `.module.css`.

### 10.3. Centralização das validações

As regras de validação dos formulários ficam em `src/lib/auth/validation.ts`.

Os componentes utilizam essas funções para verificar os dados fornecidos pelos usuários.

Essa decisão facilita a reutilização e os testes das regras sem depender diretamente da interface React.

### 10.4. Centralização da autenticação

O Supabase Auth é utilizado como provedor de autenticação.

O arquivo `authService.ts` concentra operações como login, cadastro, recuperação de senha e atualização da senha.

A recuperação de senha utiliza uma rota de callback para confirmar o link recebido por e-mail antes de permitir a redefinição.

### 10.5. Dados demonstrativos dos imóveis

Os dados demonstrativos ficam separados dos componentes, em `src/mocks/properties`.

Essa decisão permite desenvolver e validar a interface sem exigir que todas as funcionalidades do banco de dados já estejam implementadas.

Quando houver integração com dados reais, os componentes poderão continuar recebendo objetos compatíveis com o contrato `Property`.

### 10.6. Segurança e autorização

A autenticação verifica a identidade do usuário, mas não substitui as regras de autorização.

Quando o Mora implementar operações persistentes de favoritos, mensagens e anúncios, deverá validar permissões no ambiente confiável da aplicação e aplicar políticas de segurança no banco de dados.

O tipo de conta informado durante o cadastro não deve ser considerado, isoladamente, uma autorização suficiente para operações restritas.

---

## 11. Limitações atuais e melhorias futuras

As seguintes evoluções foram identificadas durante a revisão arquitetural:

1. **Imagens dos imóveis:** priorizar fotografias reais dos anúncios e utilizar imagens ilustrativas como alternativa.
2. **Favoritos:** implementar armazenamento persistente associado ao usuário autenticado.
3. **Mensagens:** implementar a comunicação real entre clientes e anunciantes.
4. **Autorização:** proteger operações de proprietário com regras verificadas no servidor e no banco de dados.
5. **Testes automatizados:** adicionar testes para validações, autenticação, redirecionamentos e componentes principais.
6. **Tratamento de erros:** revisar situações em que uma operação de autenticação é concluída parcialmente, como a atualização de senha seguida de falha no encerramento da sessão.
7. **Abstrações de serviços:** avaliar interfaces ou injeção de dependência quando houver uma necessidade concreta de substituição ou testes de implementações.

Essas melhorias não impedem a utilização das funcionalidades já implementadas, mas devem ser consideradas no planejamento das próximas versões do Mora.
