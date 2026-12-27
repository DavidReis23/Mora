"use client";

import { useId, useRef, useState } from "react";

import Image from "next/image";

import { Share2, Link2, Check, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

import type { Property } from "@/types/property";

import { formatPrice, formatPriceUnit } from "@/lib/properties/presentation";

import { getPropertyImages } from "@/lib/properties/propertyQueries";

import styles from "./PropertyShareButton.module.css";

type PropertyShareButtonProps = {
  property: Property;
};

export default function PropertyShareButton({
  property,
}: PropertyShareButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const titleId = useId();

  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [feedback, setFeedback] = useState("");

  const image = getPropertyImages(property)[0];

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Confira este imóvel no Mora!\n\n${property.title}\n${url}`,
  )}`;

  function openShare() {
    const propertyUrl = new URL(
      `/imoveis/${encodeURIComponent(property.id)}`,
      window.location.origin,
    ).href;

    setUrl(propertyUrl);
    setCopied(false);
    setFeedback("");
    setCanShare(typeof navigator.share === "function");

    dialogRef.current?.showModal();
  }

  function closeShare() {
    dialogRef.current?.close();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);

      setCopied(true);
      setFeedback("Link copiado com sucesso!");
    } catch {
      setCopied(false);

      inputRef.current?.focus();
      inputRef.current?.select();

      setFeedback("Selecione e copie o link manualmente.");
    }
  }

  async function nativeShare() {
    if (typeof navigator.share !== "function") {
      return;
    }

    try {
      await navigator.share({
        title: property.title,
        text: "Confira este imóvel no Mora!",
        url,
      });

      closeShare();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      setFeedback("Não foi possível compartilhar. Tente copiar o link.");
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.shareButton}
        onClick={openShare}
        aria-haspopup="dialog"
      >
        <Share2 size={18} aria-hidden="true" />

        <span>Compartilhar</span>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeShare();
          }
        }}
      >
        <div className={styles.content}>
          <header className={styles.header}>
            <h2 id={titleId}>Compartilhar imóvel</h2>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeShare}
              aria-label="Fechar compartilhamento"
            >
              <X size={21} aria-hidden="true" />
            </button>
          </header>

          <div className={styles.preview}>
            <div className={styles.image}>
              <Image
                src={image}
                alt=""
                fill
                sizes="100px"
                unoptimized
                className={styles.propertyImage}
              />
            </div>

            <div className={styles.propertyInfo}>
              <strong>{property.title}</strong>

              <span>
                {property.city} - {property.state}
              </span>

              <span className={styles.price}>
                {formatPrice(property.price)}
                {formatPriceUnit(property.priceUnit)}
              </span>
            </div>
          </div>

          <div className={styles.options}>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.option}
            >
              <span className={`${styles.optionIcon} ${styles.whatsapp}`}>
                <FaWhatsapp size={28} aria-hidden="true" />
              </span>

              <span>WhatsApp</span>
            </a>

            <button type="button" className={styles.option} onClick={copyLink}>
              <span
                className={`${styles.optionIcon} ${
                  copied ? styles.copied : ""
                }`}
              >
                {copied ? (
                  <Check size={25} aria-hidden="true" />
                ) : (
                  <Link2 size={25} aria-hidden="true" />
                )}
              </span>

              <span>{copied ? "Link copiado" : "Copiar link"}</span>
            </button>

            {canShare && (
              <button
                type="button"
                className={styles.option}
                onClick={nativeShare}
              >
                <span className={styles.optionIcon}>
                  <Share2 size={25} aria-hidden="true" />
                </span>

                <span>Mais opções</span>
              </button>
            )}
          </div>

          <div className={styles.linkArea}>
            <label htmlFor={`${titleId}-link`}>Link do imóvel</label>

            <div className={styles.linkField}>
              <input
                ref={inputRef}
                id={`${titleId}-link`}
                type="text"
                value={url}
                readOnly
                onClick={(event) => event.currentTarget.select()}
              />

              <button
                type="button"
                onClick={copyLink}
                aria-label="Copiar link do imóvel"
                title="Copiar link"
              >
                {copied ? (
                  <Check size={19} aria-hidden="true" />
                ) : (
                  <Link2 size={19} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className={styles.feedback} role="status">
            {feedback}
          </div>
        </div>
      </dialog>
    </>
  );
}
