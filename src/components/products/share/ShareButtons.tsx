"use client";
import { useEffect, useState } from "react";
import { FaWhatsapp, FaFacebookF, FaLink, FaShareAlt, FaCheck } from "react-icons/fa";
import { carType } from "@/types/typing";
import { productShareMessage, productUrl } from "@/common/seo";
import styles from "./styles.module.css";

/** Botones para compartir un auto: menú nativo (móvil), WhatsApp, Facebook y copiar enlace. */
const ShareButtons = ({ product }: { product: carType }) => {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const url = productUrl(product);
  const message = productShareMessage(product);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && !!navigator.share);
  }, []);

  const nativeShare = async () => {
    try {
      await navigator.share({ title: `${product.name} ${product.year}`, text: message, url });
    } catch {
      /* el usuario canceló */
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copia el enlace:", url);
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  return (
    <div className={styles.share}>
      <p className={styles.title}>¿Conoces a alguien buscando auto? Compártelo</p>
      <div className={styles.buttons}>
        {canNativeShare && (
          <button type="button" className={`${styles.btn} ${styles.native}`} onClick={nativeShare}>
            <FaShareAlt aria-hidden /> Compartir
          </button>
        )}
        <a
          className={`${styles.btn} ${styles.whatsapp}`}
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartir por WhatsApp"
        >
          <FaWhatsapp aria-hidden /> WhatsApp
        </a>
        <a
          className={`${styles.btn} ${styles.facebook}`}
          href={facebookHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Compartir en Facebook"
        >
          <FaFacebookF aria-hidden /> Facebook
        </a>
        <button type="button" className={`${styles.btn} ${styles.copy}`} onClick={copyLink}>
          {copied ? <FaCheck aria-hidden /> : <FaLink aria-hidden />}
          {copied ? "¡Copiado!" : "Copiar enlace"}
        </button>
      </div>
    </div>
  );
};

export default ShareButtons;
