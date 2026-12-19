import Header from "@/components/layout/Header";
import ClientSettings from "@/components/client/settings/ClientSettings";

export default function ClientSettingsPage() {
  return (
    <>
      <Header variant="client" />
      <ClientSettings />
    </>
  );
}
