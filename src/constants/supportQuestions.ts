export type SupportQuestion = {
  id: string;
  category: string;
  question: string;
  answer: string;
};

export const supportQuestions: SupportQuestion[] = [
  {
    id: "find-property",
    category: "Imóveis",
    question: "Como encontrar um imóvel?",
    answer:
      "Acesse a opção Explorar imóveis no menu principal. Utilize a pesquisa, as categorias e os filtros disponíveis para encontrar imóveis de acordo com suas preferências.",
  },
  {
    id: "favorite-property",
    category: "Imóveis",
    question: "Como salvar um imóvel nos favoritos?",
    answer:
      "Clique no ícone de coração presente no anúncio. Os imóveis salvos poderão ser acessados posteriormente na página Favoritos. É necessário estar conectado à sua conta.",
  },
  {
    id: "property-contact",
    category: "Mensagens",
    question: "Como entrar em contato com um anunciante?",
    answer:
      "Abra os detalhes do imóvel e selecione Enviar mensagem. Atualmente, o sistema de mensagens está em demonstração e ainda não envia mensagens reais aos anunciantes.",
  },
  {
    id: "share-property",
    category: "Imóveis",
    question: "Como compartilhar um imóvel?",
    answer:
      "Na página de detalhes do anúncio, clique em Compartilhar. Você poderá copiar o link, compartilhá-lo pelo WhatsApp ou utilizar as opções disponíveis no seu dispositivo.",
  },
  {
    id: "report-property",
    category: "Segurança",
    question: "Como denunciar um anúncio suspeito?",
    answer:
      "Na página do imóvel, selecione Denunciar anúncio e informe o motivo. O formulário está em demonstração e ainda não encaminha denúncias para análise.",
  },
  {
    id: "property-history",
    category: "Imóveis",
    question: "Onde encontro os imóveis que visualizei?",
    answer:
      "Abra o menu Minha conta e selecione Histórico de visualizações. Você poderá consultar ou remover os imóveis visitados. Atualmente, o histórico é armazenado no navegador utilizado.",
  },
  {
    id: "edit-profile",
    category: "Minha conta",
    question: "Como alterar minha foto ou nome?",
    answer:
      "Abra o menu Minha conta, selecione Meu perfil, realize as alterações desejadas e clique em Salvar alterações.",
  },
  {
    id: "change-password",
    category: "Segurança",
    question: "Como alterar minha senha?",
    answer:
      "Acesse Minha conta, selecione Configurações e utilize a opção de alteração de senha.",
  },
  {
    id: "forgot-password",
    category: "Segurança",
    question: "Esqueci minha senha. O que devo fazer?",
    answer:
      "Na tela de login, clique em Esqueceu sua senha? Informe seu e-mail cadastrado e siga as instruções de recuperação enviadas para sua caixa de entrada.",
  },
  {
    id: "change-theme",
    category: "Minha conta",
    question: "Como alterar o tema do Mora?",
    answer:
      "Acesse Configurações no menu Minha conta. Você poderá selecionar o tema claro, escuro ou acompanhar a preferência do seu dispositivo.",
  },
  {
    id: "delete-account",
    category: "Minha conta",
    question: "Como excluir minha conta?",
    answer:
      "Na página Configurações, utilize a opção Excluir conta e siga as instruções de confirmação. A exclusão é uma ação permanente.",
  },
  {
    id: "notifications",
    category: "Minha conta",
    question: "Como visualizar minhas notificações?",
    answer:
      "Clique no ícone de sino no cabeçalho. Você poderá consultar os avisos e marcá-los como lidos. Atualmente, as notificações exibidas são demonstrativas.",
  },
];
