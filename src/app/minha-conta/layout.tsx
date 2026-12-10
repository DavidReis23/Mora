import type { ReactNode } from "react";

import Footer from "@/components/layout/Footer";
import styles from "./layout.module.css";

interface MinhaContaLayoutProps {
  children: ReactNode;
}

export default function MinhaContaLayout({
  children,
}: MinhaContaLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.content}>{children}</div>
      <Footer />
    </div>
  );
}