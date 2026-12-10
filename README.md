# Mora — Plataforma Imobiliária

O **Mora** é uma plataforma digital desenvolvida para
facilitar a busca, a divulgação e a apresentação de
oportunidades imobiliárias.

O projeto tem como objetivo conectar pessoas interessadas
em comprar ou alugar imóveis aos seus anunciantes,
oferecendo uma experiência simples e acessível.

## 1. Tecnologias utilizadas

O projeto utiliza:

- Next.js 16
- React 19
- TypeScript
- CSS Modules
- Supabase Auth
- Lucide React
- ESLint

A arquitetura utiliza o App Router do Next.js.

## 2. Requisitos

Antes de executar o projeto, é necessário ter:

- Node.js compatível com Next.js 16
- npm
- Git
- Um projeto Supabase configurado
- Um editor de código, como o VS Code

## 3. Instalação

Clone o repositório:

```bash
git clone https://github.com/DavidReis23/Mora.git
```

Entre na pasta do projeto:

```bash
cd Mora
```

Instale as dependências:

```bash
npm install
```

## 4. Configuração do ambiente

Crie um arquivo `.env.local` na raiz do projeto.

Adicione as variáveis:

```env
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sua_chave_publicavel
```

Os valores devem ser obtidos no painel do projeto Supabase.

O arquivo `.env.local` não deve ser enviado ao GitHub.

Nunca coloque uma chave secreta ou `service_role`
em uma variável `NEXT_PUBLIC_`.

### Configuração da autenticação

No Supabase, configure os endereços de redirecionamento
utilizados pela aplicação.

Para testes locais, inclua o callback correspondente:

```text
http://localhost:3000/auth/callback
```

O fluxo de recuperação de senha utiliza esse callback
para confirmar o link enviado por e-mail e abrir a
página de redefinição de senha.

Os modelos de e-mail e URLs permitidas devem corresponder
à configuração do ambiente em que o Mora está executando.

## 5. Executar o projeto

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse:

```text
http://localhost:3000
```

Para gerar a versão de produção:

```bash
npm run build
```

Para executar a versão de produção após o build:

```bash
npm run start
```

## 6. Verificação de qualidade

O projeto utiliza ESLint e TypeScript para identificar
problemas durante o desenvolvimento.

Executar o ESLint:

```bash
npm run lint
```

Verificar os tipos:

```bash
npx tsc --noEmit
```

Validar a compilação:

```bash
npm run build
```

Esses comandos devem ser executados antes de integrar
alterações importantes ao projeto.

## 7. Estrutura do projeto

```text
src/
├── app/
│   ├── auth/
│   ├── cadastro/
│   ├── cliente/
│   ├── imoveis/
│   ├── login/
│   ├── recuperar-senha/
│   └── redefinir-senha/
│
├── components/
│   ├── auth/
│   │   ├── fields/
│   │   ├── forms/
│   │   └── layout/
│   ├── brand/
│   ├── home/
│   ├── layout/
│   └── properties/
│
├── constants/
├── hooks/
├── lib/
│   ├── auth/
│   ├── properties/
│   └── supabase/
│
├── mocks/
└── types/

docs/
└── arquitetura.md
```

A estrutura apresenta os principais diretórios utilizados
na organização atual do frontend.

## 8. Funcionalidades atuais

### Página inicial

A Home apresenta:

- Apresentação do Mora.
- Imóveis em destaque.
- Convite para anunciar.
- Informações sobre a plataforma.

### Exploração de imóveis

Permite visualizar imóveis demonstrativos e acessar
páginas com informações individuais.

### Autenticação

A aplicação possui integração com Supabase Auth para:

- Cadastro de contas.
- Login com e-mail e senha.
- Confirmação de e-mail.
- Recuperação de senha.
- Redefinição de senha.

### Ações dos imóveis

Os botões de favorito e mensagem verificam se o usuário
está autenticado.

A persistência de favoritos e o envio real de mensagens
ainda não estão implementados.

## 9. Organização arquitetural

O Mora separa:

- Páginas e rotas.
- Componentes de interface.
- Validações de formulários.
- Serviços de autenticação.
- Tipos e contratos TypeScript.
- Constantes e dados demonstrativos.

Essa organização busca facilitar manutenção,
testabilidade e reutilização.

Os princípios SOLID são utilizados conforme as
necessidades e a complexidade atual do projeto.

## 10. Segurança

A autenticação utiliza o Supabase Auth.

A verificação da sessão no navegador não substitui
a autorização realizada no servidor.

Funcionalidades que acessarem dados persistentes
deverão utilizar políticas de segurança adequadas,
incluindo RLS no Supabase quando aplicável.

As permissões não devem depender exclusivamente de
informações editáveis pelo próprio usuário.

## 11. Documentação técnica

A documentação detalhada está disponível em:

[Arquitetura do Mora](docs/arquitetura.md)

Esse documento apresenta:

- Organização das pastas.
- Responsabilidades dos componentes.
- Fluxos de autenticação e apresentação dos imóveis.
- Aplicação dos princípios SOLID.
- Decisões arquiteturais.
- Limitações e melhorias previstas.

## 12. Próximas funcionalidades

Entre as evoluções planejadas estão:

- Integração dos anúncios reais ao banco de dados.
- Upload e apresentação de fotografias dos imóveis.
- Gerenciamento de anúncios por proprietários.
- Persistência de favoritos.
- Envio e recebimento de mensagens.
- Autorização das operações protegidas.
- Testes automatizados.

## 13. Desenvolvimento

O projeto é desenvolvido colaborativamente.

As alterações devem ser testadas antes da integração
à branch principal.

Recomenda-se organizar as modificações em commits
com objetivos bem definidos.

---

Mora — Mercado de Oportunidades Residenciais e Aluguéis.
