import Image from "next/image";

import type { PropertyAdvertiser as Advertiser } from "@/types/property";

import styles from "./PropertyAdvertiser.module.css";

type PropertyAdvertiserProps = {
  advertiser: Advertiser;
};

export default function PropertyAdvertiser({
  advertiser,
}: PropertyAdvertiserProps) {
  return (
    <div className={styles.advertiser}>
      <div className={styles.avatar}>
        {advertiser.logo ? (
          <Image
            src={advertiser.logo}
            alt={`Logo de ${advertiser.name}`}
            width={36}
            height={36}
          />
        ) : (
          <span>{advertiser.initials}</span>
        )}
      </div>

      <div className={styles.information}>
        <strong>{advertiser.name}</strong>
        <span>Anunciante</span>
      </div>
    </div>
  );
}
