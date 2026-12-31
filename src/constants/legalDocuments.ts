export type LegalSection = {
  id: string;
  title: string;
  paragraphs: readonly string[];
};

export type LegalDocument = {
  title: string;
  description: string;
  sections: readonly LegalSection[];
};

export const legalDocuments = {
  termos: {
    title: "Termos de Uso",

    description:
      "Conheça as regras e condições de utilização da plataforma Mora.",

    sections: [
      {
        id: "plataforma",
        title: "Sobre o Mora",
        paragraphs: [
          "O Mora é uma plataforma imobiliária em desenvolvimento que tem como objetivo aproximar proprietários, anunciantes e pessoas interessadas na compra ou locação de imóveis.",

          "A publicação de um anúncio não representa garantia de disponibilidade, titularidade ou conclusão de uma negociação.",
        ],
      },
      {
        id: "conta",
        title: "Cadastro e conta",
        paragraphs: [
          "O usuário deve fornecer informações corretas e manter seus dados cadastrais atualizados.",

          "As credenciais de acesso são pessoais e não devem ser compartilhadas com terceiros.",
        ],
      },
      {
        id: "anuncios",
        title: "Anúncios de imóveis",
        paragraphs: [
          "Os anunciantes devem possuir autorização para divulgar os imóveis e utilizar as imagens publicadas.",

          "As informações relacionadas ao preço, localização, disponibilidade e características dos imóveis devem ser verdadeiras e atualizadas.",
        ],
      },
      {
        id: "negociacoes",
        title: "Negociações",
        paragraphs: [
          "O Mora busca facilitar o contato entre interessados e anunciantes.",

          "Antes de realizar pagamentos ou assumir compromissos, recomendamos verificar a identidade das partes, a documentação do imóvel e as condições da negociação.",
        ],
      },
      {
        id: "conduta",
        title: "Conduta dos usuários",
        paragraphs: [
          "Não é permitido utilizar a plataforma para praticar fraudes, divulgar informações falsas, realizar atividades ilegais ou violar os direitos de terceiros.",

          "Os usuários devem manter uma comunicação respeitosa e não compartilhar dados pessoais de terceiros sem fundamento adequado.",
        ],
      },
      {
        id: "funcionalidades",
        title: "Funcionalidades em desenvolvimento",
        paragraphs: [
          "Nesta versão do Mora, algumas funcionalidades e anúncios possuem caráter demonstrativo.",

          "Mensagens, notificações, denúncias e solicitações de suporte ainda dependem de integrações definitivas.",
        ],
      },
      {
        id: "alteracoes",
        title: "Alterações nos termos",
        paragraphs: [
          "Estes termos poderão ser atualizados conforme a evolução da plataforma e as mudanças aplicáveis na legislação.",

          "A utilização da plataforma não afasta os direitos dos usuários previstos em lei.",
        ],
      },
    ],
  },

  privacidade: {
    title: "Política de Privacidade",

    description:
      "Saiba como seus dados pessoais são utilizados e protegidos no Mora.",

    sections: [
      {
        id: "responsavel",
        title: "Responsável pelo tratamento",
        paragraphs: [
          "Esta política descreve a versão em desenvolvimento do Mora.",

          "A identificação do controlador dos dados pessoais e seu canal oficial de contato serão definidos antes do lançamento.",
        ],
      },
      {
        id: "dados",
        title: "Dados pessoais utilizados",
        paragraphs: [
          "Os recursos de cadastro e perfil utilizam informações como nome, endereço de e-mail, identificador da conta e foto de perfil, quando fornecida.",

          "Também são utilizadas informações relacionadas aos favoritos, histórico de visualizações e preferências de navegação.",
        ],
      },
      {
        id: "finalidades",
        title: "Finalidade da utilização dos dados",
        paragraphs: [
          "Os dados são utilizados para permitir a criação e o gerenciamento de contas, autenticar usuários, disponibilizar funcionalidades e organizar a experiência de navegação.",

          "As bases legais aplicáveis a cada finalidade serão detalhadas na versão definitiva desta política.",
        ],
      },
      {
        id: "armazenamento",
        title: "Armazenamento e segurança",
        paragraphs: [
          "O Mora utiliza o Supabase para recursos de autenticação e armazenamento de dados relacionados às contas.",

          "O projeto emprega mecanismos de autenticação e controle de acesso. Entretanto, nenhum sistema é completamente livre de riscos.",

          "Os períodos de retenção e os procedimentos definitivos de exclusão serão documentados antes do lançamento.",
        ],
      },
      {
        id: "compartilhamento",
        title: "Compartilhamento de dados",
        paragraphs: [
          "A plataforma utiliza serviços de terceiros para disponibilizar determinadas funcionalidades.",

          "O compartilhamento de imóveis pode direcionar o usuário para serviços externos, como o WhatsApp.",

          "A política definitiva identificará os fornecedores utilizados, suas finalidades e eventuais transferências internacionais de dados.",
        ],
      },
      {
        id: "direitos",
        title: "Direitos dos usuários",
        paragraphs: [
          "Nos termos da Lei Geral de Proteção de Dados (LGPD), o usuário pode exercer direitos relacionados ao acesso, correção, eliminação, portabilidade e demais hipóteses previstas na legislação.",

          "Quando aplicável, o usuário também poderá solicitar a revogação do consentimento.",
        ],
      },
      {
        id: "exclusao",
        title: "Gerenciamento e exclusão da conta",
        paragraphs: [
          "O usuário pode gerenciar informações de perfil e acessar a opção de exclusão da conta nas configurações.",

          "Os procedimentos de retenção e eliminação dos demais dados serão revisados antes da disponibilização definitiva da plataforma.",
        ],
      },
      {
        id: "contato",
        title: "Contato e privacidade",
        paragraphs: [
          "O canal oficial para solicitações relacionadas à privacidade será disponibilizado antes do lançamento.",

          "A Central de Ajuda atual encontra-se em modo demonstração.",
        ],
      },
    ],
  },

  cookies: {
    title: "Política de Cookies",

    description:
      "Entenda como utilizamos cookies e outras tecnologias de armazenamento.",

    sections: [
      {
        id: "definicao",
        title: "O que são cookies?",
        paragraphs: [
          "Cookies são pequenas informações armazenadas pelo navegador durante a utilização de um site.",

          "Existem também tecnologias como o armazenamento local, conhecido como localStorage, que permitem guardar informações no próprio navegador.",
        ],
      },
      {
        id: "essenciais",
        title: "Cookies essenciais",
        paragraphs: [
          "A autenticação do Mora utiliza cookies de sessão associados ao Supabase para reconhecer usuários autenticados e permitir o acesso às funcionalidades da conta.",

          "A desativação desses cookies pode impedir o funcionamento de recursos que dependem de autenticação.",
        ],
      },
      {
        id: "preferencias",
        title: "Armazenamento de preferências",
        paragraphs: [
          "O Mora utiliza armazenamento local para preservar preferências como o tema claro, escuro ou automático.",

          "O histórico de visualizações também é armazenado localmente no navegador e associado ao identificador da conta.",
        ],
      },
      {
        id: "analise",
        title: "Cookies de análise",
        paragraphs: [
          "Cookies de análise podem permitir a avaliação do desempenho e da utilização de uma plataforma.",

          "A utilização efetiva dessas tecnologias será verificada e documentada antes do lançamento.",
        ],
      },
      {
        id: "marketing",
        title: "Cookies de marketing",
        paragraphs: [
          "Cookies de marketing podem ser utilizados para personalização de publicidade.",

          "A implementação dessas tecnologias não está definida nesta etapa do Mora.",
        ],
      },
      {
        id: "gerenciamento",
        title: "Gerenciamento de cookies",
        paragraphs: [
          "O usuário pode consultar, bloquear ou remover cookies por meio das configurações do navegador.",

          "O painel de preferências do Mora será implementado posteriormente, permitindo gerenciar tecnologias opcionais conforme sua utilização e as bases legais aplicáveis.",
        ],
      },
      {
        id: "atualizacoes",
        title: "Atualizações desta política",
        paragraphs: [
          "Esta política será atualizada conforme os serviços e tecnologias efetivamente utilizados pela plataforma.",
        ],
      },
    ],
  },
} satisfies Record<string, LegalDocument>;

export type LegalDocumentKey = keyof typeof legalDocuments;

export const legalLinks = [
  {
    key: "termos",
    href: "/termos",
    label: "Termos de Uso",
  },
  {
    key: "privacidade",
    href: "/privacidade",
    label: "Política de Privacidade",
  },
  {
    key: "cookies",
    href: "/cookies",
    label: "Política de Cookies",
  },
] as const;
