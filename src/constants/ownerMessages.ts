export type OwnerMessage = {
  id: string;
  sender: "client" | "owner";
  text: string;
  time: string;
};

export type OwnerConversation = {
  id: string;
  clientName: string;
  clientInitials: string;
  propertyTitle: string;
  updatedAt: string;
  preview: string;
  unreadCount: number;
  messages: OwnerMessage[];
};

export const ownerConversationsDemo: OwnerConversation[] = [
  {
    id: "conversa-1",
    clientName: "Mariana Oliveira",
    clientInitials: "MO",
    propertyTitle: "Chácara Jardim do Sertão",
    updatedAt: "10:42",
    preview: "O imóvel está disponível para este fim de semana?",
    unreadCount: 0,
    messages: [
      {
        id: "mensagem-1",
        sender: "client",
        text: "Olá! Gostaria de saber mais sobre a chácara.",
        time: "10:35",
      },
      {
        id: "mensagem-2",
        sender: "owner",
        text: "Olá, Mariana! Claro, posso ajudar.",
        time: "10:38",
      },
      {
        id: "mensagem-3",
        sender: "client",
        text: "O imóvel está disponível para este fim de semana?",
        time: "10:42",
      },
    ],
  },
  {
    id: "conversa-2",
    clientName: "João Pedro",
    clientInitials: "JP",
    propertyTitle: "Casa residencial no Centro",
    updatedAt: "Ontem",
    preview: "Podemos combinar um horário para visitar?",
    unreadCount: 2,
    messages: [
      {
        id: "mensagem-4",
        sender: "client",
        text: "Tenho interesse na casa. Podemos combinar um horário para visitar?",
        time: "16:20",
      },
      {
        id: "mensagem-5",
        sender: "owner",
        text: "Sim! Vou verificar os horários disponíveis e retorno.",
        time: "16:28",
      },
    ],
  },
  {
    id: "conversa-3",
    clientName: "Camila Souza",
    clientInitials: "CS",
    propertyTitle: "Apartamento próximo ao Centro",
    updatedAt: "Seg.",
    preview: "Obrigada pelas informações!",
    unreadCount: 0,
    messages: [
      {
        id: "mensagem-6",
        sender: "client",
        text: "O apartamento aceita aluguel mensal?",
        time: "09:12",
      },
      {
        id: "mensagem-7",
        sender: "owner",
        text: "Sim, o aluguel pode ser mensal.",
        time: "09:20",
      },
      {
        id: "mensagem-8",
        sender: "client",
        text: "Obrigada pelas informações!",
        time: "09:24",
      },
    ],
  },
];