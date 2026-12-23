"use client";

import { useEffect, useState } from "react";

import Logo from "@/components/brand/Logo";
import { createClient } from "@/lib/supabase/client";

import Header from "./Header";

import styles from "./Header.module.css";

type HeaderVariant = "public" | "client";

export default function PropertyHeader() {
  const [variant, setVariant] = useState<HeaderVariant | null>(null);

  useEffect(() => {
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const accountType = session?.user.user_metadata?.account_type;

      setVariant(accountType === "cliente" ? "client" : "public");
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (variant === null) {
    return (
      <header className={styles.header} aria-busy="true">
        <div className={styles.container}>
          <div className={styles.brand}>
            <Logo size={44} plain />
            <span>Mora</span>
          </div>
        </div>
      </header>
    );
  }

  return <Header variant={variant} />;
}
