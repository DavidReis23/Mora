import type { ReactNode } from "react";

import Header from "@/components/layout/Header";

type ClientLayoutProps = {
  children: ReactNode;
};

export default function ClientLayout({ children }: ClientLayoutProps) {
  return (
    <>
      <Header variant="client" />

      {children}
    </>
  );
}
