import { Suspense } from "react";

import ClientMessages from "@/components/client/messages/ClientMessages";

export default function MessagesPage() {
  return (
    <Suspense fallback={<p>Carregando mensagens...</p>}>
      <ClientMessages />
    </Suspense>
  );
}
